// Region 9: Graph Delta. Graphs (levels 81-90).
Q.levels(9, [
  { n: 81,
    goal: "Turn a list of connections into a structure you can walk.",
    bug: { name: "One-Way Weevil", blurb: "Adds the road from A to B, forgets the way back, and half the delta goes missing." },
    lesson: [
      { h: "Things and connections", p: "A **graph** is a set of **nodes** (also called vertices) and a set of **edges** that join pairs of them. Towns and roads, people and friendships, web pages and links.\n\nA tree is a special graph: connected and without loops. A general graph can have loops, several ways between two nodes, or parts that are not connected at all.\n\nWe write V for the number of nodes and E for the number of edges. Costs depend on both." },
      { h: "Three questions about every graph", p: "- **Directed or undirected?** A friendship goes both ways, \"follows\" goes one way\n- **Weighted or not?** A road map has distances, a friendship usually does not\n- **Can there be loops?** Prerequisites must not have any\n\nThe **degree** of a node is the number of its edges. In a directed graph we count **in-degree** (arriving) and **out-degree** (leaving) separately. Every undirected edge has two ends, so all degrees add up to 2E.", key: "Directed? Weighted? Loops? Ask before you choose an algorithm." },
      { h: "The adjacency list", p: "Problems usually hand you a list of edges. That is bad for walking: to find the neighbours of one node you would have to scan all edges. So first build a list of neighbours for each node. For an undirected edge, add **both** directions.", code: { py: `def build(n, edges):
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)     # leave out if directed
    return graph

build(4, [[0, 1], [0, 2], [2, 3]])
# [[1, 2], [0], [0, 3], [2]]`, js: `function build(n, edges) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a);          // leave out if directed
  }
  return graph;
}
build(4, [[0, 1], [0, 2], [2, 3]]);
// [[1, 2], [0], [0, 3], [2]]` } },
      { h: "List or matrix?", p: "An **adjacency matrix** is a V by V table: cell (a, b) says whether there is an edge.\n\n- List: O(V + E) space, neighbours of a node in O(degree)\n- Matrix: O(V²) space, neighbours in O(V), but \"is there an edge a-b?\" in O(1)\n\nReal graphs are mostly **sparse**: each node has few edges. A million nodes would need a million million cells. So the list is the default. Use the matrix for small, dense graphs.", key: "Adjacency list by default: O(V + E) space." },
      { h: "Graphs in disguise", p: "Often nobody says \"graph\". A grid is one: cells are nodes, neighbouring cells are joined. A puzzle is one: positions are nodes, moves are edges. Words that differ in one letter form one too.\n\nYou do not have to build those graphs. A small function that returns the neighbours of a node is enough. If a problem has **states** and **steps** between them, think graph." },
    ],
    questions: [
      { t: "num", d: 1, q: "An undirected graph has 9 edges. What do the degrees of all its nodes add up to?", a: 18, why: "Each edge has two ends and adds 1 to the degree at both of them." },
      { t: "mcq", d: 1, q: "How much space does an adjacency list take?", o: ["O(V + E)", "O(V²)", "O(V · E)", "O(E²)"], why: "One list per node plus one or two entries per edge. O(V²) is the matrix." },
      { t: "mcq", d: 1, q: "Which of these needs a directed graph?", o: ["Who follows whom in an app", "Two-way streets between towns", "Cables between computers", "Which countries share a border"], why: "Following goes one way: A may follow B while B ignores A. The others are the same from both sides." },
      { t: "mcq", d: 1, q: "The undirected edge 3-7 goes into an adjacency list. What is stored?", o: ["7 in the list of 3 and 3 in the list of 7", "7 in the list of 3 only", "3 and 7 in the list of 3", "The pair (3, 7) in the list of node 0"], why: "You must be able to walk the edge from either end, so it is stored twice." },
      { t: "out", d: 2, q: "The edges are directed, a to b. What does this print?", code: `edges = [(0, 1), (0, 2), (2, 1), (3, 0)]
deg = [0] * 4
for a, b in edges:
    deg[b] += 1
print(deg)`, o: ["[1, 2, 1, 0]", "[2, 0, 1, 1]", "[3, 2, 2, 1]", "[0, 1, 2, 1]"], why: "It counts arrivals, the in-degree. [2, 0, 1, 1] would be the out-degree and [3, 2, 2, 1] both together." },
      { t: "bug", d: 2, q: "Should build an undirected adjacency list. Which line is wrong?", code: `def build(n, edges):
    g = [[]] * n
    for a, b in edges:
        g[a].append(b)
        g[b].append(a)
    return g`, line: 2, fix: `    g = [[] for _ in range(n)]`, check: `assert build(3, [(0, 1)]) == [[1], [0], []]
assert build(3, [(0, 2), (1, 2)]) == [[2], [2], [0, 1]]`, why: "`[[]] * n` repeats one single list n times, so every append shows up at every node." },
      { t: "order", d: 2, q: "Rebuild the function that returns the node with the most edges (the first one if tied).", lines: ["def busiest(n, edges):", "    deg = [0] * n", "    for edge in edges:", "        for v in edge:", "            deg[v] += 1", "    return deg.index(max(deg))"], check: `assert busiest(4, [(0, 1), (2, 1), (1, 3)]) == 1
assert busiest(3, []) == 0
assert busiest(4, [(0, 1), (2, 3), (3, 1), (0, 3)]) == 3`, why: "Both ends of an edge count. index returns the first position of the largest degree." },
      { t: "multi", d: 2, q: "When does an adjacency matrix beat an adjacency list? Pick all.", o: ["You often ask whether edge a-b exists", "It is small and nearly all pairs are joined", "It is a road map of a million towns", "You list the few neighbours of one node"], n: 2, why: "The matrix answers one pair in O(1) and wastes little when dense. For sparse graphs it is mostly empty and slow to scan." },
      { t: "num", d: 3, q: "An undirected graph has 10 nodes, no double edges and no edge from a node to itself. How many edges can it have at most?", a: 45, why: "Each of the 10 nodes can pair with 9 others, and each pair is counted twice: 10 · 9 / 2 = 45." },
      { t: "mcq", d: 3, q: "A graph has 1,000,000 nodes and 3,000,000 edges. Why is a matrix a bad idea?", o: ["It needs 10¹² cells, nearly all empty", "It cannot store one-way edges", "Checking one edge takes O(V) time", "It cannot store the edge weights"], why: "The space is V² no matter how few edges there are. One-way edges and weights would be no problem, and one edge is O(1)." },
    ],
    code: { title: "Ducks You May Know", level: "Easy",
      prompt: "There are `n` ducks, numbered 0 to n - 1, and a list `friends` of pairs `[a, b]`. Friendship goes both ways.\n\nGiven a duck `me`, return all ducks it may want to meet: friends of its friends that are **not** already its friends and not `me` itself. Return the numbers in ascending order, each only once.\n\nPairs may appear twice in the list. A duck is never paired with itself. Up to 10,000 ducks.",
      fn: "mayKnow", args: ["n", "friends", "me"],
      tests: [{ args: [5, [[0, 1], [1, 2], [2, 3], [1, 4]], 0], out: [2, 4] }, { args: [4, [[0, 1], [1, 2], [2, 0], [2, 3]], 0], out: [3] }, { args: [3, [[0, 1]], 2], out: [] }, { args: [1, [], 0], out: [] }, { args: [4, [[3, 2], [2, 1], [1, 0]], 3], out: [1] }, { args: [4, [[0, 1], [1, 0], [1, 3], [3, 1]], 0], out: [3] }, { args: [6, [[0, 1], [0, 2], [1, 5], [2, 5], [2, 4], [4, 3]], 0], out: [4, 5] }, { args: [3, [[0, 1], [1, 2], [0, 2]], 1], out: [] }],
      hints: ["First turn the pairs into a structure where the friends of one duck are easy to get.", "Sets help twice: they remove duplicates, and they make \"already a friend?\" a quick question.", "Collect the friends of every friend of me in a set, remove me and the direct friends, then sort."],
      sol: { py: `def mayKnow(n, friends, me):
    graph = [set() for _ in range(n)]
    for a, b in friends:
        graph[a].add(b)
        graph[b].add(a)
    found = set()
    for f in graph[me]:
        found |= graph[f]
    return sorted(found - graph[me] - {me})`, js: `function mayKnow(n, friends, me) {
  const graph = Array.from({ length: n }, () => new Set());
  for (const [a, b] of friends) {
    graph[a].add(b);
    graph[b].add(a);
  }
  const found = new Set();
  for (const f of graph[me]) {
    for (const g of graph[f]) {
      if (g !== me && !graph[me].has(g)) found.add(g);
    }
  }
  return [...found].sort((a, b) => a - b);
}` },
      cx: { t: "O(n + E), plus sorting the answer", s: "O(n + E)" } },
    side: [{ t: "Find Center of Star Graph", slug: "find-center-of-star-graph", d: "Easy" }, { t: "Find the Town Judge", slug: "find-the-town-judge", d: "Easy" }, { t: "Maximal Network Rank", slug: "maximal-network-rank", d: "Medium" }],
  },

  { n: 82,
    goal: "Spread out ring by ring and get the shortest path in steps.",
    bug: { name: "Revisiting Roach", blurb: "Marks a node only when it leaves the queue, so the same node lines up ten times." },
    lesson: [
      { h: "Ripples on the water", p: "Drop a stone in the river. The ripple reaches everything one step away, then everything two steps away, and so on. **Breadth-first search** (BFS) explores a graph like this.\n\nIt is the level order walk you know from trees, with one addition: a graph can have loops, so you must remember which nodes you have already **seen**.\n\nBecause nodes are reached in order of distance, the first time you reach a node is by a shortest path.", key: "If every edge counts the same, BFS finds the fewest steps." },
      { h: "Distances in code", p: "The dictionary `dist` does two jobs: it holds the distance and it says who has been seen. Each node enters the queue once and each edge is looked at once from each end, so the cost is O(V + E).", code: { py: `from collections import deque

def distances(graph, start):
    dist = {start: 0}
    queue = deque([start])
    while queue:
        u = queue.popleft()
        for v in graph[u]:
            if v not in dist:          # not seen yet
                dist[v] = dist[u] + 1
                queue.append(v)
    return dist                        # unreachable: missing`, js: `function distances(graph, start) {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i];
    for (const v of graph[u]) {
      if (!dist.has(v)) {              // not seen yet
        dist.set(v, dist.get(u) + 1);
        queue.push(v);
      }
    }
  }
  return dist;                         // unreachable: missing
}` } },
      { h: "Mark when you enqueue", p: "When should a node count as seen: when it joins the queue or when it leaves? When it **joins**.\n\nIf you wait, several neighbours can add the same node before its turn comes. The answer may still be right, but the queue fills with copies. On a big open grid that is the difference between a moment and a timeout.", key: "Mark a node the moment it enters the queue." },
      { h: "Which way did we come?", p: "For the path itself, not only its length, store for every node the one it was reached from. Then walk back from the goal to the start and reverse the result.", code: { py: `def shortest_path(graph, start, goal):
    parent = {start: None}
    queue = deque([start])
    while queue:
        u = queue.popleft()
        if u == goal:
            break
        for v in graph[u]:
            if v not in parent:
                parent[v] = u
                queue.append(v)
    if goal not in parent:
        return []
    path = []
    while goal is not None:
        path.append(goal)
        goal = parent[goal]
    return path[::-1]`, js: `function shortestPath(graph, start, goal) {
  const parent = new Map([[start, null]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i];
    if (u === goal) break;
    for (const v of graph[u]) {
      if (!parent.has(v)) {
        parent.set(v, u);
        queue.push(v);
      }
    }
  }
  if (!parent.has(goal)) return [];
  const path = [];
  for (let u = goal; u !== null; u = parent.get(u)) path.push(u);
  return path.reverse();
}` } },
      { h: "Many stones at once", p: "How far is each cell from its **nearest** exit? One BFS per cell is far too much work. Instead put **all** exits in the queue at distance 0 and run a single BFS. The ripples spread together, and whichever arrives first is the nearest.\n\nThis is **multi-source BFS**. You meet it as rotting fruit, spreading fire, or distance to the closest shop. It still costs O(V + E)." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "When does plain BFS give the cheapest path?", o: ["When every edge costs the same", "When the graph has no loops", "When all the costs are positive", "When the graph is undirected"], why: "BFS counts edges. If edges have different costs, fewer edges need not be cheaper." },
      { t: "mcq", d: 1, q: "At which moment should BFS mark a node as seen?", o: ["When it joins the queue", "When it leaves the queue", "When its neighbours are done", "When the goal is found"], why: "Waiting until it leaves lets other nodes add it again and again." },
      { t: "num", d: 1, q: "Undirected edges: 0-1, 0-2, 1-3, 2-3, 3-4. What is the distance from 0 to 4 in steps?", a: 3, why: "0, 1, 3, 4 or 0, 2, 3, 4. Both have three edges, and nothing is shorter." },
      { t: "mcq", d: 1, q: "What does BFS cost on an adjacency list?", o: ["O(V + E)", "O(V · E)", "O(E log V)", "O(V²)"], why: "Every node is queued once and every edge is looked at a constant number of times." },
      { t: "out", d: 2, q: "What does this print?", code: `from collections import deque
g = {0: [2, 1], 1: [3], 2: [4], 3: [], 4: [3]}
q, seen, out = deque([0]), {0}, []
while q:
    u = q.popleft(); out.append(u)
    for v in g[u]:
        if v not in seen:
            seen.add(v); q.append(v)
print(out)`, o: ["[0, 2, 1, 4, 3]", "[0, 1, 2, 3, 4]", "[0, 2, 4, 3, 1]", "[0, 2, 1, 3, 4]"], why: "0 adds 2 and then 1. When 2 leaves it adds 4, then 1 adds 3. [0, 2, 4, 3, 1] would be depth-first." },
      { t: "bug", d: 2, q: "Should return the fewest steps from s to t, or -1. Which line is wrong?", code: `def dist(g, s, t):
    q, d = deque([s]), {s: 0}
    while q:
        u = q.pop()
        for v in g[u]:
            if v not in d:
                d[v] = d[u] + 1
                q.append(v)
    return d.get(t, -1)`, line: 4, fix: `        u = q.popleft()`, check: `from collections import deque
g = {0: [1, 2], 1: [4], 2: [3], 3: [4], 4: [], 5: []}
assert dist(g, 0, 4) == 2
assert dist(g, 0, 0) == 0
assert dist(g, 0, 5) == -1`, why: "pop() takes the newest node, which makes the queue a stack. The walk goes deep and may reach a node by a detour first." },
      { t: "order", d: 2, q: "parent[start] is None. Rebuild the function that returns the path from start to t.", lines: ["def path(parent, t):", "    out = []", "    while t is not None:", "        out.append(t)", "        t = parent[t]", "    return out[::-1]"], check: `assert path({0: None, 2: 0, 5: 2, 1: 0}, 5) == [0, 2, 5]
assert path({3: None}, 3) == [3]`, why: "Write down the node first, then step to its parent. The list is built backwards, so reverse it at the end." },
      { t: "mcq", d: 2, q: "For every cell of a grid you need the distance to the nearest of many exits. What is the best plan?", o: ["One BFS with all exits queued first", "One BFS from every cell", "One BFS from every exit, keep the minimum", "One BFS from the exit in the middle"], why: "All ripples spread together, so the first to reach a cell comes from its nearest exit. That is one pass over the grid." },
      { t: "mcq", d: 3, q: "Every edge costs 1 or 2. How can plain BFS still find the cheapest path?", o: ["Put an extra node into every 2-edge", "Queue the 1-edges before the 2-edges", "Mark nodes when they leave the queue", "Run BFS twice and keep the best result"], why: "A 2-edge becomes two edges of cost 1, so steps and cost are the same again." },
      { t: "num", d: 3, q: "BFS starts in a corner of an empty 5 x 5 grid, moving up, down, left and right. How many cells are at distance exactly 4?", a: 5, why: "From corner (0, 0) the distance is row + column. (0,4), (1,3), (2,2), (3,1) and (4,0) add up to 4." },
    ],
    code: { title: "Shortest Swim", level: "Medium",
      prompt: "The map of the delta is a list of strings, one per row, all equally long:\n\n- `S`: where the duck starts\n- `D`: the dock it wants to reach\n- `#`: rock\n- `.`: open water\n\nIn one stroke the duck moves one cell up, down, left or right, never onto rock or off the map. Return the fewest strokes from `S` to `D`, or -1 if the dock cannot be reached.\n\nThere is exactly one `S` and one `D`. Up to 250 x 250 cells.",
      fn: "shortestSwim", args: ["map"],
      tests: [{ args: [["S.#", "..#", "#.D"]], out: 4 }, { args: [["S#D"]], out: -1 }, { args: [["SD"]], out: 1 }, { args: [["S...", "###.", "D..."]], out: 8 }, { args: [["S", ".", ".", "D"]], out: 3 }, { args: [["....", ".S..", "..D.", "...."]], out: 2 }, { args: [["D#.", "#..", "..S"]], out: -1 }, { args: [[".....", ".###.", ".#S..", ".####", "....D"]], out: 16 }],
      perf: { make: () => { const m = []; for (let r = 0; r < 250; r++) { let s = ""; for (let c = 0; c < 250; c++) s += r === 0 && c === 0 ? "S" : r === 249 && c === 249 ? "D" : "."; m.push(s); } return [m]; }, note: "An open map of 250 x 250. Trying every route, or queueing cells more than once, takes far too long." },
      hints: ["Cells are nodes, strokes are edges of equal cost. Which search counts the fewest edges?", "Find S, put it in a queue with distance 0, and mark cells as seen when you add them to the queue.", "Take a cell from the front. If it is D, return its distance. Otherwise add the four neighbours that are on the map, not rock and not seen, with distance + 1. An empty queue means -1."],
      sol: { py: `def shortestSwim(map):
    rows, cols = len(map), len(map[0])
    start = next((r, c) for r in range(rows) for c in range(cols) if map[r][c] == "S")
    seen = {start}
    queue = deque([(start[0], start[1], 0)])
    while queue:
        r, c, d = queue.popleft()
        if map[r][c] == "D":
            return d
        for a, b in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= a < rows and 0 <= b < cols and map[a][b] != "#" and (a, b) not in seen:
                seen.add((a, b))           # mark when it joins the queue
                queue.append((a, b, d + 1))
    return -1`, js: `function shortestSwim(map) {
  const rows = map.length, cols = map[0].length;
  const seen = map.map((row) => new Array(row.length).fill(false));
  const queue = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (map[r][c] === "S") { queue.push([r, c, 0]); seen[r][c] = true; }
    }
  }
  for (let i = 0; i < queue.length; i++) {
    const [r, c, d] = queue[i];
    if (map[r][c] === "D") return d;
    for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (a < 0 || b < 0 || a >= rows || b >= cols) continue;
      if (map[a][b] === "#" || seen[a][b]) continue;
      seen[a][b] = true;                   // mark when it joins the queue
      queue.push([a, b, d + 1]);
    }
  }
  return -1;
}` },
      cx: { t: "O(rows · cols)", s: "O(rows · cols)" } },
    side: [{ t: "Shortest Path in Binary Matrix", slug: "shortest-path-in-binary-matrix", d: "Medium" }, { t: "Rotting Oranges", slug: "rotting-oranges", d: "Medium" }, { t: "Open the Lock", slug: "open-the-lock", d: "Medium" }],
  },

  { n: 83,
    goal: "Follow one channel to its end, back up, and visit everything exactly once.",
    bug: { name: "Loop-the-Loop Locust", blurb: "Forgets where it has been and circles the same three nodes until the stack gives out." },
    lesson: [
      { h: "Go deep, then back up", p: "**Depth-first search** (DFS) walks like someone in a maze with chalk: take a way, mark it, keep going. At a dead end go back to the last fork and try the next way.\n\nIt is the preorder walk of a tree, plus a set of **seen** nodes. In a tree you could never come back to a node by going down. In a graph you can, and without the marks you would walk in circles for ever.", key: "DFS on a graph = tree recursion + a seen set." },
      { h: "Two ways to write it", p: "The recursive version is short: the call stack remembers the forks. The other version keeps its own stack. It is a little longer but cannot overflow on a chain of 100,000 nodes. Python stops at about 1,000 nested calls by default, JavaScript at roughly 10,000.", code: { py: `def dfs(graph, u, seen):
    seen.add(u)
    for v in graph[u]:
        if v not in seen:
            dfs(graph, v, seen)

def dfs_stack(graph, start):
    seen, stack = {start}, [start]
    while stack:
        u = stack.pop()
        for v in graph[u]:
            if v not in seen:
                seen.add(v)
                stack.append(v)
    return seen`, js: `function dfs(graph, u, seen) {
  seen.add(u);
  for (const v of graph[u]) {
    if (!seen.has(v)) dfs(graph, v, seen);
  }
}
function dfsStack(graph, start) {
  const seen = new Set([start]), stack = [start];
  while (stack.length) {
    const u = stack.pop();
    for (const v of graph[u]) {
      if (!seen.has(v)) {
        seen.add(v);
        stack.push(v);
      }
    }
  }
  return seen;
}` } },
      { h: "Counting the pieces", p: "One DFS visits everything reachable from its start: one **connected component**. To cover the whole graph, loop over all nodes and start a new DFS at each one that has not been seen. The number of starts is the number of components.\n\nThis looks like a loop inside a loop, but every node is visited once in total. The cost stays O(V + E).", code: { py: `def components(graph):
    seen, count = set(), 0
    for u in range(len(graph)):
        if u not in seen:
            count += 1             # a new piece
            dfs(graph, u, seen)    # mark all of it
    return count`, js: `function components(graph) {
  const seen = new Set();
  let count = 0;
  for (let u = 0; u < graph.length; u++) {
    if (!seen.has(u)) {
      count++;                     // a new piece
      dfs(graph, u, seen);         // mark all of it
    }
  }
  return count;
}` }, key: "Pieces = how often you have to start again." },
      { h: "Seen for ever, or only on this path?", p: "To ask \"can I reach it?\" a node needs only one visit, so marks stay for ever.\n\nTo list **all paths** the same node may appear on several of them. Then mark a node when you step on it and unmark it when you back out. That is backtracking from the grotto, now on a graph. The number of paths can be exponential, so do this only when every path is really needed." },
      { h: "DFS or BFS?", p: "Both visit every reachable node in O(V + E).\n\n- Fewest steps, nearest something: **BFS**\n- Connected pieces, loops, order of tasks, all paths: **DFS**\n- Only reachability: either one\n\nDFS does find **a** path to the goal, but not necessarily the shortest. It may take a tour through the whole delta to reach the node next door.", key: "Distance: BFS. Structure: DFS." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What keeps DFS from running in circles on a graph?", o: ["A set of seen nodes", "Sorted neighbour lists", "A limit on the depth", "A counter for the edges"], why: "Every node is entered once. After that, edges leading back to it are ignored." },
      { t: "mcq", d: 1, q: "Which structure remembers the open forks in a recursive DFS?", o: ["The call stack", "A queue", "A heap", "The adjacency list"], why: "Each unfinished call waits on the call stack. An explicit version replaces it with its own stack." },
      { t: "num", d: 1, q: "A graph has the nodes 0 to 6 and the undirected edges 0-1, 1-2, 3-4. How many connected components does it have?", a: 4, why: "{0, 1, 2}, {3, 4}, {5} and {6}. Nodes without edges are components too." },
      { t: "mcq", d: 1, q: "For which job is DFS the wrong tool?", o: ["Fewest steps between two nodes", "Counting connected pieces", "Finding a loop", "Checking whether a node is reachable"], why: "DFS reaches a node by some path, not by the shortest. BFS goes outward ring by ring." },
      { t: "out", d: 2, q: "What does this print?", code: `g = {"A": ["C", "B"], "B": ["D"], "C": ["D"], "D": []}
seen = []
def dfs(u):
    seen.append(u)
    for v in g[u]:
        if v not in seen:
            dfs(v)
dfs("A")
print("".join(seen))`, o: ["ACDB", "ACBD", "ABDC", "ABCD"], why: "A goes to C first, C goes on to D, and only then comes B. ACBD would be breadth-first." },
      { t: "bug", d: 2, q: "Should collect all paths from u to t in a graph without loops. Which line is wrong?", code: `def paths(g, u, t, path, out):
    path.append(u)
    if u == t:
        out.append(path)
    for v in g[u]:
        paths(g, v, t, path, out)
    path.pop()
    return out`, line: 4, fix: `        out.append(path[:])`, check: `g = {0: [1, 2], 1: [2], 2: []}
assert paths(g, 0, 2, [], []) == [[0, 1, 2], [0, 2]]`, why: "The same list is changed all the time and ends up empty. Store a copy of the path as it is now." },
      { t: "order", d: 2, q: "Rebuild the function that counts the nodes reachable from u, including u.", lines: ["def size(g, u, seen):", "    if u in seen:", "        return 0", "    seen.add(u)", "    return 1 + sum(size(g, v, seen) for v in g[u])"], check: `assert size({0: [1, 2], 1: [0, 2], 2: [0], 3: [3]}, 0, set()) == 3
assert size({0: [0]}, 0, set()) == 1`, why: "A node that is already seen adds nothing. Mark the node before you ask the neighbours, or a loop never ends." },
      { t: "mcq", d: 2, q: "A DFS with its own stack stands on a node and pushes the new neighbours B, C, D in that order. Which one is explored next?", o: ["D", "B", "C", "All three at once"], why: "A stack returns the newest item first. Push in reverse if you want B first." },
      { t: "mcq", d: 3, q: "Your DFS answers \"is t reachable?\". Now you need all simple paths from s to t. What has to change?", o: ["Unmark a node when you back out of it", "Keep every mark but restart from t", "Use a queue in place of the stack", "Mark nodes only after their neighbours"], why: "A node may lie on several paths, so it must be free again for the next one. It stays marked only while it is on the current path." },
      { t: "num", d: 3, q: "Directed edges: 0→1, 0→2, 1→3, 2→3, 3→4, 3→5, 4→6, 5→6. How many different paths lead from 0 to 6?", a: 4, why: "Two ways from 0 to 3, then two ways from 3 to 6. They combine freely: 2 · 2 = 4." },
    ],
    code: { title: "Flock Sizes", level: "Medium",
      prompt: "Ducks hold on to each other with ropes. All ducks that are joined by ropes, directly or through others, form one flock.\n\nGiven `n` ducks numbered 0 to n - 1 and a list `ropes` of pairs `[a, b]`, return the sizes of all flocks, **largest first**. A duck without a rope is a flock of its own.\n\nUp to 50,000 ducks, and they may hang in one single line. A recursive walk would then go 50,000 calls deep and overflow the stack.",
      fn: "flockSizes", args: ["n", "ropes"],
      tests: [{ args: [6, [[0, 1], [1, 2], [3, 4]]], out: [3, 2, 1] }, { args: [4, []], out: [1, 1, 1, 1] }, { args: [3, [[0, 1], [1, 2], [2, 0]]], out: [3] }, { args: [0, []], out: [] }, { args: [1, []], out: [1] }, { args: [5, [[4, 3], [1, 0]]], out: [2, 2, 1] }, { args: [7, [[6, 0], [6, 1], [6, 2], [3, 4], [4, 3]]], out: [4, 2, 1] }, { args: [4, [[0, 3], [3, 0], [1, 1]]], out: [2, 1, 1] }],
      perf: { make: () => { const e = []; for (let i = 0; i + 1 < 50000; i++) e.push([i, i + 1]); return [50000, e]; }, note: "50,000 ducks in one line. A recursive DFS overflows the stack." },
      hints: ["Build the adjacency list. One walk from a duck finds its whole flock.", "Use your own stack instead of recursion, and count the nodes you take from it.", "For every duck that is not seen: mark it, put it on a stack, then pop, count, and push all unseen neighbours. Add the count to a list and sort it in descending order."],
      sol: { py: `def flockSizes(n, ropes):
    graph = [[] for _ in range(n)]
    for a, b in ropes:
        graph[a].append(b)
        graph[b].append(a)
    seen = [False] * n
    sizes = []
    for start in range(n):
        if seen[start]:
            continue
        seen[start] = True
        stack, size = [start], 0
        while stack:
            u = stack.pop()
            size += 1
            for v in graph[u]:
                if not seen[v]:
                    seen[v] = True
                    stack.append(v)
        sizes.append(size)
    return sorted(sizes, reverse=True)`, js: `function flockSizes(n, ropes) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b] of ropes) {
    graph[a].push(b);
    graph[b].push(a);
  }
  const seen = new Array(n).fill(false);
  const sizes = [];
  for (let start = 0; start < n; start++) {
    if (seen[start]) continue;
    seen[start] = true;
    const stack = [start];
    let size = 0;
    while (stack.length) {
      const u = stack.pop();
      size++;
      for (const v of graph[u]) {
        if (!seen[v]) {
          seen[v] = true;
          stack.push(v);
        }
      }
    }
    sizes.push(size);
  }
  return sizes.sort((a, b) => b - a);
}` },
      cx: { t: "O(V + E), plus sorting the sizes", s: "O(V + E)" } },
    side: [{ t: "Find if Path Exists in Graph", slug: "find-if-path-exists-in-graph", d: "Easy" }, { t: "Keys and Rooms", slug: "keys-and-rooms", d: "Medium" }, { t: "All Paths From Source to Target", slug: "all-paths-from-source-to-target", d: "Medium" }],
  },

  { n: 84,
    goal: "Treat a grid as a graph and flood whole regions at once.",
    bug: { name: "Wraparound Water Strider", blurb: "Steps off the left edge, lands on index -1 and floods the far side of the map." },
    lesson: [
      { h: "A grid is a graph", p: "Each cell is a node. Its edges lead to the cells above, below, left and right. No adjacency list is needed, because the neighbours follow from row and column.\n\nAlways read the task: some count diagonals too, which gives 8 neighbours and can join regions that 4 neighbours keep apart.\n\nWith R rows and C columns there are R · C nodes and fewer than 4 · R · C steps between them, so a full search costs O(R · C)." },
      { h: "Flood fill", p: "Start in one cell and spread to every connected cell of the same kind, like the paint bucket in a drawing program. This is plain DFS or BFS. The marks can go into the grid itself: overwrite a visited cell, and it no longer matches.\n\nCheck the borders **before** you read the cell. In Python `grid[-1]` is no error, it silently reads the last row.", code: { py: `def flood(grid, r, c):
    """Sinks the island at (r, c), returns its area."""
    if not (0 <= r < len(grid) and 0 <= c < len(grid[0])):
        return 0
    if grid[r][c] != 1:
        return 0
    grid[r][c] = 0                 # mark as visited
    return (1 + flood(grid, r + 1, c) + flood(grid, r - 1, c)
              + flood(grid, r, c + 1) + flood(grid, r, c - 1))`, js: `// Sinks the island at (r, c), returns its area.
function flood(grid, r, c) {
  if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return 0;
  if (grid[r][c] !== 1) return 0;
  grid[r][c] = 0;                  // mark as visited
  return 1 + flood(grid, r + 1, c) + flood(grid, r - 1, c)
           + flood(grid, r, c + 1) + flood(grid, r, c - 1);
}` }, key: "First the border check, then the cell, then mark, then spread." },
      { h: "Counting islands", p: "Scan the grid row by row. Each time you meet land, you have found a **new** island: count it and sink all of it at once. When the scan gets to its other cells, they are water already.\n\nIt is the component count from the last level. Every cell is flooded at most once, so four nested directions inside two loops still make O(R · C).", code: { py: `def count_islands(grid):
    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == 1:
                count += 1
                flood(grid, r, c)
    return count`, js: `function countIslands(grid) {
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        count++;
        flood(grid, r, c);
      }
    }
  }
  return count;
}` } },
      { h: "Start from the border", p: "Which ponds are fully enclosed by land? Testing each pond for a way out is clumsy. Turn it round: flood from every water cell on the **border** first. All water that gets wet this way is open. What is left is enclosed.\n\nThe same trick finds cells from which water can reach the sea: start at the sea and climb upwards.", key: "If many cells ask \"can I reach the edge?\", start at the edge." },
      { h: "Two practical warnings", p: "**Depth.** On a grid of 300 x 300 one region can hold 90,000 cells, and a recursive flood may nest almost as deep. Use your own stack or a queue for big grids.\n\n**Side effects.** Sinking cells destroys the input. In an interview, ask whether that is allowed. If not, use a separate table of seen cells or copy the grid first." },
    ],
    questions: [
      { t: "num", d: 1, q: "1 is land. Neighbours are up, down, left and right. How many islands are there?", code: `grid = ["1100",
        "0100",
        "0011"]`, a: 2, why: "The upper three cells form one island. The lower two touch it only diagonally, which does not count here." },
      { t: "num", d: 1, q: "A grid is at least 2 x 2. How many neighbours does a corner cell have without diagonals?", a: 2, why: "Two of the four directions leave the grid. That is why you need the border check." },
      { t: "mcq", d: 1, q: "You count islands and \"sink\" each one you find. Why?", o: ["So that its cells are not counted again", "So that the scan can stop earlier", "So that its neighbours become land", "So that the grid needs less memory"], why: "Overwriting the cells is a way of marking them as visited." },
      { t: "mcq", d: 1, q: "What does counting islands cost on a grid with R rows and C columns?", o: ["O(R · C)", "O(R + C)", "O((R · C)²)", "O(4^(R · C))"], why: "Each cell is scanned once and flooded at most once, with four checks each." },
      { t: "out", d: 2, q: "The code wants the left neighbour of the first cell. What does this print?", code: `row = [7, 0, 0, 5]
c = 0
left = row[c - 1]
print(left)`, o: ["5", "7", "0", "None"], why: "Index -1 means the last item in Python, so there is no error, only a wrong neighbour. Check the border first." },
      { t: "bug", d: 2, q: "Should return the area of the island at (r, c). Which line is wrong?", code: `def area(g, r, c):
    if not (0 <= r < len(g) and 0 <= c < len(g[0])):
        return 0
    if g[r][c] == 0:
        return 0
    g[r][c] = 0
    steps = [(1, 0), (-1, 0), (0, 1), (1, 0)]
    return 1 + sum(area(g, r+a, c+b) for a, b in steps)`, line: 7, fix: `    steps = [(1, 0), (-1, 0), (0, 1), (0, -1)]`, check: `assert area([[0, 1], [1, 1]], 0, 1) == 3
assert area([[1, 1, 1]], 0, 2) == 3
assert area([[0]], 0, 0) == 0`, why: "Down is listed twice and left is missing, so parts of an island that need a step to the left are lost." },
      { t: "order", d: 2, q: "area(g, r, c) sinks an island and returns its size (0 for water). Rebuild the search for the biggest one.", lines: ["def biggest(g):", "    best = 0", "    for r in range(len(g)):", "        for c in range(len(g[0])):", "            best = max(best, area(g, r, c))", "    return best"], check: `def area(g, r, c):
    if not (0 <= r < len(g) and 0 <= c < len(g[0])) or g[r][c] == 0:
        return 0
    g[r][c] = 0
    return 1 + area(g, r + 1, c) + area(g, r - 1, c) + area(g, r, c + 1) + area(g, r, c - 1)
assert biggest([[1, 0, 1], [0, 0, 1]]) == 2
assert biggest([[0]]) == 0`, why: "Rows outside, columns inside, and one call per cell. Calls on water or sunk land return 0 at once." },
      { t: "mcq", d: 2, q: "You need all water cells that cannot reach the border of the map. What is the simplest plan?", o: ["Flood from the border, keep what stays dry", "Flood from each cell and look for a border", "Check the four neighbours of each cell", "Delete the first and last row and column"], why: "A single flood from the border marks all open water in O(R · C). Asking each cell on its own repeats the same walks." },
      { t: "mcq", d: 3, q: "You count islands of different shape (moving is allowed, turning is not). What do you store for each island?", o: ["Its cells relative to its first scanned cell", "Its cells as absolute rows and columns", "Its area together with its perimeter", "The width and height of its bounding box"], why: "Relative positions are equal exactly when one island is a shifted copy of the other. Different shapes can share area, perimeter and box." },
      { t: "num", d: 3, q: "On a 6 x 6 chessboard all dark squares are land. How many islands are there with 4 neighbours per cell?", a: 18, why: "Dark squares touch only at the corners, so each of the 18 is its own island. With diagonals it would be one single island." },
    ],
    code: { title: "Hidden Ponds", level: "Medium",
      prompt: "On the map `grid`, 0 is water and 1 is land. Water cells that touch up, down, left or right belong together.\n\nA **hidden pond** is a group of water cells that is completely surrounded by land: none of its cells lies on the border of the map.\n\nReturn how many hidden ponds there are. You may change the grid.\n\nThe map has at least one row and one column and up to 300 x 300 cells. A deep recursion can overflow the stack.",
      fn: "hiddenPonds", args: ["grid"],
      tests: [{ args: [[[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1]]], out: 1 }, { args: [[[1, 1, 1], [1, 0, 1], [1, 0, 1]]], out: 0 }, { args: [[[1, 1, 1, 1, 1], [1, 0, 1, 0, 1], [1, 1, 0, 1, 1], [1, 1, 1, 1, 1]]], out: 3 }, { args: [[[0]]], out: 0 }, { args: [[[1]]], out: 0 }, { args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], out: 0 }, { args: [[[1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 1], [1, 0, 1, 1, 0, 1], [1, 0, 1, 0, 1, 1], [1, 0, 0, 1, 1, 0], [1, 1, 1, 1, 1, 1]]], out: 2 }, { args: [[[1, 1, 1, 1, 1], [1, 0, 1, 0, 0], [1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]]], out: 2 }],
      perf: { make: () => { const g = []; for (let r = 0; r < 300; r++) { const row = []; for (let c = 0; c < 300; c++) row.push(r === 0 || c === 0 || r === 299 || c === 299 || (r === 150 && c !== 150) ? 1 : 0); g.push(row); } return [g]; }, note: "300 x 300 cells with one huge pond. Deep recursion overflows, and one search per cell is too slow." },
      hints: ["Which water can never be part of a hidden pond? Get rid of it first.", "Write one helper that floods from a cell and turns its water into land. Use a stack, not recursion.", "Flood from every water cell on the border. Then scan the grid: each water cell you still meet is a new hidden pond. Count it and flood it."],
      sol: { py: `def hiddenPonds(grid):
    rows, cols = len(grid), len(grid[0])

    def fill(r, c):                    # turns this water into land
        if grid[r][c] != 0:
            return 0
        grid[r][c] = 1
        stack = [(r, c)]
        while stack:
            r, c = stack.pop()
            for a, b in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= a < rows and 0 <= b < cols and grid[a][b] == 0:
                    grid[a][b] = 1
                    stack.append((a, b))
        return 1

    for r in range(rows):              # open water first
        fill(r, 0)
        fill(r, cols - 1)
    for c in range(cols):
        fill(0, c)
        fill(rows - 1, c)
    return sum(fill(r, c) for r in range(rows) for c in range(cols))`, js: `function hiddenPonds(grid) {
  const rows = grid.length, cols = grid[0].length;
  function fill(r0, c0) {              // turns this water into land
    if (grid[r0][c0] !== 0) return 0;
    grid[r0][c0] = 1;
    const stack = [[r0, c0]];
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (a >= 0 && b >= 0 && a < rows && b < cols && grid[a][b] === 0) {
          grid[a][b] = 1;
          stack.push([a, b]);
        }
      }
    }
    return 1;
  }
  for (let r = 0; r < rows; r++) { fill(r, 0); fill(r, cols - 1); }  // open water first
  for (let c = 0; c < cols; c++) { fill(0, c); fill(rows - 1, c); }
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) count += fill(r, c);
  }
  return count;
}` },
      cx: { t: "O(rows · cols)", s: "O(rows · cols) for the stack" } },
    side: [{ t: "Number of Islands", slug: "number-of-islands", d: "Medium" }, { t: "Max Area of Island", slug: "max-area-of-island", d: "Medium" }, { t: "Flood Fill", slug: "flood-fill", d: "Easy" }],
  },

  { n: 85,
    goal: "Put tasks in an order where nothing starts before what it needs.",
    bug: { name: "Deadlock Dung Beetle", blurb: "A waits for B, B waits for A. It rolls the same job in a circle for ever." },
    lesson: [
      { h: "First this, then that", p: "Socks before shoes. Flour before dough. A library before the program that uses it. Draw an edge a → b for \"a must come before b\".\n\nA **topological order** lists all nodes so that every edge points forward. It exists exactly when the directed graph has no loop. Such a graph is called a **DAG**, a directed acyclic graph.\n\nThere is often more than one valid order: tasks that do not depend on each other can go either way.", key: "A topological order exists exactly when there is no cycle." },
      { h: "Kahn's algorithm", p: "What can you do right now? Anything with no open requirement, that is, **in-degree 0**. Do it, cross out its outgoing edges, and look which tasks have become free.", code: { py: `from collections import deque

def topo_order(graph):
    need = [0] * len(graph)            # in-degrees
    for u in range(len(graph)):
        for v in graph[u]:
            need[v] += 1
    queue = deque(u for u in range(len(graph)) if need[u] == 0)
    order = []
    while queue:
        u = queue.popleft()
        order.append(u)
        for v in graph[u]:
            need[v] -= 1               # u is done
            if need[v] == 0:
                queue.append(v)
    return order if len(order) == len(graph) else []`, js: `function topoOrder(graph) {
  const need = new Array(graph.length).fill(0);   // in-degrees
  for (const next of graph) for (const v of next) need[v]++;
  const order = [];                               // doubles as the queue
  for (let u = 0; u < graph.length; u++) if (need[u] === 0) order.push(u);
  for (let i = 0; i < order.length; i++) {
    for (const v of graph[order[i]]) {
      need[v]--;                                  // order[i] is done
      if (need[v] === 0) order.push(v);
    }
  }
  return order.length === graph.length ? order : [];
}` } },
      { h: "It finds loops for free", p: "The tasks in a loop all wait for each other. None of them ever reaches in-degree 0, and neither does anything that depends on them. So they never enter the queue.\n\nIf the result has fewer nodes than the graph, there is a cycle. That one comparison answers questions like \"can all courses be finished?\".\n\nEvery node and every edge is handled once: O(V + E).", key: "Output shorter than n means there is a cycle." },
      { h: "The DFS way", p: "A DFS finishes a node only after everything reachable from it is finished. So write each node down when it is **done** (postorder) and reverse the list at the end. Now each node stands before everything it points to.\n\nThis short version trusts that there is no loop. The next level adds the check.", code: { py: `def topo_dfs(graph):
    seen, done = set(), []
    def visit(u):
        seen.add(u)
        for v in graph[u]:
            if v not in seen:
                visit(v)
        done.append(u)          # everything after u is in
    for u in range(len(graph)):
        if u not in seen:
            visit(u)
    return done[::-1]`, js: `function topoDfs(graph) {
  const seen = new Set(), done = [];
  function visit(u) {
    seen.add(u);
    for (const v of graph[u]) if (!seen.has(v)) visit(v);
    done.push(u);               // everything after u is in
  }
  for (let u = 0; u < graph.length; u++) if (!seen.has(u)) visit(u);
  return done.reverse();
}` } },
      { h: "Why the order is so useful", p: "In topological order, all requirements of a node are finished before you get to it. So you can compute values along the way in one pass:\n\n- Earliest finish time: own time plus the latest finish of all requirements\n- Number of paths: the sum over all incoming nodes\n- Longest path, which is hard in general graphs but easy here\n\nThis is dynamic programming on a graph. You will see much more of it in the Deep." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which graphs have a topological order?", o: ["Directed graphs without cycles", "All directed graphs", "Undirected graphs without cycles", "Directed graphs that are connected"], why: "On a cycle each node would have to come before itself. Without directions there is no before at all." },
      { t: "mcq", d: 1, q: "Which nodes does Kahn's algorithm put in the queue first?", o: ["Those with in-degree 0", "Those with out-degree 0", "Those with the highest degree", "Those with the smallest number"], why: "In-degree 0 means nothing has to happen before, so the task can start right away." },
      { t: "num", d: 1, q: "Edges: A→C, B→C, D→C, C→E. What is the in-degree of C?", a: 3, why: "A, B and D point to C. The edge to E leaves C, so it counts for the out-degree." },
      { t: "mcq", d: 1, q: "Kahn's algorithm stops after 7 of 10 nodes. What does that prove?", o: ["The graph has a cycle", "The graph is not connected", "Three nodes have no edges", "It started at the wrong node"], why: "The other three never reached in-degree 0: they are on a cycle or wait for one. Nodes without edges would come out at once." },
      { t: "out", d: 2, q: "need holds the in-degrees. What does this print?", code: `g = {0: [2], 1: [3, 2], 2: [4], 3: [4], 4: []}
need = {0: 0, 1: 0, 2: 2, 3: 1, 4: 2}
q = [0, 1]
for u in q:
    for v in g[u]:
        need[v] -= 1
        if need[v] == 0:
            q.append(v)
print(q)`, o: ["[0, 1, 3, 2, 4]", "[0, 1, 2, 3, 4]", "[0, 1, 3, 4, 2]", "[0, 2, 1, 3, 4]"], why: "After 0, node 2 still waits for 1. Node 1 frees 3 first and then 2, following its list. 4 needs both." },
      { t: "bug", d: 2, q: "Should tell if all tasks can be done; need holds the in-degrees. Which line is wrong?", code: `def can_finish(g, need):
    q = [u for u in g if need[u] == 0]
    for u in q:
        for v in g[u]:
            need[v] -= 1
            if need[v] >= 0:
                q.append(v)
    return len(q) == len(g)`, line: 6, fix: `            if need[v] == 0:`, check: `assert can_finish({0: [2], 1: [2], 2: []}, {0: 0, 1: 0, 2: 2}) is True
assert can_finish({0: [1], 1: [0]}, {0: 1, 1: 1}) is False
assert can_finish({0: [1], 1: [2], 2: [1]}, {0: 0, 1: 2, 2: 1}) is False`, why: "A task is free only when its last requirement is done. With >= 0 it is queued once for every requirement." },
      { t: "order", d: 2, q: "g maps each node to the nodes it points to. Rebuild the function that computes all in-degrees.", lines: ["def in_degrees(g):", "    need = {u: 0 for u in g}", "    for u in g:", "        for v in g[u]:", "            need[v] += 1", "    return need"], check: `assert in_degrees({0: [1, 2], 1: [2], 2: []}) == {0: 0, 1: 1, 2: 2}`, why: "Start every node at 0, so that nodes nobody points to are in the result as well." },
      { t: "num", d: 2, q: "A must come before B and C. B and C must come before D. How many different valid orders are there?", a: 2, why: "A is first and D is last. Only B and C can swap: ABCD and ACBD." },
      { t: "mcq", d: 3, q: "Each course takes one term, and you may take any number at once. What is the fewest number of terms?", o: ["The nodes on the longest path", "The edges on the longest path", "The largest in-degree plus one", "The number of nodes with in-degree 0"], why: "The courses on the longest chain must come one after another, and everything else fits beside them. Count its nodes, not its edges." },
      { t: "mcq", d: 3, q: "Of all valid orders you need the one that comes first when compared number by number. What changes in Kahn's algorithm?", o: ["A min-heap replaces the queue", "Each neighbour list is sorted first", "The finished order is sorted", "Nodes start from the largest number"], why: "At every step you must pick the smallest free task. Sorted neighbour lists do not help, since free tasks come from different nodes." },
    ],
    code: { title: "Build the Dam", level: "Medium",
      prompt: "A dam consists of `n` jobs, numbered 0 to n - 1. Job `i` takes `times[i]` hours. Each pair `[a, b]` in `before` means that job `a` must be finished before job `b` can start.\n\nYou have plenty of beavers, so any number of jobs can run at the same time, and a job starts as soon as all its requirements are done.\n\nReturn how many hours it takes until the whole dam is built. If the jobs wait for each other in a circle, return -1. With no jobs, return 0.\n\nUp to 30,000 jobs and 60,000 pairs. All times are at least 1. A pair may be listed twice.",
      fn: "buildDam", args: ["times", "before"],
      tests: [{ args: [[3, 2, 5], [[0, 2], [1, 2]]], out: 8 }, { args: [[1, 1], [[0, 1], [1, 0]]], out: -1 }, { args: [[4, 9, 2], []], out: 9 }, { args: [[], []], out: 0 }, { args: [[7], []], out: 7 }, { args: [[1, 2, 3, 4], [[0, 1], [1, 2], [2, 3]]], out: 10 }, { args: [[5, 1, 1, 10, 1], [[0, 1], [1, 4], [2, 3], [3, 4], [2, 1]]], out: 12 }, { args: [[2, 2, 2, 2], [[0, 1], [1, 2], [2, 1], [0, 3]]], out: -1 }, { args: [[3, 4], [[1, 0], [1, 0]]], out: 7 }],
      perf: { make: () => { const n = 30000, t = [], b = []; for (let i = 0; i < n; i++) { t.push(1 + (i * 31) % 9); if (i + 3 < n) b.push([i, i + 3]); if (i + 10 < n) b.push([i, i + 10]); } return [t, b]; }, note: "30,000 jobs. Trying every chain of jobs separately would take for ever." },
      hints: ["When can job b start? Look at the finish times of everything it waits for.", "If you handle jobs in topological order, all requirements of a job have their finish time already.", "Kahn's algorithm with an extra array: start[b] = max(start[b], start[a] + times[a]) for every edge. The answer is the largest start + time. If some job never becomes free, return -1."],
      sol: { py: `def buildDam(times, before):
    n = len(times)
    graph = [[] for _ in range(n)]
    need = [0] * n
    for a, b in before:
        graph[a].append(b)
        need[b] += 1
    start = [0] * n                    # earliest start of each job
    queue = deque(j for j in range(n) if need[j] == 0)
    done = hours = 0
    while queue:
        a = queue.popleft()
        done += 1
        end = start[a] + times[a]
        hours = max(hours, end)
        for b in graph[a]:
            start[b] = max(start[b], end)
            need[b] -= 1
            if need[b] == 0:
                queue.append(b)
    return hours if done == n else -1`, js: `function buildDam(times, before) {
  const n = times.length;
  const graph = Array.from({ length: n }, () => []);
  const need = new Array(n).fill(0);
  for (const [a, b] of before) {
    graph[a].push(b);
    need[b]++;
  }
  const start = new Array(n).fill(0);  // earliest start of each job
  const queue = [];
  for (let j = 0; j < n; j++) if (need[j] === 0) queue.push(j);
  let hours = 0;
  for (let i = 0; i < queue.length; i++) {
    const a = queue[i];
    const end = start[a] + times[a];
    hours = Math.max(hours, end);
    for (const b of graph[a]) {
      start[b] = Math.max(start[b], end);
      need[b]--;
      if (need[b] === 0) queue.push(b);
    }
  }
  return queue.length === n ? hours : -1;
}` },
      cx: { t: "O(V + E)", s: "O(V + E)" } },
    side: [{ t: "Course Schedule", slug: "course-schedule", d: "Medium" }, { t: "Course Schedule II", slug: "course-schedule-ii", d: "Medium" }, { t: "Find All Possible Recipes from Given Supplies", slug: "find-all-possible-recipes-from-given-supplies", d: "Medium" }],
  },

  { n: 86,
    goal: "Spot a loop in any graph, and split nodes into two sides when you can.",
    bug: { name: "Circular Cicada", blurb: "Imports itself through a friend and sings the same loop all summer long." },
    lesson: [
      { h: "A loop without directions", p: "In an undirected graph, run a DFS and remember where you came from. A neighbour that is already seen and is **not** the node you just came from means there is a second way to it: a **cycle**.\n\nYou must leave out the parent. The edge back to it is the same edge you just used, not a loop.\n\nA connected graph without cycles is a tree and has exactly V - 1 edges. One more edge always closes a cycle." },
      { h: "A loop with directions: three states", p: "In a directed graph \"already seen\" is not enough. Two ways can meet at one node without any loop. What matters is whether the node is **still open**, that is, on the path you are walking right now.\n\n- 0: not visited\n- 1: open, on the current path\n- 2: finished\n\nAn edge to an open node closes a cycle. An edge to a finished node is harmless.", code: { py: `def has_cycle(graph):
    state = [0] * len(graph)
    def visit(u):
        state[u] = 1                   # open
        for v in graph[u]:
            if state[v] == 1:
                return True            # back onto our own path
            if state[v] == 0 and visit(v):
                return True
        state[u] = 2                   # finished
        return False
    return any(state[u] == 0 and visit(u)
               for u in range(len(graph)))`, js: `function hasCycle(graph) {
  const state = new Array(graph.length).fill(0);
  function visit(u) {
    state[u] = 1;                      // open
    for (const v of graph[u]) {
      if (state[v] === 1) return true; // back onto our own path
      if (state[v] === 0 && visit(v)) return true;
    }
    state[u] = 2;                      // finished
    return false;
  }
  return graph.some((_, u) => state[u] === 0 && visit(u));
}` }, key: "Undirected: a seen neighbour that is not the parent. Directed: an edge to an open node." },
      { h: "Two colours", p: "Can you split the nodes into two teams so that every edge joins different teams? Such a graph is **bipartite**. Rivals on two boats, workers and jobs, black and white squares.\n\nTry it: colour one node, give all its neighbours the other colour, and go on. You never have a choice, so if two neighbours end up with the same colour, no split exists.", code: { py: `def two_colour(graph):
    colour = {}
    for start in range(len(graph)):
        if start in colour:
            continue
        colour[start] = 0
        stack = [start]
        while stack:
            u = stack.pop()
            for v in graph[u]:
                if v not in colour:
                    colour[v] = 1 - colour[u]
                    stack.append(v)
                elif colour[v] == colour[u]:
                    return None        # clash
    return colour`, js: `function twoColour(graph) {
  const colour = new Array(graph.length).fill(-1);
  for (let start = 0; start < graph.length; start++) {
    if (colour[start] !== -1) continue;
    colour[start] = 0;
    const stack = [start];
    while (stack.length) {
      const u = stack.pop();
      for (const v of graph[u]) {
        if (colour[v] === -1) {
          colour[v] = 1 - colour[u];
          stack.push(v);
        } else if (colour[v] === colour[u]) return null;  // clash
      }
    }
  }
  return colour;
}` } },
      { h: "Odd loops are the problem", p: "Walk around a loop and switch the colour at each step. After an even number of steps you are back at the first colour. After an odd number you are not, and the last edge joins two equal colours.\n\nSo a graph is bipartite exactly when it has **no cycle of odd length**. Trees have no cycles at all, so every tree can be two-coloured: even depth, odd depth.", key: "Two colours work exactly when there is no odd cycle." },
      { h: "Where this shows up", p: "- Circular imports, spreadsheet cells that refer to themselves, deadlocks: directed cycles\n- \"Is this graph a valid tree?\": connected and no cycle, or connected with V - 1 edges\n- \"Split into two groups so that no two enemies are together\": two-colouring\n\nDo not forget that a graph may have several pieces. Start a new walk from every node that is still unvisited, or you miss the loop in the other pond." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "DFS on an undirected graph meets a seen neighbour that is not the parent. What does that mean?", o: ["There is a cycle", "The graph is a tree", "The graph has two components", "The walk took a wrong turn"], why: "There are now two different ways to that node, and together they form a loop." },
      { t: "mcq", d: 1, q: "Directed cycle check with three states: when is a node \"open\"?", o: ["While it is on the current DFS path", "Before it is visited at all", "After all its neighbours are done", "When it has no incoming edges"], why: "Open means: entered but not finished. An edge back to such a node closes a loop." },
      { t: "mcq", d: 1, q: "Can the corners of a triangle be coloured with two colours so that every edge joins different colours?", o: ["No, a loop of odd length forces a clash", "Yes, by alternating the two colours", "Yes, if the edges have no direction", "No, a loop of any length fails"], why: "Two corners take the two colours, and the third touches both. A loop of length 4 would work." },
      { t: "num", d: 1, q: "A connected undirected graph has 12 nodes and no cycle. How many edges does it have?", a: 11, why: "Connected without a cycle is a tree, and a tree has V - 1 edges." },
      { t: "out", d: 2, q: "What does this print?", code: `g = {0: [1, 3], 1: [0, 2], 2: [1, 3], 3: [2, 0]}
col, stack = {0: 0}, [0]
while stack:
    u = stack.pop()
    for v in g[u]:
        if v not in col:
            col[v] = 1 - col[u]
            stack.append(v)
print([col[i] for i in range(4)])`, o: ["[0, 1, 0, 1]", "[0, 1, 1, 0]", "[0, 1, 2, 3]", "[0, 0, 1, 1]"], why: "Around the loop 0-1-2-3 the colours alternate. The loop has even length, so it works out." },
      { t: "bug", d: 2, q: "Should detect a directed cycle reachable from u. All states start at 0. Which line is wrong?", code: `def cyclic(g, u, state):
    state[u] = 1
    for v in g[u]:
        if state[v] == 1:
            return True
        if state[v] == 0 and cyclic(g, v, state):
            return True
    state[u] = 1
    return False`, line: 8, fix: `    state[u] = 2`, check: `assert cyclic({0: [1, 2], 1: [3], 2: [3], 3: []}, 0, [0] * 4) is False
assert cyclic({0: [1], 1: [2], 2: [1]}, 0, [0] * 3) is True`, why: "A finished node must stop counting as open. Otherwise two ways that meet at one node look like a loop." },
      { t: "order", d: 2, q: "col is a dict. Rebuild the check whether the piece around u can be two-coloured, starting with colour c.", lines: ["def two_colour(g, u, col, c):", "    if u in col:", "        return col[u] == c", "    col[u] = c", "    return all(two_colour(g, v, col, 1 - c) for v in g[u])"], check: `assert two_colour({0: [1, 3], 1: [0, 2], 2: [1, 3], 3: [2, 0]}, 0, {}, 0) is True
assert two_colour({0: [1, 2], 1: [0, 2], 2: [0, 1]}, 0, {}, 0) is False`, why: "A coloured node must already have the wanted colour. A new one gets it, and its neighbours are asked for the other colour." },
      { t: "multi", d: 2, q: "Which undirected graphs can be coloured with two colours? Pick all.", o: ["A loop of 8 nodes", "Any tree", "A loop of 5 nodes", "4 nodes, each joined to all others"], n: 2, why: "Even loops and graphs without loops work. In the last graph any three nodes form a triangle, which is an odd loop." },
      { t: "mcq", d: 3, q: "Why is \"a seen node again\" not enough to prove a cycle in a directed graph?", o: ["Two paths can meet without forming a loop", "Directed graphs rarely contain a loop", "DFS may visit a node several times", "The edge back to the parent is harmless"], why: "In a→b, a→c, b→d, c→d the node d is met twice, but no way leads back. The edge back to a parent is a real loop here." },
      { t: "num", d: 3, q: "An undirected graph has 10 nodes, 12 edges and 3 connected pieces. How many edges must go so that no cycle is left and the pieces stay whole?", a: 5, why: "Three trees on 10 nodes have 10 - 3 = 7 edges in total. 12 - 7 = 5 are too many." },
    ],
    code: { title: "Two Boats, Many Rivals", level: "Medium",
      prompt: "`n` ducks, numbered 0 to n - 1, travel on two boats, boat 0 and boat 1. Each pair `[a, b]` in `rivals` must not sit in the same boat.\n\nReturn a list with the boat of each duck. To make the answer unique: whenever a duck could go in either boat, look at its whole group (all ducks linked by rivalries) and put the duck with the **smallest number** of the group in boat 0.\n\nIf it is impossible, return `[]`. A duck without rivals sits in boat 0. For `n = 0` the answer is `[]` too.",
      fn: "twoBoats", args: ["n", "rivals"],
      tests: [{ args: [4, [[0, 1], [1, 2], [2, 3]]], out: [0, 1, 0, 1] }, { args: [3, [[0, 1], [1, 2], [2, 0]]], out: [] }, { args: [5, [[3, 1], [4, 2]]], out: [0, 0, 0, 1, 1] }, { args: [0, []], out: [] }, { args: [3, []], out: [0, 0, 0] }, { args: [2, [[1, 0], [0, 1]]], out: [0, 1] }, { args: [6, [[5, 4], [4, 3], [3, 5], [0, 1]]], out: [] }, { args: [6, [[0, 5], [5, 2], [2, 4], [4, 0], [1, 3]]], out: [0, 0, 0, 1, 1, 1] }, { args: [5, [[0, 4], [1, 4], [2, 4], [3, 4]]], out: [0, 0, 0, 0, 1] }],
      hints: ["Once one duck of a group has a boat, are the others still free to choose?", "Give every rival the other boat and keep going. If a rival already sits in the same boat, there is no solution.", "Go through the ducks from 0 upwards. If a duck has no boat yet, it is the smallest of its group: put it in boat 0 and spread with a stack or queue."],
      sol: { py: `def twoBoats(n, rivals):
    graph = [[] for _ in range(n)]
    for a, b in rivals:
        graph[a].append(b)
        graph[b].append(a)
    boat = [None] * n
    for start in range(n):             # smallest number of a new group
        if boat[start] is not None:
            continue
        boat[start] = 0
        stack = [start]
        while stack:
            u = stack.pop()
            for v in graph[u]:
                if boat[v] is None:
                    boat[v] = 1 - boat[u]
                    stack.append(v)
                elif boat[v] == boat[u]:
                    return []          # rivals in one boat
    return boat`, js: `function twoBoats(n, rivals) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b] of rivals) {
    graph[a].push(b);
    graph[b].push(a);
  }
  const boat = new Array(n).fill(-1);
  for (let start = 0; start < n; start++) {  // smallest number of a new group
    if (boat[start] !== -1) continue;
    boat[start] = 0;
    const stack = [start];
    while (stack.length) {
      const u = stack.pop();
      for (const v of graph[u]) {
        if (boat[v] === -1) {
          boat[v] = 1 - boat[u];
          stack.push(v);
        } else if (boat[v] === boat[u]) return [];  // rivals in one boat
      }
    }
  }
  return boat;
}` },
      cx: { t: "O(V + E)", s: "O(V + E)" } },
    side: [{ t: "Is Graph Bipartite?", slug: "is-graph-bipartite", d: "Medium" }, { t: "Possible Bipartition", slug: "possible-bipartition", d: "Medium" }, { t: "Find Eventual Safe States", slug: "find-eventual-safe-states", d: "Medium" }],
  },

  { n: 87,
    goal: "Merge groups and ask \"same group?\" in almost constant time.",
    bug: { name: "Rootless Roach", blurb: "Links two members instead of their leaders, and splits the very groups it meant to join." },
    lesson: [
      { h: "Groups that only grow", p: "Edges arrive one at a time, and between them you are asked: are these two connected? A new BFS for each question costs O(V + E) every time.\n\n**Union-find**, also called disjoint set union (DSU), is made for this. Each group has one leader, its **root**. Two operations:\n\n- `find(x)`: who leads the group of x?\n- `union(a, b)`: merge the two groups\n\nTwo nodes are connected exactly when they have the same root.", key: "Same root = same group." },
      { h: "A forest in one array", p: "`parent[x]` points one step towards the root, and a root points to itself. Two small tricks keep the paths short:\n\n- **Path compression**: while you climb, let nodes skip ahead\n- **Union by size**: hang the smaller tree under the larger one", code: { py: `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]  # skip
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False               # already together
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a             # small under large
        self.size[a] += self.size[b]
        return True`, js: `class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = new Array(n).fill(1);
  }
  find(x) {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];  // skip
      x = this.parent[x];
    }
    return x;
  }
  union(a, b) {
    a = this.find(a); b = this.find(b);
    if (a === b) return false;         // already together
    if (this.size[a] < this.size[b]) [a, b] = [b, a];
    this.parent[b] = a;                // small under large
    this.size[a] += this.size[b];
    return true;
  }
}` } },
      { h: "Always join the roots", p: "The classic mistake is `parent[a] = b`. It moves a alone and leaves the rest of its group behind, or tears a out of a group it already had.\n\nFirst climb to both roots, then point one **root** at the other. That way whole groups move together, because everybody else still points up to their old root, and that root now has a new boss.", key: "Union connects roots, never the members you were given." },
      { h: "How fast is it?", p: "Without tricks the tree can become a chain, and find takes O(n). With union by size alone it is O(log n). With both tricks the average cost per operation is O(α(n)), where α, the inverse Ackermann function, is at most 4 for any input that fits in this universe. Call it almost constant.\n\nThe structure needs only O(n) memory, and it does not even store the edges." },
      { h: "What you get for free", p: "- **Number of groups**: start with n, subtract 1 for each union that returns True\n- **Cycle check** for undirected graphs: an edge whose ends already share a root closes a loop\n- **Group sizes**: stored at the root\n\nIt cannot split groups again. If edges only disappear, read the story backwards: then they appear. And if all edges are known before you ask, a simple DFS does the job as well." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does find(x) return?", o: ["The root of the group of x", "The size of the group of x", "All members of the group of x", "The node that joined after x"], why: "Two nodes are in one group exactly when their roots are the same." },
      { t: "num", d: 1, q: "You start with 10 single nodes and make 6 unions that each join two different groups. How many groups are left?", a: 4, why: "Every successful union turns two groups into one, so the number drops by 1 each time." },
      { t: "mcq", d: 1, q: "Before adding the undirected edge a-b you find that a and b have the same root. What does the edge do?", o: ["It closes a cycle", "It joins two groups", "It makes the group smaller", "It creates a new root"], why: "There is already a way from a to b. One more edge between them gives a loop." },
      { t: "mcq", d: 1, q: "What does path compression do?", o: ["It moves nodes closer to their root", "It deletes nodes that are not needed", "It sorts the nodes of a group", "It hangs small groups under large ones"], why: "While find climbs, it lets the nodes on the way point further up. The last option describes union by size." },
      { t: "out", d: 2, q: "Union without any tricks. What does this print?", code: `p = [0, 1, 2, 3, 4]
def find(x):
    while p[x] != x:
        x = p[x]
    return x
for a, b in [(0, 1), (2, 3), (1, 3)]:
    p[find(a)] = find(b)
print(p)`, o: ["[1, 3, 3, 3, 4]", "[3, 3, 3, 3, 4]", "[0, 0, 2, 2, 4]", "[1, 1, 3, 3, 4]"], why: "The third union points root 1 at root 3. Node 0 still points to 1 and reaches 3 in two steps." },
      { t: "bug", d: 2, q: "Should merge the groups of a and b. Which line is wrong?", code: `def union(p, a, b):
    ra, rb = find(p, a), find(p, b)
    if ra == rb:
        return False
    p[a] = rb
    return True`, line: 5, fix: `    p[ra] = rb`, check: `def find(p, x):
    while p[x] != x:
        x = p[x]
    return x
p = [0, 1, 2, 3]
assert union(p, 0, 1) and union(p, 0, 2)
assert find(p, 0) == find(p, 1) == find(p, 2)
assert not union(p, 1, 2)`, why: "Only the root may be redirected. p[a] = rb tears a out of its group and leaves the others behind." },
      { t: "order", d: 2, q: "Rebuild the recursive find that points every node on the way straight at the root.", lines: ["def find(p, x):", "    if p[x] == x:", "        return x", "    p[x] = find(p, p[x])", "    return p[x]"], check: `p = [0, 0, 1, 2, 4]
assert find(p, 3) == 0
assert p == [0, 0, 0, 0, 4]`, why: "A root returns itself. Everybody else asks the parent, stores the answer and passes it on." },
      { t: "mcq", d: 2, q: "Without union by size and without path compression, how slow can one find get with n nodes?", o: ["O(n)", "O(1)", "O(log n)", "O(n²)"], why: "Unlucky unions build one long chain, and find climbs all of it." },
      { t: "mcq", d: 3, q: "Roads are closed one after another. After each closure you must report the number of groups. How does union-find help?", o: ["Handle the closures backwards, as openings", "Undo the last union after each closure", "Remove the node from its parent array", "Run find on both ends of the closed road"], why: "Union-find can only merge. Read from the end, each closure becomes a new road. A closed road need not match the last union." },
      { t: "mcq", d: 3, q: "When is a plain DFS just as good as union-find for counting groups?", o: ["When all edges are known before you ask", "When you ask again after every new edge", "When edges keep arriving in a stream", "When the edges are too many to store"], why: "One DFS pass over a finished graph is O(V + E). Union-find pays off when questions and new edges alternate." },
    ],
    code: { title: "Tie the Rafts", level: "Medium",
      prompt: "`n` rafts, numbered 0 to n - 1, drift on the delta. One after another, ropes are tied: `ropes[i] = [a, b]` ties raft a to raft b.\n\nReturn a list that says, after **each** rope, how many separate groups of rafts there are.\n\nExample: with 4 rafts and the ropes `[0, 1]`, `[1, 0]`, `[2, 3]` the answer is `[3, 3, 2]`.\n\nUp to 20,000 rafts and 20,000 ropes. Counting the groups from scratch after each rope is too slow. A rope may tie a raft to itself.",
      fn: "tieRafts", args: ["n", "ropes"],
      tests: [{ args: [4, [[0, 1], [1, 0], [2, 3]]], out: [3, 3, 2] }, { args: [3, [[0, 1], [1, 2], [2, 0]]], out: [2, 1, 1] }, { args: [5, []], out: [] }, { args: [1, [[0, 0]]], out: [1] }, { args: [6, [[0, 1], [2, 3], [4, 5], [1, 2], [3, 4], [0, 5]]], out: [5, 4, 3, 2, 1, 1] }, { args: [4, [[0, 1], [0, 2], [0, 3]]], out: [3, 2, 1] }, { args: [5, [[3, 4], [4, 4], [4, 3], [0, 3], [0, 4]]], out: [4, 4, 4, 3, 3] }],
      perf: { make: () => { const e = []; for (let i = 0; i < 20000; i++) e.push(i % 5 === 4 ? [i, (i * 7919) % 20000] : [i, (i + 1) % 20000]); return [20000, e]; }, note: "20,000 rafts and 20,000 ropes. A new search after each rope would be 400 million steps." },
      hints: ["When does a new rope change the number of groups, and by how much?", "Keep a leader for each group. If the two rafts have different leaders, the groups merge.", "Start with count = n. For each rope find both roots. If they differ, point one root at the other and subtract 1. Append count each time. Shorten the paths in find."],
      sol: { py: `def tieRafts(n, ropes):
    parent = list(range(n))
    size = [1] * n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]   # shorten the path
            x = parent[x]
        return x

    out, groups = [], n
    for a, b in ropes:
        a, b = find(a), find(b)
        if a != b:
            if size[a] < size[b]:
                a, b = b, a
            parent[b] = a                   # small group under large
            size[a] += size[b]
            groups -= 1
        out.append(groups)
    return out`, js: `function tieRafts(n, ropes) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array(n).fill(1);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];        // shorten the path
      x = parent[x];
    }
    return x;
  };
  let groups = n;
  return ropes.map(([p, q]) => {
    let a = find(p), b = find(q);
    if (a !== b) {
      if (size[a] < size[b]) [a, b] = [b, a];
      parent[b] = a;                        // small group under large
      size[a] += size[b];
      groups--;
    }
    return groups;
  });
}` },
      cx: { t: "O((n + r) · α(n)) for r ropes", s: "O(n)" } },
    side: [{ t: "Redundant Connection", slug: "redundant-connection", d: "Medium" }, { t: "Number of Provinces", slug: "number-of-provinces", d: "Medium" }, { t: "Accounts Merge", slug: "accounts-merge", d: "Medium" }],
  },

  { n: 88,
    goal: "Find the cheapest path when edges have different costs.",
    bug: { name: "Negative-Edge Nymph", blurb: "Slips in a road that costs -5 and quietly breaks answers that were already final." },
    lesson: [
      { h: "Fewest steps is not cheapest", p: "One road for 10 or three roads for 2 each? BFS picks the single road. With **weights** we need the smallest **sum**.\n\n**Dijkstra's algorithm** keeps the idea of the ripple, but the ripple moves by cost. Always continue from the reached node with the smallest distance so far.\n\nWhy is that node final? Any other way to it would first go through a node that is at least as far away, and costs never go down. So no detour can be cheaper.", key: "The closest open node is final, as long as no edge is negative." },
      { h: "Dijkstra with a heap", p: "A min-heap hands you the closest node. Checking whether a new way is cheaper, and storing it, is called **relaxing** an edge.", code: { py: `import heapq

def dijkstra(graph, start):        # graph[u] = [(v, w), ...]
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue               # stale entry
        for v, w in graph[u]:
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w    # relax
                heapq.heappush(heap, (d + w, v))
    return dist`, js: `// MinHeap orders its entries by entry[0]
function dijkstra(graph, start) {  // graph[u] = [[v, w], ...]
  const dist = new Array(graph.length).fill(Infinity);
  dist[start] = 0;
  const heap = new MinHeap();
  heap.push([0, start]);
  while (heap.size()) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue;     // stale entry
    for (const [v, w] of graph[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;           // relax
        heap.push([d + w, v]);
      }
    }
  }
  return dist;
}` } },
      { h: "Stale entries are fine", p: "When a cheaper way to v turns up, its old entry is still somewhere in the heap. Finding and changing it is awkward, so we simply push a second one. The cheaper entry comes out first. When the old one follows, its distance is larger than `dist[v]`, and we skip it.\n\nThe heap can hold up to E entries, so the cost is O((V + E) log V). Since E is at most V², log E is at most 2 log V." },
      { h: "Negative edges need another plan", p: "With a negative edge a node that looked final can become cheaper later, and Dijkstra may give wrong results. Adding a constant to all edges does not help: paths with more edges get a bigger extra charge.\n\n**Bellman-Ford** relaxes every edge, V - 1 times. A shortest path has at most V - 1 edges, so that is enough. It costs O(V · E). If one more round still improves something, there is a negative cycle.", code: { py: `def bellman_ford(n, edges, start):
    dist = [float("inf")] * n
    dist[start] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            dist[v] = min(dist[v], dist[u] + w)
    return dist`, js: `function bellmanFord(n, edges, start) {
  const dist = new Array(n).fill(Infinity);
  dist[start] = 0;
  for (let i = 0; i < n - 1; i++) {
    for (const [u, v, w] of edges) {
      dist[v] = Math.min(dist[v], dist[u] + w);
    }
  }
  return dist;
}` } },
      { h: "Which one do I need?", p: "- All edges equal: **BFS**, O(V + E)\n- Edges 0 or 1: BFS with a deque, 0-edges go to the **front**\n- No negative edges: **Dijkstra**\n- Negative edges: **Bellman-Ford**\n- No cycles at all: relax in topological order, O(V + E)\n- Distances between **all** pairs, a few hundred nodes: **Floyd-Warshall**. For each middle node k and every pair, ask if the way through k is shorter. Three loops, O(V³)\n\nDijkstra also works for other ways to combine costs, such as \"the largest step on the way\", as long as a path never gets better by growing longer.", key: "Look at the weights first. They choose the algorithm." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which node does Dijkstra's algorithm handle next?", o: ["The open node with the smallest distance", "The open node that was found first", "The nearest neighbour of the last node", "The open node with the most edges"], why: "Its distance is the smallest of all, so no other way can still improve it. First found first would be BFS." },
      { t: "mcq", d: 1, q: "What must be true for Dijkstra to be correct?", o: ["No edge has a negative cost", "The graph has no cycles", "All edges cost the same", "The graph is undirected"], why: "A negative edge could make a node cheaper after it was already final. Cycles and directions are no problem." },
      { t: "num", d: 1, q: "Undirected roads: A-B costs 4, A-C 1, C-B 2, B-D 5. What does the cheapest way from A to D cost?", a: 8, why: "A, C, B costs 1 + 2 = 3, less than the direct 4. Then 5 more to D." },
      { t: "mcq", d: 1, q: "Relaxing the edge u→v with cost w: what do you check?", o: ["dist[u] + w < dist[v]", "dist[v] + w < dist[u]", "dist[u] + dist[v] < w", "w < dist[v]"], why: "Is the way over u cheaper than the best known way to v? If so, store it." },
      { t: "out", d: 2, q: "What does this print?", code: `import heapq
g = {0: [(1, 7), (2, 2)], 1: [], 2: [(1, 3)]}
d, h = {0: 0}, [(0, 0)]
while h:
    du, u = heapq.heappop(h)
    for v, w in g[u]:
        if du + w < d.get(v, 99):
            d[v] = du + w; heapq.heappush(h, (d[v], v))
print(d[1], d[2])`, o: ["5 2", "7 2", "3 2", "5 3"], why: "Node 1 first gets 7 from the direct edge. The way over node 2 costs 2 + 3 = 5 and replaces it." },
      { t: "bug", d: 2, q: "Should return the cheapest cost to every reachable node. Which line is wrong?", code: `def dijkstra(g, s):
    d, h = {}, [(0, s)]
    while h:
        du, u = heappop(h)
        if u in d: continue
        d[u] = du
        for v, w in g[u]:
            heappush(h, (w, v))
    return d`, line: 8, fix: `            heappush(h, (du + w, v))`, check: `from heapq import heappush, heappop
g = {0: [(1, 4), (2, 1)], 1: [(3, 1)], 2: [(1, 2)], 3: []}
assert dijkstra(g, 0) == {0: 0, 2: 1, 1: 3, 3: 4}`, why: "The heap must compare whole paths, not single edges. Pushing w alone gives Prim's algorithm for spanning trees." },
      { t: "order", d: 2, q: "Rebuild Bellman-Ford. edges holds (from, to, cost), and inf is infinity.", lines: ["def bellman(n, edges, s):", "    d = [inf] * n", "    d[s] = 0", "    for _ in range(n - 1):", "        for u, v, w in edges:", "            d[v] = min(d[v], d[u] + w)", "    return d"], check: `from math import inf
assert bellman(4, [(2, 3, -4), (1, 2, 2), (0, 1, 5), (0, 3, 9)], 0) == [0, 5, 7, 3]
assert bellman(2, [], 1) == [inf, 0]`, why: "Every round relaxes all edges. After n - 1 rounds even a path through all nodes is settled." },
      { t: "mcq", d: 2, q: "You pop the entry (9, v), but dist[v] is already 6. What do you do?", o: ["Skip it, the entry is out of date", "Set dist[v] to 9", "Push (6, v) into the heap again", "Stop, the graph has a bad cycle"], why: "A cheaper way to v was found after this entry was pushed. The entry with 6 has been handled already." },
      { t: "mcq", d: 3, q: "All edges cost 0 or 1. What finds the cheapest path in O(V + E), without a heap?", o: ["A deque, with 0-edges added at the front", "A stack, with 1-edges added last", "A queue that leaves out the 0-edges", "Plain BFS that counts every edge as 1"], why: "A node reached by a 0-edge is as close as the current one, so it goes next. The deque stays sorted by distance." },
      { t: "mcq", d: 3, q: "To get rid of negative edges, someone adds 10 to every edge and runs Dijkstra. Why can the result be wrong?", o: ["Paths with more edges get a larger extra cost", "Dijkstra needs edges that are below 10", "All paths get the same extra cost", "The start no longer has distance 0"], why: "Three edges cost 30 extra, one edge only 10. So a different path may win than before." },
    ],
    code: { title: "Toll Canals", level: "Medium",
      prompt: "The delta has `n` harbours, numbered 0 to n - 1, and canals between them. A canal `[a, b, toll]` can be used in both directions, and each trip through it costs `toll` crumbs.\n\nReturn the smallest number of crumbs that takes the duck from harbour `start` to harbour `goal`, or -1 if there is no way.\n\nTolls are 0 or more. Two harbours may be joined by several canals. Up to 20,000 harbours and 60,000 canals.\n\nJavaScript has no built-in heap, so bring your own.",
      fn: "cheapestTrip", args: ["n", "canals", "start", "goal"],
      tests: [{ args: [4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 5]], 0, 3], out: 8 }, { args: [3, [[0, 1, 7]], 0, 2], out: -1 }, { args: [2, [[0, 1, 9], [1, 0, 3]], 1, 0], out: 3 }, { args: [1, [], 0, 0], out: 0 }, { args: [5, [[0, 1, 10], [0, 2, 1], [2, 3, 1], [3, 4, 1], [4, 1, 1]], 0, 1], out: 4 }, { args: [3, [[0, 1, 0], [1, 2, 0]], 2, 0], out: 0 }, { args: [6, [[0, 1, 2], [1, 2, 2], [0, 2, 5], [3, 4, 1]], 0, 2], out: 4 }, { args: [4, [[3, 2, 1000000], [2, 1, 1000000], [1, 0, 1000000], [3, 0, 3000001]], 3, 0], out: 3000000 }, { args: [2, [[0, 0, 5]], 0, 1], out: -1 }],
      perf: { make: () => { const n = 20000, e = []; for (let i = 0; i < n; i++) { e.push([i, (i + 1) % n, 1 + (i * 17) % 50]); e.push([i, (i * 3 + 1) % n, 10 + (i * 29) % 400]); e.push([i, (i * 7 + 5) % n, 20 + (i * 13) % 700]); } return [n, e, 0, 13337]; }, note: "20,000 harbours, 60,000 canals. Searching all harbours for the closest one each time is too slow." },
      hints: ["The number of canals does not matter here, only the sum of tolls. Which harbour is certain to have its final cost next?", "Keep pairs (cost, harbour) in a min-heap and always continue from the cheapest.", "Pop the cheapest entry. If it is the goal, return its cost. If it is out of date, skip it. Otherwise push each neighbour that got cheaper. An empty heap means -1."],
      sol: { py: `def cheapestTrip(n, canals, start, goal):
    graph = [[] for _ in range(n)]
    for a, b, toll in canals:
        graph[a].append((b, toll))
        graph[b].append((a, toll))
    cost = [float("inf")] * n
    cost[start] = 0
    heap = [(0, start)]
    while heap:
        c, u = heapq.heappop(heap)
        if u == goal:
            return c
        if c > cost[u]:
            continue                       # out of date
        for v, toll in graph[u]:
            if c + toll < cost[v]:
                cost[v] = c + toll
                heapq.heappush(heap, (cost[v], v))
    return -1`, js: `function cheapestTrip(n, canals, start, goal) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b, toll] of canals) {
    graph[a].push([b, toll]);
    graph[b].push([a, toll]);
  }
  const heap = [];                         // entries [cost, harbour]
  const push = (x) => {
    let i = heap.push(x) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (2 * i + 1 < heap.length) {
        let c = 2 * i + 1;
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[i][0] <= heap[c][0]) break;
        [heap[i], heap[c]] = [heap[c], heap[i]];
        i = c;
      }
    }
    return top;
  };
  const cost = new Array(n).fill(Infinity);
  cost[start] = 0;
  push([0, start]);
  while (heap.length) {
    const [c, u] = pop();
    if (u === goal) return c;
    if (c > cost[u]) continue;             // out of date
    for (const [v, toll] of graph[u]) {
      if (c + toll < cost[v]) {
        cost[v] = c + toll;
        push([cost[v], v]);
      }
    }
  }
  return -1;
}` },
      cx: { t: "O((V + E) log V)", s: "O(V + E)" } },
    side: [{ t: "Network Delay Time", slug: "network-delay-time", d: "Medium" }, { t: "Path With Minimum Effort", slug: "path-with-minimum-effort", d: "Medium" }, { t: "Path with Maximum Probability", slug: "path-with-maximum-probability", d: "Medium" }],
  },

  { n: 89,
    goal: "Connect everything for the lowest total price.",
    bug: { name: "Overbuilt Termite", blurb: "Builds a bridge between islands that were already joined, and sends you the bill twice." },
    lesson: [
      { h: "Join them all, pay the least", p: "Ten islands need power. Each possible cable has a price. Which cables do you lay so that all islands are connected and the sum is as small as possible?\n\nThe answer never contains a loop: in a loop you could drop one cable and stay connected. So it is a tree that reaches all V nodes, with V - 1 edges: a **minimum spanning tree** (MST).\n\nWe assume that the graph is connected and undirected.", key: "A spanning tree has V - 1 edges and no loop." },
      { h: "Kruskal: cheapest edges first", p: "Sort all edges by price. Take each one, unless its two ends are already connected. That question is a job for union-find. Sorting dominates the cost: O(E log E).", code: { py: `def kruskal(n, edges):             # edges: (price, a, b)
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = 0
    for price, a, b in sorted(edges):
        ra, rb = find(a), find(b)
        if ra != rb:               # joins two groups
            parent[ra] = rb
            total += price
    return total`, js: `function kruskal(n, edges) {        // edges: [price, a, b]
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) x = parent[x] = parent[parent[x]];
    return x;
  };
  let total = 0;
  for (const [price, a, b] of [...edges].sort((p, q) => p[0] - q[0])) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) {               // joins two groups
      parent[ra] = rb;
      total += price;
    }
  }
  return total;
}` } },
      { h: "Prim: grow one tree", p: "Start anywhere. Again and again take the cheapest edge that leads **out** of the tree to a new node. With a heap this looks almost exactly like Dijkstra. The one difference: the heap compares the price of the **edge alone**, not the length of the whole path.", code: { py: `import heapq

def prim(graph, start=0):          # graph[u] = [(v, price)]
    seen, total = set(), 0
    heap = [(0, start)]
    while heap:
        price, u = heapq.heappop(heap)
        if u in seen:
            continue
        seen.add(u)
        total += price
        for v, p in graph[u]:
            if v not in seen:
                heapq.heappush(heap, (p, v))
    return total`, js: `// MinHeap orders its entries by entry[0]
function prim(graph, start = 0) {  // graph[u] = [[v, price]]
  const seen = new Set(), heap = new MinHeap();
  let total = 0;
  heap.push([0, start]);
  while (heap.size()) {
    const [price, u] = heap.pop();
    if (seen.has(u)) continue;
    seen.add(u);
    total += price;
    for (const [v, p] of graph[u]) if (!seen.has(v)) heap.push([p, v]);
  }
  return total;
}` } },
      { h: "Why greed works here", p: "Split the nodes into any two groups. Some edge has to cross the gap. Taking the **cheapest** crossing edge is always safe: if a best tree used another crossing edge instead, you could swap it for the cheapest one and pay no more. This is the **cut property**.\n\nKruskal and Prim both only ever take cheapest crossing edges. They differ in which gap they look at.", key: "The cheapest edge across any cut is safe to take." },
      { h: "What an MST is not", p: "It makes the **total** small, not the single trips. In a triangle with prices 2, 2 and 3 the MST drops the 3, and one trip now costs 4 instead of 3. For trips use Dijkstra.\n\nA useful trick: if every island may also build its **own** power plant, add one invisible node, the \"plant\", with an edge to each island at the price of building there. Then the normal MST decides who builds and who gets a cable." },
    ],
    questions: [
      { t: "num", d: 1, q: "A connected graph has 15 nodes and 40 edges. How many edges does its minimum spanning tree have?", a: 14, why: "A tree on V nodes always has V - 1 edges, no matter how many there were to choose from." },
      { t: "mcq", d: 1, q: "In which order does Kruskal's algorithm look at the edges?", o: ["From cheapest to dearest", "From dearest to cheapest", "Outward from a start node", "In the order of the input"], why: "Cheap edges first, and each one is kept if it joins two groups. Outward from a start is Prim." },
      { t: "mcq", d: 1, q: "When does Kruskal's algorithm skip an edge?", o: ["When its ends are already connected", "When it is dearer than the last one", "When it touches a node used before", "When it does not touch the start node"], why: "Such an edge would only close a loop. Touching used nodes is normal, that is how groups grow." },
      { t: "mcq", d: 1, q: "How does Prim's algorithm build its tree?", o: ["One tree grows by its cheapest outgoing edge", "Many small trees merge, cheapest edge first", "The dearest edge of each loop is removed", "Shortest paths from the start are combined"], why: "Prim keeps one connected tree all the time. Merging many small trees is Kruskal." },
      { t: "out", d: 2, q: "What does this print?", code: `E = [(5, 0, 1), (1, 1, 2), (2, 0, 2), (4, 2, 3)]
p, picked = [0, 1, 2, 3], []
def find(x):
    return x if p[x] == x else find(p[x])
for w, a, b in sorted(E):
    if find(a) != find(b):
        p[find(a)] = find(b)
        picked.append(w)
print(picked)`, o: ["[1, 2, 4]", "[1, 2, 4, 5]", "[5, 1, 4]", "[1, 2, 5]"], why: "1, 2 and 4 each join new groups. The edge with price 5 comes last, and 0 and 1 are connected by then." },
      { t: "bug", d: 2, q: "Prim should return the total price of the tree. Which line is wrong?", code: `def prim(g, s):
    seen, total, h = set(), 0, [(0, s)]
    while h:
        w, u = heappop(h)
        if u in seen: continue
        seen.add(u)
        total += w
        for v, c in g[u]: heappush(h, (w + c, v))
    return total`, line: 8, fix: `        for v, c in g[u]: heappush(h, (c, v))`, check: `from heapq import heappush, heappop
g = {0: [(1, 2), (2, 3)], 1: [(0, 2), (2, 2)], 2: [(0, 3), (1, 2)]}
assert prim(g, 0) == 4`, why: "Prim compares single edges. w + c adds up the way from the start, which is what Dijkstra does." },
      { t: "order", d: 2, q: "union(p, a, b) joins two groups and returns False if they were one already. Rebuild Kruskal.", lines: ["def kruskal(edges, p):", "    total = 0", "    for w, a, b in sorted(edges):", "        if union(p, a, b):", "            total += w", "    return total"], check: `def find(p, x):
    while p[x] != x: x = p[x]
    return x
def union(p, a, b):
    a, b = find(p, a), find(p, b)
    p[a] = b
    return a != b
assert kruskal([(9, 0, 1), (1, 1, 2), (2, 2, 0), (4, 3, 0)], [0, 1, 2, 3]) == 7`, why: "Only edges that really join two groups are paid for. Sorting makes sure the cheap ones are asked first." },
      { t: "num", d: 2, q: "Four islands lie on a line at positions 1, 4, 6 and 13. A bridge costs the distance. What is the cheapest way to connect all?", a: 12, why: "Join neighbours only: 3 + 2 + 7 = 12. On a line that is simply the distance from first to last." },
      { t: "mcq", d: 3, q: "Every edge of a graph gets 10 crumbs dearer. What happens to its minimum spanning tree?", o: ["The same edges still form one", "Paths with few edges now win", "It loses its dearest edge", "It turns into the shortest path tree"], why: "Every spanning tree has V - 1 edges, so all get dearer by the same amount. For shortest paths this would not hold." },
      { t: "mcq", d: 3, q: "Does a minimum spanning tree contain a shortest path between every two nodes?", o: ["No, a triangle with 2, 2 and 3 shows it", "Yes, since all its edges are cheapest", "Yes, if all edges have different prices", "No, since it leaves some nodes out"], why: "The tree keeps the two edges of price 2. The ends of the 3-edge are now 4 apart. All nodes are in the tree, though." },
    ],
    code: { title: "Light Every Island", level: "Hard",
      prompt: "`n` islands, numbered 0 to n - 1, are dark. An island gets light in one of two ways:\n\n- it builds its own lamp for `lamp[i]` crumbs\n- it is joined by cables, directly or through other islands, to an island with a lamp\n\nA possible cable `[a, b, price]` joins islands a and b for `price` crumbs. Return the smallest total number of crumbs that lights every island.\n\nAll prices are 0 or more. There may be no cables at all. Up to 20,000 islands and 60,000 cables.",
      fn: "lightIslands", args: ["lamp", "cables"],
      tests: [{ args: [[5, 9, 9], [[0, 1, 2], [1, 2, 3]]], out: 10 }, { args: [[4, 1, 7], []], out: 12 }, { args: [[10, 10, 1, 1], [[0, 1, 3], [1, 2, 4], [2, 3, 5]]], out: 9 }, { args: [[], []], out: 0 }, { args: [[6], []], out: 6 }, { args: [[3, 3], [[0, 1, 8]]], out: 6 }, { args: [[3, 8], [[0, 1, 9], [1, 0, 2]]], out: 5 }, { args: [[20, 20, 20, 20], [[0, 1, 1], [1, 2, 1], [2, 0, 1], [2, 3, 30]]], out: 42 }, { args: [[0, 5, 0], [[0, 1, 0], [1, 2, 0]]], out: 0 }],
      perf: { make: () => { const n = 20000, lamp = [], c = []; for (let i = 0; i < n; i++) { lamp.push(50 + (i * 7919) % 5000); c.push([i, (i + 1) % n, 1 + (i * 31) % 900]); c.push([i, (i * 5 + 2) % n, 1 + (i * 17) % 1500]); c.push([i, (i * 11 + 7) % n, 1 + (i * 13) % 2000]); } return [lamp, c]; }, note: "20,000 islands and 60,000 cables. Sorting the edges once is fine, rescanning them for every island is not." },
      hints: ["Without lamps this would be a minimum spanning tree. Can you turn a lamp into something that looks like a cable?", "Add one extra node, the sun. Building a lamp on island i is a cable from the sun to i for lamp[i] crumbs.", "Put all cables and all sun edges in one list, sort it by price and run Kruskal with union-find on n + 1 nodes. The total is the answer."],
      sol: { py: `def lightIslands(lamp, cables):
    n = len(lamp)
    sun = n                                # one extra node
    edges = [(price, a, b) for a, b, price in cables]
    edges += [(price, i, sun) for i, price in enumerate(lamp)]
    edges.sort()
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    for price, a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += price
    return total`, js: `function lightIslands(lamp, cables) {
  const n = lamp.length;
  const sun = n;                           // one extra node
  const edges = cables.map(([a, b, price]) => [price, a, b]);
  lamp.forEach((price, i) => edges.push([price, i, sun]));
  edges.sort((p, q) => p[0] - q[0]);
  const parent = Array.from({ length: n + 1 }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  let total = 0;
  for (const [price, a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      total += price;
    }
  }
  return total;
}` },
      cx: { t: "O((V + E) log(V + E))", s: "O(V + E)" } },
    side: [{ t: "Min Cost to Connect All Points", slug: "min-cost-to-connect-all-points", d: "Medium" }, { t: "Number of Operations to Make Network Connected", slug: "number-of-operations-to-make-network-connected", d: "Medium" }, { t: "Remove Max Number of Edges to Keep Graph Fully Traversable", slug: "remove-max-number-of-edges-to-keep-graph-fully-traversable", d: "Hard" }],
  },

  { n: 90,
    goal: "Name the graph, choose the walk, cut through the web.",
    bug: { name: "The Weaver", blurb: "Every thread is an edge, every knot a node. She knows which one you will step on next." },
    lesson: [
      { h: "Field notes: the shortest way", p: "Look at the weights first.\n\n- All steps equal: **BFS**\n- Steps cost 0 or 1: BFS with a deque\n- Different costs, none negative: **Dijkstra**\n- Negative costs, or a limit on the number of edges: **Bellman-Ford**, round by round\n- Every pair of nodes in a small graph: **Floyd-Warshall**\n- Distance to the nearest of many: start with **all** of them in the queue\n\nIf the task adds a budget (keys, stops, breaks), the budget becomes part of the node: search over (place, budget left).", key: "Extra rules do not need a new algorithm, they need a bigger node." },
      { h: "Field notes: who belongs together", p: "- Count or measure pieces of a finished graph or grid: **DFS** or BFS with marks\n- Pieces while edges keep arriving: **union-find**\n- Connect everything for the least money: **MST**, Kruskal or Prim\n- Two teams, no edge inside a team: **two-colouring**, fails on an odd loop\n\nFor grids, cells are nodes and nobody has to build an adjacency list. If many cells ask about the border, start at the border." },
      { h: "Field notes: before and after", p: "Words like *requires*, *depends on*, *must come before* mean a directed graph and a **topological order**. Kahn's algorithm gives the order and finds loops: the output is too short.\n\nFor a directed cycle check with DFS use three states: new, open, finished. An edge to an open node is a loop.\n\nIn every graph problem, check three things before you run: did you add both directions, did you mark nodes in time, and did you start in every piece?", key: "Both directions, marked in time, every piece visited." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You want the connection with the fewest flights between two airports. Which algorithm?", o: ["BFS", "DFS", "Kruskal", "Topological sort"], why: "Every flight counts as one step, and BFS reaches each airport with the fewest steps." },
      { t: "mcq", d: 1, q: "A tool must install packages so that everything a package needs is there first. What is this?", o: ["A topological order", "A minimum spanning tree", "A two-colouring", "A shortest path"], why: "\"Needs\" is a directed edge, and every edge has to point forward in the list." },
      { t: "num", d: 1, q: "An undirected graph has 14 edges. How many entries do all lists of its adjacency list hold together?", a: 28, why: "Each edge is stored at both of its ends." },
      { t: "mcq", d: 1, q: "All offices must be joined by cable for the lowest total price. What do you compute?", o: ["A minimum spanning tree", "Shortest paths from the head office", "A topological order", "The connected components"], why: "The sum of all chosen cables counts, not the way from one office to another." },
      { t: "mcq", d: 1, q: "Friendships arrive one by one, and in between you are asked \"are these two linked?\". What fits best?", o: ["Union-find", "A new DFS per question", "A heap of friendships", "An adjacency matrix"], why: "Merging and asking cost almost nothing with union-find. A matrix only knows direct friends." },
      { t: "bug", d: 2, q: "News spreads from all starts at once, one step a day. Returns the day of the last node. Which line is wrong?", code: `def last_day(g, starts):
    q, day = deque(starts), {s: 0 for s in starts}
    while q:
        u = q.popleft()
        for v in g[u]:
            if v not in day:
                day[v] = len(day)
                q.append(v)
    return max(day.values())`, line: 7, fix: `                day[v] = day[u] + 1`, check: `from collections import deque
g = {0: [1, 2], 1: [0, 3], 2: [0], 3: [1]}
assert last_day(g, [0]) == 2
assert last_day(g, [0, 3]) == 1`, why: "The day depends on who passed the news on, not on how many know it already. Many nodes can hear it on the same day." },
      { t: "bug", d: 2, q: "Should return the number of groups. Which line is wrong?", code: `def groups(n, edges):
    p, count = list(range(n)), n
    for a, b in edges:
        ra, rb = find(p, a), find(p, b)
        if ra != rb:
            p[ra] = rb
        count -= 1
    return count`, line: 7, fix: `            count -= 1`, check: `def find(p, x):
    while p[x] != x: x = p[x]
    return x
assert groups(4, [(0, 1), (1, 0)]) == 3
assert groups(3, [(0, 1), (1, 2), (2, 0)]) == 1`, why: "The count may only drop when two different groups merge, so the line belongs inside the if. An edge within a group changes nothing." },
      { t: "out", d: 2, q: "What does this print?", code: `g = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}
out, seen = [], set()
def go(u):
    seen.add(u)
    for v in g[u]:
        if v not in seen: go(v)
    out.append(u)
go("a")
print("".join(reversed(out)))`, o: ["acbd", "abcd", "abdc", "dbca"], why: "Finished first is d, then b, c and a. Reversed that is a topological order: acbd." },
      { t: "order", d: 2, q: "need holds the in-degrees. Rebuild the count of all tasks that can ever be done.", lines: ["def doable(g, need):", "    q = [u for u in g if need[u] == 0]", "    for u in q:", "        for v in g[u]:", "            need[v] -= 1", "            if need[v] == 0: q.append(v)", "    return len(q)"], check: `assert doable({0: [1], 1: [], 2: [3], 3: [2]}, {0: 0, 1: 1, 2: 1, 3: 1}) == 2
assert doable({0: [2], 1: [2], 2: []}, {0: 0, 1: 0, 2: 2}) == 3`, why: "First cross out the requirement, then ask whether it was the last one. Tasks on a loop never get into q." },
      { t: "multi", d: 2, q: "Which tasks does a plain DFS solve in O(V + E)? Pick all.", o: ["Counting the connected pieces", "Finding a loop in a directed graph", "The fewest steps between two nodes", "The cheapest way with different tolls"], n: 2, why: "Structure is the strength of DFS. For steps you need BFS, for tolls Dijkstra." },
      { t: "num", d: 2, q: "Each job takes a day, and free jobs run side by side. A before B and C, B and C before D, D before E. How many days?", a: 4, why: "The longest chain is A, B, D, E. C runs beside B." },
      { t: "out", d: 3, q: "Two rounds of Bellman-Ford. What does this print?", code: `inf = float("inf")
d = [0, inf, inf, inf]
E = [(2, 3, 1), (1, 2, 2), (0, 1, 4)]
for _ in range(2):
    for u, v, w in E:
        d[v] = min(d[v], d[u] + w)
print(d)`, o: ["[0, 4, 6, inf]", "[0, 4, 6, 7]", "[0, 4, inf, inf]", "[0, 1, 3, 7]"], why: "The edges come in the worst order, so each round settles only one more node. Node 3 needs the third round: that is why V - 1 rounds are required." },
      { t: "mcq", d: 3, q: "You want the cheapest flight with at most k stops. Why is it wrong to keep only the cheapest price per city?", o: ["A dearer way with fewer stops may be needed", "Prices may turn negative along the way", "The cheapest way always has more stops", "Cities can only be visited once"], why: "The cheap way may have used up the stops. Search over pairs (city, stops used), or do k + 1 Bellman-Ford rounds." },
      { t: "mcq", d: 3, q: "Word ladder: 5,000 words of 5 letters, joined if one letter differs. How do you find neighbours without comparing all pairs?", o: ["Group words by patterns such as h*use", "Sort the words and look next door", "Group words by their first letter", "Store the words in a min-heap"], why: "Each word has 5 patterns, and words that share one are neighbours. Sorted neighbours miss a change in the first letter." },
      { t: "mcq", d: 3, q: "A big ship needs the route whose shallowest canal is as deep as possible. How do you change Dijkstra?", o: ["Max-heap, and combine depths with min", "Min-heap, and combine depths with max", "Min-heap on the negative sum of depths", "Max-heap on the sum of the depths"], why: "A route is as good as its shallowest canal, so extend with min and always continue from the deepest route. Sums say nothing about the shallowest spot." },
      { t: "num", d: 3, q: "9 computers, cables 0-1, 1-2, 0-2, 3-4, 5-6, 6-7, 5-7, 7-8. You may unplug a cable and use it elsewhere. How few moves connect all?", a: 2, why: "There are three groups: {0,1,2}, {3,4} and {5,6,7,8}. Joining them takes 2 cables, and two are spare, one in each triangle." },
    ],
    code: { title: "Cut Through the Web", level: "Hard",
      prompt: "The Weaver has spun webs across the delta. The map `grid` is a list of strings of equal length: `.` is open water, `#` is a web.\n\nThe duck starts in the top left cell and wants to reach the bottom right cell. In one stroke it moves up, down, left or right. It carries a pair of scissors that lasts for `cuts` webs: entering a `#` cell uses one cut. With no cuts left, webs are walls.\n\nReturn the fewest strokes to the goal, or -1 if it cannot be done. Start and goal are always open water. Up to 100 x 100 cells and up to 10 cuts.",
      fn: "throughTheWeb", args: ["grid", "cuts"],
      tests: [{ args: [["...", "##.", "...", ".##", "..."], 1], out: 6 }, { args: [[".#.", "###", ".#."], 1], out: -1 }, { args: [["..", ".."], 0], out: 2 }, { args: [["."], 0], out: 0 }, { args: [[".#.", "###", ".#."], 2], out: 4 }, { args: [["...", "##.", "...", ".##", "..."], 0], out: 10 }, { args: [[".#."], 0], out: -1 }, { args: [[".#."], 1], out: 2 }, { args: [["....", "###.", "....", ".###", "....", "###.", "...."], 2], out: 9 }],
      perf: { make: () => { const g = []; for (let r = 0; r < 100; r++) { let s = ""; for (let c = 0; c < 100; c++) s += r % 2 === 1 && c !== (r % 4 === 1 ? 99 : 0) ? "#" : "."; g.push(s); } g[99] = ".".repeat(100); return [g, 10]; }, note: "100 x 100 cells and 10 cuts. Trying all routes is hopeless, but there are only 110,000 different situations." },
      hints: ["Reaching a cell with 2 cuts left is a different situation from reaching it with none left. What is a node in this graph?", "Run BFS over states (row, column, cuts left). Every stroke costs 1, so the first arrival is the shortest.", "Take a state from the queue. For each neighbour, a web costs one cut; skip it if none is left. Mark (row, column, cuts left) when you add it. Return the steps at the first arrival at the goal."],
      sol: { py: `def throughTheWeb(grid, cuts):
    rows, cols = len(grid), len(grid[0])
    seen = {(0, 0, cuts)}                  # node = place + cuts left
    queue = deque([(0, 0, cuts, 0)])
    while queue:
        r, c, left, steps = queue.popleft()
        if r == rows - 1 and c == cols - 1:
            return steps
        for a, b in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if not (0 <= a < rows and 0 <= b < cols):
                continue
            rest = left - (grid[a][b] == "#")
            if rest >= 0 and (a, b, rest) not in seen:
                seen.add((a, b, rest))
                queue.append((a, b, rest, steps + 1))
    return -1`, js: `function throughTheWeb(grid, cuts) {
  const rows = grid.length, cols = grid[0].length;
  const id = (r, c, left) => (r * cols + c) * (cuts + 1) + left;
  const seen = new Set([id(0, 0, cuts)]);  // node = place + cuts left
  const queue = [[0, 0, cuts, 0]];
  for (let i = 0; i < queue.length; i++) {
    const [r, c, left, steps] = queue[i];
    if (r === rows - 1 && c === cols - 1) return steps;
    for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (a < 0 || b < 0 || a >= rows || b >= cols) continue;
      const rest = left - (grid[a][b] === "#" ? 1 : 0);
      if (rest < 0 || seen.has(id(a, b, rest))) continue;
      seen.add(id(a, b, rest));
      queue.push([a, b, rest, steps + 1]);
    }
  }
  return -1;
}` },
      cx: { t: "O(rows · cols · cuts)", s: "O(rows · cols · cuts)" } },
    side: [{ t: "Word Ladder", slug: "word-ladder", d: "Hard" }, { t: "Cheapest Flights Within K Stops", slug: "cheapest-flights-within-k-stops", d: "Medium" }, { t: "Pacific Atlantic Water Flow", slug: "pacific-atlantic-water-flow", d: "Medium" }],
  },
]);
