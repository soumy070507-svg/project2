export const DEFAULT_PROBLEM_ID = 'two-sum';
export const DEFAULT_LANGUAGE_ID = 'javascript';

export const SUPPORTED_LANGUAGES = Object.freeze([
  { id: 'javascript', label: 'JavaScript', shortLabel: 'JS', isCode: true, runtime: 'worker' },
  { id: 'python', label: 'Python', shortLabel: 'Python', isCode: true, runtime: 'verifier' },
  { id: 'java', label: 'Java', shortLabel: 'Java', isCode: true, runtime: 'verifier' },
  { id: 'go', label: 'Go (Golang)', shortLabel: 'Go', isCode: true, runtime: 'verifier' },
  { id: 'rust', label: 'Rust', shortLabel: 'Rust', isCode: true, runtime: 'verifier' }
]);

const LANGUAGE_MAP = new Map(SUPPORTED_LANGUAGES.map((l) => [l.id, l]));

export const PROBLEM_CATALOG = Object.freeze([
  {
    id: 'two-sum',
    number: 1,
    title: 'Two Sum',
    category: 'Arrays & Hash Map',
    difficulty: 'Easy',
    mostAsked: true,
    askedCompanies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Apple', 'Adobe'],
    entryFunction: 'twoSum',
    learningObjective:
      'Use a hash map to track seen values and their indices so complement lookups run in O(1) average time.',
    overview:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. Each input has one valid solution and you may not use the same element twice.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      'Only one valid answer exists; return indices in order [first, second].'
    ],
    algorithmSteps: [
      'Create a hash map storing value -> index for numbers visited so far.',
      'For each index i, compute complement = target - nums[i].',
      'If complement exists in the map, return [seen[complement], i].',
      'Otherwise record seen[nums[i]] = i and move forward.'
    ],
    importantPoints: [
      'Check for the complement before inserting nums[i] so duplicates like [3, 3] work properly.',
      'Target complexity: O(n) time, O(n) space.'
    ],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', note: '2 + 7 = 9' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', note: '2 + 4 = 6' }
    ],
    taskItems: [
      'Track visited values in a hash map/dictionary.',
      'Check target - nums[i] before inserting current index.',
      'Pass all 4 test cases including duplicate & negative inputs.'
    ],
    testCases: [
      { id: 1, label: 'Basic pair', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: 2, label: 'Unordered values', args: [[3, 2, 4], 6], expected: [1, 2] },
      { id: 3, label: 'Duplicate values', args: [[3, 3], 6], expected: [0, 1] },
      { id: 4, label: 'Negative numbers', args: [[-3, 4, 3, 90], 0], expected: [0, 2] }
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  // Return [i, j] where nums[i] + nums[j] === target\n  return [];\n}\n`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    # Return [i, j] where nums[i] + nums[j] == target\n    return []\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        // Return new int[]{i, j}\n        return new int[]{};\n    }\n}\n`,
      go: `func twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    // Return []int{i, j}\n    return nil\n}\n`,
      rust: `use std::collections::HashMap;\n\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    let mut seen: HashMap<i32, usize> = HashMap::new();\n    // Return vec![i as i32, j as i32]\n    vec![]\n}\n`
    },
    referenceSolutions: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (seen.has(comp)) return [seen.get(comp), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in seen:\n            return [seen[comp], i]\n        seen[num] = i\n    return []`,
      java: `import java.util.*;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int comp = target - nums[i];\n            if (seen.containsKey(comp)) return new int[]{seen.get(comp), i};\n            seen.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}`,
      go: `func twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    for i, num := range nums {\n        if idx, ok := seen[target-num]; ok {\n            return []int{idx, i}\n        }\n        seen[num] = i\n    }\n    return nil\n}`,
      rust: `use std::collections::HashMap;\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    let mut seen: HashMap<i32, usize> = HashMap::new();\n    for (i, &num) in nums.iter().enumerate() {\n        let comp = target - num;\n        if let Some(&idx) = seen.get(&comp) {\n            return vec![idx as i32, i as i32];\n        }\n        seen.insert(num, i);\n    }\n    vec![]\n}`
    }
  },
  {
    id: 'valid-parentheses',
    number: 2,
    title: 'Valid Parentheses',
    category: 'Stack',
    difficulty: 'Easy',
    mostAsked: true,
    askedCompanies: ['Amazon', 'Meta', 'Google', 'Bloomberg', 'Microsoft'],
    entryFunction: 'isValid',
    learningObjective:
      'Validate nested and sequential brackets in one pass using a LIFO stack.',
    overview:
      'Given a string s containing only the characters (, ), {, }, [ and ], determine if the input string is valid: every open bracket must be closed by the same type of bracket in the correct order.',
    constraints: [
      '1 <= s.length <= 10^4',
      's consists only of parentheses characters ()[]{}'
    ],
    algorithmSteps: [
      'Initialize an empty stack.',
      'Push opening brackets (or their expected closing pair) onto the stack.',
      'On a closing bracket, check the stack is non-empty and the top matches.',
      'Return true only if the stack is empty after scanning all characters.'
    ],
    importantPoints: [
      'Always guard against popping from an empty stack when a closer comes first.',
      'Unclosed openers mean the stack stays non-empty at the end.',
      'O(n) time, O(n) space.'
    ],
    examples: [
      { input: 's = "({[]})"', output: 'true', note: 'Balanced and properly nested' },
      { input: 's = "([)]"', output: 'false', note: 'Wrong closing order' }
    ],
    taskItems: [
      'Use a stack for LIFO bracket matching.',
      'Handle empty-stack and leftover-opener cases.',
      'Pass all 4 test cases.'
    ],
    testCases: [
      { id: 1, label: 'Nested valid', args: ['({[]})'], expected: true },
      { id: 2, label: 'Sequential valid', args: ['()[]{}'], expected: true },
      { id: 3, label: 'Crossed order', args: ['([)]'], expected: false },
      { id: 4, label: 'Unclosed / Leading closer', args: [']('], expected: false }
    ],
    starterCode: {
      javascript: `function isValid(s) {\n  const stack = [];\n  // Validate matching brackets using stack\n  return false;\n}\n`,
      python: `def is_valid(s: str) -> bool:\n    stack = []\n    # Validate matching brackets using stack\n    return False\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> stack = new ArrayDeque<>();\n        return false;\n    }\n}\n`,
      go: `func isValid(s string) bool {\n    stack := []rune{}\n    return false\n}\n`,
      rust: `pub fn is_valid(s: String) -> bool {\n    let mut stack: Vec<char> = Vec::new();\n    false\n}\n`
    },
    referenceSolutions: {
      javascript: `function isValid(s) {\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  const stack = [];\n  for (const ch of s) {\n    if (pairs[ch]) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}`,
      python: `def is_valid(s: str) -> bool:\n    pairs = {')': '(', '}': '{', ']': '['}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return len(stack) == 0`,
      java: `import java.util.*;\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> stack = new ArrayDeque<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(') stack.push(')');\n            else if (c == '{') stack.push('}');\n            else if (c == '[') stack.push(']');\n            else if (stack.isEmpty() || stack.pop() != c) return false;\n        }\n        return stack.isEmpty();\n    }\n}`,
      go: `func isValid(s string) bool {\n    pairs := map[rune]rune{')': '(', '}': '{', ']': '['}\n    stack := []rune{}\n    for _, ch := range s {\n        if open, ok := pairs[ch]; ok {\n            if len(stack) == 0 || stack[len(stack)-1] != open { return false }\n            stack = stack[:len(stack)-1]\n        } else {\n            stack = append(stack, ch)\n        }\n    }\n    return len(stack) == 0\n}`,
      rust: `pub fn is_valid(s: String) -> bool {\n    let mut stack = Vec::new();\n    for ch in s.chars() {\n        match ch {\n            '(' => stack.push(')'),\n            '{' => stack.push('}'),\n            '[' => stack.push(']'),\n            ')' | '}' | ']' => if stack.pop() != Some(ch) { return false; },\n            _ => return false,\n        }\n    }\n    stack.is_empty()\n}`
    }
  },
  {
    id: 'buy-sell-stock',
    number: 3,
    title: 'Best Time to Buy & Sell Stock',
    category: 'Greedy & Sliding Window',
    difficulty: 'Easy',
    mostAsked: true,
    askedCompanies: ['Amazon', 'Meta', 'Google', 'Goldman Sachs', 'Microsoft'],
    entryFunction: 'maxProfit',
    learningObjective:
      'Track the running minimum buy price while maximizing potential profit in one O(n) pass.',
    overview:
      'Given an array prices where prices[i] is the price of a stock on day i, return the maximum profit you can achieve from a single buy followed by a later sell. If no profit is possible, return 0.',
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    algorithmSteps: [
      'Track minPrice = Infinity (or prices[0]) and maxProfit = 0.',
      'For each day price, update minPrice = min(minPrice, price).',
      'Compute profit = price - minPrice and update maxProfit = max(maxProfit, profit).',
      'Return maxProfit.'
    ],
    importantPoints: [
      'You must buy before you sell (cannot sell on an earlier day).',
      'O(n) time and O(1) space.'
    ],
    examples: [
      { input: 'prices = [7, 1, 5, 3, 6, 4]', output: '5', note: 'Buy at 1 (day 1), sell at 6 (day 4)' },
      { input: 'prices = [7, 6, 4, 3, 1]', output: '0', note: 'Monotonically decreasing -> 0 profit' }
    ],
    taskItems: [
      'Maintain running minimum price seen so far.',
      'Track maximum profit without nested loops.',
      'Return 0 when prices only decrease.'
    ],
    testCases: [
      { id: 1, label: 'Standard swing', args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { id: 2, label: 'Decreasing prices', args: [[7, 6, 4, 3, 1]], expected: 0 },
      { id: 3, label: 'Single day', args: [[5]], expected: 0 },
      { id: 4, label: 'Late peak', args: [[2, 4, 1, 7]], expected: 6 }
    ],
    starterCode: {
      javascript: `function maxProfit(prices) {\n  let minPrice = Infinity;\n  let best = 0;\n  // Track minPrice and max profit in one pass\n  return best;\n}\n`,
      python: `def max_profit(prices: list[int]) -> int:\n    min_price = float('inf')\n    best = 0\n    return best\n`,
      java: `class Solution {\n    public int maxProfit(int[] prices) {\n        int minPrice = Integer.MAX_VALUE;\n        int best = 0;\n        return best;\n    }\n}\n`,
      go: `func maxProfit(prices []int) int {\n    if len(prices) == 0 { return 0 }\n    minPrice, best := prices[0], 0\n    return best\n}\n`,
      rust: `pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let mut min_price = i32::MAX;\n    let mut best = 0;\n    best\n}\n`
    },
    referenceSolutions: {
      javascript: `function maxProfit(prices) {\n  let minPrice = Infinity;\n  let best = 0;\n  for (const p of prices) {\n    if (p < minPrice) minPrice = p;\n    else if (p - minPrice > best) best = p - minPrice;\n  }\n  return best;\n}`,
      python: `def max_profit(prices: list[int]) -> int:\n    min_price = float('inf')\n    best = 0\n    for p in prices:\n        min_price = min(min_price, p)\n        best = max(best, p - min_price)\n    return best`,
      java: `class Solution {\n    public int maxProfit(int[] prices) {\n        int minPrice = Integer.MAX_VALUE, best = 0;\n        for (int p : prices) {\n            minPrice = Math.min(minPrice, p);\n            best = Math.max(best, p - minPrice);\n        }\n        return best;\n    }\n}`,
      go: `func maxProfit(prices []int) int {\n    if len(prices) == 0 { return 0 }\n    minPrice, best := prices[0], 0\n    for _, p := range prices {\n        if p < minPrice { minPrice = p }\n        if p - minPrice > best { best = p - minPrice }\n    }\n    return best\n}`,
      rust: `pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let mut min_price = i32::MAX;\n    let mut best = 0;\n    for p in prices {\n        min_price = min_price.min(p);\n        best = best.max(p - min_price);\n    }\n    best\n}`
    }
  },
  {
    id: 'max-subarray',
    number: 4,
    title: 'Maximum Subarray (Kadane’s)',
    category: 'Dynamic Programming',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Google', 'Amazon', 'Microsoft', 'LinkedIn', 'Apple'],
    entryFunction: 'maxSubArray',
    learningObjective:
      'Apply Kadane’s algorithm to decide at each element whether to extend the running subarray or restart.',
    overview:
      'Given a non-empty integer array nums, find the contiguous subarray with the largest sum and return its sum.',
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    algorithmSteps: [
      'Initialize curr = nums[0] and best = nums[0].',
      'For each subsequent element x, set curr = max(x, curr + x).',
      'Update best = max(best, curr).',
      'Return best.'
    ],
    importantPoints: [
      'Initialize with nums[0] (not 0) so all-negative arrays return the largest negative value.',
      'O(n) time, O(1) space.'
    ],
    examples: [
      { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', note: '[4, -1, 2, 1] sums to 6' },
      { input: 'nums = [-5, -2, -8]', output: '-2', note: 'All negative case' }
    ],
    taskItems: [
      'Handle all-negative arrays cleanly.',
      'Extend or restart running sum at each index.',
      'Pass all 4 test cases.'
    ],
    testCases: [
      { id: 1, label: 'Mixed array', args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { id: 2, label: 'All negative', args: [[-5, -2, -8]], expected: -2 },
      { id: 3, label: 'Single element', args: [[7]], expected: 7 },
      { id: 4, label: 'Whole array', args: [[5, 4, -1, 7, 8]], expected: 23 }
    ],
    starterCode: {
      javascript: `function maxSubArray(nums) {\n  // Implement Kadane's algorithm\n  return 0;\n}\n`,
      python: `def max_sub_array(nums: list[int]) -> int:\n    # Implement Kadane's algorithm\n    return 0\n`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        return 0;\n    }\n}\n`,
      go: `func maxSubArray(nums []int) int {\n    return 0\n}\n`,
      rust: `pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    0\n}\n`
    },
    referenceSolutions: {
      javascript: `function maxSubArray(nums) {\n  let curr = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    curr = Math.max(nums[i], curr + nums[i]);\n    best = Math.max(best, curr);\n  }\n  return best;\n}`,
      python: `def max_sub_array(nums: list[int]) -> int:\n    curr = best = nums[0]\n    for x in nums[1:]:\n        curr = max(x, curr + x)\n        best = max(best, curr)\n    return best`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        int curr = nums[0], best = nums[0];\n        for (int i = 1; i < nums.length; i++) {\n            curr = Math.max(nums[i], curr + nums[i]);\n            best = Math.max(best, curr);\n        }\n        return best;\n    }\n}`,
      go: `func maxSubArray(nums []int) int {\n    curr, best := nums[0], nums[0]\n    for _, x := range nums[1:] {\n        if curr+x > x { curr += x } else { curr = x }\n        if curr > best { best = curr }\n    }\n    return best\n}`,
      rust: `pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    let (mut curr, mut best) = (nums[0], nums[0]);\n    for &x in &nums[1..] {\n        curr = x.max(curr + x);\n        best = best.max(curr);\n    }\n    best\n}`
    }
  },
  {
    id: 'longest-substring',
    number: 5,
    title: 'Longest Substring Without Repeating Characters',
    category: 'Sliding Window & Set',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Amazon', 'Google', 'Meta', 'Bloomberg', 'Adobe'],
    entryFunction: 'lengthOfLongestSubstring',
    learningObjective:
      'Maintain a dynamic sliding window with last-seen character positions to skip duplicates in O(n).',
    overview:
      'Given a string s, find the length of the longest contiguous substring without repeating characters.',
    constraints: ['0 <= s.length <= 5 * 10^4', 's may contain letters, digits, symbols, and spaces'],
    algorithmSteps: [
      'Use a left pointer and a map of character -> last seen index.',
      'Advance right across the string; if s[right] was seen inside the current window (>= left), jump left to lastIndex + 1.',
      'Update lastSeen[s[right]] = right and best = max(best, right - left + 1).'
    ],
    importantPoints: [
      'Ensure left never moves backward when encountering a stale character index before left.',
      'O(n) time, O(min(n, charset)) space.'
    ],
    examples: [
      { input: 's = "abcabcbb"', output: '3', note: '"abc" has length 3' },
      { input: 's = "pwwkew"', output: '3', note: '"wke" has length 3' }
    ],
    taskItems: [
      'Move sliding window left pointer past duplicate characters.',
      'Handle empty string and all-identical characters.',
      'Pass all 4 test cases.'
    ],
    testCases: [
      { id: 1, label: 'Repeating cycle', args: ['abcabcbb'], expected: 3 },
      { id: 2, label: 'All identical', args: ['bbbbb'], expected: 1 },
      { id: 3, label: 'Middle reset', args: ['pwwkew'], expected: 3 },
      { id: 4, label: 'Empty string', args: [''], expected: 0 }
    ],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {\n  const lastSeen = new Map();\n  let left = 0, best = 0;\n  return best;\n}\n`,
      python: `def length_of_longest_substring(s: str) -> int:\n    last_seen = {}\n    left = best = 0\n    return best\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int lengthOfLongestSubstring(String s) {\n        Map<Character, Integer> lastSeen = new HashMap<>();\n        return 0;\n    }\n}\n`,
      go: `func lengthOfLongestSubstring(s string) int {\n    lastSeen := make(map[rune]int)\n    _ = lastSeen\n    return 0\n}\n`,
      rust: `use std::collections::HashMap;\n\npub fn length_of_longest_substring(s: String) -> i32 {\n    let mut last_seen: HashMap<char, usize> = HashMap::new();\n    0\n}\n`
    },
    referenceSolutions: {
      javascript: `function lengthOfLongestSubstring(s) {\n  const lastSeen = new Map();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    const ch = s[right];\n    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {\n      left = lastSeen.get(ch) + 1;\n    }\n    lastSeen.set(ch, right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}`,
      python: `def length_of_longest_substring(s: str) -> int:\n    last_seen = {}\n    left = best = 0\n    for right, ch in enumerate(s):\n        if ch in last_seen and last_seen[ch] >= left:\n            left = last_seen[ch] + 1\n        last_seen[ch] = right\n        best = max(best, right - left + 1)\n    return best`,
      java: `import java.util.*;\nclass Solution {\n    public int lengthOfLongestSubstring(String s) {\n        Map<Character, Integer> lastSeen = new HashMap<>();\n        int left = 0, best = 0;\n        for (int r = 0; r < s.length(); r++) {\n            char c = s.charAt(r);\n            if (lastSeen.containsKey(c) && lastSeen.get(c) >= left) left = lastSeen.get(c) + 1;\n            lastSeen.put(c, r);\n            best = Math.max(best, r - left + 1);\n        }\n        return best;\n    }\n}`,
      go: `func lengthOfLongestSubstring(s string) int {\n    lastSeen := make(map[rune]int)\n    left, best := 0, 0\n    for r, ch := range []rune(s) {\n        if prev, ok := lastSeen[ch]; ok && prev >= left {\n            left = prev + 1\n        }\n        lastSeen[ch] = r\n        if r-left+1 > best { best = r - left + 1 }\n    }\n    return best\n}`,
      rust: `use std::collections::HashMap;\npub fn length_of_longest_substring(s: String) -> i32 {\n    let mut last_seen: HashMap<char, usize> = HashMap::new();\n    let (mut left, mut best) = (0usize, 0usize);\n    for (r, ch) in s.chars().enumerate() {\n        if let Some(&prev) = last_seen.get(&ch) {\n            if prev >= left { left = prev + 1; }\n        }\n        last_seen.insert(ch, r);\n        best = best.max(r - left + 1);\n    }\n    best as i32\n}`
    }
  },
  {
    id: 'valid-anagram',
    number: 6,
    title: 'Valid Anagram',
    category: 'Hash Map & Frequency',
    difficulty: 'Easy',
    mostAsked: false,
    askedCompanies: ['Amazon', 'Google', 'Microsoft', 'Spotify'],
    entryFunction: 'isAnagram',
    learningObjective:
      'Compare character frequencies in O(n) time without sorting.',
    overview:
      'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
    constraints: ['1 <= s.length, t.length <= 5 * 10^4', 'Lowercase English letters'],
    algorithmSteps: [
      'If s.length !== t.length, return false immediately.',
      'Count character frequencies in s.',
      'Decrement counts using t; if any count goes below zero, return false.',
      'Return true.'
    ],
    importantPoints: [
      'Early length check handles unequal lengths in O(1).',
      'O(n) time, O(1) space for fixed alphabet.'
    ],
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true', note: 'Same character counts' },
      { input: 's = "rat", t = "car"', output: 'false', note: 'Different letters' }
    ],
    taskItems: [
      'Check lengths first.',
      'Track character frequency counts cleanly.',
      'Pass all 4 test cases.'
    ],
    testCases: [
      { id: 1, label: 'Valid anagram', args: ['anagram', 'nagaram'], expected: true },
      { id: 2, label: 'Different chars', args: ['rat', 'car'], expected: false },
      { id: 3, label: 'Different lengths', args: ['ab', 'a'], expected: false },
      { id: 4, label: 'Repeated chars', args: ['aacc', 'ccac'], expected: false }
    ],
    starterCode: {
      javascript: `function isAnagram(s, t) {\n  // Check if t is an anagram of s\n  return false;\n}\n`,
      python: `def is_anagram(s: str, t: str) -> bool:\n    return False\n`,
      java: `class Solution {\n    public boolean isAnagram(String s, String t) {\n        return false;\n    }\n}\n`,
      go: `func isAnagram(s string, t string) bool {\n    return false\n}\n`,
      rust: `pub fn is_anagram(s: String, t: String) -> bool {\n    false\n}\n`
    },
    referenceSolutions: {
      javascript: `function isAnagram(s, t) {\n  if (s.length !== t.length) return false;\n  const counts = {};\n  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;\n  for (const ch of t) {\n    if (!counts[ch]) return false;\n    counts[ch]--;\n  }\n  return true;\n}`,
      python: `def is_anagram(s: str, t: str) -> bool:\n    if len(s) != len(t): return False\n    counts = {}\n    for ch in s: counts[ch] = counts.get(ch, 0) + 1\n    for ch in t:\n        if counts.get(ch, 0) == 0: return False\n        counts[ch] -= 1\n    return True`,
      java: `class Solution {\n    public boolean isAnagram(String s, String t) {\n        if (s.length() != t.length()) return false;\n        int[] c = new int[26];\n        for (int i = 0; i < s.length(); i++) {\n            c[s.charAt(i) - 'a']++;\n            c[t.charAt(i) - 'a']--;\n        }\n        for (int x : c) if (x != 0) return false;\n        return true;\n    }\n}`,
      go: `func isAnagram(s string, t string) bool {\n    if len(s) != len(t) { return false }\n    var c [26]int\n    for i := 0; i < len(s); i++ {\n        c[s[i]-'a']++\n        c[t[i]-'a']--\n    }\n    for _, x := range c { if x != 0 { return false } }\n    return true\n}`,
      rust: `pub fn is_anagram(s: String, t: String) -> bool {\n    if s.len() != t.len() { return false; }\n    let mut c = [0i32; 26];\n    for b in s.bytes() { c[(b - b'a') as usize] += 1; }\n    for b in t.bytes() { c[(b - b'a') as usize] -= 1; }\n    c.iter().all(|&x| x == 0)\n}`
    }
  },
  {
    id: 'merge-intervals',
    number: 7,
    title: 'Merge Intervals',
    category: 'Sorting & Intervals',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Meta', 'Google', 'Amazon', 'Uber', 'Apple'],
    entryFunction: 'merge',
    learningObjective:
      'Sort intervals by start time and greedily merge overlapping ranges.',
    overview:
      'Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return an array of the non-overlapping intervals that cover all intervals in the input.',
    constraints: ['1 <= intervals.length <= 10^4', 'intervals[i].length == 2'],
    algorithmSteps: [
      'Sort intervals by start time ascending.',
      'Push the first interval into merged.',
      'For each next interval [s, e], if s <= merged[last][1], extend merged[last][1] = max(merged[last][1], e).',
      'Otherwise append [s, e] to merged.'
    ],
    importantPoints: [
      'Do not assume intervals are already sorted.',
      'Be careful when an interval is completely contained inside the previous one (use max for end).'
    ],
    examples: [
      {
        input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]',
        output: '[[1,6],[8,10],[15,18]]',
        note: '[1,3] and [2,6] overlap into [1,6]'
      }
    ],
    taskItems: [
      'Sort intervals by start time.',
      'Handle touching and nested intervals.',
      'Pass all 4 test cases.'
    ],
    testCases: [
      {
        id: 1,
        label: 'Standard overlaps',
        args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]]
      },
      {
        id: 2,
        label: 'Touching endpoints',
        args: [[[1, 4], [4, 5]]],
        expected: [[1, 5]]
      },
      {
        id: 3,
        label: 'Unsorted & nested',
        args: [[[1, 4], [0, 2], [3, 5]]],
        expected: [[0, 5]]
      },
      {
        id: 4,
        label: 'Nested contained',
        args: [[[1, 10], [2, 6]]],
        expected: [[1, 10]]
      }
    ],
    starterCode: {
      javascript: `function merge(intervals) {\n  // Sort and merge overlapping intervals\n  return [];\n}\n`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:\n    return []\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[][] merge(int[][] intervals) {\n        return new int[][]{};\n    }\n}\n`,
      go: `func merge(intervals [][]int) [][]int {\n    return nil\n}\n`,
      rust: `pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    vec![]\n}\n`
    },
    referenceSolutions: {
      javascript: `function merge(intervals) {\n  const sorted = intervals.map((x) => [...x]).sort((a, b) => a[0] - b[0]);\n  const res = [sorted[0]];\n  for (let i = 1; i < sorted.length; i++) {\n    const last = res[res.length - 1];\n    if (sorted[i][0] <= last[1]) last[1] = Math.max(last[1], sorted[i][1]);\n    else res.push(sorted[i]);\n  }\n  return res;\n}`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:\n    intervals.sort(key=lambda x: x[0])\n    res = [intervals[0][:]]\n    for s, e in intervals[1:]:\n        if s <= res[-1][1]: res[-1][1] = max(res[-1][1], e)\n        else: res.append([s, e])\n    return res`,
      java: `import java.util.*;\nclass Solution {\n    public int[][] merge(int[][] intervals) {\n        Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));\n        List<int[]> res = new ArrayList<>();\n        res.add(intervals[0]);\n        for (int i = 1; i < intervals.length; i++) {\n            int[] last = res.get(res.size() - 1);\n            if (intervals[i][0] <= last[1]) last[1] = Math.max(last[1], intervals[i][1]);\n            else res.add(intervals[i]);\n        }\n        return res.toArray(new int[0][]);\n    }\n}`,
      go: `import "sort"\nfunc merge(intervals [][]int) [][]int {\n    sort.Slice(intervals, func(i, j int) bool { return intervals[i][0] < intervals[j][0] })\n    res := [][]int{intervals[0]}\n    for _, cur := range intervals[1:] {\n        last := res[len(res)-1]\n        if cur[0] <= last[1] {\n            if cur[1] > last[1] { last[1] = cur[1] }\n        } else {\n            res = append(res, cur)\n        }\n    }\n    return res\n}`,
      rust: `pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    intervals.sort_by_key(|v| v[0]);\n    let mut res: Vec<Vec<i32>> = vec![intervals[0].clone()];\n    for cur in intervals.into_iter().skip(1) {\n        let last = res.last_mut().unwrap();\n        if cur[0] <= last[1] { last[1] = last[1].max(cur[1]); }\n        else { res.push(cur); }\n    }\n    res\n}`
    }
  },
  {
    id: 'product-except-self',
    number: 8,
    title: 'Product of Array Except Self',
    category: 'Prefix & Suffix Arrays',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Meta', 'Amazon', 'Apple', 'Microsoft', 'Asana'],
    entryFunction: 'productExceptSelf',
    learningObjective:
      'Compute left-prefix and right-suffix products in O(n) time without using division.',
    overview:
      'Given an integer array nums, return an array answer such that answer[i] equals the product of all elements of nums except nums[i], in O(n) time without using the division operator.',
    constraints: ['2 <= nums.length <= 10^5', 'Do not use division (handles zeros naturally).'],
    algorithmSteps: [
      'Create output array initialized to 1.',
      'Left-to-right pass: store running prefix product before index i into answer[i].',
      'Right-to-left pass: multiply answer[i] by running suffix product after index i.',
      'Return answer.'
    ],
    importantPoints: [
      'Never divide by nums[i] (division fails when zeros appear).',
      'O(n) time, O(1) extra space excluding the output array.'
    ],
    examples: [
      { input: 'nums = [1, 2, 3, 4]', output: '[24, 12, 8, 6]', note: 'Prefix x Suffix' },
      { input: 'nums = [-1, 1, 0, -3, 3]', output: '[0, 0, 9, 0, 0]', note: 'Handles zero cleanly' }
    ],
    taskItems: [
      'Avoid using division.',
      'Combine prefix and suffix passes.',
      'Pass all 4 test cases including zeros.'
    ],
    testCases: [
      { id: 1, label: 'Positive integers', args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { id: 2, label: 'Single zero', args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { id: 3, label: 'Two zeros', args: [[0, 0, 2, 3]], expected: [0, 0, 0, 0] },
      { id: 4, label: 'Two elements', args: [[5, 9]], expected: [9, 5] }
    ],
    starterCode: {
      javascript: `function productExceptSelf(nums) {\n  // Prefix and suffix product passes without division\n  return [];\n}\n`,
      python: `def product_except_self(nums: list[int]) -> list[int]:\n    return []\n`,
      java: `class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        return new int[]{};\n    }\n}\n`,
      go: `func productExceptSelf(nums []int) []int {\n    return nil\n}\n`,
      rust: `pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {\n    vec![]\n}\n`
    },
    referenceSolutions: {
      javascript: `function productExceptSelf(nums) {\n  const res = new Array(nums.length).fill(1);\n  let prefix = 1;\n  for (let i = 0; i < nums.length; i++) {\n    res[i] = prefix;\n    prefix *= nums[i];\n  }\n  let suffix = 1;\n  for (let i = nums.length - 1; i >= 0; i--) {\n    res[i] *= suffix;\n    suffix *= nums[i];\n  }\n  return res;\n}`,
      python: `def product_except_self(nums: list[int]) -> list[int]:\n    res = [1] * len(nums)\n    prefix = 1\n    for i, x in enumerate(nums):\n        res[i] = prefix\n        prefix *= x\n    suffix = 1\n    for i in range(len(nums) - 1, -1, -1):\n        res[i] *= suffix\n        suffix *= nums[i]\n    return res`,
      java: `class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        int n = nums.length;\n        int[] res = new int[n];\n        int prefix = 1;\n        for (int i = 0; i < n; i++) { res[i] = prefix; prefix *= nums[i]; }\n        int suffix = 1;\n        for (int i = n - 1; i >= 0; i--) { res[i] *= suffix; suffix *= nums[i]; }\n        return res;\n    }\n}`,
      go: `func productExceptSelf(nums []int) []int {\n    n := len(nums)\n    res := make([]int, n)\n    prefix := 1\n    for i := 0; i < n; i++ { res[i] = prefix; prefix *= nums[i] }\n    suffix := 1\n    for i := n - 1; i >= 0; i-- { res[i] *= suffix; suffix *= nums[i] }\n    return res\n}`,
      rust: `pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {\n    let n = nums.len();\n    let mut res = vec![1; n];\n    let mut prefix = 1;\n    for i in 0..n { res[i] = prefix; prefix *= nums[i]; }\n    let mut suffix = 1;\n    for i in (0..n).rev() { res[i] *= suffix; suffix *= nums[i]; }\n    res\n}`
    }
  },
  {
    id: 'custom',
    number: 9,
    title: 'Custom Coding Question',
    category: 'Any Algorithm / Custom',
    difficulty: 'Flexible',
    mostAsked: false,
    askedCompanies: ['Custom / Any Company'],
    entryFunction: 'solve',
    learningObjective:
      'Practice any non-Binary-Search coding problem in Python, Java, Go, Rust, or JavaScript with Socratic AI feedback.',
    overview:
      'Write or paste any coding problem (except Binary Search) along with optional company tag and custom input/expected examples, then implement your solution in your chosen language.',
    constraints: ['Any time/space target you specify in your problem statement.'],
    algorithmSteps: [
      'Write the problem title and statement.',
      'Choose Python, Java, Go, Rust, or JavaScript.',
      'Click Run Tests to verify logic, then Submit once all checks pass.'
    ],
    importantPoints: [
      'Uses the same 3-turn, 2-hint Socratic tutor flow.',
      'Code is never executed unsafely on the server.'
    ],
    examples: [],
    taskItems: [
      'Define your coding question clearly.',
      'Implement your solution in your selected language.',
      'Verify test cases before submitting.'
    ],
    testCases: [],
    starterCode: {
      javascript: `function solve(input) {\n  // Write your JavaScript solution here\n  return null;\n}\n`,
      python: `def solve(data):\n    # Write your Python solution here\n    pass\n`,
      java: `class Solution {\n    public Object solve() {\n        return null;\n    }\n}\n`,
      go: `package main\n\nfunc solve() {\n    // Write your Go solution here\n}\n`,
      rust: `pub fn solve() {\n    // Write your Rust solution here\n}\n`
    },
    referenceSolutions: {}
  }
]);

const PROBLEM_MAP = new Map(PROBLEM_CATALOG.map((p) => [p.id, p]));

export function getAllAskedCompanies() {
  const counts = new Map();
  for (const p of PROBLEM_CATALOG) {
    if (p.id === 'custom') continue;
    for (const company of p.askedCompanies || []) {
      counts.set(company, (counts.get(company) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

export function getPublicCatalog() {
  return {
    languages: SUPPORTED_LANGUAGES,
    askedCompanies: getAllAskedCompanies(),
    problems: PROBLEM_CATALOG.map((p) => ({
      id: p.id,
      number: p.number,
      title: p.title,
      category: p.category,
      difficulty: p.difficulty,
      mostAsked: p.mostAsked,
      askedCompanies: p.askedCompanies,
      entryFunction: p.entryFunction,
      learningObjective: p.learningObjective,
      overview: p.overview,
      constraints: p.constraints,
      algorithmSteps: p.algorithmSteps,
      importantPoints: p.importantPoints,
      examples: p.examples,
      taskItems: p.taskItems,
      testCases: p.testCases,
      starterCode: p.starterCode
    }))
  };
}

/**
 * Generates visual execution frames for the Code Visualizer for Case 1 of any built-in problem.
 * @param {string} problemId
 */
export function buildVisualizerFrames(problemId) {
  switch (problemId) {
    case 'two-sum':
      return [
        {
          step: 1,
          title: 'Initialize Hash Map',
          array: [2, 7, 11, 15],
          activeIndices: [],
          pointerLabels: {},
          statePanel: { target: 9, seen: '{}' },
          note: 'Start with an empty map seen = {} to store value -> index.'
        },
        {
          step: 2,
          title: 'Inspect index 0 (value = 2)',
          array: [2, 7, 11, 15],
          activeIndices: [0],
          pointerLabels: { 0: 'i' },
          statePanel: { target: 9, complement: '9 - 2 = 7', seen: '{ 2: 0 }' },
          note: '7 is not in seen yet, so store 2 -> index 0.'
        },
        {
          step: 3,
          title: 'Inspect index 1 (value = 7) — Match!',
          array: [2, 7, 11, 15],
          activeIndices: [0, 1],
          pointerLabels: { 0: 'seen[2]', 1: 'i' },
          statePanel: { target: 9, complement: '9 - 7 = 2 (FOUND!)', return: '[0, 1]' },
          note: 'Complement 2 is already in seen at index 0. Return [0, 1] in O(n)!'
        }
      ];
    case 'valid-parentheses':
      return [
        {
          step: 1,
          title: 'Scan "(" — Push',
          array: ['(', '{', '[', ']', '}', ')'],
          activeIndices: [0],
          pointerLabels: { 0: 'i' },
          statePanel: { stack: "['(']", action: 'Push opener' },
          note: 'Opening bracket "(" pushed onto stack.'
        },
        {
          step: 2,
          title: 'Scan "{" and "[" — Push',
          array: ['(', '{', '[', ']', '}', ')'],
          activeIndices: [1, 2],
          pointerLabels: { 2: 'i' },
          statePanel: { stack: "['(', '{', '[']", action: 'Push openers' },
          note: 'Stack now holds 3 pending openers in LIFO order.'
        },
        {
          step: 3,
          title: 'Scan "]" — Match & Pop "["',
          array: ['(', '{', '[', ']', '}', ')'],
          activeIndices: [2, 3],
          pointerLabels: { 3: 'i' },
          statePanel: { stack: "['(', '{']", action: 'Popped "[" (matched)' },
          note: 'Top of stack "[" matches "]". Continue popping.'
        },
        {
          step: 4,
          title: 'Scan "}" and ")" — Stack Empty!',
          array: ['(', '{', '[', ']', '}', ')'],
          activeIndices: [4, 5],
          pointerLabels: { 5: 'end' },
          statePanel: { stack: '[]', return: 'true' },
          note: 'All pairs matched and stack is empty at end -> true.'
        }
      ];
    case 'buy-sell-stock':
      return [
        {
          step: 1,
          title: 'Day 0: price = 7',
          array: [7, 1, 5, 3, 6, 4],
          activeIndices: [0],
          pointerLabels: { 0: 'min' },
          statePanel: { minPrice: 7, maxProfit: 0 },
          note: 'Initialize minPrice = 7, maxProfit = 0.'
        },
        {
          step: 2,
          title: 'Day 1: price = 1 (New Low)',
          array: [7, 1, 5, 3, 6, 4],
          activeIndices: [1],
          pointerLabels: { 1: 'buy' },
          statePanel: { minPrice: 1, maxProfit: 0 },
          note: '1 < 7 -> update minPrice = 1.'
        },
        {
          step: 3,
          title: 'Day 2: price = 5 (Profit 4)',
          array: [7, 1, 5, 3, 6, 4],
          activeIndices: [1, 2],
          pointerLabels: { 1: 'buy', 2: 'i' },
          statePanel: { minPrice: 1, candidate: '5 - 1 = 4', maxProfit: 4 },
          note: 'Selling at 5 gives profit 4.'
        },
        {
          step: 4,
          title: 'Day 4: price = 6 (Best Profit 5)',
          array: [7, 1, 5, 3, 6, 4],
          activeIndices: [1, 4],
          pointerLabels: { 1: 'buy', 4: 'sell' },
          statePanel: { minPrice: 1, candidate: '6 - 1 = 5', maxProfit: 5 },
          note: 'Peak profit 6 - 1 = 5 achieved! Return 5.'
        }
      ];
    case 'max-subarray':
      return [
        {
          step: 1,
          title: 'Start at index 0 (-2)',
          array: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
          activeIndices: [0],
          pointerLabels: { 0: 'i' },
          statePanel: { curr: -2, best: -2 },
          note: 'Initialize curr = -2, best = -2.'
        },
        {
          step: 2,
          title: 'Restart at index 3 (value = 4)',
          array: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
          activeIndices: [3],
          pointerLabels: { 3: 'start' },
          statePanel: { curr: 'max(4, -2+4) = 4', best: 4 },
          note: 'Previous prefix was negative, so restart subarray at 4.'
        },
        {
          step: 3,
          title: 'Extend through index 6 ([4, -1, 2, 1])',
          array: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
          activeIndices: [3, 4, 5, 6],
          pointerLabels: { 3: 'L', 6: 'R' },
          statePanel: { curr: 6, best: 6 },
          note: 'Subarray [4, -1, 2, 1] reaches best = 6.'
        }
      ];
    case 'longest-substring':
      return [
        {
          step: 1,
          title: 'Expand window "abc"',
          array: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'],
          activeIndices: [0, 1, 2],
          pointerLabels: { 0: 'L', 2: 'R' },
          statePanel: { window: '"abc"', best: 3 },
          note: 'Unique characters -> window expands to length 3.'
        },
        {
          step: 2,
          title: 'Duplicate "a" at index 3 -> Slide L',
          array: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'],
          activeIndices: [1, 2, 3],
          pointerLabels: { 1: 'L', 3: 'R' },
          statePanel: { window: '"bca"', best: 3 },
          note: 'Move left pointer past previous "a" (0 -> 1).'
        },
        {
          step: 3,
          title: 'Final result',
          array: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'],
          activeIndices: [3, 4, 5],
          pointerLabels: { 3: 'L', 5: 'R' },
          statePanel: { best: 3 },
          note: 'Maximum unique substring length across entire scan is 3.'
        }
      ];
    case 'valid-anagram':
      return [
        {
          step: 1,
          title: 'Count s = "anagram"',
          array: ['a', 'n', 'a', 'g', 'r', 'a', 'm'],
          activeIndices: [0, 1, 2, 3, 4, 5, 6],
          pointerLabels: {},
          statePanel: { counts: '{ a:3, n:1, g:1, r:1, m:1 }' },
          note: 'Increment frequency map for every character in s.'
        },
        {
          step: 2,
          title: 'Subtract t = "nagaram"',
          array: ['n', 'a', 'g', 'a', 'r', 'a', 'm'],
          activeIndices: [0, 1, 2, 3, 4, 5, 6],
          pointerLabels: {},
          statePanel: { counts: '{ a:0, n:0, g:0, r:0, m:0 }', return: 'true' },
          note: 'Every frequency returns cleanly to 0 -> true.'
        }
      ];
    case 'merge-intervals':
      return [
        {
          step: 1,
          title: 'Sort by start time',
          array: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
          activeIndices: [0],
          pointerLabels: { 0: 'base' },
          statePanel: { merged: '[[1,3]]' },
          note: 'Start with first sorted interval [1,3].'
        },
        {
          step: 2,
          title: 'Overlap [2,6] -> Merge into [1,6]',
          array: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
          activeIndices: [0, 1],
          pointerLabels: { 1: 'cur' },
          statePanel: { check: '2 <= 3 (overlap)', merged: '[[1,6]]' },
          note: 'Update end to max(3, 6) = 6.'
        },
        {
          step: 3,
          title: 'Disjoint [8,10] & [15,18]',
          array: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
          activeIndices: [2, 3],
          pointerLabels: { 3: 'cur' },
          statePanel: { merged: '[[1,6], [8,10], [15,18]]' },
          note: 'No overlap with 6 -> push remaining intervals.'
        }
      ];
    case 'product-except-self':
      return [
        {
          step: 1,
          title: 'Prefix Pass (left to right)',
          array: [1, 2, 3, 4],
          activeIndices: [0, 1, 2, 3],
          pointerLabels: { 0: 'L->R' },
          statePanel: { resAfterPrefix: '[1, 1, 2, 6]' },
          note: 'res[i] stores product of all elements strictly to the left of i.'
        },
        {
          step: 2,
          title: 'Suffix Pass (right to left)',
          array: [1, 2, 3, 4],
          activeIndices: [3, 2, 1, 0],
          pointerLabels: { 3: 'R->L' },
          statePanel: { suffixProducts: '[24, 12, 4, 1]', finalRes: '[24, 12, 8, 6]' },
          note: 'Multiply each res[i] by running product from the right -> [24, 12, 8, 6].'
        }
      ];
    default:
      return [
        {
          step: 1,
          title: 'Custom Problem Trace',
          array: ['Input', 'Logic', 'Output'],
          activeIndices: [0, 1, 2],
          pointerLabels: { 1: 'step' },
          statePanel: { mode: 'Custom Coding Problem' },
          note: 'Run your JavaScript or AI-verified code to inspect test-case results.'
        }
      ];
  }
}

/**
 * Resolves and sanitizes problem + language context for a run.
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
    const rawCompany = String(opts.customProblem?.company || '').trim().slice(0, 80);
    customProblem = {
      title: rawTitle || 'Custom Coding Problem',
      prompt:
        rawPrompt ||
        'Describe any coding problem (except Binary Search) and share your solution attempt.',
      company: rawCompany || 'Custom'
    };
  }

  return {
    problem: baseProblem,
    problemId,
    language,
    languageInfo,
    customProblem,
    isDefaultBinarySearchTrace: false
  };
}
