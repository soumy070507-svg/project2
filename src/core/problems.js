import { CONCEPT_CARD } from './conceptCard.js';

export const DEFAULT_PROBLEM_ID = 'binary-search-trace';
export const DEFAULT_LANGUAGE_ID = 'concept';

export const SUPPORTED_LANGUAGES = Object.freeze([
  { id: 'concept', label: 'Concept Trace', shortLabel: 'Trace', isCode: false },
  { id: 'python', label: 'Python', shortLabel: 'Python', isCode: true },
  { id: 'java', label: 'Java', shortLabel: 'Java', isCode: true },
  { id: 'go', label: 'Go (Golang)', shortLabel: 'Go', isCode: true },
  { id: 'rust', label: 'Rust', shortLabel: 'Rust', isCode: true },
  { id: 'javascript', label: 'JavaScript', shortLabel: 'JS', isCode: true }
]);

const LANGUAGE_MAP = new Map(SUPPORTED_LANGUAGES.map((l) => [l.id, l]));

export const PROBLEM_CATALOG = Object.freeze([
  {
    id: 'binary-search-trace',
    title: 'Binary Search',
    category: 'Searching · O(log n)',
    difficulty: 'Core Challenge',
    learningObjective: CONCEPT_CARD.learningObjective,
    overview: CONCEPT_CARD.overview,
    algorithmSteps: CONCEPT_CARD.algorithmSteps,
    importantPoints: CONCEPT_CARD.importantPoints,
    examples: [
      {
        input: 'nums = [3, 8, 12, 17, 23, 31, 38, 42, 56], target = 31',
        output: '5',
        note: 'Found at index 5 after inspecting 3 middle elements.'
      }
    ],
    taskItems: CONCEPT_CARD.practiceProblem.taskItems,
    hasInteractiveArray: true,
    practiceArray: CONCEPT_CARD.practiceProblem.array,
    practiceTarget: CONCEPT_CARD.practiceProblem.target,
    starterCode: {
      python: `def binary_search(nums: list[int], target: int) -> int:\n    low, high = 0, len(nums) - 1\n    # Write your loop and boundary updates here\n    return -1\n`,
      java: `class Solution {\n    public int binarySearch(int[] nums, int target) {\n        int low = 0, high = nums.length - 1;\n        // Write your loop and boundary updates here\n        return -1;\n    }\n}\n`,
      go: `func binarySearch(nums []int, target int) int {\n    low, high := 0, len(nums)-1\n    // Write your loop and boundary updates here\n    return -1\n}\n`,
      rust: `pub fn binary_search(nums: &[i32], target: i32) -> i32 {\n    if nums.is_empty() {\n        return -1;\n    }\n    // Be careful with usize underflow when mid == 0\n    -1\n}\n`,
      javascript: `function binarySearch(nums, target) {\n  let low = 0;\n  let high = nums.length - 1;\n  // Write your loop and boundary updates here\n  return -1;\n}\n`
    },
    referenceSolutions: {
      python: `def binary_search(nums: list[int], target: int) -> int:\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1`,
      java: `class Solution {\n    public int binarySearch(int[] nums, int target) {\n        int low = 0, high = nums.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n}`,
      go: `func binarySearch(nums []int, target int) int {\n    low, high := 0, len(nums)-1\n    for low <= high {\n        mid := low + (high-low)/2\n        if nums[mid] == target {\n            return mid\n        } else if nums[mid] < target {\n            low = mid + 1\n        } else {\n            high = mid - 1\n        }\n    }\n    return -1\n}`,
      rust: `pub fn binary_search(nums: &[i32], target: i32) -> i32 {\n    let mut low: isize = 0;\n    let mut high: isize = nums.len() as isize - 1;\n    while low <= high {\n        let mid = low + (high - low) / 2;\n        let val = nums[mid as usize];\n        if val == target {\n            return mid as i32;\n        } else if val < target {\n            low = mid + 1;\n        } else {\n            high = mid - 1;\n        }\n    }\n    -1\n}`,
      javascript: `function binarySearch(nums, target) {\n  let low = 0, high = nums.length - 1;\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`
    }
  },
  {
    id: 'two-sum',
    title: 'Two Sum',
    category: 'Hash Map · O(n)',
    difficulty: 'Easy',
    learningObjective:
      'Use a hash map to store previously seen values and their indices so each complement check runs in O(1) average time.',
    overview:
      'Given an integer array nums and an integer target, return the two zero-based indices whose values add up to target. You may assume exactly one valid pair exists and cannot reuse the same index twice.',
    algorithmSteps: [
      'Maintain a map from number value to its index as you iterate.',
      'For each nums[i], compute complement = target - nums[i].',
      'If complement is already in the map, return [map[complement], i].',
      'Otherwise store nums[i] -> i in the map and continue.'
    ],
    importantPoints: [
      'Check for the complement before inserting the current index to avoid reusing an element.',
      'Target time complexity: O(n), auxiliary space: O(n).',
      'Handles negative numbers and duplicates cleanly when checking before insertion.'
    ],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        note: 'nums[0] + nums[1] == 2 + 7 == 9.'
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
        note: 'Cannot use index 0 twice.'
      }
    ],
    taskItems: [
      'Track seen value -> index in a hash map/dictionary.',
      'Compute the needed complement at each index.',
      'Return the pair in O(n) time without nested loops.'
    ],
    hasInteractiveArray: false,
    starterCode: {
      python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    # Write your single-pass lookup here\n    return []\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        // Write your single-pass lookup here\n        return new int[]{};\n    }\n}\n`,
      go: `func twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    // Write your single-pass lookup here\n    return nil\n}\n`,
      rust: `use std::collections::HashMap;\n\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    let mut seen: HashMap<i32, usize> = HashMap::new();\n    // Write your single-pass lookup here\n    vec![]\n}\n`,
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  // Write your single-pass lookup here\n  return [];\n}\n`
    },
    referenceSolutions: {
      python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in seen:\n            return [seen[comp], i]\n        seen[num] = i\n    return []`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int comp = target - nums[i];\n            if (seen.containsKey(comp)) return new int[]{seen.get(comp), i};\n            seen.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}`,
      go: `func twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    for i, num := range nums {\n        if idx, ok := seen[target-num]; ok {\n            return []int{idx, i}\n        }\n        seen[num] = i\n    }\n    return nil\n}`,
      rust: `use std::collections::HashMap;\n\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    let mut seen: HashMap<i32, usize> = HashMap::new();\n    for (i, &num) in nums.iter().enumerate() {\n        let comp = target - num;\n        if let Some(&idx) = seen.get(&comp) {\n            return vec![idx as i32, i as i32];\n        }\n        seen.insert(num, i);\n    }\n    vec![]\n}`,
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (seen.has(comp)) return [seen.get(comp), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`
    }
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    category: 'Stack · O(n)',
    difficulty: 'Easy',
    learningObjective:
      'Use a LIFO stack to validate matching and properly nested bracket pairs in a single pass.',
    overview:
      'Given a string s containing only (), {}, and [], determine if every opening bracket is closed by the same type of bracket in the correct order.',
    algorithmSteps: [
      'Initialize an empty stack to store pending opening brackets (or expected closing brackets).',
      'When you see an opening bracket, push onto the stack.',
      'When you see a closing bracket, verify the stack is non-empty and the top matches.',
      'Return true only if the stack is empty at the end.'
    ],
    importantPoints: [
      'Guard against popping from an empty stack when a closing bracket arrives first.',
      'Remember to check stack emptiness at the end (e.g., "(" must return false).',
      'Time complexity: O(n), space complexity: O(n).'
    ],
    examples: [
      { input: 's = "({[]})"', output: 'true', note: 'Properly nested pairs.' },
      { input: 's = "([)]"', output: 'false', note: 'Mismatched closing order.' }
    ],
    taskItems: [
      'Push opening brackets or expected closers onto a stack.',
      'Handle empty-stack and mismatch edge cases.',
      'Confirm the stack is empty after scanning all characters.'
    ],
    hasInteractiveArray: false,
    starterCode: {
      python: `def is_valid(s: str) -> bool:\n    stack = []\n    # Check matching brackets with a stack\n    return False\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> stack = new ArrayDeque<>();\n        // Check matching brackets with a stack\n        return false;\n    }\n}\n`,
      go: `func isValid(s string) bool {\n    stack := []rune{}\n    // Check matching brackets with a stack\n    return false\n}\n`,
      rust: `pub fn is_valid(s: String) -> bool {\n    let mut stack: Vec<char> = Vec::new();\n    // Check matching brackets with a stack\n    false\n}\n`,
      javascript: `function isValid(s) {\n  const stack = [];\n  // Check matching brackets with a stack\n  return false;\n}\n`
    },
    referenceSolutions: {
      python: `def is_valid(s: str) -> bool:\n    pairs = {')': '(', '}': '{', ']': '['}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return len(stack) == 0`,
      java: `import java.util.*;\n\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> stack = new ArrayDeque<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(') stack.push(')');\n            else if (c == '{') stack.push('}');\n            else if (c == '[') stack.push(']');\n            else if (stack.isEmpty() || stack.pop() != c) return false;\n        }\n        return stack.isEmpty();\n    }\n}`,
      go: `func isValid(s string) bool {\n    pairs := map[rune]rune{')': '(', '}': '{', ']': '['}\n    stack := []rune{}\n    for _, ch := range s {\n        if open, isClose := pairs[ch]; isClose {\n            if len(stack) == 0 || stack[len(stack)-1] != open {\n                return false\n            }\n            stack = stack[:len(stack)-1]\n        } else {\n            stack = append(stack, ch)\n        }\n    }\n    return len(stack) == 0\n}`,
      rust: `pub fn is_valid(s: String) -> bool {\n    let mut stack = Vec::new();\n    for ch in s.chars() {\n        match ch {\n            '(' => stack.push(')'),\n            '{' => stack.push('}'),\n            '[' => stack.push(']'),\n            ')' | '}' | ']' => {\n                if stack.pop() != Some(ch) {\n                    return false;\n                }\n            }\n            _ => return false,\n        }\n    }\n    stack.is_empty()\n}`,
      javascript: `function isValid(s) {\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  const stack = [];\n  for (const ch of s) {\n    if (pairs[ch]) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}`
    }
  },
  {
    id: 'max-subarray',
    title: 'Maximum Subarray',
    category: 'Kadane’s Algorithm · O(n)',
    difficulty: 'Medium',
    learningObjective:
      'Track the best subarray sum ending at each index and reset when a running prefix becomes harmful.',
    overview:
      'Given a non-empty integer array nums, find the contiguous subarray with the largest sum and return its sum.',
    algorithmSteps: [
      'Initialize currentSum = nums[0] and bestSum = nums[0].',
      'For each subsequent element x, choose max(x, currentSum + x).',
      'Update bestSum = max(bestSum, currentSum).',
      'Return bestSum.'
    ],
    importantPoints: [
      'Initialize with nums[0] rather than 0 so all-negative arrays work accurately.',
      'Time complexity: O(n), auxiliary space: O(1).'
    ],
    examples: [
      { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', note: 'Subarray [4, -1, 2, 1] has sum 6.' },
      { input: 'nums = [-5, -2, -8]', output: '-2', note: 'All-negative edge case.' }
    ],
    taskItems: [
      'Handle all-negative arrays without returning 0.',
      'Decide at each element whether to extend or restart.',
      'Achieve O(n) time and O(1) extra space.'
    ],
    hasInteractiveArray: false,
    starterCode: {
      python: `def max_subarray(nums: list[int]) -> int:\n    # Apply Kadane's algorithm\n    return 0\n`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        // Apply Kadane's algorithm\n        return 0;\n    }\n}\n`,
      go: `func maxSubArray(nums []int) int {\n    // Apply Kadane's algorithm\n    return 0\n}\n`,
      rust: `pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    // Apply Kadane's algorithm\n    0\n}\n`,
      javascript: `function maxSubArray(nums) {\n  // Apply Kadane's algorithm\n  return 0;\n}\n`
    },
    referenceSolutions: {
      python: `def max_subarray(nums: list[int]) -> int:\n    curr = best = nums[0]\n    for x in nums[1:]:\n        curr = max(x, curr + x)\n        best = max(best, curr)\n    return best`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        int curr = nums[0], best = nums[0];\n        for (int i = 1; i < nums.length; i++) {\n            curr = Math.max(nums[i], curr + nums[i]);\n            best = Math.max(best, curr);\n        }\n        return best;\n    }\n}`,
      go: `func maxSubArray(nums []int) int {\n    curr, best := nums[0], nums[0]\n    for _, x := range nums[1:] {\n        if curr+x > x {\n            curr += x\n        } else {\n            curr = x\n        }\n        if curr > best {\n            best = curr\n        }\n    }\n    return best\n}`,
      rust: `pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    let mut curr = nums[0];\n    let mut best = nums[0];\n    for &x in &nums[1..] {\n        curr = x.max(curr + x);\n        best = best.max(curr);\n    }\n    best\n}`,
      javascript: `function maxSubArray(nums) {\n  let curr = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    curr = Math.max(nums[i], curr + nums[i]);\n    best = Math.max(best, curr);\n  }\n  return best;\n}`
    }
  },
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    category: 'Two Pointers · O(1) Space',
    difficulty: 'Easy',
    learningObjective:
      'Compare characters from both ends inward with two pointers while skipping non-alphanumeric characters.',
    overview:
      'Given a string s, return true if it reads the same forward and backward after converting uppercase letters to lowercase and ignoring non-alphanumeric characters.',
    algorithmSteps: [
      'Start left = 0 and right = length - 1.',
      'Advance left while s[left] is not alphanumeric (and left < right).',
      'Move right backward while s[right] is not alphanumeric (and left < right).',
      'Compare lowercased characters; if unequal return false, else move both inward.'
    ],
    importantPoints: [
      'Using two pointers avoids allocating a filtered copy, keeping auxiliary space at O(1).',
      'Time complexity: O(n).'
    ],
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true', note: 'Ignoring spaces/punctuation gives "amanaplanacanalpanama".' },
      { input: 's = "race a car"', output: 'false', note: 'Mismatch between e and a.' }
    ],
    taskItems: [
      'Use two pointers (left and right) moving inward.',
      'Skip non-alphanumeric characters safely.',
      'Compare case-insensitively in O(n) time.'
    ],
    hasInteractiveArray: false,
    starterCode: {
      python: `def is_palindrome(s: str) -> bool:\n    left, right = 0, len(s) - 1\n    # Implement two-pointer check\n    return True\n`,
      java: `class Solution {\n    public boolean isPalindrome(String s) {\n        int left = 0, right = s.length() - 1;\n        // Implement two-pointer check\n        return true;\n    }\n}\n`,
      go: `func isPalindrome(s string) bool {\n    // Implement two-pointer check (or rune slice)\n    return true\n}\n`,
      rust: `pub fn is_palindrome(s: String) -> bool {\n    let chars: Vec<char> = s.chars().collect();\n    // Implement two-pointer check\n    true\n}\n`,
      javascript: `function isPalindrome(s) {\n  let left = 0, right = s.length - 1;\n  // Implement two-pointer check\n  return true;\n}\n`
    },
    referenceSolutions: {
      python: `def is_palindrome(s: str) -> bool:\n    left, right = 0, len(s) - 1\n    while left < right:\n        while left < right and not s[left].isalnum():\n            left += 1\n        while left < right and not s[right].isalnum():\n            right -= 1\n        if s[left].lower() != s[right].lower():\n            return False\n        left += 1\n        right -= 1\n    return True`,
      java: `class Solution {\n    public boolean isPalindrome(String s) {\n        int l = 0, r = s.length() - 1;\n        while (l < r) {\n            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;\n            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;\n            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;\n            l++;\n            r--;\n        }\n        return true;\n    }\n}`,
      go: `import "unicode"\n\nfunc isPalindrome(s string) bool {\n    runes := []rune(s)\n    l, r := 0, len(runes)-1\n    for l < r {\n        for l < r && !unicode.IsLetter(runes[l]) && !unicode.IsDigit(runes[l]) {\n            l++\n        }\n        for l < r && !unicode.IsLetter(runes[r]) && !unicode.IsDigit(runes[r]) {\n            r--\n        }\n        if unicode.ToLower(runes[l]) != unicode.ToLower(runes[r]) {\n            return false\n        }\n        l++\n        r--\n    }\n    return true\n}`,
      rust: `pub fn is_palindrome(s: String) -> bool {\n    let chars: Vec<char> = s.chars().collect();\n    let (mut l, mut r) = (0usize, chars.len());\n    while l < r {\n        if !chars[l].is_alphanumeric() { l += 1; continue; }\n        if !chars[r - 1].is_alphanumeric() { r -= 1; continue; }\n        if chars[l].to_ascii_lowercase() != chars[r - 1].to_ascii_lowercase() {\n            return false;\n        }\n        l += 1;\n        r -= 1;\n    }\n    true\n}`,
      javascript: `function isPalindrome(s) {\n  let l = 0, r = s.length - 1;\n  const isAlnum = (c) => /[a-z0-9]/i.test(c);\n  while (l < r) {\n    while (l < r && !isAlnum(s[l])) l++;\n    while (l < r && !isAlnum(s[r])) r--;\n    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;\n    l++;\n    r--;\n  }\n  return true;\n}`
    }
  },
  {
    id: 'custom',
    title: 'Custom Coding Problem',
    category: 'Any Algorithm or Coding Task',
    difficulty: 'Flexible',
    learningObjective:
      'Reason through any coding problem of your choice with Socratic guidance in Python, Java, Go, Rust, JavaScript, or Concept Trace.',
    overview:
      'Enter your own coding problem statement below, pick your preferred language, and submit your code or approach. The AI tutor will evaluate your logic, spot bugs or edge cases, and guide you in 3 turns without spoiling the answer early.',
    algorithmSteps: [
      'Write or paste the problem statement you want to solve.',
      'Select Python, Java, Go, Rust, JavaScript, or Concept Trace.',
      'Draft your solution or reasoning—partial code is always welcome.'
    ],
    importantPoints: [
      'All Socratic rules still apply: max 3 turns, max 2 progressive hints, max 1 neutral clarification.',
      'Code is analyzed statically by the AI tutor—no unsafe arbitrary execution on the server.'
    ],
    examples: [],
    taskItems: [
      'State the problem clearly in the Custom Question box.',
      'Write your attempt in your chosen language (or explain your steps).',
      'Refine based on tailored Socratic hints.'
    ],
    hasInteractiveArray: false,
    starterCode: {
      python: `def solve():\n    # Write your Python solution here\n    pass\n`,
      java: `class Solution {\n    public void solve() {\n        // Write your Java solution here\n    }\n}\n`,
      go: `package main\n\nfunc solve() {\n    // Write your Go solution here\n}\n`,
      rust: `pub fn solve() {\n    // Write your Rust solution here\n}\n`,
      javascript: `function solve() {\n  // Write your JavaScript solution here\n}\n`
    },
    referenceSolutions: {}
  }
]);

const PROBLEM_MAP = new Map(PROBLEM_CATALOG.map((p) => [p.id, p]));

export function getPublicCatalog() {
  return {
    languages: SUPPORTED_LANGUAGES,
    problems: PROBLEM_CATALOG.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      difficulty: p.difficulty,
      learningObjective: p.learningObjective,
      overview: p.overview,
      algorithmSteps: p.algorithmSteps,
      importantPoints: p.importantPoints,
      examples: p.examples,
      taskItems: p.taskItems,
      hasInteractiveArray: p.hasInteractiveArray,
      practiceArray: p.practiceArray || null,
      practiceTarget: p.practiceTarget ?? null,
      starterCode: p.starterCode
    }))
  };
}

/**
 * Resolves and sanitizes problem + language context for a run.
 * @param {{ problemId?: string, language?: string, customProblem?: { title?: string, prompt?: string } }} [opts]
 */
export function resolveProblemContext(opts = {}) {
  const problemId = PROBLEM_MAP.has(opts.problemId) ? opts.problemId : DEFAULT_PROBLEM_ID;
  const language = LANGUAGE_MAP.has(opts.language) ? opts.language : DEFAULT_LANGUAGE_ID;
  const baseProblem = PROBLEM_MAP.get(problemId);
  const languageInfo = LANGUAGE_MAP.get(language);

  let customProblem = null;
  if (problemId === 'custom') {
    const rawTitle = String(opts.customProblem?.title || '').trim().slice(0, 120);
    const rawPrompt = String(opts.customProblem?.prompt || '').trim().slice(0, 2000);
    customProblem = {
      title: rawTitle || 'Custom Coding Problem',
      prompt:
        rawPrompt ||
        'Describe the coding problem you want to solve and share your initial attempt or code.'
    };
  }

  return {
    problem: baseProblem,
    problemId,
    language,
    languageInfo,
    customProblem,
    isDefaultBinarySearchTrace: problemId === DEFAULT_PROBLEM_ID && language === 'concept'
  };
}
