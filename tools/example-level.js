// A complete example level (17). Copy its shape and quality, not its text.
Q.levels(2, [
  { n: 17,
    goal: "Find a pair in one pass by remembering what you still need.",
    bug: { name: "Quadratic Gnat", blurb: "Harmless in tens, unbearable in thousands. Checks every pair, then checks them all again." },
    lesson: [
      { h: "The slow way first", p: "You have a list of stone weights and want two that add up to `target`. The obvious plan compares every stone with every later one. For n stones that is about n²/2 comparisons.\n\nWith 100 stones nobody notices. With 100,000 it is five billion checks. The waste is that you keep re-reading stones you have already seen." },
      { h: "Ask for the missing half", p: "Stand on one stone, weight `x`. Only one partner works: `target - x`, its **complement**. So the real question is not \"which pair?\" but \"have I already passed a `target - x`?\"\n\nThat is a membership question, and an `unordered_map` answers it in O(1) on average.", key: "Turn a search for a pair into a lookup for one complement." },
      { h: "One pass, one map", p: "Walk left to right. For each value, look for its complement in the map, and only then store the value with its index.", code: `vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;   // value -> index
    for (int i = 0; i < (int)nums.size(); i++) {
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) return {it->second, i};
        seen[nums[i]] = i;
    }
    return {};
}
vector<int> r = twoSum({3, 8, 10, 14}, 11);
cout << r[0] << " " << r[1];`, out: "0 1" },
      { h: "Why look before you store", p: "Take `nums = [4, 9]` and `target = 8`. If you store 4 first and then look for `8 - 4`, you find the same 4 and pair it with itself.\n\nLooking first means the map only ever holds **earlier** stones, so a value can never match itself.\n\n- Time: O(n), one lookup per value\n- Space: O(n), the map may hold every value", key: "Look, then store." },
      { h: "find, not []", p: "`seen[x]` on an `unordered_map` **creates** the key with value 0 when it is missing. So `if (seen[need])` quietly fills the map with keys nobody stored, and it misses a real index 0.\n\nUse `find` and compare with `end()`, or `count`. Save `[]` for writing.", key: "Reading with [] writes. Use find or count to ask." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Target is 20 and you are standing on 13. Which value do you look up?", o: ["7", "13", "20", "33"], why: "The complement is target - x, so 20 - 13 = 7." },
      { t: "mcq", d: 1, q: "What does the map store in the one-pass solution when indices are wanted?", o: ["Each value, pointing to its index", "Each index, pointing to its value", "Each pair, pointing to its sum", "Each sum, pointing to its count"], why: "You look up by value, so the value must be the key. The index is what you want back." },
      { t: "num", d: 1, q: "How many hash lookups does the one-pass solution make on 6 numbers if no pair exists?", a: 6, why: "One lookup per element, and it never stops early." },
      { t: "mcq", d: 1, q: "The nested-loop version takes 1 second on 1,000 items. Roughly how long on 10,000?", o: ["100 seconds", "10 seconds", "20 seconds", "1,000 seconds"], why: "It is O(n²): ten times the input means about a hundred times the work." },
      { t: "out", d: 2, q: "What does this print?", code: `unordered_map<int, int> seen;
seen[4] = 0;
if (seen[9] == 0) cout << "hit ";
cout << seen.size();`, o: ["hit 2", "hit 1", "1", "2"], why: "`seen[9]` creates the missing key with value 0, so the test is true and the map now holds two keys." },
      { t: "bug", d: 2, q: "Should return the indices of the pair that sums to t. Which line is wrong?", code: `vector<int> pairOf(const vector<int>& a, int t) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)a.size(); i++) {
        auto it = seen.find(t - a[i]);
        if (it != seen.end()) return {it->second, i};
        seen[i] = a[i];
    }
    return {};
}`, line: 6, fix: `        seen[a[i]] = i;`, check: `assert((pairOf({4, 9, 2}, 11) == vector<int>{1, 2}));
assert((pairOf({4, 4}, 8) == vector<int>{0, 1}));`, why: "The lookup asks by value, so the value has to be the key. Storing index to value makes every lookup miss." },
      { t: "order", d: 2, q: "Rebuild the check for a pair with sum t.", lines: ["bool hasPair(const vector<int>& a, int t) {", "    unordered_set<int> seen;", "    for (int x : a) {", "        if (seen.count(t - x)) return true;", "        seen.insert(x);", "    }", "    return false;", "}"], check: `assert(!hasPair({4, 9}, 8));
assert(hasPair({1, 7, 2}, 9));
assert(!hasPair({}, 1));
assert(!hasPair({3, 5}, 9));`, why: "Look first, store second, and only give up after the loop ends." },
      { t: "multi", d: 2, q: "Which inputs contain a pair that sums to 12? Pick all.", o: ["{6, 1, 6}", "{15, 2, -3}", "{12, 1, 3}", "{6, 5, 8}"], n: 2, why: "6 + 6 uses two positions, and 15 + (-3) = 12. A lone 6 or a lone 12 is not a pair." },
      { t: "mcq", d: 3, q: "The array is already sorted and memory is tight. What is the better plan?", o: ["Two pointers from both ends", "The same map, filled backwards", "Binary search for the target", "Sort it again, then use a map"], why: "On sorted data two pointers find the pair in O(n) time with O(1) extra space." },
      { t: "mcq", d: 3, q: "You must count all pairs (i < j) with sum t, duplicates included. What should the map hold?", o: ["How many times each value was seen", "The latest index of each value", "The first index of each value", "Only the values, in a set"], why: "If the complement was seen 3 times, the current element forms 3 new pairs, so you need counts." },
    ],
    code: { title: "Two Stones", level: "Easy",
      prompt: "The duck can carry exactly two stones. Given a list `weights` and a number `target`, return the indices `{i, j}` with `i < j` of the two stones whose weights add up to `target`.\n\nThere is at most one such pair. Return `{}` if there is none. Weights may be negative.\n\nUp to 200,000 stones, so comparing every pair is too slow.",
      sig: "vector<int> twoStones(vector<int>& weights, int target)",
      tests: [{ args: [[3, 8, 10, 14], 11], out: [0, 1] }, { args: [[5, 1, 6], 7], out: [1, 2] }, { args: [[5, 1], 10], out: [] }, { args: [[4, 4], 8], out: [0, 1] }, { args: [[], 5], out: [] }, { args: [[-4, 1, 9, 4], 0], out: [0, 3] }, { args: [[1, 2, 3, 4], 100], out: [] }, { args: [[0, 8, 0], 0], out: [0, 2] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push(i * 2); a.push(1); return [a, 399999]; }, out: [199999, 200000], note: "200,001 stones. Checking every pair will run out of time.",
        slow: `vector<int> twoStones(vector<int>& w, int target) {
    int n = w.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (w[i] + w[j] == target) return {i, j};
    return {};
}` },
      hints: ["For the stone in your hand, exactly one partner weight works. Which one?", "Keep a map from weight to index for every stone you have already passed.", "For each stone: look for target - w in the map, return if found, otherwise store w with its index."],
      sol: `vector<int> twoStones(vector<int>& weights, int target) {
    unordered_map<int, int> seen;   // weight -> index
    for (int i = 0; i < (int)weights.size(); i++) {
        auto it = seen.find(target - weights[i]);
        if (it != seen.end()) return {it->second, i};
        seen[weights[i]] = i;       // store after looking
    }
    return {};
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Two Sum", slug: "two-sum", d: "Easy" }, { t: "Max Number of K-Sum Pairs", slug: "max-number-of-k-sum-pairs", d: "Medium" }],
  },
]);
