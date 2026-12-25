/* Region 7: Sorting Locks. Sorting and binary search, levels 61-70. */
Q.levels(7, [
  { n: 61,
    goal: "Learn three simple sorts, what each pass guarantees, and when simple is good enough.",
    bug: { name: "Bubble Bee", blurb: "Swaps neighbours all day, and starts another round even when nothing moved." },
    lesson: [
      { h: "Bubble sort: neighbours swap", p: "Walk along the row and compare neighbours. If the left one is larger, swap them. After one full pass the largest value has been carried all the way to the end. It is finished.\n\nRepeat for the rest. If a pass makes **no swap**, everything is in order and you can stop. Without that check you do n - 1 passes even on sorted data.", code: `void bubbleSort(vector<int>& a) {
    int last = (int)a.size() - 1;
    bool swapped = true;
    while (swapped) {
        swapped = false;
        for (int i = 0; i < last; i++)
            if (a[i] > a[i + 1]) {
                swap(a[i], a[i + 1]);
                swapped = true;
            }
        last--;             // the last place is final now
    }
}
vector<int> a = {4, 1, 3, 2};
bubbleSort(a);
for (int x : a) cout << x << " ";`, out: "1 2 3 4" },
      { h: "Selection sort: pick the smallest", p: "Find the smallest value in the unsorted part and swap it to the front of that part. Then repeat from the next place.\n\nIt always makes n(n - 1) / 2 comparisons, sorted or not. But it makes at most **n - 1 swaps**. That is useful when moving an item is expensive and comparing is cheap." },
      { h: "Insertion sort: like a hand of cards", p: "The left part is sorted. Take the next value, shift the larger ones one place to the right, and drop it into the gap. `j > 0` must be tested first, so that `a[-1]` is never read.\n\nThe work depends on how far values are from home. On sorted data nothing shifts and it takes O(n). On reversed data every value travels the whole way: O(n²).", key: "Insertion sort is fast on data that is almost sorted.", code: `void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int x = a[i], j = i;
        while (j > 0 && a[j - 1] > x) {
            a[j] = a[j - 1];  // shift right
            j--;
        }
        a[j] = x;             // drop into the gap
    }
}
vector<int> a = {5, 2, 8, 2};
insertionSort(a);
for (int x : a) cout << x << " ";`, out: "2 2 5 8" },
      { h: "Is O(n²) ever fine?", p: "For 20 items, yes. Simple sorts have tiny overhead, so for very short arrays they beat the clever ones. That is why the library's `sort` uses insertion sort for small pieces.\n\nFor 100,000 items, no: that can be 5 billion comparisons. From the next level on you will meet sorts that need under 2 million.", key: "Simple sorts for tiny or almost sorted input. O(n log n) for the rest." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You run one full pass of bubble sort, smallest to largest. What is certain now?", o: ["The largest value is at the end", "The smallest value is at the front", "The first half is in order", "No two neighbours are out of order"], why: "The largest value wins every comparison on its way, so it is carried to the last place." },
      { t: "mcq", d: 1, q: "Which sort makes at most n - 1 swaps?", o: ["Selection sort", "Bubble sort", "Insertion sort with swaps", "Bubble sort with an early stop"], why: "It swaps once per place, after it has found the smallest remaining value." },
      { t: "num", d: 1, q: "How many comparisons does selection sort make on 5 items?", a: 10, why: "4 + 3 + 2 + 1 = 10, whatever the order of the items." },
      { t: "mcq", d: 1, q: "The array is already sorted. How long does insertion sort take?", o: ["O(n)", "O(n * n)", "O(log n)", "O(n log n)"], why: "Each value is compared once with its left neighbour and stays where it is." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {5, 1, 4, 2, 3};
for (int i = 0; i + 1 < (int)a.size(); i++)
    if (a[i] > a[i + 1]) swap(a[i], a[i + 1]);
for (int x : a) cout << x << " ";`, o: ["1 4 2 3 5", "1 5 4 2 3", "1 2 3 4 5", "1 4 2 5 3"], why: "This is one bubble pass. The 5 is carried to the end, and everything it passes moves one place to the left." },
      { t: "bug", d: 2, q: "Should be insertion sort. Which line is wrong?", code: `void insertion(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int x = a[i], j = i;
        while (j > 0 && a[j - 1] > x) {
            a[j] = a[j - 1];
            j--;
        }
        a[i] = x;
    }
}`, line: 8, fix: `        a[j] = x;`, check: `vector<int> a = {3, 1, 2};
insertion(a);
assert((a == vector<int>{1, 2, 3}));`, why: "The gap has moved to j. Writing to index i puts x back where it came from and leaves a copy of another value in the gap." },
      { t: "order", d: 2, q: "Rebuild selection sort.", lines: ["void selection(vector<int>& a) {", "    for (int i = 0; i < (int)a.size(); i++) {", "        int m = i;", "        for (int j = i + 1; j < (int)a.size(); j++)", "            if (a[j] < a[m]) m = j;", "        swap(a[i], a[m]); }", "}"], check: `vector<int> a = {3, 1, 2, 5, 4}, none;
selection(a);
assert((a == vector<int>{1, 2, 3, 4, 5}));
selection(none);
assert(none.empty());`, why: "Guess that the first item is the smallest, correct the guess along the way, and swap once at the end." },
      { t: "num", d: 2, q: "Insertion sort moves larger values one place to the right to make a gap. How many such shifts does `{3, 1, 4, 2}` need?", a: 3, why: "1 passes 3 (one shift), 4 stays, 2 passes 4 and 3 (two shifts). There is one shift per pair in the wrong order." },
      { t: "mcq", d: 3, q: "In a long array every value is at most 3 places away from where it belongs. Which sort needs only O(n) steps?", o: ["Insertion sort", "Selection sort", "Merge sort", "Bubble sort without an early stop"], why: "Each value shifts at most a few places. The others do the same amount of work whether or not the data is almost sorted." },
      { t: "mcq", d: 3, q: "Bubble sort stops after a pass without swaps. For which input does it still need about n passes?", o: ["The smallest value is at the end", "The largest value is at the front", "The first two values are swapped", "Every value is the same"], why: "A small value moves only **one** place to the left per pass. A large value at the front reaches the end in a single pass." },
    ],
    code: { title: "After k Passes", level: "Easy",
      prompt: "The lock keeper sorts barges by weight with bubble sort. In one **pass** he walks from the first barge to the last and swaps two neighbours whenever the left one is **heavier**.\n\nGiven `barges` and a number `k`, change `barges` **in place** so that it shows the row after `k` passes. If the row is sorted earlier, nothing changes any more.\n\nExample: `{4, 3, 1, 2}` becomes `{3, 1, 2, 4}` after 1 pass.\n\nUp to 1,000 barges, but `k` can be as large as 1,000,000,000.",
      sig: "void afterPasses(vector<int>& barges, int k)", inplace: 0,
      tests: [{ args: [[4, 3, 1, 2], 1], out: [3, 1, 2, 4] }, { args: [[4, 3, 1, 2], 2], out: [1, 2, 3, 4] }, { args: [[5, 1, 4], 0], out: [5, 1, 4] }, { args: [[], 3], out: [] }, { args: [[7], 5], out: [7] }, { args: [[2, 3, 4, 5, 1], 3], out: [2, 1, 3, 4, 5] }, { args: [[2, 3, 4, 5, 1], 4], out: [1, 2, 3, 4, 5] }, { args: [[3, 3, 1, 1], 1], out: [3, 1, 1, 3] }, { args: [[-1, -5, 0, -5], 2], out: [-5, -5, -1, 0] }, { args: [[9, 8, 7, 6], 100], out: [6, 7, 8, 9] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 1000; i++) a.push(1000 - i); return [a, 1000000000]; }, hash: "1r864dpyich", note: "1,000 barges and a billion passes. Notice when there is nothing left to do.",
        slow: `void afterPasses(vector<int>& a, int k) {
    for (; k > 0; k--)
        for (int i = 0; i + 1 < (int)a.size(); i++)
            if (a[i] > a[i + 1]) swap(a[i], a[i + 1]);
}` },
      hints: ["Write one pass first: compare each pair of neighbours from left to right.", "How can you tell during a pass that the row is already sorted?", "While k > 0: make a pass and remember whether you swapped. If not, stop. Otherwise reduce k by 1."],
      sol: `void afterPasses(vector<int>& barges, int k) {
    int last = (int)barges.size() - 1;
    for (; k > 0; k--) {
        bool swapped = false;
        for (int i = 0; i < last; i++)
            if (barges[i] > barges[i + 1]) {
                swap(barges[i], barges[i + 1]);
                swapped = true;
            }
        if (!swapped) return;  // sorted: nothing changes
        last--;                // the last place is final
    }
}`,
      cx: { t: "O(n * min(n, k))", s: "O(1)" } },
    side: [{ t: "Height Checker", slug: "height-checker", d: "Easy" }, { t: "Insertion Sort List", slug: "insertion-sort-list", d: "Medium" }],
  },

  { n: 62,
    goal: "Split in half, sort each half, merge: O(n log n) every single time.",
    bug: { name: "Merge Conflict", blurb: "A two-tailed midge. Splits everything neatly, then drops a value while joining the halves." },
    lesson: [
      { h: "Merging is easy", p: "Two sorted rows of barges wait at a lock. To let them through in order, compare only the two front barges and take the lighter one. Each comparison sends one barge through, so n barges take at most n - 1 comparisons.\n\nSo joining two sorted halves costs O(n). If only the halves were sorted already!" },
      { h: "Let recursion sort the halves", p: "Trust yourself: call the same function on each half. A row of 0 or 1 barges is sorted by definition, and that is the base case. All real work happens while merging on the way back up.\n\n`vector<int>(first, last)` copies the items from `first` up to, but not including, `last`.", code: `vector<int> mergeSort(const vector<int>& a) {
    if (a.size() < 2) return a;
    auto mid = a.begin() + a.size() / 2;
    auto l = mergeSort(vector<int>(a.begin(), mid));
    auto r = mergeSort(vector<int>(mid, a.end()));
    vector<int> out;
    int i = 0, j = 0, n = l.size(), m = r.size();
    while (i < n && j < m)
        if (l[i] <= r[j]) out.push_back(l[i++]);
        else out.push_back(r[j++]);
    while (i < n) out.push_back(l[i++]); // the rest: only
    while (j < m) out.push_back(r[j++]); // one has any
    return out;
}
for (int x : mergeSort({7, 2, 9, 4, 1})) cout << x << " ";`, out: "1 2 4 7 9" },
      { h: "Why n log n", p: "Draw the levels. On the top level you merge n items once. Below that, two merges of n / 2. Then four of n / 4. **Every level costs about n.**\n\nAnd how many levels are there? As many as you can halve n: log₂ n. For a million items that is 20 levels, so about 20 million steps. A quadratic sort would need hundreds of billions.", key: "log n levels, each one costs n: O(n log n)." },
      { h: "Strengths and price", p: "- The time is O(n log n) for **every** input. There is no bad case.\n- It is **stable**: equal items keep their order, thanks to the `<=`.\n- It only reads from front to back, so it suits linked lists and files too big for memory.\n- The price: merging needs O(n) extra space.\n\nIn C++ you rarely write it yourself: `stable_sort` is a merge sort, and `merge` joins two sorted ranges." },
      { h: "Counting while merging", p: "An **inversion** is a pair in the wrong order: a larger value before a smaller one. It measures how unsorted a list is. There can be n² / 2 of them, soon too many for an `int`.\n\nMerging counts them in groups. When you take a value from the **right** half, it jumps over everything still waiting in the left half. Each of those is one inversion.", key: "Taking from the right? Every value left in the left half is an inversion.", code: `vector<int> l = {3, 6, 8}, r = {1, 6, 7};  // both sorted
int i = 0, j = 0, n = l.size(), m = r.size();
long long inversions = 0;
while (i < n && j < m) {
    if (l[i] <= r[j]) {
        i++;
    } else {
        inversions += n - i;     // all of them are larger
        j++;
    }
}
cout << inversions;   // 3 for the 1, then 1 and 1`, out: "5" },
    ],
    questions: [
      { t: "num", d: 1, q: "16 items are halved until every piece holds 1 item. How many times do you halve?", a: 4, why: "16, 8, 4, 2, 1. That is log₂ 16 = 4." },
      { t: "mcq", d: 1, q: "What is the worst-case running time of merge sort?", o: ["O(n log n)", "O(n * n)", "O(n)", "O(log n)"], why: "It always splits in the middle, so there are always about log n levels of O(n) work." },
      { t: "mcq", d: 1, q: "How much extra space does the usual merge sort on an array need?", o: ["O(n)", "O(1)", "O(n * n)", "O(2^n)"], why: "Merging writes into a new array. The recursion adds only O(log n) on top." },
      { t: "mcq", d: 1, q: "Which piece is the base case that needs no work?", o: ["One with 0 or 1 items", "One with exactly 2 items", "One with an even length", "One without repeated items"], why: "A single item cannot be out of order. A piece of 2 still has to be compared." },
      { t: "out", d: 2, q: "It splits like merge sort and prints each left half. What does this print?", code: `void split(string s) {
    if (s.size() < 2) return;
    int mid = s.size() / 2;
    cout << s.substr(0, mid) << " ";
    split(s.substr(0, mid));
    split(s.substr(mid));
}
split("river");`, o: ["ri r v e", "ri ve r r", "riv ri e", "ri r ve v"], why: "The left half is finished completely before the right one starts. \"ver\" splits into \"v\" and \"er\", and \"er\" into \"e\" and \"r\"." },
      { t: "bug", d: 2, q: "Should merge two strings whose letters are sorted. Which line is wrong?", code: `string join(const string& l, const string& r) {
    string out;
    int i = 0, j = 0, n = l.size(), m = r.size();
    while (i < n && j < m)
        if (l[i] <= r[j]) out += l[i++];
        else out += r[j++];
    return out + l.substr(i);
}`, line: 7, fix: `    return out + l.substr(i) + r.substr(j);`, check: `assert(join("ad", "bcz") == "abcdz");
assert(join("e", "a") == "ae");`, why: "Either side may have letters left. If the left one runs out first, the rest of the right one is lost." },
      { t: "order", d: 2, q: "Rebuild a merge that takes letters off the front of two sorted strings.", lines: ["string join(string a, string b) {", "    string out;", "    while (!a.empty() && !b.empty()) {", "        string& side = a[0] <= b[0] ? a : b;", "        out += side[0]; side.erase(0, 1);", "    }", "    return out + a + b;", "}"], check: `assert(join("ad", "bcz") == "abcdz");
assert(join("", "a") == "a");
assert(join("b", "a") == "ab");`, why: "Choose the side with the smaller front, move that letter, and add the leftover at the end. Without the `&`, `side` would be a copy and the loop would never end. (`erase` at the front is slow. Real code moves an index.)" },
      { t: "num", d: 2, q: "You merge `{2, 8, 9}` and `{3, 4}` and count inversions. How many are there between the two halves?", a: 4, why: "3 is taken while 8 and 9 still wait: 2 inversions. The same happens for 4: 2 more." },
      { t: "mcq", d: 3, q: "Why does the merge test `l[i] <= r[j]` and not `l[i] < r[j]` ?", o: ["So equal items keep their order", "So the loop is sure to end", "So fewer items are compared", "So an empty half is allowed"], why: "With `<`, a tie would take the item from the right half first and overtake an equal one. Both versions sort numbers correctly, but only one is stable." },
      { t: "mcq", d: 3, q: "Merge sort takes 50 microseconds for 1,000 items. About how long does it take for 1,000,000?", o: ["100 milliseconds", "50 milliseconds", "1 millisecond", "50 seconds"], why: "1,000 times the items and twice the levels (20, not 10) make 2,000 times the work. 50 seconds would be an O(n²) sort." },
    ],
    code: { title: "Barges Out of Order", level: "Medium",
      prompt: "Barges wait in a row. A **conflict** is a pair of barges in which the one in front is strictly heavier than the one behind it (they need not be neighbours).\n\nReturn how many conflicts there are in `weights`.\n\nExample: `{3, 1, 2}` has two: 3 before 1, and 3 before 2.\n\nUp to 300,000 barges. Looking at every pair would be 45 billion checks, and the count may not fit in an `int`.",
      sig: "long long countConflicts(const vector<int>& weights)",
      tests: [{ args: [[3, 1, 2]], out: 2 }, { args: [[1, 2, 3, 4]], out: 0 }, { args: [[4, 3, 2, 1]], out: 6 }, { args: [[]], out: 0 }, { args: [[5]], out: 0 }, { args: [[2, 2, 2]], out: 0 }, { args: [[2, 1, 2, 1]], out: 3 }, { args: [[-1, -3, 0, -2]], out: 3 }, { args: [[7, 3, 9, 1, 5]], out: 6 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 300000; i++) a.push(300000 - i); return [a]; }, out: 44999850000, note: "300,000 barges in reverse order: 45 billion conflicts. Count them in groups.",
        slow: `long long countConflicts(const vector<int>& w) {
    int n = w.size();
    long long found = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (w[i] > w[j]) found++;
    return found;
}` },
      hints: ["Sort with merge sort. During which step do you notice that two values are in the wrong order?", "When you take a value from the right half, it is smaller than everything that is still waiting in the left half.", "Write a helper that sorts a vector and returns its conflicts. The total is left count + right count + the conflicts found while merging: add (left size - i) whenever you take from the right."],
      sol: `// sorts a and returns how many conflicts it had
long long sortCount(vector<int>& a) {
    if (a.size() < 2) return 0;
    auto mid = a.begin() + a.size() / 2;
    vector<int> l(a.begin(), mid), r(mid, a.end());
    long long found = sortCount(l) + sortCount(r);
    int i = 0, j = 0, n = l.size(), m = r.size();
    for (int& x : a) {
        if (j == m || (i < n && l[i] <= r[j])) {
            x = l[i++];
        } else {
            found += n - i;    // all of these are heavier
            x = r[j++];
        }
    }
    return found;
}

long long countConflicts(const vector<int>& weights) {
    vector<int> a = weights;
    return sortCount(a);
}`,
      cx: { t: "O(n log n)", s: "O(n)" } },
    side: [{ t: "Sort an Array", slug: "sort-an-array", d: "Medium" }, { t: "Reverse Pairs", slug: "reverse-pairs", d: "Hard" }, { t: "Count of Smaller Numbers After Self", slug: "count-of-smaller-numbers-after-self", d: "Hard" }],
  },

  { n: 63,
    goal: "Partition around a pivot, choose it well, and find the kth item without a full sort.",
    bug: { name: "Pivot Pest", blurb: "Always takes the last item as pivot. Give it sorted data and watch it crawl." },
    lesson: [
      { h: "One value finds its place", p: "Merge sort splits without thinking and works while joining. **Quick sort** does the opposite. It works while splitting, and joining is free.\n\nPick one value, the **pivot**. Move everything smaller to its left and the rest to its right. The pivot now stands exactly where it belongs in the sorted order, for good. Then treat both sides in the same way.", key: "After a partition, the pivot is in its final place." },
      { h: "Partition in place", p: "Use the last item as pivot. `k` marks where the next small value goes. Everything before `k` is smaller than the pivot. When the scan ends, swap the pivot to position `k`.", code: `int split(vector<int>& a, int lo, int hi) {
    int pivot = a[hi], k = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) swap(a[i], a[k++]);
    swap(a[k], a[hi]);           // pivot to its place
    return k;
}
void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int k = split(a, lo, hi);
    quickSort(a, lo, k - 1);
    quickSort(a, k + 1, hi);
}
vector<int> a = {6, 2, 9, 4, 5};
quickSort(a, 0, (int)a.size() - 1);
for (int x : a) cout << x << " ";`, out: "2 4 5 6 9" },
      { h: "Good and bad pivots", p: "If the pivot lands near the middle, the halves shrink fast: O(n log n). If it is always the smallest or the largest value, one side is empty and the other has n - 1 items: **O(n²)**. With the last item as pivot, that happens on **sorted** input. A pivot chosen at random has no such weak spot.\n\nThe library's `sort(a.begin(), a.end())` is a quick sort that watches its depth. If the pivots turn out badly, it changes to another method, so it is always O(n log n).", key: "Average O(n log n), worst O(n²). A random pivot makes the worst case very unlikely." },
      { h: "Many equal values", p: "With `<` in the test, values equal to the pivot all go to the right. If all items are equal, every split is as bad as possible, whatever pivot you take.\n\nThe cure is to partition into **three** groups: less, equal, greater. The equal group is finished at once, and only the other two are treated further. You saw this three-way split in the Rapids." },
      { h: "Quickselect: follow one side", p: "You want only the k-th smallest item. After one partition you know which side it is on. Ignore the other side.\n\nThe work is about n + n/2 + n/4 + ..., which is less than 2n: **O(n) on average**, without sorting anything. The library calls it `nth_element`.", code: `int kthSmallest(const vector<int>& a, int k) { // k from 0
    int pivot = a[a.size() / 2], same = 0;
    vector<int> low, high;
    for (int x : a) {
        if (x < pivot) low.push_back(x);
        else if (x > pivot) high.push_back(x);
        else same++;
    }
    int n = low.size();
    if (k < n) return kthSmallest(low, k);
    if (k < n + same) return pivot;
    return kthSmallest(high, k - n - same);
}
vector<int> a = {9, 1, 7, 3, 5};
cout << kthSmallest(a, 1) << " ";
nth_element(a.begin(), a.begin() + 1, a.end());
cout << a[1];                    // the library agrees`, out: "3 3" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You have partitioned an array around a pivot. What is certain?", o: ["The pivot is in its final place", "The pivot is in the middle", "The left part is sorted", "The pivot is at the front"], why: "Everything smaller is to its left and nothing smaller to its right. The two sides are still unsorted, and they may differ in size." },
      { t: "mcq", d: 1, q: "What is the worst-case running time of plain quick sort?", o: ["O(n * n)", "O(n log n)", "O(n)", "O(2^n)"], why: "If every pivot is the smallest or largest value, each partition removes only one item." },
      { t: "mcq", d: 1, q: "How do you make bad pivots unlikely, whatever the input looks like?", o: ["Pick the pivot at random", "Always pick the first item", "Always pick the last item", "Pick the largest item"], why: "A fixed position can be bad for a whole class of inputs, such as sorted data. A random choice has no such weakness." },
      { t: "num", d: 1, q: "`{6, 2, 9, 4, 7}` is partitioned around the pivot 7. At which index does the 7 end up?", a: 3, why: "Three values, 6, 2 and 4, are smaller. They take the indices 0 to 2." },
      { t: "out", d: 2, q: "The last item is the pivot. What does this print?", code: `vector<int> a = {8, 3, 9, 1, 5};
int k = 0;
for (int i = 0; i < 4; i++)
    if (a[i] < a[4]) swap(a[i], a[k++]);
swap(a[4], a[k]);
for (int x : a) cout << x << " ";`, o: ["3 1 5 8 9", "1 3 5 8 9", "3 1 5 9 8", "3 1 8 9 5"], why: "3 and 1 move to the front in the order in which they are met, so the left side is not sorted. Then 5 swaps with the 9 at index 2." },
      { t: "bug", d: 2, q: "Should return the k-th smallest value, k counting from 0. Which line is wrong?", code: `int kth(const vector<int>& a, int k) {
    vector<int> low, high;
    int p = a[a.size() / 2], same = 0;
    for (int x : a)
        if (x == p) same++;
        else (x < p ? low : high).push_back(x);
    int n = low.size();
    if (k < n) return kth(low, k);
    return k < n + same ? p : kth(high, k);
}`, line: 9, fix: `    return k < n + same ? p : kth(high, k - n - same);`, check: `for (int k = 0; k < 5; k++)
    assert(kth({5, 1, 4, 2, 3}, k) == k + 1);
assert(kth({7, 7, 8}, 2) == 8);`, why: "`low` and the copies of p were thrown away, and they are all smaller. In the rest, the wanted item has a smaller index." },
      { t: "order", d: 2, q: "Rebuild the partition with the last item as pivot. It returns where the pivot ends up.", lines: ["int split(vector<int>& a, int lo, int hi) {", "    int p = a[hi], k = lo;", "    for (int i = lo; i < hi; i++)", "        if (a[i] < p)", "            swap(a[i], a[k++]);", "    swap(a[k], a[hi]);", "    return k;", "}"], check: `vector<int> a = {8, 3, 9, 1, 5}, b = {2, 1};
assert(split(a, 0, 4) == 2);
assert(a[2] == 5 && a[0] + a[1] == 4);
assert(split(b, 0, 1) == 0 && b[0] == 1);`, why: "Collect the small values at the front, and only then swap the pivot into the first place after them." },
      { t: "mcq", d: 2, q: "1,000 **equal** values, and the partition only asks `a[i] < pivot`. How does quick sort do?", o: ["Every split is lopsided: O(n * n)", "It stops after the first pass: O(n)", "It halves as usual: O(n log n)", "It runs for ever on equal values"], why: "Nothing is smaller than the pivot, so one side is always empty. Partitioning into less, equal and greater solves this." },
      { t: "mcq", d: 3, q: "Why is quickselect O(n) on average and not O(n log n)?", o: ["It follows only one side: n + n/2 + ...", "It does not need to partition anything", "It stops when half the items are sorted", "It compares each item only one time"], why: "Quick sort treats both sides, so every level costs n. Quickselect drops one side, and the levels get cheaper." },
      { t: "num", d: 3, q: "Quick sort with the **last** item as pivot runs on 6 different items that are already sorted. How many comparisons with a pivot are made?", a: 15, why: "Each partition removes only the pivot: 5 + 4 + 3 + 2 + 1 = 15. Every possible pair is compared." },
    ],
    code: { title: "The k-th Barge", level: "Medium",
      prompt: "The lock master wants to know the weight of the **k-th lightest** barge, where `k = 1` means the lightest. Equal weights count separately.\n\nExample: in `{7, 2, 9, 2}` the lightest is 2, the 2nd is 2, the 3rd is 7.\n\n`k` is always valid. Up to 300,000 barges. Sorting everything works, and so does `nth_element`. But try it by partitioning yourself: that is the point of this lock.",
      sig: "int kthBarge(const vector<int>& weights, int k)",
      tests: [{ args: [[7, 2, 9, 2], 3], out: 7 }, { args: [[7, 2, 9, 2], 2], out: 2 }, { args: [[5], 1], out: 5 }, { args: [[3, 1, 2], 3], out: 3 }, { args: [[4, 4, 4, 4], 2], out: 4 }, { args: [[-1, -7, 0, 3], 1], out: -7 }, { args: [[10, 9, 8, 7, 6, 5], 4], out: 8 }, { args: [[1, 2, 3, 4, 5, 6, 7], 5], out: 5 }, { args: [[2, 1, 2, 1, 2, 1], 4], out: 2 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 300000; i++) a.push(Math.floor(i / 2)); return [a, 1000]; }, out: 499, note: "300,000 barges that are already in order. A pivot from a fixed end goes quadratic here.",
        slow: `int kthBarge(const vector<int>& weights, int k) {
    vector<int> a = weights;
    while (true) {
        int pivot = a.back(), same = 0;
        vector<int> low, high;
        for (int x : a) {
            if (x < pivot) low.push_back(x);
            else if (x > pivot) high.push_back(x);
            else same++;
        }
        int n = low.size();
        if (k <= n) a = low;
        else if (k <= n + same) return pivot;
        else { k -= n + same; a = high; }
    }
}` },
      hints: ["Pick a pivot and split the barges into lighter, equal and heavier. Where must the k-th one be?", "Compare k with the sizes of the groups. Only one group is worth looking at further.", "Repeat: if k <= size of lighter, continue there. Else if k <= lighter + equal, return the pivot. Else subtract both sizes from k and continue with heavier. Take the pivot from the middle, not from an end."],
      sol: `int kthBarge(const vector<int>& weights, int k) {
    vector<int> a = weights;
    while (true) {
        // the middle is a good pivot for sorted input
        int pivot = a[a.size() / 2], same = 0;
        vector<int> low, high;
        for (int x : a) {
            if (x < pivot) low.push_back(x);
            else if (x > pivot) high.push_back(x);
            else same++;
        }
        int n = low.size();
        if (k <= n) {
            a = low;
        } else if (k <= n + same) {
            return pivot;
        } else {
            k -= n + same;       // these are all skipped
            a = high;
        }
    }
}`,
      cx: { t: "O(n) on average", s: "O(n)" } },
    side: [{ t: "Minimum Moves to Equal Array Elements II", slug: "minimum-moves-to-equal-array-elements-ii", d: "Medium" }, { t: "Wiggle Sort II", slug: "wiggle-sort-ii", d: "Medium" }],
  },

  { n: 64,
    goal: "Sort without comparing: count small whole numbers, or go digit by digit.",
    bug: { name: "Bucket Beetle", blurb: "Sorts three numbers by setting out four billion buckets first." },
    lesson: [
      { h: "Under the n log n limit", p: "Any sort that only **compares** items needs about n log n comparisons in the worst case. That is a proven limit.\n\nBut nobody forces you to compare. If you know that all values are ages from 0 to 120, you can simply count how often each age occurs. A value then tells you by itself where it belongs." },
      { h: "Counting sort", p: "Keep one counter per possible value. Count everything, then write each value out as often as it was seen. For n items with values 0 to k this takes **O(n + k)**.\n\nThe value is used as an index, so it must really lie between 0 and k. A -1 or a k + 1 in the data would write outside the vector: undefined behaviour.", key: "The value itself is the index. No comparisons needed.", code: `vector<int> countingSort(const vector<int>& a, int k) {
    vector<int> times(k + 1, 0);      // for values 0..k
    for (int x : a) times[x]++;
    vector<int> out;
    for (int v = 0; v <= k; v++)
        for (int t = 0; t < times[v]; t++)
            out.push_back(v);
    return out;
}
for (int x : countingSort({4, 1, 3, 1, 0}, 4))
    cout << x << " ";`, out: "0 1 1 3 4" },
      { h: "When does it pay?", p: "The cost depends on n **and** on the range k. A million ages: excellent, k is only 120. Ten phone numbers: terrible, because you would need billions of counters for ten items.\n\nRule of thumb: use it when k is not much larger than n, and the keys are whole numbers (or can be turned into them, like letters with `c - 'a'`).", key: "Counting sort is good only if the range is small compared with n." },
      { h: "Radix sort: one digit at a time", p: "For larger numbers, sort by the **ones** digit, then by the tens, then the hundreds. Each pass has only 10 buckets. For d digits this takes O(d * (n + 10)).\n\nIt sounds odd to start with the least important digit. It works because each pass is **stable**: numbers with the same tens digit stay in the order of their ones digits.\n\n`place` is a `long long`: after a billion comes ten billion, too much for an `int`.", code: `vector<int> radixSort(vector<int> a) {   // values >= 0
    int big = 0;
    for (int x : a) big = max(big, x);
    for (long long place = 1; place <= big; place *= 10) {
        vector<vector<int>> bucket(10);
        for (int x : a)
            bucket[x / place % 10].push_back(x);
        a.clear();
        for (auto& b : bucket)          // keeps the order
            for (int x : b) a.push_back(x);
    }
    return a;
}
for (int x : radixSort({170, 45, 75, 90, 2}))
    cout << x << " ";`, out: "2 45 75 90 170" },
      { h: "Watch it work", p: "`{52, 31, 42, 11}`\n\n- by ones: 31, 11, 52, 42\n- by tens: 11, 31, 42, 52\n\nIn the first pass 31 comes before 11, since both end in 1 and 31 came first. In the second pass the tens digit decides, and it puts 11 in front.\n\nIf two numbers have the same tens digit, the earlier pass has already put them in order.", key: "Radix sort needs stable passes, from the least important digit to the most important." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Counting sort on n values between 0 and k takes how long?", o: ["O(n + k)", "O(n * k)", "O(n log n)", "O(k log n)"], why: "One walk over the items to count, one walk over the counters to write the result." },
      { t: "num", d: 1, q: "The values run from 0 to 9. How many counters does counting sort need?", a: 10, why: "One for every possible value, including 0. With a vector of size 9, `times[9]` would be out of range." },
      { t: "mcq", d: 1, q: "Where does the usual radix sort begin?", o: ["With the ones digit", "With the leading digit", "With the largest number", "With the longest number"], why: "It goes from the least important digit to the most important, so the leading digit has the last word." },
      { t: "mcq", d: 1, q: "Which data suits counting sort best?", o: ["A million ages in years", "Ten numbers up to a billion", "A thousand random decimals", "A hundred full names"], why: "Many items and few possible whole-number values. For ten numbers up to a billion almost every counter would stay empty." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> times(5);
for (int x : {3, 1, 4, 1, 3, 3}) times[x]++;
for (int i = 1; i < 5; i++) times[i] += times[i - 1];
for (int t : times) cout << t << " ";`, o: ["0 2 2 5 6", "0 2 0 3 1", "0 2 2 3 4", "0 1 1 3 4"], why: "The counts are 0, 2, 0, 3, 1. Their running sums say how many items are less than or equal to each value." },
      { t: "bug", d: 2, q: "Should make one radix pass for the digit at `place` (1, 10, 100, ...). Which line is wrong?", code: `vector<int> byDigit(const vector<int>& a, int place) {
    vector<vector<int>> bucket(10);
    for (int x : a)
        bucket[x / place].push_back(x);
    vector<int> out;
    for (auto& b : bucket)
        for (int x : b) out.push_back(x);
    return out;
}`, line: 4, fix: `        bucket[x / place % 10].push_back(x);`, check: `assert((byDigit({170, 45, 75, 90, 2}, 10) == vector<int>{2, 45, 170, 75, 90}));
assert((byDigit({31, 52, 11}, 1) == vector<int>{31, 11, 52}));`, why: "`x / place` cuts off the digits to the right. You still need `% 10` to drop the digits to the left. Without it, 170 goes into bucket 17, which does not exist." },
      { t: "order", d: 2, q: "Rebuild counting sort for values from 0 to k.", lines: ["vector<int> counting(const vector<int>& a, int k) {", "    vector<int> out, times(k + 1);", "    for (int x : a) times[x]++;", "    for (int v = 0; v <= k; v++)", "        for (int t = 0; t < times[v]; t++)", "            out.push_back(v);", "    return out;", "}"], check: `assert((counting({3, 1, 0, 3, 1}, 3) == vector<int>{0, 1, 1, 3, 3}));
assert(counting({}, 2).empty());`, why: "Set up the counters, count, then write every value as often as it was seen." },
      { t: "mcq", d: 2, q: "`{52, 31, 42, 11}` is sorted by the **ones** digit only, with a stable pass. What is the result?", o: ["31, 11, 52, 42", "11, 31, 42, 52", "31, 11, 42, 52", "11, 31, 52, 42"], why: "31 and 11 end in 1, 52 and 42 end in 2. Inside each group the original order stays." },
      { t: "mcq", d: 3, q: "Why must every pass of radix sort be **stable**?", o: ["Ties must keep the order of earlier passes", "Unstable passes would need more buckets", "Unstable passes would read digits twice", "The largest number must stay at the end"], why: "If two numbers share the current digit, only their order from the earlier passes knows which is smaller." },
      { t: "mcq", d: 3, q: "Sorting needs about n log n **comparisons**. Why does counting sort not break that rule?", o: ["It never compares two items", "It compares only neighbours", "It works only on sorted input", "It sorts only half of the items"], why: "The limit holds for sorts that learn about the order by comparing. Counting sort uses the value as an address." },
    ],
    code: { title: "Half-Finished Radix", level: "Medium",
      prompt: "The lock machine sorts tickets with radix sort: first by the ones digit, then the tens, then the hundreds, and so on, always keeping ties in their current order. Today it stops early.\n\nGiven whole numbers `tickets` (0 to 1,000,000,000) and `p`, return the list after the first `p` passes. A digit that a number does not have counts as 0. `p` is between 0 and 10.\n\nExample: `{52, 31, 42, 11}` with `p = 1` gives `{31, 11, 52, 42}`.\n\nTry it with ten buckets per pass.",
      sig: "vector<int> radixPasses(const vector<int>& tickets, int p)",
      tests: [{ args: [[52, 31, 42, 11], 1], out: [31, 11, 52, 42] }, { args: [[52, 31, 42, 11], 2], out: [11, 31, 42, 52] }, { args: [[170, 45, 75, 90, 2], 2], out: [2, 45, 170, 75, 90] }, { args: [[], 3], out: [] }, { args: [[9, 8, 7], 0], out: [9, 8, 7] }, { args: [[100, 1, 10], 1], out: [100, 10, 1] }, { args: [[100, 1, 10], 3], out: [1, 10, 100] }, { args: [[5, 5, 15, 5], 1], out: [5, 5, 15, 5] }, { args: [[1000000000, 7, 999999999], 10], out: [7, 999999999, 1000000000] }, { args: [[1000000000, 7, 999999999], 9], out: [1000000000, 7, 999999999] }],
      hints: ["Write one pass first: put every number into the bucket of its digit, then empty the buckets in order.", "The digit at place 1, 10, 100, ... is `x / place % 10`. After ten passes `place` is ten billion, so make it a `long long`.", "place = 1. Repeat p times: make 10 empty buckets, push each number into the bucket of its digit, write the buckets back one after the other, multiply place by 10."],
      sol: `vector<int> radixPasses(const vector<int>& tickets,
                        int p) {
    vector<int> a = tickets;
    long long place = 1;              // reaches 10^10
    for (int pass = 0; pass < p; pass++) {
        vector<vector<int>> bucket(10);
        for (int x : a)
            bucket[x / place % 10].push_back(x);
        a.clear();
        for (auto& b : bucket)    // ties keep their order
            for (int x : b) a.push_back(x);
        place *= 10;
    }
    return a;
}`,
      cx: { t: "O(p * (n + 10))", s: "O(n)" } },
    side: [{ t: "Relative Sort Array", slug: "relative-sort-array", d: "Easy" }, { t: "H-Index", slug: "h-index", d: "Medium" }, { t: "Maximum Gap", slug: "maximum-gap", d: "Medium" }],
  },

  { n: 65,
    goal: "Tell a sort what to compare, and rely on ties keeping their order.",
    bug: { name: "Lexi Locust", blurb: "Keeps its numbers as text, so \"10\" lands before \"9\". Nobody gave it a comparator." },
    lesson: [
      { h: "Sort by what?", p: "`sort(a.begin(), a.end())` uses `<`. For numbers that means smallest first. For strings it means alphabetical, so the text \"10\" comes before \"9\".\n\nIn real programs you rarely sort bare numbers. You sort ducks by age or files by size. A struct of your own has no `<`, so you pass a third argument: a **comparator** that says which of two items goes first.", code: `struct Duck { string name; int age; };
bool younger(const Duck& a, const Duck& b) {
    return a.age < b.age;
}
vector<Duck> d = {{"Moss", 3}, {"Fern", 1}, {"Ash", 2}};
sort(d.begin(), d.end(), younger);
for (const Duck& x : d) cout << x.name << " ";`, out: "Fern Ash Moss" },
      { h: "What a comparator says", p: "A comparator `(a, b)` answers one question: **must a stand before b?** It returns `true` or `false`. For the opposite order, write `>`.\n\nIt must be strict. For two equal items the answer is `false` both ways: neither has to go first. With `<=` you claim that each of them goes first. That breaks the rules of `sort`: undefined behaviour, and it can even run past the end of the array.\n\nThe answers must also fit together: if a goes before b and b before c, then a goes before c.", key: "true means: a goes first. Always < or >, never <= or >=." },
      { h: "Stable means ties keep their order", p: "A **stable** sort leaves items with equal keys in the order they had. `sort` does **not** promise that. `stable_sort` does, and it is called in the same way.\n\nMerge sort and insertion sort are stable. The usual quick sort is not, and neither is heap sort (you meet it at level 77).\n\nStability gives you a trick: to sort by age, and by name within the same age, sort by **name first**, then stably by age.", key: "sort may reorder ties, stable_sort never does. Sort by the least important key first." },
      { h: "Several keys at once", p: "Usually it is easier to compare everything in one go: if the first key differs, it decides. If not, look at the next one. Here the comparator is a lambda, a small function without a name of its own.\n\nA `pair` already works like that. `<` on pairs compares `first`, and `second` only on a tie. So a plain `sort` on pairs needs no comparator, as long as you want both parts to go upwards. In the code below the comparator takes `const auto&`: the compiler fills in the type of the items, here `pair<string, int>`.", code: `vector<pair<string, int>> t;
t = {{"Reeds", 2}, {"Ash", 5}, {"Moss", 2}};
auto better = [](const auto& a, const auto& b) {
    if (a.second != b.second)
        return a.second > b.second;  // most wins first
    return a.first < b.first;        // then name A to Z
};
sort(t.begin(), t.end(), better);
for (const auto& [name, wins] : t)
    cout << name << " " << wins << ", ";`, out: "Ash 5, Moss 2, Reeds 2," },
      { h: "When no key will do", p: "Join `{3, 30, 34}` into the largest number. No single value per item tells you the order. But for **two** items it is easy: compare `\"3\" + \"30\"` with `\"30\" + \"3\"`. 330 beats 303, so 3 goes first.\n\nThat is a rule for pairs, and a comparator is just that: keep the numbers as strings and return `a + b > b + a`.", key: "If you can only judge pairs, let the comparator judge pairs." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does a stable sort promise?", o: ["Items with equal keys keep their order", "Sorted input is returned unchanged in O(1)", "The running time is the same every time", "No item moves further than it has to"], why: "Stability is only about ties. It says nothing about speed." },
      { t: "mcq", d: 1, q: "You call `sort` on the **strings** \"10\", \"9\", \"1\" without a comparator. What is the order now?", o: ["1, 10, 9", "1, 9, 10", "10, 9, 1", "9, 10, 1"], why: "Strings are compared letter by letter, and '1' comes before '9'. How long they are matters only if one is the beginning of the other." },
      { t: "mcq", d: 1, q: "Your comparator is called with (a, b) and returns `true`. What does that mean?", o: ["a goes before b", "b goes before a", "a and b are equal", "a and b must be swapped"], why: "Think of `a < b`: it is true exactly when a is smaller, and the smaller one goes first." },
      { t: "mcq", d: 1, q: "Which of these is stable in its usual form? (You meet heap sort at level 77.)", o: ["Merge sort", "Quick sort", "Heap sort", "Selection sort"], why: "On a tie, the merge takes the item from the left half. The other three make long swaps that can carry an item past an equal one." },
      { t: "out", d: 2, q: "What does this print?", code: `using P = pair<string, int>;
bool byAge(const P& a, const P& b) {
    return a.second < b.second;
}
vector<P> d = {{"Moss", 3}, {"Fern", 1}};
d.push_back({"Ash", 3});
d.push_back({"Reed", 1});
stable_sort(d.begin(), d.end(), byAge);
for (const P& x : d) cout << x.first << " ";`, o: ["Fern Reed Moss Ash", "Fern Reed Ash Moss", "Moss Ash Fern Reed", "Ash Fern Moss Reed"], why: "Only the number is compared. `stable_sort` keeps the original order within a tie, so Moss is still in front of Ash." },
      { t: "bug", d: 2, q: "Used by `sort`: highest score first, and ties by name A to Z. Which line is wrong?", code: `using P = pair<string, int>;       // name, score
bool before(const P& a, const P& b) {
    if (a.second != b.second)
        return a.second < b.second;
    return a.first < b.first;
}`, line: 4, fix: `        return a.second > b.second;`, check: `vector<P> v = {{"b", 2}, {"a", 2}, {"c", 9}};
sort(v.begin(), v.end(), before);
assert((v == vector<P>{{"c", 9}, {"a", 2}, {"b", 2}}));`, why: "This puts the lowest score first. Turning the whole result around would fix the scores but spoil the names. Only the score comparison must change." },
      { t: "order", d: 2, q: "Sort (name, age) pairs by age, and by name within the same age, with two sorts in a row.", lines: ["using P = pair<string, int>;", "bool byAge(const P& a, const P& b) {", "    return a.second < b.second;", "}", "void rankDucks(vector<P>& d) {", "    sort(d.begin(), d.end());", "    stable_sort(d.begin(), d.end(), byAge);", "}"], check: `vector<P> d = {{"b", 2}, {"c", 1}, {"a", 2}};
rankDucks(d);
assert((d == vector<P>{{"c", 1}, {"a", 2}, {"b", 2}}));`, why: "The last sort decides. It keeps ties in place, so the names must already be in order when it starts. The plain `sort` compares the pairs by name first." },
      { t: "mcq", d: 2, q: "Sort words by length, and words of the same length alphabetically. What should the comparator return?", o: ["pair(a.size(), a) < pair(b.size(), b)", "pair(a, a.size()) < pair(b, b.size())", "a.size() < b.size() && a < b", "a.size() <= b.size()"], why: "Pairs are compared from left to right: length first, then the word. With `&&`, \"b\" would not go before \"aa\", although it is shorter." },
      { t: "mcq", d: 3, q: "A comparator for `sort` returns `a <= b`. What is the problem?", o: ["Equal items break the rules of sort", "The array comes out in reverse order", "It makes the sort stable, but slow", "It does not compile, `sort` needs `<`"], why: "For equal items it says \"a first\" and \"b first\" at the same time. That is undefined behaviour: `sort` may even read past the end of the array." },
      { t: "mcq", d: 3, q: "Join 3, 30 and 34 into the largest number. How do you decide the order of 3 and 30?", o: ["Compare 330 with 303", "Compare 3 with 30 as numbers", "Compare \"3\" with \"30\" as text", "Compare how many digits they have"], why: "Put them together both ways and see which is larger. As plain text \"30\" is the larger one, yet 30 first would give 303." },
    ],
    code: { title: "Regatta Results", level: "Medium",
      prompt: "The regatta is over. Duck number `i` is called `names[i]`, has `wins[i]` wins and needed `times[i]` seconds. Rank the ducks:\n\n- more wins first\n- if wins are equal, the **smaller** time first\n- if time is equal as well, by name from A to Z\n\nReturn the names, best duck first. Names are different and use lowercase letters only. The three lists have the same length.\n\nExample: names `{\"moss\", \"fern\", \"ash\"}`, wins `{2, 3, 2}`, times `{50, 70, 45}` gives `{\"fern\", \"ash\", \"moss\"}`.\n\nIf you sort one list alone, the others no longer fit to it. So what should you sort?",
      sig: "vector<string> rankDucks(const vector<string>& names, const vector<int>& wins, const vector<int>& times)",
      tests: [{ args: [["moss", "fern", "ash"], [2, 3, 2], [50, 70, 45]], out: ["fern", "ash", "moss"] }, { args: [["b", "a"], [1, 1], [9, 9]], out: ["a", "b"] }, { args: [["x", "y", "z"], [0, 10, 9], [100, 100, 1]], out: ["y", "z", "x"] }, { args: [[], [], []], out: [] }, { args: [["solo"], [0], [0]], out: ["solo"] }, { args: [["c", "b", "a"], [5, 5, 5], [10, 9, 100]], out: ["b", "c", "a"] }, { args: [["reed", "reeds", "ree"], [1, 1, 1], [5, 5, 5]], out: ["ree", "reed", "reeds"] }, { args: [["d", "c", "b", "a"], [2, 2, 3, 1], [3, 3, 9, 1]], out: ["b", "c", "d", "a"] }],
      hints: ["You need one rule that looks at three things, one after the other.", "Sort the **indices** 0 to n - 1. The comparator gets two indices i and j and looks up their wins, times and names. A lambda with `[&]` can see the three lists.", "In the comparator: if wins differ, return wins[i] > wins[j]. If times differ, return times[i] < times[j]. Otherwise return names[i] < names[j]. At the end, turn the sorted indices into names."],
      sol: `vector<string> rankDucks(const vector<string>& names,
                         const vector<int>& wins,
                         const vector<int>& times) {
    vector<int> order(names.size());
    iota(order.begin(), order.end(), 0);  // 0, 1, 2, ...
    sort(order.begin(), order.end(), [&](int i, int j) {
        if (wins[i] != wins[j])
            return wins[i] > wins[j];
        if (times[i] != times[j])
            return times[i] < times[j];
        return names[i] < names[j];
    });
    vector<string> ranked;
    for (int i : order) ranked.push_back(names[i]);
    return ranked;
}`,
      cx: { t: "O(n log n)", s: "O(n)" } },
    side: [{ t: "Largest Number", slug: "largest-number", d: "Medium" }, { t: "Custom Sort String", slug: "custom-sort-string", d: "Medium" }, { t: "Rank Teams by Votes", slug: "rank-teams-by-votes", d: "Medium" }],
  },

  { n: 66,
    goal: "Halve a sorted range until the answer is found, with bounds you can trust.",
    bug: { name: "Infinite Midge", blurb: "Sets lo to mid instead of mid + 1, and looks at the same spot for ever." },
    lesson: [
      { h: "Open the book in the middle", p: "You look for a name in a sorted list of a million. Look at the middle one. If your name comes later, the whole first half is out, half a million names at a single glance. Do the same with the rest.\n\nHow often can you halve a million until one is left? About 20 times. For a billion it is about 30.", key: "Each look halves the range: O(log n)." },
      { h: "The code", p: "`lo` and `hi` are the first and last index that can still hold the target. While that range is not empty, look at its middle and throw away the half that cannot contain the target.", code: `int find(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {                // range not empty
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target)
            lo = mid + 1;  // mid and all before are out
        else
            hi = mid - 1;  // mid and all after are out
    }
    return -1;
}
cout << find({1, 4, 6, 9, 13}, 9) << " "
     << find({1, 4, 6, 9, 13}, 5);`, out: "3 -1" },
      { h: "The promise behind the loop", p: "One sentence stays true all the time: **if the target is in the list, its index is between lo and hi.** Such a promise is called an invariant.\n\nCheck each line against it. May I set `lo = mid + 1`? Yes, because `a[mid]` is too small, and so is everything before it. When the range is empty, the promise says that the target is not there.", key: "If the target exists, it is between lo and hi. Every update must keep that true." },
      { h: "Three classic slips", p: "- `while (lo < hi)` with these bounds skips the last candidate. A list of one item is never looked at.\n- `lo = mid` or `hi = mid` may leave the range as it was. Then the loop never ends.\n- `(lo + hi) / 2` looks harmless, but `lo + hi` can pass the largest `int`, 2,147,483,647. That is undefined behaviour, and in practice mid becomes negative. `lo + (hi - lo) / 2` is the same middle without the large sum.", key: "Write mid = lo + (hi - lo) / 2, always." },
      { h: "When may you use it?", p: "The data must be **sorted** by the thing you search for, and you need fast access to the middle. A vector has that, a linked list does not.\n\nSorting only for one search does not pay: O(n log n) against a plain O(n) scan. For many searches it does.\n\nThe library has it too. `binary_search` tells you only yes or no. `lower_bound` gives you a place, as an iterator: subtract `a.begin()` to get the index. The next level is about it.", code: `vector<int> a = {2, 5, 8, 12};
cout << binary_search(a.begin(), a.end(), 8) << " ";
auto it = lower_bound(a.begin(), a.end(), 8);
cout << it - a.begin();`, out: "1 2" },
    ],
    questions: [
      { t: "num", d: 1, q: "A sorted list has 15 items. How many items does binary search look at in the worst case?", a: 4, why: "After each look 7, then 3, then 1 candidates remain, and the last one is looked at too." },
      { t: "mcq", d: 1, q: "What must be true of the list before you can use binary search?", o: ["It is sorted", "It has no repeated values", "Its length is a power of two", "It holds only positive numbers"], why: "Only sorted order lets you discard a half after looking at a single item." },
      { t: "mcq", d: 1, q: "The list is ascending and `a[mid]` is smaller than the target. What is the next step?", o: ["lo = mid + 1", "hi = mid - 1", "lo = mid - 1", "hi = mid + 1"], why: "mid and everything before it are too small, so the search goes on to the right of mid." },
      { t: "mcq", d: 1, q: "The list grows from 1 million to 2 million items. How many more looks are needed at most?", o: ["1", "2", "20", "1 million"], why: "One more look halves 2 million back to 1 million." },
      { t: "out", d: 2, q: "Which values are looked at? What does this print?", code: `vector<int> a = {2, 5, 8, 12, 16, 23, 38};
int lo = 0, hi = 6, t = 16;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    cout << a[mid] << " ";
    if (a[mid] == t) break;
    if (a[mid] < t) lo = mid + 1;
    else hi = mid - 1;
}`, o: ["12 23 16", "12 16", "12 38 16", "2 12 16"], why: "Index 3 holds 12, too small. The middle of 4 to 6 is index 5 with 23, too large. Only index 4 is left." },
      { t: "bug", d: 2, q: "Should return the index of t, or -1. Which line is wrong?", code: `int find(const vector<int>& a, int t) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        if (a[mid] < t) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`, line: 3, fix: `    while (lo <= hi) {`, check: `assert(find({4}, 4) == 0);
assert(find({1, 3, 5}, 5) == 2);
assert(find({1, 3}, 2) == -1);`, why: "When lo equals hi, one candidate is still unchecked. With `<` the loop gives up before looking at it." },
      { t: "multi", d: 2, q: "The loop is `while (lo <= hi)`. Which updates always make the range smaller? Pick all.", o: ["lo = mid + 1", "hi = mid - 1", "lo = mid", "hi = mid"], n: 2, why: "mid lies inside the range. If you keep it, a range of one item never changes and the loop runs for ever." },
      { t: "mcq", d: 2, q: "You search for 7 in `{1, 3, 5, 9, 11}`. The loop `while (lo <= hi)` ends without a hit. What is lo?", o: ["3, where 7 would be inserted", "2, the last smaller value", "5, just past the end", "0, because nothing was found"], why: "At the end lo is the first index whose value is larger than 7. That is useful, as the next level shows." },
      { t: "mcq", d: 3, q: "Why do C++ programmers write `lo + (hi - lo) / 2` and not `(lo + hi) / 2` ?", o: ["lo + hi may be too large for an int", "It rounds up, not down", "It also works on unsorted arrays", "It saves one comparison per step"], why: "Both forms give the same middle. But the sum can overflow for large bounds, and signed overflow is undefined behaviour." },
      { t: "mcq", d: 3, q: "Why is binary search a poor fit for a sorted **linked list**?", o: ["Reaching the middle means walking there", "A linked list cannot be kept in order", "The nodes cannot be compared by value", "It would only work in a circular list"], why: "The comparisons would be few, but every jump to the middle costs O(n) steps. You need access by index." },
    ],
    code: { title: "Down the Lock Stairs", level: "Easy",
      prompt: "The locks go downhill. `heights` lists their water levels from top to bottom, so the values are strictly **descending**.\n\nFor each level in `wanted`, find the index of the lock with exactly that level, or `-1` if there is none. Return the list of answers.\n\nExample: `heights = {9, 7, 4, 1}`, `wanted = {4, 8}` gives `{2, -1}`.\n\nUp to 200,000 locks and 200,000 wanted levels. Walking down the stairs for each of them is too slow.",
      sig: "vector<int> findLocks(const vector<int>& heights, const vector<int>& wanted)",
      tests: [{ args: [[9, 7, 4, 1], [4, 8]], out: [2, -1] }, { args: [[9, 7, 4, 1], [9, 1]], out: [0, 3] }, { args: [[5], [5, 4, 6]], out: [0, -1, -1] }, { args: [[], [3]], out: [-1] }, { args: [[8, 2], []], out: [] }, { args: [[10, 0, -10], [-10, 0, 10, 5]], out: [2, 1, 0, -1] }, { args: [[6, 5, 4, 3, 2, 1], [6, 5, 4, 3, 2, 1]], out: [0, 1, 2, 3, 4, 5] }, { args: [[100, 50], [50, 50, 100]], out: [1, 1, 0] }, { args: [[3, 2, 1], [0, 4]], out: [-1, -1] }],
      perf: { make: () => { const h = [], w = []; for (let i = 0; i < 200000; i++) { h.push(800000 - 2 * i); w.push(400002 + i); } return [h, w]; }, hash: "1vd13q3cpiu", note: "200,000 locks and 200,000 questions. One full walk per question is billions of steps.",
        slow: `vector<int> findLocks(const vector<int>& h,
                      const vector<int>& wanted) {
    vector<int> out;
    for (int level : wanted) {
        int at = -1;
        for (int i = 0; i < (int)h.size() && at < 0; i++)
            if (h[i] == level) at = i;
        out.push_back(at);
    }
    return out;
}` },
      hints: ["Write a binary search for one wanted level, then call it for each.", "The order is reversed. If the middle value is too large, on which side is the target?", "lo = 0, hi = n - 1. While lo <= hi: if heights[mid] equals the level, return mid. If heights[mid] is larger, go right: lo = mid + 1. Otherwise hi = mid - 1."],
      sol: `int findLevel(const vector<int>& heights, int level) {
    int lo = 0, hi = (int)heights.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (heights[mid] == level) return mid;
        if (heights[mid] > level)
            lo = mid + 1;      // smaller levels are right
        else
            hi = mid - 1;
    }
    return -1;
}

vector<int> findLocks(const vector<int>& heights,
                      const vector<int>& wanted) {
    vector<int> out;
    for (int level : wanted)
        out.push_back(findLevel(heights, level));
    return out;
}`,
      cx: { t: "O(q log n) for q wanted levels", s: "O(1) besides the result" } },
    side: [{ t: "Binary Search", slug: "binary-search", d: "Easy" }, { t: "Guess Number Higher or Lower", slug: "guess-number-higher-or-lower", d: "Easy" }, { t: "Search a 2D Matrix", slug: "search-a-2d-matrix", d: "Medium" }],
  },

  { n: 67,
    goal: "Find the first place where a condition turns true, and count with two such borders.",
    bug: { name: "Any-Match Ant", blurb: "Finds a 7, any 7, and proudly calls it the first one." },
    lesson: [
      { h: "The border between no and yes", p: "In `{1, 3, 3, 3, 8}`, plain binary search for 3 may return any of the three. Usually you want the first one, or the place just after the last one.\n\nChange the question. For each item ask \"is it at least 3?\" The answers are no, yes, yes, yes, yes. In a sorted list they always look like that: first all no, then all yes. You search for the **first yes**.", key: "Do not search for a value. Search for the first yes." },
      { h: "Lower bound", p: "The lower bound of t is the first index with `a[i] >= t`. If there is none, it is `a.size()`, so `hi` starts there. When `mid` says yes, it may be the answer itself, so keep it: `hi = mid`.", code: `int lowerBound(const vector<int>& a, int t) {
    int lo = 0, hi = a.size();  // answer is in lo..hi
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= t)
            hi = mid;      // yes: mid or something before
        else
            lo = mid + 1;  // no: something after mid
    }
    return lo;
}
cout << lowerBound({1, 3, 3, 3, 8}, 3) << " "
     << lowerBound({1, 3, 3, 3, 8}, 9);`, out: "1 5" },
      { h: "Upper bound, and the library", p: "The upper bound of t is the first index with `a[i] > t`. Only one character in the test changes. The two borders enclose all copies of t.\n\nThe library has both. `lower_bound` and `upper_bound` return an **iterator**; subtract `a.begin()` for the index. On a `set` or `map` write `s.lower_bound(t)`: the free function would have to walk there step by step.", key: "Number of copies of t = upper bound - lower bound.", code: `vector<int> a = {1, 3, 3, 3, 8};
auto lo = lower_bound(a.begin(), a.end(), 3);
auto hi = upper_bound(a.begin(), a.end(), 3);
cout << lo - a.begin() << " to " << hi - a.begin()
     << ": " << hi - lo << " copies";`, out: "1 to 4: 3 copies" },
      { h: "Four questions, two borders", p: "- first value >= t: `lower(t)`\n- first value > t: `upper(t)`\n- last value <= t: `upper(t) - 1`\n- last value < t: `lower(t) - 1`\n\nAlways check the ends. The result can be `a.size()`, where there is nothing to read, or -1. Both are undefined behaviour as an index. With the library the same traps are called `a.end()`, which you must never read with `*`, and `a.begin()`, before which there is nothing.", key: "Before you read a[i] or *it, check that there is something to read." },
      { h: "Why this loop ends", p: "With `lo < hi` and rounding down, `mid` is always smaller than `hi`. So `hi = mid` really shrinks the range, and so does `lo = mid + 1`.\n\n`lo = mid` would not: with two candidates left, `mid` equals `lo` and nothing changes. If you ever need `lo = mid`, round up: `lo + (hi - lo + 1) / 2`." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "The lower bound of t in a sorted list is the first index i with", o: ["a[i] >= t", "a[i] > t", "a[i] <= t", "a[i] == t"], why: "At least t. If t is missing, it gives the place where t would be inserted. `>` is the upper bound." },
      { t: "num", d: 1, q: "What is the index of the **upper** bound of 4 in `{2, 4, 4, 9, 9}` ?", a: 3, why: "The first value above 4 is the 9 at index 3." },
      { t: "mcq", d: 1, q: "Every value in the vector is smaller than t. What does `lower_bound(a.begin(), a.end(), t)` return?", o: ["a.end()", "a.end() - 1", "-1, as t is missing", "a.begin()"], why: "There is no yes, so the border is after the last item. Reading `*a.end()` is undefined behaviour, so compare with `a.end()` first." },
      { t: "mcq", d: 1, q: "How do you count the copies of t in a sorted vector in O(log n)?", o: ["Upper bound minus lower bound", "Lower bound minus upper bound", "Upper bound plus one", "Find one copy, then walk both ways"], why: "The copies fill exactly the range between the two borders. Walking takes O(n) if there are many copies." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {2, 4, 4, 4, 7, 9};
auto b = a.begin(), e = a.end();
cout << lower_bound(b, e, 4) - b << " ";
cout << upper_bound(b, e, 4) - b << " ";
cout << lower_bound(b, e, 5) - b;`, o: ["1 4 4", "1 3 4", "2 4 5", "1 4 5"], why: "The 4s are at indices 1 to 3, so the right border is 4. A 5 would go in front of the 7, which is index 4 as well." },
      { t: "bug", d: 2, q: "Should return the first index with a[i] >= t. Which line is wrong?", code: `int lower(const vector<int>& a, int t) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < t) lo = mid + 1;
        else hi = mid - 1;
    }
    return lo;
}`, line: 6, fix: `        else hi = mid;`, check: `assert(lower({1, 3, 5}, 3) == 1);
assert(lower({1, 3, 3, 8}, 3) == 1);
assert(lower({1, 2}, 9) == 2);`, why: "a[mid] is large enough, so mid itself may be the answer. With `mid - 1` you throw it away." },
      { t: "order", d: 2, q: "Rebuild the upper bound: the first index with a[i] > t.", lines: ["int upper(const vector<int>& a, int t) {", "    int lo = 0, hi = a.size();", "    while (lo < hi) {", "        int mid = lo + (hi - lo) / 2;", "        if (a[mid] <= t) lo = mid + 1;", "        else hi = mid; }", "    return lo;", "}"], check: `assert(upper({1, 3, 3, 8}, 3) == 3);
assert(upper({1, 3}, 9) == 2);
assert(upper({}, 1) == 0);
assert(upper({5}, 1) == 0);`, why: "Values up to t are a no, so the border is further right. Otherwise mid may be the border itself." },
      { t: "mcq", d: 2, q: "Why does `hi` start at `a.size()` and not at `a.size() - 1` ?", o: ["The border may be after the last item", "The loop then needs one step less", "a[a.size()] holds the largest value", "Otherwise mid could become negative"], why: "If all values are too small, the answer is `a.size()`, and it must be inside the range you search. `a[a.size()]` itself is never read, because mid stays below hi." },
      { t: "mcq", d: 3, q: "The loop is `while (lo < hi)` with `mid = lo + (hi - lo) / 2`. Which update can run for ever?", o: ["lo = mid", "hi = mid", "lo = mid + 1", "hi = mid - 1"], why: "With lo = 4 and hi = 5, mid is 4 and `lo = mid` changes nothing. `hi = mid` is safe, because mid is always below hi." },
      { t: "mcq", d: 3, q: "You need the index of the **last** value that is at most t. Which expression gives it?", o: ["upper(t) - 1", "lower(t) - 1", "upper(t)", "lower(t)"], why: "The upper bound is the first value above t, so the one before it is the last that is not. The result is -1 if there is no such value." },
    ],
    code: { title: "Between the Marks", level: "Medium",
      prompt: "Water levels were measured all year and sorted: `levels` is ascending and may contain repeats.\n\nEach entry in `ranges` is a pair `{low, high}` with `low <= high`. For each pair, count how many levels lie between them, **both ends included**. Return the list of counts.\n\nExample: `levels = {1, 2, 2, 5, 8}`, `ranges = {{2, 5}, {6, 7}}` gives `{3, 0}`.\n\nUp to 200,000 levels and 200,000 ranges, so counting one by one is too slow.",
      sig: "vector<int> countBetween(const vector<int>& levels, const vector<pair<int, int>>& ranges)",
      tests: [{ args: [[1, 2, 2, 5, 8], [[2, 5], [6, 7]]], out: [3, 0] }, { args: [[4, 4, 4], [[4, 4], [0, 3], [5, 9]]], out: [3, 0, 0] }, { args: [[1, 3, 5], [[0, 10]]], out: [3] }, { args: [[], [[1, 2]]], out: [0] }, { args: [[7], []], out: [] }, { args: [[-5, -2, 0, 3], [[-5, -2], [-1, 1], [-9, -6]]], out: [2, 1, 0] }, { args: [[1, 2, 3, 4, 5], [[1, 1], [5, 5], [2, 4]]], out: [1, 1, 3] }, { args: [[0, 0, 1, 1, 1, 2], [[1, 1], [0, 1], [1, 2]]], out: [3, 5, 4] }],
      perf: { make: () => { const a = [], r = []; for (let i = 0; i < 200000; i++) { a.push(Math.floor(i / 3)); r.push([i % 1000, 60000 + (i % 1000)]); } return [a, r]; }, hash: "v39d8k2pkl", note: "200,000 levels and 200,000 wide ranges. Walking through each range is billions of steps.",
        slow: `vector<int> countBetween(const vector<int>& levels,
        const vector<pair<int, int>>& ranges) {
    vector<int> out;
    for (auto [low, high] : ranges) {
        int found = 0;
        for (int x : levels)
            if (x >= low && x <= high) found++;
        out.push_back(found);
    }
    return out;
}` },
      hints: ["All levels of a range stand side by side. You need only the two borders.", "The first level >= low and the first level > high. The count is their difference.", "Write lower(t) and upper(t) as binary searches with hi = levels.size(), or use `lower_bound` and `upper_bound`. The answer for each range is upper(high) - lower(low)."],
      sol: `vector<int> countBetween(const vector<int>& levels,
        const vector<pair<int, int>>& ranges) {
    auto b = levels.begin(), e = levels.end();
    vector<int> out;
    for (auto [low, high] : ranges) {
        auto first = lower_bound(b, e, low);   // >= low
        auto last = upper_bound(b, e, high);   // > high
        out.push_back(last - first);
    }
    return out;
}`,
      cx: { t: "O(q log n) for q ranges", s: "O(1) besides the result" } },
    side: [{ t: "Search Insert Position", slug: "search-insert-position", d: "Easy" }, { t: "Find First and Last Position of Element in Sorted Array", slug: "find-first-and-last-position-of-element-in-sorted-array", d: "Medium" }, { t: "Find Smallest Letter Greater Than Target", slug: "find-smallest-letter-greater-than-target", d: "Easy" }],
  },

  { n: 68,
    goal: "Halve lists that are not fully sorted by asking which side you can be sure about.",
    bug: { name: "Dizzy Dung Beetle", blurb: "Rolls the sorted array round, then searches it as if nothing had turned." },
    lesson: [
      { h: "A sorted list with a turn in it", p: "Take `{1, 3, 4, 6, 8}` and move some items from the front to the back: `{6, 8, 1, 3, 4}`. The list is **rotated**. It consists of two sorted runs, and every value of the first run is larger than every value of the second.\n\nPlain binary search goes wrong here. But all that halving needs is one question whose answer rules out a half. We only have to find a better question." },
      { h: "Where is the smallest?", p: "Compare the middle with the **last** item of the range. If `a[mid] > a[hi]`, the turn is somewhere to the right of mid, and so is the smallest value. Otherwise the part from mid to hi is in order, so the smallest is mid itself or to its left.", key: "Compare with the right end: a[mid] > a[hi] means the smallest is to the right.", code: `int indexOfMin(const vector<int>& a) {   // no repeats
    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi])
            lo = mid + 1;    // the turn is right of mid
        else
            hi = mid;        // mid may be the smallest
    }
    return lo;
}
cout << indexOfMin({6, 8, 1, 3, 4});`, out: "2" },
      { h: "Searching for a value", p: "Cut a rotated list anywhere, and **at least one half is sorted**. For the sorted half you can tell at once whether the target is inside, by looking at its two ends. If it is, go there. If not, go to the other half.\n\nMathematicians write `a <= t < b`. C++ compiles that, but it means something else. Write two comparisons with `&&`.", key: "One half is always sorted. Ask that half.", code: `int find(const vector<int>& a, int t) {   // no repeats
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        if (a[lo] <= a[mid]) {     // left half is sorted
            if (a[lo] <= t && t < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                   // right half is sorted
            if (a[mid] < t && t <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
cout << find({6, 8, 1, 3, 4}, 3);`, out: "3" },
      { h: "Peaks: walk uphill", p: "A **peak** is an item larger than its neighbours, where the outside counts as endlessly low. No two neighbours are equal, but the list need not be sorted at all.\n\nLook at mid and its right neighbour. If the neighbour is larger, you are on a slope that rises to the right. Uphill there must be a peak, because the slope either turns down or runs into the border. So go uphill and ignore the other half. It may contain peaks too, but you need only one.", key: "You do not need sorted data, only a half that surely holds an answer." },
      { h: "Repeats spoil it", p: "With `{2, 2, 2, 0, 2}` the middle equals both ends. Is the turn left or right? You cannot know. All you can do is drop one item, `hi--`, and look again.\n\nMost inputs are still fast, but the worst case becomes O(n). Always ask whether values can repeat." },
    ],
    questions: [
      { t: "num", d: 1, q: "`{7, 9, 12, 1, 4}` is a sorted list that was rotated. At which index is the smallest value?", a: 3, why: "The first run is 7, 9, 12. The second one starts with the smallest value, 1, at index 3." },
      { t: "mcq", d: 1, q: "You cut a rotated sorted list (no repeats) at mid. Which half is sorted?", o: ["At least one of the two", "Always the left one", "Always the right one", "Neither, unless it was not rotated"], why: "There is only one turn, so it cannot be in both halves. The half without it is in order." },
      { t: "mcq", d: 1, q: "What is a peak in a list in which no two neighbours are equal?", o: ["An item larger than its neighbours", "Only the largest item of the list", "An item larger than one neighbour", "The last item before the list ends"], why: "There may be several peaks. The largest item is always one of them." },
      { t: "mcq", d: 1, q: "No two neighbours are equal. You look for a peak and see `a[mid] < a[mid + 1]`. Where do you go on?", o: ["Right, where it goes up", "Left, where it goes down", "Nowhere, mid is a peak", "Both ways, to be safe"], why: "To the right the values rise at first, so a peak must come there before the end." },
      { t: "out", d: 2, q: "Search for the smallest value. What does this print?", code: `vector<int> a = {5, 8, 11, 13, 2, 3};
int lo = 0, hi = 5;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    cout << mid << " ";
    if (a[mid] > a[hi]) lo = mid + 1;
    else hi = mid;
}
cout << "-> " << lo;`, o: ["2 4 3 -> 4", "2 4 -> 4", "2 3 4 -> 4", "2 1 0 -> 0"], why: "11 > 3 sends it right. 2 is not above 3, so hi becomes 4. 13 > 2 sends it right again, to index 4." },
      { t: "bug", d: 2, q: "Should return the smallest value of a rotated sorted list without repeats. Which line is wrong?", code: `int smallest(const vector<int>& a) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[lo]) lo = mid + 1;
        else hi = mid;
    }
    return a[lo];
}`, line: 5, fix: `        if (a[mid] > a[hi]) lo = mid + 1;`, check: `assert(smallest({1, 2, 3}) == 1);
assert(smallest({4, 5, 1, 2, 3}) == 1);
assert(smallest({2, 1}) == 1);`, why: "In a list that is not rotated, a[mid] > a[lo] is true although the smallest value is on the left. Only the right end tells you where the turn is." },
      { t: "order", d: 2, q: "No two neighbours are equal. Rebuild the search for the index of some peak.", lines: ["int peak(const vector<int>& a) {", "    int lo = 0, hi = (int)a.size() - 1;", "    while (lo < hi) {", "        int mid = lo + (hi - lo) / 2;", "        if (a[mid] < a[mid + 1]) lo = mid + 1;", "        else hi = mid; }", "    return lo;", "}"], check: `assert(peak({1, 2, 3, 1}) == 2);
assert(peak({5, 4, 3}) == 0);
assert(peak({1, 2}) == 1);
assert(peak({9}) == 0);`, why: "If it rises after mid, mid is no peak and the range starts after it. If it falls, mid may be the peak itself. `a[mid + 1]` is safe, because mid stays below hi." },
      { t: "mcq", d: 2, q: "`a = {6, 8, 9, 1, 3}`, lo = 0, hi = 4, mid = 2. The target is 7. Which half do you keep?", o: ["Left: it is sorted and 7 fits in", "Right: 7 is larger than 3", "Right: it contains the turn", "Left: it is always tried first"], why: "6 to 9 is in order, and 7 lies between its ends. It is not there in the end, but it could not be anywhere else." },
      { t: "mcq", d: 3, q: "Searching a rotated list with repeats, such as `{2, 2, 2, 0, 2}`, is O(n) at worst. Why?", o: ["Equal ends hide where the turn is", "Equal values must all be counted", "The list has more than one turn", "mid can no longer be computed"], why: "If a[lo], a[mid] and a[hi] are equal, both halves are possible. You can discard only one item, not half of them." },
      { t: "mcq", d: 3, q: "No two neighbours are equal, but the list is **not sorted**. How can a peak be found in O(log n)?", o: ["Going uphill always leads to a peak", "Every range has its peak in the middle", "The list is sorted while searching", "Both halves are searched together"], why: "You do not find all peaks or the highest one. But the uphill half surely contains one, and that is enough to discard the other." },
    ],
    code: { title: "The Turned Gauge", level: "Medium",
      prompt: "The marks on a round gauge were once in ascending order. Then the ring was turned, so `marks` is now a **rotated** ascending list without repeats, for example `{6, 8, 1, 3, 4}`. It may also be turned by zero places.\n\nFor each value in `wanted`, return the index of that mark, or `-1` if it does not exist. Return all answers in a list.\n\nExample: `wanted = {1, 5}` gives `{2, -1}`.\n\nUp to 200,000 marks and 200,000 wanted values, so scanning the ring for each one is too slow.",
      sig: "vector<int> findMarks(const vector<int>& marks, const vector<int>& wanted)",
      tests: [{ args: [[6, 8, 1, 3, 4], [1, 5]], out: [2, -1] }, { args: [[6, 8, 1, 3, 4], [6, 4, 8]], out: [0, 4, 1] }, { args: [[1, 2, 3], [3, 1, 0]], out: [2, 0, -1] }, { args: [[], [1]], out: [-1] }, { args: [[5], [5, 6]], out: [0, -1] }, { args: [[2, 1], [1, 2]], out: [1, 0] }, { args: [[9, 1, 2, 3, 4, 5, 6], [9, 6, 1, 10]], out: [0, 6, 1, -1] }, { args: [[3, 4, 5, 6, 7, 1], [1, 7, 3]], out: [5, 4, 0] }, { args: [[0, 7, -8, -3], [-3, -8, 7, 0, -1]], out: [3, 2, 1, 0, -1] }],
      perf: { make: () => { const n = 200000, a = [], w = []; for (let i = 0; i < n; i++) { a.push(2 * ((i + 80000) % n)); w.push((i * 7) % (2 * n)); } return [a, w]; }, hash: "iq5liltnr8", note: "200,000 marks and 200,000 questions. One scan per question is far too slow.",
        slow: `vector<int> findMarks(const vector<int>& marks,
                      const vector<int>& wanted) {
    vector<int> out;
    for (int t : wanted) {
        int at = -1;
        for (int i = 0; i < (int)marks.size() && at < 0; i++)
            if (marks[i] == t) at = i;
        out.push_back(at);
    }
    return out;
}` },
      hints: ["Look at the middle. At least one of the two halves is in ascending order. How can you tell which?", "If marks[lo] <= marks[mid], the left half is sorted. Is the wanted value between its ends?", "Left sorted: if marks[lo] <= t and t < marks[mid], then hi = mid - 1, else lo = mid + 1. Right sorted: if marks[mid] < t and t <= marks[hi], then lo = mid + 1, else hi = mid - 1."],
      sol: `int findMark(const vector<int>& a, int t) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        bool goLeft;
        if (a[lo] <= a[mid])      // left half is sorted
            goLeft = a[lo] <= t && t < a[mid];
        else                      // right half is sorted
            goLeft = !(a[mid] < t && t <= a[hi]);
        if (goLeft) hi = mid - 1;
        else lo = mid + 1;
    }
    return -1;
}

vector<int> findMarks(const vector<int>& marks,
                      const vector<int>& wanted) {
    vector<int> out;
    for (int t : wanted)
        out.push_back(findMark(marks, t));
    return out;
}`,
      cx: { t: "O(q log n) for q wanted values", s: "O(1) besides the result" } },
    side: [{ t: "Search in Rotated Sorted Array", slug: "search-in-rotated-sorted-array", d: "Medium" }, { t: "Find Minimum in Rotated Sorted Array", slug: "find-minimum-in-rotated-sorted-array", d: "Medium" }, { t: "Find Peak Element", slug: "find-peak-element", d: "Medium" }],
  },

  { n: 69,
    goal: "Guess the answer, check the guess in one pass, and halve the range of guesses.",
    bug: { name: "Guesswork Grub", blurb: "Tries every speed from 1 upwards. The answer is 900 million." },
    lesson: [
      { h: "Turn the question around", p: "A duck must eat several piles of seeds in `h` hours. Each hour it picks one pile and eats up to `s` seeds from it. What is the **slowest** speed that is fast enough?\n\nComputing s directly is hard. Checking a guess is easy: for a speed s, add up the hours for each pile and compare with h. When checking is easier than finding, search among the **answers**." },
      { h: "No, no, no, yes, yes, yes", p: "If speed 6 is fast enough, then 7 is as well. If 3 is too slow, so is 2. Line up all speeds and the checks read: no, no, no, yes, yes, yes.\n\nThat is the picture from the lower bound. You search for the first yes, only now the list is not in memory. You compute each entry when you look at it.", key: "If a yes stays a yes when the guess grows, you can binary search the guess." },
      { h: "The template", p: "Pick a range that surely contains the answer. Write a function that checks one guess. Then find the first yes.\n\n`p / s` rounds **down** in C++, but a half-eaten pile costs a whole hour. `(p + s - 1) / s` rounds up. And the sum of all hours can be huge for a slow guess: use `long long`.", code: `bool fastEnough(const vector<int>& piles, int h, int s) {
    long long hours = 0;
    for (int p : piles) hours += (p + s - 1) / s;
    return hours <= h;
}
int slowestSpeed(const vector<int>& piles, int h) {
    int lo = 1, hi = 1;           // h >= number of piles
    for (int p : piles) hi = max(hi, p);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (fastEnough(piles, h, mid))
            hi = mid;             // works, try slower
        else
            lo = mid + 1;         // too slow
    }
    return lo;
}
cout << slowestSpeed({5, 9, 12}, 6);`, out: "5" },
      { h: "Choosing the range, counting the cost", p: "`lo` is the smallest guess that makes sense, `hi` one that surely works. If boats must carry loads that cannot be split, no boat may be smaller than the heaviest load, and a boat for the total always works. A range that is too wide costs only a few extra steps.\n\nWith n items and M possible answers, each check is O(n) and there are log M of them: **O(n log M)**. Even a billion answers need only 30 checks.", key: "Cost = one check * log(size of the range)." },
      { h: "Looking for the largest yes", p: "Some questions run the other way: yes, yes, yes, no, no. *How long can k equal pieces of rope be?* Short pieces work, long ones do not, and you want the **last** yes.\n\nNow a yes means `lo = mid`, and mid must be rounded **up**, or the loop gets stuck with two guesses left.", code: `int longest(const vector<int>& ropes, int k) {
    int lo = 0, hi = 0;
    for (int r : ropes) hi = max(hi, r);
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;    // round up
        long long pieces = 0;
        for (int r : ropes) pieces += r / mid;
        if (pieces >= k) lo = mid;    // works, try longer
        else hi = mid - 1;
    }
    return lo;
}
cout << longest({8, 5, 9}, 4);`, out: "4" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You want the **smallest** x that works. What makes a binary search over x possible?", o: ["If x works, every larger x works", "If x works, every smaller x works", "The input list is already sorted", "Exactly one value of x works"], why: "Then the checks read no, no, yes, yes, and there is one border to find. The input itself need not be sorted." },
      { t: "num", d: 1, q: "The answer is a whole number from 1 to 1,000. How many checks does binary search need at most?", a: 10, why: "Ten halvings are enough for up to 2^10 = 1,024 candidates." },
      { t: "mcq", d: 1, q: "`while (lo < hi)`, and you want the smallest guess that works. The guess mid works. What next?", o: ["hi = mid", "lo = mid + 1", "lo = mid", "return mid"], why: "mid may be the answer, but a smaller one might work too. So keep mid as the upper end." },
      { t: "mcq", d: 1, q: "Loads go into k boats of equal size, no load is split. Which boat size is **always** enough?", o: ["The total of all loads", "The heaviest single load", "The average of the loads", "The total divided by k"], why: "Then everything fits in one boat. The heaviest load is the lower end of the range, not the upper." },
      { t: "num", d: 2, q: "What does this print?", code: `int up(int p, int s) { return (p + s - 1) / s; }
int hours(int s) {
    return up(3, s) + up(6, s) + up(7, s) + up(11, s);
}
int lo = 1, hi = 11;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (hours(mid) <= 8) hi = mid; else lo = mid + 1;
}
cout << lo;`, a: 4, run: true, why: "Speed 4 takes 1 + 2 + 2 + 3 = 8 hours, just in time. Speed 3 takes 1 + 2 + 3 + 4 = 10." },
      { t: "bug", d: 2, q: "Loads stay in order, and a boat holds up to cap. Should count the boats. Which line is wrong?", code: `int boatsNeeded(const vector<int>& loads, int cap) {
    int boats = 1, room = cap;
    for (int w : loads) {
        if (w > room) {
            boats++;
            room = 0; }
        room -= w;
    }
    return boats;
}`, line: 6, fix: `            room = cap; }`, check: `assert(boatsNeeded({3, 3, 3, 3}, 6) == 2);
assert(boatsNeeded({5}, 5) == 1);
assert(boatsNeeded({4, 4, 4, 4}, 8) == 2);`, why: "A new boat is empty, so it has room for a full `cap`. The load that did not fit is then subtracted from that." },
      { t: "order", d: 2, q: "Rebuild the whole-number square root: the largest r with r * r <= n.", lines: ["int root(int n) {", "    long long lo = 0, hi = n;", "    while (lo < hi) {", "        long long mid = (lo + hi + 1) / 2;", "        if (mid * mid <= n) lo = mid;", "        else hi = mid - 1; }", "    return lo;", "}"], check: `assert(root(0) == 0 && root(1) == 1 && root(3) == 1);
assert(root(4) == 2 && root(24) == 4 && root(25) == 5);
assert(root(2147483647) == 46340);`, why: "This looks for the last yes. A guess that works is kept with `lo = mid`, so mid has to be rounded up. `long long`, because mid * mid soon passes the range of an int." },
      { t: "mcq", d: 2, q: "You search for the **largest** x that works and use `lo = mid`. Why must mid be rounded up?", o: ["With two left, rounding down gives lo", "Rounding down skips the correct answer", "Rounding down makes mid negative", "The largest x is always an even number"], why: "With lo = 4 and hi = 5, rounding down gives mid = 4, and `lo = 4` changes nothing: an endless loop." },
      { t: "mcq", d: 3, q: "There are n items and M possible answers. One check walks over all items. What is the total time?", o: ["O(n log M)", "O(M log n)", "O(n * M)", "O(log n * log M)"], why: "log M guesses, and each one costs a pass of O(n)." },
      { t: "mcq", d: 3, q: "Which question does **not** allow a binary search over x?", o: ["Is there a pair with sum exactly x?", "Do all loads fit in 3 boats of size x?", "Can we finish in time at speed x?", "Can 3 ducks sit at least x apart?"], why: "Sums can exist for 5 and 9 but not for 7, so there is no single border. In the others, the answer changes only once as x grows." },
    ],
    code: { title: "The Smallest Barge", level: "Medium",
      prompt: "Goods must go down the canal **in the given order**. `loads[i]` is the weight of crate `i`. One barge makes `trips` trips. On each trip it takes the next crates in the row, as many as you like, up to its capacity. Crates cannot be split.\n\nReturn the **smallest capacity** with which everything is moved in at most `trips` trips.\n\nExample: `{4, 2, 3, 5, 1}` with 2 trips needs capacity 9: first 4 + 2 + 3, then 5 + 1.\n\n`trips` is at least 1. Up to 50,000 crates, weights from 1 to 1,000. No crates need capacity 0.",
      sig: "int smallestBarge(const vector<int>& loads, int trips)",
      tests: [{ args: [[4, 2, 3, 5, 1], 2], out: 9 }, { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], out: 15 }, { args: [[3, 2, 2, 4, 1, 4], 3], out: 6 }, { args: [[7], 1], out: 7 }, { args: [[], 2], out: 0 }, { args: [[5, 5, 5], 1], out: 15 }, { args: [[5, 5, 5], 3], out: 5 }, { args: [[1, 9, 1], 10], out: 9 }, { args: [[10, 1, 1, 1, 10], 2], out: 12 }, { args: [[2, 2, 2, 2, 2], 2], out: 6 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 50000; i++) a.push(1 + (i * 37) % 1000); return [a, 7]; }, out: 3575170, note: "50,000 crates and an answer in the millions. Trying one capacity after another never gets there.",
        slow: `int smallestBarge(const vector<int>& loads, int trips) {
    int cap = 0;
    for (int w : loads) cap = max(cap, w);
    for (;; cap++) {
        int count = 1, room = cap;
        for (int w : loads) {
            if (w > room) { count++; room = cap; }
            room -= w;
        }
        if (count <= trips) return cap;
    }
}` },
      hints: ["If someone tells you a capacity, how do you check in one pass whether it is enough?", "If a capacity is enough, every larger one is too. The answer lies between the heaviest crate and the total weight.", "lo = heaviest crate, hi = total. While lo < hi: count the trips for mid by filling the barge greedily. If the count is <= trips, hi = mid, else lo = mid + 1."],
      sol: `// fills each trip as far as possible
int tripsFor(const vector<int>& loads, int cap) {
    int count = 1, room = cap;
    for (int w : loads) {
        if (w > room) {
            count++;
            room = cap;
        }
        room -= w;
    }
    return count;
}

int smallestBarge(const vector<int>& loads, int trips) {
    int lo = 0, hi = 0;         // heaviest crate, total
    for (int w : loads) {
        lo = max(lo, w);
        hi += w;
    }
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (tripsFor(loads, mid) <= trips)
            hi = mid;           // enough, try smaller
        else
            lo = mid + 1;
    }
    return lo;
}`,
      cx: { t: "O(n log S), S = total weight", s: "O(1)" } },
    side: [{ t: "Koko Eating Bananas", slug: "koko-eating-bananas", d: "Medium" }, { t: "Capacity To Ship Packages Within D Days", slug: "capacity-to-ship-packages-within-d-days", d: "Medium" }, { t: "Split Array Largest Sum", slug: "split-array-largest-sum", d: "Hard" }],
  },

  { n: 70,
    goal: "Choose the right sort, then let order do the searching for you.",
    bug: { name: "The Shuffler", blurb: "A mantis that mixes everything you put in order. Sort it out before it strikes." },
    lesson: [
      { h: "Which sort, and do you need one?", p: "- The default: `sort`. Always O(n log n), but ties may change places.\n- Ties must keep their order: `stable_sort`, a **merge sort**. Merge sort also suits linked lists.\n- Small whole-number keys: **counting** or **radix** sort.\n- Tiny or almost sorted: **insertion sort**.\n- Only the k-th item: **quickselect**, in the library `nth_element`.\n\nThen ask why you sort at all. Usually it is because order makes the *next* step easy.", key: "Sorting is rarely the goal. It prepares the next step." },
      { h: "What order gives you", p: "Once the data is sorted, these become cheap:\n\n- find a value or a border: **binary search**, `lower_bound`, O(log n)\n- pairs with a given sum or distance: **two pointers**, O(n)\n- repeats and closest values: they are **neighbours**\n- overlapping intervals: sort by start and sweep once\n\nIf your idea compares every pair, try sorting first. O(n log n) for the sort plus O(n) for the sweep beats O(n²)." },
      { h: "Search the answer", p: "Watch for *the smallest x such that*, *the largest x such that*, *minimise the maximum*. Ask two things:\n\n- Can I **check** a given x quickly?\n- Does the check change only once from no to yes as x grows?\n\nIf both are true, binary search over x. The hardest problems combine it all: sort, guess an answer, and check the guess with two pointers.", key: "Sort, guess, check with two pointers: three easy tools make one strong one." },
      { h: "Where C++ bites", p: "- A comparator is a strict `<` or `>`. Never `<=`.\n- `lo + (hi - lo) / 2`, because `lo + hi` can overflow.\n- `lower_bound` may return `end()`. Check before you read.\n- `a.size() - 1` on an empty vector is a huge number: write `(int)a.size() - 1`.\n- Counts of pairs grow like n². Use `long long`.", key: "Most wrong sorts and searches fail at the ends: empty input, one item, all items equal." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You need O(n log n) guaranteed, and equal items must keep their order. Which sort? (Heap sort: you meet it at level 77.)", o: ["Merge sort", "Quick sort", "Heap sort", "Selection sort"], why: "Quick sort can be quadratic, heap sort is not stable, and selection sort is neither fast nor stable. In C++ you call `stable_sort`." },
      { t: "mcq", d: 1, q: "The vector is sorted and you search it for one value. Which tool do you use?", o: ["Binary search", "Quickselect", "Counting sort", "A scan from the front"], why: "O(log n) without any preparation. A scan works too, but it wastes the order." },
      { t: "num", d: 1, q: "How many times must you halve 64 items until 1 is left?", a: 6, why: "64, 32, 16, 8, 4, 2, 1: that is log₂ 64 = 6." },
      { t: "mcq", d: 1, q: "What does quickselect find?", o: ["The k-th smallest item", "The most common item", "The first repeated item", "The longest sorted run"], why: "It partitions like quick sort but follows only the side that contains position k. The library calls it `nth_element`." },
      { t: "mcq", d: 1, q: "A million whole numbers lie between 0 and 100. Which sort is fastest?", o: ["Counting sort", "Merge sort", "Quick sort", "Insertion sort"], why: "101 counters and two simple passes. The others compare items again and again." },
      { t: "out", d: 2, q: "What does this print?", code: `bool before(const string& a, const string& b) {
    if (a.size() != b.size()) return a.size() > b.size();
    return a < b;
}
vector<string> w{"pond", "eel", "duck", "log", "river"};
sort(w.begin(), w.end(), before);
for (const string& s : w) cout << s << " ";`, o: ["river duck pond eel log", "river pond duck eel log", "eel log duck pond river", "duck eel log pond river"], why: "The `>` puts the longest word first. Words of the same length are in alphabetical order." },
      { t: "bug", d: 2, q: "Should join overlapping intervals {start, end}. Which line is wrong?", code: `vector<vector<int>> join(vector<vector<int>> v) {
    sort(v.begin(), v.end());
    vector<vector<int>> out;
    for (const auto& x : v)
        if (!out.empty() && x[0] <= out.back()[1])
            out.back()[1] = x[1];
        else
            out.push_back(x);
    return out;
}`, line: 6, fix: `            out.back()[1] = max(out.back()[1], x[1]);`, check: `using V = vector<vector<int>>;
assert((join({{1, 9}, {2, 3}}) == V{vector<int>{1, 9}}));
assert((join({{5, 6}, {1, 3}, {2, 4}}) == V{{1, 4}, {5, 6}}));`, why: "The new interval may lie completely inside the last one. Then its end is smaller, and the joined interval must not shrink." },
      { t: "order", d: 2, q: "Versions 1 to n: from some version on, all are bad. Rebuild the search for the first bad one.", lines: ["int firstBad(function<bool(int)> isBad, int n) {", "    int lo = 1, hi = n;", "    while (lo < hi) {", "        int mid = lo + (hi - lo) / 2;", "        if (isBad(mid)) hi = mid;", "        else lo = mid + 1; }", "    return lo;", "}"], check: `for (int bad = 1; bad <= 7; bad++)
    assert(firstBad([&](int v) { return v >= bad; }, 7) == bad);`, why: "A bad version may be the first one, so keep it. A good one and everything before it can go." },
      { t: "num", d: 2, q: "How many inversions (a larger value before a smaller one) are in `{2, 5, 1, 4, 3}` ?", a: 5, why: "2-1, 5-1, 5-4, 5-3 and 4-3." },
      { t: "mcq", d: 2, q: "In a sorted vector the lower bound of 9 is index 4, and a[4] is 11. What do you know?", o: ["9 is not in the vector", "9 is at index 3", "The vector holds four 9s", "11 is the largest value"], why: "Index 4 is the first value that is at least 9. If there were a 9, it would be there." },
      { t: "multi", d: 2, q: "Which sorts can take O(n * n) in the worst case? Pick all. (Heap sort: you meet it at level 77.)", o: ["Insertion sort", "Plain quick sort", "Bubble sort", "Merge sort", "Heap sort"], n: 3, why: "Insertion and bubble sort suffer on reversed data, quick sort on bad pivots. The other two are always O(n log n), and so is the library's `sort`." },
      { t: "out", d: 3, q: "What does this print?", code: `bool before(const string& a, const string& b) {
    return a + b > b + a;
}
vector<string> xs = {"9", "5", "34", "3", "30"};
sort(xs.begin(), xs.end(), before);
for (const string& x : xs) cout << x;`, o: ["9534330", "9534303", "9533430", "3430953"], why: "It builds the largest number. 34 goes before 3 because 343 > 334, and 3 before 30 because 330 > 303." },
      { t: "bug", d: 3, q: "Should find t in a rotated sorted list without repeats. Which line is wrong?", code: `int find(const vector<int>& a, int t) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int m = lo + (hi - lo) / 2;
        if (a[m] == t) return m;
        bool left = a[lo] < t && t < a[m];
        if (a[lo] > a[m]) left = t < a[m] || t > a[hi];
        if (left) hi = m - 1; else lo = m + 1;
    }
    return -1;
}`, line: 6, fix: `        bool left = a[lo] <= t && t < a[m];`, check: `vector<int> a = {4, 5, 6, 7, 1, 2, 3};
for (int i = 0; i < 7; i++) assert(find(a, a[i]) == i);
assert(find(a, 9) == -1);
assert(find({3, 1}, 1) == 1);`, why: "The target may be the very first item of the range. With `<` it is searched for on the wrong side." },
      { t: "num", d: 3, q: "Loads 6, 1, 5, 2, 4 go in this order on at most 2 trips. What is the smallest capacity that is enough?", a: 11, why: "The best cut is 6 + 1 and 5 + 2 + 4, with weights 7 and 11. The other cuts give at least 12." },
      { t: "mcq", d: 3, q: "An array contains only two different values. A quick sort with random pivots is still slow. What helps?", o: ["Split into less, equal and greater", "Take the median of three as pivot", "Shuffle the array before the start", "Always use the last item as pivot"], why: "With many equal values no choice of pivot gives balanced sides. A three-way split finishes all copies of the pivot at once." },
      { t: "mcq", d: 3, q: "Two sorted arrays have lengths m and n. How fast can you find the median of all values, at best?", o: ["O(log(min(m, n)))", "O(m + n)", "O((m + n) log(m + n))", "O(m * n)"], why: "Binary search the place to cut the shorter array. The cut in the other one follows from it. Merging would be O(m + n)." },
    ],
    code: { title: "The k-th Smallest Gap", level: "Hard",
      prompt: "Posts stand along the canal at the positions in `posts` (whole numbers, in **any order**, repeats allowed). Every pair of posts has a **gap**: the distance between them.\n\nImagine the gaps of all pairs sorted from small to large. Return the **k-th smallest**, where `k = 1` is the smallest.\n\nExample: `{1, 6, 3}` has the gaps 2, 3 and 5, so `k = 2` gives 3.\n\nThere are at least 2 posts, and `k` is always valid. Up to 100,000 posts, positions from 0 to 1,000,000. That makes 5 billion pairs, far too many to list, and too many for an `int`.",
      sig: "int kthGap(vector<int>& posts, long long k)",
      tests: [{ args: [[1, 6, 3], 2], out: 3 }, { args: [[1, 3, 1], 1], out: 0 }, { args: [[1, 6, 1], 3], out: 5 }, { args: [[1, 1, 1], 2], out: 0 }, { args: [[10, 0], 1], out: 10 }, { args: [[1, 2, 3, 4], 3], out: 1 }, { args: [[1, 2, 3, 4], 4], out: 2 }, { args: [[1, 2, 3, 4], 6], out: 3 }, { args: [[9, 5, 0, 14], 5], out: 9 }, { args: [[100, 1, 50, 20, 7], 10], out: 99 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 100000; i++) a.push((i * 7919) % 1000003 % 1000001); return [a, 2500000000]; }, out: 292877, note: "100,000 posts, 5 billion gaps. Listing and sorting them will run out of time and memory.",
        slow: `int kthGap(vector<int>& posts, long long k) {
    vector<long long> times(1000001, 0);   // gap -> pairs
    for (int i = 0; i < (int)posts.size(); i++)
        for (int j = 0; j < i; j++)
            times[abs(posts[i] - posts[j])]++;
    int gap = 0;
    for (; k > times[gap]; gap++) k -= times[gap];
    return gap;
}` },
      hints: ["Do not build the gaps. Guess a distance d: how many pairs have a gap of at most d?", "Sort the posts. Then two pointers count the pairs with gap <= d in one pass. The larger d is, the more pairs there are.", "Binary search d from 0 to max - min for the smallest d with count(d) >= k. To count: for each right index j, move i forward while posts[j] - posts[i] > d, then add j - i. The count is a `long long`."],
      sol: `// how many pairs of the sorted a have a gap <= d
long long pairsWithin(const vector<int>& a, int d) {
    long long count = 0;
    int i = 0;
    for (int j = 0; j < (int)a.size(); j++) {
        while (a[j] - a[i] > d) i++;
        count += j - i;            // partners i..j-1
    }
    return count;
}

int kthGap(vector<int>& posts, long long k) {
    sort(posts.begin(), posts.end());
    int lo = 0, hi = posts.back() - posts[0];
    while (lo < hi) {      // smallest d with enough pairs
        int mid = lo + (hi - lo) / 2;
        if (pairsWithin(posts, mid) >= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      cx: { t: "O(n log n + n log D), D = largest gap", s: "O(log n) for the sort" } },
    side: [{ t: "First Bad Version", slug: "first-bad-version", d: "Easy" }, { t: "Merge Intervals", slug: "merge-intervals", d: "Medium" }, { t: "Median of Two Sorted Arrays", slug: "median-of-two-sorted-arrays", d: "Hard" }],
  },
]);
