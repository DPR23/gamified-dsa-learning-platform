/* Quack the Code: the river. Regions, palettes, the 100 levels and which drill each one uses. */
(function (root) {
  const Q = (root.Q = root.Q || {});
  Q.content = Q.content || {};
  /* data/rNN.js files call Q.levels(regionId, [10 level objects]) */
  Q.levels = (r, list) => { list.forEach((l) => { Q.content[l.n] = l; }); };

  /* level rows: [title, drill id, drill options] ; tenth row of each region is the boss */
  Q.regions = [
    { id: 1, name: "Array Shallows", topic: "Arrays and Big-O",
      blurb: "Calm water, neat rows of reeds. Learn to index, loop and count your steps.",
      pal: { sky1: "#bfeaf0", sky2: "#fff3c9", water1: "#35b6c4", water2: "#1f93a8", bank1: "#7cc46a", bank2: "#4c9a4f", accent: "#ff7a1a" },
      boss: { name: "Off-By-One", kind: "ladybird", gimmick: "slip", rule: "Its shell slides one place: the options reshuffle while you think." },
      drills: ["index", "kadane", "matrix"],
      levels: [
        ["Arrays and indexing", "index"], ["Loops and traversals", "scan"], ["Counting steps", "growth"],
        ["Big-O of loops", "bigo"], ["Inserting and deleting", "shift"], ["Dynamic arrays", "dynarr"],
        ["Two-dimensional arrays", "matrix"], ["In-place tricks", "reverse"], ["Maximum subarray", "kadane"], ["Boss: Off-By-One", null] ] },
    { id: 2, name: "Hashwater Springs", topic: "Strings and hashing",
      blurb: "Warm springs under blossom. Every key has a pool, and sometimes two share one.",
      pal: { sky1: "#c9f0e4", sky2: "#ffe3ea", water1: "#2cc0b0", water2: "#169a93", bank1: "#f3a7b8", bank2: "#d4718b", accent: "#e8386d" },
      boss: { name: "The Collider", kind: "twohead", gimmick: "twin", rule: "Two heads, two bites: a wrong answer costs one extra heart unless you hold a bubble." },
      drills: ["hash", "twosum", "freq"],
      levels: [
        ["Strings are arrays", "palin"], ["Building and slicing strings", "index", { str: 1 }], ["Hash functions and buckets", "hash"],
        ["Collisions", "hash", { probe: 1 }], ["Frequency maps", "freq"], ["Sets and duplicates", "seen"],
        ["The complement trick", "twosum"], ["Anagrams and grouping", "anagram"], ["Pattern matching", "kmp"], ["Boss: The Collider", null] ] },
    { id: 3, name: "Window Rapids", topic: "Prefix sums, two pointers, sliding window",
      blurb: "Fast white water. Keep two markers moving and never look at the same stone twice.",
      pal: { sky1: "#a9dcf5", sky2: "#e9f7ff", water1: "#3f9fe0", water2: "#2377bd", bank1: "#3f8f6b", bank2: "#256a52", accent: "#ff5a36" },
      boss: { name: "The Long Worm", kind: "worm", gimmick: "stretch", rule: "It stretches: every wrong answer adds a body segment and gives it health back." },
      drills: ["window", "twoptr", "prefix"],
      levels: [
        ["Prefix sums", "prefix"], ["Subarray sums with a map", "prefixmap"], ["Two pointers, closing in", "twoptr"],
        ["Read and write pointers", "writeptr"], ["Water and triplets", "water"], ["Fixed-size windows", "window", { fixed: 1 }],
        ["Stretchy windows", "window"], ["Windows with memory", "winset"], ["Three-way partition", "dutch"], ["Boss: The Long Worm", null] ] },
    { id: 4, name: "Stack Falls", topic: "Stacks and queues",
      blurb: "Red canyon, stacked stone, one way down. Last on is first off.",
      pal: { sky1: "#ffd9a8", sky2: "#ffb98a", water1: "#38bfc0", water2: "#1c929c", bank1: "#d9683f", bank2: "#a9432a", accent: "#ffd21f" },
      boss: { name: "Stack Overflow", kind: "tower", gimmick: "stack", rule: "Missed questions are pushed on a stack. You must pop and answer them before it falls." },
      drills: ["brackets", "mono", "rpn"],
      levels: [
        ["Last in, first out", "stackq"], ["Balanced brackets", "brackets"], ["Evaluating expressions", "rpn"],
        ["Next greater element", "mono"], ["Spans and histograms", "mono", { smaller: 1 }], ["First in, first out", "stackq", { queue: 1 }],
        ["Min stacks and two-stack queues", "minstack"], ["Deques and window maximum", "deque"], ["Undo, redo and simulation", "undo"], ["Boss: Stack Overflow", null] ] },
    { id: 5, name: "Linklog Lagoon", topic: "Linked lists",
      blurb: "Autumn logs roped end to end. Cut the wrong rope and the rest drifts away.",
      pal: { sky1: "#ffe9bf", sky2: "#f7c98f", water1: "#2f9c95", water2: "#1d7674", bank1: "#e09a3e", bank2: "#b26a25", accent: "#d83a2b" },
      boss: { name: "The Dangling Centipede", kind: "centipede", gimmick: "segments", rule: "Every hit unlinks one segment. Three correct in a row cut three at once." },
      drills: ["relink", "tortoise", "merge"],
      levels: [
        ["Nodes and pointers", "listwalk"], ["Insert and delete nodes", "relink"], ["Reversing a list", "listrev"],
        ["Fast and slow: the middle", "tortoise"], ["Cycle detection", "tortoise", { cycle: 1 }], ["Merging sorted lists", "merge"],
        ["Dummy heads and the nth node", "nthend"], ["Doubly linked lists", "relink", { dbl: 1 }], ["LRU cache", "lru"], ["Boss: The Dangling Centipede", null] ] },
    { id: 6, name: "Echo Grotto", topic: "Recursion and backtracking",
      blurb: "A cave that repeats you. Find the smallest echo and work back out.",
      pal: { sky1: "#12433f", sky2: "#1f6d63", water1: "#3fd6bd", water2: "#1b9c90", bank1: "#2b5a60", bank2: "#17343d", accent: "#ff7fa8" },
      boss: { name: "The Nesting Moth", kind: "moth", gimmick: "nest", rule: "Inside each moth is a smaller one. Keep going until you reach the base case." },
      drills: ["calls", "maze", "subsets"],
      levels: [
        ["Base case, recursive case", "calls"], ["The call stack", "calls", { kind: "sum" }], ["Recursion on arrays and strings", "calls", { kind: "pow" }],
        ["The cost of recursion", "bigo", { rec: 1 }], ["Subsets", "subsets"], ["Permutations", "perms"],
        ["Combinations and pruning", "prune"], ["N-Queens", "queens"], ["Mazes and word search", "maze"], ["Boss: The Nesting Moth", null] ] },
    { id: 7, name: "Sorting Locks", topic: "Sorting and binary search",
      blurb: "Brick canals and lock gates. Each gate halves the water ahead.",
      pal: { sky1: "#cfe3e8", sky2: "#f7e6d8", water1: "#4a9b8e", water2: "#2f7a72", bank1: "#b94a3b", bank2: "#8a3027", accent: "#ffc928" },
      boss: { name: "The Shuffler", kind: "mantis", gimmick: "shuffle", rule: "It shuffles your attacks: their strengths hide until you pick one." },
      drills: ["bsearch", "partition", "merge"],
      levels: [
        ["Bubble, selection, insertion", "sortpass"], ["Merge sort", "merge", { sort: 1 }], ["Quick sort and partition", "partition"],
        ["Counting and radix sort", "counting"], ["Stability and comparators", "stable"], ["Binary search", "bsearch"],
        ["Lower and upper bound", "bsearch", { bound: 1 }], ["Rotated arrays and peaks", "bsearch", { rot: 1 }], ["Searching the answer", "bsans"], ["Boss: The Shuffler", null] ] },
    { id: 8, name: "Heaproot Mangroves", topic: "Trees, heaps and tries",
      blurb: "Roots that branch in twos, lit by a low sun. Mind which side you turn.",
      pal: { sky1: "#ff9f6b", sky2: "#ffd59a", water1: "#2a7f74", water2: "#17594f", bank1: "#2f6b43", bank2: "#1b4a31", accent: "#ffcf33" },
      boss: { name: "The Antler King", kind: "stag", gimmick: "guard", rule: "Its antlers guard it. Break the guard with a splash or dive-bomb before pecks count." },
      drills: ["traverse", "bst", "heap"],
      levels: [
        ["Tree vocabulary", "treeinfo"], ["Pre, in and post order", "traverse"], ["Level order", "traverse", { level: 1 }],
        ["Binary search trees", "bst"], ["Validate, delete, LCA", "bst", { lca: 1 }], ["Height, balance, diameter", "height"],
        ["Heaps", "heap"], ["Top K and merging", "topk"], ["Tries", "trie"], ["Boss: The Antler King", null] ] },
    { id: 9, name: "Graph Delta", topic: "Graphs",
      blurb: "The river splits into a hundred channels. Every fork is an edge.",
      pal: { sky1: "#f7b7a3", sky2: "#fbe3b5", water1: "#5aa9c9", water2: "#3a83a8", bank1: "#eccb85", bank2: "#cfa057", accent: "#c8324a" },
      boss: { name: "The Weaver", kind: "spider", gimmick: "web", rule: "It webs one of your powers each phase. Three correct in a row tears the web." },
      drills: ["gwalk", "gwalk", "dsu"],
      levels: [
        ["Nodes, edges, neighbours", "adj"], ["Breadth-first search", "gwalk", { m: "bfs" }], ["Depth-first search", "gwalk", { m: "dfs" }],
        ["Islands and flood fill", "flood"], ["Topological order", "gwalk", { m: "topo" }], ["Cycles and two-colouring", "colour"],
        ["Union-find", "dsu"], ["Dijkstra", "gwalk", { m: "dijkstra" }], ["Minimum spanning trees", "dsu", { mst: 1 }], ["Boss: The Weaver", null] ] },
    { id: 10, name: "The Deep", topic: "Greedy, bits and dynamic programming",
      blurb: "Open ocean. Remember every answer you have already paid for.",
      pal: { sky1: "#0f3b5f", sky2: "#0a6a80", water1: "#13618a", water2: "#0a3a5c", bank1: "#1f8a94", bank2: "#125a66", accent: "#ff6f61" },
      boss: { name: "Deathwatch", kind: "deathwatch", gimmick: "clock", rule: "Time Limit Exceeded. A clock runs the whole fight; correct answers wind it back." },
      drills: ["dpgrid", "dpline", "bits"],
      levels: [
        ["Greedy choices", "intervals"], ["Bit manipulation", "bits"], ["From recursion to memo", "dpline", { kind: "stairs" }],
        ["One-dimensional DP", "dpline", { kind: "robber" }], ["Coin change", "dpline", { kind: "coins" }], ["Knapsack", "dpgrid", { kind: "knap" }],
        ["Grid paths", "dpgrid", { kind: "path" }], ["LCS and edit distance", "dpgrid", { kind: "lcs" }], ["Longest increasing subsequence", "dpline", { kind: "lis" }], ["Boss: Deathwatch", null] ] },
  ];
  Q.regions.forEach((R) => R.levels = R.levels.map((l, i) => ({
    n: (R.id - 1) * 10 + i + 1, region: R.id, i, title: l[0], drill: l[1], opts: l[2] || {}, boss: i === 9,
  })));
  Q.level = (n) => Q.regions[Math.floor((n - 1) / 10)].levels[(n - 1) % 10];
  Q.region = (n) => Q.regions[Math.floor((n - 1) / 10)];
})(typeof window !== "undefined" ? window : globalThis);
