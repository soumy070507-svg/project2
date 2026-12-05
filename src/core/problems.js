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
    learningObjective: 'Use a hash map to look up complements in O(1) average time.',
    overview:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    constraints: ['2 <= nums.length <= 10^4', 'Exactly one valid solution exists.'],
    algorithmSteps: [
      'Store value -> index in a hash map while scanning.',
      'Compute complement = target - nums[i].',
      'If complement is already in map, return [map[complement], i].'
    ],
    importantPoints: ['Check before inserting so duplicates like [3, 3] work.', 'O(n) time, O(n) space.'],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', note: '2 + 7 = 9' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', note: '2 + 4 = 6' }
    ],
    taskItems: ['Track visited numbers in a map', 'Check complement first', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'Basic pair', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: 2, label: 'Unordered', args: [[3, 2, 4], 6], expected: [1, 2] },
      { id: 3, label: 'Duplicates', args: [[3, 3], 6], expected: [0, 1] },
      { id: 4, label: 'Negatives', args: [[-3, 4, 3, 90], 0], expected: [0, 2] }
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  return [];\n}\n`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    return []\n`,
      java: `import java.util.*;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        return new int[]{};\n    }\n}\n`,
      go: `func twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    _ = seen\n    return nil\n}\n`,
      rust: `use std::collections::HashMap;\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    let mut seen: HashMap<i32, usize> = HashMap::new();\n    vec![]\n}\n`
    },
    referenceSolutions: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (seen.has(comp)) return [seen.get(comp), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in seen: return [seen[comp], i]\n        seen[num] = i\n    return []`,
      java: `import java.util.*;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int comp = target - nums[i];\n            if (seen.containsKey(comp)) return new int[]{seen.get(comp), i};\n            seen.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}`,
      go: `func twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    for i, num := range nums {\n        if idx, ok := seen[target-num]; ok { return []int{idx, i} }\n        seen[num] = i\n    }\n    return nil\n}`,
      rust: `use std::collections::HashMap;\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    let mut seen: HashMap<i32, usize> = HashMap::new();\n    for (i, &num) in nums.iter().enumerate() {\n        if let Some(&idx) = seen.get(&(target - num)) { return vec![idx as i32, i as i32]; }\n        seen.insert(num, i);\n    }\n    vec![]\n}`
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
    learningObjective: 'Validate nested bracket pairs in one pass using a LIFO stack.',
    overview: 'Given a string s containing only (), {}, and [], determine if all brackets open and close in valid order.',
    constraints: ['1 <= s.length <= 10^4'],
    algorithmSteps: [
      'Push openers onto a stack.',
      'On a closer, verify stack non-empty and top matches.',
      'Return true iff stack is empty at end.'
    ],
    importantPoints: ['Check empty stack before popping.', 'O(n) time, O(n) space.'],
    examples: [
      { input: 's = "({[]})"', output: 'true', note: 'Balanced pairs' },
      { input: 's = "([)]"', output: 'false', note: 'Crossed closing order' }
    ],
    taskItems: ['Use a stack', 'Guard empty-stack pops', 'Verify stack is empty at end'],
    testCases: [
      { id: 1, label: 'Nested valid', args: ['({[]})'], expected: true },
      { id: 2, label: 'Sequential', args: ['()[]{}'], expected: true },
      { id: 3, label: 'Crossed', args: ['([)]'], expected: false },
      { id: 4, label: 'Leading closer', args: [']('], expected: false }
    ],
    starterCode: {
      javascript: `function isValid(s) {\n  const stack = [];\n  return false;\n}\n`,
      python: `def is_valid(s: str) -> bool:\n    stack = []\n    return False\n`,
      java: `import java.util.*;\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> stack = new ArrayDeque<>();\n        return false;\n    }\n}\n`,
      go: `func isValid(s string) bool {\n    stack := []rune{}\n    _ = stack\n    return false\n}\n`,
      rust: `pub fn is_valid(s: String) -> bool {\n    let mut stack: Vec<char> = Vec::new();\n    false\n}\n`
    },
    referenceSolutions: {
      javascript: `function isValid(s) {\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  const stack = [];\n  for (const ch of s) {\n    if (pairs[ch]) { if (stack.pop() !== pairs[ch]) return false; }\n    else stack.push(ch);\n  }\n  return stack.length === 0;\n}`,
      python: `def is_valid(s: str) -> bool:\n    pairs = {')': '(', '}': '{', ']': '['}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]: return False\n        else: stack.append(ch)\n    return len(stack) == 0`,
      java: `import java.util.*;\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> stack = new ArrayDeque<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(') stack.push(')');\n            else if (c == '{') stack.push('}');\n            else if (c == '[') stack.push(']');\n            else if (stack.isEmpty() || stack.pop() != c) return false;\n        }\n        return stack.isEmpty();\n    }\n}`,
      go: `func isValid(s string) bool {\n    pairs := map[rune]rune{')': '(', '}': '{', ']': '['}\n    stack := []rune{}\n    for _, ch := range s {\n        if open, ok := pairs[ch]; ok {\n            if len(stack) == 0 || stack[len(stack)-1] != open { return false }\n            stack = stack[:len(stack)-1]\n        } else { stack = append(stack, ch) }\n    }\n    return len(stack) == 0\n}`,
      rust: `pub fn is_valid(s: String) -> bool {\n    let mut stack = Vec::new();\n    for ch in s.chars() {\n        match ch {\n            '(' => stack.push(')'), '{' => stack.push('}'), '[' => stack.push(']'),\n            ')' | '}' | ']' => if stack.pop() != Some(ch) { return false; },\n            _ => return false,\n        }\n    }\n    stack.is_empty()\n}`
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
    learningObjective: 'Maintain running minimum price and best single-transaction profit.',
    overview: 'Given prices[i] on day i, find the maximum profit from one buy and one later sell (0 if none).',
    constraints: ['1 <= prices.length <= 10^5'],
    algorithmSteps: ['Track minPrice seen so far.', 'Update best = max(best, price - minPrice).'],
    importantPoints: ['Buy must happen before sell.', 'O(n) time, O(1) space.'],
    examples: [
      { input: 'prices = [7, 1, 5, 3, 6, 4]', output: '5', note: 'Buy at 1, sell at 6' },
      { input: 'prices = [7, 6, 4, 3, 1]', output: '0', note: 'No profitable trade' }
    ],
    taskItems: ['Track running min price', 'Maximize price - minPrice', 'Handle decreasing prices'],
    testCases: [
      { id: 1, label: 'Standard swing', args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { id: 2, label: 'Decreasing', args: [[7, 6, 4, 3, 1]], expected: 0 },
      { id: 3, label: 'Single day', args: [[5]], expected: 0 },
      { id: 4, label: 'Late peak', args: [[2, 4, 1, 7]], expected: 6 }
    ],
    starterCode: {
      javascript: `function maxProfit(prices) {\n  let minPrice = Infinity, best = 0;\n  return best;\n}\n`,
      python: `def max_profit(prices: list[int]) -> int:\n    min_price, best = float('inf'), 0\n    return best\n`,
      java: `class Solution {\n    public int maxProfit(int[] prices) {\n        return 0;\n    }\n}\n`,
      go: `func maxProfit(prices []int) int {\n    return 0\n}\n`,
      rust: `pub fn max_profit(prices: Vec<i32>) -> i32 {\n    0\n}\n`
    },
    referenceSolutions: {
      javascript: `function maxProfit(prices) {\n  let minPrice = Infinity, best = 0;\n  for (const p of prices) {\n    if (p < minPrice) minPrice = p;\n    else if (p - minPrice > best) best = p - minPrice;\n  }\n  return best;\n}`,
      python: `def max_profit(prices: list[int]) -> int:\n    min_price, best = float('inf'), 0\n    for p in prices:\n        min_price = min(min_price, p)\n        best = max(best, p - min_price)\n    return best`,
      java: `class Solution {\n    public int maxProfit(int[] prices) {\n        int minPrice = Integer.MAX_VALUE, best = 0;\n        for (int p : prices) { minPrice = Math.min(minPrice, p); best = Math.max(best, p - minPrice); }\n        return best;\n    }\n}`,
      go: `func maxProfit(prices []int) int {\n    if len(prices) == 0 { return 0 }\n    minPrice, best := prices[0], 0\n    for _, p := range prices {\n        if p < minPrice { minPrice = p }\n        if p - minPrice > best { best = p - minPrice }\n    }\n    return best\n}`,
      rust: `pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let (mut min_p, mut best) = (i32::MAX, 0);\n    for p in prices { min_p = min_p.min(p); best = best.max(p - min_p); }\n    best\n}`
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
    learningObjective: 'Extend or restart the running subarray sum at each index in O(n) time.',
    overview: 'Given a non-empty integer array nums, find the contiguous subarray with the largest sum and return it.',
    constraints: ['1 <= nums.length <= 10^5'],
    algorithmSteps: ['Initialize curr = nums[0], best = nums[0].', 'curr = max(x, curr + x), best = max(best, curr).'],
    importantPoints: ['Initialize with nums[0] so all-negative inputs work.', 'O(n) time, O(1) space.'],
    examples: [
      { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', note: '[4, -1, 2, 1]' },
      { input: 'nums = [-5, -2, -8]', output: '-2', note: 'All negative' }
    ],
    taskItems: ['Handle negative arrays', 'Implement Kadane transition', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'Mixed array', args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { id: 2, label: 'All negative', args: [[-5, -2, -8]], expected: -2 },
      { id: 3, label: 'Single item', args: [[7]], expected: 7 },
      { id: 4, label: 'Full sum', args: [[5, 4, -1, 7, 8]], expected: 23 }
    ],
    starterCode: {
      javascript: `function maxSubArray(nums) {\n  return 0;\n}\n`,
      python: `def max_sub_array(nums: list[int]) -> int:\n    return 0\n`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) { return 0; }\n}\n`,
      go: `func maxSubArray(nums []int) int { return 0 }\n`,
      rust: `pub fn max_sub_array(nums: Vec<i32>) -> i32 { 0 }\n`
    },
    referenceSolutions: {
      javascript: `function maxSubArray(nums) {\n  let curr = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    curr = Math.max(nums[i], curr + nums[i]);\n    best = Math.max(best, curr);\n  }\n  return best;\n}`,
      python: `def max_sub_array(nums: list[int]) -> int:\n    curr = best = nums[0]\n    for x in nums[1:]:\n        curr = max(x, curr + x)\n        best = max(best, curr)\n    return best`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        int curr = nums[0], best = nums[0];\n        for (int i = 1; i < nums.length; i++) { curr = Math.max(nums[i], curr + nums[i]); best = Math.max(best, curr); }\n        return best;\n    }\n}`,
      go: `func maxSubArray(nums []int) int {\n    curr, best := nums[0], nums[0]\n    for _, x := range nums[1:] {\n        if curr+x > x { curr += x } else { curr = x }\n        if curr > best { best = curr }\n    }\n    return best\n}`,
      rust: `pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    let (mut curr, mut best) = (nums[0], nums[0]);\n    for &x in &nums[1..] { curr = x.max(curr + x); best = best.max(curr); }\n    best\n}`
    }
  },
  {
    id: 'longest-substring',
    number: 5,
    title: 'Longest Substring Without Repeating Characters',
    category: 'Sliding Window',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Amazon', 'Google', 'Meta', 'Bloomberg', 'Adobe'],
    entryFunction: 'lengthOfLongestSubstring',
    learningObjective: 'Slide a variable-size window and jump the left pointer past duplicates.',
    overview: 'Given a string s, find the length of the longest substring without repeating characters.',
    constraints: ['0 <= s.length <= 5 * 10^4'],
    algorithmSteps: ['Track lastSeen[ch].', 'If lastSeen[ch] >= left, move left = lastSeen[ch] + 1.'],
    importantPoints: ['Never move left backward.', 'O(n) time.'],
    examples: [
      { input: 's = "abcabcbb"', output: '3', note: '"abc"' },
      { input: 's = "pwwkew"', output: '3', note: '"wke"' }
    ],
    taskItems: ['Maintain sliding window', 'Guard stale left jumps', 'Handle empty string'],
    testCases: [
      { id: 1, label: 'Cycle', args: ['abcabcbb'], expected: 3 },
      { id: 2, label: 'All identical', args: ['bbbbb'], expected: 1 },
      { id: 3, label: 'Middle reset', args: ['pwwkew'], expected: 3 },
      { id: 4, label: 'Empty', args: [''], expected: 0 }
    ],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {\n  return 0;\n}\n`,
      python: `def length_of_longest_substring(s: str) -> int:\n    return 0\n`,
      java: `class Solution {\n    public int lengthOfLongestSubstring(String s) { return 0; }\n}\n`,
      go: `func lengthOfLongestSubstring(s string) int { return 0 }\n`,
      rust: `pub fn length_of_longest_substring(s: String) -> i32 { 0 }\n`
    },
    referenceSolutions: {
      javascript: `function lengthOfLongestSubstring(s) {\n  const lastSeen = new Map();\n  let left = 0, best = 0;\n  for (let r = 0; r < s.length; r++) {\n    const ch = s[r];\n    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) left = lastSeen.get(ch) + 1;\n    lastSeen.set(ch, r);\n    best = Math.max(best, r - left + 1);\n  }\n  return best;\n}`,
      python: `def length_of_longest_substring(s: str) -> int:\n    last_seen, left, best = {}, 0, 0\n    for r, ch in enumerate(s):\n        if ch in last_seen and last_seen[ch] >= left: left = last_seen[ch] + 1\n        last_seen[ch] = r\n        best = max(best, r - left + 1)\n    return best`,
      java: `import java.util.*;\nclass Solution {\n    public int lengthOfLongestSubstring(String s) {\n        Map<Character, Integer> seen = new HashMap<>();\n        int l = 0, best = 0;\n        for (int r = 0; r < s.length(); r++) {\n            char c = s.charAt(r);\n            if (seen.containsKey(c) && seen.get(c) >= l) l = seen.get(c) + 1;\n            seen.put(c, r);\n            best = Math.max(best, r - l + 1);\n        }\n        return best;\n    }\n}`,
      go: `func lengthOfLongestSubstring(s string) int {\n    seen := make(map[rune]int)\n    l, best := 0, 0\n    for r, ch := range []rune(s) {\n        if p, ok := seen[ch]; ok && p >= l { l = p + 1 }\n        seen[ch] = r\n        if r-l+1 > best { best = r - l + 1 }\n    }\n    return best\n}`,
      rust: `use std::collections::HashMap;\npub fn length_of_longest_substring(s: String) -> i32 {\n    let mut seen: HashMap<char, usize> = HashMap::new();\n    let (mut l, mut best) = (0usize, 0usize);\n    for (r, ch) in s.chars().enumerate() {\n        if let Some(&p) = seen.get(&ch) { if p >= l { l = p + 1; } }\n        seen.insert(ch, r);\n        best = best.max(r - l + 1);\n    }\n    best as i32\n}`
    }
  },
  {
    id: 'valid-anagram',
    number: 6,
    title: 'Valid Anagram',
    category: 'Strings & Hashing',
    difficulty: 'Easy',
    mostAsked: false,
    askedCompanies: ['Amazon', 'Google', 'Microsoft', 'Spotify'],
    entryFunction: 'isAnagram',
    learningObjective: 'Compare character counts in O(n) without sorting.',
    overview: 'Given strings s and t, return true if t is an anagram of s, and false otherwise.',
    constraints: ['1 <= s.length, t.length <= 5 * 10^4'],
    algorithmSteps: ['Check lengths first.', 'Count chars in s, subtract with t.'],
    importantPoints: ['O(n) time, O(1) space for fixed alphabet.'],
    examples: [{ input: 's = "anagram", t = "nagaram"', output: 'true', note: 'Matching frequencies' }],
    taskItems: ['Compare lengths', 'Balance character counts', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'Valid anagram', args: ['anagram', 'nagaram'], expected: true },
      { id: 2, label: 'Mismatch', args: ['rat', 'car'], expected: false },
      { id: 3, label: 'Different lengths', args: ['ab', 'a'], expected: false },
      { id: 4, label: 'Same letters diff counts', args: ['aacc', 'ccac'], expected: false }
    ],
    starterCode: {
      javascript: `function isAnagram(s, t) {\n  return false;\n}\n`,
      python: `def is_anagram(s: str, t: str) -> bool:\n    return False\n`,
      java: `class Solution {\n    public boolean isAnagram(String s, String t) { return false; }\n}\n`,
      go: `func isAnagram(s string, t string) bool { return false }\n`,
      rust: `pub fn is_anagram(s: String, t: String) -> bool { false }\n`
    },
    referenceSolutions: {
      javascript: `function isAnagram(s, t) {\n  if (s.length !== t.length) return false;\n  const c = {};\n  for (const ch of s) c[ch] = (c[ch] || 0) + 1;\n  for (const ch of t) { if (!c[ch]) return false; c[ch]--; }\n  return true;\n}`,
      python: `def is_anagram(s: str, t: str) -> bool:\n    if len(s) != len(t): return False\n    c = {}\n    for ch in s: c[ch] = c.get(ch, 0) + 1\n    for ch in t:\n        if c.get(ch, 0) == 0: return False\n        c[ch] -= 1\n    return True`,
      java: `class Solution {\n    public boolean isAnagram(String s, String t) {\n        if (s.length() != t.length()) return false;\n        int[] c = new int[26];\n        for (int i = 0; i < s.length(); i++) { c[s.charAt(i)-'a']++; c[t.charAt(i)-'a']--; }\n        for (int x : c) if (x != 0) return false;\n        return true;\n    }\n}`,
      go: `func isAnagram(s string, t string) bool {\n    if len(s) != len(t) { return false }\n    var c [26]int\n    for i := 0; i < len(s); i++ { c[s[i]-'a']++; c[t[i]-'a']-- }\n    for _, x := range c { if x != 0 { return false } }\n    return true\n}`,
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
    learningObjective: 'Sort intervals by start time and merge overlapping boundaries.',
    overview: 'Given an array of intervals [start, end], merge all overlapping intervals and return non-overlapping intervals.',
    constraints: ['1 <= intervals.length <= 10^4'],
    algorithmSteps: ['Sort by start time.', 'Merge if next.start <= prev.end using max(prev.end, next.end).'],
    importantPoints: ['Do not assume sorted input.', 'Handle fully nested intervals.'],
    examples: [{ input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', note: '[1,3] & [2,6] merge' }],
    taskItems: ['Sort intervals', 'Merge overlapping endpoints', 'Handle nested intervals'],
    testCases: [
      { id: 1, label: 'Standard', args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { id: 2, label: 'Touching', args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { id: 3, label: 'Unsorted', args: [[[1, 4], [0, 2], [3, 5]]], expected: [[0, 5]] },
      { id: 4, label: 'Nested', args: [[[1, 10], [2, 6]]], expected: [[1, 10]] }
    ],
    starterCode: {
      javascript: `function merge(intervals) {\n  return [];\n}\n`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:\n    return []\n`,
      java: `class Solution {\n    public int[][] merge(int[][] intervals) { return new int[][]{}; }\n}\n`,
      go: `func merge(intervals [][]int) [][]int { return nil }\n`,
      rust: `pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> { vec![] }\n`
    },
    referenceSolutions: {
      javascript: `function merge(intervals) {\n  const s = intervals.map((x) => [...x]).sort((a, b) => a[0] - b[0]);\n  const res = [s[0]];\n  for (let i = 1; i < s.length; i++) {\n    const last = res[res.length - 1];\n    if (s[i][0] <= last[1]) last[1] = Math.max(last[1], s[i][1]);\n    else res.push(s[i]);\n  }\n  return res;\n}`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:\n    intervals.sort(key=lambda x: x[0])\n    res = [intervals[0][:]]\n    for s, e in intervals[1:]:\n        if s <= res[-1][1]: res[-1][1] = max(res[-1][1], e)\n        else: res.append([s, e])\n    return res`,
      java: `import java.util.*;\nclass Solution {\n    public int[][] merge(int[][] intervals) {\n        Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));\n        List<int[]> res = new ArrayList<>();\n        res.add(intervals[0]);\n        for (int i = 1; i < intervals.length; i++) {\n            int[] last = res.get(res.size()-1);\n            if (intervals[i][0] <= last[1]) last[1] = Math.max(last[1], intervals[i][1]);\n            else res.add(intervals[i]);\n        }\n        return res.toArray(new int[0][]);\n    }\n}`,
      go: `import "sort"\nfunc merge(intervals [][]int) [][]int {\n    sort.Slice(intervals, func(i, j int) bool { return intervals[i][0] < intervals[j][0] })\n    res := [][]int{intervals[0]}\n    for _, cur := range intervals[1:] {\n        last := res[len(res)-1]\n        if cur[0] <= last[1] { if cur[1] > last[1] { last[1] = cur[1] } } else { res = append(res, cur) }\n    }\n    return res\n}`,
      rust: `pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    intervals.sort_by_key(|v| v[0]);\n    let mut res = vec![intervals[0].clone()];\n    for cur in intervals.into_iter().skip(1) {\n        let last = res.last_mut().unwrap();\n        if cur[0] <= last[1] { last[1] = last[1].max(cur[1]); } else { res.push(cur); }\n    }\n    res\n}`
    }
  },
  {
    id: 'product-except-self',
    number: 8,
    title: 'Product of Array Except Self',
    category: 'Prefix & Suffix',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Meta', 'Amazon', 'Apple', 'Microsoft', 'Asana'],
    entryFunction: 'productExceptSelf',
    learningObjective: 'Combine left prefix and right suffix products in O(n) without division.',
    overview: 'Return answer[i] equal to the product of all elements of nums except nums[i], without using division.',
    constraints: ['2 <= nums.length <= 10^5', 'No division operator.'],
    algorithmSteps: ['Left pass stores prefix product.', 'Right pass multiplies suffix product.'],
    importantPoints: ['Handles zeros naturally without division by zero.', 'O(n) time, O(1) extra space.'],
    examples: [{ input: 'nums = [1, 2, 3, 4]', output: '[24, 12, 8, 6]', note: 'Prefix x Suffix' }],
    taskItems: ['Avoid division', 'Compute prefix pass', 'Multiply suffix pass'],
    testCases: [
      { id: 1, label: 'Positive', args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { id: 2, label: 'Single zero', args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { id: 3, label: 'Two zeros', args: [[0, 0, 2, 3]], expected: [0, 0, 0, 0] },
      { id: 4, label: 'Two items', args: [[5, 9]], expected: [9, 5] }
    ],
    starterCode: {
      javascript: `function productExceptSelf(nums) {\n  return [];\n}\n`,
      python: `def product_except_self(nums: list[int]) -> list[int]:\n    return []\n`,
      java: `class Solution {\n    public int[] productExceptSelf(int[] nums) { return new int[]{}; }\n}\n`,
      go: `func productExceptSelf(nums []int) []int { return nil }\n`,
      rust: `pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> { vec![] }\n`
    },
    referenceSolutions: {
      javascript: `function productExceptSelf(nums) {\n  const res = new Array(nums.length).fill(1);\n  let pre = 1;\n  for (let i = 0; i < nums.length; i++) { res[i] = pre; pre *= nums[i]; }\n  let suf = 1;\n  for (let i = nums.length - 1; i >= 0; i--) { res[i] *= suf; suf *= nums[i]; }\n  return res;\n}`,
      python: `def product_except_self(nums: list[int]) -> list[int]:\n    res = [1] * len(nums)\n    pre = 1\n    for i, x in enumerate(nums): res[i] = pre; pre *= x\n    suf = 1\n    for i in range(len(nums)-1, -1, -1): res[i] *= suf; suf *= nums[i]\n    return res`,
      java: `class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        int n = nums.length; int[] res = new int[n];\n        int pre = 1; for (int i = 0; i < n; i++) { res[i] = pre; pre *= nums[i]; }\n        int suf = 1; for (int i = n-1; i >= 0; i--) { res[i] *= suf; suf *= nums[i]; }\n        return res;\n    }\n}`,
      go: `func productExceptSelf(nums []int) []int {\n    n := len(nums); res := make([]int, n)\n    pre := 1; for i := 0; i < n; i++ { res[i] = pre; pre *= nums[i] }\n    suf := 1; for i := n-1; i >= 0; i-- { res[i] *= suf; suf *= nums[i] }\n    return res\n}`,
      rust: `pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {\n    let n = nums.len(); let mut res = vec![1; n];\n    let mut pre = 1; for i in 0..n { res[i] = pre; pre *= nums[i]; }\n    let mut suf = 1; for i in (0..n).rev() { res[i] *= suf; suf *= nums[i]; }\n    res\n}`
    }
  },
  {
    id: 'climbing-stairs',
    number: 9,
    title: 'Climbing Stairs',
    category: 'Dynamic Programming',
    difficulty: 'Easy',
    mostAsked: true,
    askedCompanies: ['Amazon', 'Google', 'Adobe', 'Apple'],
    entryFunction: 'climbStairs',
    learningObjective: 'Compute ways(n) = ways(n-1) + ways(n-2) iteratively in O(1) space.',
    overview: 'You are climbing a staircase of n steps. Each time you can climb 1 or 2 steps. Return how many distinct ways you can reach the top.',
    constraints: ['1 <= n <= 45'],
    algorithmSteps: ['Base cases: n=1 -> 1, n=2 -> 2.', 'Iterate from 3 to n updating two rolling variables.'],
    importantPoints: ['Avoid naive exponential recursion O(2^n).', 'O(n) time, O(1) space.'],
    examples: [{ input: 'n = 3', output: '3', note: '1+1+1, 1+2, 2+1' }],
    taskItems: ['Handle base cases 1 and 2', 'Use O(1) space rolling DP', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'n = 2', args: [2], expected: 2 },
      { id: 2, label: 'n = 3', args: [3], expected: 3 },
      { id: 3, label: 'n = 5', args: [5], expected: 8 },
      { id: 4, label: 'n = 1', args: [1], expected: 1 }
    ],
    starterCode: {
      javascript: `function climbStairs(n) {\n  return 0;\n}\n`,
      python: `def climb_stairs(n: int) -> int:\n    return 0\n`,
      java: `class Solution {\n    public int climbStairs(int n) { return 0; }\n}\n`,
      go: `func climbStairs(n int) int { return 0 }\n`,
      rust: `pub fn climb_stairs(n: i32) -> i32 { 0 }\n`
    },
    referenceSolutions: {
      javascript: `function climbStairs(n) {\n  if (n <= 2) return n;\n  let a = 1, b = 2;\n  for (let i = 3; i <= n; i++) { const next = a + b; a = b; b = next; }\n  return b;\n}`,
      python: `def climb_stairs(n: int) -> int:\n    if n <= 2: return n\n    a, b = 1, 2\n    for _ in range(3, n + 1): a, b = b, a + b\n    return b`,
      java: `class Solution {\n    public int climbStairs(int n) {\n        if (n <= 2) return n;\n        int a = 1, b = 2;\n        for (int i = 3; i <= n; i++) { int c = a + b; a = b; b = c; }\n        return b;\n    }\n}`,
      go: `func climbStairs(n int) int {\n    if n <= 2 { return n }\n    a, b := 1, 2\n    for i := 3; i <= n; i++ { a, b = b, a+b }\n    return b\n}`,
      rust: `pub fn climb_stairs(n: i32) -> i32 {\n    if n <= 2 { return n; }\n    let (mut a, mut b) = (1, 2);\n    for _ in 3..=n { let c = a + b; a = b; b = c; }\n    b\n}`
    }
  },
  {
    id: 'container-most-water',
    number: 10,
    title: 'Container With Most Water',
    category: 'Two Pointers',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Google', 'Amazon', 'Meta', 'Goldman Sachs'],
    entryFunction: 'maxArea',
    learningObjective: 'Shrink two pointers inward from the shorter wall to find maximum area in O(n).',
    overview: 'Given height array of n vertical lines, find two lines that together with the x-axis form a container holding the most water.',
    constraints: ['2 <= height.length <= 10^5'],
    algorithmSteps: ['Start left = 0, right = n - 1.', 'Area = (right - left) * min(h[left], h[right]).', 'Move the pointer at the shorter line inward.'],
    importantPoints: ['Moving the taller wall can never increase height while reducing width.', 'O(n) time, O(1) space.'],
    examples: [{ input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', note: 'Lines at 1 and 8: width 7 * height 7 = 49' }],
    taskItems: ['Use two pointers', 'Move shorter wall inward', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'Classic', args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
      { id: 2, label: 'Two lines', args: [[1, 1]], expected: 1 },
      { id: 3, label: 'Symmetric', args: [[4, 3, 2, 1, 4]], expected: 16 },
      { id: 4, label: 'Inner tall', args: [[1, 2, 1]], expected: 2 }
    ],
    starterCode: {
      javascript: `function maxArea(height) {\n  return 0;\n}\n`,
      python: `def max_area(height: list[int]) -> int:\n    return 0\n`,
      java: `class Solution {\n    public int maxArea(int[] height) { return 0; }\n}\n`,
      go: `func maxArea(height []int) int { return 0 }\n`,
      rust: `pub fn max_area(height: Vec<i32>) -> i32 { 0 }\n`
    },
    referenceSolutions: {
      javascript: `function maxArea(height) {\n  let l = 0, r = height.length - 1, best = 0;\n  while (l < r) {\n    best = Math.max(best, (r - l) * Math.min(height[l], height[r]));\n    if (height[l] < height[r]) l++; else r--;\n  }\n  return best;\n}`,
      python: `def max_area(height: list[int]) -> int:\n    l, r, best = 0, len(height) - 1, 0\n    while l < r:\n        best = max(best, (r - l) * min(height[l], height[r]))\n        if height[l] < height[r]: l += 1\n        else: r -= 1\n    return best`,
      java: `class Solution {\n    public int maxArea(int[] h) {\n        int l = 0, r = h.length - 1, best = 0;\n        while (l < r) {\n            best = Math.max(best, (r - l) * Math.min(h[l], h[r]));\n            if (h[l] < h[r]) l++; else r--;\n        }\n        return best;\n    }\n}`,
      go: `func maxArea(h []int) int {\n    l, r, best := 0, len(h)-1, 0\n    for l < r {\n        ht := h[l]; if h[r] < ht { ht = h[r] }\n        if (r-l)*ht > best { best = (r - l) * ht }\n        if h[l] < h[r] { l++ } else { r-- }\n    }\n    return best\n}`,
      rust: `pub fn max_area(h: Vec<i32>) -> i32 {\n    let (mut l, mut r, mut best) = (0usize, h.len() - 1, 0i32);\n    while l < r {\n        best = best.max(((r - l) as i32) * h[l].min(h[r]));\n        if h[l] < h[r] { l += 1; } else { r -= 1; }\n    }\n    best\n}`
    }
  },
  {
    id: 'move-zeroes',
    number: 11,
    title: 'Move Zeroes',
    category: 'Two Pointers',
    difficulty: 'Easy',
    mostAsked: false,
    askedCompanies: ['Meta', 'Amazon', 'Apple', 'Bloomberg'],
    entryFunction: 'moveZeroes',
    learningObjective: 'Compact non-zero elements forward in-place while preserving relative order.',
    overview: 'Given an integer array nums, move all 0s to the end while maintaining the relative order of non-zero elements, returning the resulting array.',
    constraints: ['1 <= nums.length <= 10^4'],
    algorithmSteps: ['Maintain write pointer w = 0.', 'Swap non-zero nums[i] with nums[w] and increment w.'],
    importantPoints: ['O(n) time, O(1) space.'],
    examples: [{ input: 'nums = [0, 1, 0, 3, 12]', output: '[1, 3, 12, 0, 0]', note: 'Relative order preserved' }],
    taskItems: ['Use slow/fast pointers', 'Preserve non-zero order', 'Return modified array'],
    testCases: [
      { id: 1, label: 'Mixed', args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { id: 2, label: 'Single zero', args: [[0]], expected: [0] },
      { id: 3, label: 'No zeroes', args: [[1, 2, 3]], expected: [1, 2, 3] },
      { id: 4, label: 'Leading zeroes', args: [[0, 0, 5]], expected: [5, 0, 0] }
    ],
    starterCode: {
      javascript: `function moveZeroes(nums) {\n  return nums;\n}\n`,
      python: `def move_zeroes(nums: list[int]) -> list[int]:\n    return nums\n`,
      java: `class Solution {\n    public int[] moveZeroes(int[] nums) { return nums; }\n}\n`,
      go: `func moveZeroes(nums []int) []int { return nums }\n`,
      rust: `pub fn move_zeroes(mut nums: Vec<i32>) -> Vec<i32> { nums }\n`
    },
    referenceSolutions: {
      javascript: `function moveZeroes(nums) {\n  let w = 0;\n  for (let i = 0; i < nums.length; i++) {\n    if (nums[i] !== 0) { [nums[w], nums[i]] = [nums[i], nums[w]]; w++; }\n  }\n  return nums;\n}`,
      python: `def move_zeroes(nums: list[int]) -> list[int]:\n    w = 0\n    for i in range(len(nums)):\n        if nums[i] != 0: nums[w], nums[i] = nums[i], nums[w]; w += 1\n    return nums`,
      java: `class Solution {\n    public int[] moveZeroes(int[] nums) {\n        int w = 0;\n        for (int i = 0; i < nums.length; i++) {\n            if (nums[i] != 0) { int t = nums[w]; nums[w++] = nums[i]; nums[i] = t; }\n        }\n        return nums;\n    }\n}`,
      go: `func moveZeroes(nums []int) []int {\n    w := 0\n    for i := range nums {\n        if nums[i] != 0 { nums[w], nums[i] = nums[i], nums[w]; w++ }\n    }\n    return nums\n}`,
      rust: `pub fn move_zeroes(mut nums: Vec<i32>) -> Vec<i32> {\n    let mut w = 0;\n    for i in 0..nums.len() { if nums[i] != 0 { nums.swap(w, i); w += 1; } }\n    nums\n}`
    }
  },
  {
    id: 'group-anagrams',
    number: 12,
    title: 'Group Anagrams',
    category: 'Strings & Hashing',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Amazon', 'Meta', 'Google', 'Uber', 'Affirm'],
    entryFunction: 'groupAnagrams',
    learningObjective: 'Canonicalize words by sorted signature or 26-char count key into hash buckets.',
    overview: 'Given an array of strings strs, group the anagrams together (returned as array of groups).',
    constraints: ['1 <= strs.length <= 10^4'],
    algorithmSteps: ['Compute canonical key per string.', 'Append original string to map[key].'],
    importantPoints: ['Sorting each word of length k takes O(k log k); count-key takes O(k).'],
    examples: [{ input: '["eat","tea","tan","ate","nat","bat"]', output: '[["eat","tea","ate"],["tan","nat"],["bat"]]', note: 'Grouped by anagram key' }],
    taskItems: ['Build canonical key per string', 'Group into hash buckets', 'Pass all test cases'],
    testCases: [
      { id: 1, label: 'Single group', args: [['eat', 'tea', 'ate']], expected: [['eat', 'tea', 'ate']] },
      { id: 2, label: 'Empty string', args: [['']], expected: [['']] },
      { id: 3, label: 'Single word', args: [['a']], expected: [['a']] },
      { id: 4, label: 'Two distinct', args: [['ab', 'ba', 'cd']], expected: [['ab', 'ba'], ['cd']] }
    ],
    starterCode: {
      javascript: `function groupAnagrams(strs) {\n  return [];\n}\n`,
      python: `def group_anagrams(strs: list[str]) -> list[list[str]]:\n    return []\n`,
      java: `import java.util.*;\nclass Solution {\n    public List<List<String>> groupAnagrams(String[] strs) { return new ArrayList<>(); }\n}\n`,
      go: `func groupAnagrams(strs []string) [][]string { return nil }\n`,
      rust: `pub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> { vec![] }\n`
    },
    referenceSolutions: {
      javascript: `function groupAnagrams(strs) {\n  const map = new Map();\n  for (const s of strs) {\n    const key = s.split('').sort().join('');\n    if (!map.has(key)) map.set(key, []);\n    map.get(key).push(s);\n  }\n  return [...map.values()];\n}`,
      python: `def group_anagrams(strs: list[str]) -> list[list[str]]:\n    buckets = {}\n    for s in strs:\n        key = ''.join(sorted(s))\n        buckets.setdefault(key, []).append(s)\n    return list(buckets.values())`,
      java: `import java.util.*;\nclass Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        Map<String, List<String>> map = new HashMap<>();\n        for (String s : strs) {\n            char[] arr = s.toCharArray(); Arrays.sort(arr);\n            map.computeIfAbsent(new String(arr), k -> new ArrayList<>()).add(s);\n        }\n        return new ArrayList<>(map.values());\n    }\n}`,
      go: `import "sort"\nfunc groupAnagrams(strs []string) [][]string {\n    m := map[string][]string{}\n    for _, s := range strs {\n        b := []byte(s)\n        sort.Slice(b, func(i, j int) bool { return b[i] < b[j] })\n        k := string(b); m[k] = append(m[k], s)\n    }\n    res := [][]string{}; for _, g := range m { res = append(res, g) }\n    return res\n}`,
      rust: `use std::collections::HashMap;\npub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {\n    let mut map: HashMap<Vec<u8>, Vec<String>> = HashMap::new();\n    for s in strs { let mut k = s.as_bytes().to_vec(); k.sort_unstable(); map.entry(k).or_default().push(s); }\n    map.into_values().collect()\n}`
    }
  },
  {
    id: 'coin-change',
    number: 13,
    title: 'Coin Change',
    category: 'Dynamic Programming',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Amazon', 'Google', 'Microsoft', 'Uber', 'Airbnb'],
    entryFunction: 'coinChange',
    learningObjective: 'Use bottom-up DP over target amounts 1..amount to find minimum coins.',
    overview: 'Given coin denominations and a total amount, return the fewest coins needed to make up that amount, or -1 if impossible.',
    constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
    algorithmSteps: ['Initialize dp[0] = 0 and dp[1..amount] = amount + 1.', 'For each a from 1..amount and each coin <= a, dp[a] = min(dp[a], 1 + dp[a - coin]).'],
    importantPoints: ['Greedy fails on cases like coins=[1,3,4], amount=6.', 'O(amount * len(coins)) time.'],
    examples: [{ input: 'coins = [1, 2, 5], amount = 11', output: '3', note: '5 + 5 + 1 = 11' }],
    taskItems: ['Use bottom-up DP table', 'Return -1 when unreachable', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'Standard', args: [[1, 2, 5], 11], expected: 3 },
      { id: 2, label: 'Impossible', args: [[2], 3], expected: -1 },
      { id: 3, label: 'Zero amount', args: [[1], 0], expected: 0 },
      { id: 4, label: 'Greedy trap', args: [[1, 3, 4], 6], expected: 2 }
    ],
    starterCode: {
      javascript: `function coinChange(coins, amount) {\n  return -1;\n}\n`,
      python: `def coin_change(coins: list[int], amount: int) -> int:\n    return -1\n`,
      java: `class Solution {\n    public int coinChange(int[] coins, int amount) { return -1; }\n}\n`,
      go: `func coinChange(coins []int, amount int) int { return -1 }\n`,
      rust: `pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 { -1 }\n`
    },
    referenceSolutions: {
      javascript: `function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(amount + 1);\n  dp[0] = 0;\n  for (let a = 1; a <= amount; a++) {\n    for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);\n  }\n  return dp[amount] > amount ? -1 : dp[amount];\n}`,
      python: `def coin_change(coins: list[int], amount: int) -> int:\n    dp = [amount + 1] * (amount + 1)\n    dp[0] = 0\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a: dp[a] = min(dp[a], 1 + dp[a - c])\n    return -1 if dp[amount] > amount else dp[amount]`,
      java: `import java.util.*;\nclass Solution {\n    public int coinChange(int[] coins, int amount) {\n        int[] dp = new int[amount + 1]; Arrays.fill(dp, amount + 1); dp[0] = 0;\n        for (int a = 1; a <= amount; a++) for (int c : coins) if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);\n        return dp[amount] > amount ? -1 : dp[amount];\n    }\n}`,
      go: `func coinChange(coins []int, amount int) int {\n    dp := make([]int, amount+1)\n    for i := 1; i <= amount; i++ { dp[i] = amount + 1 }\n    for a := 1; a <= amount; a++ {\n        for _, c := range coins { if c <= a && 1+dp[a-c] < dp[a] { dp[a] = 1 + dp[a-c] } }\n    }\n    if dp[amount] > amount { return -1 }\n    return dp[amount]\n}`,
      rust: `pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n    let amt = amount as usize;\n    let mut dp = vec![amount + 1; amt + 1]; dp[0] = 0;\n    for a in 1..=amt { for &c in &coins { let cu = c as usize; if cu <= a { dp[a] = dp[a].min(1 + dp[a - cu]); } } }\n    if dp[amt] > amount { -1 } else { dp[amt] }\n}`
    }
  },
  {
    id: 'top-k-frequent',
    number: 14,
    title: 'Top K Frequent Elements',
    category: 'Hashing & Bucket Sort',
    difficulty: 'Medium',
    mostAsked: true,
    askedCompanies: ['Meta', 'Amazon', 'Google', 'Netflix'],
    entryFunction: 'topKFrequent',
    learningObjective: 'Count frequencies and collect the top k in O(n) via frequency buckets.',
    overview: 'Given an integer array nums and integer k, return the k most frequent elements.',
    constraints: ['1 <= nums.length <= 10^5', '1 <= k <= unique elements'],
    algorithmSteps: ['Build frequency map.', 'Place values into buckets indexed by frequency.', 'Scan buckets high-to-low collecting k values.'],
    importantPoints: ['Bucket sort achieves O(n) time, beating O(n log n) sorting.'],
    examples: [{ input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1, 2]', note: '1 appears 3x, 2 appears 2x' }],
    taskItems: ['Count frequencies', 'Use buckets or heap for top k', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'Standard', args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { id: 2, label: 'Single', args: [[1], 1], expected: [1] },
      { id: 3, label: 'Negatives', args: [[-1, -1, 2, 2, 2], 1], expected: [2] },
      { id: 4, label: 'All unique k=2', args: [[4, 4, 5, 5, 6], 2], expected: [4, 5] }
    ],
    starterCode: {
      javascript: `function topKFrequent(nums, k) {\n  return [];\n}\n`,
      python: `def top_k_frequent(nums: list[int], k: int) -> list[int]:\n    return []\n`,
      java: `class Solution {\n    public int[] topKFrequent(int[] nums, int k) { return new int[]{}; }\n}\n`,
      go: `func topKFrequent(nums []int, k int) []int { return nil }\n`,
      rust: `pub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> { vec![] }\n`
    },
    referenceSolutions: {
      javascript: `function topKFrequent(nums, k) {\n  const freq = new Map();\n  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);\n  const buckets = Array.from({ length: nums.length + 1 }, () => []);\n  for (const [val, cnt] of freq) buckets[cnt].push(val);\n  const res = [];\n  for (let i = buckets.length - 1; i >= 0 && res.length < k; i--) {\n    for (const v of buckets[i]) { res.push(v); if (res.length === k) break; }\n  }\n  return res;\n}`,
      python: `def top_k_frequent(nums: list[int], k: int) -> list[int]:\n    freq = {}\n    for n in nums: freq[n] = freq.get(n, 0) + 1\n    buckets = [[] for _ in range(len(nums) + 1)]\n    for v, c in freq.items(): buckets[c].append(v)\n    res = []\n    for i in range(len(buckets) - 1, 0, -1):\n        for v in buckets[i]:\n            res.append(v)\n            if len(res) == k: return res\n    return res`,
      java: `import java.util.*;\nclass Solution {\n    public int[] topKFrequent(int[] nums, int k) {\n        Map<Integer, Integer> f = new HashMap<>();\n        for (int n : nums) f.put(n, f.getOrDefault(n, 0) + 1);\n        List<Integer>[] b = new List[nums.length + 1];\n        for (int i = 0; i < b.length; i++) b[i] = new ArrayList<>();\n        for (var e : f.entrySet()) b[e.getValue()].add(e.getKey());\n        int[] res = new int[k]; int idx = 0;\n        for (int i = b.length - 1; i >= 0 && idx < k; i--) for (int v : b[i]) { res[idx++] = v; if (idx == k) break; }\n        return res;\n    }\n}`,
      go: `func topKFrequent(nums []int, k int) []int {\n    f := map[int]int{}\n    for _, n := range nums { f[n]++ }\n    b := make([][]int, len(nums)+1)\n    for v, c := range f { b[c] = append(b[c], v) }\n    res := []int{}\n    for i := len(b) - 1; i >= 0 && len(res) < k; i-- {\n        for _, v := range b[i] { res = append(res, v); if len(res) == k { break } }\n    }\n    return res\n}`,
      rust: `use std::collections::HashMap;\npub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let mut f = HashMap::new();\n    for n in &nums { *f.entry(*n).or_insert(0usize) += 1; }\n    let mut b = vec![vec![]; nums.len() + 1];\n    for (v, c) in f { b[c].push(v); }\n    let mut res = vec![];\n    for bucket in b.into_iter().rev() { for v in bucket { res.push(v); if res.len() == k as usize { return res; } } }\n    res\n}`
    }
  },
  {
    id: 'house-robber',
    number: 15,
    title: 'House Robber',
    category: 'Dynamic Programming',
    difficulty: 'Medium',
    mostAsked: false,
    askedCompanies: ['Google', 'Amazon', 'Airbnb', 'Cisco'],
    entryFunction: 'rob',
    learningObjective: 'Decide at each house between skipping (prev1) or robbing (prev2 + nums[i]) in O(1) space.',
    overview: 'Given non-negative integers nums representing cash in each house, return the maximum amount you can rob without robbing two adjacent houses.',
    constraints: ['1 <= nums.length <= 100'],
    algorithmSteps: ['Track prev2 and prev1.', 'next = max(prev1, prev2 + x); prev2 = prev1; prev1 = next.'],
    importantPoints: ['O(n) time, O(1) space.'],
    examples: [{ input: 'nums = [2, 7, 9, 3, 1]', output: '12', note: '2 + 9 + 1 = 12' }],
    taskItems: ['Never pick adjacent houses', 'Use rolling DP variables', 'Pass all 4 test cases'],
    testCases: [
      { id: 1, label: 'Five houses', args: [[2, 7, 9, 3, 1]], expected: 12 },
      { id: 2, label: 'Four houses', args: [[1, 2, 3, 1]], expected: 4 },
      { id: 3, label: 'Single house', args: [[9]], expected: 9 },
      { id: 4, label: 'Skip middle', args: [[2, 1, 1, 2]], expected: 4 }
    ],
    starterCode: {
      javascript: `function rob(nums) {\n  return 0;\n}\n`,
      python: `def rob(nums: list[int]) -> int:\n    return 0\n`,
      java: `class Solution {\n    public int rob(int[] nums) { return 0; }\n}\n`,
      go: `func rob(nums []int) int { return 0 }\n`,
      rust: `pub fn rob(nums: Vec<i32>) -> i32 { 0 }\n`
    },
    referenceSolutions: {
      javascript: `function rob(nums) {\n  let prev2 = 0, prev1 = 0;\n  for (const x of nums) { const next = Math.max(prev1, prev2 + x); prev2 = prev1; prev1 = next; }\n  return prev1;\n}`,
      python: `def rob(nums: list[int]) -> int:\n    prev2 = prev1 = 0\n    for x in nums: prev2, prev1 = prev1, max(prev1, prev2 + x)\n    return prev1`,
      java: `class Solution {\n    public int rob(int[] nums) {\n        int p2 = 0, p1 = 0;\n        for (int x : nums) { int n = Math.max(p1, p2 + x); p2 = p1; p1 = n; }\n        return p1;\n    }\n}`,
      go: `func rob(nums []int) int {\n    p2, p1 := 0, 0\n    for _, x := range nums { n := p1; if p2+x > n { n = p2 + x }; p2 = p1; p1 = n }\n    return p1\n}`,
      rust: `pub fn rob(nums: Vec<i32>) -> i32 {\n    let (mut p2, mut p1) = (0, 0);\n    for x in nums { let n = p1.max(p2 + x); p2 = p1; p1 = n; }\n    p1\n}`
    }
  },
  {
    id: 'custom',
    number: 16,
    title: 'Custom Coding Question',
    category: 'Any Algorithm / Custom',
    difficulty: 'Flexible',
    mostAsked: false,
    askedCompanies: ['Custom / Any Company'],
    entryFunction: 'solve',
    learningObjective: 'Practice any non-Binary-Search coding problem in Python, Java, Go, Rust, or JavaScript.',
    overview: 'Write or paste any coding problem (except Binary Search) along with optional company tag and solve it in your preferred language.',
    constraints: ['Any time/space constraints you define.'],
    algorithmSteps: ['Define title and statement.', 'Select language and write solution.', 'Run verification before Submit.'],
    importantPoints: ['Uses the same 3-turn, 2-hint Socratic tutor flow.'],
    examples: [],
    taskItems: ['Describe your custom question', 'Write code in chosen language', 'Run verification before Submit'],
    testCases: [],
    starterCode: {
      javascript: `function solve(input) {\n  return null;\n}\n`,
      python: `def solve(data):\n    pass\n`,
      java: `class Solution {\n    public Object solve() { return null; }\n}\n`,
      go: `package main\nfunc solve() {}\n`,
      rust: `pub fn solve() {}\n`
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

export function getAllCategories() {
  const cats = new Set();
  for (const p of PROBLEM_CATALOG) {
    if (p.id !== 'custom') cats.add(p.category);
  }
  return [...cats];
}

export function getPublicCatalog() {
  return {
    languages: SUPPORTED_LANGUAGES,
    categories: getAllCategories(),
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
 * Generates rich visual step frames for the animated Code Visualizer for any problem.
 */
export function buildVisualizerFrames(problemId) {
  switch (problemId) {
    case 'two-sum':
      return [
        { step: 1, title: 'Initialize Map', array: [2, 7, 11, 15], activeIndices: [], pointerLabels: {}, statePanel: { target: 9, seen: '{}' }, note: 'Start with empty hash map seen = {}.' },
        { step: 2, title: 'Check 2 -> Need 7', array: [2, 7, 11, 15], activeIndices: [0], pointerLabels: { 0: 'i' }, statePanel: { target: 9, need: 7, seen: '{ 2: 0 }' }, note: '7 not found yet -> store seen[2] = 0.' },
        { step: 3, title: 'Check 7 -> Match!', array: [2, 7, 11, 15], activeIndices: [0, 1], pointerLabels: { 0: 'seen[2]', 1: 'i' }, statePanel: { need: '2 (HIT)', return: '[0, 1]' }, note: 'Complement 2 exists at index 0 -> return [0, 1].' }
      ];
    case 'valid-parentheses':
      return [
        { step: 1, title: 'Push "("', array: ['(', '{', '[', ']', '}', ')'], activeIndices: [0], pointerLabels: { 0: 'i' }, statePanel: { stack: "['(']" }, note: 'Push opening bracket onto stack.' },
        { step: 2, title: 'Push "{" & "["', array: ['(', '{', '[', ']', '}', ')'], activeIndices: [1, 2], pointerLabels: { 2: 'i' }, statePanel: { stack: "['(', '{', '[']" }, note: 'Stack grows with nested openers.' },
        { step: 3, title: 'Pop "[" for "]"', array: ['(', '{', '[', ']', '}', ')'], activeIndices: [2, 3], pointerLabels: { 3: 'pop' }, statePanel: { stack: "['(', '{']" }, note: 'Matching pair popped!' },
        { step: 4, title: 'Pop "}" & ")" -> Empty', array: ['(', '{', '[', ']', '}', ')'], activeIndices: [4, 5], pointerLabels: { 5: 'done' }, statePanel: { stack: '[]', return: 'true' }, note: 'Stack is empty -> valid parentheses!' }
      ];
    case 'buy-sell-stock':
      return [
        { step: 1, title: 'Day 0 (Price 7)', array: [7, 1, 5, 3, 6, 4], activeIndices: [0], pointerLabels: { 0: 'min' }, statePanel: { minPrice: 7, best: 0 }, note: 'Initial buy baseline = 7.' },
        { step: 2, title: 'Day 1 (New Low 1)', array: [7, 1, 5, 3, 6, 4], activeIndices: [1], pointerLabels: { 1: 'buy' }, statePanel: { minPrice: 1, best: 0 }, note: 'Price dropped to 1 -> update buy price.' },
        { step: 3, title: 'Day 2 (Profit 4)', array: [7, 1, 5, 3, 6, 4], activeIndices: [1, 2], pointerLabels: { 1: 'buy', 2: 'sell?' }, statePanel: { minPrice: 1, best: 4 }, note: '5 - 1 = 4 profit.' },
        { step: 4, title: 'Day 4 (Peak Profit 5)', array: [7, 1, 5, 3, 6, 4], activeIndices: [1, 4], pointerLabels: { 1: 'buy', 4: 'sell' }, statePanel: { minPrice: 1, best: 5 }, note: '6 - 1 = 5 max profit!' }
      ];
    case 'max-subarray':
      return [
        { step: 1, title: 'Init at -2', array: [-2, 1, -3, 4, -1, 2, 1, -5, 4], activeIndices: [0], pointerLabels: { 0: 'i' }, statePanel: { curr: -2, best: -2 }, note: 'Start curr = -2, best = -2.' },
        { step: 2, title: 'Restart at 4', array: [-2, 1, -3, 4, -1, 2, 1, -5, 4], activeIndices: [3], pointerLabels: { 3: 'start' }, statePanel: { curr: 4, best: 4 }, note: 'Discard negative prefix, start fresh at 4.' },
        { step: 3, title: 'Best Window [4,-1,2,1]', array: [-2, 1, -3, 4, -1, 2, 1, -5, 4], activeIndices: [3, 4, 5, 6], pointerLabels: { 3: 'L', 6: 'R' }, statePanel: { curr: 6, best: 6 }, note: 'Best contiguous sum = 6.' }
      ];
    case 'longest-substring':
      return [
        { step: 1, title: 'Window "abc"', array: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], activeIndices: [0, 1, 2], pointerLabels: { 0: 'L', 2: 'R' }, statePanel: { window: '"abc"', best: 3 }, note: 'All unique -> length 3.' },
        { step: 2, title: 'Duplicate "a" -> Jump L', array: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], activeIndices: [1, 2, 3], pointerLabels: { 1: 'L', 3: 'R' }, statePanel: { window: '"bca"', best: 3 }, note: 'Move left pointer past first "a".' }
      ];
    case 'climbing-stairs':
      return [
        { step: 1, title: 'Step 1 & 2 Base Cases', array: [1, 2, '?', '?', '?'], activeIndices: [0, 1], pointerLabels: { 0: 'n=1', 1: 'n=2' }, statePanel: { ways1: 1, ways2: 2 }, note: '1 way for 1 step, 2 ways for 2 steps.' },
        { step: 2, title: 'Step 3 = 1 + 2 = 3', array: [1, 2, 3, '?', '?'], activeIndices: [2], pointerLabels: { 2: 'n=3' }, statePanel: { ways3: 3 }, note: 'Sum of previous two steps.' },
        { step: 3, title: 'Step 5 = 3 + 5 = 8', array: [1, 2, 3, 5, 8], activeIndices: [3, 4], pointerLabels: { 4: 'n=5' }, statePanel: { ways5: 8 }, note: 'Fibonacci progression reaches 8 ways.' }
      ];
    case 'container-most-water':
      return [
        { step: 1, title: 'Full Width [0..8]', array: [1, 8, 6, 2, 5, 4, 8, 3, 7], activeIndices: [0, 8], pointerLabels: { 0: 'L', 8: 'R' }, statePanel: { area: '8 * min(1,7) = 8', best: 8 }, note: 'Move shorter left wall inward.' },
        { step: 2, title: 'Peak [1..8]', array: [1, 8, 6, 2, 5, 4, 8, 3, 7], activeIndices: [1, 8], pointerLabels: { 1: 'L', 8: 'R' }, statePanel: { area: '7 * min(8,7) = 49', best: 49 }, note: 'Width 7 x Height 7 = 49 max water!' }
      ];
    case 'move-zeroes':
      return [
        { step: 1, title: 'Found 1 -> Swap to w=0', array: [1, 0, 0, 3, 12], activeIndices: [0], pointerLabels: { 0: 'w' }, statePanel: { writeIdx: 1 }, note: 'Non-zero 1 placed at index 0.' },
        { step: 2, title: 'Found 3 & 12 -> Compacted', array: [1, 3, 12, 0, 0], activeIndices: [0, 1, 2], pointerLabels: { 2: 'w' }, statePanel: { result: '[1, 3, 12, 0, 0]' }, note: 'All zeroes pushed cleanly to the end.' }
      ];
    case 'coin-change':
      return [
        { step: 1, title: 'DP Base dp[0] = 0', array: [0, '∞', '∞', '∞', '∞', '∞'], activeIndices: [0], pointerLabels: { 0: 'amt=0' }, statePanel: { coins: '[1,2,5]' }, note: '0 coins needed to make amount 0.' },
        { step: 2, title: 'Build up to dp[5] = 1', array: [0, 1, 1, 2, 2, 1], activeIndices: [5], pointerLabels: { 5: 'coin 5' }, statePanel: { 'dp[5]': 1 }, note: 'Single 5-coin achieves amount 5.' },
        { step: 3, title: 'Reach dp[11] = 3', array: [0, 1, 1, 2, 2, 1, 2, 2, 3, 3, 2, 3], activeIndices: [11], pointerLabels: { 11: 'ans' }, statePanel: { 'dp[11]': '3 (5+5+1)' }, note: 'Minimum 3 coins for amount 11!' }
      ];
    case 'house-robber':
      return [
        { step: 1, title: 'House 0 (Cash 2)', array: [2, 7, 9, 3, 1], activeIndices: [0], pointerLabels: { 0: 'rob' }, statePanel: { prev2: 0, prev1: 2 }, note: 'Rob house 0 -> 2.' },
        { step: 2, title: 'House 2 (2 + 9 = 11)', array: [2, 7, 9, 3, 1], activeIndices: [0, 2], pointerLabels: { 2: 'rob' }, statePanel: { prev2: 7, prev1: 11 }, note: 'Skip 7, take 2 + 9 = 11.' },
        { step: 3, title: 'House 4 (11 + 1 = 12)', array: [2, 7, 9, 3, 1], activeIndices: [0, 2, 4], pointerLabels: { 4: 'ans' }, statePanel: { best: 12 }, note: 'Max non-adjacent sum = 12.' }
      ];
    case 'merge-intervals':
      return [
        { step: 1, title: 'Sort & Start [1,3]', array: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'], activeIndices: [0], pointerLabels: { 0: 'base' }, statePanel: { merged: '[[1,3]]' }, note: 'First interval added.' },
        { step: 2, title: 'Merge [2,6] -> [1,6]', array: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'], activeIndices: [0, 1], pointerLabels: { 1: 'merge' }, statePanel: { merged: '[[1,6]]' }, note: '2 <= 3 so extend end to 6.' },
        { step: 3, title: 'Append Disjoint', array: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'], activeIndices: [2, 3], pointerLabels: { 3: 'end' }, statePanel: { merged: '[[1,6],[8,10],[15,18]]' }, note: 'Final merged intervals.' }
      ];
    case 'product-except-self':
      return [
        { step: 1, title: 'Left Prefix Pass', array: [1, 1, 2, 6], activeIndices: [0, 1, 2, 3], pointerLabels: { 0: 'L->R' }, statePanel: { prefix: '[1, 1, 2, 6]' }, note: 'Each slot gets product to its left.' },
        { step: 2, title: 'Right Suffix Pass', array: [24, 12, 8, 6], activeIndices: [3, 2, 1, 0], pointerLabels: { 3: 'R->L' }, statePanel: { result: '[24, 12, 8, 6]' }, note: 'Multiply right running product.' }
      ];
    default:
      return [
        { step: 1, title: 'Algorithm Trace', array: ['Input', 'Process', 'Output'], activeIndices: [0, 1, 2], pointerLabels: { 1: 'step' }, statePanel: { problem: problemId }, note: 'Run tests in the editor to verify your implementation.' }
      ];
  }
}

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
