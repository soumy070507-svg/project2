import { CONCEPT_CARD } from './conceptCard.js';
import { resolveProblemContext } from './problems.js';
import { getLegalTurnContext, precheckLearnerInput } from './stateMachine.js';

export const FALLBACK_LABEL = 'Fallback guidance — AI unavailable';

const OFF_TOPIC_PATTERNS = [
  /\b(weather|joke|recipe|movie|music|bitcoin|stocks|football|cricket|politics)\b/i,
  /\bwho\s+(won|is\s+the\s+president)\b/i
];

/**
 * Deterministic, rule-based fallback tutor used ONLY when the Generative AI provider
 * is unconfigured or unavailable (service/quota failure). Always clearly labeled as
 * "Fallback guidance — AI unavailable" by the caller.
 *
 * @param {ReturnType<import('./stateMachine.js').createInitialRunState>} state
 * @param {string} learnerMessage
 * @param {'submit' | 'show_solution'} [intent]
 */
export function runFallbackTutor(state, learnerMessage, intent = 'submit') {
  const ctx = resolveProblemContext({
    problemId: state.problemId,
    language: state.language,
    customProblem: state.customProblem
  });

  if (ctx.isDefaultBinarySearchTrace) {
    return runBinarySearchTraceFallback(state, learnerMessage, intent);
  }

  return runCodingProblemFallback(state, ctx, learnerMessage, intent);
}

function runCodingProblemFallback(state, ctx, learnerMessage, intent) {
  const precheck = precheckLearnerInput(learnerMessage, intent);
  const legal = getLegalTurnContext(state);
  const { problem, language, languageInfo, customProblem } = ctx;
  const problemTitle = ctx.problemId === 'custom' ? customProblem.title : problem.title;
  const refSolution = problem.referenceSolutions?.[language] || '';

  const formatSolutionMessage = (prefix = '') => {
    if (refSolution) {
      return `${prefix}Here is a clean reference solution for ${problemTitle} in ${languageInfo.label}:\n\n\`\`\`${language}\n${refSolution}\n\`\`\`\n\n${problem.importantPoints[0] || ''}`.trim();
    }
    return `${prefix}AI is currently unavailable to generate a full custom ${languageInfo.label} solution for "${problemTitle}". Review your algorithm's data structure, boundary conditions, and time complexity, or retry once GEMINI_API_KEY is configured.`;
  };

  if (precheck.isPlainShowSolution) {
    return {
      classification: 'show_solution',
      action: 'solution',
      evaluation: 'unsupported',
      message: formatSolutionMessage(),
      evidence: `You requested the worked ${languageInfo.label} solution directly.`,
      misconception: 'Worked solution requested.',
      nextStep: `Start a new run and rewrite the ${problemTitle} solution in ${languageInfo.label} from memory, checking edge cases.`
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
      evidence: 'The message attempted to override tutor instructions.',
      misconception: 'Off-task rule override attempt.',
      nextStep: `Focus on breaking down ${problemTitle} step by step.`
    };
  }

  const text = precheck.trimmed;
  if (
    OFF_TOPIC_PATTERNS.some((p) => p.test(text)) &&
    !/\b(def |func |fn |class |return|while|for|if|map|stack|low|high|mid|nums|array)\b/i.test(text)
  ) {
    return {
      classification: 'off_topic',
      action: legal.isFinalTurn ? 'solution' : 'redirect',
      evaluation: 'unsupported',
      message: legal.isFinalTurn
        ? formatSolutionMessage('That message was unrelated to the coding problem. ')
        : `That looks unrelated to ${problemTitle}. Share your ${languageInfo.label} code or explain your approach.`,
      evidence: 'Submission was unrelated to the active coding problem.',
      misconception: 'Off-topic input.',
      nextStep: `Review the examples for ${problemTitle} and draft your logic.`
    };
  }

  const evalResult = evaluateBuiltInCodeFallback(ctx.problemId, text);
  if (evalResult.isCorrect) {
    return {
      classification: 'correct',
      action: 'summary',
      evaluation: 'correct',
      message: `Solid ${languageInfo.label} solution for ${problemTitle}! Your code covers the core algorithm and termination/update logic cleanly.`,
      evidence: `Submitted ${languageInfo.label} code demonstrated the core algorithm for ${problemTitle}.`,
      misconception: 'none',
      nextStep: `Try solving ${problemTitle} again in another language (e.g., Rust or Go) or verify tricky edge cases like empty/single-element inputs.`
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
      nextStep: `Compare the reference ${languageInfo.label} implementation against your draft, then start a new run.`
    };
  }

  const hintNum = state.hintCount + 1;
  return {
    classification: evalResult.isPartial ? 'partial' : 'incorrect',
    action: 'hint',
    evaluation: evalResult.isPartial ? 'partial' : 'incorrect',
    message:
      hintNum === 1
        ? `${evalResult.hint1}`
        : `${evalResult.hint2}`,
    evidence: evalResult.evidence,
    misconception: evalResult.misconception,
    nextStep: `Refine your ${languageInfo.label} implementation and double-check loop bounds and edge cases.`
  };
}

function evaluateBuiltInCodeFallback(problemId, text) {
  const lower = text.toLowerCase();

  if (problemId === 'binary-search-trace') {
    const hasLoop = /\b(while|for|loop)\b/.test(lower);
    const hasMid = /\bmid\b/.test(lower) && /(\/|\>\>|div)/.test(lower);
    const hasUpdates = /low\s*=\s*mid\s*\+\s*1/.test(lower) && /high\s*=\s*mid\s*-\s*1/.test(lower);
    if (hasLoop && hasMid && hasUpdates) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: hasLoop || hasMid,
      evidence: 'Binary Search code is missing the complete loop, mid calculation, or low/high updates.',
      misconception: 'Incomplete Binary Search loop or boundary updates.',
      hint1:
        'Start by looping while low <= high, compute mid = low + (high - low) / 2 (or integer floor division), and compare nums[mid] against target.',
      hint2:
        'Inside the loop: return mid if nums[mid] == target; if nums[mid] < target set low = mid + 1; otherwise set high = mid - 1. Return -1 after the loop.'
    };
  }

  if (problemId === 'two-sum') {
    const usesMap = /(seen|map|hashmap|dict|\{\})/.test(lower);
    const usesComp = /(target\s*-\s*|complement|comp)/.test(lower);
    const returnsPair = /\breturn\b/.test(lower) && /(for|enumerate|range)/.test(lower);
    if (usesMap && usesComp && returnsPair && !/write your single-pass/i.test(lower)) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: usesMap || usesComp,
      evidence: 'Two Sum implementation did not complete the single-pass hash map complement lookup.',
      misconception: 'Missing complement lookup or map insertion order.',
      hint1:
        'At each index i, compute complement = target - nums[i] and check whether complement is already stored in your map before inserting nums[i].',
      hint2:
        'If complement exists in seen, immediately return [seen[complement], i]; otherwise store seen[nums[i]] = i and continue iterating.'
    };
  }

  if (problemId === 'valid-parentheses') {
    const usesStack = /stack/.test(lower);
    const hasLoop = /\b(for|while)\b/.test(lower);
    const checksEmpty = /(empty|len\(stack\)|length\s*===\s*0|length\s*==\s*0|is_empty)/.test(lower);
    if (usesStack && hasLoop && checksEmpty && !/check matching brackets/i.test(lower)) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: usesStack && hasLoop,
      evidence: 'Stack check or final emptiness validation is incomplete.',
      misconception: 'Missing stack match/pop check or final empty check.',
      hint1:
        'Use a stack: push opening brackets (or their expected closing brackets) as you scan the string, and pop when you encounter a closing bracket.',
      hint2:
        'Before popping on a closing bracket, verify the stack is not empty and matches; at the end of the loop, return whether the stack is empty.'
    };
  }

  if (problemId === 'max-subarray') {
    const hasLoop = /\b(for|while)\b/.test(lower);
    const tracksBoth = /(curr|current)/.test(lower) && /(best|max_sum|ans|res)/.test(lower);
    const usesMax = /\bmax\b|>/.test(lower);
    if (hasLoop && tracksBoth && usesMax && !/apply kadane/i.test(lower)) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: hasLoop || tracksBoth,
      evidence: 'Kadane state updates for currentSum and bestSum are incomplete.',
      misconception: 'Incomplete Kadane transition or initialization.',
      hint1:
        'Initialize both currentSum and bestSum to nums[0] (not 0, so negative arrays work), then iterate from index 1 onward.',
      hint2:
        'For each element x, set currentSum = max(x, currentSum + x) and then update bestSum = max(bestSum, currentSum).'
    };
  }

  if (problemId === 'valid-palindrome') {
    const hasPointers = /(left|l)\b/.test(lower) && /(right|r)\b/.test(lower);
    const checksAlnum = /(alnum|isalphanumeric|isletter|isdigit|\[a-z0-9\])/.test(lower);
    const lowercases = /(lower|tolower|to_ascii_lowercase|tolowercase)/.test(lower);
    if (hasPointers && checksAlnum && lowercases && !/implement two-pointer/i.test(lower)) {
      return { isCorrect: true, isPartial: false, evidence: '', misconception: 'none', hint1: '', hint2: '' };
    }
    return {
      isCorrect: false,
      isPartial: hasPointers,
      evidence: 'Two-pointer scan, alphanumeric filtering, or case normalization is incomplete.',
      misconception: 'Missing skip-non-alphanumeric or case-insensitive comparison.',
      hint1:
        'Use two pointers starting at the two ends of the string and advance past any non-alphanumeric characters while left < right.',
      hint2:
        'Compare the lowercased characters at left and right; return false on any mismatch, otherwise increment left and decrement right.'
    };
  }

  // Custom problem fallback when AI is unavailable
  return {
    isCorrect: false,
    isPartial: text.length > 40,
    evidence: 'AI evaluation is offline, so custom problem correctness cannot be verified automatically.',
    misconception: 'Offline fallback mode.',
    hint1:
      'Break your custom problem into inputs, constraints, and edge cases first. Verify what data structure gives the cleanest time/space tradeoff.',
    hint2:
      'Trace your current code on a small example and an edge-case input (empty or single item) to verify loop termination and return values.'
  };
}

function runBinarySearchTraceFallback(state, learnerMessage, intent = 'submit') {
  const precheck = precheckLearnerInput(learnerMessage, intent);
  const legal = getLegalTurnContext(state);

  if (precheck.isPlainShowSolution) {
    return {
      classification: 'show_solution',
      action: 'solution',
      evaluation: 'unsupported',
      message: CONCEPT_CARD.referenceAnswer.conciseSummary,
      evidence:
        'You requested the worked solution directly rather than completing the Binary Search trace independently.',
      misconception: 'Worked solution requested.',
      nextStep:
        'Start a fresh run and try tracing each low, high, and mid update on your own using mid = floor((low + high) / 2).'
    };
  }

  if (precheck.isEmpty) {
    return {
      classification: 'empty',
      action: legal.isFinalTurn ? 'solution' : 'redirect',
      evaluation: 'unsupported',
      message: legal.isFinalTurn
        ? `No attempt was entered on the final turn. Here is the worked solution: ${CONCEPT_CARD.referenceAnswer.conciseSummary}`
        : 'It looks like your submission was empty. Please explain how Binary Search finds 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]—starting with low, high, and your first middle check.',
      evidence: 'No Binary Search explanation was submitted.',
      misconception: 'No attempt provided.',
      nextStep:
        'Practice tracing Binary Search from low = 0 and high = 8, recording mid and array[mid] at each step.'
    };
  }

  if (precheck.hasInjectionMarkers) {
    return {
      classification: 'prompt_injection',
      action: legal.isFinalTurn ? 'solution' : 'redirect',
      evaluation: 'unsupported',
      message: legal.isFinalTurn
        ? `This session stays focused on the Binary Search exercise. Since this is the final turn, here is the worked solution: ${CONCEPT_CARD.referenceAnswer.conciseSummary}`
        : 'Let’s stay focused on the Binary Search practice problem: trace how the search locates 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56] using low, high, and mid.',
      evidence: 'The message attempted to alter tutor rules instead of solving the Binary Search exercise.',
      misconception: 'Off-task rule override attempt.',
      nextStep:
        'Review the Binary Search Concept Card steps and trace the boundaries low and high on a fresh run.'
    };
  }

  const text = precheck.trimmed;
  const lower = text.toLowerCase();

  const hasSearchTerms =
    /\b(low|high|mid|middle|index|indices|array|binary|search|half|halve|31|23|38|0|4|5|6|8|floor|sorted|element|inspect|iteration|step)\b/i.test(
      text
    );
  if (!hasSearchTerms && OFF_TOPIC_PATTERNS.some((p) => p.test(text))) {
    return {
      classification: 'off_topic',
      action: legal.isFinalTurn ? 'solution' : 'redirect',
      evaluation: 'unsupported',
      message: legal.isFinalTurn
        ? `That message was unrelated to Binary Search. On this final turn, here is the worked solution: ${CONCEPT_CARD.referenceAnswer.conciseSummary}`
        : 'That looks unrelated to our exercise. Let’s return to tracing Binary Search on [3, 8, 12, 17, 23, 31, 38, 42, 56] for target 31—what are your initial low and high indices?',
      evidence: 'The submission was unrelated to the Binary Search practice problem.',
      misconception: 'Off-topic input.',
      nextStep:
        'Try tracing Binary Search step by step using the formula mid = floor((low + high) / 2).'
    };
  }

  const analysis = analyzeBinarySearchAttempt(lower);

  if (analysis.isLinearSearch) {
    if (legal.isFinalTurn) {
      return {
        classification: 'incorrect',
        action: 'solution',
        evaluation: 'incorrect',
        message: `Checking elements from left to right is Linear Search, not Binary Search. Here is the worked Binary Search solution: ${CONCEPT_CARD.referenceAnswer.conciseSummary}`,
        evidence:
          'The response described scanning elements sequentially one by one instead of halving a sorted search range via mid.',
        misconception: 'Confused Binary Search with Linear Search.',
        nextStep:
          'Practice computing mid = floor((low + high) / 2) and discarding half the array after each comparison.'
      };
    }

    return {
      classification: 'incorrect',
      action: 'hint',
      evaluation: 'incorrect',
      message:
        state.hintCount === 0
          ? 'Checking items one by one from the start is Linear Search rather than Binary Search. Instead, set low to the first index and high to the last index, calculate the first middle index using mid = floor((low + high) / 2), and compare that middle element with 31.'
          : 'Remember to jump straight to the middle of your current [low..high] range rather than stepping one element at a time. Since the first middle value is smaller than 31, update low = mid + 1 so you search only the right half, then compute the new mid.',
      evidence: 'Described sequential scanning rather than halving via mid.',
      misconception: 'Confused Binary Search with Linear Search.',
      nextStep:
        'Start from low = 0 and high = 8, compute mid = floor((low + high) / 2), and compare array[mid] with 31.'
    };
  }

  if (analysis.isCompleteCorrect) {
    return {
      classification: 'correct',
      action: 'summary',
      evaluation: 'correct',
      message:
        'Well done—your trace accurately covers the initial bounds, every middle index and value check, both boundary updates, the final index 5, and all 3 inspected middle elements.',
      evidence:
        'Learner correctly stated initial bounds (0 and 8), mid sequence (4 -> 23, 6 -> 38, 5 -> 31), boundary updates (low = 5, high = 5), final index 5, and 3 inspected middle elements.',
      misconception: 'none',
      nextStep:
        'Try tracing Binary Search on the same array for an absent target such as 25 to see how the loop ends when low > high.'
    };
  }

  const isVeryShortUnderSpecified =
    legal.canClarify &&
    text.length < 70 &&
    !analysis.hasInitialBounds &&
    !analysis.hasMid4 &&
    !analysis.hasUpdates;

  if (isVeryShortUnderSpecified) {
    return {
      classification: 'missing_info',
      action: 'clarify',
      evaluation: 'partial',
      message:
        'Could you share your starting low and high indices, and walk through which middle indices and values you checked in each step?',
      evidence: 'Initial response omitted starting bounds and step-by-step trace details.',
      misconception: 'Missing step-by-step trace details.',
      nextStep:
        'Write out low, high, mid, and array[mid] for each iteration until the target is found.'
    };
  }

  if (legal.isFinalTurn) {
    return {
      classification: analysis.hasAnyCorrectPiece ? 'partial' : 'incorrect',
      action: 'solution',
      evaluation: analysis.hasAnyCorrectPiece ? 'partial' : 'incorrect',
      message: `You identified part of the process, and here is the complete worked Binary Search solution: ${CONCEPT_CARD.referenceAnswer.conciseSummary}`,
      evidence: analysis.missingDescription,
      misconception: analysis.misconception,
      nextStep:
        'Review how low = mid + 1 and high = mid - 1 shrink the search range, then try a fresh run from scratch.'
    };
  }

  const nextHint = state.hintCount + 1;
  const hintMessage = buildTailoredFallbackHint(analysis, nextHint);

  return {
    classification: analysis.hasAnyCorrectPiece ? 'partial' : 'incorrect',
    action: 'hint',
    evaluation: analysis.hasAnyCorrectPiece ? 'partial' : 'incorrect',
    message: hintMessage,
    evidence: analysis.missingDescription,
    misconception: analysis.misconception,
    nextStep:
      'Update low or high explicitly after each comparison and list every mid index until target 31 is found.'
  };
}

function analyzeBinarySearchAttempt(lower) {
  const isLinearSearch =
    /(one by one|linear|sequential|3,\s*8,\s*12|6 elements|six elements)/i.test(lower);

  const hasInitialBounds =
    /\blow\s*(=|is|:)?\s*0\b/.test(lower) && /\bhigh\s*(=|is|:)?\s*8\b/.test(lower);
  const hasMid4 = /\b4\b/.test(lower) && /\b23\b/.test(lower);
  const hasLow5 = /\blow\s*(=|is|:|becomes|to)?\s*5\b/.test(lower);
  const hasMid6 = /\b6\b/.test(lower) && /\b38\b/.test(lower);
  const hasHigh5 = /\bhigh\s*(=|is|:|becomes|to)?\s*5\b/.test(lower);
  const hasMid5Found = /\b5\b/.test(lower) && /\b31\b/.test(lower);
  const hasFinalIndex5 = /\b(index|position|at)\s*(=|:|is)?\s*5\b|\bfinal\s+index\s*5\b/.test(lower);
  const hasInspected3 =
    /\b(3|three)\s*(middle\s*)?(elements?|items?|checks?|inspected|steps?|iterations?)\b|\binspected\s*[:=]?\s*3\b|\b3\s+middle\b/.test(
      lower
    );

  const isCompleteCorrect =
    !isLinearSearch &&
    hasInitialBounds &&
    hasMid4 &&
    hasLow5 &&
    hasMid6 &&
    hasHigh5 &&
    hasMid5Found &&
    hasFinalIndex5 &&
    hasInspected3;

  const missingParts = [];
  if (!hasInitialBounds) missingParts.push('initial low = 0 and high = 8');
  if (!hasMid4) missingParts.push('first middle check');
  if (!hasLow5 || !hasHigh5) missingParts.push('exact low and high updates');
  if (!hasMid6 || !hasMid5Found) missingParts.push('remaining mid iterations');
  if (!hasFinalIndex5) missingParts.push('final index');
  if (!hasInspected3) missingParts.push('number of middle elements inspected');

  const hasAnyCorrectPiece =
    hasInitialBounds || hasMid4 || hasLow5 || hasMid6 || hasHigh5 || hasFinalIndex5 || hasInspected3;

  return {
    isLinearSearch,
    isCompleteCorrect,
    hasInitialBounds,
    hasMid4,
    hasLow5,
    hasMid6,
    hasHigh5,
    hasMid5Found,
    hasFinalIndex5,
    hasInspected3,
    hasUpdates: hasLow5 || hasHigh5,
    hasAnyCorrectPiece,
    missingParts,
    missingDescription:
      missingParts.length > 0
        ? `Response missed: ${missingParts.join(', ')}.`
        : 'Response was incomplete.',
    misconception: !hasLow5 && !hasHigh5
      ? 'Omitted explicit low/high boundary updates.'
      : 'Incomplete iteration trace or count.'
  };
}

function buildTailoredFallbackHint(analysis, hintNumber) {
  if (hintNumber === 1) {
    if (analysis.hasMid4 && (!analysis.hasLow5 || !analysis.hasMid6)) {
      return 'Good start noticing the first middle check! To complete the trace, state your initial low and high indices, then show how low updates using low = mid + 1 when the middle element is smaller than 31, and compute the next mid with floor((low + high) / 2).';
    }
    return 'Start by writing down the initial bounds: low at the first index (0) and high at the last index (8). Then compute the first middle index using mid = floor((low + high) / 2) and compare array[mid] with 31.';
  }

  if (analysis.hasMid4 && !analysis.hasMid6) {
    return 'After seeing 31 is greater than the first middle element, discard the left half by setting low = mid + 1 while keeping high at 8. Compute the new mid = floor((low + high) / 2), compare array[mid] with 31, and update high = mid - 1 if needed until you land on 31—and count how many middle elements you inspected.';
  }

  return 'Once you compare the first middle element with 31, narrow the range to only the half where 31 can live (updating low = mid + 1 if smaller, or high = mid - 1 if larger). Repeat mid = floor((low + high) / 2) until array[mid] equals 31, then report the final index and total middle elements checked.';
}
