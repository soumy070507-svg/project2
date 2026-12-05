export const CONCEPT_CARD = Object.freeze({
  title: 'Binary Search',
  learningObjective:
    'Explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.',
  overview:
    'Binary Search is an efficient searching algorithm used to find an element in an ascending sorted collection. Instead of checking every element one by one, it repeatedly divides the search range into two halves.',
  algorithmSteps: [
    'Initialise low to the first index (0) and high to the last index.',
    'Calculate the middle index: mid = floor((low + high) / 2).',
    'Compare array[mid] with the target: if equal, the target is found and search stops.',
    'If array[mid] is smaller than the target, search the right half by setting low = mid + 1.',
    'If array[mid] is greater than the target, search the left half by setting high = mid - 1.',
    'Repeat while low <= high. If low > high, the target is not present.'
  ],
  importantPoints: [
    'The input must be sorted in ascending order.',
    'Array indexing starts from zero.',
    'Each iteration eliminates approximately half of the remaining search range.',
    'Time complexity: O(log n).',
    'Auxiliary space for the iterative approach: O(1).',
    'This concept card assumes distinct values.'
  ],
  practiceProblem: {
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    taskItems: [
      'The initial values of low and high.',
      'The mid index and corresponding array element in every iteration.',
      'How low or high changes after each comparison.',
      'The final index at which the target is found.',
      'The number of middle elements inspected.'
    ]
  },
  referenceAnswer: {
    initialLow: 0,
    initialHigh: 8,
    finalIndex: 5,
    inspectedCount: 3,
    iterations: [
      {
        iteration: 1,
        low: 0,
        high: 8,
        mid: 4,
        value: 23,
        decision: '31 is greater than 23. Search the right half by setting low = 5.'
      },
      {
        iteration: 2,
        low: 5,
        high: 8,
        mid: 6,
        value: 38,
        decision: '31 is smaller than 38. Search the left half by setting high = 5.'
      },
      {
        iteration: 3,
        low: 5,
        high: 5,
        mid: 5,
        value: 31,
        decision: 'array[5] equals 31. Target found at index 5.'
      }
    ],
    conciseSummary:
      'Start with low = 0 and high = 8. Iteration 1: mid = floor((0 + 8) / 2) = 4, array[4] = 23; since 31 > 23, discard the left half and set low = 5. Iteration 2: mid = floor((5 + 8) / 2) = 6, array[6] = 38; since 31 < 38, discard the right half and set high = 5. Iteration 3: mid = floor((5 + 5) / 2) = 5, array[5] = 31, matching the target. The target 31 is found at index 5 after inspecting 3 middle elements (23, 38, 31).'
  },
  evaluationCheckpoints: [
    'Why Binary Search requires sorted input.',
    'How the middle index is calculated using floor((low + high) / 2).',
    'Why one half of the search range can be discarded after each comparison.',
    'How low and high are updated (low = mid + 1 or high = mid - 1).',
    'Why the algorithm terminates when the target is found or low > high.'
  ]
});

/**
 * Returns the public-facing Concept Card payload for the browser UI.
 * Deliberately excludes the worked reference answer so it cannot leak into client state prematurely.
 */
export function getPublicConceptCard() {
  return {
    title: CONCEPT_CARD.title,
    learningObjective: CONCEPT_CARD.learningObjective,
    overview: CONCEPT_CARD.overview,
    algorithmSteps: CONCEPT_CARD.algorithmSteps,
    importantPoints: CONCEPT_CARD.importantPoints,
    practiceProblem: CONCEPT_CARD.practiceProblem
  };
}
