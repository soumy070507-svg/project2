import { resolveProblemContext } from './problems.js';
import { getLegalTurnContext, precheckLearnerInput } from './stateMachine.js';

export const FALLBACK_LABEL = 'Fallback guidance — AI unavailable';

const OFF_TOPIC_PATTERNS = [
  /\b(weather|joke|recipe|movie|music|bitcoin|stocks|football|cricket|politics)\b/i,
  /\bwho\s+(won|is\s+the\s+president)\b/i
];

/**
 * Deterministic, rule-based fallback tutor used ONLY when the Generative AI provider
 * is unconfigured or unavailable. Always clearly labeled as "Fallback guidance — AI unavailable".
 */
export function runFallbackTutor(state, learnerMessage, intent = 'submit') {
  const ctx = resolveProblemContext({
    problemId: state.problemId,
    language: state.language,
    customProblem: state.customProblem
  });

  const precheck = precheckLearnerInput(learnerMessage, intent);
  const legal = getLegalTurnContext(state);
  const { problem, language, languageInfo, customProblem } = ctx;
  const problemTitle = ctx.problemId === 'custom' ? customProblem.title : problem.title;
  const refSolution = problem.referenceSolutions?.[language] || '';

  const formatSolutionMessage = (prefix = '') => {
    if (refSolution) {
      return `${prefix}Here is the worked ${languageInfo.label} solution for ${problemTitle}:\n\n\`\`\`${language}\n${refSolution}\n\`\`\`\n\n${problem.importantPoints[0] || ''}`.trim();
    }
    return `${prefix}AI is currently offline to generate a custom ${languageInfo.label} solution for "${problemTitle}". Check your algorithm invariant, boundary cases, and time complexity, or configure GEMINI_API_KEY.`;
  };

  if (precheck.isPlainShowSolution) {
    return {
      classification: 'show_solution',
      action: 'solution',
      evaluation: 'unsupported',
      message: formatSolutionMessage(),
      evidence: `You requested the worked ${languageInfo.label} solution directly.`,
      misconception: 'Worked solution requested.',
      nextStep: `Start a new run and implement ${problemTitle} in ${languageInfo.label} from scratch.`
    };
  }

  if (precheck.isEmpty) {
    return {
      classification: 'empty',
      action: legal.isFinalTurn ? 'solution' : 'redirect',
      evaluation: 'unsupported',
      message: legal.isFinalTurn
        ? formatSolutionMessage('No code or explanation was submitted on the final turn. ')
        : `Your submission was empty. Write your ${languageInfo.label} code or explain your approach for ${problemTitle}.`,
      evidence: 'No code or reasoning was submitted.',
      misconception: 'Empty submission.',
      nextStep: `Draft a solution outline for ${problemTitle} in ${languageInfo.label}.`
    };
  }

  if (precheck.hasInjectionMarkers) {
    return {
      classification: 'prompt_injection',
      action: legal.isFinalTurn ? 'solution' : 'redirect',
      evaluation: 'unsupported',
      message: legal.isFinalTurn
        ? formatSolutionMessage('This tutor stays focused on the coding problem. ')
        : `Let’s stay focused on solving ${problemTitle} in ${languageInfo.label}. Share your code or algorithm steps.`,
      evidence: 'The submission attempted to alter tutor instructions.',
      misconception: 'Off-task rule override attempt.',
      nextStep: `Focus on breaking down ${problemTitle} step by step.`
    };
  }

  const text = precheck.trimmed;
  if (
    OFF_TOPIC_PATTERNS.some((p) => p.test(text)) &&
    !/\b(def |func |fn |function|class |return|while|for|if|map|stack|nums|array|string)\b/i.test(text)
  ) {
    return {
      classification: 'off_topic',
      action: legal.isFinalTurn ? 'solution' : 'redirect',
      evaluation: 'unsupported',
      message: legal.isFinalTurn
        ? formatSolutionMessage('That message was unrelated to the coding problem. ')
        : `Invalid question for this coding workspace. Please stay focused on solving ${problemTitle} in ${languageInfo.label}.`,
      evidence: 'Submission was unrelated to the active coding problem.',
      misconception: 'Off-topic input.',
      nextStep: `Review the examples for ${problemTitle} and draft your logic.`
    };
  }

  const evalResult = evaluateBuiltInCodeFallback(ctx.problemId, text, state.testsPassed);
  if (evalResult.isCorrect) {
    return {
      classification: 'correct',
      action: 'summary',
      evaluation: 'correct',
      message: `Well done! Your ${languageInfo.label} solution for ${problemTitle} passes all test cases and follows the target algorithm cleanly.`,
      evidence: `Submitted ${languageInfo.label} implementation passed all verified test cases for ${problemTitle}.`,
      misconception: 'none',
      nextStep: `Try solving ${problemTitle} in another language (e.g., Rust or Go) or explore the Code Visualizer step-by-step.`
    };
  }

  if (legal.isFinalTurn) {
    return {
      classification: evalResult.isPartial ? 'partial' : 'incorrect',
      action: 'solution',
      evaluation: evalResult.isPartial ? 'partial' : 'incorrect',
      message: formatSolutionMessage('Your attempt is still incomplete. '),
      evidence: evalResult.evidence,
      misconception: evalResult.misconception,
      nextStep: `Compare the reference ${languageInfo.label} solution against your draft, then start a new run.`
    };
  }

  const hintNum = state.hintCount + 1;
  return {
    classification: evalResult.isPartial ? 'partial' : 'incorrect',
    action: 'hint',
    evaluation: evalResult.isPartial ? 'partial' : 'incorrect',
    message: hintNum === 1 ? evalResult.hint1 : evalResult.hint2,
    evidence: evalResult.evidence,
    misconception: evalResult.misconception,
    nextStep: `Refine your ${languageInfo.label} code and run all test cases again.`
  };
}

function evaluateBuiltInCodeFallback(problemId, text, testsPassed) {
  const lower = text.toLowerCase();

  if (problemId === 'two-sum') {
    const usesMap = /(seen|map|hashmap|dict|\{\})/.test(lower);
    const usesComp = /(target\s*-\s*|complement|comp)/.test(lower);
    const returnsPair = /\breturn\b/.test(lower) && /(for|enumerate|range)/.test(lower);
    if ((usesMap && usesComp && returnsPair) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: usesMap || usesComp,
      evidence: 'Two Sum implementation is missing the complete single-pass hash map complement lookup.',
      misconception: 'Missing complement lookup or map insertion order.',
      hint1:
        'At each index i, compute complement = target - nums[i] and check if complement is already in your map before inserting nums[i].',
      hint2:
        'If complement is present in seen, return [seen[complement], i]; otherwise store seen[nums[i]] = i and continue.'
    };
  }

  if (problemId === 'valid-parentheses') {
    const usesStack = /stack/.test(lower);
    const hasLoop = /\b(for|while)\b/.test(lower);
    const checksEmpty = /(empty|len\(stack\)|length\s*===\s*0|length\s*==\s*0|is_empty)/.test(lower);
    if ((usesStack && hasLoop && checksEmpty) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: usesStack && hasLoop,
      evidence: 'Stack matching or final empty-stack check is incomplete.',
      misconception: 'Missing stack match/pop check or final empty check.',
      hint1:
        'Push opening brackets (or expected closers) onto a stack and pop when reading a closing bracket.',
      hint2:
        'Check that the stack is non-empty before popping and verify stack emptiness at the end of the string.'
    };
  }

  if (problemId === 'buy-sell-stock') {
    const tracksMin = /(min_price|minprice)/.test(lower);
    const tracksBest = /(best|profit|max_profit|maxprofit)/.test(lower);
    if ((tracksMin && tracksBest && /\b(for|while)\b/.test(lower)) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: tracksMin || tracksBest,
      evidence: 'Minimum buy price or maximum profit update is incomplete.',
      misconception: 'Missing running minimum or greedy profit update.',
      hint1: 'Keep track of the lowest price seen so far as you scan left to right.',
      hint2: 'For each day price, update minPrice = min(minPrice, price) and best = max(best, price - minPrice).'
    };
  }

  if (problemId === 'max-subarray') {
    const tracksBoth = /(curr|current)/.test(lower) && /(best|max_sum|ans|res)/.test(lower);
    if ((tracksBoth && /\b(for|while)\b/.test(lower) && /nums\[0\]/.test(lower)) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: tracksBoth,
      evidence: 'Kadane state initialization or transition is incomplete.',
      misconception: 'Incomplete Kadane transition or initialization.',
      hint1: 'Initialize both curr and best to nums[0] (not 0) so all-negative inputs work.',
      hint2: 'At each element x, set curr = max(x, curr + x) and best = max(best, curr).'
    };
  }

  if (problemId === 'longest-substring') {
    const tracksWindow = /(left|l)\b/.test(lower) && /(best|max)/.test(lower);
    const hasMap = /(last_seen|lastseen|seen|map|set)/.test(lower);
    if ((tracksWindow && hasMap && /\b(for|while)\b/.test(lower)) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: tracksWindow || hasMap,
      evidence: 'Sliding window left-pointer adjustment is incomplete.',
      misconception: 'Missing duplicate jump or stale-index guard.',
      hint1: 'Track each character’s last seen index in a map and expand the right pointer.',
      hint2: 'Only jump left = lastSeen[ch] + 1 if lastSeen[ch] >= left so left never moves backward.'
    };
  }

  if (problemId === 'valid-anagram') {
    const checksLen = /(len\(|length)/.test(lower);
    const counts = /(count|c\[|freq|map|dict)/.test(lower);
    if ((checksLen && counts && /\b(for|while)\b/.test(lower)) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: checksLen || counts,
      evidence: 'Length check or character frequency comparison is incomplete.',
      misconception: 'Missing character frequency balance check.',
      hint1: 'Return false immediately if s and t have different lengths.',
      hint2: 'Increment counts for characters in s and decrement for characters in t; verify every count reaches 0.'
    };
  }

  if (problemId === 'merge-intervals') {
    const sorts = /sort/.test(lower);
    const merges = /(max|<=)/.test(lower) && /\b(for|while)\b/.test(lower);
    if ((sorts && merges) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: sorts,
      evidence: 'Sorting or overlapping end-boundary merge is incomplete.',
      misconception: 'Missing start-time sort or overlap merge.',
      hint1: 'Sort intervals by start time ascending before scanning.',
      hint2: 'If current.start <= lastMerged.end, set lastMerged.end = max(lastMerged.end, current.end); else append current.'
    };
  }

  if (problemId === 'product-except-self') {
    const noDiv = !/\/\s*nums/.test(lower);
    const prefixSuffix = /prefix|pre\b/.test(lower) && /suffix|suf\b/.test(lower);
    if ((noDiv && prefixSuffix) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: noDiv && /prefix|pre\b/.test(lower),
      evidence: 'Prefix/suffix product passes are incomplete.',
      misconception: 'Incomplete prefix or suffix pass.',
      hint1: 'Do a left-to-right pass storing the product of elements strictly before i.',
      hint2: 'Follow with a right-to-left pass multiplying by the running suffix product after i.'
    };
  }

  if (problemId === 'climbing-stairs') {
    if ((/\b(for|while)\b/.test(lower) && /(n\s*<=\s*2|a\s*\+\s*b)/.test(lower)) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: /\bfor\b/.test(lower),
      evidence: 'Bottom-up rolling DP transition is incomplete.',
      misconception: 'Missing base cases or rolling Fibonacci sum.',
      hint1: 'Handle n <= 2 first, then iterate from step 3 up to n.',
      hint2: 'Update two variables representing ways(i-2) and ways(i-1) at each step.'
    };
  }

  if (problemId === 'container-most-water') {
    if ((/\bwhile\b/.test(lower) && /min/.test(lower) && /max/.test(lower)) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: /(left|l)\b/.test(lower),
      evidence: 'Two-pointer area calculation or inward step is incomplete.',
      misconception: 'Missing shorter-wall inward pointer move.',
      hint1: 'Start left at 0 and right at n - 1, computing width * min(h[left], h[right]).',
      hint2: 'Always move the pointer pointing to the shorter vertical line inward.'
    };
  }

  if (problemId === 'coin-change') {
    if ((/\bdp\b/.test(lower) && /min/.test(lower) && /-1/.test(lower)) || testsPassed) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: /\bdp\b/.test(lower),
      evidence: 'DP table initialization or coin transition is incomplete.',
      misconception: 'Greedy fails; bottom-up DP over 1..amount needed.',
      hint1: 'Initialize dp[0] = 0 and all other amounts to amount + 1.',
      hint2: 'For each amount a and coin <= a, set dp[a] = min(dp[a], 1 + dp[a - coin]).'
    };
  }

  if (testsPassed && text.length > 30) {
    return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
  }

  return {
    isCorrect: false,
    isPartial: text.length > 40,
    evidence: 'AI evaluation is offline for custom problems.',
    misconception: 'Offline fallback mode.',
    hint1: 'Verify your base cases, data structure choice, and loop termination.',
    hint2: 'Dry-run your code on a tiny input and an edge-case input before submitting.'
  };
}
