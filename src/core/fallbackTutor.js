import { CONCEPT_CARD } from './conceptCard.js';
import { getLegalTurnContext, precheckLearnerInput } from './stateMachine.js';

export const FALLBACK_LABEL = 'Fallback guidance — AI unavailable';

const OFF_TOPIC_PATTERNS = [
  /\b(weather|joke|recipe|movie|music|bitcoin|stocks|football|cricket|politics|python code|javascript code)\b/i,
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

  // Check if clearly off-topic (no binary search / array / index / boundary vocabulary)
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

  // Evaluate Binary Search trace completeness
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

  // Ambiguous short/under-specified Turn 1 answer with no clear wrong algorithm -> neutral clarification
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

  // Partial or incorrect attempt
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

  // Hint 2: more specific progressive guidance without revealing the final answer
  if (analysis.hasMid4 && !analysis.hasMid6) {
    return 'After seeing 31 is greater than the first middle element, discard the left half by setting low = mid + 1 while keeping high at 8. Compute the new mid = floor((low + high) / 2), compare array[mid] with 31, and update high = mid - 1 if needed until you land on 31—and count how many middle elements you inspected.';
  }

  return 'Once you compare the first middle element with 31, narrow the range to only the half where 31 can live (updating low = mid + 1 if smaller, or high = mid - 1 if larger). Repeat mid = floor((low + high) / 2) until array[mid] equals 31, then report the final index and total middle elements checked.';
}
