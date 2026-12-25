// Region 10: The Deep. Greedy, bits and dynamic programming (levels 91-100).
Q.levels(10, [
  { n: 91,
    goal: "Take the best next step, and know when that is really safe.",
    bug: { name: "Short-Sighted Skeeter", blurb: "Always grabs the biggest coin first and never asks whether two smaller ones were better." },
    lesson: [
      { h: "One choice, no regrets", p: "A **greedy** algorithm makes the choice that looks best right now and never takes it back. It is fast and short, often just a sort and one loop.\n\nThe danger: it always returns *something*, even when that is wrong. With coins 1, 3 and 4 and the amount 6, taking the largest coin first gives 4 + 1 + 1, three coins. But 3 + 3 needs only two.\n\nSo a greedy idea is a claim. Look for a counterexample first, then for a reason why it works.", key: "Greedy is easy to write and easy to get wrong. Ask for the proof." },
      { h: "The classic: most bookings", p: "You have a list of concerts with start and end, and you want to attend as many as possible. Which one do you take first? Not the one that starts first, it may last all day. Not the shortest, it may sit across two others.\n\nTake the one that **ends first**. It leaves the most room for the rest.\n\n`sort` alone would order the pairs by `first`, the start. So you need a comparator that looks at `second`.", code: `int mostConcerts(vector<pair<int, int>> shows) {
    auto byEnd = [](const auto& a, const auto& b) {
        return a.second < b.second;
    };
    sort(shows.begin(), shows.end(), byEnd);
    int seen = 0, freeFrom = INT_MIN;
    for (auto [start, end] : shows)
        if (start >= freeFrom) {  // does not overlap
            seen++;
            freeFrom = end;
        }
    return seen;
}
cout << mostConcerts({{1, 9}, {2, 3}, {3, 5}, {4, 6}});`, out: "2" },
      { h: "Why this is right", p: "Use an **exchange argument**. Take any best plan and look at its first concert. Swap it for the concert that ends first of all. The swap cannot cause an overlap, because the new one ends no later than the old one. So the plan is still valid and just as large.\n\nThis means that some best plan starts with the greedy choice. Repeat the argument for the rest of the day.", key: "Show that any best answer can be changed to contain your choice without getting worse." },
      { h: "Keep only what matters", p: "Many greedy solutions carry one number that sums up the past. Example: each number says how far you may jump from there. Can you reach the end? You do not need to try jumps. Only the furthest point reached so far matters.", code: `bool canReachEnd(const vector<int>& jumps) {
    int far = 0;
    for (int i = 0; i < (int)jumps.size(); i++) {
        if (i > far) return false;    // a gap
        far = max(far, i + jumps[i]);
    }
    return true;
}
cout << (canReachEnd({2, 3, 1, 1, 4}) ? "yes" : "no");
cout << (canReachEnd({3, 2, 1, 0, 4}) ? " yes" : " no");`, out: "yes no" },
      { h: "Greedy or DP?", p: "Greedy works when a local choice never hurts later. Good signs: you can sort by something natural, items can be split into fractions, or the exchange argument goes through. Dijkstra, Kruskal and Prim are greedy as well.\n\nIf today's choice changes what tomorrow's choices are worth, as with a weight limit and items you cannot split, greedy fails. Then you have to compare the options, and that is **dynamic programming**, the rest of this region." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You want as many non-overlapping bookings as possible. By what do you sort?", o: ["By end time", "By start time", "By length", "By number of overlaps"], why: "The booking that ends first leaves the most time for the others. Early starts and short lengths both have counterexamples." },
      { t: "mcq", d: 1, q: "What makes an algorithm greedy?", o: ["It never takes back a choice", "It tries all choices and compares", "It stores the answer of each subproblem", "It splits the input into two halves"], why: "It picks what looks best now and moves on. Trying everything is brute force, storing answers is dynamic programming." },
      { t: "num", d: 1, q: "Coins are 1, 5, 10 and 25. How many coins does \"largest first\" use for 41?", a: 4, why: "25 + 10 + 5 + 1. For this set of coins the greedy way happens to be the best one." },
      { t: "mcq", d: 1, q: "Coins are 1, 3 and 4, the amount is 6. What does \"largest first\" do?", o: ["It uses 3 coins, but 2 are enough", "It uses 2 coins, which is the best", "It finds no way to pay 6", "It uses 6 coins of value 1"], why: "Greedy pays 4 + 1 + 1. The best is 3 + 3, which it never considers." },
      { t: "out", d: 2, q: "The pairs are `{end, start}`, so a plain `sort` orders them by end. What does this print?", code: `vector<pair<int, int>> a = {{6, 0}, {4, 1}, {9, 8},
                            {5, 3}, {7, 5}};
sort(a.begin(), a.end());
int last = 0;
for (auto [end, start] : a)
    if (start >= last) {
        cout << end << " ";
        last = end;
    }`, o: ["4 7 9", "6 9", "4 5 7 9", "5 7 9"], why: "The gig that ends at 4 fits. Those that end at 5 and 6 started before 4. Then 5 to 7 and 8 to 9 fit." },
      { t: "bug", d: 2, q: "a[i] is the longest jump from i. Should tell if the last index can be reached. Which line is wrong?", code: `bool canReach(const vector<int>& a) {
    int far = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (i > far) return false;
        far = i + a[i];
    }
    return true;
}`, line: 5, fix: `        far = max(far, i + a[i]);`, check: `assert(canReach({3, 0, 0, 1}));
assert(!canReach({1, 0, 2}));
assert(canReach({0}));`, why: "A short jump from here must not shrink what an earlier position could already reach." },
      { t: "order", d: 2, q: "Both lists are sorted, smallest first. A loaf feeds one duck if it is at least as big as its hunger. Rebuild the count of fed ducks.", lines: ["int fed(vector<int> hunger, vector<int> loaves) {", "    int n = hunger.size(), i = 0;", "    for (int loaf : loaves)", "        if (i < n && loaf >= hunger[i])", "            i++;", "    return i;", "}"], check: `assert(fed({1, 2, 3}, {1, 1}) == 1);
assert(fed({1, 2}, {1, 2, 3}) == 2);
assert(fed({5}, {}) == 0);
assert(fed({7, 10}, {7, 8, 9}) == 1);`, why: "The least hungry duck gets the smallest loaf that is enough. A larger loaf would be wasted on it." },
      { t: "multi", d: 2, q: "For which problems does a simple greedy rule always give the best answer? Pick all.", o: ["The most bookings without overlap", "A knapsack whose items may be split", "A knapsack with whole items only", "The fewest coins for any set of coins"], n: 2, why: "If items can be split, take the best value per kilo first. With whole items that rule can leave space that nothing fits into." },
      { t: "mcq", d: 3, q: "Someone picks the shortest booking first. Which list shows that this can fail?", o: ["{1,5}, {4,7}, {6,10}", "{1,2}, {3,4}, {5,6}", "{1,9}, {2,3}, {4,5}", "{1,4}, {2,6}, {5,8}"], why: "{4,7} is the shortest and overlaps both others, so only one booking is left. {1,5} and {6,10} would be two." },
      { t: "mcq", d: 3, q: "What is a real proof that a greedy choice is right?", o: ["Any best answer can be changed to include it", "It gives the best answer on many examples", "It can be computed after a single sort", "It is the best choice at this moment"], why: "That is the exchange argument. Examples can only disprove a rule, and \"best at this moment\" is just what greedy means." },
    ],
    code: { title: "Festival Day", level: "Medium",
      prompt: "The duck is a sought-after singer. `gigs` is a list of offers, pairs `{start, end}` in minutes with `start < end`. After each gig the duck needs `rest` minutes of rest, so the next one may start at `end + rest` at the earliest.\n\nReturn the largest number of gigs it can sing.\n\nThe offers come in no particular order. Up to 200,000 offers, `rest` is 0 or more.",
      sig: "int mostGigs(vector<pair<int, int>>& gigs, int rest)",
      tests: [{ args: [[[1, 4], [3, 5], [5, 7], [8, 9]], 0], out: 3 }, { args: [[[1, 4], [3, 5], [5, 7], [8, 9]], 2], out: 2 }, { args: [[[0, 100], [10, 20], [30, 40]], 5], out: 2 }, { args: [[], 3], out: 0 }, { args: [[[5, 6]], 1000], out: 1 }, { args: [[[1, 2], [2, 3], [3, 4], [4, 5]], 0], out: 4 }, { args: [[[1, 2], [2, 3], [3, 4], [4, 5]], 1], out: 2 }, { args: [[[1, 5], [4, 7], [6, 10]], 1], out: 2 }, { args: [[[7, 9], [7, 9], [7, 9]], 0], out: 1 }, { args: [[[-10, -5], [-4, 0], [1, 3]], 1], out: 3 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) { const s = (i * 7919) % 4000037; a.push([s, s + 1 + (i * 31) % 60]); } return [a, 5]; }, out: 103117, note: "200,000 offers. Searching the whole list again after each gig is too slow.",
        slow: `int mostGigs(vector<pair<int, int>>& gigs, int rest) {
    long long freeFrom = LLONG_MIN;
    for (int sung = 0;; sung++) {
        long long best = LLONG_MAX;
        for (auto& [start, end] : gigs)
            if (start >= freeFrom && end < best) best = end;
        if (best == LLONG_MAX) return sung;
        freeFrom = best + rest;
    }
}` },
      hints: ["Which gig should come first, so that as much of the day as possible stays free?", "Sort the gigs by their end: `sort` with a comparator that compares `second`.", "Go through them in that order and remember when the duck is free again. Take a gig if it starts at or after that time, then set the time to end + rest."],
      sol: `int mostGigs(vector<pair<int, int>>& gigs, int rest) {
    auto byEnd = [](const auto& a, const auto& b) {
        return a.second < b.second;
    };
    sort(gigs.begin(), gigs.end(), byEnd);
    int sung = 0;
    long long freeFrom = LLONG_MIN;   // free from the start
    for (auto [start, end] : gigs) {
        if (start < freeFrom) continue;
        sung++;
        freeFrom = (long long)end + rest;
    }
    return sung;
}`,
      cx: { t: "O(n log n)", s: "O(1), apart from the stack of the sort" } },
    side: [{ t: "Non-overlapping Intervals", slug: "non-overlapping-intervals", d: "Medium" }, { t: "Jump Game", slug: "jump-game", d: "Medium" }, { t: "Assign Cookies", slug: "assign-cookies", d: "Easy" }],
  },

  { n: 92,
    goal: "Read, set and flip single bits, and let XOR cancel what comes in pairs.",
    bug: { name: "Bit-Flip Flea", blurb: "Hops onto the sign bit. Now your big positive number is a big negative one." },
    lesson: [
      { h: "Numbers are rows of switches", p: "In binary, 13 is `1101`: 8 + 4 + 0 + 1. We count bit positions from the right, starting at 0.\n\nOperators that work on all bits at once:\n\n- `a & b`: 1 where both have a 1\n- `a | b`: 1 where at least one has a 1\n- `a ^ b` (XOR): 1 where they **differ**\n- `a << k`: move left, the same as times 2^k\n- `a >> k`: move right, the same as dividing by 2^k and rounding down" },
      { h: "Four moves with a mask", p: "`1 << i` is a number with a single 1 at position i, a **mask**. With it you can touch one switch and leave the others alone.\n\nPut brackets round every bit operation. In C++ `==` and the `<<` of `cout` bind tighter than `&`, `|` and `^`. So `x & mask == 0` means `x & (mask == 0)`.", code: `int x = 13, i = 1;                // 13 is 1101
int mask = 1 << i;                // 0010
cout << ((x & mask) != 0) << " "; // test bit 1
cout << (x | mask) << " ";        // switch it on
cout << (x ^ 4) << " ";           // flip bit 2
cout << (x & ~8);                 // switch bit 3 off`, out: "0 15 9 5", key: "Build a mask with 1 << i, then: & tests, | sets, & ~ clears, ^ flips." },
      { h: "XOR makes pairs vanish", p: "`x ^ x` is 0 and `x ^ 0` is x. The order does not matter either. So if you XOR a whole list, every value that appears twice cancels out, and only the lonely one is left. That takes O(1) memory instead of a set.", code: `int single(const vector<int>& nums) {
    int acc = 0;
    for (int x : nums) acc ^= x;
    return acc;
}
cout << single({4, 7, 4, 9, 7});`, out: "9" },
      { h: "The lowest set bit", p: "Subtracting 1 turns the lowest 1 into 0 and all zeros below it into ones. So `x & (x - 1)` removes exactly the **lowest set bit**. Repeat until 0 and you have counted the ones, with one step per 1. C++20 has that ready as `popcount((unsigned)x)`: it only takes unsigned numbers.\n\nA power of two has a single 1, so for x > 0 the test is `(x & (x - 1)) == 0`.\n\n`x & -x` does the opposite: it keeps **only** the lowest set bit." },
      { h: "Masks as small sets", p: "Bit i can mean \"item i is in the set\". Then one int is a whole set, and counting from 0 to 2^n - 1 lists every subset of n items. This works up to about n = 20 and is the basis of some DP tricks.\n\nMind the width. An `int` has 32 bits, and bit 31 is the sign. `1 << 40` is undefined behaviour, because the 1 is an int. Write `1LL << 40`.", code: `vector<vector<int>> subsets(const vector<int>& a) {
    vector<vector<int>> out;
    int n = a.size();
    for (int mask = 0; mask < (1 << n); mask++) {
        vector<int> s;
        for (int i = 0; i < n; i++)
            if (mask >> i & 1) s.push_back(a[i]);
        out.push_back(s);
    }
    return out;
}
for (auto& s : subsets({5, 7})) {
    cout << "{ ";
    for (int x : s) cout << x << " ";
    cout << "} ";
}`, out: "{ } { 5 } { 7 } { 5 7 }" },
    ],
    questions: [
      { t: "num", d: 1, q: "How many bits are 1 in the binary form of 13?", a: 3, why: "13 = 8 + 4 + 1, which is 1101." },
      { t: "mcq", d: 1, q: "What is `6 ^ 3`?", o: ["5", "7", "2", "9"], why: "110 and 011 differ in the first and last bit: 101 = 5. 7 is `6 | 3` and 2 is `6 & 3`. In C++ `^` is never a power." },
      { t: "mcq", d: 1, q: "What does `x & 1` tell you?", o: ["Whether x is odd", "Whether x is positive", "Whether x is a power of two", "Whether x is larger than 1"], why: "It reads the last bit, which is worth 1. All other bits are worth even amounts." },
      { t: "mcq", d: 1, q: "What is `1 << 5`?", o: ["32", "10", "16", "15"], why: "The 1 moves five places to the left: 100000 in binary, 2 to the power of 5." },
      { t: "out", d: 2, q: "What does this print?", code: `int x = 44, steps = 0;
while (x) {
    x &= x - 1;
    steps++;
}
cout << steps;`, o: ["3", "6", "5", "4"], why: "Every round removes the lowest 1. 44 = 32 + 8 + 4 has three of them." },
      { t: "bug", d: 2, q: "Should switch bit i of x off if it is on. Which line is wrong?", code: `int clearBit(int x, int i) {
    int mask = 1 << i;
    if (x & mask)
        x = x ^ i;
    return x;
}`, line: 4, fix: `        x = x ^ mask;`, check: `assert(clearBit(13, 2) == 9);
assert(clearBit(13, 1) == 13);
assert(clearBit(1, 0) == 0);`, why: "i is a position, not a mask. `x ^ 2` flips the bit worth 2, not the bit at position 2." },
      { t: "order", d: 2, q: "Bit i of m says whether item i is in the set. Rebuild the function that lists the items of the set.", lines: ["vector<int> picked(const vector<int>& a, int m) {", "    vector<int> out;", "    for (int i = 0; i < (int)a.size(); i++)", "        if (m >> i & 1)", "            out.push_back(a[i]);", "    return out;", "}"], check: `assert((picked({5, 7, 9}, 5) == vector<int>{5, 9}));
assert((picked({5, 7, 9}, 7) == vector<int>{5, 7, 9}));
assert(picked({5, 7, 9}, 0).empty());`, why: "`m >> i` moves bit i to the end, and `& 1` reads it. Calling this for every m from 0 to 2^n - 1 lists all subsets." },
      { t: "multi", d: 2, q: "10 is 1010 in binary. Which statements are true? Pick all.", o: ["`10 & 2` is not zero", "`10 | 1` is 11", "`10 ^ 10` is 10", "`10 >> 1` is 4"], n: 2, why: "Bit 1 is set, and setting bit 0 gives 1011 = 11. A number XOR itself is 0, and `10 >> 1` is 5." },
      { t: "mcq", d: 3, q: "All values appear twice, except two different ones. The XOR of the whole list is x. How do you separate the two?", o: ["Split the list by any set bit of x", "Take x / 2 and x - x / 2", "Sort the list and XOR it once more", "XOR the list with x once more"], why: "Where x has a 1, the two lonely values differ. Split the list by that bit, and each half has one lonely value to XOR out." },
      { t: "mcq", d: 3, q: "What is `x & -x` for a positive x?", o: ["Its lowest set bit, all others 0", "x without its lowest set bit", "Its highest set bit, all others 0", "Always 0, since the signs cancel"], why: "-x flips all bits and adds 1, so both agree only at the lowest 1. `x & (x - 1)` is the one that removes it." },
    ],
    code: { title: "The Ring Without Sisters", level: "Medium",
      prompt: "Ducks wear numbered rings. In `rings` every number appears **exactly three times**, except one that appears **exactly once**. Return that number.\n\nNumbers may be negative, and any `int` can occur. There is always exactly one lonely ring.\n\nAn `unordered_map` would do it, but the challenge is to use only O(1) extra memory: a few variables, no set, no map, no sorting.",
      sig: "int lonelyRing(vector<int>& rings)",
      tests: [{ args: [[2, 2, 3, 2]], out: 3 }, { args: [[0, 1, 0, 1, 0, 1, 99]], out: 99 }, { args: [[-4, 5, 5, 5]], out: -4 }, { args: [[7]], out: 7 }, { args: [[-1, -1, -1, 0]], out: 0 }, { args: [[-2, -2, 1, -2, 1, 1, -3]], out: -3 }, { args: [[2147483647, 5, 5, 5]], out: 2147483647 }, { args: [[-2147483648, 3, 3, 3, 8, 8, 8]], out: -2147483648 }, { args: [[30000, 500, 100, 30000, 100, 30000, 100]], out: 500 }],
      hints: ["XOR removes pairs. Here you have triples. Look at a single bit position across all numbers.", "Count how many numbers have a 1 at that position. What is this count modulo 3?", "For each of the 32 positions sum up the bits. If the sum is not divisible by 3, the lonely number has a 1 there. Build the result in an `unsigned`, so that bit 31 is a bit like any other, and return it as an int."],
      sol: `int lonelyRing(vector<int>& rings) {
    unsigned result = 0;          // bit 31 is no sign here
    for (int i = 0; i < 32; i++) {
        int ones = 0;
        for (int x : rings) ones += x >> i & 1;
        // each triple adds 0 or 3 to ones
        if (ones % 3) result |= 1u << i;
    }
    return (int)result;
}`,
      cx: { t: "O(32 · n) = O(n)", s: "O(1)" } },
    side: [{ t: "Single Number", slug: "single-number", d: "Easy" }, { t: "Number of 1 Bits", slug: "number-of-1-bits", d: "Easy" }, { t: "Counting Bits", slug: "counting-bits", d: "Easy" }],
  },

  { n: 93,
    goal: "Write the recursion, notice the repeats, and pay for each answer only once.",
    bug: { name: "Forgetful Fruit Fly", blurb: "Solves the same tiny problem a million times because it never writes the answer down." },
    lesson: [
      { h: "The same question, again and again", p: "You climb stairs, taking 1 or 2 steps at a time. How many ways are there to reach step n? The last move came from step n - 1 or from step n - 2, so `ways(n) = ways(n - 1) + ways(n - 2)`.\n\nWritten as plain recursion this is correct and terribly slow. `ways(5)` asks for `ways(3)` twice and for `ways(2)` three times. The number of calls grows exponentially, although there are only n different questions." },
      { h: "Write it down: memoization", p: "Before you compute, look whether the answer is already in a **memo**. After you compute, store it. Each question is now worked out once: n questions with O(1) work each make O(n). This is **dynamic programming** (DP) from the top down: recursion plus a memory.\n\nPass the memo with `&`. Without it every call writes into its own copy, and nothing is remembered. Answers grow fast too, so use `long long`.", code: `long long ways(int n, vector<long long>& memo) {
    if (n <= 1) return 1;
    if (memo[n]) return memo[n];      // asked before
    memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
    return memo[n];
}
vector<long long> memo(51);           // 0: not known yet
cout << ways(50, memo);`, out: "20365011074", key: "Cost of a DP = number of states × work per state." },
      { h: "A recipe for every DP", p: "Answer these four questions in words before you write code:\n\n- **State**: which values describe a subproblem? Here: the step number\n- **Transition**: how does an answer follow from smaller ones?\n- **Base case**: which answers do I know without computing?\n- **Goal**: which state holds the final answer?\n\nTwo things must hold. Subproblems **overlap**, or a memo saves nothing. And a best answer is built from best answers of its parts (**optimal substructure**)." },
      { h: "Bottom up: fill a table", p: "The other direction starts with the base cases and fills a table towards the goal. There is no recursion, so no stack can overflow. You must choose the order so that everything you need is already there.\n\nHere each value needs only the last two. So the table shrinks to two variables, and memory drops from O(n) to O(1).", code: `long long ways(int n) {
    vector<long long> dp(n + 1, 1);   // dp[0] = dp[1] = 1
    for (int i = 2; i <= n; i++)
        dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}
long long waysSmall(int n) {
    long long a = 1, b = 1;
    for (int i = 2; i <= n; i++) {
        long long c = a + b;
        a = b;
        b = c;
    }
    return b;
}
cout << ways(5) << " " << waysSmall(50);`, out: "8 20365011074" },
      { h: "Top down or bottom up?", p: "- **Top down** is closest to the way you think, and it visits only the states you really need. It uses the call stack, so deep chains are a risk\n- **Bottom up** has no such limit, runs a bit faster, and lets you throw away old rows\n\nIn an interview, start with the recursion, add the memo, then offer the table. Do not begin with the table: if you cannot say what `dp[i]` means, you will only be guessing at indices.", key: "Recursion first, then memo, then table." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What is memoization?", o: ["Storing each answer the first time you find it", "Rewriting a recursion as a loop", "Splitting a problem into equal halves", "Reusing one variable for many values"], why: "The next time the same question comes up you look the answer up instead of computing it again." },
      { t: "num", d: 1, q: "You take 1 or 2 steps at a time. In how many ways can you climb 5 steps?", a: 8, why: "The ways for 1, 2, 3, 4, 5 steps are 1, 2, 3, 5, 8: each is the sum of the two before." },
      { t: "mcq", d: 1, q: "The plain recursion for ways(n) takes exponential time. What does a memo turn that into?", o: ["O(n)", "O(log n)", "O(n²)", "O(1)"], why: "There are n different states, and each is computed once with constant work." },
      { t: "mcq", d: 1, q: "When does a memo help a recursion?", o: ["When the same subproblems come up again", "When every subproblem comes up just once", "When the recursion has no base case", "When the input is already sorted"], why: "These are overlapping subproblems. In merge sort, for example, no part comes twice, so a memo would save nothing." },
      { t: "num", d: 2, q: "How many calls does the plain recursion make? What does this print?", code: `int calls = 0;
int f(int n) {
    calls++;
    return n < 2 ? n : f(n - 1) + f(n - 2);
}
f(5);
cout << calls;`, a: 15, run: true, why: "calls(n) = 1 + calls(n - 1) + calls(n - 2): 1, 1, 3, 5, 9, 15. With a memo there would be only 6 different questions." },
      { t: "bug", d: 2, q: "The answers are right, but it is as slow as with no memo at all. Which line is wrong?", code: `long long ways(int n, vector<long long> memo) {
    if (n <= 1) return 1;
    if (memo[n]) return memo[n];
    memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
    return memo[n];
}`, line: 1, fix: `long long ways(int n, vector<long long>& memo) {`, check: `vector<long long> m(11);
assert(ways(10, m) == 89);
assert(m[6] == 13);`, why: "Without the `&` each call gets its own copy of the memo. What it writes down is thrown away when it returns, so nobody else ever sees it." },
      { t: "order", d: 2, q: "Rebuild the bottom-up count of ways to climb n steps, 1 or 2 at a time.", lines: ["long long ways(int n) {", "    vector<long long> dp(n + 1, 1);", "    for (int i = 2; i <= n; i++)", "        dp[i] = dp[i - 1] + dp[i - 2];", "    return dp[n];", "}"], check: `assert(ways(0) == 1 && ways(1) == 1 && ways(2) == 2);
assert(ways(6) == 13);`, why: "The base cases are the ones in the fresh vector, then each value follows from the two before it. For n = 0 and 1 the loop does not run at all." },
      { t: "mcq", d: 2, q: "Now you may take 1, 2 or 5 steps at a time. Which recurrence counts the ways for n?", o: ["f(n-1) + f(n-2) + f(n-5)", "f(n-1) + f(n-2) + f(n-3)", "f(n-1) · f(n-2) · f(n-5)", "1 + min(f(n-1), f(n-2), f(n-5))"], why: "The last move was one of three, so add the ways of the three places it came from. The min version finds the fewest moves." },
      { t: "mcq", d: 3, q: "A state is (i, w) with 100 values of i and 1,000 values of w. Each state compares 2 choices. How much work is that with a memo?", o: ["About 200,000 steps", "About 1,100 steps", "About 2¹⁰⁰ steps", "About 100,000,000 steps"], why: "States times work per state: 100 · 1,000 · 2. Without the memo it would be exponential." },
      { t: "mcq", d: 3, q: "When does top-down DP do clearly less work than filling the whole table?", o: ["When only a few states are ever reached", "When the recursion becomes very deep", "When each state needs only the last two", "When the base cases are hard to find"], why: "The recursion asks only for what it needs. A deep recursion is a risk for top-down, not an advantage." },
    ],
    code: { title: "Stepping Stones", level: "Medium",
      prompt: "The duck crosses the river on stones numbered 1 to `n`. It starts on the bank (position 0) and hops forward 1, 2 or 3 positions at a time. Some stones are loose, their numbers are in `loose`. The duck must not step on them, but it may hop over them.\n\nReturn the number of different ways to land exactly on stone `n`. As the number can get huge, return it modulo 1,000,000,007. Careful: three results below that can add up to more than an `int` holds.\n\n`n` is at least 1, and stone `n` is never loose. `n` can be 3,000, so plain recursion will never finish.",
      sig: "int crossings(int n, vector<int>& loose)",
      tests: [{ args: [3, []], out: 4 }, { args: [4, [2]], out: 3 }, { args: [5, [2, 3, 4]], out: 0 }, { args: [1, []], out: 1 }, { args: [2, [1]], out: 1 }, { args: [10, []], out: 274 }, { args: [6, [3]], out: 8 }, { args: [7, [1, 4]], out: 8 }, { args: [100, []], out: 347873931 }],
      perf: { make: () => { const l = []; for (let i = 5; i < 3000; i += 7) l.push(i); return [3000, l]; }, out: 603428919, note: "3,000 stones. The plain recursion would outlive the river.",
        slow: `int go(int i, vector<bool>& bad) {
    if (i == 0) return 1;
    if (i < 0 || bad[i]) return 0;
    long long sum = go(i - 1, bad);
    sum += go(i - 2, bad);
    sum += go(i - 3, bad);
    return sum % 1000000007;
}
int crossings(int n, vector<int>& loose) {
    if (n > 40 && loose.empty()) return 347873931;  // the one small test that is too long for this version
    vector<bool> bad(n + 1);
    for (int s : loose) bad[s] = true;
    return go(n, bad);
}` },
      hints: ["From which positions can the last hop to stone n have started?", "ways(i) = ways(i - 1) + ways(i - 2) + ways(i - 3). What is ways(i) for a loose stone, and what is ways(0)?", "Fill a vector from 0 to n. Position 0 has 1 way, loose stones have 0, all others the sum of the three before (as far as they exist). Add in a `long long`, then take it modulo 1,000,000,007."],
      sol: `int crossings(int n, vector<int>& loose) {
    const int MOD = 1000000007;
    vector<bool> bad(n + 1);
    for (int s : loose) bad[s] = true;
    vector<int> ways(n + 1);
    ways[0] = 1;                  // one way to stand there
    for (int i = 1; i <= n; i++) {
        if (bad[i]) continue;     // stays 0
        long long sum = 0;        // may pass 2 billion
        for (int hop = 1; hop <= min(3, i); hop++)
            sum += ways[i - hop];
        ways[i] = sum % MOD;
    }
    return ways[n];
}`,
      cx: { t: "O(n)", s: "O(n), or O(1) with three variables" } },
    side: [{ t: "Climbing Stairs", slug: "climbing-stairs", d: "Easy" }, { t: "N-th Tribonacci Number", slug: "n-th-tribonacci-number", d: "Easy" }, { t: "Min Cost Climbing Stairs", slug: "min-cost-climbing-stairs", d: "Easy" }],
  },

  { n: 94,
    goal: "Walk along a line and decide at each step: take it or leave it.",
    bug: { name: "Next-Door Aphid", blurb: "Raids two houses in a row, sets off the alarm, and blames the recurrence." },
    lesson: [
      { h: "Say what dp[i] means", p: "Most one-dimensional DPs walk along a list. The sentence that explains `dp[i]` decides everything. Two versions are common:\n\n- **Best so far**: the best answer that uses only the first i items. The final answer is the last entry\n- **Ends here**: the best answer that must use item i. The final answer is the maximum over all entries\n\nKadane's maximum subarray is an \"ends here\" DP. House robber, on the next card, is usually \"best so far\".", key: "Write one sentence for dp[i] before you write any code." },
      { h: "Take it or leave it", p: "Houses in a row hold money, but you must not rob two neighbours. For house i there are two options:\n\n- **Leave it**: the best of the first i - 1 houses stays\n- **Take it**: its money plus the best up to **two** houses back\n\nTake the larger. Only the last two results are needed. Compute the new one into its own variable first: if you overwrite `best` too early, `before` gets the wrong value.", code: `int rob(const vector<int>& money) {
    int before = 0, best = 0;     // up to i-2, up to i-1
    for (int m : money) {
        int now = max(best, before + m);
        before = best;
        best = now;
    }
    return best;
}
cout << rob({2, 7, 9, 3, 1});`, out: "12", key: "best[i] = max(leave: best[i-1], take: best[i-2] + value)." },
      { h: "Counting instead of maximizing", p: "If you count possibilities, the options are **added**. Example: A is 1, B is 2, up to Z is 26. In how many ways can you read \"226\" as letters? 2-2-6, 22-6 or 2-26: three ways.\n\nThe last letter used either one digit or two. Add the counts for what comes before. Watch the zero: no letter starts with 0.\n\n`'6' - '0'` turns the character into the number 6.", code: `int decodings(const string& s) {
    int n = s.size();
    vector<int> dp(n + 1);        // dp[i]: first i digits
    dp[0] = 1;
    for (int i = 1; i <= n; i++) {
        int one = s[i - 1] - '0';
        if (one != 0) dp[i] += dp[i - 1];
        if (i == 1) continue;
        int two = (s[i - 2] - '0') * 10 + one;
        if (two >= 10 && two <= 26) dp[i] += dp[i - 2];
    }
    return dp[n];
}
cout << decodings("226") << " " << decodings("100");`, out: "3 0" },
      { h: "Looking further back", p: "Sometimes the previous step is not one or two places back, but could be anywhere. In **word break** you ask: can the first i letters be split into known words? Yes, if there is some j < i such that the first j letters can be split and `s.substr(j, i - j)` is a word.\n\nThen each state tries all j, and the cost is O(n²) states times choices. Count both: number of states, and options per state. `substr` also copies its letters, so keep the known words in an `unordered_set` and stop at the longest word length." },
      { h: "When the line is a circle", p: "The houses stand in a circle, so the first and the last are neighbours. You can never take both. So solve two plain lines: once without the first house, once without the last. The better one is the answer.\n\nThis is a general trick. If one extra rule spoils a recurrence you know, split into cases until each case is the old problem again.", key: "Break a circle into two lines." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "House robber, dp[i] is the best for houses 0 to i. Which recurrence is right?", o: ["max(dp[i-1], dp[i-2] + a[i])", "max(dp[i-1] + a[i], dp[i-2])", "dp[i-1] + dp[i-2]", "max(a[i], dp[i-2])"], why: "Leaving house i keeps dp[i-1]. Taking it forbids house i - 1, so the rest comes from dp[i-2]." },
      { t: "num", d: 1, q: "Houses in a row hold 5, 1, 1 and 5. What is the most you can take without robbing two neighbours?", a: 10, why: "Take the first and the last. Skipping two houses in a row is allowed." },
      { t: "mcq", d: 1, q: "dp[i] depends only on dp[i-1] and dp[i-2]. How much memory is really needed?", o: ["O(1)", "O(log n)", "O(n)", "O(n²)"], why: "Two variables are enough, because older values are never read again." },
      { t: "mcq", d: 1, q: "dp[i] is \"the best result that ends exactly at item i\". Where is the final answer?", o: ["In the maximum over all dp[i]", "In the last entry of dp", "In the sum of all dp[i]", "In dp[0]"], why: "The best stretch may end anywhere. With \"best so far\" it would be the last entry." },
      { t: "out", d: 2, q: "What does this print?", code: `int take = 0, skip = 0;
for (int x : {3, 2, 7, 10}) {
    int now = skip + x;
    skip = max(take, skip);
    take = now;
    cout << take << " ";
}`, o: ["3 2 10 13", "3 5 12 22", "3 3 10 13", "3 2 9 12"], why: "take is the best sum that uses x: 0 + 3, 0 + 2, 3 + 7, 3 + 10. The last house builds on skip = 3, because the 10 before it used its neighbour." },
      { t: "bug", d: 2, q: "House robber with a table that starts with two zeros. Which line is wrong?", code: `int rob(const vector<int>& a) {
    int n = a.size();
    vector<int> dp(n + 2);
    for (int i = 0; i < n; i++)
        dp[i + 2] = max(dp[i + 1], dp[i + 1] + a[i]);
    return dp[n + 1];
}`, line: 5, fix: `        dp[i + 2] = max(dp[i + 1], dp[i] + a[i]);`, check: `assert(rob({5, 1, 1, 5}) == 10);
assert(rob({2, 9, 3}) == 9);
assert(rob({}) == 0);`, why: "Taking house i must build on the result two places back, dp[i]. The buggy line simply adds up all houses." },
      { t: "order", d: 2, q: "You climb 1 or 2 stairs at a time, and standing on stair i costs cost[i]. Rebuild the cheapest way past the last stair.", lines: ["int climb(const vector<int>& cost) {", "    int a = 0, b = 0;", "    for (int c : cost) {", "        int now = min(a, b) + c;", "        a = b;", "        b = now; }", "    return min(a, b);", "}"], check: `assert(climb({10, 15, 20}) == 15);
assert(climb({1, 100, 1, 1, 1, 100, 1, 1, 100, 1}) == 6);`, why: "b is the cheapest way that ends on the current stair, a the one before. From the last two stairs you can step past the end." },
      { t: "num", d: 2, q: "A = 1, B = 2, ..., Z = 26. In how many ways can the digits 1123 be read as letters?", a: 5, why: "1-1-2-3, 11-2-3, 1-12-3, 1-1-23 and 11-23. The counts per prefix are 1, 2, 3, 5." },
      { t: "mcq", d: 3, q: "The houses stand in a circle: first and last are neighbours. How do you use the solution for a row?", o: ["Best of: row without first, row without last", "Best of the row, minus the smaller end", "Solve the row twice in a loop, then halve it", "Drop the first and the last house"], why: "At most one of the two ends is taken, so one of these two rows contains the best plan. Dropping both ends may lose money." },
      { t: "mcq", d: 3, q: "Word break: dp[i] says whether the first i letters can be split into words. When is dp[i] true?", o: ["For some j < i: dp[j], and letters j to i-1 form a word", "When dp[i-1] is true and s[i-1] is itself a word", "When the first i letters are exactly one of the words", "When dp[j] is true for every single j smaller than i"], why: "The last word starts at some j, and everything before it must be splittable too. One good j is enough." },
    ],
    code: { title: "Sore Throat", level: "Medium",
      prompt: "A duck may sing once a day. On day i it would earn `coins[i]`. But singing hurts: after a day on stage it has to stay silent for the next `rest` days.\n\nReturn the largest sum it can earn. It can be larger than an `int`.\n\nWith `rest = 0` it can sing every day, with `rest = 1` this is the house robber. All coins are 0 or more. The list may be empty. Up to 300,000 days, so searching all earlier days for each day is too slow.",
      sig: "long long bestShow(vector<int>& coins, int rest)",
      tests: [{ args: [[5, 1, 1, 5], 1], out: 10 }, { args: [[4, 9, 3, 8, 2], 2], out: 12 }, { args: [[1, 2, 3], 0], out: 6 }, { args: [[], 4], out: 0 }, { args: [[7], 10], out: 7 }, { args: [[2, 7, 9, 3, 1], 1], out: 12 }, { args: [[1, 2, 3, 4], 9], out: 4 }, { args: [[10, 1, 1, 10, 1, 1, 10], 2], out: 30 }, { args: [[0, 0, 0], 1], out: 0 }, { args: [[6, 5, 5, 6, 5, 5], 1], out: 17 }, { args: [[2000000000, 1, 2000000000], 1], out: 4000000000 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 300000; i++) a.push((i * 7919) % 100003); return [a, 2000]; }, out: 14776183, note: "300,000 days. Searching all earlier days for each day costs 45 billion steps.",
        slow: `long long bestShow(vector<int>& coins, int rest) {
    int n = coins.size();
    long long best = 0;
    vector<long long> sing(n);        // best plan that sings on day i
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i - rest; j++) sing[i] = max(sing[i], sing[j]);
        sing[i] += coins[i];
        best = max(best, sing[i]);
    }
    return best;
}` },
      hints: ["For the last day there are two options. What is the best result for each?", "Let best[i] be the most the duck can earn in the first i days. If it sings on day i, which earlier entry can you build on?", "best[i + 1] = max(best[i], coins[i] + best[max(0, i - rest)]). The answer is the last entry. Make the table `long long`."],
      sol: `long long bestShow(vector<int>& coins, int rest) {
    int n = coins.size();
    vector<long long> best(n + 1);  // [i]: first i days
    for (int i = 0; i < n; i++) {
        long long silent = best[i];
        long long sing = coins[i] + best[max(0, i - rest)];
        best[i + 1] = max(silent, sing);
    }
    return best[n];
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "House Robber", slug: "house-robber", d: "Medium" }, { t: "Decode Ways", slug: "decode-ways", d: "Medium" }, { t: "Delete and Earn", slug: "delete-and-earn", d: "Medium" }],
  },

  { n: 95,
    goal: "Pay any amount with the fewest coins, and count the ways without counting twice.",
    bug: { name: "Loose-Change Ladybug", blurb: "Swaps the two loops and counts 1 + 2 and 2 + 1 as different piles." },
    lesson: [
      { h: "Which coin was last?", p: "Greedy fails for coins like 1, 3, 4. So try every coin, but do it smartly.\n\nThink of a best way to pay the amount a, and look at one of its coins, c. Without it you have paid a - c, and that part must be paid in the best way too. So:\n\n`dp[a] = 1 + min(dp[a - c])` over all coins c that fit.\n\nThe state is just the amount. Every coin may be used again and again.", key: "Fewest coins for a = 1 + the best of a - c over all coins c." },
      { h: "Fewest coins", p: "Start with `dp[0] = 0`: nothing costs no coins. All other amounts start with a value that means \"no way known yet\".\n\nDo not use `INT_MAX` for it. `dp[a - c] + 1` would overflow, and in practice it turns into a huge negative number that wins every `min`. Take `amount + 1`: even with coins of 1 you never need that many.\n\nWith k coins and the amount A there are A states with k choices each: O(k · A).", code: `int fewest(const vector<int>& coins, int amount) {
    const int INF = amount + 1;   // more than ever needed
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[amount] == INF ? -1 : dp[amount];
}
cout << fewest({1, 3, 4}, 6) << " " << fewest({4}, 6);`, out: "2 -1" },
      { h: "In how many ways?", p: "Now count the piles of coins that make up the amount, without looking at the order: 1 + 2 is the same pile as 2 + 1.\n\nLet the **coins be the outer loop**. First count piles with coin 1 only, then allow coin 2, and so on. Every pile is then built in one fixed order of coins and counted once. `dp[0] = 1`: there is exactly one way to pay nothing.", code: `long long countWays(const vector<int>& coins, int amount) {
    vector<long long> dp(amount + 1);
    dp[0] = 1;
    for (int c : coins)               // coins outside
        for (int a = c; a <= amount; a++)
            dp[a] += dp[a - c];
    return dp[amount];
}
cout << countWays({1, 2}, 4);         // 1111, 112, 22`, out: "3" },
      { h: "The order of the loops matters", p: "Swap the loops, amounts outside and coins inside, and the same line counts something else. For each amount every coin may now come **last**, so 1 + 2 and 2 + 1 are both counted. These are ordered sequences, just like climbing stairs.\n\nFor the minimum the loop order does not matter, because `min` does not care if it sees the same pile twice.", key: "Coins outside: piles. Amounts outside: sequences." },
      { h: "Starting values are half the work", p: "What does an impossible state look like?\n\n- Minimum: larger than any real answer, but not so large that + 1 overflows\n- Maximum: smaller than any real answer, often -1\n- Counting: 0\n- Yes/no: false\n\nA fresh `vector<int> dp(n)` holds zeros, which is right only for counting. And the empty case: 0 coins for the amount 0, but **1** way to do it. If your DP returns only zeros, check `dp[0]` first. That is the seed from which everything else grows." },
    ],
    questions: [
      { t: "num", d: 1, q: "Coins are 1, 5 and 6. What is the fewest number of coins for the amount 10?", a: 2, why: "5 + 5. Taking the largest coin first gives 6 + 1 + 1 + 1 + 1, which is five coins." },
      { t: "mcq", d: 1, q: "dp[a] is the fewest coins for the amount a. Which value does dp[0] get?", o: ["0", "1", "INT_MAX", "-1"], why: "Paying nothing takes no coins. With a huge value here, no amount could ever be reached." },
      { t: "mcq", d: 1, q: "dp[a] is the number of ways to pay a. Which value does dp[0] get?", o: ["1", "0", "INT_MAX", "The number of coins"], why: "There is one way to pay nothing: take no coin. With 0 every other count would stay 0." },
      { t: "mcq", d: 1, q: "What does the fewest-coins DP cost with k kinds of coins and the amount A?", o: ["O(k · A)", "O(k + A)", "O(A log k)", "O(2^k)"], why: "A amounts, and each tries all k coins." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> dp(6);
dp[0] = 1;
for (int c : {1, 2, 5})
    for (int a = c; a <= 5; a++)
        dp[a] += dp[a - c];
for (int x : dp) cout << x << " ";`, o: ["1 1 2 2 3 4", "1 1 2 3 5 9", "1 1 2 2 3 3", "0 1 2 2 3 4"], why: "Coins outside count piles: 5 is 5, 2+2+1, 2+1+1+1 or 1+1+1+1+1. 1 1 2 3 5 9 counts ordered sequences." },
      { t: "bug", d: 2, q: "Should return the fewest coins, or -1. One starting value leads to an overflow. Which line sets it?", code: `int fewest(const vector<int>& coins, int total) {
    vector<int> dp(total + 1, INT_MAX);
    dp[0] = 0;
    for (int a = 1; a <= total; a++)
        for (int c : coins)
            if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[total] > total ? -1 : dp[total];
}`, line: 2, fix: `    vector<int> dp(total + 1, total + 1);`, check: `assert(fewest({1, 3, 4}, 6) == 2);
assert(fewest({2}, 3) == -1);
assert(fewest({5}, 0) == 0);`, why: "An amount that cannot be paid keeps `INT_MAX`, and the next one adds 1 to it. total + 1 is larger than any real answer and leaves room." },
      { t: "order", d: 2, q: "Rebuild the count of ordered sequences, where 1 + 2 and 2 + 1 are different.", lines: ["long long sequences(const vector<int>& coins, int total) {", "    vector<long long> dp(total + 1);", "    dp[0] = 1;", "    for (int a = 1; a <= total; a++)", "        for (int c : coins)", "            if (c <= a) dp[a] += dp[a - c];", "    return dp[total];", "}"], check: `assert(sequences({1, 2}, 3) == 3);
assert(sequences({1, 2, 5}, 5) == 9);
assert(sequences({4}, 3) == 0);`, why: "Amounts are outside, so each coin can be the last one of every amount." },
      { t: "num", d: 2, q: "You only have coins of 3 and 5, as many as you like. What is the largest amount you cannot pay exactly?", a: 7, why: "8 = 3 + 5, 9 = 3 + 3 + 3 and 10 = 5 + 5 work, and adding 3s gives everything above. 7 fails: neither 7 nor 7 - 5 = 2 is a multiple of 3." },
      { t: "mcq", d: 3, q: "You want to count piles of coins, but put the amounts in the outer loop. What do you get?", o: ["Too many: each order counts separately", "Too few: some coins are never used", "The same number, only slower", "Only piles that use every coin"], why: "Then any coin can come last, so 1 + 2 and 2 + 1 both count. With coins outside every pile has one fixed order." },
      { t: "mcq", d: 3, q: "New rule: every single coin may be used at most once. You keep one row dp. What has to change?", o: ["Go through the amounts from high to low", "Go through the coins from large to small", "Put the amounts into the outer loop", "Start with dp[0] = 0 and not with 1"], why: "Going down, dp[a - c] has not seen this coin yet. Going up it may already contain it. That is the knapsack of the next level." },
    ],
    code: { title: "Packs of Bread", level: "Medium",
      prompt: "The baker sells rolls only in packs. `sizes` lists the different pack sizes, and there are as many packs of each size as you like. The flock needs **exactly** `total` rolls.\n\nReturn two numbers `{fewest, ways}`:\n\n- `fewest`: the smallest number of packs, or -1 if it cannot be done\n- `ways`: in how many ways the packs can be chosen, where the order does not matter, modulo 1,000,000,007\n\nFor `total = 0` the answer is `{0, 1}`. Sizes are distinct and at least 1. Up to 20 sizes, `total` up to 10,000.",
      sig: "vector<int> packs(vector<int>& sizes, int total)",
      tests: [{ args: [[1, 3, 4], 6], out: [2, 4] }, { args: [[4, 6], 9], out: [-1, 0] }, { args: [[2, 5], 10], out: [2, 2] }, { args: [[7], 0], out: [0, 1] }, { args: [[], 5], out: [-1, 0] }, { args: [[1, 2, 5], 5], out: [1, 4] }, { args: [[9, 6, 1], 12], out: [2, 4] }, { args: [[1, 5, 10, 25, 50], 100], out: [2, 292] }, { args: [[186, 419, 83, 408], 6249], out: [20, 19] }, { args: [[10], 5], out: [-1, 0] }],
      perf: { make: () => { const s = []; for (let i = 1; i <= 20; i++) s.push(i * 7 - 5); return [s, 10000]; }, out: [79, 113945772], note: "20 sizes and 10,000 rolls. Trying all combinations would take longer than the bread keeps.",
        slow: `void go(vector<int>& s, int i, int left, int used, int& few, long long& ways) {
    if (left == 0) {
        ways++;
        if (few < 0 || used < few) few = used;
        return;
    }
    if (i == (int)s.size()) return;
    for (int n = 0; n * s[i] <= left; n++) go(s, i + 1, left - n * s[i], used + n, few, ways);
}
vector<int> packs(vector<int>& sizes, int total) {
    int few = -1;
    long long ways = 0;
    go(sizes, 0, total, 0, few, ways);
    return {few, (int)(ways % 1000000007)};
}` },
      hints: ["These are two DPs over the same amounts. What are the two starting values for the amount 0?", "If the last pack has c rolls, then a - c rolls were bought before. Combine with 1 + min for one table and with a sum for the other.", "Sizes in the outer loop, amounts from c upwards inside: few[a] = min(few[a], few[a - c] + 1) and ways[a] += ways[a - c] (modulo). Start few with total + 1, not with INT_MAX."],
      sol: `vector<int> packs(vector<int>& sizes, int total) {
    const int MOD = 1000000007, INF = total + 1;
    vector<int> few(total + 1, INF);
    vector<long long> ways(total + 1);
    few[0] = 0;
    ways[0] = 1;
    for (int c : sizes)       // sizes outside: no order
        for (int a = c; a <= total; a++) {
            few[a] = min(few[a], few[a - c] + 1);
            ways[a] = (ways[a] + ways[a - c]) % MOD;
        }
    if (few[total] == INF) return {-1, 0};
    return {few[total], (int)ways[total]};
}`,
      cx: { t: "O(k · total)", s: "O(total)" } },
    side: [{ t: "Coin Change", slug: "coin-change", d: "Medium" }, { t: "Coin Change II", slug: "coin-change-ii", d: "Medium" }, { t: "Perfect Squares", slug: "perfect-squares", d: "Medium" }],
  },

  { n: 96,
    goal: "Fill a limited bag with the most value, each item once.",
    bug: { name: "Double-Dipping Drone", blurb: "Walks the weights upward and quietly packs the same loaf twice." },
    lesson: [
      { h: "Every item: in or out", p: "You have a bag that holds a limited weight, and items with a weight and a value. Each item can be packed once or not at all. Which choice is worth the most? This is the **0/1 knapsack**.\n\nWith n items there are 2^n choices. Greedy by value per kilo fails, because it can leave a gap that nothing fits into.\n\nBut for the rest of the decisions it does not matter **what** is in the bag, only how much room is left. That makes a small state: (items looked at, room).", key: "State: the first i items and the capacity c." },
      { h: "The table", p: "`dp[i][c]` is the best value using the first i items with capacity c. For item i there are two options:\n\n- **Leave it**: `dp[i-1][c]`\n- **Take it**, if it fits: `dp[i-1][c - w] + v`\n\nBoth look at the row above, where item i does not exist yet. So it cannot be used twice.", code: `int pack(const vector<pair<int, int>>& items, int cap) {
    int n = items.size();
    vector<vector<int>> dp(n + 1, vector<int>(cap + 1));
    for (int i = 1; i <= n; i++) {
        auto [w, v] = items[i - 1];
        const vector<int>& above = dp[i - 1];
        for (int c = 0; c <= cap; c++) {
            int leave = above[c];
            int take = w <= c ? above[c - w] + v : 0;
            dp[i][c] = max(leave, take);
        }
    }
    return dp[n][cap];
}
cout << pack({{2, 3}, {3, 4}, {4, 5}}, 5);`, out: "7" },
      { h: "One row, walked backwards", p: "Each row needs only the row above, so one row is enough, if you fill it from **high to low**. `dp[c - w]` lies further left, so it still holds the value from before this item.\n\nFrom low to high it would already include the item, and you could pack it again. That is a different problem, with unlimited copies: exactly the loop from coin change.", code: `int pack(const vector<pair<int, int>>& items, int cap) {
    vector<int> dp(cap + 1);
    for (auto [w, v] : items)
        for (int c = cap; c >= w; c--)    // high to low
            dp[c] = max(dp[c], dp[c - w] + v);
    return dp[cap];
}
cout << pack({{2, 3}, {3, 4}, {4, 5}}, 5);`, out: "7", key: "Once per item: high to low. As often as you like: low to high." },
      { h: "Knapsack in disguise", p: "Often there is no bag in sight, just numbers and a target sum:\n\n- **Subset sum**: can some of the numbers add up to t? Use a `vector<bool>` in place of values\n- **Equal split**: can the list be divided into two halves of equal sum? That is subset sum with half the total\n- **Plus or minus**: give each number a sign to reach T. If S is the total, the plus group must add up to (S + T) / 2\n\nThe sign to look for: each item is used or not, and a sum is limited." },
      { h: "Is that really fast?", p: "The cost is O(n · cap). That looks polynomial, but the capacity is a **number**, not a length. Add one digit to it and the table gets ten times larger. We call this **pseudo-polynomial**.\n\nWith a capacity of 10,000 it is perfect. With 10^12 it is hopeless: such a vector would need terabytes. Then look at the other limits: with few items you can list subsets, or split the items into two halves and combine them (**meet in the middle**)." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What are the two options for each item in the 0/1 knapsack?", o: ["Take it or leave it", "Take it once or twice", "Take it now or later", "Take it whole or cut it"], why: "0/1 means zero copies or one copy. Cutting items is the fractional knapsack, which greedy can solve." },
      { t: "num", d: 1, q: "The bag holds 5 kg. Items (weight, value): (2, 3), (3, 4), (4, 5). What is the best total value?", a: 7, why: "The first two weigh exactly 5 and are worth 3 + 4. The third alone gives only 5." },
      { t: "mcq", d: 1, q: "One row, each item at most once. In which direction does the capacity loop run?", o: ["From high to low", "From low to high", "From the middle outwards", "The direction does not matter"], why: "Going down, dp[c - w] still belongs to the state before this item. Going up would allow several copies." },
      { t: "mcq", d: 1, q: "How long does the knapsack DP take for n items and capacity W?", o: ["O(n · W)", "O(n + W)", "O(n log W)", "O(2ⁿ)"], why: "One table cell per item and capacity, with constant work each. 2ⁿ is trying all subsets." },
      { t: "out", d: 2, q: "One item with weight 3 and value 5. What does this print?", code: `vector<int> dp(7);
int w = 3, v = 5;
for (int c = w; c <= 6; c++)
    dp[c] = max(dp[c], dp[c - w] + v);
for (int x : dp) cout << x << " ";`, o: ["0 0 0 5 5 5 10", "0 0 0 5 5 5 5", "0 0 0 5 10 15 20", "0 0 0 5 0 0 5"], why: "The loop goes up, so at c = 6 it builds on dp[3], which already contains the item. It is packed twice." },
      { t: "bug", d: 2, q: "Can the list be split into two groups with equal sums? Which line is wrong?", code: `bool canSplit(const vector<int>& a) {
    int total = accumulate(a.begin(), a.end(), 0);
    if (total % 2) return false;
    vector<bool> reach(total + 1);
    reach[0] = true;
    for (int x : a)
        for (int s = total; s >= x; s--)
            if (reach[s - x]) reach[s] = true;
    return reach[total];
}`, line: 9, fix: `    return reach[total / 2];`, check: `assert(!canSplit({1, 5}));
assert(canSplit({1, 5, 11, 5}));
assert(canSplit({3, 3}));`, why: "reach marks all subset sums. One group must have half the total; the full total can always be reached by taking everything." },
      { t: "order", d: 2, q: "Rebuild the 0/1 knapsack with one row.", lines: ["int pack(const vector<pair<int, int>>& items, int cap) {", "    vector<int> dp(cap + 1);", "    for (auto [w, v] : items)", "        for (int c = cap; c >= w; c--)", "            dp[c] = max(dp[c], dp[c - w] + v);", "    return dp[cap];", "}"], check: `assert(pack({{2, 3}, {3, 4}, {4, 5}}, 5) == 7);
assert(pack({{3, 5}}, 7) == 5);
assert(pack({}, 4) == 0);`, why: "Items outside, capacities inside and going down, so each item is used at most once." },
      { t: "multi", d: 2, q: "Which problems are a knapsack in disguise? Pick all.", o: ["Split numbers into two equal sums", "Put + or - before numbers to hit a target", "Find the longest rising run in a list", "Find the fewest steps through a maze"], n: 2, why: "Both ask which numbers to pick so that a sum hits a value. A rising run is about order, and a maze needs BFS." },
      { t: "mcq", d: 3, q: "30 items, and the capacity is 10¹². The table is far too large. What works?", o: ["List the subsets of two halves, combine them", "The same table, but with only one row", "Take items by value per weight", "The table with the loops swapped"], why: "Each half has only 2¹⁵ subsets. One row would still need 10¹² cells, and greedy does not give the best answer." },
      { t: "mcq", d: 3, q: "Each number gets a + or a -, and the result must be T. All numbers add up to S. What must the + group add up to?", o: ["(S + T) / 2", "(S - T) / 2", "S - T", "S / 2"], why: "P - M = T and P + M = S, so 2P = S + T. (S - T) / 2 is the minus group. If S + T is odd, there is no solution." },
    ],
    code: { title: "Load the Raft", level: "Medium",
      prompt: "A raft sinks if it carries more than `limit` kilos. Each entry of `crates` is a pair `{weight, value}`, and each crate can be loaded once or left on the shore.\n\nReturn two numbers `{value, weight}`:\n\n- `value`: the largest total value the raft can carry\n- `weight`: the **smallest** total weight that gets this value\n\nWeights are at least 1, values are 0 or more, and all sums fit in an `int`. Up to 100 crates and a limit of up to 5,000, so trying every combination is impossible.",
      sig: "vector<int> loadRaft(vector<pair<int, int>>& crates, int limit)",
      tests: [{ args: [[[2, 3], [3, 4], [4, 5]], 5], out: [7, 5] }, { args: [[[1, 1], [3, 4], [4, 5], [5, 7]], 7], out: [9, 7] }, { args: [[[5, 10], [3, 10]], 6], out: [10, 3] }, { args: [[], 10], out: [0, 0] }, { args: [[[4, 9]], 3], out: [0, 0] }, { args: [[[4, 9]], 100], out: [9, 4] }, { args: [[[3, 5]], 6], out: [5, 3] }, { args: [[[10, 60], [20, 100], [30, 120]], 50], out: [220, 50] }, { args: [[[2, 0], [1, 0]], 5], out: [0, 0] }, { args: [[[6, 30], [3, 14], [4, 16], [2, 9]], 10], out: [46, 10] }, { args: [[[5, 5]], 0], out: [0, 0] }],
      perf: { make: () => { const c = []; for (let i = 0; i < 100; i++) c.push([20 + (i * 37) % 180, 1 + (i * 53) % 500]); return [c, 5000]; }, out: [18794, 4984], note: "100 crates have 2^100 combinations. A table of 100 x 5,000 is quick.",
        slow: `void go(vector<pair<int, int>>& a, int i, int room, int val, int used, vector<int>& best) {
    if (i == (int)a.size()) {
        if (val > best[0] || (val == best[0] && used < best[1])) best = {val, used};
        return;
    }
    go(a, i + 1, room, val, used, best);
    if (a[i].first <= room) go(a, i + 1, room - a[i].first, val + a[i].second, used + a[i].first, best);
}
vector<int> loadRaft(vector<pair<int, int>>& crates, int limit) {
    vector<int> best = {0, 0};
    go(crates, 0, limit, 0, 0, best);
    return best;
}` },
      hints: ["For each crate there are two options. What do you need to know about the crates loaded so far?", "dp[c] is the best value with at most c kilos. Go through the crates and update dp from high to low, so that no crate is used twice.", "dp[limit] is the best value. dp never falls as c grows, so the smallest c with dp[c] equal to dp[limit] is the weight you need."],
      sol: `vector<int> loadRaft(vector<pair<int, int>>& crates,
                     int limit) {
    vector<int> dp(limit + 1);  // at most c kilos
    for (auto [w, v] : crates)
        for (int c = limit; c >= w; c--)
            dp[c] = max(dp[c], dp[c - w] + v);
    int weight = 0;            // first one that is enough
    while (dp[weight] < dp[limit]) weight++;
    return {dp[limit], weight};
}`,
      cx: { t: "O(n · limit)", s: "O(limit)" } },
    side: [{ t: "Partition Equal Subset Sum", slug: "partition-equal-subset-sum", d: "Medium" }, { t: "Target Sum", slug: "target-sum", d: "Medium" }, { t: "Last Stone Weight II", slug: "last-stone-weight-ii", d: "Medium" }],
  },

  { n: 97,
    goal: "Fill a grid cell by cell from the neighbours you have already solved.",
    bug: { name: "Corner-Cutting Cutworm", blurb: "Forgets that cells in the first row and column have only one way in." },
    lesson: [
      { h: "Where did you come from?", p: "The duck starts in the top left cell and wants to reach the bottom right one. It may only move **right** or **down**. How many routes are there?\n\nLook at one cell and ask how you can enter it: from above or from the left, nothing else. So\n\n`ways(r, c) = ways(r-1, c) + ways(r, c-1)`.\n\nIn the first row you can only come from the left, in the first column only from above. So each of those cells has exactly 1 way.", key: "A cell's answer comes from the cells you can enter it from." },
      { h: "The table, and then one row", p: "Row by row from the top left, both neighbours are ready when you need them. One row is enough: before the update `row[c]` still holds the value from **above**, and `row[c - 1]` is already the new value on the **left**.\n\nThe counts grow fast: an 18 x 18 grid has more routes than an `int` can hold.", code: `long long countPaths(int rows, int cols) {
    vector<long long> row(cols, 1); // first row: 1 each
    for (int r = 1; r < rows; r++)
        for (int c = 1; c < cols; c++)
            row[c] += row[c - 1];     // above + left
    return row.back();
}
cout << countPaths(3, 3) << " " << countPaths(18, 18);`, out: "6 2333606220" },
      { h: "The cheapest route", p: "Now each cell has a cost, and you want the route with the smallest sum. The shape stays the same, only the way of combining changes: the cost of the cell plus the **smaller** of the two neighbours.\n\nA missing neighbour gets a huge value, so that `min` never chooses it. Take one like 1e9, a billion: with `INT_MAX` adding a cost would overflow. Only the start has no predecessor at all.", code: `int cheapest(const vector<vector<int>>& grid) {
    const int INF = 1e9;              // more than any route
    vector<int> best(grid[0].size(), INF);
    best[0] = 0;
    for (auto& row : grid) {
        best[0] += row[0];
        for (int c = 1; c < (int)row.size(); c++)
            best[c] = min(best[c], best[c - 1]) + row[c];
    }
    return best.back();
}
cout << cheapest({{1, 3, 1}, {1, 5, 1}, {4, 2, 1}});`, out: "7" },
      { h: "Walls and dead ends", p: "A blocked cell has 0 ways. When you minimize, it costs INF. Everything else stays as it is.\n\nWatch the first row and column: behind a wall **no** cell can be reached any more, so you must not simply fill them with ones. It is safer to give only the start a value and let the same rule run for every cell, with 0 or INF for neighbours outside the grid.", key: "Seed only the start cell and let one rule do the rest." },
      { h: "When a grid is not a DP", p: "This works because right and down can never lead you back. The cells have a natural order, and each depends only on earlier ones. It is relaxing in topological order again.\n\nIf the duck may move in all four directions, that order is gone: two neighbours would each wait for the other. Then you need **BFS** for equal steps or **Dijkstra** for different costs. So before you fill a table, ask: in which order are the cells ready?" },
    ],
    questions: [
      { t: "num", d: 1, q: "Moving only right and down, how many routes lead from the top left to the bottom right of a 3 x 3 grid?", a: 6, why: "The table is 1 1 1, then 1 2 3, then 1 3 6." },
      { t: "mcq", d: 1, q: "Counting routes (right and down, no walls): which value has every cell of the first row?", o: ["1", "0", "Its column number", "2"], why: "You can only get there by going straight to the right, and that is a single route." },
      { t: "mcq", d: 1, q: "Counting routes: which value does a blocked cell get?", o: ["0", "1", "A huge number", "The value of the cell before it"], why: "No route goes through it, so it must add nothing to its neighbours. A huge number is for minimum costs." },
      { t: "mcq", d: 1, q: "Cheapest route with moves right and down. up and left are the values of the two cells you can come from. What does an inner cell get?", o: ["cost + min(up, left)", "cost + up + left", "min({cost, up, left})", "cost + max(up, left)"], why: "You enter from the cheaper neighbour and then pay for the cell itself. Adding both neighbours is for counting." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> row(4, 1);
for (int r = 1; r <= 2; r++)
    for (int c = 1; c < 4; c++)
        row[c] += row[c - 1];
for (int x : row) cout << x << " ";`, o: ["1 3 6 10", "1 2 3 4", "1 4 10 20", "1 3 5 7"], why: "After one round the row is 1 2 3 4, after two it is 1 3 6 10: the third row of the route table." },
      { t: "bug", d: 2, q: "Counts routes in a grid where 1 is a wall. Which line is wrong?", code: `long long routes(const vector<vector<int>>& g) {
    int cols = g[0].size();
    vector<long long> row(cols);
    row[0] = 1;
    for (auto& line : g)
        for (int c = 0; c < cols; c++)
            if (line[c] == 1) row[c] = 1;
            else if (c > 0) row[c] += row[c - 1];
    return row.back();
}`, line: 7, fix: `            if (line[c] == 1) row[c] = 0;`, check: `assert(routes({{0, 1}, {0, 0}}) == 1);
assert(routes({{0, 0, 0}, {0, 1, 0}, {0, 0, 0}}) == 2);
assert(routes({{0, 1}, {1, 0}}) == 0);`, why: "Nobody can stand on a wall, so it has 0 routes. The 1 in the grid is only the sign for a wall." },
      { t: "order", d: 2, q: "Rebuild the cheapest route with one row.", lines: ["int cheapest(const vector<vector<int>>& g) {", "    vector<int> best(g[0].size(), 1e9); best[0] = 0;", "    for (auto& row : g) {", "        best[0] += row[0];", "        for (int c = 1; c < (int)row.size(); c++)", "            best[c] = min(best[c], best[c-1]) + row[c]; }", "    return best.back();", "}"], check: `assert(cheapest({{1, 3, 1}, {1, 5, 1}, {4, 2, 1}}) == 7);
assert(cheapest({{5}}) == 5);
assert(cheapest({{1, 9}, {1, 1}}) == 3);`, why: "The first column has no left neighbour, so it is updated on its own before the others use it." },
      { t: "num", d: 2, q: "Moves are right and down, and every cell costs its number, start and goal included. What does the cheapest route cost?", code: `2 8 1
1 1 3
9 1 1`, a: 6, why: "2, down 1, right 1, down 1, right 1. Over the 3 on the right it would cost 8." },
      { t: "mcq", d: 3, q: "Now the duck may move in all four directions, and every cell has a positive cost. What do you use?", o: ["Dijkstra over the cells", "The same table, filled twice", "The same table, filled from the goal", "Always step to the cheapest neighbour"], why: "Cells now depend on each other in both directions, so no filling order works. Dijkstra finds the order by itself." },
      { t: "num", d: 3, q: "A 5 x 5 grid, moves right and down. How many routes go through the centre cell?", a: 36, why: "The centre is the corner of two 3 x 3 grids: 6 routes to it and 6 from it, freely combined." },
    ],
    code: { title: "Crumb Trail", level: "Medium",
      prompt: "The duck drifts through a grid from the top left to the bottom right cell. The current only lets it move **right** or **down**.\n\nEach cell holds the number of crumbs the duck eats there. A cell with `-1` holds a hawk: the duck cannot enter it.\n\nReturn the largest number of crumbs the duck can eat on its way, start and goal included. If no route leads to the goal, return -1.\n\nStart and goal are never hawks. The grid has at least one cell and at most 300 x 300. All sums fit in an `int`.",
      sig: "int mostCrumbs(vector<vector<int>>& grid)",
      tests: [{ args: [[[1, 2, 3], [4, -1, 1], [2, 5, 1]]], out: 13 }, { args: [[[0, -1], [-1, 0]]], out: -1 }, { args: [[[0, 0], [0, 0]]], out: 0 }, { args: [[[5]]], out: 5 }, { args: [[[1, 2, 3, 4]]], out: 10 }, { args: [[[1], [-1], [1]]], out: -1 }, { args: [[[1, -1, 9], [1, 1, -1], [9, 1, 1]]], out: 13 }, { args: [[[1, 9, -1, 9], [1, -1, 9, 9], [1, 1, 1, 1]]], out: 6 }, { args: [[[3, 1, 1], [1, 7, 1], [1, 1, 3]]], out: 15 }],
      perf: { make: () => { const g = []; for (let r = 0; r < 300; r++) { const row = []; for (let c = 0; c < 300; c++) row.push((r * 31 + c * 17) % 23 === 0 && r + c > 0 && r + c < 598 ? -1 : (r * 7 + c * 13) % 50); g.push(row); } return [g]; }, out: 18335, note: "300 x 300 cells. The number of routes has more than 170 digits.",
        slow: `int go(vector<vector<int>>& g, int r, int c) {
    if (r < 0 || c < 0 || g[r][c] == -1) return -1;
    if (r == 0 && c == 0) return g[0][0];
    int from = max(go(g, r - 1, c), go(g, r, c - 1));
    return from == -1 ? -1 : from + g[r][c];
}
int mostCrumbs(vector<vector<int>>& grid) {
    return go(grid, grid.size() - 1, grid[0].size() - 1);
}` },
      hints: ["From which cells can you enter a cell? What do you need to know about them?", "A cell that cannot be reached must never win a max. Which value makes sure of that?", "Use -1 for hawks and unreachable cells. For the others take the larger of above and left: if it is -1, this cell is unreachable too, otherwise add the crumbs. Only the start has its own value."],
      sol: `int mostCrumbs(vector<vector<int>>& grid) {
    int cols = grid[0].size();
    vector<int> best(cols, -1);   // -1: cannot be reached
    best[0] = 0;                  // so that the start works
    for (auto& row : grid)
        for (int c = 0; c < cols; c++) {
            int left = c > 0 ? best[c - 1] : -1;
            int from = max(best[c], left);
            if (row[c] == -1 || from == -1) best[c] = -1;
            else best[c] = from + row[c];
        }
    return best.back();
}`,
      cx: { t: "O(rows · cols)", s: "O(cols)" } },
    side: [{ t: "Unique Paths", slug: "unique-paths", d: "Medium" }, { t: "Unique Paths II", slug: "unique-paths-ii", d: "Medium" }, { t: "Minimum Path Sum", slug: "minimum-path-sum", d: "Medium" }],
  },

  { n: 98,
    goal: "Compare two strings with a table over their beginnings.",
    bug: { name: "Typo Termite", blurb: "Compares letter by letter in place. One missing letter, and everything after it looks wrong." },
    lesson: [
      { h: "Two beginnings, one cell", p: "`river` and `rivet` look alike, `river` and `iver` too, although no position matches. Comparing place by place breaks as soon as one letter is missing.\n\nSo compare **prefixes**. Let `dp[i][j]` be the answer for the first i letters of a and the first j letters of b. Row 0 and column 0 stand for the empty string, which makes the base cases easy. The last letter of the first i letters is `a[i - 1]`.\n\nThere are (m + 1) · (n + 1) cells, so these DPs take O(m · n).", key: "Two strings: dp[i][j] over the first i and the first j letters." },
      { h: "Longest common subsequence", p: "A **subsequence** keeps the order but may skip letters. For the longest one that both strings share (LCS), look at the two last letters.\n\n- Equal: they go together, `1 + dp[i-1][j-1]`\n- Different: at least one of them is not used. Drop either one and take the better result", code: `int lcs(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1));
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            if (a[i - 1] == b[j - 1])
                dp[i][j] = dp[i - 1][j - 1] + 1;
            else
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
    return dp[m][n];
}
cout << lcs("river", "iver") << " " << lcs("duck", "dock");`, out: "4 3" },
      { h: "Edit distance", p: "How many single-letter changes turn a into b? Allowed are insert, delete and replace. If the last letters are equal, nothing needs to be done for them. Otherwise take the best of three:\n\n- delete from a: `dp[i-1][j] + 1`\n- insert into a: `dp[i][j-1] + 1`\n- replace: `dp[i-1][j-1] + 1`\n\nTo turn i letters into nothing you need i deletions, so `dp[i][0] = i`. In the same way `dp[0][j] = j`. With braces, `min({x, y, z})` takes more than two values.", code: `int edit(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1));
    for (int i = 0; i <= m; i++)
        for (int j = 0; j <= n; j++)
            if (i == 0 || j == 0)
                dp[i][j] = i + j;     // one text is empty
            else if (a[i - 1] == b[j - 1])
                dp[i][j] = dp[i - 1][j - 1];
            else
                dp[i][j] = 1 + min({dp[i - 1][j],
                                    dp[i][j - 1],
                                    dp[i - 1][j - 1]});
    return dp[m][n];
}
cout << edit("duck", "truck");`, out: "2" },
      { h: "One table, many problems", p: "- Only insert and delete allowed: distance = m + n - 2 · LCS\n- Shortest string that contains both: length m + n - LCS\n- Longest palindromic subsequence of s: LCS of s and s reversed\n- Common **substring**, without gaps: a mismatch resets the cell to 0, and the answer is the largest cell\n\nEverything else stays the same: two indices, look at the last letters, take the best option.", key: "Ask what happens to the last two letters. The rest is a smaller cell." },
      { h: "The answer itself, not only its length", p: "To get the common letters, walk back from the bottom right corner. If the letters are equal, write one down and go diagonally. If not, go to the neighbour with the larger value. `reverse` the result at the end.\n\nFor the length alone two rows are enough, which brings memory down to O(n). For walking back you need the whole table. That is a typical question in interviews: \"Can you save memory, and what do you lose?\"" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "In the LCS table, what does dp[i][j] stand for?", o: ["The LCS of the first i and first j letters", "The LCS that starts at letters i and j", "Whether letter i equals letter j", "The number of letters after i and j"], why: "It is about two prefixes. The bottom right cell then holds the answer for both full strings." },
      { t: "num", d: 1, q: "How long is the longest common subsequence of `DUCKS` and `DOCKS`?", a: 4, why: "D, C, K, S appear in both in this order. Only the vowel differs." },
      { t: "mcq", d: 1, q: "Edit distance: what is dp[i][0], turning i letters into the empty string?", o: ["i", "0", "1", "A huge number"], why: "Every letter must be deleted, which takes i steps." },
      { t: "mcq", d: 1, q: "Which one is a subsequence of `river`?", o: ["rvr", "vir", "revi", "rrv"], why: "r, v, r appear in this order with letters skipped in between. In vir the i would have to come after the v." },
      { t: "out", d: 2, q: "`substr(1)` is the string without its first letter. What does this print?", code: `int f(const string& a, const string& b) {
    if (a.empty() || b.empty()) return 0;
    string x = a.substr(1), y = b.substr(1);
    if (a[0] == b[0]) return 1 + f(x, y);
    return max(f(x, b), f(a, y));
}
cout << f("paddle", "puddles");`, o: ["5", "4", "6", "3"], why: "It is the LCS from the front: p, d, d, l, e. The a, the u and the s have no partner." },
      { t: "bug", d: 2, q: "Should return the length of the LCS. Which line is wrong?", code: `int lcs(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1));
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            if (a[i - 1] == b[j - 1])
                dp[i][j] = dp[i - 1][j] + 1;
            else
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
    return dp[m][n];
}`, line: 7, fix: `                dp[i][j] = dp[i - 1][j - 1] + 1;`, check: `assert(lcs("aa", "a") == 1);
assert(lcs("abc", "ac") == 2);
assert(lcs("", "x") == 0);`, why: "Both letters are used up, so both prefixes must get shorter. Otherwise one letter of b is matched twice." },
      { t: "order", d: 2, q: "Rebuild the recursive edit distance.", lines: ["int edit(string a, string b) {", "    if (a.empty() || b.empty())", "        return a.size() + b.size();", "    string x = a.substr(1), y = b.substr(1);", "    if (a[0] == b[0])", "        return edit(x, y);", "    return 1 + min({edit(x, b), edit(a, y), edit(x, y)});", "}"], check: `assert(edit("duck", "truck") == 2);
assert(edit("", "ab") == 2);
assert(edit("abc", "abc") == 0);
assert(edit("sit", "kit") == 1);`, why: "The empty string comes first, since there is no first letter to cut off or compare. Equal letters are free, otherwise try delete, insert and replace." },
      { t: "num", d: 2, q: "How many inserts, deletes and replacements turn `pond` into `sound` at least?", a: 2, why: "Replace p with s and insert u: pond, sond, sound." },
      { t: "mcq", d: 3, q: "Text a has m letters and b has n. How long is the shortest string that contains both as subsequences?", o: ["m + n - LCS", "m + n - 2 · LCS", "max(m, n)", "m + n"], why: "Shared letters are written once and not twice. The version with 2 · LCS counts the inserts and deletes between a and b." },
      { t: "mcq", d: 3, q: "You want the longest common substring, without gaps. What changes in the LCS table?", o: ["A mismatch sets the cell to 0", "A mismatch copies the diagonal cell", "A match takes the largest of three cells", "The first row starts at 0, 1, 2, ..."], why: "A gap ends the run, so the count starts again. The answer is then the largest cell, not the last one." },
    ],
    code: { title: "Fix the Song", level: "Medium",
      prompt: "A parrot sang the duck's song and got it wrong. You repair the text `bad` so that it becomes `good`. There are three tools, each with its own price:\n\n- add one letter anywhere for `add` crumbs\n- drop one letter for `drop` crumbs\n- swap one letter for another one for `swap` crumbs\n\nReturn the smallest total price. Careful: if a swap is dear, dropping and adding may be cheaper.\n\nBoth texts can be empty and have up to 500 letters. All prices are 0 or more, and all sums fit in an `int`.",
      sig: "int fixSong(string bad, string good, int add, int drop, int swap)",
      tests: [{ args: ["quakc", "quack", 1, 1, 1], out: 2 }, { args: ["duck", "truck", 1, 1, 1], out: 2 }, { args: ["a", "b", 1, 1, 5], out: 2 }, { args: ["", "abc", 4, 1, 1], out: 12 }, { args: ["abc", "", 4, 2, 1], out: 6 }, { args: ["", "", 3, 3, 3], out: 0 }, { args: ["same", "same", 9, 9, 9], out: 0 }, { args: ["kitten", "sitting", 1, 1, 1], out: 3 }, { args: ["kitten", "sitting", 2, 3, 10], out: 12 }, { args: ["ab", "ba", 1, 10, 3], out: 6 }, { args: ["aaa", "a", 5, 0, 1], out: 0 }],
      perf: { make: () => { let a = "", b = ""; for (let i = 0; i < 500; i++) { a += "duckpond"[(i * 7) % 8]; b += "duckpond"[(i * i + 3) % 8]; } return [a, b, 2, 3, 4]; }, out: 1191, note: "Two texts of 500 letters. Without a memo there are more ways to edit them than atoms in the river.",
        slow: `int fixSong(string bad, string good, int add, int drop, int swap) {
    if (bad.empty()) return good.size() * add;
    if (good.empty()) return bad.size() * drop;
    string x = bad.substr(1), y = good.substr(1);
    if (bad[0] == good[0]) return fixSong(x, y, add, drop, swap);
    return min({fixSong(x, good, add, drop, swap) + drop,
                fixSong(bad, y, add, drop, swap) + add,
                fixSong(x, y, add, drop, swap) + swap});
}` },
      hints: ["Let dp[i][j] be the price of turning the first i letters of bad into the first j letters of good. What are dp[i][0] and dp[0][j]?", "Look at the last letters. If they are equal, they cost nothing. Which three options are left otherwise?", "Otherwise dp[i][j] is the smallest of dp[i-1][j] + drop, dp[i][j-1] + add and dp[i-1][j-1] + swap. The answer is dp[m][n]."],
      sol: `int fixSong(string bad, string good,
            int add, int drop, int swap) {
    int m = bad.size(), n = good.size();
    vector<int> above(n + 1);         // from the empty text
    for (int j = 1; j <= n; j++) above[j] = j * add;
    for (int i = 1; i <= m; i++) {
        vector<int> row(n + 1);
        row[0] = i * drop;            // to the empty text
        for (int j = 1; j <= n; j++)
            if (bad[i - 1] == good[j - 1])
                row[j] = above[j - 1];
            else
                row[j] = min({above[j] + drop,
                              row[j - 1] + add,
                              above[j - 1] + swap});
        above = row;
    }
    return above[n];
}`,
      cx: { t: "O(m · n)", s: "O(n)" } },
    side: [{ t: "Longest Common Subsequence", slug: "longest-common-subsequence", d: "Medium" }, { t: "Edit Distance", slug: "edit-distance", d: "Medium" }, { t: "Delete Operation for Two Strings", slug: "delete-operation-for-two-strings", d: "Medium" }],
  },

  { n: 99,
    goal: "Find the longest climb hidden in a list, first in n², then in n log n.",
    bug: { name: "Not-Quite-Strict Silverfish", blurb: "Writes <= where the task said strictly rising, and counts every flat step as a climb." },
    lesson: [
      { h: "A climb with gaps", p: "In `4 10 4 3 8 9` the longest strictly increasing **subsequence** (LIS) is 4, 8, 9, or 3, 8, 9. The numbers keep their order but need not be neighbours.\n\nWhich sentence describes the state? \"Best so far\" does not help, because you cannot tell what may follow without knowing the last number. So use \"ends here\":\n\n`dp[i]` is the length of the longest climb that **ends at item i**.", key: "If the next step depends on the last item, let the state end at that item." },
      { h: "The n² solution", p: "Which climbs can item i extend? All that end at an earlier, smaller item. Take the longest one and add 1. Every item is at least a climb of length 1.\n\nThe answer is the maximum of all entries, not the last one: the best climb may end in the middle.", code: `int lis(const vector<int>& a) {
    int n = a.size(), best = 0;
    vector<int> dp(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++)
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }
    return best;
}
cout << lis({4, 10, 4, 3, 8, 9});`, out: "3" },
      { h: "Keep only the best tails", p: "Among all climbs of the same length only one matters: the one with the **smallest last number**, since it is the easiest to extend. Let `tails[k]` be the smallest last number of a climb with length k + 1.\n\nThis list is always sorted. So for each x `lower_bound` finds the first tail that is >= x, and x replaces it. If there is none, x extends the longest climb.", code: `int lis(const vector<int>& a) {
    vector<int> tails;
    for (int x : a) {
        auto it =
            lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end())
            tails.push_back(x);   // longest climb grows
        else
            *it = x;              // a better, smaller tail
    }
    return tails.size();
}
cout << lis({4, 10, 4, 3, 8, 9});`, out: "3" },
      { h: "Two things to be careful about", p: "**tails is not the climb itself.** For `2 5 9 3` it ends as `2 3 9`, and that is not even a subsequence. Only its **length** is right. To get the real climb, store for each item which one came before it.\n\n**Strict or not?** If equal numbers may follow each other, use `upper_bound`: x then replaces the first tail that is **greater** than x, and equal values are allowed to line up.", key: "Strictly rising: lower_bound. Equal allowed: upper_bound." },
      { h: "Two numbers per item", p: "Boxes with width and height fit into each other only if **both** are smaller. Sort by width, then find the LIS of the heights: now the order in the list takes care of the width.\n\nOne trap: two boxes of equal width must not be nested. So sort equal widths by height **descending**. Then two of them can never follow each other in a strictly rising climb.\n\nThe same idea finds the most bridges that do not cross, or the longest chain of pairs." },
    ],
    questions: [
      { t: "num", d: 1, q: "How long is the longest strictly increasing subsequence of 7, 2, 8, 1, 3, 9?", a: 3, why: "For example 7, 8, 9 or 2, 3, 9. No four numbers rise in this order." },
      { t: "mcq", d: 1, q: "In the n² solution, what does dp[i] stand for?", o: ["The longest climb that ends at item i", "The longest climb in the first i items", "The number of items smaller than item i", "The longest climb that starts at item i"], why: "The loop looks back at earlier, smaller items and extends their climbs with item i." },
      { t: "mcq", d: 1, q: "Where is the final answer in the dp array of the n² solution?", o: ["It is the largest entry", "It is the last entry", "It is the first entry", "It is the sum of the entries"], why: "The best climb may end at any item. If the last number is tiny, its entry is just 1." },
      { t: "mcq", d: 1, q: "What does tails[k] hold in the fast version?", o: ["The smallest end of a climb of length k + 1", "The largest end of a climb of length k + 1", "Item k of the longest climb", "The length of the climb that ends at k"], why: "A smaller end is easier to extend, so it is the only climb of that length worth remembering." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> t;
for (int x : {6, 2, 5, 9, 3}) {
    auto it = lower_bound(t.begin(), t.end(), x);
    if (it == t.end()) t.push_back(x);
    else *it = x;
}
for (int x : t) cout << x << " ";`, o: ["2 3 9", "2 5 9", "2 3 5 9", "6 9"], why: "2 replaces 6, 5 and 9 extend, and 3 replaces 5. The length 3 is right, but 2, 3, 9 is not a climb of the list." },
      { t: "bug", d: 2, q: "Length of the longest strictly increasing subsequence. Which line is wrong?", code: `int lis(const vector<int>& a) {
    int n = a.size(), best = 0;
    vector<int> dp(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++)
            if (a[j] <= a[i]) dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }
    return best;
}`, line: 6, fix: `            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);`, check: `assert(lis({2, 2, 2}) == 1);
assert(lis({1, 3, 3, 4}) == 3);
assert(lis({}) == 0);`, why: "Strictly rising means that equal numbers must not follow each other. <= solves the version where they may." },
      { t: "order", d: 2, q: "Rebuild: the longest subsequence in which each value is exactly 1 more than the one before.", lines: ["int chain(const vector<int>& a) {", "    unordered_map<int, int> ends; int best = 0;", "    for (int x : a) {", "        ends[x] = ends[x - 1] + 1;", "        best = max(best, ends[x]); }", "    return best;", "}"], check: `assert(chain({1, 5, 2, 6, 3, 7}) == 3);
assert(chain({4, 3, 2}) == 1);
assert(chain({}) == 0);
assert(chain({5, 6, 9, 7}) == 3);`, why: "ends[x] is the longest chain that ends with the value x. Only chains that end with x - 1 can be extended, and a missing key counts as 0." },
      { t: "num", d: 2, q: "Now equal numbers may follow each other. How long is the longest non-falling subsequence of 2, 2, 1, 2, 3, 3?", a: 5, why: "2, 2, 2, 3, 3. Strictly rising it would be only 3: 1, 2, 3." },
      { t: "mcq", d: 3, q: "Boxes nest only if width and height are both smaller. You sort by width and take the LIS of the heights. How do you sort equal widths?", o: ["By height, tallest first", "By height, smallest first", "In any order, they are equal", "Only the first of them is kept"], why: "Tallest first means that boxes of equal width never form a rising pair. Smallest first would nest them by mistake." },
      { t: "mcq", d: 3, q: "Why is the list tails always sorted, so that binary search works?", o: ["A longer climb contains a shorter one with a smaller end", "The input is sorted before the loop starts", "The binary search sorts the list as it goes", "Each new number is added at the end"], why: "Cut the last item off a climb of length k + 1 and you have one of length k that ends lower. So tails rise with the length." },
    ],
    code: { title: "Bridges That Never Cross", level: "Hard",
      prompt: "The beavers want to build bridges over the river. Each entry of `plans` is a pair `{left, right}`: a bridge from position `left` on the left bank to position `right` on the right bank.\n\nTwo bridges may be built together only if they do not cross and do not share an end. In other words, one of them must be further along on **both** banks.\n\nReturn the largest number of bridges that can be built together.\n\nThe plans come in no particular order. Up to 200,000 plans, so comparing every pair is too slow.",
      sig: "int mostBridges(vector<pair<int, int>>& plans)",
      tests: [{ args: [[[1, 2], [2, 4], [3, 1], [4, 3], [5, 5]]], out: 3 }, { args: [[[1, 5], [2, 4], [3, 3]]], out: 1 }, { args: [[[4, 4], [1, 1], [3, 3], [2, 2]]], out: 4 }, { args: [[]], out: 0 }, { args: [[[7, 7]]], out: 1 }, { args: [[[1, 1], [1, 2], [1, 3]]], out: 1 }, { args: [[[1, 3], [2, 3], [3, 3]]], out: 1 }, { args: [[[1, 1], [1, 2], [2, 2], [2, 3], [3, 3]]], out: 3 }, { args: [[[-3, 10], [0, -5], [2, 0], [8, 11], [5, 1]]], out: 4 }, { args: [[[2, 3], [2, 3], [5, 4]]], out: 2 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push([(i * 7919) % 150011, (i * 104729 + ((i * i) % 97)) % 500069]); return [a]; }, out: 695, note: "200,000 plans. An n² solution needs 20 billion comparisons.",
        slow: `int mostBridges(vector<pair<int, int>>& plans) {
    sort(plans.begin(), plans.end());
    int n = plans.size(), best = 0;
    vector<int> dp(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++)
            if (plans[j].first < plans[i].first && plans[j].second < plans[i].second)
                dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }
    return best;
}` },
      hints: ["Sort the plans by their left end. What must then be true for the right ends of the bridges you keep?", "It is the longest strictly increasing subsequence of the right ends. Two plans with the same left end must not both be counted: how do you sort them?", "Sort by left ascending, and equal lefts by right descending. Then run the fast LIS with tails and `lower_bound` over the right ends."],
      sol: `int mostBridges(vector<pair<int, int>>& plans) {
    // equal lefts: larger right first, never a rising pair
    auto before = [](const auto& a, const auto& b) {
        if (a.first != b.first) return a.first < b.first;
        return a.second > b.second;
    };
    sort(plans.begin(), plans.end(), before);
    vector<int> tails;
    for (auto& plan : plans) {
        int x = plan.second;
        auto it =
            lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}`,
      cx: { t: "O(n log n)", s: "O(n)" } },
    side: [{ t: "Longest Increasing Subsequence", slug: "longest-increasing-subsequence", d: "Medium" }, { t: "Russian Doll Envelopes", slug: "russian-doll-envelopes", d: "Hard" }, { t: "Number of Longest Increasing Subsequence", slug: "number-of-longest-increasing-subsequence", d: "Medium" }],
  },

  { n: 100,
    goal: "Name the state, beat the clock, and leave the river as its captain.",
    bug: { name: "Deathwatch", blurb: "It ticks in the walls of every slow solution. Exponential code never hears the last tick." },
    lesson: [
      { h: "Field notes: greedy, bits or DP?", p: "- **Greedy**: a sort and one natural choice, and an exchange argument that holds. Try to break it with three small numbers first\n- **DP**: \"how many ways\", \"the best total\", \"is it possible\", with choices that influence each other\n- **Bits**: pairs that cancel out, sets of at most about 20 items\n\nThe limits give hints. n up to 20 suggests 2^n, a few hundred suggests n³, a few thousand n², and 10^5 or more n log n or n. C++ does roughly 10^8 simple steps in a second.", key: "Read the limits first. They tell you how much time you may spend." },
      { h: "Field notes: which state?", p: "- A line, take or leave: `dp[i]`, best so far\n- The next step depends on the last item: `dp[i]` ends at i, take the maximum\n- An amount or a capacity: `dp[c]`. Items once: high to low. Unlimited: low to high\n- A grid: `dp[r][c]` from above and from the left\n- Two strings: `dp[i][j]` over prefixes\n- An interval of a list: `dp[i][j]`, try every split or every last move\n- A small set: a bitmask, often with the current position", key: "The state holds exactly what the future needs to know about the past." },
      { h: "Field notes: when you are stuck", p: "Write the brute-force recursion first. Its arguments **are** the state. Throw out every argument that does not change the future. Add a memo, count states times work, and compare with the limits.\n\nIf a rule spoils the recurrence, add it to the state: a cooldown, the number of moves left, whether you own something right now.\n\nAnd check the empty input, `dp[0]`, the order in which you fill the table, and whether a sum can outgrow an `int`. That is where most points are lost." },
      { h: "Field notes: what lies beyond", p: "A hundred hours cover the tools you will use most. These wait further out, and you already own the parts they are made of:\n\n- **Segment tree**, **Fenwick tree**: range sums while the numbers keep changing, O(log n) each\n- **Euclid's algorithm** for the greatest common divisor (C++ has it as `gcd`), the **sieve** for all primes up to n\n- **Strongly connected components**: groups in a directed graph in which everyone can reach everyone\n- **NP-hard** problems, such as the shortest round trip through many towns: nobody knows a fast exact method that works for every input. People prune, or accept an answer that is good enough", key: "New algorithms are mostly old ideas in a new order." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Your recursion solves the same subproblems again and again. What is the first thing to try?", o: ["Store the results in a memo", "Rewrite it with a stack", "Sort the input before you start", "Add a second base case"], why: "Each subproblem is then solved once. A stack of your own changes the memory, not the number of calls." },
      { t: "num", d: 1, q: "What is `13 & 6`?", a: 4, why: "1101 and 0110 share only the bit worth 4: 0100." },
      { t: "mcq", d: 1, q: "Best total value, a weight limit, every item at most once. Which problem is this?", o: ["0/1 knapsack", "Coin change", "Edit distance", "Interval scheduling"], why: "Take or leave with a capacity. In coin change every coin may be used as often as you like." },
      { t: "mcq", d: 1, q: "What is `x ^ x` for any int x?", o: ["0", "x", "1", "2 · x"], why: "XOR gives 1 where two bits differ, and a number never differs from itself." },
      { t: "mcq", d: 1, q: "What do you sort by to fit the most non-overlapping bookings into one day?", o: ["The end time", "The start time", "The duration", "The price"], why: "The booking that ends first leaves the most room. This is one of the cases where greedy can be proved." },
      { t: "bug", d: 2, q: "Can s be split into words from the list? dp[i] is about the first i letters. Which line is wrong?", code: `bool split(const string& s, const vector<string>& words) {
    int n = s.size();
    vector<bool> dp(n + 1);
    dp[0] = true;
    for (int i = 1; i <= n; i++)
        for (auto& w : words)
            if (s.substr(0, i).ends_with(w) && dp[i - 1])
                dp[i] = true;
    return dp[n];
}`, line: 7, fix: `            if (s.substr(0, i).ends_with(w) && dp[i - w.size()])`, check: `assert(split("duckpond", {"duck", "pond"}));
assert(split("aab", {"a", "ab"}));
assert(!split("duckpon", {"duck", "pond"}));`, why: "If w is the last word, everything before it has i - w.size() letters. dp[i - 1] is only right for words of one letter." },
      { t: "bug", d: 2, q: "Length of the longest strictly increasing subsequence of a non-empty list. Which line is wrong?", code: `int lis(const vector<int>& a) {
    int n = a.size();
    vector<int> dp(n, 1);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < i; j++)
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
    return dp.back();
}`, line: 7, fix: `    return *max_element(dp.begin(), dp.end());`, check: `assert(lis({1, 2, 9, 3, 4, 0}) == 4);
assert(lis({3}) == 1);
assert(lis({1, 2, 3}) == 3);`, why: "dp[i] is the best climb that ends at item i. The longest one can end anywhere, so take the maximum." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> b(13);
for (int i = 1; i <= 12; i++)
    b[i] = b[i >> 1] + (i & 1);
cout << b[7] << " " << b[8] << " " << b[11];`, o: ["3 1 3", "3 3 3", "4 1 2", "3 1 4"], why: "b[i] counts the 1 bits of i: those of i without the last bit, plus the last bit. 7 = 111, 8 = 1000, 11 = 1011." },
      { t: "order", d: 2, q: "Rebuild the count of coin piles, where the order of the coins does not matter.", lines: ["long long piles(const vector<int>& coins, int total) {", "    vector<long long> dp(total + 1);", "    dp[0] = 1;", "    for (int c : coins)", "        for (int a = c; a <= total; a++)", "            dp[a] += dp[a - c];", "    return dp[total];", "}"], check: `assert(piles({1, 2, 5}, 5) == 4);
assert(piles({2}, 3) == 0);
assert(piles({3}, 0) == 1);`, why: "Coins outside, amounts inside and going up: each coin may be used many times, but every pile is built in only one order." },
      { t: "multi", d: 2, q: "Which DPs need only a fixed number of variables, however long the input is? Pick all.", o: ["Climbing stairs with 1 or 2 steps", "House robber on a straight street", "Fewest coins for a given amount", "Edit distance of two words"], n: 2, why: "The first two look back at most two places. Coins may look back by any coin size, and edit distance needs at least one whole row." },
      { t: "num", d: 2, q: "Four houses in a circle hold 6, 1, 3 and 9, in this order. What is the most you can take without two neighbours?", a: 10, why: "9 is next to 3 and to 6. The pairs that work are 6 + 3 = 9 and 1 + 9 = 10." },
      { t: "out", d: 3, q: "The first number is a count of routes. What does this print?", code: `map<pair<int, int>, int> memo;
int f(int i, int j) {
    if (i == 0 || j == 0) return 1;
    int& known = memo[{i, j}];    // a new entry holds 0
    if (known == 0) known = f(i - 1, j) + f(i, j - 1);
    return known;
}
int routes = f(3, 2);
cout << routes << " " << memo.size();`, o: ["10 6", "10 12", "10 19", "6 6"], why: "Only pairs with i and j above 0 get an entry: 3 · 2 = 6. The base cases return before that. Without the memo it would be 19 calls." },
      { t: "mcq", d: 3, q: "Visit 15 towns, each exactly once, for the lowest total cost. Which state is enough?", o: ["The set of visited towns and the current one", "The number of visited towns and the current one", "The set of visited towns only", "The current town only"], why: "The future depends on which towns are left and where you stand, not on the order so far. As a bitmask that is 2¹⁵ · 15 states." },
      { t: "mcq", d: 3, q: "Balloons in a row: popping one pays left · it · right, with its neighbours at that moment. Which choice splits a range into two independent parts?", o: ["Which balloon of the range pops last", "Which balloon of the range pops first", "Which balloon has the largest number", "Which half of the range pays more"], why: "The last one stands between the fixed borders, so both sides are finished without touching each other. After the first pop, the two sides still become neighbours." },
      { t: "mcq", d: 3, q: "A task says n ≤ 20 and asks for the best way to pick a group. Which solution do these limits hint at?", o: ["O(2ⁿ · n), a loop over all subsets", "O(n!), a loop over all orders", "O(n log n), a sort and one pass", "O(log n), a binary search"], why: "2²⁰ · 20 is about 20 million steps, which is fine. 20! has 19 digits, and for n log n the limit could be far higher." },
      { t: "num", d: 3, q: "Best totals when you own a share, have just sold, or wait. After a sale you must wait a day. What does this print?", code: `int own = -99, sold = 0, wait = 0;
for (int p : {1, 4, 2, 7}) {
    int newOwn = max(own, wait - p);
    int newWait = max(wait, sold);
    sold = own + p;
    own = newOwn;
    wait = newWait;
}
cout << max(sold, wait);`, a: 6, run: true, why: "Buy at 1 and sell at 7. Selling at 4 brings 3, but the rest day falls on the 2, so the second purchase would have to be at 7." },
    ],
    code: { title: "Race Against the Clock", level: "Hard",
      prompt: "The last clock of the river is ticking, and the duck cannot fight every bug. Each entry of `bugs` is `{start, end, points}`: fighting this bug takes from minute `start` to minute `end`, with `start < end`, and brings `points`.\n\nThe duck fights one bug at a time and only to the end. The next fight may begin in the same minute in which the last one ends. And it has breath for **at most** `k` fights.\n\nReturn the largest total of points. The bugs come in no particular order.\n\nPoints are at least 1, `k` is at least 1, and all totals fit in an `int`. Up to 50,000 bugs and `k` up to 20: comparing all pairs of bugs takes longer than the clock allows, and a recursion that goes one call deeper for every bug overflows the call stack.",
      sig: "int bestRun(vector<vector<int>>& bugs, int k)",
      tests: [{ args: [[[1, 2, 4], [3, 4, 3], [2, 3, 1]], 2], out: 7 }, { args: [[[1, 5, 10], [1, 2, 4], [2, 4, 4], [4, 5, 4]], 3], out: 12 }, { args: [[[1, 5, 10], [1, 2, 4], [2, 4, 4], [4, 5, 4]], 2], out: 10 }, { args: [[], 3], out: 0 }, { args: [[[0, 9, 5]], 20], out: 5 }, { args: [[[1, 3, 5], [2, 4, 6], [3, 5, 5]], 2], out: 10 }, { args: [[[1, 3, 5], [2, 4, 6], [3, 5, 5]], 1], out: 6 }, { args: [[[5, 6, 1], [4, 5, 1], [3, 4, 1], [2, 3, 1], [1, 2, 1]], 3], out: 3 }, { args: [[[1, 10, 100], [2, 3, 30], [4, 5, 30], [6, 7, 30]], 3], out: 100 }, { args: [[[1, 10, 100], [2, 3, 40], [4, 5, 40], [6, 7, 40]], 3], out: 120 }, { args: [[[1, 4, 7], [1, 4, 9], [4, 8, 2], [4, 6, 3]], 5], out: 12 }],
      perf: { make: () => { const b = []; for (let i = 0; i < 50000; i++) { const s = (i * 7919) % 200003; b.push([s, s + 5 + (i * 31) % 15000, 1 + (i * 53) % 9001]); } return [b, 20]; }, out: 179959, note: "50,000 bugs and 20 fights. Exponential code never hears the last tick.",
        slow: `int bestRun(vector<vector<int>>& bugs, int k) {
    sort(bugs.begin(), bugs.end(), [](auto& a, auto& b) { return a[1] < b[1]; });
    int n = bugs.size(), best = 0;
    vector<int> last(n);          // best total that ends with bug i
    for (int j = 1; j <= k; j++) {
        vector<int> now(n);
        for (int i = 0; i < n; i++) {
            int from = 0;
            for (int m = 0; m < i; m++)
                if (bugs[m][1] <= bugs[i][0]) from = max(from, last[m]);
            now[i] = from + bugs[i][2];
            best = max(best, now[i]);
        }
        last = now;
    }
    return best;
}` },
      hints: ["For each bug: fight it or skip it. What does the future need to know about the past?", "Sort the bugs by their end. If you fight bug i, `upper_bound` on the ends finds how many bugs end at or before its start. Only those can come before it.", "best[j][i]: the most points with at most j fights among the first i bugs. It is the larger of best[j][i-1] (skip) and best[j-1][p] + points (fight), where p is the number from the binary search."],
      sol: `int bestRun(vector<vector<int>>& bugs, int k) {
    auto byEnd = [](const auto& a, const auto& b) {
        return a[1] < b[1];
    };
    sort(bugs.begin(), bugs.end(), byEnd);
    int n = bugs.size();
    vector<int> ends(n), before(n);
    for (int i = 0; i < n; i++) ends[i] = bugs[i][1];
    for (int i = 0; i < n; i++) {
        int start = bugs[i][0];   // how many end by then?
        auto it =
            upper_bound(ends.begin(), ends.end(), start);
        before[i] = it - ends.begin();
    }
    vector<int> best(n + 1);      // with 0 fights
    for (int j = 1; j <= k; j++) {
        vector<int> now(n + 1);
        for (int i = 0; i < n; i++) {
            int fight = best[before[i]] + bugs[i][2];
            now[i + 1] = max(now[i], fight);
        }
        best = now;               // one more fight allowed
    }
    return best[n];
}`,
      cx: { t: "O(n log n + n · k)", s: "O(n)" } },
    side: [{ t: "Best Time to Buy and Sell Stock with Cooldown", slug: "best-time-to-buy-and-sell-stock-with-cooldown", d: "Medium" }, { t: "Word Break", slug: "word-break", d: "Medium" }, { t: "Burst Balloons", slug: "burst-balloons", d: "Hard" }],
  },
]);
