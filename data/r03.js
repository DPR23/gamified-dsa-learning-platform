// Region 3: Window Rapids (prefix sums, two pointers, sliding window), levels 21-30.
Q.levels(3, [
  { n: 21,
    goal: "Answer any range-sum question with a single subtraction.",
    bug: { name: "Recount Midge", blurb: "Adds up the same thousand numbers every time you ask. You ask a lot." },
    lesson: [
      { h: "The same sum again", p: "How many crumbs lie between bridge 3 and bridge 900? You add them up: 898 numbers. And between 5 and 880? You start again, though nearly all the numbers are the same.\n\nWith n numbers and q questions that is up to `n · q` steps. For 100,000 of each, ten billion.\n\nThe cure is to do the adding **once**, in advance." },
      { h: "Milestones along the river", p: "A road sign says how far you are from the start. To know the distance between two villages, you subtract two signs.\n\nDo the same with sums. `pre[i]` is the sum of the **first i items**. So `pre[0]` is 0, because no items sum to nothing.\n\nFor `a = {3, 1, 4, 2}` we get `pre = {0, 3, 4, 8, 10}`: one entry more than `a`.", key: "pre[i] is the sum of the first i items, and pre[0] is 0." },
      { h: "One subtraction", p: "The items from index `i` to `j`, both included, are the first `j + 1` items without the first `i`. So their sum is `pre[j + 1] - pre[i]`.\n\nCheck it with items 1 to 2: `pre[3] - pre[1]` = 8 - 3 = 5, and indeed 1 + 4 = 5.\n\nBuilding costs `O(n)` once. After that, every question is `O(1)`.", code: `vector<long long> build(const vector<int>& a) {
    vector<long long> pre(a.size() + 1);   // all zeros
    for (int i = 0; i < (int)a.size(); i++)
        pre[i + 1] = pre[i] + a[i];
    return pre;
}
auto pre = build({3, 1, 4, 2});
int i = 1, j = 2;              // both ends included
cout << pre[j + 1] - pre[i];`, out: "5", key: "Sum of a[i..j] = pre[j + 1] - pre[i]." },
      { h: "Sums outgrow int", p: "An `int` ends at 2,147,483,647. A hundred thousand bridges with 50,000 crumbs each make five billion. The items fit, their sum does not, and overflowing an `int` is undefined behaviour: any answer may come out.\n\nSo the prefix sums are `long long`, even though `a` holds `int`.\n\nThe library has the same trap: `accumulate(a.begin(), a.end(), 0)` adds up in `int`, because that 0 is an `int`. Write `0LL`.", key: "Items in int, sums in long long." },
      { h: "Often one variable is enough", p: "You do not always need the whole array. At which index is the sum on the left equal to the sum on the right?\n\nStart with `right` as the total and `left` as 0. At each item, take it out of `right`, compare, then add it to `left`. One pass, no extra array." },
      { h: "The trick in reverse", p: "Now turn it around: many **updates**, one look at the end. \"Add 5 to every place from 2 to 700.\"\n\nDo not touch 699 places. In a **difference array**, write `+5` at 2 and `-5` at 701. Do that for each update. At the end, one running sum gives the final values: `O(n + updates)` in total.\n\nThe array has n + 1 places, so that `r + 1` always exists.", code: `int n = 6;
vector<array<int, 3>> updates = {{1, 3, 5}, {2, 4, 1}};
vector<long long> diff(n + 1);
for (auto [l, r, v] : updates) {   // add v to l..r
    diff[l] += v;
    diff[r + 1] -= v;
}
long long run = 0;
for (int i = 0; i < n; i++) {
    run += diff[i];
    cout << run << " ";
}`, out: "0 5 6 6 1 0", key: "Range update: +v at l, -v at r + 1. One running sum at the end." },
    ],
    questions: [
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {2, 5, 1}, pre = {0};
for (int x : a) pre.push_back(pre.back() + x);
for (int p : pre) cout << p << " ";`, o: ["0 2 7 8", "2 7 8", "0 2 5 1", "0 2 7"], why: "Each entry adds the next item to the one before. Three items give four entries, because of the leading 0." },
      { t: "num", d: 1, q: "pre = {0, 4, 9, 9, 15} was built from the array a. What is a[1] + a[2]?", a: 5, why: "pre[3] - pre[1] = 9 - 4 = 5. The items themselves are 4, 5, 0, 6." },
      { t: "mcq", d: 1, q: "The prefix sums are ready. How long does one range-sum question take?", o: ["O(1)", "O(n)", "O(log n)", "O(n²)"], why: "Two reads and one subtraction, however wide the range is." },
      { t: "mcq", d: 1, q: "With pre[0] = 0, what does pre[3] hold?", o: ["The sum of the first 3 items", "The sum of the first 4 items", "The item at index 3", "The sum from index 3 to the end"], why: "pre[i] counts i items: a[0], a[1], a[2]. The leading 0 stands for no items at all." },
      { t: "mcq", d: 2, q: "Up to 100,000 bridges with up to 50,000 crumbs each. Which type do the prefix sums need?", o: ["long long", "int", "unsigned int", "float"], why: "The total can reach 5,000,000,000. An int stops near 2.1 billion, an unsigned int near 4.3 billion, and a float keeps only about 7 digits." },
      { t: "bug", d: 2, q: "Should return a[i] + ... + a[j], both ends included. Which line is wrong?", code: `long long rangeSum(const vector<int>& a, int i, int j) {
    vector<long long> pre = {0};
    for (int x : a) pre.push_back(pre.back() + x);
    return pre[j] - pre[i];
}`, line: 4, fix: `    return pre[j + 1] - pre[i];`, check: `assert(rangeSum({3, 1, 4}, 0, 2) == 8);
assert(rangeSum({3, 1, 4}, 1, 1) == 1);`, why: "pre[j] stops just before a[j]. To include it you need the first j + 1 items." },
      { t: "order", d: 2, q: "Rebuild: at which index are the sums to the left and to the right equal? `right` starts as the total. Return -1 if there is none.", lines: ["int balance(const vector<int>& a, long long right) {", "    long long left = 0;", "    for (int i = 0; i < (int)a.size(); i++) {", "        right -= a[i];", "        if (left == right) return i;", "        left += a[i];", "    }", "    return -1; }"], check: `assert(balance({4, 2, 9, 1, 5}, 21) == 2);
assert(balance({1, 2}, 3) == -1);
assert(balance({5, 3, -3}, 5) == 0);`, why: "When you compare, a[i] belongs to neither side: it has left `right` already and joins `left` only afterwards." },
      { t: "out", d: 2, q: "Two updates each add 1 to a stretch of places. What does this print?", code: `vector<int> diff(6);
diff[1]++; diff[4]--;     // places 1 to 3
diff[2]++; diff[5]--;     // places 2 to 4
int run = 0;
for (int i = 0; i < 5; i++) {
    run += diff[i];
    cout << run << " ";
}`, o: ["0 1 2 2 1", "0 1 2 1 0", "1 1 2 2 1", "0 1 1 0 -1"], why: "Places 1-3 and 2-4 overlap at 2 and 3. The last option is the difference array before adding it up." },
      { t: "mcq", d: 3, q: "The numbers keep changing between the questions. Why are plain prefix sums a poor fit?", o: ["One change can alter all later sums", "The subtraction is no longer correct", "The leading 0 has to be moved each time", "The sums may never become smaller"], why: "If a[0] changes, every entry after it is wrong: O(n) per change. Trees such as a Fenwick tree solve that." },
      { t: "mcq", d: 3, q: "Prefix sums in a grid: from a big block you subtract the strip above and the strip to the left. What is still missing?", o: ["Add the corner back, it was taken off twice", "Subtract the corner, it was never taken off", "Halve the result, it was counted twice", "Nothing, the result is already right"], why: "The corner belongs to both strips, so it has been subtracted twice. Adding it once puts that right." },
    ],
    code: { title: "Crumbs Between Bridges", level: "Easy",
      prompt: "`crumbs[i]` is the number of breadcrumbs under bridge `i`. (Negative numbers mean a gull has been there.)\n\nThe duck asks many questions. Each question is a pair `{i, j}` with `i <= j`: how many crumbs are there under the bridges i to j, **both included**?\n\nReturn the answers, in the order of the questions. A single bridge can hold two billion crumbs, so mind the type of your sums.\n\nUp to 200,000 bridges and 200,000 questions, so do not add up each range again.",
      sig: "vector<long long> crumbsBetween(vector<int>& crumbs, vector<vector<int>>& questions)",
      tests: [{ args: [[3, 1, 4, 2], [[0, 3], [1, 2], [2, 2]]], out: [10, 5, 4] }, { args: [[5], [[0, 0]]], out: [5] }, { args: [[2000000000, 2000000000, 2000000000], [[0, 2], [1, 1]]], out: [6000000000, 2000000000] }, { args: [[1, 2, 3], []], out: [] }, { args: [[-2, 5, -3], [[0, 2], [0, 1], [1, 2]]], out: [0, 3, 2] }, { args: [[0, 0, 0], [[0, 2], [1, 1]]], out: [0, 0] }, { args: [[10, 20, 30, 40, 50], [[0, 0], [4, 4], [1, 3], [0, 4]]], out: [10, 50, 90, 150] }, { args: [[7, 7], [[0, 1], [0, 1], [1, 1]]], out: [14, 14, 7] }],
      perf: { make: () => { const a = [], q = []; for (let i = 0; i < 200000; i++) { a.push((i % 7) - 2); q.push([i % 100, 199999 - (i % 50)]); } return [a, q]; }, hash: "1rlh2ozmiz9", note: "200,000 bridges and 200,000 long ranges. Adding up each one takes billions of steps.",
        slow: `vector<long long> crumbsBetween(vector<int>& a, vector<vector<int>>& qs) {
    vector<long long> out;
    for (auto& q : qs) {
        long long s = 0;
        for (int i = q[0]; i <= q[1]; i++) s += a[i];
        out.push_back(s);
    }
    return out;
}` },
      hints: ["Which work do you repeat when two ranges overlap?", "Build pre with pre[0] = 0 and pre[k] = the sum of the first k numbers, in long long.", "The answer to {i, j} is pre[j + 1] - pre[i]. Collect one answer per question."],
      sol: `vector<long long> crumbsBetween(vector<int>& crumbs,
        vector<vector<int>>& questions) {
    vector<long long> pre = {0};   // pre[k] = first k items
    for (int x : crumbs) pre.push_back(pre.back() + x);
    vector<long long> out;
    for (auto& q : questions)
        out.push_back(pre[q[1] + 1] - pre[q[0]]);
    return out;
}`,
      cx: { t: "O(n + q)", s: "O(n)" } },
    side: [{ t: "Running Sum of 1d Array", slug: "running-sum-of-1d-array", d: "Easy" }, { t: "Find Pivot Index", slug: "find-pivot-index", d: "Easy" }, { t: "Range Sum Query - Immutable", slug: "range-sum-query-immutable", d: "Easy" }],
  },

  { n: 22,
    goal: "Count the stretches with a given sum in one pass, negatives included.",
    bug: { name: "Missing Zero Mite", blurb: "Never counts the stretch that begins at the very beginning. Swears it checked." },
    lesson: [
      { h: "How many stretches sum to k?", p: "The array is `{2, -2, 2, 1}` and you want the stretches that add up to 2. There are three: the first 2, the second 2, and `2, -2, 2`.\n\nWith prefix sums each stretch is one subtraction. But there are about n² / 2 stretches, and checking them all is too slow for large n." },
      { h: "A complement again", p: "Say the running total is `cur` right now. A stretch that ends here and sums to `k` starts right after some earlier point, where the total was `cur - k`.\n\nSo do not look for the stretch. Ask: **how often have I seen the total `cur - k` before?** Each time makes one stretch.\n\nIt is the pair trick from Hashwater Springs, played with running totals.", key: "now - earlier = k, so look up earlier = now - k." },
      { h: "Add, look, store", p: "Three steps for each item, and the order matters: add it to the total, look up `cur - k`, then store the total. If you stored first, a stretch could consist of nothing at all.\n\nThe number of hits can pass the end of `int` too, so it is a `long long`.", code: `long long countSum(const vector<int>& a, int k) {
    unordered_map<long long, int> seen = {{0, 1}};
    long long cur = 0, hits = 0;
    for (int x : a) {
        cur += x;                          // add
        auto it = seen.find(cur - k);      // look
        if (it != seen.end()) hits += it->second;
        seen[cur]++;                       // store
    }
    return hits;
}
cout << countSum({2, -2, 2, 1}, 2);`, out: "3" },
      { h: "Why the map starts with {0, 1}", p: "Take `a = {3}` and `k = 3`. After the first item the total is 3, and we look for an earlier total of 0. There was one: **before the first item**, when nothing had been added.\n\nThat is the 0 at the front of the prefix array. Leave it out and you miss every stretch that begins at index 0.", key: "Total 0 has been seen once before you start." },
      { h: "[] writes, even when you read", p: "`seen[cur]++` is safe: a missing key is created with 0 and then becomes 1. That is just what counting needs.\n\n`hits += seen[cur - k]` gives the right number as well, but it leaves a useless key behind for every look, and the map can double in size.\n\nIt gets worse when the map holds **indexes**. A missing key then reads as index 0, which looks like a real answer. Ask with `find` or `count`.", key: "[] to count and store. find or count to ask." },
      { h: "Same idea, other questions", p: "- **Longest** stretch with sum k: store the *first index* of each total, starting with `{0, -1}`. `insert` helps: it does nothing if the key is already there.\n- As many 0s as 1s: treat each 0 as -1 and look for sum 0. `x == 0 ? -1 : 1` does that in one go: before the `:` is the value for yes, after it the value for no.\n- Sum **divisible** by k: store remainders. Two equal ones mean the part between them is divisible. In C++ `-3 % 5` is -3, so add k to a negative remainder.\n\nUnlike a sliding window, all this works with negative numbers." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "The running total is 17 and you look for stretches with sum 5. Which earlier total do you need?", o: ["12", "22", "5", "17"], why: "now - earlier = 5, so earlier = 17 - 5 = 12." },
      { t: "mcq", d: 1, q: "You count stretches with sum k. What is in the map before the first item?", o: ["Total 0, seen once", "Nothing at all", "Total k, seen once", "Total 0, seen 0 times"], why: "The empty start has total 0 and it counts once. It is needed for stretches that begin at index 0." },
      { t: "num", d: 1, q: "How many stretches of {3, 3, 3, 3} have the sum 6?", a: 3, why: "The first two items, the middle two, and the last two." },
      { t: "mcq", d: 1, q: "The running total is 8 after item 3 and 8 again after item 7. What does that tell you?", o: ["Items 4 to 7 add up to 0", "Items 4 to 7 are all zeros", "Items 3 and 7 are equal", "Items 4 to 7 add up to 8"], why: "The total did not change in between, so what lies between cancels out: 8 - 8 = 0. For example 3, -3, 1, -1." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `unordered_map<int, int> seen = {{0, 1}};
int cur = 0, hits = 0;
for (int x : {2, -2, 2, 1}) {
    cur += x;
    if (seen.count(cur - 2)) hits += seen[cur - 2];
    seen[cur]++;
}
cout << hits;`, a: 3, why: "The totals are 2, 0, 2, 3. At the third item, total 0 has been seen twice, so two stretches end there." },
      { t: "bug", d: 2, q: "Should return the length of the longest stretch with sum 0. Which line is wrong?", code: `int longestZero(const vector<int>& a) {
    unordered_map<int, int> first = {{0, 0}};
    int cur = 0, best = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        cur += a[i];
        auto [it, fresh] = first.insert({cur, i});
        if (!fresh) best = max(best, i - it->second);
    }
    return best;
}`, line: 2, fix: `    unordered_map<int, int> first = {{0, -1}};`, check: `assert(longestZero({1, -1}) == 2);
assert(longestZero({3, 1, -1}) == 2);
assert(longestZero({5}) == 0);`, why: "The empty start lies before index 0, so its index is -1. With 0, stretches from the beginning come out one too short." },
      { t: "order", d: 2, q: "Rebuild the function that counts stretches with sum k.", lines: ["int countSum(const vector<int>& a, int k) {", "    int cur = 0, hits = 0;", "    unordered_map<int, int> seen = {{cur, 1}};", "    for (int x : a) {", "        cur += x;", "        if (seen.count(cur - k)) hits += seen[cur - k];", "        seen[cur]++; }", "    return hits; }"], check: `assert(countSum({4, 4, 4, 4}, 8) == 3);
assert(countSum({1}, 0) == 0);
assert(countSum({3}, 3) == 1);`, why: "Add, look, store. If you store before you look, k = 0 counts empty stretches that do not exist." },
      { t: "out", d: 2, q: "`first` maps a total to its index. What does this print?", code: `unordered_map<int, int> first;
first[0] = -1;
int gap = first[7] - first[0];
cout << gap << " " << first.size();`, o: ["1 2", "1 1", "8 1", "0 2"], why: "Nobody ever stored 7. Reading first[7] creates it with index 0, so the gap looks real and the map has grown to two keys." },
      { t: "mcq", d: 3, q: "You want the longest stretch with as many 0s as 1s. What is the trick?", o: ["Count each 0 as -1, look for sum 0", "Count each 0 as 1, look for sum n", "Sort the array, then take the middle", "Look for a stretch with sum n / 2"], why: "Every 0 then cancels one 1, so a balanced stretch is exactly a stretch with sum 0." },
      { t: "mcq", d: 3, q: "You count the stretches whose sum is divisible by k. What does the map count?", o: ["The remainders of the running totals", "The running totals as they are", "The items that are divisible by k", "The lengths divisible by k"], why: "now - earlier is divisible by k exactly when both have the same remainder. In C++, first make negative remainders positive." },
    ],
    code: { title: "Even Strokes", level: "Medium",
      prompt: "The duck paddles with its left foot (`'L'`) and its right foot (`'R'`). The string `strokes` lists every stroke in order.\n\nA stretch of strokes is **straight** if it has as many L as R, so that the duck ends up facing the way it started.\n\nReturn the length of the longest straight stretch, or 0 if there is none.\n\nExample: in `\"LLRLRRL\"` the whole thing is one stroke off, but the first six are straight. There may be 200,000 strokes.",
      sig: "int longestStraight(string strokes)",
      tests: [{ args: ["LLRLRRL"], out: 6 }, { args: ["LLL"], out: 0 }, { args: ["RLLRRRR"], out: 4 }, { args: [""], out: 0 }, { args: ["L"], out: 0 }, { args: ["LR"], out: 2 }, { args: ["RRRRLLRLRRRR"], out: 6 }, { args: ["LLLLRRRR"], out: 8 }, { args: ["RRLRRLLRR"], out: 6 }],
      perf: { make: () => ["L".repeat(120000) + "LR".repeat(5) + "R".repeat(80000)], out: 160010, note: "200,010 strokes. Testing every start with every end is twenty billion stretches.",
        slow: `int longestStraight(string s) {
    int n = s.size(), best = 0;
    for (int i = 0; i < n; i++) {
        int total = 0;
        for (int j = i; j < n; j++) {
            total += s[j] == 'L' ? 1 : -1;
            if (total == 0) best = max(best, j - i + 1);
        }
    }
    return best;
}` },
      hints: ["Count L as +1 and R as -1. What is the sum of a straight stretch?", "If the running total has the same value at two moments, the strokes between them cancel out.", "Store the first index at which each total appears, starting with total 0 at index -1. If the total has been seen, the stretch has length i - first[total]; keep the longest."],
      sol: `int longestStraight(string strokes) {
    unordered_map<int, int> first = {{0, -1}};
    int total = 0, best = 0;
    for (int i = 0; i < (int)strokes.size(); i++) {
        total += strokes[i] == 'L' ? 1 : -1;
        // insert keeps the older index if there is one
        auto [it, fresh] = first.insert({total, i});
        if (!fresh) best = max(best, i - it->second);
    }
    return best;
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Subarray Sum Equals K", slug: "subarray-sum-equals-k", d: "Medium" }, { t: "Subarray Sums Divisible by K", slug: "subarray-sums-divisible-by-k", d: "Medium" }],
  },

  { n: 23,
    goal: "Use sorted order to rule out one item with every step.",
    bug: { name: "Crossover Cranefly", blurb: "Lets the left marker sail straight past the right one, then keeps going and counts it all again." },
    lesson: [
      { h: "Sorted means you know the way", p: "The stones are **sorted** and you want two that weigh `target` together. Take the lightest and the heaviest.\n\n- Too light? Only a heavier left stone can help: move the left marker right.\n- Too heavy? Move the right marker left.\n- Just right? Done.\n\nEach comparison tells you which way to go. No hash map, no extra memory.", code: `// a is sorted
vector<int> pairOf(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        int s = a[lo] + a[hi];
        if (s == target) return {lo, hi};
        if (s < target) lo++;
        else hi--;
    }
    return {};
}
vector<int> p = pairOf({1, 4, 5, 7, 12}, 11);
cout << p[0] << " " << p[1];`, out: "1 3" },
      { h: "Why nothing gets missed", p: "It feels risky to move on from `a[lo]`. Could it not have a partner somewhere in between?\n\nNo. If `a[lo] + a[hi]` is too small, `a[hi]` was the **heaviest** partner still available. Every other one would be too light as well. So `a[lo]` is finished for good.\n\nThe same goes for `a[hi]` when the sum is too big.", key: "Every comparison retires one item for good." },
      { h: "Markers are int", p: "`a.size()` is a `size_t`, a type **without negative numbers**. For an empty vector, `a.size() - 1` is not -1. It wraps around to the largest number a `size_t` can hold, and the loop runs off into memory that is not yours.\n\nSo turn the size into an `int` first and subtract after that: `(int)a.size() - 1`. Now an empty vector gives -1, `lo < hi` is false, and the loop never starts.", key: "(int)a.size() - 1, never a.size() - 1." },
      { h: "What it costs", p: "The markers start n - 1 apart and get one closer each time. So there are at most n - 1 steps: `O(n)` time, `O(1)` extra memory.\n\nIf the data is not sorted, sorting costs `O(n log n)` and mixes up the original indexes. Then ask yourself: do I need the old indexes? If yes, the hash map from level 17 is the better choice." },
      { h: "Biggest at the ends", p: "Closing in is good for more than sums. Square every number in `{-5, -1, 2, 3}` and sort the result. The biggest square must come from one of the two **ends**, since the middle is close to zero.\n\nSo compare the ends, put the bigger square at the back of the answer, and step inwards.", code: `vector<int> sortedSquares(const vector<int>& a) {
    int lo = 0, hi = (int)a.size() - 1;
    vector<int> out(a.size());
    for (int k = hi; k >= 0; k--) {  // fill from the back
        if (abs(a[lo]) > abs(a[hi])) {
            out[k] = a[lo] * a[lo];
            lo++;
        } else {
            out[k] = a[hi] * a[hi];
            hi--;
        }
    }
    return out;
}
vector<int> sq = sortedSquares({-5, -1, 2, 3});
for (int x : sq) cout << x << " ";`, out: "1 4 9 25", key: "Ask first: where can the biggest one be? At the ends." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Sorted array, closing in on a target sum. The two marked items add up to too much. What do you do?", o: ["Move the right marker left", "Move the left marker right", "Move both markers inwards", "Stop, there is no such pair"], why: "Only a smaller right item can bring the sum down. Moving the left marker would make it bigger." },
      { t: "mcq", d: 1, q: "What has to be true of an array before you close in on a pair sum from both ends?", o: ["It is sorted", "It has no doubles", "It has no negative numbers", "Its length is even"], why: "Only in sorted order does a step tell you for sure whether the sum goes up or down." },
      { t: "num", d: 1, q: "The markers start at the ends of 12 items, and each step moves one of them by one. After how many steps do they meet at the latest?", a: 11, why: "They start 11 places apart and every step closes the gap by one. That is why it is O(n)." },
      { t: "mcq", d: 1, q: "The array may be empty. Which line sets up the right marker safely?", o: ["int hi = (int)a.size() - 1;", "size_t hi = a.size() - 1;", "auto hi = a.size() - 1;", "unsigned hi = a.size() - 1;"], why: "size() has no negative numbers, so 0 - 1 wraps around to something huge. As an int, hi becomes -1 and the loop never starts." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `vector<int> a = {1, 4, 5, 7, 12};
int lo = 0, hi = 4, moves = 0;
while (a[lo] + a[hi] != 11) {
    if (a[lo] + a[hi] < 11) lo++;
    else hi--;
    moves++;
}
cout << moves;`, a: 2, why: "1 + 12 = 13 is too much, 1 + 7 = 8 is too little, 4 + 7 = 11 fits. Two moves." },
      { t: "bug", d: 2, q: "Do two different items of the sorted array a add up to t? It says yes for {1, 4, 9} and 8. Which line is wrong?", code: `bool hasPair(const vector<int>& a, int t) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        if (a[lo] + a[hi] == t) return true;
        if (a[lo] + a[hi] < t) lo++;
        else hi--;
    }
    return false;
}`, line: 3, fix: `    while (lo < hi) {`, check: `assert(!hasPair({1, 4, 9}, 8));
assert(hasPair({1, 4, 9}, 13));
assert(!hasPair({}, 0));`, why: "When lo equals hi, both markers are on the same item, and 4 + 4 = 8 uses it twice." },
      { t: "order", d: 2, q: "Rebuild: return the places of two items of the sorted array a with sum t, or {}.", lines: ["vector<int> pairOf(const vector<int>& a, int t) {", "    int lo = 0, hi = (int)a.size() - 1;", "    while (lo < hi && a[lo] + a[hi] != t)", "        if (a[lo] + a[hi] < t) lo++;", "        else hi--;", "    if (lo < hi) return {lo, hi};", "    return {};", "}"], check: `assert((pairOf({1, 2, 4, 6}, 6) == vector<int>{1, 2}));
assert(pairOf({1, 2}, 9).empty());
assert(pairOf({}, 0).empty());`, why: "The loop ends for one of two reasons: a pair was found, or the markers met. The last if tells them apart." },
      { t: "mcq", d: 2, q: "a = {2, 3, 8, 11}, target 12. Which sums does the search look at, in this order?", o: ["13, 10, 11", "13, 14, 19", "5, 10, 13", "13, 10, 5"], why: "2 + 11 is too much, 2 + 8 too little, 3 + 8 too little. Then the markers meet: no such pair." },
      { t: "mcq", d: 3, q: "a[lo] + a[hi] is too small. Why can you give up on a[lo] for good?", o: ["a[hi] was the largest partner it had left", "a[lo] has been tried with every other item", "a[lo] is the smallest item in the array", "a[lo] is smaller than half of the target"], why: "If even the largest remaining partner is not enough, none of the others can be." },
      { t: "mcq", d: 3, q: "You count pairs with a sum below t in a sorted array. Now a[lo] + a[hi] < t. How many pairs does that settle at once?", o: ["hi - lo", "hi - lo + 1", "1", "n - lo"], why: "a[lo] also fits with everything between lo and hi, since those are no larger than a[hi]: hi - lo partners." },
    ],
    code: { title: "Rafts for Two", level: "Medium",
      prompt: "A flock wants to cross the river. Each raft holds **at most two** ducks, and at most `limit` in weight.\n\nGiven the array `weights` (not sorted), return the smallest number of rafts that brings everybody across in one go. Every duck weighs at least 1 and at most `limit`.\n\nExample: `{6, 2, 6, 5}` with limit 7 needs 3 rafts: the 2 and the 5 share one, and each 6 gets its own.\n\nThe flock can have 200,000 ducks.",
      sig: "int countRafts(vector<int>& weights, int limit)",
      tests: [{ args: [[4, 1, 2, 5], 6], out: 2 }, { args: [[6, 2, 6, 5], 7], out: 3 }, { args: [[2, 3], 6], out: 1 }, { args: [[], 5], out: 0 }, { args: [[4], 4], out: 1 }, { args: [[2, 2, 2], 6], out: 2 }, { args: [[5, 1, 4, 2, 3], 6], out: 3 }, { args: [[1, 1, 1, 1, 9], 10], out: 3 }, { args: [[8, 1, 2, 7, 5, 5], 9], out: 4 }, { args: [[5, 4, 6], 7], out: 3 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push(1 + ((i * 7919) % 30000)); return [a, 30000]; }, out: 100004, note: "200,000 ducks. Searching the whole flock again for every raft takes too long.",
        slow: `int countRafts(vector<int>& w, int limit) {
    int n = w.size(), left = n, rafts = 0;
    while (left > 0) {
        int hi = -1, lo = -1;
        for (int i = 0; i < n; i++) {
            if (w[i] == 0) continue;      // has left
            if (hi < 0 || w[i] >= w[hi]) hi = i;
            if (lo < 0 || w[i] < w[lo]) lo = i;
        }
        bool both = lo != hi && w[lo] + w[hi] <= limit;
        if (both) w[lo] = 0, left--;
        w[hi] = 0;
        left--;
        rafts++;
    }
    return rafts;
}` },
      hints: ["The heaviest duck is the hardest to place. Who has the best chance of fitting on its raft?", "Sort, then put one marker on the lightest and one on the heaviest duck.", "The heaviest always gets a raft: rafts++, hi--. If the lightest fits too (weights[lo] + weights[hi] <= limit), take it along: lo++. Go on while lo <= hi."],
      sol: `int countRafts(vector<int>& weights, int limit) {
    sort(weights.begin(), weights.end());
    int lo = 0, hi = (int)weights.size() - 1, rafts = 0;
    while (lo <= hi) {       // lo == hi: one duck, one raft
        if (weights[lo] + weights[hi] <= limit)
            lo++;            // the lightest rides along
        hi--;                // the heaviest always leaves
        rafts++;
    }
    return rafts;
}`,
      cx: { t: "O(n log n)", s: "O(log n)" } },
    side: [{ t: "Two Sum II - Input Array Is Sorted", slug: "two-sum-ii-input-array-is-sorted", d: "Medium" }, { t: "Squares of a Sorted Array", slug: "squares-of-a-sorted-array", d: "Easy" }, { t: "Count Pairs Whose Sum is Less than Target", slug: "count-pairs-whose-sum-is-less-than-target", d: "Easy" }],
  },

  { n: 24,
    goal: "Filter an array in place: one marker reads, the other writes.",
    bug: { name: "Leftover Larva", blurb: "Tidies up the front of the array and forgets that the old junk is still at the back." },
    lesson: [
      { h: "One reads, one writes", p: "You want to throw all zeros out of a vector, in place. `a.erase(a.begin() + i)` shifts everyone behind it, every time: `O(n²)`.\n\nInstead, use two markers that both go to the right. The **reader** visits every item. The **writer** waits at the next free place. If the reader finds a keeper, copy it to the writer and move the writer on.\n\n`a[w++] = x` does both: write at `w`, then move `w`.", code: `int dropZeros(vector<int>& a) {
    int w = 0;
    for (int r = 0; r < (int)a.size(); r++)
        if (a[r] != 0) a[w++] = a[r];   // a keeper
    return w;                 // how many were kept
}
vector<int> a = {5, 0, 5, 0, 7};
int kept = dropZeros(a);
for (int i = 0; i < kept; i++) cout << a[i] << " ";`, out: "5 5 7", key: "The reader always moves. The writer moves only for keepers." },
      { h: "Why it is safe", p: "Is it not dangerous to write into the array you are still reading? Here it is not. The writer never gets ahead of the reader, because it moves at most as often. So it only writes over places that have been read already.\n\nThis is the rule from level 8 again: read before you overwrite." },
      { h: "Doubles in a sorted array", p: "In a sorted array, equal items stand together. So a keeper is an item that differs from the **last one kept**, and that one sits at `a[w - 1]`.\n\nThe first item is always kept, so both markers can start at 1. That needs a first item, so an empty array goes home early.", code: `int dedupe(vector<int>& a) {        // a is sorted
    if (a.empty()) return 0;
    int w = 1;
    for (int r = 1; r < (int)a.size(); r++)
        if (a[r] != a[w - 1]) a[w++] = a[r];
    return w;
}
vector<int> a = {2, 2, 5, 6, 6, 6};
cout << dedupe(a);`, out: "3", key: "Compare with the last item you kept, a[w - 1]." },
      { h: "The leftovers", p: "After the loop only the first `w` places are valid. Behind them lies old stuff that nobody cleaned up.\n\n- Want a shorter vector? `a.resize(w)`.\n- Want zeros at the end? Fill the rest with 0, or **swap** instead of copying: `swap(a[w++], a[r])`. Then nothing gets lost and the zeros drift to the back." },
      { h: "The library does it too", p: "`remove(a.begin(), a.end(), 0)` is this very loop. Despite its name it does not shorten anything. It moves the keepers to the front and returns where the leftovers begin. Then `erase` cuts them off.\n\n`unique` does the same for doubles in a sorted vector. And since C++20, `erase(a, 0)` does both steps in one call.", code: `vector<int> a = {5, 0, 5, 0, 7};
auto junk = remove(a.begin(), a.end(), 0);
cout << a.size() << " ";     // nothing is cut yet
a.erase(junk, a.end());
cout << a.size();`, out: "5 3", key: "remove moves, erase cuts." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "One marker reads, one writes. When does the writer move on?", o: ["Only when an item is kept", "At every single step", "Only when an item is dropped", "Once the reader has finished"], why: "The writer stands on the next free place, and that changes only when something has been written there." },
      { t: "num", d: 1, q: "You drop all zeros from {5, 0, 5, 0, 7} with a writer that starts at 0. Where does the writer end up?", a: 3, why: "Three keepers: 5, 5, 7. The writer's position is always the number of items kept." },
      { t: "mcq", d: 1, q: "Why can the writer never destroy an item that has not been read yet?", o: ["It is never ahead of the reader", "It works on a copy of the array", "It starts from the other end", "It writes nothing except zeros"], why: "The writer moves at most as often as the reader, so every place it writes to has been read." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {3, 8, 3, 4};
int w = 0;
for (int x : a)
    if (x != 3) a[w++] = x;
a.resize(w);
for (int x : a) cout << x << " ";`, o: ["8 4", "8 4 3 4", "3 3", "3 8"], why: "8 and 4 are kept and moved to the front. resize then cuts off the leftovers behind them." },
      { t: "out", d: 2, q: "This keeps one of each. What does it print?", code: `vector<int> a = {4, 4, 6, 9, 9};
int w = 1;
for (int r = 1; r < 5; r++)
    if (a[r] != a[w - 1]) a[w++] = a[r];
for (int x : a) cout << x << " ";`, o: ["4 6 9 9 9", "4 6 9", "4 6 9 0 0", "4 4 6 9 9"], why: "The answer is in the first w = 3 places. The vector itself keeps its length, with leftovers at the back." },
      { t: "bug", d: 2, q: "a is sorted and not empty. Should move one of each value to the front and return how many. Which line is wrong?", code: `int dedupe(vector<int>& a) {
    int w = 1;
    for (int r = 1; r < (int)a.size(); r++)
        if (a[r] != a[w])
            a[w++] = a[r];
    return w;
}`, line: 4, fix: `        if (a[r] != a[w - 1])`, check: `vector<int> a = {1, 2}, b = {1, 1, 2, 2, 5}, c = {7};
assert(dedupe(a) == 2);
assert(dedupe(b) == 3 && b[1] == 2 && b[2] == 5);
assert(dedupe(c) == 1);`, why: "a[w] is the free place, with old stuff in it. The last item kept is one before that." },
      { t: "order", d: 2, q: "Rebuild: move all zeros to the end and keep the others in order.", lines: ["vector<int> moveZeros(vector<int> a) {", "    int w = 0;", "    for (int r = 0; r < (int)a.size(); r++)", "        if (a[r] != 0)", "            swap(a[w++], a[r]);", "    return a;", "}"], check: `assert((moveZeros({0, 6, 0, 2, 8}) == vector<int>{6, 2, 8, 0, 0}));
assert((moveZeros({0, 0}) == vector<int>{0, 0}));
assert((moveZeros({4, 0, 5}) == vector<int>{4, 5, 0}));`, why: "Swap the keeper to the writer's place, then move the writer. Swapping instead of copying keeps the zeros." },
      { t: "mcq", d: 2, q: "Deleting every zero with a.erase(a.begin() + i) can take O(n²). Where does the time go?", o: ["Every erase shifts all items behind it", "Every erase starts reading at index 0", "Every erase sorts the vector again", "Every erase doubles the memory used"], why: "Up to n erases with up to n shifts each. Reader and writer move each keeper at most once." },
      { t: "mcq", d: 3, q: "Sorted array, and each value may stay at most twice. The first two are kept, w starts at 2. When is a[r] a keeper?", o: ["If it differs from a[w - 2]", "If it differs from a[w - 1]", "If it differs from a[w]", "If it differs from a[r + 1]"], why: "If the item two places back in the kept part is equal, then both copies are already there. Otherwise there is room." },
      { t: "num", d: 3, run: true, q: "What does this print?", code: `vector<int> a = {4, 0, 4, 9, 4};
remove(a.begin(), a.end(), 4);
cout << a.size();`, a: 5, why: "remove only moves 0 and 9 to the front. The vector keeps its 5 places until you erase from the position that remove returned." },
    ],
    code: { title: "Rafts That Merge", level: "Medium",
      prompt: "`row` is a row of rafts on the water. A number is a raft of that size, `0` is open water.\n\nA gust pushes all rafts to the **left**, as far as they go. If two rafts of equal size bump together, they merge into one of double size. A raft made by a merge does not merge again in the same gust. Merges happen from the left.\n\nChange `row` **in place**: rafts to the left, zeros after them, same length.\n\nExamples: `{2, 0, 2, 4}` becomes `{4, 4, 0, 0}`, and `{2, 2, 2, 0}` becomes `{4, 2, 0, 0}`.",
      sig: "void pushRafts(vector<int>& row)", inplace: 0,
      tests: [{ args: [[2, 0, 2, 4]], out: [4, 4, 0, 0] }, { args: [[2, 2, 2, 0]], out: [4, 2, 0, 0] }, { args: [[4, 0, 4, 8]], out: [8, 8, 0, 0] }, { args: [[]], out: [] }, { args: [[0, 0, 0]], out: [0, 0, 0] }, { args: [[0, 0, 2]], out: [2, 0, 0] }, { args: [[2, 2, 2, 2]], out: [4, 4, 0, 0] }, { args: [[2, 4, 8]], out: [2, 4, 8] }, { args: [[8]], out: [8] }, { args: [[2, 2, 4, 8, 8, 0, 16]], out: [4, 4, 16, 16, 0, 0, 0] }],
      hints: ["Forget the merging at first. How do you push everything to the left with a reader and a writer?", "When the reader finds a raft, compare it with the last raft written, at w - 1. Merge there or write a new one.", "Remember with a flag whether the raft at w - 1 may still merge. For each size that is not 0: if the flag is set and row[w - 1] equals it, double row[w - 1] and clear the flag. Otherwise write it at w, move w, set the flag. At the end fill with zeros from w on."],
      sol: `void pushRafts(vector<int>& row) {
    int w = 0, n = row.size();
    bool canMerge = false;   // may row[w - 1] still merge?
    for (int r = 0; r < n; r++) {
        int size = row[r];
        if (size == 0) continue;
        if (canMerge && row[w - 1] == size) {
            row[w - 1] *= 2;
            canMerge = false;
        } else {
            row[w++] = size; // w never passes the reader
            canMerge = true;
        }
    }
    while (w < n) row[w++] = 0;  // clear the leftovers
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Remove Duplicates from Sorted Array", slug: "remove-duplicates-from-sorted-array", d: "Easy" }, { t: "Move Zeroes", slug: "move-zeroes", d: "Easy" }, { t: "Remove Element", slug: "remove-element", d: "Easy" }],
  },

  { n: 25,
    goal: "Stretch the closing-in idea to pools, trapped rain and triplets.",
    bug: { name: "Triplet Tick", blurb: "Hands you the same three numbers in six different orders and calls it six answers." },
    lesson: [
      { h: "The widest pool first", p: "Walls stand in a row. Pick two, and the water between them is as high as the **shorter** one: area = distance × shorter wall. Which two hold the most?\n\nStart with the widest pair. Every step inwards costs width, so it only pays if the walls get higher. The shorter wall is the limit, so **move the shorter one**. Moving the taller one can never help.", code: `int mostWater(const vector<int>& h) {
    int lo = 0, hi = (int)h.size() - 1, best = 0;
    while (lo < hi) {
        int area = (hi - lo) * min(h[lo], h[hi]);
        best = max(best, area);
        if (h[lo] < h[hi]) lo++;
        else hi--;
    }
    return best;
}
cout << mostWater({3, 7, 2, 5, 9, 4, 6});`, out: "30", key: "Give up the wall that limits you: the shorter one." },
      { h: "Rain between the stones", p: "Now the stones are solid ground and it rains. How much water stays? Look at **one** place. Its water rises to the lower of two heights: the highest stone on its left and the highest on its right.\n\nWater there = `min(left max, right max) - height`.\n\nTwo markers do it in one pass. If the left max is the smaller one, the left place is settled, whatever is hidden further right.", code: `int trapped(const vector<int>& h) {
    int lo = 0, hi = (int)h.size() - 1;
    int left = 0, right = 0, water = 0;
    while (lo <= hi) {
        if (left <= right) {
            left = max(left, h[lo]);
            water += left - h[lo++];
        } else {
            right = max(right, h[hi]);
            water += right - h[hi--];
        }
    }
    return water;
}
cout << trapped({4, 1, 3, 0, 2});`, out: "4" },
      { h: "Three numbers", p: "Which three numbers add up to a target? Three nested loops cost `O(n³)`.\n\nSort first. Then fix one number and close in on the other two with two markers, just as in level 23. That is n rounds of `O(n)`: `O(n²)`. The sorting is `O(n log n)`, which no longer matters.", key: "Fix one, close in on the other two." },
      { h: "Cast before you add", p: "Three `int`s of a billion each do not fit in an `int`. Storing the sum in a `long long` is **too late**: `long long s = x + y + z` first adds in `int`, overflows, and then stores the damage.\n\nTurn the first one into a `long long`, and the rest follows: `(long long)x + y + z`.\n\nWatch the brackets. `(long long)(x + y + z)` is too late again.", key: "The type of the sum is decided by what you add, not by where you store it." },
      { h: "No answer twice", p: "In `{-1, -1, 0, 1, 1}` the triple -1, 0, 1 can be picked in several ways. To report it once, **step over equals**. After sorting they stand side by side.\n\n- If the fixed number equals the one before, skip it.\n- After a hit, move both markers on, past any copies.\n\nThat beats collecting everything in a set and hoping it fits in memory." },
    ],
    questions: [
      { t: "num", d: 1, q: "Two walls, 4 and 7 high, stand 5 apart, with nothing in between. How much water do they hold (distance × height)?", a: 20, why: "The water runs over the shorter wall, so 5 × 4 = 20." },
      { t: "mcq", d: 1, q: "You look for the pool that holds the most, from both ends inwards. Which wall do you give up?", o: ["The shorter one", "The taller one", "Always the left one", "Both at the same time"], why: "The pool you keep is narrower and still capped by the shorter wall if you move the taller one. Only a higher short wall can help." },
      { t: "num", d: 1, q: "The highest stone to the left is 6, the highest to the right is 4, and the ground here is 1. How deep is the trapped water here?", a: 3, why: "Water runs off over the lower side, so it stands at 4. Minus the ground: 4 - 1 = 3." },
      { t: "mcq", d: 1, q: "You sort, fix one number, and close in on the other two. What does the search for all triplets cost?", o: ["O(n²)", "O(n³)", "O(n log n)", "O(n)"], why: "n choices for the fixed number, and one O(n) pass for each." },
      { t: "num", d: 2, run: true, q: "`max_element(from, to)` gives an iterator to the largest item, and `*` reads it. What does this print?", code: `vector<int> h = {3, 0, 2, 0, 4};
int water = 0;
for (auto it = h.begin(); it != h.end(); it++) {
    int left = *max_element(h.begin(), it + 1);
    int right = *max_element(it, h.end());
    water += min(left, right) - *it;
}
cout << water;`, a: 7, why: "The water stands at 3 between the outer stones: 3 + 1 + 3 = 7. This version is O(n²), because max_element walks the array." },
      { t: "bug", d: 2, q: "Should return the largest amount of water between two walls. Which line is wrong?", code: `int mostWater(const vector<int>& h) {
    int lo = 0, hi = (int)h.size() - 1, best = 0;
    while (lo < hi) {
        int area = (hi - lo) * max(h[lo], h[hi]);
        best = max(best, area);
        if (h[lo] < h[hi]) lo++;
        else hi--;
    }
    return best;
}`, line: 4, fix: `        int area = (hi - lo) * min(h[lo], h[hi]);`, check: `assert(mostWater({2, 6, 3, 9, 4, 5}) == 20);
assert(mostWater({1, 9}) == 1);
assert(mostWater({5}) == 0);`, why: "Water cannot stand higher than the shorter wall. Between 1 and 9 there is room for 1, not 9." },
      { t: "multi", d: 2, q: "The array is {-2, -1, -1, 0, 2, 3}. Which triplets from it add up to 0? Pick all.", o: ["-2, -1, 3", "-2, 0, 2", "-1, -1, 2", "-1, 0, 2", "-2, -1, 2"], n: 3, why: "-2 - 1 + 3, -2 + 0 + 2 and -1 - 1 + 2 are all 0. But -1 + 0 + 2 = 1 and -2 - 1 + 2 = -1." },
      { t: "mcq", d: 2, q: "Sorted array {-3, -3, 1, 2, 2}, each triplet wanted once. You have finished with the first -3. What about the second?", o: ["Skip it, it would repeat the same triplets", "Handle it as you did the first one", "Stop here, there is nothing more to find", "Move it to the end and try it last"], why: "Whatever starts with the second -3 also exists with the first. Equal fixed numbers give equal triplets." },
      { t: "mcq", d: 3, q: "x, y and z are ints, each up to a billion. Which line adds them up safely?", o: ["long long s = (long long)x + y + z;", "long long s = (long long)(x + y + z);", "long long s = x + y + z;", "auto s = x + y + z;"], why: "The cast has to come before the first addition. In the other lines x + y + z is worked out in int, and overflows there." },
      { t: "mcq", d: 3, q: "Trapped rain, two markers. Highest so far: 5 from the left, 8 from the right. Which place can you settle now?", o: ["The one at the left marker", "The one at the right marker", "Both places at once", "Neither, until the markers meet"], why: "On the left, 5 is the lower side for certain, as there is already an 8 on the right. The right place still depends on what lies between." },
    ],
    code: { title: "Light Enough to Float", level: "Medium",
      prompt: "A raft carries exactly **three** ducks and floats only if their total weight is **strictly less** than `limit`.\n\nGiven the array `weights`, return how many different groups of three would float. A group is three different places in the array, so ducks of equal weight count as different ducks. Weights can be negative (balloon ducks again).\n\nExample: `{-3, 1, 2, 4}` with limit 3 gives 2: the groups -3, 1, 2 and -3, 1, 4.\n\nThe array can have 6,000 ducks, so there is time for `O(n²)` but not for `O(n³)`. The answer can be in the billions.",
      sig: "long long floatingTrios(vector<int>& weights, int limit)",
      tests: [{ args: [[-3, 1, 2, 4], 3], out: 2 }, { args: [[6, 2, 5, 3], 11], out: 1 }, { args: [[1, 1, 1, 1], 4], out: 4 }, { args: [[], 0], out: 0 }, { args: [[1, 2], 100], out: 0 }, { args: [[0, 0, 0], 0], out: 0 }, { args: [[0, 0, 0], 1], out: 1 }, { args: [[-4, 7, 2, 0, 5], 6], out: 5 }, { args: [[-1, -1, -1, -1, -1], 0], out: 10 }, { args: [[10, 20, 30], 5], out: 0 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 6000; i++) a.push(((i * 7919) % 12007) - 6000); return [a, 500]; }, out: 19071113487, note: "6,000 ducks make 36 billion trios. Do not visit them one by one.",
        slow: `long long floatingTrios(vector<int>& a, int limit) {
    int n = a.size();
    long long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if (a[i] + a[j] + a[k] < limit) count++;
    return count;
}` },
      hints: ["Counting does not care about the original order, so you may sort.", "Fix the lightest duck of the trio. Then you need pairs with a sum below limit - that weight.", "With lo and hi: if the three weigh less than limit, then every partner between lo and hi works too. Add hi - lo and move lo. Otherwise move hi."],
      sol: `long long floatingTrios(vector<int>& weights, int limit) {
    sort(weights.begin(), weights.end());
    int n = weights.size();
    long long count = 0;
    for (int i = 0; i < n; i++) {   // i: the lightest
        int lo = i + 1, hi = n - 1;
        int rest = limit - weights[i];
        while (lo < hi) {
            if (weights[lo] + weights[hi] < rest) {
                count += hi - lo;    // all up to hi fit too
                lo++;
            } else {
                hi--;
            }
        }
    }
    return count;
}`,
      cx: { t: "O(n²)", s: "O(log n)" } },
    side: [{ t: "Container With Most Water", slug: "container-with-most-water", d: "Medium" }, { t: "3Sum", slug: "3sum", d: "Medium" }, { t: "Trapping Rain Water", slug: "trapping-rain-water", d: "Hard" }],
  },

  { n: 26,
    goal: "Slide a window of k items by adding one and dropping one.",
    bug: { name: "Wasteful Wasp", blurb: "Empties the whole window and fills it up again, just to move it one step." },
    lesson: [
      { h: "The slow window", p: "Which 3 days in a row brought the most crumbs? You could add up days 0-2, then 1-3, then 2-4. For a window of `k` days over `n` days that is about `n · k` steps.\n\nBut look at the windows 0-2 and 1-3. Days 1 and 2 are in both. You add them again and again, once for every window they are in." },
      { h: "Add one, drop one", p: "When the window moves one place, only two things change: one item **enters** on the right, one **leaves** on the left. So:\n\nnew sum = old sum + entering - leaving\n\nTwo operations per step, however big `k` is. In total `O(n)`.", code: `// needs 1 <= k <= a.size()
long long bestWindow(const vector<int>& a, int k) {
    long long cur = 0;
    for (int i = 0; i < k; i++) cur += a[i];
    long long best = cur;            // the first window
    for (int r = k; r < (int)a.size(); r++) {
        cur += a[r];                 // one in
        cur -= a[r - k];             // one out
        best = max(best, cur);
    }
    return best;
}
cout << bestWindow({4, 2, 7, 1, 3}, 3);`, out: "13", key: "Do not recount. Add the one that enters, drop the one that leaves." },
      { h: "Which index is where?", p: "Off-By-One loves windows. Learn these by heart, for a window that ends at `r`, both ends included:\n\n- it starts at `r - k + 1`\n- the item that has just left is `a[r - k]`\n- the first full window ends at `r = k - 1`\n- there are `n - k + 1` windows in total\n\nWhen in doubt, test with `k = 1`: then start and end must be the same. And keep `n` as an `int`: if k is larger than n, `a.size() - k + 1` wraps around to a huge number." },
      { h: "Not only sums", p: "A window can carry anything that you can **add to and take from**: a sum, a number of zeros, a count for each letter.\n\nThe maximum is different. If it leaves, you do not know the runner-up. That needs a deque, which waits for you at Stack Falls.", key: "If you can add and undo, you can slide." },
      { h: "26 boxes for the letters", p: "Is an anagram of `p` hidden in `s`? Slide a window as long as `p` and compare the letter counts.\n\nFor small letters you need no map. A `char` is a number, so `c - 'a'` gives 0 for a, 1 for b, up to 25 for z: an index into a `vector<int>` of 26 zeros. Two such vectors compare with `==`, 26 steps at most.", code: `bool hasAnagram(const string& s, const string& p) {
    int k = p.size();
    vector<int> need(26), have(26);
    for (char c : p) need[c - 'a']++;
    for (int r = 0; r < (int)s.size(); r++) {
        have[s[r] - 'a']++;                  // enters
        if (r >= k) have[s[r - k] - 'a']--;  // leaves
        if (have == need) return true;
    }
    return false;
}
cout << boolalpha << hasAnagram("pondduck", "cud");`, out: "true", key: "Small alphabet: vector<int> cnt(26) and cnt[c - 'a']." },
    ],
    questions: [
      { t: "num", d: 1, q: "How many windows of 4 neighbouring items are there in an array of 10?", a: 7, why: "They start at 0 to 6: n - k + 1 = 10 - 4 + 1 = 7." },
      { t: "mcq", d: 1, q: "The window's sum is 18. It slides: 5 enters and 9 leaves. What is the new sum?", o: ["14", "22", "23", "9"], why: "18 + 5 - 9 = 14. Swap entering and leaving, and you get the tempting 22." },
      { t: "mcq", d: 1, q: "cnt is a vector<int> with 26 zeros and c is a small letter. Which line counts it in the right box?", o: ["cnt[c - 'a']++;", "cnt[c]++;", "cnt['a' - c]++;", "cnt[c - 'A']++;"], why: "'a' has to land at index 0 and 'z' at 25. A bare c is its character code, 97 or more, far outside the 26 boxes." },
      { t: "mcq", d: 1, q: "A window of k items ends at index r, which is included. At which index does it start?", o: ["r - k + 1", "r - k", "r - k - 1", "r + k - 1"], why: "Test with k = 1: start and end must both be r. Index r - k is the one that has just left." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {4, 2, 7, 1, 3};
int k = 3, cur = 4 + 2 + 7;
cout << cur << " ";
for (int r = k; r < 5; r++) {
    cur += a[r] - a[r - k];
    cout << cur << " ";
}`, o: ["13 10 11", "13 14 17", "13 12 8", "13 10"], why: "13, then + 1 - 4 = 10, then + 3 - 2 = 11. Three windows, because 5 - 3 + 1 = 3." },
      { t: "bug", d: 2, q: "Should return the largest sum of k neighbouring items. Which line is wrong?", code: `int best(const vector<int>& a, int k) {
    int cur = accumulate(a.begin(), a.begin() + k, 0);
    int top = cur;
    for (int r = k; r < (int)a.size(); r++) {
        cur += a[r] - a[r - k + 1];
        top = max(top, cur);
    }
    return top;
}`, line: 5, fix: `        cur += a[r] - a[r - k];`, check: `assert(best({1, 2, 9, 4}, 2) == 13);
assert(best({5, 1, 1}, 1) == 5);
assert(best({3, 4}, 2) == 7);`, why: "The window now starts at r - k + 1, so that item stays. The one that left is the one before it." },
      { t: "order", d: 2, q: "Rebuild: how many windows of size k have a sum of at least t?", lines: ["int strong(const vector<int>& a, int k, int t) {", "    int cur = 0, hits = 0;", "    for (int r = 0; r < (int)a.size(); r++) {", "        cur += a[r] - (r >= k ? a[r - k] : 0);", "        if (r >= k - 1 && cur >= t) hits++;", "    }", "    return hits;", "}"], check: `assert(strong({4, 2, 7, 1, 3}, 3, 11) == 2);
assert(strong({5}, 1, 5) == 1);
assert(strong({9, 1}, 2, 10) == 1);
assert(strong({9, 1}, 2, 11) == 0);`, why: "Slide first, then look. And only count once the window is full, which is from r = k - 1 on." },
      { t: "num", d: 2, q: "An array has 1,000 items and k is 100. The slow version reads all 100 items for each window. How many reads is that?", a: 90100, why: "There are 1,000 - 100 + 1 = 901 windows, times 100 reads. Sliding needs fewer than 2,000." },
      { t: "mcq", d: 3, q: "You want to know if any anagram of p is hidden in s. What do you slide, and what do you compare?", o: ["A window as long as p, its letter counts", "A window as long as p, its first letter", "A window of 26 letters, its set of letters", "A window that grows, its sorted letters"], why: "Every anagram of p has the same length and the same counts. Sliding changes just two counts per step." },
      { t: "mcq", d: 3, q: "You want the largest item of each window, not the sum. Why does add-one-drop-one fail?", o: ["When the largest leaves, the next is unknown", "The largest item can never leave the window", "Two items cannot be compared in O(1)", "The first window has no largest item"], why: "A sum can be undone by subtracting. A maximum cannot: you would have to search the whole window again." },
    ],
    code: { title: "Both Ends of the Baguette", level: "Medium",
      prompt: "A baguette is cut into pieces, and `crumbs[i]` is what piece `i` is worth. The duck may eat exactly `k` pieces, but always the piece at the **left end** or the **right end** of what is left.\n\nReturn the most crumbs it can get. `k` is between 0 and the number of pieces, and no piece is worth less than 0.\n\nExample: `{1, 9, 1, 1, 6, 5}` with k = 3. Two from the left and one from the right give 1 + 9 + 5 = 15.\n\nThere may be 400,000 pieces, and the total may not fit in an `int`.",
      sig: "long long eatEnds(vector<int>& crumbs, int k)",
      tests: [{ args: [[1, 9, 1, 1, 6, 5], 3], out: 15 }, { args: [[4, 2, 8], 1], out: 8 }, { args: [[3, 7, 1], 3], out: 11 }, { args: [[5, 6], 0], out: 0 }, { args: [[], 0], out: 0 }, { args: [[9], 1], out: 9 }, { args: [[1, 2, 100, 2, 1], 2], out: 3 }, { args: [[10, 1, 1, 1, 10], 2], out: 20 }, { args: [[2, 2, 2, 2], 3], out: 6 }, { args: [[1, 80, 2, 3, 40, 1], 4], out: 122 }, { args: [[2000000000, 1, 2000000000], 2], out: 4000000000 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 400000; i++) a.push((i * 7919) % 1000); return [a, 200000]; }, out: 99900000, note: "400,000 pieces and k = 200,000. Adding up 200,000 pieces for each split takes billions of steps.",
        slow: `long long eatEnds(vector<int>& a, int k) {
    int n = a.size();
    long long best = 0;
    for (int left = 0; left <= k; left++) {
        long long s = 0;
        for (int i = 0; i < left; i++) s += a[i];
        for (int i = n - (k - left); i < n; i++) s += a[i];
        best = max(best, s);
    }
    return best;
}` },
      hints: ["Whatever the duck eats, what do the pieces that are left look like?", "The leftovers are one stretch of n - k neighbours. Eating the most means leaving the least.", "Find the smallest sum of a window of size n - k by sliding. The answer is the total minus that. Or: start with the first k pieces and swap them, one at a time, for pieces from the right end."],
      sol: `long long eatEnds(vector<int>& crumbs, int k) {
    int n = crumbs.size();
    int size = n - k;    // what is left is one window
    long long total = 0, cur = 0;
    for (int x : crumbs) total += x;
    for (int i = 0; i < size; i++) cur += crumbs[i];
    long long least = cur;
    for (int r = size; r < n; r++) {
        cur += crumbs[r];
        cur -= crumbs[r - size];
        least = min(least, cur);
    }
    return total - least;
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Maximum Average Subarray I", slug: "maximum-average-subarray-i", d: "Easy" }, { t: "Find All Anagrams in a String", slug: "find-all-anagrams-in-a-string", d: "Medium" }, { t: "Permutation in String", slug: "permutation-in-string", d: "Medium" }],
  },

  { n: 27,
    goal: "Grow the window on the right, shrink it on the left, never go back.",
    bug: { name: "Overstretched Inchworm", blurb: "Reaches further and further to the right and forgets to pull in its tail." },
    lesson: [
      { h: "Grow until it breaks", p: "The longest stretch with a sum of at most 6, all numbers positive. How long may the window be? You do not know, so let it **stretch**.\n\nTake in one item on the right. If the sum is now over the budget, drop items on the left until it fits again. Then note the length.", code: `int longest(const vector<int>& a, int budget) {
    long long cur = 0;
    int left = 0, best = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        cur += a[r];                  // grow
        while (cur > budget) {        // broken? shrink
            cur -= a[left];
            left++;
        }
        best = max(best, r - left + 1);
    }
    return best;
}
cout << longest({2, 1, 3, 1, 1, 9}, 6);`, out: "4", key: "Right edge: always one step. Left edge: only when the rule is broken." },
      { h: "A loop in a loop, and still O(n)", p: "A `while` inside a `for` looks like `O(n²)`. It is not. Do not count per round, count per **item**.\n\nEach item enters the window once and leaves it at most once. That is no more than 2n moves in the whole run, however they are spread. So the total is `O(n)`.", key: "Every item enters once and leaves at most once." },
      { h: "Longest or shortest?", p: "The question decides where you write down the answer.\n\n- **Longest** valid window: shrink while it is *broken*, then record. After the loop it is valid.\n- **Shortest** valid window: shrink while it is still *valid*, and record **inside** the loop, before each drop.\n\nHere is the shortest stretch with a sum of at least `t`.", code: `int shortest(const vector<int>& a, int t) {
    int n = a.size(), left = 0, best = n + 1;
    long long cur = 0;
    for (int r = 0; r < n; r++) {
        cur += a[r];
        while (cur >= t) {            // still enough?
            best = min(best, r - left + 1);
            cur -= a[left];
            left++;
        }
    }
    return best <= n ? best : 0;      // 0: there is none
}
cout << shortest({3, 1, 4, 2, 6, 5}, 10);`, out: "2" },
      { h: "Empty windows and size_t", p: "When everything has been dropped, `left` is one **past** `r`. With `int` markers, `r - left` is then -1, and the length `r - left + 1` comes out as 0. Fine.\n\nWith `size_t` markers, `r - left` wraps around to a gigantic number, and a test such as `r - left > 3` says yes to an empty window.", code: `size_t left = 5, r = 4;        // an empty window
cout << (r - left > 3) << " ";
int l = 5, e = 4;
cout << (e - l > 3);`, out: "1 0", key: "Anything you subtract from should be an int." },
      { h: "When it does not work", p: "The left edge never goes back. That is only right if a broken window stays broken when it **grows**, so that the only cure is to shrink.\n\nWith positive numbers that holds for \"sum at most 10\". With negative numbers it does not: the next item might repair the sum, and you have already thrown away the start. Then use prefix sums with a map, as in level 22.", key: "Growing may break it, shrinking must mend it. Otherwise, no window." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You look for the longest stretch within a budget. When does the left edge move?", o: ["When the window is over budget", "At every step of the right edge", "When the right edge is at the end", "When the window is within budget"], why: "As long as the window is fine, let it grow. Only a broken window has to give something up." },
      { t: "num", d: 1, q: "a = {2, 1, 3, 1} and the budget is 5. How long is the longest stretch with a sum of at most 5?", a: 3, why: "1 + 3 + 1 = 5 fits. 2 + 1 + 3 = 6 is too much." },
      { t: "mcq", d: 1, q: "The right edge goes through n items. Inside that loop, a while loop moves the left edge forward. What is the total time?", o: ["O(n)", "O(n²)", "O(n log n)", "O(2ⁿ)"], why: "Neither edge ever goes back, so together they make at most 2n moves." },
      { t: "mcq", d: 1, q: "The window goes from index left to index right, both included. How long is it?", o: ["right - left + 1", "right - left", "right - left - 1", "right + left"], why: "Both ends included means add one. A window from 3 to 3 has one item." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `vector<int> a = {1, 4, 2, 6, 3};
int left = 0, cur = 0, best = 99;
for (int r = 0; r < 5; r++) {
    cur += a[r];
    while (cur >= 12) {
        best = min(best, r - left + 1);
        cur -= a[left++];
    }
}
cout << best;`, a: 3, why: "It finds 1 + 4 + 2 + 6 = 13, drops the 1 and still has 12 with three items. The next drop goes below 12." },
      { t: "bug", d: 2, q: "Should return the length of the longest stretch with a sum of at most b. Which line is wrong?", code: `int longest(const vector<int>& a, int b) {
    int left = 0, cur = 0, best = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        cur += a[r];
        while (cur > b) cur -= a[++left];
        best = max(best, r - left + 1);
    }
    return best;
}`, line: 5, fix: `        while (cur > b) cur -= a[left++];`, check: `assert(longest({1, 5, 1, 1}, 3) == 2);
assert(longest({2, 1, 3, 1}, 5) == 3);
assert(longest({9, 1}, 3) == 1);`, why: "++left moves first and then subtracts the wrong item. left++ hands over the old place, and moves on afterwards." },
      { t: "multi", d: 2, q: "All numbers are positive. Which tasks suit a stretchy window? Pick all.", o: ["Longest stretch with sum at most 50", "Shortest stretch with sum at least 50", "The two items with a sum closest to 50", "The number of items larger than 50"], n: 2, why: "A window answers questions about stretches of neighbours. The two items closest to 50 need not be neighbours, and counting large items needs no window at all." },
      { t: "mcq", d: 2, q: "You look for the shortest stretch with a sum of at least t. Where do you write down its length?", o: ["Inside the shrinking loop", "Right after the shrinking loop", "Before the new item is added", "Once, after the last item"], why: "In the loop the window is still valid. Right after it, the window has just become too small." },
      { t: "mcq", d: 3, q: "Why can the window fail at \"longest stretch with sum at most b\" if there are negative numbers?", o: ["A later item can mend a broken window", "The sum of a window may turn out to be 0", "The right edge would have to move back", "Dropping an item always raises the sum"], why: "The window gives up its start as soon as it is over budget, although a negative number just ahead might have saved it." },
      { t: "mcq", d: 3, q: "All numbers are positive. At right edge r, the longest valid stretch starts at left. How many valid stretches end at r?", o: ["r - left + 1", "r - left", "1", "r + 1"], why: "Shrinking a valid stretch keeps it valid, so every start from left to r works. That turns \"longest\" into \"how many\"." },
    ],
    code: { title: "Cut the Reeds", level: "Medium",
      prompt: "The river is a string `river` with a character for each metre: `'.'` is open water and `'#'` is a clump of reeds.\n\nThe duck can swim only in open water, but it may cut down up to `k` clumps of reeds first, wherever it likes.\n\nReturn the length of the longest stretch it can then swim without a break.\n\nExample: with `\"..#.#...\"` and k = 1 the answer is 5: cut the second clump.\n\nThe river may be 200,000 metres long.",
      sig: "int longestSwim(string river, int k)",
      tests: [{ args: ["..#.#...", 1], out: 5 }, { args: ["..#.#...", 0], out: 3 }, { args: ["###", 2], out: 2 }, { args: ["", 3], out: 0 }, { args: ["....", 0], out: 4 }, { args: ["#", 0], out: 0 }, { args: ["#", 5], out: 1 }, { args: [".#.#.#.#.", 2], out: 5 }, { args: ["#..##...#.#", 3], out: 9 }],
      perf: { make: () => { let s = ""; for (let i = 0; i < 200000; i++) s += (i * 7919) % 3 === 0 ? "#" : "."; return [s, 40000]; }, out: 120002, note: "200,000 metres and 40,000 cuts. Starting over from every metre takes far too long.",
        slow: `int longestSwim(string s, int k) {
    int n = s.size(), best = 0;
    for (int i = 0; i < n; i++) {
        int reeds = 0;
        for (int j = i; j < n; j++) {
            if (s[j] == '#') reeds++;
            if (reeds > k) break;
            best = max(best, j - i + 1);
        }
    }
    return best;
}` },
      hints: ["Put it differently: which is the longest stretch with at most k clumps in it?", "Let the right edge grow and count the clumps inside the window. What do you do when there are k + 1?", "For each r: if river[r] is '#', reeds++. While reeds > k: if river[left] is '#', reeds--; then left++. After that, best = max(best, r - left + 1)."],
      sol: `int longestSwim(string river, int k) {
    int left = 0, reeds = 0, best = 0;
    for (int r = 0; r < (int)river.size(); r++) {
        if (river[r] == '#') reeds++;
        while (reeds > k) {          // too many to cut
            if (river[left] == '#') reeds--;
            left++;
        }
        best = max(best, r - left + 1);
    }
    return best;
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Minimum Size Subarray Sum", slug: "minimum-size-subarray-sum", d: "Medium" }, { t: "Subarray Product Less Than K", slug: "subarray-product-less-than-k", d: "Medium" }],
  },

  { n: 28,
    goal: "Give the window a map, so that it knows exactly what is inside.",
    bug: { name: "Forgetful Firefly", blurb: "Lights up for every new letter and has no idea that the same one is still in the window." },
    lesson: [
      { h: "What is in the window?", p: "Find the longest stretch of a string **without a repeated letter**. A sum will not help here. The window has to know which letters it holds, so give it a set.\n\nBefore a new letter enters, drop letters on the left until its twin is gone.", code: `int longestUnique(const string& s) {
    unordered_set<char> inside;
    int left = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        while (inside.count(s[r])) {   // twin still here
            inside.erase(s[left]);
            left++;
        }
        inside.insert(s[r]);
        best = max(best, r - left + 1);
    }
    return best;
}
cout << longestUnique("abcadb");`, out: "4", key: "Whatever enters is recorded. Whatever leaves is erased." },
      { h: "Jump instead of walking", p: "You can also remember **where** each letter was last seen, in `vector<int> last(128, -1)`, one place for each character code. If `c` was at index 5, the left edge jumps straight to 6.\n\nThere is one trap: the old position may lie **outside** the window already. In `\"abba\"`, the last a was seen at index 0, but the window starts at 2. Never let the left edge go back: `left = max(left, last[c] + 1)`.\n\nThe -1 matters. A letter that was never seen then asks for place 0, which changes nothing." },
      { h: "At most k kinds", p: "Now the window may hold at most `k` **different** items. Keep a map of counts. Its `size()` is the number of kinds, but only if you **erase** a key when its count drops to 0. A key with count 0 still counts as a kind.", code: `int longestKinds(const vector<int>& a, int k) {
    unordered_map<int, int> cnt;
    int left = 0, best = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        cnt[a[r]]++;
        while ((int)cnt.size() > k) {
            int x = a[left];
            if (--cnt[x] == 0) cnt.erase(x);  // kind gone
            left++;
        }
        best = max(best, r - left + 1);
    }
    return best;
}
cout << longestKinds({1, 1, 2, 1, 3, 3}, 2);`, out: "4" },
      { h: "Covering everything", p: "The other way round: the **shortest** window that contains all the letters you need. Keep a map of what is still missing, and one number: how many needs are not met yet.\n\nGrow until that number is 0. Then shrink for as long as it stays 0, recording as you go. It is the \"shortest\" recipe from the last level, with a map instead of a sum." },
      { h: "Exactly k", p: "\"**Exactly** k kinds\" does not suit a window: growing can break it, but so can shrinking.\n\nCount the stretches with **at most** k kinds, and subtract those with at most k - 1. What is left has exactly k. Two easy windows instead of one impossible one.", key: "exactly(k) = atMost(k) - atMost(k - 1)" },
    ],
    questions: [
      { t: "num", d: 1, q: "How long is the longest stretch of \"pondpo\" without a repeated letter?", a: 4, why: "pond has 4 letters. The next p forces the first p out, so the window stays at 4." },
      { t: "mcq", d: 1, q: "The window map holds counts. Why erase a key when its count drops to 0?", o: ["So its size is the number of kinds inside", "Because a map cannot store the number 0", "So that the right edge can move on", "Because lookups fail when a count is 0"], why: "cnt.size() counts keys. A leftover key with count 0 would look like a kind that is still inside." },
      { t: "mcq", d: 1, q: "The window is \"duck\", without repeats. The next letter is \"u\". Where does the window start now?", o: ["At the c", "At the d", "At the k", "At the new u"], why: "Everything up to and including the old u has to go. What is left is c, k and the new u." },
      { t: "mcq", d: 1, q: "What does `last` store in the jumping version?", o: ["The latest index of each letter", "The first index of each letter", "The count of each letter", "The letter at each index"], why: "The left edge has to jump just past the most recent copy, so newer positions replace older ones." },
      { t: "out", d: 2, q: "The window may hold at most 2 kinds of letters. What does this print?", code: `string s = "aabcc"; int left = 0;
unordered_map<char, int> cnt;
for (char c : s) {
    cnt[c]++;
    while (cnt.size() > 2) {
        if (--cnt[s[left]] == 0) cnt.erase(s[left]);
        left++;
    }
}
cout << s.substr(left);`, o: ["bcc", "abcc", "cc", "aabcc"], why: "When c arrives there are three kinds. Both a's have to leave before the kind a is really gone." },
      { t: "bug", d: 2, q: "Longest stretch without a repeated letter. It says 3 for \"abba\", but 2 is right. Which line is wrong?", code: `int longest(const string& s) {
    vector<int> last(128, -1);
    int left = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        left = last[s[r]] + 1;
        last[s[r]] = r;
        best = max(best, r - left + 1);
    }
    return best;
}`, line: 5, fix: `        left = max(left, last[s[r]] + 1);`, check: `assert(longest("abba") == 2);
assert(longest("duck") == 4);
assert(longest("") == 0);`, why: "At the final a, the old a lies left of the window. Without max, the left edge jumps back and lets both b's in again." },
      { t: "order", d: 2, q: "Rebuild: return the first longest stretch without repeats, with a plain string as the window.", lines: ["string longest(const string& s) {", "    string win, best;", "    for (char c : s) {", "        while (win.find(c) < win.size()) win.erase(0, 1);", "        win += c;", "        if (win.size() > best.size()) best = win;", "    }", "    return best; }"], check: `assert(longest("abba") == "ab");
assert(longest("ab") == "ab");
assert(longest("pondpo") == "pond");`, why: "Make room, let the letter in, measure. If c is not there, find returns npos, a number larger than any size, and the while loop is over." },
      { t: "num", d: 2, q: "How long is the longest stretch of \"aabacc\" with at most 2 different letters?", a: 4, why: "\"aaba\" has only a and b. The first c would be a third kind. \"acc\" at the end has just 3." },
      { t: "mcq", d: 3, q: "atMost(k) counts the stretches with at most k kinds. How many stretches have exactly k kinds?", o: ["atMost(k) - atMost(k - 1)", "atMost(k + 1) - atMost(k)", "atMost(k) / k", "atMost(k) - k"], why: "Take away everything with k - 1 kinds or fewer, and only those with exactly k are left." },
      { t: "mcq", d: 3, q: "You want the shortest window that contains all letters of p. The window has just come to contain them all. What next?", o: ["Record it, then shrink it from the left", "Record it, then stop, it is the shortest", "Grow it further until a letter repeats", "Empty it and start again further right"], why: "There may be useless letters on the left. Shrink and record while it still has everything, then grow again." },
    ],
    code: { title: "A Taste of Everything", level: "Medium",
      prompt: "A long table is covered with loaves. `loaves[i]` is the kind of loaf number `i`, given as a number.\n\nThe duck wants to taste **every kind that is on the table**, by eating one stretch of loaves in a row.\n\nReturn the length of the shortest stretch that contains every kind at least once. An empty table gives 0.\n\nExample: `{1, 1, 2, 3, 1, 2}` has three kinds. The stretch 2, 3, 1 contains them all, so the answer is 3.\n\nThere may be 200,000 loaves.",
      sig: "int tasteAll(vector<int>& loaves)",
      tests: [{ args: [[1, 1, 2, 3, 1, 2]], out: 3 }, { args: [[5, 5, 5]], out: 1 }, { args: [[1, 2, 2, 2, 3]], out: 5 }, { args: [[]], out: 0 }, { args: [[7]], out: 1 }, { args: [[1, 2]], out: 2 }, { args: [[4, 1, 1, 4, 2, 1, 4]], out: 3 }, { args: [[1, 2, 1, 1, 3, 1, 1, 2]], out: 4 }, { args: [[3, 1, 2, 3, 3, 1]], out: 3 }],
      perf: { make: () => { const a = [1]; for (let i = 0; i < 200000; i++) a.push(2 + ((i * 7919) % 50)); a.push(1); return [a]; }, out: 51, note: "200,002 loaves. Starting a new count from every loaf takes too long.",
        slow: `int tasteAll(vector<int>& a) {
    int n = a.size(), best = n;
    int kinds = unordered_set<int>(a.begin(), a.end()).size();
    for (int i = 0; i < n; i++) {
        unordered_set<int> got;
        for (int j = i; j < n; j++) {
            got.insert(a[j]);
            if ((int)got.size() < kinds) continue;
            best = min(best, j - i + 1);
            break;
        }
    }
    return best;
}` },
      hints: ["First find out how many different kinds there are. An unordered_set knows.", "Grow the window until it holds all kinds. When it does, how much can you cut off on the left?", "Keep a map of counts. For each r add loaves[r]. While the map has all kinds: best = min(best, r - left + 1), then take loaves[left] out (erase the key at 0) and move left on."],
      sol: `int tasteAll(vector<int>& loaves) {
    unordered_set<int> all(loaves.begin(), loaves.end());
    unordered_map<int, int> cnt;
    int left = 0, best = loaves.size();
    for (int r = 0; r < (int)loaves.size(); r++) {
        cnt[loaves[r]]++;
        while (cnt.size() == all.size()) {  // has it all
            best = min(best, r - left + 1);
            int x = loaves[left];
            if (--cnt[x] == 0) cnt.erase(x);
            left++;
        }
    }
    return best;
}`,
      cx: { t: "O(n)", s: "O(kinds)" } },
    side: [{ t: "Longest Substring Without Repeating Characters", slug: "longest-substring-without-repeating-characters", d: "Medium" }, { t: "Longest Repeating Character Replacement", slug: "longest-repeating-character-replacement", d: "Medium" }, { t: "Fruit Into Baskets", slug: "fruit-into-baskets", d: "Medium" }],
  },

  { n: 29,
    goal: "Sort three kinds of items in one pass with three markers.",
    bug: { name: "Hasty Hopper", blurb: "Swaps in a stranger from the far end and hops on without looking at it." },
    lesson: [
      { h: "Three kinds, one pass", p: "An array holds only 0s, 1s and 2s, and you want it sorted. You could count each kind and write them back: two passes. But that works for bare numbers only. Real items, such as orders with a priority, cannot be made up from a count.\n\nWith three markers you do it in one pass, by swapping. It is called the **Dutch national flag** problem, after its three stripes." },
      { h: "Four zones", p: "At every moment the array has four zones:\n\n- before `lo`: all 0s\n- from `lo` up to `mid`: all 1s\n- from `mid` to `hi`: **not looked at yet**\n- after `hi`: all 2s\n\nAt the start everything is unknown. Each step takes one item out of the unknown zone. When it is empty, that is when `mid` passes `hi`, you are done.", key: "Know what each zone promises, and the code writes itself." },
      { h: "The code", p: "Look at `a[mid]`. A 0 is swapped to the front, a 2 to the back, a 1 is already in the right place.\n\nEvery round either moves `mid` on or moves `hi` back, so the unknown zone shrinks by one each time. That makes it `O(n)`.\n\n`hi` has to be an `int`: if every item is a 2, it ends at -1.", code: `void sortThree(vector<int>& a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid <= hi) {
        if (a[mid] == 0) {
            swap(a[lo], a[mid]);
            lo++;
            mid++;
        } else if (a[mid] == 1) {
            mid++;
        } else {
            swap(a[mid], a[hi]);
            hi--;                  // mid stays!
        }
    }
}
vector<int> a = {2, 0, 1, 2, 0};
sortThree(a);
for (int x : a) cout << x << " ";`, out: "0 0 1 2 2" },
      { h: "Why mid sometimes waits", p: "After a swap with `hi`, the item now at `mid` comes from the unknown zone. Nobody has looked at it. It could be a 0, a 1 or a 2, so `mid` must stay and check it.\n\nAfter a swap with `lo`, the item that comes back is a 1 that `mid` has already passed (or the 0 itself, if both markers were on the same place). So `mid` may move on.", key: "Swapped with hi: stay and look. Swapped with lo: move on." },
      { h: "Where you will meet it again", p: "Replace 0, 1, 2 by \"smaller than x\", \"equal to x\", \"larger than x\". Now the same code splits any array around a value.\n\nThat is the heart of **quick sort**, and the version with three zones is the one that stays quick when there are many equal items. You will need it at the Sorting Locks.\n\nFor two zones the library has `partition(a.begin(), a.end(), test)`: items that pass the test go to the front, in no particular order." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "The three-marker pass over 0s, 1s and 2s is finished. What stands from lo to hi?", o: ["All the 1s", "All the 0s", "All the 2s", "Items nobody has looked at"], why: "Before lo are the 0s and after hi the 2s. What is left in the middle are the 1s." },
      { t: "mcq", d: 1, q: "a[mid] is a 1. What do you do?", o: ["Move mid on, without a swap", "Swap it with a[lo], move lo on", "Swap it with a[hi], move hi back", "Leave the loop, it is sorted"], why: "The 1s belong right where mid is. The zone of 1s simply grows by one." },
      { t: "num", d: 1, q: "mid is at 3 and hi is at 8. How many items have not been looked at yet?", a: 6, why: "The unknown zone goes from mid to hi with both ends included: 8 - 3 + 1 = 6." },
      { t: "mcq", d: 1, q: "When does the loop end?", o: ["When mid has passed hi", "When mid is equal to hi", "When lo is equal to mid", "When hi has reached 0"], why: "With mid equal to hi there is still one item that nobody has looked at." },
      { t: "out", d: 2, q: "This is a single step. What does it print?", code: `vector<int> a = {2, 0, 1, 0};
int mid = 0, hi = 3;
if (a[mid] == 2) {
    swap(a[mid], a[hi]);
    hi--;
}
for (int x : a) cout << x;
cout << " " << mid << " " << hi;`, o: ["0012 0 2", "0012 1 2", "0012 1 3", "0210 0 2"], why: "The 2 goes to the back and hi moves in. mid stays at 0, since the item it has just received is still unchecked." },
      { t: "bug", d: 2, q: "Should sort 0s, 1s and 2s, but it leaves {1, 0} as it is. Which line is wrong?", code: `vector<int> sort3(vector<int> a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid < hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else swap(a[mid], a[hi--]);
    }
    return a;
}`, line: 3, fix: `    while (mid <= hi) {`, check: `assert((sort3({1, 0}) == vector<int>{0, 1}));
assert((sort3({2, 1, 0, 2, 0}) == vector<int>{0, 0, 1, 2, 2}));
assert(sort3({}).empty());`, why: "When mid meets hi, one item is still unknown. Here that is the 0 that never gets looked at." },
      { t: "order", d: 2, q: "Rebuild the two-pass version: count the 0s, 1s and 2s, then write them out.", lines: ["vector<int> sort3(const vector<int>& a) {", "    vector<int> n(3), out;", "    for (int x : a) n[x]++;", "    for (int v = 0; v < 3; v++)", "        out.insert(out.end(), n[v], v);", "    return out;", "}"], check: `assert((sort3({2, 0, 1, 0}) == vector<int>{0, 0, 1, 2}));
assert(sort3({}).empty());
assert((sort3({1}) == vector<int>{1}));`, why: "It is simple and O(n), but it makes new items from the counts. That only works if equal items are really the same." },
      { t: "mcq", d: 2, q: "Quick sort meets millions of equal keys. Why does it help to split into three zones?", o: ["All keys equal to the pivot are done at once", "Keys equal to the pivot can be thrown away", "The pivot is certain to be the middle value", "The two outer zones are already sorted"], why: "The middle zone needs no more work, so only the smaller and the larger keys go on to the next round." },
      { t: "mcq", d: 3, q: "You swapped a[mid] with a[lo]. Why may mid move on at once?", o: ["What came from lo has been checked before", "What came from lo is bound to be a 2", "mid has to move on in every single step", "lo and mid always stand on the same place"], why: "The zone from lo to mid holds only 1s that mid has already seen. If lo equals mid, the item was the 0 itself." },
      { t: "mcq", d: 3, q: "Somebody moves mid on after a swap with hi as well. Which array does this leave unsorted?", o: ["{1, 2, 0}", "{2, 1, 0}", "{2, 0, 1}", "{0, 1, 2}"], why: "At index 1 the 2 is swapped with the 0. mid hops on, and the 0 stays behind the 1: {1, 0, 2}. The others come out right by luck." },
    ],
    code: { title: "Line Up by Size", level: "Medium",
      prompt: "Ducks come in three sizes: `'S'`, `'M'` and `'L'`. They stand in a row, all mixed up.\n\nRearrange the vector `ducks` **in place** so that all S come first, then all M, then all L. You do not need to return anything.\n\nTry to do it in **one pass** with swaps, without counting and without `sort`. (Sorting by the alphabet would not help anyway: L, M, S.)",
      sig: "void lineUp(vector<char>& ducks)", inplace: 0,
      tests: [{ args: [["L", "S", "M", "S"]], out: ["S", "S", "M", "L"] }, { args: [["M", "L", "S"]], out: ["S", "M", "L"] }, { args: [["S"]], out: ["S"] }, { args: [[]], out: [] }, { args: [["L", "L", "S", "S"]], out: ["S", "S", "L", "L"] }, { args: [["M", "M", "M"]], out: ["M", "M", "M"] }, { args: [["S", "M", "L"]], out: ["S", "M", "L"] }, { args: [["L", "M", "S", "L", "M", "S", "L"]], out: ["S", "S", "M", "M", "L", "L", "L"] }, { args: [["M", "S"]], out: ["S", "M"] }, { args: [["L", "L"]], out: ["L", "L"] }],
      hints: ["Three markers: lo for the next S, hi for the next L, and mid walks through the middle.", "Look at ducks[mid]. S: swap with lo. L: swap with hi. M: leave it.", "While mid <= hi: for S swap with lo and move both lo and mid; for M move mid; for L swap with hi and move only hi, because the duck that came back has not been checked."],
      sol: `void lineUp(vector<char>& ducks) {
    int lo = 0, mid = 0, hi = (int)ducks.size() - 1;
    while (mid <= hi) {
        if (ducks[mid] == 'S') {
            swap(ducks[lo], ducks[mid]);
            lo++;
            mid++;
        } else if (ducks[mid] == 'M') {
            mid++;
        } else {
            swap(ducks[mid], ducks[hi]);
            hi--;              // mid stays: unknown duck
        }
    }
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Sort Colors", slug: "sort-colors", d: "Medium" }, { t: "Sort Array By Parity", slug: "sort-array-by-parity", d: "Easy" }, { t: "Partition Array According to Given Pivot", slug: "partition-array-according-to-given-pivot", d: "Medium" }],
  },

  { n: 30,
    goal: "Pick the right moving part: prefix sum, two markers or a window.",
    bug: { name: "The Long Worm", blurb: "Grows by one segment whenever you look at the same stone twice. Keep moving." },
    lesson: [
      { h: "Which tool, when?", p: "- Many range sums, the array stays as it is: **prefix sums**.\n- Many range updates, one look at the end: **difference array**.\n- Stretches with sum exactly k, negatives allowed: **prefix sums and a map**.\n- A pair in a **sorted** array: **close in from both ends**.\n- Three numbers: **sort, fix one, close in**.\n- Filter in place: **reader and writer**.\n- Stretches of fixed length: **sliding window**.\n- Longest or shortest stretch that obeys a rule: **stretchy window**." },
      { h: "The window skeleton", p: "Nearly every window problem fits this frame. Decide three things: what is recorded when an item enters, when the window is broken, and what is undone when an item leaves.\n\nTo **count** valid stretches instead of finding the longest, add `r - left + 1` at each step: that is how many valid stretches end at `r`.", code: `// the longest stretch with at most two 0s
vector<int> a = {1, 0, 1, 0, 0, 1, 1, 1};
int left = 0, zeros = 0, best = 0;
for (int r = 0; r < (int)a.size(); r++) {
    if (a[r] == 0) zeros++;         // 1. it enters
    while (zeros > 2) {             // 2. broken?
        if (a[left] == 0) zeros--;  // 3. it leaves
        left++;
    }
    best = max(best, r - left + 1);
}
cout << best;`, out: "6", key: "Enter, mend, measure." },
      { h: "Warning signs", p: "- **Negative numbers** with a sum rule? No window. Use prefix sums.\n- **\"Exactly k\"**? Count \"at most k\" and subtract \"at most k - 1\".\n- **Not sorted**, and you need the old indexes? No closing in. Use a hash map.\n- **Maximum** of each window? Adding and dropping is not enough. You need a deque.\n- Both ends included? Then the length is `r - left + 1`.", key: "If growing can mend a broken window, a window is the wrong tool." },
      { h: "The C++ traps of this region", p: "- Sums and counts of stretches go into `long long`. Cast **before** you add.\n- Markers are `int`: `(int)a.size() - 1`, so that an empty array gives -1.\n- `cnt[x]` on a map creates x. Ask with `count` or `find`, and `erase` a key at 0.\n- `remove` only moves the keepers. `erase` or `resize` makes the vector shorter.\n- `a[left++]` uses the old place, `a[++left]` the next one." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "An array never changes, and you get thousands of questions about sums of ranges. Which tool?", o: ["Prefix sums", "A stretchy window", "Two markers closing in", "A set of all items"], why: "Pay O(n) once, then each question is one subtraction." },
      { t: "mcq", d: 1, q: "The array is sorted and you look for two items with a given sum, using no extra memory. Which tool?", o: ["Two markers closing in", "Prefix sums", "A hash map", "A window of fixed size"], why: "In sorted order each step rules out one item. A hash map would work too, but it needs O(n) memory." },
      { t: "num", d: 1, q: "pre = {0, 3, 8, 8, 12} was built from a. What is a[1] + a[2] + a[3]?", a: 9, why: "pre[4] - pre[1] = 12 - 3 = 9." },
      { t: "mcq", d: 1, q: "A window goes from index 4 to index 9, both included. How many items are in it?", o: ["6", "5", "7", "13"], why: "9 - 4 + 1 = 6. Both ends included means add one." },
      { t: "out", d: 1, q: "What does this print?", code: `int total = 0;
for (int x : {5, 1, 4}) {
    total += x;
    cout << total << " ";
}`, o: ["5 6 10", "0 5 6", "5 1 4", "10 5 4"], why: "A running total: each entry includes its own item. This version has no leading 0." },
      { t: "bug", d: 2, q: "Shortest stretch with sum at least t. All numbers are positive, and so is t. `INT_MAX` is the largest `int`. Which line is wrong?", code: `int shortest(const vector<int>& a, int t) {
    int left = 0, cur = 0, best = INT_MAX;
    for (int r = 0; r < (int)a.size(); r++) {
        cur += a[r];
        if (cur - a[left] >= t) cur -= a[left++];
        if (cur >= t) best = min(best, r - left + 1);
    }
    return best;
}`, line: 5, fix: `        while (cur - a[left] >= t) cur -= a[left++];`, check: `assert(shortest({1, 1, 1, 9}, 9) == 1);
assert(shortest({1, 5, 2, 3, 8, 4}, 12) == 2);
assert(shortest({5}, 5) == 1);`, why: "One big item can allow several drops in a row. With if, the window sheds only one item per step." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {1, 2, 2, 5, 5, 5};
int w = 1;
for (int x : a)
    if (x != a[w - 1]) a[w++] = x;
cout << w << ":";
for (int i = 0; i < w; i++) cout << " " << a[i];`, o: ["3: 1 2 5", "3: 1 2 2", "2: 1 2", "6: 1 2 5"], why: "The writer moves only for a value that differs from the last one kept, and there are three different values." },
      { t: "order", d: 2, q: "Rebuild: the most water between two walls, closing in from both ends.", lines: ["int mostWater(const vector<int>& h) {", "    int lo = 0, hi = (int)h.size() - 1, best = 0;", "    while (lo < hi) {", "        best = max(best, (hi - lo) * min(h[lo], h[hi]));", "        if (h[lo] < h[hi]) lo++;", "        else hi--;", "    }", "    return best; }"], check: `assert(mostWater({4, 2, 8, 5, 7, 3}) == 16);
assert(mostWater({2, 3}) == 2);
assert(mostWater({4}) == 0);`, why: "Measure first, then give up the shorter wall." },
      { t: "mcq", d: 2, q: "The numbers may be negative. You count the stretches that add up to exactly k. Which tool?", o: ["Running totals in a hash map", "A stretchy window", "Sorting, then closing in", "A window of size k"], why: "With negatives a longer stretch may have a smaller sum, so a window is lost. Sorting destroys the stretches." },
      { t: "num", d: 2, run: true, q: "A difference array with two range updates. What does this print?", code: `vector<int> diff(8);
diff[1] += 3; diff[5] -= 3;    // +3 on places 1 to 4
diff[3] += 2; diff[7] -= 2;    // +2 on places 3 to 6
int run = 0;
for (int i = 0; i <= 5; i++) run += diff[i];
cout << run;`, a: 2, why: "The running sum up to 5 is the value at place 5. The first update ended at 4, so only the +2 is left." },
      { t: "multi", d: 2, q: "Which of these need sorted data to be correct? Pick all.", o: ["Closing in on a pair sum", "Closing in on three numbers", "Prefix sums", "The largest pool between two walls", "A window of fixed size"], n: 2, why: "Closing in on a sum relies on \"left is smaller, right is larger\". The pool argument needs only the shorter wall." },
      { t: "bug", d: 3, q: "All numbers are positive. Should count the stretches with a sum of at most b. Which line is wrong?", code: `long long countUpTo(const vector<int>& a, int b) {
    long long total = 0;
    int left = 0, cur = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        cur += a[r];
        while (cur > b) cur -= a[left++];
        total++;
    }
    return total;
}`, line: 7, fix: `        total += r - left + 1;`, check: `assert(countUpTo({1, 2, 3}, 3) == 4);
assert(countUpTo({5}, 3) == 0);
assert(countUpTo({1, 1}, 9) == 3);`, why: "Every start from left to r gives a valid stretch that ends at r, not only the longest one." },
      { t: "out", d: 3, q: "What does this print?", code: `vector<int> a = {4, 2, -2, 1, -1, 5};
unordered_map<int, int> first = {{0, -1}};
int cur = 0, best = 0;
for (int i = 0; i < 6; i++) {
    cur += a[i];
    auto [it, fresh] = first.insert({cur, i});
    if (!fresh) best = max(best, i - it->second);
}
cout << best;`, o: ["4", "2", "3", "5"], why: "The total is 4 at index 0 and again at 2 and 4. So the items 1 to 4 add up to 0: length 4." },
      { t: "num", d: 3, q: "In some array, 44 stretches have at most 6 kinds, 40 have at most 5 kinds, and 31 have at most 4 kinds. How many have exactly 5 kinds?", a: 9, why: "At most 5 minus at most 4: 40 - 31 = 9. The 44 is there to tempt you." },
      { t: "mcq", d: 3, q: "You look for the longest stretch with sum k, and a running total turns up a second time. Which index do you keep for it?", o: ["The first one", "The latest one", "The one with the larger item", "No index, a count is enough"], why: "The further back the start, the longer the stretch. The latest index would give the shortest instead." },
      { t: "mcq", d: 3, q: "You need the three numbers whose sum is closest to a target, out of 3,000. Which plan is both correct and quick enough?", o: ["Sort, fix one, close in on two: O(n²)", "Try all triplets in three loops: O(n³)", "Build prefix sums once: O(n)", "Slide a window of three items: O(n)"], why: "9 million steps are fine, 4.5 billion triplets are not. The two O(n) plans only see neighbours." },
    ],
    code: { title: "The Worm's Stripes", level: "Hard",
      prompt: "The Long Worm has a colour on each segment, given as numbers in the array `stripes`.\n\nCount the stretches of neighbouring segments that show **exactly** `k` different colours. `k` is at least 1.\n\nExample: `{4, 4, 7, 4, 9}` with k = 2 has 6: five stretches within `4, 4, 7, 4` that hold the 7 and a 4, and `4, 9`.\n\nThe worm is up to 150,000 segments long, so the answer can be in the billions.",
      sig: "long long stripedStretches(vector<int>& stripes, int k)",
      tests: [{ args: [[4, 4, 7, 4, 9], 2], out: 6 }, { args: [[6, 1, 1, 9, 6], 3], out: 4 }, { args: [[5, 5, 5], 1], out: 6 }, { args: [[], 1], out: 0 }, { args: [[1, 2, 3], 4], out: 0 }, { args: [[7], 1], out: 1 }, { args: [[1, 2, 3], 1], out: 3 }, { args: [[1, 1, 2, 2], 2], out: 4 }, { args: [[4, 4, 1, 4, 2, 2, 1], 3], out: 10 }, { args: [[1, 2, 3, 4, 5], 5], out: 1 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 150000; i++) a.push((i * 7919) % 30); return [a, 30]; }, out: 11245725406, note: "150,000 segments make 11 billion stretches. Count them in bulk.",
        slow: `long long stripedStretches(vector<int>& a, int k) {
    int n = a.size();
    long long total = 0;
    for (int i = 0; i < n; i++) {
        unordered_set<int> kinds;
        for (int j = i; j < n; j++) {
            kinds.insert(a[j]);
            if ((int)kinds.size() > k) break;
            if ((int)kinds.size() == k) total++;
        }
    }
    return total;
}` },
      hints: ["A window for \"exactly k\" does not know when to shrink. A window for \"at most k\" does.", "exactly(k) = atMost(k) - atMost(k - 1). Write one helper and call it twice.", "atMost(m): stretchy window with a map of counts. While there are more than m kinds, take out the leftmost (erase the key at 0). Then add r - left + 1 to the total."],
      sol: `long long atMost(const vector<int>& a, int m) {
    unordered_map<int, int> cnt;
    long long total = 0;
    int left = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        cnt[a[r]]++;
        while ((int)cnt.size() > m) {
            int x = a[left];
            if (--cnt[x] == 0) cnt.erase(x);
            left++;
        }
        total += r - left + 1;   // stretches that end at r
    }
    return total;
}
long long stripedStretches(vector<int>& stripes, int k) {
    return atMost(stripes, k) - atMost(stripes, k - 1);
}`,
      cx: { t: "O(n)", s: "O(k)" } },
    side: [{ t: "Product of Array Except Self", slug: "product-of-array-except-self", d: "Medium" }, { t: "Minimum Operations to Reduce X to Zero", slug: "minimum-operations-to-reduce-x-to-zero", d: "Medium" }, { t: "Minimum Window Substring", slug: "minimum-window-substring", d: "Hard" }],
  },
]);
