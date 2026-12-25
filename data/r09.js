// Region 9: Graph Delta. Graphs (levels 81-90).
Q.levels(9, [
  { n: 81,
    goal: "Turn a list of connections into a structure you can walk.",
    bug: { name: "One-Way Weevil", blurb: "Adds the road from A to B, forgets the way back, and half the delta goes missing." },
    lesson: [
      { h: "Things and connections", p: "A **graph** is a set of **nodes** (also called vertices) and a set of **edges** that join pairs of them. Towns and roads, people and friendships, web pages and links.\n\nA tree is a special graph: connected and without loops. A general graph can have loops, several ways between two nodes, or parts that are not connected at all.\n\nWe write V for the number of nodes and E for the number of edges. Costs depend on both." },
      { h: "Three questions about every graph", p: "- **Directed or undirected?** A friendship goes both ways, \"follows\" goes one way\n- **Weighted or not?** A road map has distances, a friendship usually does not\n- **Can there be loops?** Prerequisites must not have any\n\nThe **degree** of a node is the number of its edges. In a directed graph we count **in-degree** (arriving) and **out-degree** (leaving) separately. Every undirected edge has two ends, so all degrees add up to 2E.", key: "Directed? Weighted? Loops? Ask before you choose an algorithm." },
      { h: "The adjacency list", p: "Problems usually hand you a list of edges. That is bad for walking: to find the neighbours of one node you would have to scan all edges. So first build a list of neighbours for each node: a `vector` of `vector`s, where `graph[u]` holds the neighbours of u.\n\nFor an undirected edge, add **both** directions.", code: `using Graph = vector<vector<int>>;   // a shorter name
Graph build(int n, const vector<pair<int, int>>& edges) {
    Graph graph(n);                  // n empty lists
    for (auto [a, b] : edges) {
        graph[a].push_back(b);
        graph[b].push_back(a);    // not if directed
    }
    return graph;
}
Graph g = build(4, {{0, 1}, {0, 2}, {2, 3}});
for (int v : g[2]) cout << v << " ";`, out: "0 3" },
      { h: "Hand it over by reference", p: "A graph can be big, and C++ copies what you pass by value. A function that takes `Graph graph` copies every list on **every call**. In a recursive walk that alone turns O(V + E) into something hopeless.\n\nTake `const Graph&` when you only read, `Graph&` when you change it. The same goes for loops: `for (int v : graph[u])` copies nothing, but `auto list = graph[u];` copies the whole list. Write `const auto& list = graph[u];`.", key: "Read-only graph? Pass const Graph&." },
      { h: "List or matrix?", p: "An **adjacency matrix** is a V by V table: cell (a, b) says whether there is an edge.\n\n- List: O(V + E) space, neighbours of a node in O(degree)\n- Matrix: O(V²) space, neighbours in O(V), but \"is there an edge a-b?\" in O(1)\n\nReal graphs are mostly **sparse**: each node has few edges. A million nodes would need a million million cells. So the list is the default. Use the matrix for small, dense graphs.", key: "Adjacency list by default: O(V + E) space." },
      { h: "Graphs in disguise", p: "Often nobody says \"graph\". A grid is one: cells are nodes, neighbouring cells are joined. A puzzle is one: positions are nodes, moves are edges. Words that differ in one letter form one too.\n\nYou do not have to build those graphs. A few lines that work out the neighbours of a node are enough. If a problem has **states** and **steps** between them, think graph." },
    ],
    questions: [
      { t: "num", d: 1, q: "An undirected graph has 9 edges. What do the degrees of all its nodes add up to?", a: 18, why: "Each edge has two ends and adds 1 to the degree at both of them." },
      { t: "mcq", d: 1, q: "How much space does an adjacency list take?", o: ["O(V + E)", "O(V²)", "O(V · E)", "O(E²)"], why: "One list per node plus one or two entries per edge. O(V²) is the matrix." },
      { t: "mcq", d: 1, q: "Which of these needs a directed graph?", o: ["Who follows whom in an app", "Two-way streets between towns", "Cables between computers", "Which countries share a border"], why: "Following goes one way: A may follow B while B ignores A. The others are the same from both sides." },
      { t: "mcq", d: 1, q: "The undirected edge 3-7 goes into an adjacency list. What is stored?", o: ["7 in the list of 3 and 3 in the list of 7", "7 in the list of 3 only", "3 and 7 in the list of 3", "The pair (3, 7) in the list of node 0"], why: "You must be able to walk the edge from either end, so it is stored twice." },
      { t: "out", d: 2, q: "The edges are directed, a to b. What does this print?", code: `vector<pair<int, int>> edges = {{0, 1}, {0, 2},
                                {2, 1}, {3, 0}};
vector<int> deg(4);
for (auto [a, b] : edges) deg[b]++;
for (int d : deg) cout << d << " ";`, o: ["1 2 1 0", "2 0 1 1", "3 2 2 1", "0 1 2 1"], why: "It counts arrivals, the in-degree. 2 0 1 1 would be the out-degree and 3 2 2 1 both together." },
      { t: "bug", d: 2, q: "Should build an undirected adjacency list. Which line is wrong?", code: `using Graph = vector<vector<int>>;
Graph build(int n, const vector<pair<int, int>>& edges) {
    Graph g;
    for (auto [a, b] : edges) {
        g[a].push_back(b);
        g[b].push_back(a);
    }
    return g;
}`, line: 3, fix: `    Graph g(n);`, check: `assert((build(3, {{0, 1}}) == Graph{{1}, {0}, {}}));
assert((build(3, {{0, 2}, {1, 2}}) == Graph{{2}, {2}, {0, 1}}));`, why: "`Graph g;` is empty, so there is no `g[a]` to push into, and `[]` does not check. `Graph g(n);` starts with n empty lists." },
      { t: "order", d: 2, q: "Rebuild the function that returns the node with the most edges (the first one if tied).", lines: ["int busiest(int n, const vector<pair<int, int>>& edges) {", "    vector<int> deg(n);", "    for (auto [a, b] : edges) deg[a]++, deg[b]++;", "    auto top = max_element(deg.begin(), deg.end());", "    return top - deg.begin();", "}"], check: `assert(busiest(4, {{0, 1}, {2, 1}, {1, 3}}) == 1);
assert(busiest(3, {}) == 0);
assert(busiest(4, {{0, 1}, {2, 3}, {3, 1}, {0, 3}}) == 3);`, why: "Both ends of an edge count. `max_element` returns an iterator to the first largest value, and subtracting `begin()` turns it into an index." },
      { t: "multi", d: 2, q: "When does an adjacency matrix beat an adjacency list? Pick all.", o: ["You often ask whether edge a-b exists", "It is small and nearly all pairs are joined", "It is a road map of a million towns", "You list the few neighbours of one node"], n: 2, why: "The matrix answers one pair in O(1) and wastes little when dense. For sparse graphs it is mostly empty and slow to scan." },
      { t: "num", d: 3, q: "An undirected graph has 10 nodes, no double edges and no edge from a node to itself. How many edges can it have at most?", a: 45, why: "Each of the 10 nodes can pair with 9 others, and each pair is counted twice: 10 · 9 / 2 = 45." },
      { t: "mcq", d: 3, q: "A graph has 1,000,000 nodes and 3,000,000 edges. Why is a matrix a bad idea?", o: ["It needs 10¹² cells, nearly all empty", "It cannot store one-way edges", "Checking one edge takes O(V) time", "It cannot store the edge weights"], why: "The space is V² no matter how few edges there are. One-way edges and weights would be no problem, and one edge is O(1)." },
    ],
    code: { title: "Ducks You May Know", level: "Easy",
      prompt: "There are `n` ducks, numbered 0 to n - 1, and a list `friends` of pairs `{a, b}`. Friendship goes both ways.\n\nGiven a duck `me`, return all ducks it may want to meet: friends of its friends that are **not** already its friends and not `me` itself. Return the numbers in ascending order, each only once.\n\nPairs may appear twice in the list. A duck is never paired with itself. Up to 10,000 ducks.\n\nEach pair is a `vector<int>` of two numbers, the way most problem sites hand you edges: read `f[0]` and `f[1]`.",
      sig: "vector<int> mayKnow(int n, vector<vector<int>>& friends, int me)",
      tests: [{ args: [5, [[0, 1], [1, 2], [2, 3], [1, 4]], 0], out: [2, 4] }, { args: [4, [[0, 1], [1, 2], [2, 0], [2, 3]], 0], out: [3] }, { args: [3, [[0, 1]], 2], out: [] }, { args: [1, [], 0], out: [] }, { args: [4, [[3, 2], [2, 1], [1, 0]], 3], out: [1] }, { args: [4, [[0, 1], [1, 0], [1, 3], [3, 1]], 0], out: [3] }, { args: [6, [[0, 1], [0, 2], [1, 5], [2, 5], [2, 4], [4, 3]], 0], out: [4, 5] }, { args: [3, [[0, 1], [1, 2], [0, 2]], 1], out: [] }],
      hints: ["First turn the pairs into a structure where the friends of one duck are easy to get.", "One `vector<bool>` with a mark per duck answers \"already known?\" at once, and it also keeps a duck from being added twice.", "Mark me and my direct friends. Then go through the friends of every friend: a duck without a mark gets one and joins the answer. Sort at the end."],
      sol: `vector<int> mayKnow(int n, vector<vector<int>>& friends,
                    int me) {
    vector<vector<int>> graph(n);
    for (const auto& f : friends) {
        graph[f[0]].push_back(f[1]);
        graph[f[1]].push_back(f[0]);
    }
    vector<bool> known(n);            // me and my friends
    known[me] = true;
    for (int f : graph[me]) known[f] = true;
    vector<int> found;
    for (int f : graph[me])
        for (int other : graph[f])
            if (!known[other]) {
                known[other] = true;  // add each duck once
                found.push_back(other);
            }
    sort(found.begin(), found.end());
    return found;
}`,
      cx: { t: "O(n + E), plus sorting the answer", s: "O(n + E)" } },
    side: [{ t: "Find Center of Star Graph", slug: "find-center-of-star-graph", d: "Easy" }, { t: "Find the Town Judge", slug: "find-the-town-judge", d: "Easy" }, { t: "Maximal Network Rank", slug: "maximal-network-rank", d: "Medium" }],
  },

  { n: 82,
    goal: "Spread out ring by ring and get the shortest path in steps.",
    bug: { name: "Revisiting Roach", blurb: "Marks a node only when it leaves the queue, so the same node lines up ten times." },
    lesson: [
      { h: "Ripples on the water", p: "Drop a stone in the river. The ripple reaches everything one step away, then everything two steps away, and so on. **Breadth-first search** (BFS) explores a graph like this.\n\nIt is the level order walk you know from trees, with one addition: a graph can have loops, so you must remember which nodes you have already **seen**.\n\nBecause nodes are reached in order of distance, the first time you reach a node is by a shortest path.", key: "If every edge counts the same, BFS finds the fewest steps." },
      { h: "Distances in code", p: "`dist` does two jobs: it holds the distance, and -1 says \"not seen yet\". Each node enters the queue once and each edge is looked at once from each end, so the cost is O(V + E).\n\nMind that `q.pop()` returns nothing in C++. Read `q.front()` first, then pop.", code: `using Graph = vector<vector<int>>;
vector<int> distances(const Graph& graph, int start) {
    vector<int> dist(graph.size(), -1);   // -1: not seen
    queue<int> q;
    q.push(start);
    dist[start] = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : graph[u])
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
    }
    return dist;                          // -1: unreachable
}
Graph g = {{1, 2}, {3}, {3}, {}, {0}};
for (int d : distances(g, 0)) cout << d << " ";`, out: "0 1 1 2 -1" },
      { h: "Mark when you enqueue", p: "When should a node count as seen: when it joins the queue or when it leaves? When it **joins**.\n\nIf you wait, several neighbours can add the same node before its turn comes. The answer may still be right, but the queue fills with copies. On a big open grid that is the difference between a moment and a timeout.", key: "Mark a node the moment it enters the queue." },
      { h: "Which way did we come?", p: "For the path itself, not only its length, store for every node the one it was reached from: next to `dist[v] = dist[u] + 1` write `parent[v] = u`. The start was reached from nowhere, so its parent stays -1.\n\nThen walk back from the goal to the start and reverse the result. Check first that the goal was reached at all: `dist[goal] != -1`.", code: `vector<int> pathTo(const vector<int>& parent, int goal) {
    vector<int> path;
    for (int v = goal; v != -1; v = parent[v])
        path.push_back(v);
    reverse(path.begin(), path.end());
    return path;
}
// edges 0-1, 0-2, 1-3, 2-3, 3-4, and BFS started at 0
vector<int> parent = {-1, 0, 0, 1, 3};
for (int v : pathTo(parent, 4)) cout << v << " ";`, out: "0 1 3 4" },
      { h: "Many stones at once", p: "How far is each cell from its **nearest** exit? One BFS per cell is far too much work. Instead put **all** exits in the queue at distance 0 and run a single BFS. The ripples spread together, and whichever arrives first is the nearest.\n\nThis is **multi-source BFS**. You meet it as rotting fruit, spreading fire, or distance to the closest shop. It still costs O(V + E)." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "When does plain BFS give the cheapest path?", o: ["When every edge costs the same", "When the graph has no loops", "When all the costs are positive", "When the graph is undirected"], why: "BFS counts edges. If edges have different costs, fewer edges need not be cheaper." },
      { t: "mcq", d: 1, q: "At which moment should BFS mark a node as seen?", o: ["When it joins the queue", "When it leaves the queue", "When its neighbours are done", "When the goal is found"], why: "Waiting until it leaves lets other nodes add it again and again." },
      { t: "num", d: 1, q: "Undirected edges: 0-1, 0-2, 1-3, 2-3, 3-4. What is the distance from 0 to 4 in steps?", a: 3, why: "0, 1, 3, 4 or 0, 2, 3, 4. Both have three edges, and nothing is shorter." },
      { t: "mcq", d: 1, q: "What does BFS cost on an adjacency list?", o: ["O(V + E)", "O(V · E)", "O(E log V)", "O(V²)"], why: "Every node is queued once and every edge is looked at a constant number of times." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<vector<int>> g = {{2, 1}, {3}, {4}, {}, {3}};
vector<bool> seen(5);
queue<int> q;
q.push(0), seen[0] = true;
while (!q.empty()) {
    int u = q.front(); q.pop(); cout << u;
    for (int v : g[u])
        if (!seen[v]) seen[v] = true, q.push(v);
}`, o: ["02143", "01234", "02431", "02134"], why: "0 adds 2 and then 1. When 2 leaves it adds 4, then 1 adds 3. 02431 would be depth-first." },
      { t: "bug", d: 2, q: "Should return the fewest steps from s to t, or -1. Which line is wrong?", code: `int steps(const vector<vector<int>>& g, int s, int t) {
    vector<int> d(g.size(), -1);
    deque<int> q = {s}; d[s] = 0;
    while (!q.empty()) {
        int u = q.back(); q.pop_back();
        for (int v : g[u])
            if (d[v] < 0) d[v] = d[u] + 1, q.push_back(v);
    }
    return d[t];
}`, line: 5, fix: `        int u = q.front(); q.pop_front();`, check: `vector<vector<int>> g = {{1, 2}, {4}, {3}, {4}, {}, {}};
assert(steps(g, 0, 4) == 2);
assert(steps(g, 0, 0) == 0);
assert(steps(g, 0, 5) == -1);`, why: "Taking from the back hands out the newest node, which makes the queue a stack. The walk goes deep and may reach a node by a detour first." },
      { t: "order", d: 2, q: "parent[start] is -1. Rebuild the function that returns the path from start to t.", lines: ["vector<int> path(const vector<int>& parent, int t) {", "    vector<int> out;", "    while (t != -1) {", "        out.push_back(t);", "        t = parent[t];", "    }", "    return {out.rbegin(), out.rend()};", "}"], check: `assert((path({-1, 0, 0, -1, -1, 2}, 5) == vector<int>{0, 2, 5}));
assert((path({-1, 0}, 0) == vector<int>{0}));`, why: "Write down the node first, then step to its parent. The list is built backwards, so read it from `rbegin` to `rend`." },
      { t: "mcq", d: 2, q: "For every cell of a grid you need the distance to the nearest of many exits. What is the best plan?", o: ["One BFS with all exits queued first", "One BFS from every cell", "One BFS from every exit, keep the minimum", "One BFS from the exit in the middle"], why: "All ripples spread together, so the first to reach a cell comes from its nearest exit. That is one pass over the grid." },
      { t: "mcq", d: 3, q: "Every edge costs 1 or 2. How can plain BFS still find the cheapest path?", o: ["Put an extra node into every 2-edge", "Queue the 1-edges before the 2-edges", "Mark nodes when they leave the queue", "Run BFS twice and keep the best result"], why: "A 2-edge becomes two edges of cost 1, so steps and cost are the same again." },
      { t: "num", d: 3, q: "BFS starts in a corner of an empty 5 x 5 grid, moving up, down, left and right. How many cells are at distance exactly 4?", a: 5, why: "From corner (0, 0) the distance is row + column. (0,4), (1,3), (2,2), (3,1) and (4,0) add up to 4." },
    ],
    code: { title: "Shortest Swim", level: "Medium",
      prompt: "The map of the delta is a list of strings, one per row, all equally long:\n\n- `S`: where the duck starts\n- `D`: the dock it wants to reach\n- `#`: rock\n- `.`: open water\n\nIn one stroke the duck moves one cell up, down, left or right, never onto rock or off the map. Return the fewest strokes from `S` to `D`, or -1 if the dock cannot be reached.\n\nThere is exactly one `S` and one `D`. Up to 1,000 x 1,000 cells.",
      sig: "int shortestSwim(vector<string>& delta)",
      tests: [{ args: [["S.#", "..#", "#.D"]], out: 4 }, { args: [["S#D"]], out: -1 }, { args: [["SD"]], out: 1 }, { args: [["S...", "###.", "D..."]], out: 8 }, { args: [["S", ".", ".", "D"]], out: 3 }, { args: [["....", ".S..", "..D.", "...."]], out: 2 }, { args: [["D#.", "#..", "..S"]], out: -1 }, { args: [[".....", ".###.", ".#S..", ".####", "....D"]], out: 16 }],
      perf: { make: () => { const m = []; for (let r = 0; r < 1000; r++) { let s = ""; for (let c = 0; c < 1000; c++) s += r === 0 && c === 0 ? "S" : r === 999 && c === 999 ? "D" : "."; m.push(s); } return [m]; }, out: 1998, note: "An open map of 1,000 x 1,000. Looking through a list of all seen cells at every step takes far too long.",
        slow: `int shortestSwim(vector<string>& delta) {
    int rows = delta.size(), cols = delta[0].size();
    vector<pair<int, int>> seen;     // a plain list
    queue<array<int, 3>> q;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (delta[r][c] == 'S') q.push({r, c, 0}), seen.push_back({r, c});
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [r, c, d] = q.front();
        q.pop();
        if (delta[r][c] == 'D') return d;
        for (int k = 0; k < 4; k++) {
            int a = r + dr[k], b = c + dc[k];
            if (a < 0 || a >= rows || b < 0 || b >= cols || delta[a][b] == '#') continue;
            if (find(seen.begin(), seen.end(), pair{a, b}) != seen.end()) continue;
            seen.push_back({a, b});
            q.push({a, b, d + 1});
        }
    }
    return -1;
}` },
      hints: ["Cells are nodes, strokes are edges of equal cost. Which search counts the fewest edges?", "Keep a table `dist` of the same size as the map, filled with -1. Find S, give it 0 and put it in a queue.", "Take a cell from the front. If it is D, return its distance. Otherwise go through the four neighbours: on the map, not rock, still -1? Set distance + 1 and push. An empty queue means -1."],
      sol: `const vector<pair<int, int>> STEPS = {
    {1, 0}, {-1, 0}, {0, 1}, {0, -1}};

int shortestSwim(vector<string>& delta) {
    int rows = delta.size(), cols = delta[0].size();
    vector<vector<int>> dist(rows, vector<int>(cols, -1));
    queue<pair<int, int>> q;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (delta[r][c] == 'S') {
                dist[r][c] = 0;
                q.push({r, c});
            }
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        if (delta[r][c] == 'D') return dist[r][c];
        for (auto [dr, dc] : STEPS) {
            int a = r + dr, b = c + dc;
            if (a < 0 || a >= rows || b < 0 || b >= cols)
                continue;
            if (delta[a][b] == '#' || dist[a][b] != -1)
                continue;
            dist[a][b] = dist[r][c] + 1;    // mark now
            q.push({a, b});
        }
    }
    return -1;
}`,
      cx: { t: "O(rows · cols)", s: "O(rows · cols)" } },
    side: [{ t: "Shortest Path in Binary Matrix", slug: "shortest-path-in-binary-matrix", d: "Medium" }, { t: "Rotting Oranges", slug: "rotting-oranges", d: "Medium" }, { t: "Open the Lock", slug: "open-the-lock", d: "Medium" }],
  },

  { n: 83,
    goal: "Follow one channel to its end, back up, and visit everything exactly once.",
    bug: { name: "Loop-the-Loop Locust", blurb: "Forgets where it has been and circles the same three nodes until the stack gives out." },
    lesson: [
      { h: "Go deep, then back up", p: "**Depth-first search** (DFS) walks like someone in a maze with chalk: take a way, mark it, keep going. At a dead end go back to the last fork and try the next way.\n\nIt is the preorder walk of a tree, plus a mark on every **seen** node. In a tree you could never come back to a node by going down. In a graph you can, and without the marks you would walk in circles for ever.", key: "DFS on a graph = tree recursion + seen marks." },
      { h: "Two ways to write it", p: "The recursive version is short: the call stack remembers the forks. Pass `seen` by reference, or every call marks its own copy.\n\nThe other version keeps its own `stack`. The call stack is small, often 8 MB and on Windows 1 MB. A chain of a few hundred thousand nodes can crash the recursive version without any message. Your own stack lives on the heap and has room.", code: `using Graph = vector<vector<int>>;
void dfs(const Graph& graph, int u, vector<bool>& seen) {
    seen[u] = true;
    for (int v : graph[u])
        if (!seen[v]) dfs(graph, v, seen);
}
void dfs2(const Graph& graph, int u, vector<bool>& seen) {
    stack<int> open;
    open.push(u);
    seen[u] = true;
    while (!open.empty()) {
        int x = open.top();
        open.pop();
        for (int v : graph[x])
            if (!seen[v]) seen[v] = true, open.push(v);
    }
}
Graph g = {{1}, {0}, {3}, {2}};
vector<bool> a(4), b(4);
dfs(g, 0, a), dfs2(g, 0, b);
cout << a[1] << a[2] << " " << b[1] << b[2];`, out: "10 10" },
      { h: "Counting the pieces", p: "One DFS visits everything reachable from its start: one **connected component**. To cover the whole graph, loop over all nodes and start a new DFS at each one that has not been seen. The number of starts is the number of components.\n\nThis looks like a loop inside a loop, but every node is visited once in total. The cost stays O(V + E).", key: "Pieces = how often you have to start again.", code: `using Graph = vector<vector<int>>;
void dfs(const Graph& graph, int u, vector<bool>& seen) {
    seen[u] = true;
    for (int v : graph[u])
        if (!seen[v]) dfs(graph, v, seen);
}
int components(const Graph& graph) {
    int n = graph.size(), count = 0;
    vector<bool> seen(n);
    for (int u = 0; u < n; u++)
        if (!seen[u]) {
            count++;               // a new piece
            dfs(graph, u, seen);   // mark all of it
        }
    return count;
}
cout << components({{1}, {0}, {3}, {2}, {}});`, out: "3" },
      { h: "Seen for ever, or only on this path?", p: "To ask \"can I reach it?\" a node needs only one visit, so marks stay for ever.\n\nTo list **all paths** the same node may appear on several of them. Then mark a node when you step on it and unmark it when you back out. That is backtracking from the grotto, now on a graph. The number of paths can be exponential, so do this only when every path is really needed." },
      { h: "DFS or BFS?", p: "Both visit every reachable node in O(V + E).\n\n- Fewest steps, nearest something: **BFS**\n- Connected pieces, loops, order of tasks, all paths: **DFS**\n- Only reachability: either one\n\nDFS does find **a** path to the goal, but not necessarily the shortest. It may take a tour through the whole delta to reach the node next door.", key: "Distance: BFS. Structure: DFS." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What keeps DFS from running in circles on a graph?", o: ["A mark on every seen node", "Sorted neighbour lists", "A limit on the depth", "A counter for the edges"], why: "Every node is entered once. After that, edges leading back to it are ignored." },
      { t: "mcq", d: 1, q: "Which structure remembers the open forks in a recursive DFS?", o: ["The call stack", "A queue", "A heap", "The adjacency list"], why: "Each unfinished call waits on the call stack. An explicit version replaces it with its own stack." },
      { t: "num", d: 1, q: "A graph has the nodes 0 to 6 and the undirected edges 0-1, 1-2, 3-4. How many connected components does it have?", a: 4, why: "{0, 1, 2}, {3, 4}, {5} and {6}. Nodes without edges are components too." },
      { t: "mcq", d: 1, q: "For which job is DFS the wrong tool?", o: ["Fewest steps between two nodes", "Counting connected pieces", "Finding a loop", "Checking whether a node is reachable"], why: "DFS reaches a node by some path, not by the shortest. BFS goes outward ring by ring." },
      { t: "out", d: 2, q: "Nodes 0 to 3 are printed as A to D. What does this print?", code: `vector<vector<int>> g = {{2, 1}, {3}, {3}, {}};
vector<bool> seen(4);
void dfs(int u) {
    seen[u] = true;
    cout << char('A' + u);
    for (int v : g[u])
        if (!seen[v]) dfs(v);
}
dfs(0);`, o: ["ACDB", "ACBD", "ABDC", "ABCD"], why: "A goes to C first, C goes on to D, and only then comes B. ACBD would be breadth-first." },
      { t: "bug", d: 2, q: "Should collect in out all paths from u to t in a graph without loops. Which line is wrong?", code: `using Lists = vector<vector<int>>;
Lists g, out;
void paths(int u, int t, vector<int>& path) {
    path.push_back(u);
    if (u == t) out.push_back(path);
    for (int v : g[u]) paths(v, t, path);
    path.clear();
}`, line: 7, fix: `    path.pop_back();`, check: `g = {{1, 2}, {2}, {}};
vector<int> path;
paths(0, 2, path);
assert((out == Lists{{0, 1, 2}, {0, 2}}));`, why: "Every call shares one path, so each must undo exactly what it did: take off its own node. `clear` also wipes the nodes of the callers." },
      { t: "order", d: 2, q: "Rebuild the function that counts the nodes reachable from u, including u.", lines: ["using Graph = vector<vector<int>>;", "int reach(const Graph& g, int u, vector<bool>& seen) {", "    if (seen[u]) return 0;", "    seen[u] = true; int total = 1;", "    for (int v : g[u]) total += reach(g, v, seen);", "    return total;", "}"], check: `vector<bool> a(4), b(1);
assert(reach({{1, 2}, {0, 2}, {0}, {3}}, 0, a) == 3);
Graph loop = {{0}};
assert(reach(loop, 0, b) == 1);`, why: "A node that is already seen adds nothing. Mark the node before you ask the neighbours, or a loop never ends." },
      { t: "mcq", d: 2, q: "A DFS with its own stack stands on a node and pushes the new neighbours B, C, D in that order. Which one is explored next?", o: ["D", "B", "C", "All three at once"], why: "A stack returns the newest item first. Push in reverse if you want B first." },
      { t: "mcq", d: 3, q: "Your DFS answers \"is t reachable?\". Now you need all simple paths from s to t. What has to change?", o: ["Unmark a node when you back out of it", "Keep every mark but restart from t", "Use a queue in place of the stack", "Mark nodes only after their neighbours"], why: "A node may lie on several paths, so it must be free again for the next one. It stays marked only while it is on the current path." },
      { t: "num", d: 3, q: "Directed edges: 0→1, 0→2, 1→3, 2→3, 3→4, 3→5, 4→6, 5→6. How many different paths lead from 0 to 6?", a: 4, why: "Two ways from 0 to 3, then two ways from 3 to 6. They combine freely: 2 · 2 = 4." },
    ],
    code: { title: "Flock Sizes", level: "Medium",
      prompt: "Ducks hold on to each other with ropes. All ducks that are joined by ropes, directly or through others, form one flock.\n\nGiven `n` ducks numbered 0 to n - 1 and a list `ropes` of pairs `{a, b}`, return the sizes of all flocks, **largest first**. A duck without a rope is a flock of its own.\n\nUp to 200,000 ducks, and they may hang in one single line. A recursive walk would then go 200,000 calls deep and can overflow the stack.",
      sig: "vector<int> flockSizes(int n, vector<vector<int>>& ropes)",
      tests: [{ args: [6, [[0, 1], [1, 2], [3, 4]]], out: [3, 2, 1] }, { args: [4, []], out: [1, 1, 1, 1] }, { args: [3, [[0, 1], [1, 2], [2, 0]]], out: [3] }, { args: [0, []], out: [] }, { args: [1, []], out: [1] }, { args: [5, [[4, 3], [1, 0]]], out: [2, 2, 1] }, { args: [7, [[6, 0], [6, 1], [6, 2], [3, 4], [4, 3]]], out: [4, 2, 1] }, { args: [4, [[0, 3], [3, 0], [1, 1]]], out: [2, 1, 1] }],
      perf: { make: () => { const e = []; for (let i = 0; i + 1 < 200000; i++) e.push([i, i + 1]); return [200000, e]; }, out: [200000], note: "200,000 ducks in one line. Walking the whole flock again for every duck takes far too long.",
        slow: `vector<int> flockSizes(int n, vector<vector<int>>& ropes) {
    vector<vector<int>> graph(n);
    for (auto& e : ropes) graph[e[0]].push_back(e[1]), graph[e[1]].push_back(e[0]);
    vector<int> sizes;
    for (int start = 0; start < n; start++) {
        vector<bool> seen(n);
        vector<int> open = {start};
        seen[start] = true;
        int size = 0, lowest = start;
        while (!open.empty()) {
            int u = open.back();
            open.pop_back();
            size++, lowest = min(lowest, u);
            for (int v : graph[u])
                if (!seen[v]) seen[v] = true, open.push_back(v);
        }
        if (lowest == start) sizes.push_back(size);
    }
    sort(sizes.rbegin(), sizes.rend());
    return sizes;
}` },
      hints: ["Build the adjacency list. One walk from a duck finds its whole flock.", "Use your own `stack<int>` instead of recursion, and count the nodes you take from it.", "For every duck that is not seen: mark it, put it on a stack, then pop, count, and push all unseen neighbours. Store the count, and sort all counts in descending order."],
      sol: `vector<int> flockSizes(int n, vector<vector<int>>& ropes) {
    vector<vector<int>> graph(n);
    for (const auto& rope : ropes) {
        graph[rope[0]].push_back(rope[1]);
        graph[rope[1]].push_back(rope[0]);
    }
    vector<bool> seen(n);
    vector<int> sizes;
    for (int start = 0; start < n; start++) {
        if (seen[start]) continue;
        seen[start] = true;
        stack<int> open;
        open.push(start);
        int size = 0;
        while (!open.empty()) {
            int u = open.top();
            open.pop();
            size++;
            for (int v : graph[u])
                if (!seen[v]) {
                    seen[v] = true;
                    open.push(v);
                }
        }
        sizes.push_back(size);
    }
    sort(sizes.begin(), sizes.end(), greater<>());
    return sizes;
}`,
      cx: { t: "O(V + E), plus sorting the sizes", s: "O(V + E)" } },
    side: [{ t: "Find if Path Exists in Graph", slug: "find-if-path-exists-in-graph", d: "Easy" }, { t: "Keys and Rooms", slug: "keys-and-rooms", d: "Medium" }, { t: "All Paths From Source to Target", slug: "all-paths-from-source-to-target", d: "Medium" }],
  },

  { n: 84,
    goal: "Treat a grid as a graph and flood whole regions at once.",
    bug: { name: "Wraparound Water Strider", blurb: "Steps off the left edge, lands at the end of the row above and floods the far side of the map." },
    lesson: [
      { h: "A grid is a graph", p: "Each cell is a node. Its edges lead to the cells above, below, left and right. No adjacency list is needed, because the neighbours follow from row and column.\n\nAlways read the task: some count diagonals too, which gives 8 neighbours and can join regions that 4 neighbours keep apart.\n\nWith R rows and C columns there are R · C nodes and fewer than 4 · R · C steps between them, so a full search costs O(R · C)." },
      { h: "Flood fill", p: "Start in one cell and spread to every connected cell of the same kind, like the paint bucket in a drawing program. This is plain DFS or BFS. The marks can go into the grid itself: overwrite a visited cell, and it no longer matches.\n\nCheck the borders **before** you read the cell. C++ does not check for you: `grid[-1]` reads memory that is not yours, and you get garbage or a crash. Keep r and c as `int`, so that -1 stays -1.", key: "First the border check, then the cell, then mark, then spread.", code: `// sinks the island at (r, c) and returns its area
int flood(vector<vector<int>>& grid, int r, int c) {
    int rows = grid.size(), cols = grid[0].size();
    if (r < 0 || r >= rows || c < 0 || c >= cols) return 0;
    if (grid[r][c] != 1) return 0;
    grid[r][c] = 0;                  // mark as visited
    return 1
        + flood(grid, r + 1, c) + flood(grid, r - 1, c)
        + flood(grid, r, c + 1) + flood(grid, r, c - 1);
}
vector<vector<int>> grid = {{1, 1, 0},
                            {0, 1, 0},
                            {0, 0, 1}};
cout << flood(grid, 0, 0);`, out: "3" },
      { h: "Counting islands", p: "Scan the grid row by row. Each time you meet land, you have found a **new** island: count it and sink all of it at once. When the scan gets to its other cells, they are water already.\n\nIt is the component count from the last level. Every cell is flooded at most once, so the whole count is O(R · C).\n\n`countIslands` takes the grid **by value** on purpose: it sinks a copy, and the caller keeps the map.", code: `int flood(vector<vector<int>>& g, int r, int c) {
    if (r < 0 || r >= (int)g.size()) return 0;
    if (c < 0 || c >= (int)g[0].size()) return 0;
    if (g[r][c] != 1) return 0;
    g[r][c] = 0;
    return 1 + flood(g, r + 1, c) + flood(g, r - 1, c)
             + flood(g, r, c + 1) + flood(g, r, c - 1);
}
int countIslands(vector<vector<int>> g) {     // a copy
    int count = 0;
    for (int r = 0; r < (int)g.size(); r++)
        for (int c = 0; c < (int)g[0].size(); c++)
            if (flood(g, r, c) > 0) count++;
    return count;
}
cout << countIslands({{1, 1, 0}, {0, 0, 0}, {1, 0, 1}});`, out: "3" },
      { h: "Start from the border", p: "Which ponds are fully enclosed by land? Testing each pond for a way out is clumsy. Turn it round: flood from every water cell on the **border** first. All water that gets wet this way is open. What is left is enclosed.\n\nThe same trick finds cells from which water can reach the sea: start at the sea and climb upwards.", key: "If many cells ask \"can I reach the edge?\", start at the edge." },
      { h: "Two practical warnings", p: "**Depth.** On a grid of 1,000 x 1,000 one region can hold a million cells, and a recursive flood may nest almost as deep. That overflows the call stack. Use your own stack or a queue for big grids.\n\n**Side effects.** Sinking cells through a `&` parameter destroys the caller's grid. In an interview, ask whether that is allowed. If not, keep a separate table of seen cells or take the grid by value." },
    ],
    questions: [
      { t: "num", d: 1, q: "1 is land. Neighbours are up, down, left and right. How many islands are there?", code: `vector<string> grid = {"1100",
                       "0100",
                       "0011"};`, a: 2, why: "The upper three cells form one island. The lower two touch it only diagonally, which does not count here." },
      { t: "num", d: 1, q: "A grid is at least 2 x 2. How many neighbours does a corner cell have without diagonals?", a: 2, why: "Two of the four directions leave the grid. That is why you need the border check." },
      { t: "mcq", d: 1, q: "You count islands and \"sink\" each one you find. Why?", o: ["So that its cells are not counted again", "So that the scan can stop earlier", "So that its neighbours become land", "So that the grid needs less memory"], why: "Overwriting the cells is a way of marking them as visited." },
      { t: "mcq", d: 1, q: "What does counting islands cost on a grid with R rows and C columns?", o: ["O(R · C)", "O(R + C)", "O((R · C)²)", "O(4^(R · C))"], why: "Each cell is scanned once and flooded at most once, with four checks each." },
      { t: "out", d: 2, q: "The grid lies row by row in one vector. The code wants the left neighbour of cell (1, 0). What does it print?", code: `vector<int> grid = {7, 0, 5,    // row 0
                    0, 9, 0};   // row 1
int cols = 3, r = 1, c = 0;
cout << grid[r * cols + c - 1];`, o: ["5", "0", "9", "7"], why: "Index 1 · 3 + 0 - 1 = 2 is the last cell of the row above. It is a valid index, so nothing complains, but it is no neighbour. Check the column first." },
      { t: "bug", d: 2, q: "Should return the area of the island at (r, c). Which line is wrong?", code: `int area(vector<vector<int>>& g, int r, int c) {
    if (r < 0 || r >= (int)g.size()) return 0;
    if (c < 0 || c >= (int)g[0].size()) return 0;
    if (g[r][c] == 0) return 0;
    g[r][c] = 0;
    return 1 + area(g, r + 1, c) + area(g, r - 1, c)
             + area(g, r, c + 1) + area(g, r + 1, c);
}`, line: 7, fix: `             + area(g, r, c + 1) + area(g, r, c - 1);`, check: `vector<vector<int>> a = {{0, 1}, {1, 1}}, b = {{1, 1, 1}};
assert(area(a, 0, 1) == 3);
assert(area(b, 0, 2) == 3);
assert(area(b, 0, 2) == 0);`, why: "Down is there twice and left is missing, so parts of an island that need a step to the left are lost." },
      { t: "order", d: 2, q: "area(g, r, c) sinks an island and returns its size (0 for water). Rebuild the search for the biggest one.", lines: ["using Area = function<int(vector<string>&, int, int)>;", "int biggest(vector<string>& g, const Area& area) {", "    int best = 0, rows = g.size();", "    for (int r = 0; r < rows; r++)", "        for (int c = 0; c < (int)g[r].size(); c++)", "            best = max(best, area(g, r, c));", "    return best;", "}"], check: `Area area = [&](vector<string>& g, int r, int c) {
    if (r < 0 || r >= (int)g.size() || c < 0 || c >= (int)g[0].size() || g[r][c] != '#') return 0;
    g[r][c] = '.';
    return 1 + area(g, r + 1, c) + area(g, r - 1, c) + area(g, r, c + 1) + area(g, r, c - 1);
};
vector<string> a = {"#.#", "..#"}, b = {"."};
assert(biggest(a, area) == 2);
assert(biggest(b, area) == 0);`, why: "Rows outside, columns inside, and one call per cell. Calls on water or sunk land return 0 at once." },
      { t: "mcq", d: 2, q: "You need all water cells that cannot reach the border of the map. What is the simplest plan?", o: ["Flood from the border, keep what stays dry", "Flood from each cell and look for a border", "Check the four neighbours of each cell", "Delete the first and last row and column"], why: "A single flood from the border marks all open water in O(R · C). Asking each cell on its own repeats the same walks." },
      { t: "mcq", d: 3, q: "You count islands of different shape (moving is allowed, turning is not). What do you store for each island?", o: ["Its cells relative to its first scanned cell", "Its cells as absolute rows and columns", "Its area together with its perimeter", "The width and height of its bounding box"], why: "Relative positions are equal exactly when one island is a shifted copy of the other. Different shapes can share area, perimeter and box." },
      { t: "num", d: 3, q: "On a 6 x 6 chessboard all dark squares are land. How many islands are there with 4 neighbours per cell?", a: 18, why: "Dark squares touch only at the corners, so each of the 18 is its own island. With diagonals it would be one single island." },
    ],
    code: { title: "Hidden Ponds", level: "Medium",
      prompt: "On the map `grid`, 0 is water and 1 is land. Water cells that touch up, down, left or right belong together.\n\nA **hidden pond** is a group of water cells that is completely surrounded by land: none of its cells lies on the border of the map.\n\nReturn how many hidden ponds there are. You may change the grid.\n\nThe map has at least one row and one column and up to 1,000 x 1,000 cells. A deep recursion can overflow the stack.",
      sig: "int hiddenPonds(vector<vector<int>>& grid)",
      tests: [{ args: [[[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1]]], out: 1 }, { args: [[[1, 1, 1], [1, 0, 1], [1, 0, 1]]], out: 0 }, { args: [[[1, 1, 1, 1, 1], [1, 0, 1, 0, 1], [1, 1, 0, 1, 1], [1, 1, 1, 1, 1]]], out: 3 }, { args: [[[0]]], out: 0 }, { args: [[[1]]], out: 0 }, { args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], out: 0 }, { args: [[[1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 1], [1, 0, 1, 1, 0, 1], [1, 0, 1, 0, 1, 1], [1, 0, 0, 1, 1, 0], [1, 1, 1, 1, 1, 1]]], out: 2 }, { args: [[[1, 1, 1, 1, 1], [1, 0, 1, 0, 0], [1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]]], out: 2 }],
      perf: { make: () => { const g = []; for (let r = 0; r < 1000; r++) { const row = []; for (let c = 0; c < 1000; c++) row.push(r % 333 === 0 || c === 0 || c === 999 ? 1 : 0); g.push(row); } return [g]; }, out: 3, note: "A million cells with three huge ponds. A fresh search from every water cell is far too slow.",
        slow: `int hiddenPonds(vector<vector<int>>& grid) {
    int rows = grid.size(), cols = grid[0].size(), count = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int s = 0; s < rows * cols; s++) {
        if (grid[s / cols][s % cols]) continue;
        vector<char> seen(rows * cols);
        vector<int> open = {s};
        seen[s] = 1;
        bool border = false;
        int lowest = s;
        while (!open.empty()) {
            int x = open.back(), r = x / cols, c = x % cols;
            open.pop_back();
            lowest = min(lowest, x);
            if (r == 0 || c == 0 || r == rows - 1 || c == cols - 1) border = true;
            for (int k = 0; k < 4; k++) {
                int a = r + dr[k], b = c + dc[k];
                if (a < 0 || b < 0 || a >= rows || b >= cols || grid[a][b] || seen[a * cols + b]) continue;
                seen[a * cols + b] = 1;
                open.push_back(a * cols + b);
            }
        }
        if (!border && lowest == s) count++;
    }
    return count;
}` },
      hints: ["Which water can never be part of a hidden pond? Get rid of it first.", "Write one helper that floods from a cell and turns its water into land. Use a stack, not recursion.", "Flood from every water cell on the border. Then scan the grid: each water cell you still meet is a new hidden pond. Count it and flood it."],
      sol: `const vector<pair<int, int>> STEPS = {
    {1, 0}, {-1, 0}, {0, 1}, {0, -1}};

// turns the water at (r, c) into land; false if it was land
bool drain(vector<vector<int>>& grid, int r, int c) {
    int rows = grid.size(), cols = grid[0].size();
    if (grid[r][c] != 0) return false;
    grid[r][c] = 1;
    stack<pair<int, int>> open;
    open.push({r, c});
    while (!open.empty()) {
        auto [y, x] = open.top();
        open.pop();
        for (auto [dr, dc] : STEPS) {
            int a = y + dr, b = x + dc;
            if (a < 0 || a >= rows || b < 0 || b >= cols)
                continue;
            if (grid[a][b] != 0) continue;
            grid[a][b] = 1;
            open.push({a, b});
        }
    }
    return true;
}

int hiddenPonds(vector<vector<int>>& grid) {
    int rows = grid.size(), cols = grid[0].size();
    for (int r = 0; r < rows; r++) {     // open water first
        drain(grid, r, 0);
        drain(grid, r, cols - 1);
    }
    for (int c = 0; c < cols; c++) {
        drain(grid, 0, c);
        drain(grid, rows - 1, c);
    }
    int count = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (drain(grid, r, c)) count++;
    return count;
}`,
      cx: { t: "O(rows · cols)", s: "O(rows · cols) for the stack" } },
    side: [{ t: "Number of Islands", slug: "number-of-islands", d: "Medium" }, { t: "Max Area of Island", slug: "max-area-of-island", d: "Medium" }, { t: "Flood Fill", slug: "flood-fill", d: "Easy" }],
  },

  { n: 85,
    goal: "Put tasks in an order where nothing starts before what it needs.",
    bug: { name: "Deadlock Dung Beetle", blurb: "A waits for B, B waits for A. It rolls the same job in a circle for ever." },
    lesson: [
      { h: "First this, then that", p: "Socks before shoes. Flour before dough. A library before the program that uses it. Draw an edge a → b for \"a must come before b\".\n\nA **topological order** lists all nodes so that every edge points forward. It exists exactly when the directed graph has no loop. Such a graph is called a **DAG**, a directed acyclic graph.\n\nThere is often more than one valid order: tasks that do not depend on each other can go either way.", key: "A topological order exists exactly when there is no cycle." },
      { h: "Kahn's algorithm", p: "What can you do right now? Anything with no open requirement, that is, **in-degree 0**. Do it, cross out its outgoing edges, and look which tasks have become free.\n\n`--need[v] == 0` does both at once: it takes one requirement away and asks whether that was the last.", code: `using Graph = vector<vector<int>>;
vector<int> topoOrder(const Graph& graph) {
    int n = graph.size();
    vector<int> need(n), order;            // in-degrees
    for (const auto& next : graph)
        for (int v : next) need[v]++;
    queue<int> q;
    for (int u = 0; u < n; u++)
        if (need[u] == 0) q.push(u);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : graph[u])
            if (--need[v] == 0) q.push(v);   // now free
    }
    if ((int)order.size() < n) return {};    // a cycle
    return order;
}
Graph g = {{2}, {2}, {3}, {}};
for (int u : topoOrder(g)) cout << u << " ";`, out: "0 1 2 3" },
      { h: "It finds loops for free", p: "The tasks in a loop all wait for each other. Not one of them ever reaches in-degree 0, and neither does anything that depends on them. So they never enter the queue.\n\nIf the result has fewer nodes than the graph, there is a cycle. That one comparison answers questions like \"can all courses be finished?\".\n\nEvery node and every edge is handled once: O(V + E).", key: "Output shorter than n means there is a cycle." },
      { h: "The DFS way", p: "A DFS finishes a node only after everything reachable from it is finished. So write each node down when it is **done** (postorder) and reverse the list at the end. Now each node stands before everything it points to.\n\nThis short version trusts that there is no loop. The next level adds the check.", code: `vector<vector<int>> graph = {{2}, {2}, {3}, {}};
vector<bool> seen(4);
vector<int> done;
void visit(int u) {
    seen[u] = true;
    for (int v : graph[u])
        if (!seen[v]) visit(v);
    done.push_back(u);        // everything after u is in
}
for (int u = 0; u < 4; u++)
    if (!seen[u]) visit(u);
reverse(done.begin(), done.end());
for (int u : done) cout << u << " ";`, out: "1 0 2 3" },
      { h: "Why the order is so useful", p: "In topological order, all requirements of a node are finished before you get to it. So you can compute values along the way in one pass:\n\n- Earliest finish time: own time plus the latest finish of all requirements\n- Number of paths: the sum over all incoming nodes\n- Longest path, which is hard in general graphs but easy here\n\nThis is dynamic programming on a graph. You will see much more of it in the Deep." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which graphs have a topological order?", o: ["Directed graphs without cycles", "All directed graphs", "Undirected graphs without cycles", "Directed graphs that are connected"], why: "On a cycle each node would have to come before itself. Without directions there is no before at all." },
      { t: "mcq", d: 1, q: "Which nodes does Kahn's algorithm put in the queue first?", o: ["Those with in-degree 0", "Those with out-degree 0", "Those with the highest degree", "Those with the smallest number"], why: "In-degree 0 means nothing has to happen before, so the task can start right away." },
      { t: "num", d: 1, q: "Edges: A→C, B→C, D→C, C→E. What is the in-degree of C?", a: 3, why: "A, B and D point to C. The edge to E leaves C, so it counts for the out-degree." },
      { t: "mcq", d: 1, q: "Kahn's algorithm stops after 7 of 10 nodes. What does that prove?", o: ["The graph has a cycle", "The graph is not connected", "Three nodes have no edges", "It started at the wrong node"], why: "The other three never reached in-degree 0: they are on a cycle or wait for one. Nodes without edges would come out at once." },
      { t: "out", d: 2, q: "need holds the in-degrees. What does this print?", code: `vector<vector<int>> g = {{2}, {3, 2}, {4}, {4}, {}};
vector<int> need = {0, 0, 2, 1, 2}, q = {0, 1};
for (int i = 0; i < (int)q.size(); i++)
    for (int v : g[q[i]])
        if (--need[v] == 0) q.push_back(v);
for (int u : q) cout << u;`, o: ["01324", "01234", "01342", "02134"], why: "After 0, node 2 still waits for 1. Node 1 frees 3 first and then 2, following its list. 4 needs both." },
      { t: "bug", d: 2, q: "Should tell if all tasks can be done; need holds the in-degrees. Which line is wrong?", code: `bool canFinish(vector<vector<int>> g, vector<int> need) {
    int n = g.size();
    vector<int> q;
    for (int u = 0; u < n; u++)
        if (need[u] == 0) q.push_back(u);
    for (int i = 0; i < (int)q.size(); i++)
        for (int v : g[q[i]])
            if (--need[v] >= 0) q.push_back(v);
    return (int)q.size() == n;
}`, line: 8, fix: `            if (--need[v] == 0) q.push_back(v);`, check: `assert(canFinish({{2}, {2}, {}}, {0, 0, 2}));
assert(!canFinish({{1}, {0}}, {1, 1}));
assert(!canFinish({{1}, {2}, {1}}, {0, 2, 1}));`, why: "A task is free only when its last requirement is done. With >= 0 it is queued once for every requirement." },
      { t: "order", d: 2, q: "g[u] lists the nodes that u points to. Rebuild the function that computes all in-degrees.", lines: ["vector<int> inDegrees(const vector<vector<int>>& g) {", "    vector<int> need(g.size());", "    for (const auto& next : g)", "        for (int v : next)", "            need[v]++;", "    return need;", "}"], check: `assert((inDegrees({{1, 2}, {2}, {}}) == vector<int>{0, 1, 2}));`, why: "`need(g.size())` starts every node at 0, so nodes nobody points to are right as well." },
      { t: "num", d: 2, q: "A must come before B and C. B and C must come before D. How many different valid orders are there?", a: 2, why: "A is first and D is last. Only B and C can swap: ABCD and ACBD." },
      { t: "mcq", d: 3, q: "Each course takes one term, and you may take any number at once. What is the fewest number of terms?", o: ["The nodes on the longest path", "The edges on the longest path", "The largest in-degree plus one", "The number of nodes with in-degree 0"], why: "The courses on the longest chain must come one after another, and everything else fits beside them. Count its nodes, not its edges." },
      { t: "mcq", d: 3, q: "Of all valid orders you need the one that comes first when compared number by number. What changes in Kahn's algorithm?", o: ["A min-heap replaces the queue", "Each neighbour list is sorted first", "The finished order is sorted", "Nodes start from the largest number"], why: "At every step you must pick the smallest free task: a `priority_queue` with `greater<>`. Sorted neighbour lists do not help, since free tasks come from different nodes." },
    ],
    code: { title: "Build the Dam", level: "Medium",
      prompt: "A dam consists of `n` jobs, numbered 0 to n - 1. Job `i` takes `times[i]` hours. Each pair `{a, b}` in `before` means that job `a` must be finished before job `b` can start.\n\nYou have plenty of beavers, so any number of jobs can run at the same time, and a job starts as soon as all its requirements are done.\n\nReturn how many hours it takes until the whole dam is built. If the jobs wait for each other in a circle, return -1. With no jobs, return 0.\n\nUp to 100,000 jobs and 200,000 pairs. Times are from 1 to 10,000. A pair may be listed twice.",
      sig: "int buildDam(vector<int>& times, vector<vector<int>>& before)",
      tests: [{ args: [[7, 2, 4, 3], [[0, 2], [1, 2], [0, 3]]], out: 11 }, { args: [[1, 1], [[0, 1], [1, 0]]], out: -1 }, { args: [[4, 9, 2], []], out: 9 }, { args: [[], []], out: 0 }, { args: [[7], []], out: 7 }, { args: [[1, 2, 3, 4], [[0, 1], [1, 2], [2, 3]]], out: 10 }, { args: [[5, 1, 1, 10, 1], [[0, 1], [1, 4], [2, 3], [3, 4], [2, 1]]], out: 12 }, { args: [[2, 2, 2, 2], [[0, 1], [1, 2], [2, 1], [0, 3]]], out: -1 }, { args: [[3, 4], [[1, 0], [1, 0]]], out: 7 }],
      perf: { make: () => { const n = 100000, t = [], b = []; for (let i = 0; i < n; i++) t.push(1 + ((i * 31) % 9)); for (let i = n - 1; i >= 0; i--) { if (i + 3 < n) b.push([i, i + 3]); if (i + 2 < n) b.push([i, i + 2]); } return [t, b]; }, note: "100,000 jobs. Going over all pairs again and again until nothing changes takes far too long.", out: 333331,
        slow: `int buildDam(vector<int>& times, vector<vector<int>>& before) {
    int n = times.size(), hours = 0;
    vector<int> start(n);
    for (int round = 0; round <= n; round++) {
        bool changed = false;
        for (auto& e : before) {
            int end = start[e[0]] + times[e[0]];
            if (end > start[e[1]]) start[e[1]] = end, changed = true;
        }
        if (changed) continue;
        for (int i = 0; i < n; i++) hours = max(hours, start[i] + times[i]);
        return hours;
    }
    return -1;      // still changing: a circle
}` },
      hints: ["When can job b start? Look at the finish times of everything it waits for.", "If you handle jobs in topological order, all requirements of a job have their finish time already.", "Kahn's algorithm with an extra vector: start[b] = max(start[b], start[a] + times[a]) for every edge. The answer is the largest start + time. If some job never becomes free, return -1."],
      sol: `int buildDam(vector<int>& times,
             vector<vector<int>>& before) {
    int n = times.size();
    vector<vector<int>> graph(n);
    vector<int> need(n);
    for (const auto& pair : before) {
        graph[pair[0]].push_back(pair[1]);
        need[pair[1]]++;
    }
    vector<int> start(n);              // earliest start
    queue<int> q;
    for (int j = 0; j < n; j++)
        if (need[j] == 0) q.push(j);
    int done = 0, hours = 0;
    while (!q.empty()) {
        int a = q.front();
        q.pop();
        done++;
        int end = start[a] + times[a];
        hours = max(hours, end);
        for (int b : graph[a]) {
            start[b] = max(start[b], end);
            if (--need[b] == 0) q.push(b);
        }
    }
    return done == n ? hours : -1;
}`,
      cx: { t: "O(V + E)", s: "O(V + E)" } },
    side: [{ t: "Course Schedule", slug: "course-schedule", d: "Medium" }, { t: "Course Schedule II", slug: "course-schedule-ii", d: "Medium" }, { t: "Find All Possible Recipes from Given Supplies", slug: "find-all-possible-recipes-from-given-supplies", d: "Medium" }],
  },

  { n: 86,
    goal: "Spot a loop in any graph, and split nodes into two sides when you can.",
    bug: { name: "Circular Cicada", blurb: "Includes itself through a friend and sings the same loop all summer long." },
    lesson: [
      { h: "A loop without directions", p: "In an undirected graph, run a DFS and remember where you came from. A neighbour that is already seen and is **not** the node you just came from means there is a second way to it: a **cycle**.\n\nYou must leave out the parent. The edge back to it is the same edge you just used, not a loop.\n\nA connected graph without cycles is a tree and has exactly V - 1 edges. One more edge always closes a cycle." },
      { h: "A loop with directions: three states", p: "In a directed graph \"already seen\" is not enough. Two ways can meet at one node without any loop. What matters is whether the node is **still open**, that is, on the path you are walking right now.\n\n- 0: not visited\n- 1: open, on the current path\n- 2: finished\n\nAn edge to an open node closes a cycle. An edge to a finished node is harmless.", key: "Undirected: a seen neighbour that is not the parent. Directed: an edge to an open node.", code: `using Graph = vector<vector<int>>;
bool visit(const Graph& graph, int u, vector<int>& state) {
    state[u] = 1;                            // open
    for (int v : graph[u]) {
        if (state[v] == 1) return true;      // our own path
        if (state[v] == 0 && visit(graph, v, state))
            return true;
    }
    state[u] = 2;                            // finished
    return false;
}
bool hasCycle(const Graph& graph) {
    int n = graph.size();
    vector<int> state(n);
    for (int u = 0; u < n; u++)
        if (state[u] == 0 && visit(graph, u, state))
            return true;
    return false;
}
Graph meet = {{1, 2}, {3}, {3}, {}}, loop = {{1}, {2}, {0}};
cout << hasCycle(meet) << " " << hasCycle(loop);`, out: "0 1" },
      { h: "Two colours", p: "Can you split the nodes into two teams so that every edge joins different teams? Such a graph is **bipartite**. Rivals on two boats, workers and jobs, black and white squares.\n\nTry it: colour one node, give all its neighbours the other colour, and go on. You never have a choice, so if two neighbours end up with the same colour, no split exists.", code: `using Graph = vector<vector<int>>;
vector<int> twoColour(const Graph& graph) {
    int n = graph.size();
    vector<int> colour(n, -1);
    for (int start = 0; start < n; start++) {
        if (colour[start] != -1) continue;
        colour[start] = 0;
        vector<int> open = {start};
        while (!open.empty()) {
            int u = open.back();
            open.pop_back();
            for (int v : graph[u]) {
                if (colour[v] == colour[u]) return {};
                if (colour[v] != -1) continue;
                colour[v] = 1 - colour[u];
                open.push_back(v);
            }
        }
    }
    return colour;             // {} means it can't be done
}
for (int c : twoColour({{1}, {0, 2}, {1}})) cout << c;`, out: "010" },
      { h: "Odd loops are the problem", p: "Walk around a loop and switch the colour at each step. After an even number of steps you are back at the first colour. After an odd number you are not, and the last edge joins two equal colours.\n\nSo a graph is bipartite exactly when it has **no cycle of odd length**. Trees have no cycles at all, so every tree can be two-coloured: even depth, odd depth.", key: "Two colours work exactly when there is no odd cycle." },
      { h: "Where this shows up", p: "- Headers that include each other, spreadsheet cells that refer to themselves, deadlocks: directed cycles\n- \"Is this graph a valid tree?\": connected and no cycle, or connected with V - 1 edges\n- \"Split into two groups so that no two enemies are together\": two-colouring\n\nDo not forget that a graph may have several pieces. Start a new walk from every node that is still unvisited, or you miss the loop in the other pond." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "DFS on an undirected graph meets a seen neighbour that is not the parent. What does that mean?", o: ["There is a cycle", "The graph is a tree", "The graph has two components", "The walk took a wrong turn"], why: "There are now two different ways to that node, and together they form a loop." },
      { t: "mcq", d: 1, q: "Directed cycle check with three states: when is a node \"open\"?", o: ["While it is on the current DFS path", "Before it is visited at all", "After all its neighbours are done", "When it has no incoming edges"], why: "Open means: entered but not finished. An edge back to such a node closes a loop." },
      { t: "mcq", d: 1, q: "Can the corners of a triangle be coloured with two colours so that every edge joins different colours?", o: ["No, a loop of odd length forces a clash", "Yes, by alternating the two colours", "Yes, if the edges have no direction", "No, a loop of any length fails"], why: "Two corners take the two colours, and the third touches both. A loop of length 4 would work." },
      { t: "num", d: 1, q: "A connected undirected graph has 12 nodes and no cycle. How many edges does it have?", a: 11, why: "Connected without a cycle is a tree, and a tree has V - 1 edges." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<vector<int>> g = {{2, 3}, {3, 2}, {0, 1}, {1, 0}};
vector<int> col = {0, -1, -1, -1}, open = {0};
while (!open.empty()) {
    int u = open.back();
    open.pop_back();
    for (int v : g[u])
        if (col[v] == -1)
            col[v] = 1 - col[u], open.push_back(v);
}
for (int c : col) cout << c;`, o: ["0011", "0101", "0110", "0211"], why: "Around the loop 0-2-1-3 the colours alternate. The loop has even length, so it works out." },
      { t: "bug", d: 2, q: "Should detect a directed cycle reachable from u. 0 is new, 1 is open, 2 is finished. Which line is wrong?", code: `using Graph = vector<vector<int>>;
bool cyclic(const Graph& g, int u, vector<int>& state) {
    state[u] = 1;
    for (int v : g[u]) {
        if (state[v] == 1) return true;
        if (!state[v] && cyclic(g, v, state)) return true;
    }
    state[u] = 1;
    return false;
}`, line: 8, fix: `    state[u] = 2;`, check: `vector<int> a(4), b(3);
assert(!cyclic({{1, 2}, {3}, {3}, {}}, 0, a));
assert(cyclic({{1}, {2}, {1}}, 0, b));`, why: "A finished node must stop counting as open. Otherwise two ways that meet at one node look like a loop." },
      { t: "order", d: 2, q: "col starts at -1 everywhere. Rebuild the check whether the piece around u can be two-coloured, starting with colour c.", lines: ["using Graph = vector<vector<int>>;", "bool fits(const Graph& g, int u, vector<int>& col, int c) {", "    if (col[u] != -1) return col[u] == c;", "    col[u] = c;", "    for (int v : g[u])", "        if (!fits(g, v, col, 1 - c)) return false;", "    return true;", "}"], check: `vector<vector<int>> square = {{2, 3}, {3, 2}, {0, 1}, {1, 0}}, triangle = {{1, 2}, {0, 2}, {0, 1}};
vector<int> a(4, -1), b(3, -1);
assert(fits(square, 0, a, 0));
assert((a == vector<int>{0, 0, 1, 1}));
assert(!fits(triangle, 0, b, 0));`, why: "A coloured node must already have the wanted colour. A new one gets it, and its neighbours are asked for the other colour." },
      { t: "multi", d: 2, q: "Which undirected graphs can be coloured with two colours? Pick all.", o: ["A loop of 8 nodes", "Any tree", "A loop of 5 nodes", "4 nodes, each joined to all others"], n: 2, why: "Even loops and graphs without loops work. In the last graph any three nodes form a triangle, which is an odd loop." },
      { t: "mcq", d: 3, q: "Why is \"a seen node again\" not enough to prove a cycle in a directed graph?", o: ["Two paths can meet without forming a loop", "Directed graphs rarely contain a loop", "DFS may visit a node several times", "The edge back to the parent is harmless"], why: "In a→b, a→c, b→d, c→d the node d is met twice, but no way leads back. The edge back to a parent is a real loop here." },
      { t: "num", d: 3, q: "An undirected graph has 10 nodes, 12 edges and 3 connected pieces. How many edges must go so that no cycle is left and the pieces stay whole?", a: 5, why: "Three trees on 10 nodes have 10 - 3 = 7 edges in total. 12 - 7 = 5 are too many." },
    ],
    code: { title: "Two Boats, Many Rivals", level: "Medium",
      prompt: "`n` ducks, numbered 0 to n - 1, travel on two boats, boat 0 and boat 1. The two ducks of each pair `{a, b}` in `rivals` must not sit in the same boat.\n\nReturn a list with the boat of each duck. To make the answer unique: whenever a duck could go in either boat, look at its whole group (all ducks linked by rivalries) and put the duck with the **smallest number** of the group in boat 0.\n\nIf it is impossible, return `{}`. A duck without rivals sits in boat 0. For `n = 0` the answer is `{}` too.",
      sig: "vector<int> twoBoats(int n, vector<vector<int>>& rivals)",
      tests: [{ args: [4, [[0, 1], [1, 2], [2, 3]]], out: [0, 1, 0, 1] }, { args: [3, [[0, 1], [1, 2], [2, 0]]], out: [] }, { args: [5, [[3, 1], [4, 2]]], out: [0, 0, 0, 1, 1] }, { args: [0, []], out: [] }, { args: [3, []], out: [0, 0, 0] }, { args: [2, [[1, 0], [0, 1]]], out: [0, 1] }, { args: [6, [[5, 4], [4, 3], [3, 5], [0, 1]]], out: [] }, { args: [6, [[0, 5], [5, 2], [2, 4], [4, 0], [1, 3]]], out: [0, 0, 0, 1, 1, 1] }, { args: [5, [[0, 4], [1, 4], [2, 4], [3, 4]]], out: [0, 0, 0, 0, 1] }],
      hints: ["Once one duck of a group has a boat, are the others still free to choose?", "Give every rival the other boat and keep going. If a rival already sits in the same boat, there is no solution.", "Go through the ducks from 0 upwards. If a duck has no boat yet, it is the smallest of its group: put it in boat 0 and spread with a stack or queue."],
      sol: `vector<int> twoBoats(int n, vector<vector<int>>& rivals) {
    vector<vector<int>> graph(n);
    for (const auto& pair : rivals) {
        graph[pair[0]].push_back(pair[1]);
        graph[pair[1]].push_back(pair[0]);
    }
    vector<int> boat(n, -1);           // -1: no boat yet
    for (int start = 0; start < n; start++) {
        if (boat[start] != -1) continue;
        boat[start] = 0;          // smallest of its group
        stack<int> open;
        open.push(start);
        while (!open.empty()) {
            int u = open.top();
            open.pop();
            for (int v : graph[u]) {
                if (boat[v] == boat[u]) return {};
                if (boat[v] != -1) continue;
                boat[v] = 1 - boat[u];
                open.push(v);
            }
        }
    }
    return boat;
}`,
      cx: { t: "O(V + E)", s: "O(V + E)" } },
    side: [{ t: "Is Graph Bipartite?", slug: "is-graph-bipartite", d: "Medium" }, { t: "Possible Bipartition", slug: "possible-bipartition", d: "Medium" }, { t: "Find Eventual Safe States", slug: "find-eventual-safe-states", d: "Medium" }],
  },

  { n: 87,
    goal: "Merge groups and ask \"same group?\" in almost constant time.",
    bug: { name: "Rootless Roach", blurb: "Links two members instead of their leaders, and splits the very groups it meant to join." },
    lesson: [
      { h: "Groups that only grow", p: "Edges arrive one at a time, and between them you are asked: are these two connected? A new BFS for each question costs O(V + E) every time.\n\n**Union-find**, also called disjoint set union (DSU), is made for this. Each group has one leader, its **root**. Two operations:\n\n- `find(x)`: who leads the group of x?\n- `unite(a, b)`: merge the two groups (`union` is a reserved word in C++)\n\nTwo nodes are connected exactly when they have the same root.", key: "Same root = same group." },
      { h: "A forest in one vector", p: "`parent[x]` points one step towards the root, and a root points to itself. `iota` fills in 0, 1, 2, ... so that everybody starts as their own root. Two small tricks keep the paths short:\n\n- **Path compression**: while you climb, let nodes skip ahead\n- **Union by size**: hang the smaller tree under the larger one", code: `struct DSU {
    vector<int> parent, size;
    DSU(int n) : parent(n), size(n, 1) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int x) {
        while (parent[x] != x)
            x = parent[x] = parent[parent[x]];  // skip
        return x;
    }
    bool unite(int a, int b) {
        a = find(a), b = find(b);
        if (a == b) return false;       // already together
        if (size[a] < size[b]) swap(a, b);
        parent[b] = a;                  // small under large
        size[a] += size[b];
        return true;
    }
};
DSU d(4);
cout << d.unite(0, 1) << d.unite(1, 0) << d.unite(2, 3);`, out: "101" },
      { h: "Always join the roots", p: "The classic mistake is `parent[a] = b`. It moves a alone and leaves the rest of its group behind, or tears a out of a group it already had.\n\nFirst climb to both roots, then point one **root** at the other. That way whole groups move together, because everybody else still points up to their old root, and that root now has a new boss.", key: "Unite connects roots, never the members you were given." },
      { h: "How fast is it?", p: "Without tricks the tree can become a chain, and find takes O(n). With union by size alone it is O(log n). With both tricks the average cost per operation is O(α(n)), where α, the inverse Ackermann function, is at most 4 for any input that fits in this universe. Call it almost constant.\n\nThe structure needs only O(n) memory, and it does not even store the edges." },
      { h: "What you get for free", p: "- **Number of groups**: start with n, subtract 1 for each `unite` that returns true\n- **Cycle check** for undirected graphs: an edge whose ends already share a root closes a loop\n- **Group sizes**: stored at the root\n\nIt cannot split groups again. If edges only disappear, read the story backwards: then they appear. And if all edges are known before you ask, a simple DFS does the job as well." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does find(x) return?", o: ["The root of the group of x", "The size of the group of x", "All members of the group of x", "The node that joined after x"], why: "Two nodes are in one group exactly when their roots are the same." },
      { t: "num", d: 1, q: "You start with 10 single nodes and unite two different groups 6 times. How many groups are left?", a: 4, why: "Every successful unite turns two groups into one, so the number drops by 1 each time." },
      { t: "mcq", d: 1, q: "Before adding the undirected edge a-b you find that a and b have the same root. What does the edge do?", o: ["It closes a cycle", "It joins two groups", "It makes the group smaller", "It creates a new root"], why: "There is already a way from a to b. One more edge between them gives a loop." },
      { t: "mcq", d: 1, q: "What does path compression do?", o: ["It moves nodes closer to their root", "It deletes nodes that are not needed", "It sorts the nodes of a group", "It hangs small groups under large ones"], why: "While find climbs, it lets the nodes on the way point further up. The last option describes union by size." },
      { t: "out", d: 2, q: "Groups are joined without any tricks. What does this print?", code: `vector<int> p = {0, 1, 2, 3, 4};
int find(int x) { return p[x] == x ? x : find(p[x]); }
p[find(0)] = find(1);
p[find(2)] = find(3);
p[find(1)] = find(3);
for (int x : p) cout << x << " ";`, o: ["1 3 3 3 4", "3 3 3 3 4", "0 0 2 2 4", "1 1 3 3 4"], why: "The third step points root 1 at root 3. Node 0 still points to 1 and reaches 3 in two steps." },
      { t: "bug", d: 2, q: "Should merge the groups of a and b. Which line is wrong?", code: `int find(const vector<int>& p, int x) {
    return p[x] == x ? x : find(p, p[x]);
}
bool unite(vector<int>& p, int a, int b) {
    int ra = find(p, a), rb = find(p, b);
    if (ra == rb) return false;
    p[a] = rb;
    return true;
}`, line: 7, fix: `    p[ra] = rb;`, check: `vector<int> p = {0, 1, 2, 3};
assert(unite(p, 0, 1) && unite(p, 0, 2));
assert(find(p, 0) == find(p, 2) && find(p, 1) == find(p, 2));
assert(!unite(p, 1, 2));`, why: "Only the root may be redirected. `p[a] = rb` tears a out of its group and leaves the others behind." },
      { t: "order", d: 2, q: "Rebuild the recursive find that points every node on the way straight at the root.", lines: ["int find(vector<int>& p, int x) {", "    if (p[x] == x) return x;", "    p[x] = find(p, p[x]);", "    return p[x];", "}"], check: `vector<int> p = {0, 0, 1, 2, 4};
assert(find(p, 3) == 0);
assert((p == vector<int>{0, 0, 0, 0, 4}));`, why: "A root returns itself. Everybody else asks the parent, stores the answer and passes it on." },
      { t: "mcq", d: 2, q: "Without union by size and without path compression, how slow can one find get with n nodes?", o: ["O(n)", "O(1)", "O(log n)", "O(n²)"], why: "Unlucky unions build one long chain, and find climbs all of it." },
      { t: "mcq", d: 3, q: "Roads are closed one after another. After each closure you must report the number of groups. How does union-find help?", o: ["Handle the closures backwards, as openings", "Undo the last unite after each closure", "Remove the node from its parent vector", "Run find on both ends of the closed road"], why: "Union-find can only merge. Read from the end, each closure becomes a new road. A closed road need not match the last unite." },
      { t: "mcq", d: 3, q: "When is a plain DFS just as good as union-find for counting groups?", o: ["When all edges are known before you ask", "When you ask again after every new edge", "When edges keep arriving in a stream", "When the edges are too many to store"], why: "One DFS pass over a finished graph is O(V + E). Union-find pays off when questions and new edges alternate." },
    ],
    code: { title: "Tie the Rafts", level: "Medium",
      prompt: "`n` rafts, numbered 0 to n - 1, drift on the delta. One after another, ropes are tied: `ropes[i] = {a, b}` ties raft a to raft b.\n\nReturn a list that says, after **each** rope, how many separate groups of rafts there are.\n\nExample: with 4 rafts and the ropes `{0, 1}`, `{1, 0}`, `{2, 3}` the answer is `{3, 3, 2}`.\n\nUp to 200,000 rafts and 200,000 ropes. Counting the groups from scratch after each rope is too slow. A rope may tie a raft to itself.",
      sig: "vector<int> tieRafts(int n, vector<vector<int>>& ropes)",
      tests: [{ args: [4, [[0, 1], [1, 0], [2, 3]]], out: [3, 3, 2] }, { args: [3, [[0, 1], [1, 2], [2, 0]]], out: [2, 1, 1] }, { args: [5, []], out: [] }, { args: [1, [[0, 0]]], out: [1] }, { args: [6, [[0, 1], [2, 3], [4, 5], [1, 2], [3, 4], [0, 5]]], out: [5, 4, 3, 2, 1, 1] }, { args: [4, [[0, 1], [0, 2], [0, 3]]], out: [3, 2, 1] }, { args: [5, [[3, 4], [4, 4], [4, 3], [0, 3], [0, 4]]], out: [4, 4, 4, 3, 3] }],
      perf: { make: () => { const e = []; for (let i = 0; i < 200000; i++) e.push(i % 5 === 4 ? [i, (i * 7919) % 200000] : [i, (i + 1) % 200000]); return [200000, e]; }, note: "200,000 rafts and 200,000 ropes. A new search after each rope would be 40 billion steps.", hash: "ivc3egemzi",
        slow: `vector<int> tieRafts(int n, vector<vector<int>>& ropes) {
    vector<vector<int>> graph(n);
    vector<int> out;
    for (auto& e : ropes) {
        graph[e[0]].push_back(e[1]), graph[e[1]].push_back(e[0]);
        vector<bool> seen(n);
        int groups = 0;
        for (int s = 0; s < n; s++) {
            if (seen[s]) continue;
            groups++;
            seen[s] = true;
            vector<int> open = {s};
            while (!open.empty()) {
                int u = open.back();
                open.pop_back();
                for (int v : graph[u])
                    if (!seen[v]) seen[v] = true, open.push_back(v);
            }
        }
        out.push_back(groups);
    }
    return out;
}` },
      hints: ["When does a new rope change the number of groups, and by how much?", "Keep a leader for each group. If the two rafts have different leaders, the groups merge.", "Start with count = n. For each rope find both roots. If they differ, point one root at the other and subtract 1. Store count each time. Shorten the paths in find."],
      sol: `int find(vector<int>& parent, int x) {
    while (parent[x] != x)
        x = parent[x] = parent[parent[x]];   // shorten
    return x;
}

vector<int> tieRafts(int n, vector<vector<int>>& ropes) {
    vector<int> parent(n), size(n, 1), out;
    iota(parent.begin(), parent.end(), 0);
    int groups = n;
    for (const auto& rope : ropes) {
        int a = find(parent, rope[0]);
        int b = find(parent, rope[1]);
        if (a != b) {
            if (size[a] < size[b]) swap(a, b);
            parent[b] = a;             // small under large
            size[a] += size[b];
            groups--;
        }
        out.push_back(groups);
    }
    return out;
}`,
      cx: { t: "O((n + r) · α(n)) for r ropes", s: "O(n)" } },
    side: [{ t: "Redundant Connection", slug: "redundant-connection", d: "Medium" }, { t: "Number of Provinces", slug: "number-of-provinces", d: "Medium" }, { t: "Accounts Merge", slug: "accounts-merge", d: "Medium" }],
  },

  { n: 88,
    goal: "Find the cheapest path when edges have different costs.",
    bug: { name: "Negative-Edge Nymph", blurb: "Slips in a road that costs -5 and quietly breaks answers that were already final." },
    lesson: [
      { h: "Fewest steps is not cheapest", p: "One road for 10 or three roads for 2 each? BFS picks the single road. With **weights** we need the smallest **sum**.\n\n**Dijkstra's algorithm** keeps the idea of the ripple, but the ripple moves by cost. Always continue from the reached node with the smallest distance so far.\n\nWhy is that node final? Any other way to it would first go through a node that is at least as far away, and costs never go down. So no detour can be cheaper.", key: "The closest open node is final, as long as no edge is negative." },
      { h: "Dijkstra with a heap", p: "Now `graph[u]` holds pairs (neighbour, cost). A min-heap hands you the closest node. Checking whether a new way is cheaper, and storing it, is called **relaxing** an edge.\n\n`priority_queue` is a **max-heap**. `greater<>` turns it round. Pairs compare by their first part, so the distance goes first.", code: `using Graph = vector<vector<pair<int, int>>>;
using Item = pair<long long, int>;     // distance, node
vector<long long> dijkstra(const Graph& graph, int start) {
    vector<long long> dist(graph.size(), LLONG_MAX);
    priority_queue<Item, vector<Item>, greater<>> heap;
    dist[start] = 0;
    heap.push({0, start});
    while (!heap.empty()) {
        auto [d, u] = heap.top();
        heap.pop();
        if (d > dist[u]) continue;     // stale entry
        for (auto [v, w] : graph[u])
            if (d + w < dist[v]) {
                dist[v] = d + w;       // relax
                heap.push({dist[v], v});
            }
    }
    return dist;
}
Graph g = {{{1, 7}, {2, 2}}, {}, {{1, 3}}};
cout << dijkstra(g, 0)[1];`, out: "5" },
      { h: "Stale entries are fine", p: "When a cheaper way to v turns up, its old entry is still somewhere in the heap. `priority_queue` cannot change an entry, so we simply push a second one. The cheaper entry comes out first. When the old one follows, its distance is larger than `dist[v]`, and we skip it.\n\nThe heap can hold up to E entries, so the cost is O((V + E) log V). Since E is at most V², log E is at most 2 log V." },
      { h: "Infinity plus one", p: "\"Not reached yet\" needs a huge number. `INT_MAX` is tempting, but `INT_MAX + w` overflows. In practice it often wraps to a large **negative** number, and that wins every comparison.\n\nDijkstra above is safe: it only adds to `d`, the distance of a node it has reached. Elsewhere test for infinity first. And long paths with big costs can pass two billion, so keep the sums in `long long`.", key: "Never add to infinity: check first, or use long long." },
      { h: "Negative edges need another plan", p: "With a negative edge a node that looked final can become cheaper later, and Dijkstra may give wrong results. Adding a constant to all edges does not help: paths with more edges get a bigger extra charge.\n\n**Bellman-Ford** relaxes every edge, V - 1 times. A shortest path has at most V - 1 edges, so that is enough. It costs O(V · E). If one more round still improves something, there is a negative cycle.", code: `struct Edge { int from, to, cost; };
using Edges = vector<Edge>;
vector<int> bellman(int n, const Edges& edges, int start) {
    vector<int> dist(n, INT_MAX);
    dist[start] = 0;
    for (int round = 1; round < n; round++)
        for (auto [u, v, w] : edges) {
            if (dist[u] == INT_MAX) continue;
            dist[v] = min(dist[v], dist[u] + w);
        }
    return dist;
}
Edges e = {{1, 2, -4}, {0, 1, 5}, {0, 2, 3}};
for (int d : bellman(3, e, 0)) cout << d << " ";`, out: "0 5 1" },
      { h: "Which one do I need?", p: "- All edges equal: **BFS**, O(V + E)\n- Edges 0 or 1: BFS with a `deque`, 0-edges go to the **front**\n- No negative edges: **Dijkstra**\n- Negative edges: **Bellman-Ford**\n- No cycles at all: relax in topological order, O(V + E)\n- Distances between **all** pairs, a few hundred nodes: **Floyd-Warshall**. For each middle node k and every pair, ask if the way through k is shorter. Three loops, O(V³)\n\nDijkstra also works for other ways to combine costs, such as \"the largest step on the way\", as long as a path never gets better by growing longer.", key: "Look at the weights first. They choose the algorithm." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which node does Dijkstra's algorithm handle next?", o: ["The open node with the smallest distance", "The open node that was found first", "The nearest neighbour of the last node", "The open node with the most edges"], why: "Its distance is the smallest of all, so no other way can still improve it. First found first would be BFS." },
      { t: "mcq", d: 1, q: "What must be true for Dijkstra to be correct?", o: ["No edge has a negative cost", "The graph has no cycles", "All edges cost the same", "The graph is undirected"], why: "A negative edge could make a node cheaper after it was already final. Cycles and directions are no problem." },
      { t: "num", d: 1, q: "Undirected roads: A-B costs 4, A-C 1, C-B 2, B-D 5. What does the cheapest way from A to D cost?", a: 8, why: "A, C, B costs 1 + 2 = 3, less than the direct 4. Then 5 more to D." },
      { t: "mcq", d: 1, q: "Relaxing the edge u→v with cost w: what do you check?", o: ["dist[u] + w < dist[v]", "dist[v] + w < dist[u]", "dist[u] + dist[v] < w", "w < dist[v]"], why: "Is the way over u cheaper than the best known way to v? If so, store it." },
      { t: "out", d: 2, q: "What does this print?", code: `using P = pair<int, int>;
vector<vector<P>> g = {{{1, 7}, {2, 2}}, {}, {{1, 3}}};
vector<int> d = {0, 99, 99};
priority_queue<P, vector<P>, greater<>> h; h.push({0, 0});
while (!h.empty()) {
    auto [du, u] = h.top(); h.pop();
    for (auto [v, w] : g[u])
        if (du + w < d[v]) h.push({d[v] = du + w, v});
}
cout << d[1] << " " << d[2];`, o: ["5 2", "7 2", "3 2", "5 3"], why: "Node 1 first gets 7 from the direct edge. The way over node 2 costs 2 + 3 = 5 and replaces it." },
      { t: "bug", d: 2, q: "Should fill d with the cheapest cost from node 0 to every node. Which line is wrong?", code: `using P = pair<int, int>;
vector<vector<P>> g = {{{1, 4}, {2, 1}}, {}, {{1, 2}}};
vector<int> d(3, -1);
priority_queue<P, vector<P>, greater<>> h; h.push({0, 0});
while (!h.empty()) {
    auto [du, u] = h.top(); h.pop();
    if (d[u] != -1) continue;
    d[u] = du;
    for (auto [v, w] : g[u]) h.push({w, v});
}`, line: 9, fix: `    for (auto [v, w] : g[u]) h.push({du + w, v});`, check: `assert((d == vector<int>{0, 3, 1}));`, why: "The heap must compare whole paths, not single edges. Pushing w alone gives Prim's algorithm for spanning trees." },
      { t: "order", d: 2, q: "Rebuild Bellman-Ford from node 0. Each edge is {from, to, cost}, and 1e9 means not reached.", lines: ["vector<int> bellman(int n, vector<array<int, 3>> edges) {", "    vector<int> d(n, 1e9);", "    d[0] = 0;", "    for (int round = 1; round < n; round++)", "        for (auto [u, v, w] : edges)", "            if (d[u] < 1e9) d[v] = min(d[v], d[u] + w);", "    return d;", "}"], check: `assert((bellman(4, {{2, 3, -4}, {1, 2, 2}, {0, 1, 5}, {0, 3, 9}}) == vector<int>{0, 5, 7, 3}));
assert((bellman(2, {}) == vector<int>{0, 1000000000}));`, why: "Every round relaxes all edges. After n - 1 rounds even a path through all nodes is settled." },
      { t: "mcq", d: 2, q: "You pop the entry (9, v), but dist[v] is already 6. What do you do?", o: ["Skip it, the entry is out of date", "Set dist[v] to 9", "Push (6, v) into the heap again", "Stop, the graph has a bad cycle"], why: "A cheaper way to v was found after this entry was pushed. The entry with 6 has been handled already." },
      { t: "mcq", d: 3, q: "All edges cost 0 or 1. What finds the cheapest path in O(V + E), without a heap?", o: ["A deque, with 0-edges added at the front", "A stack, with 1-edges added last", "A queue that leaves out the 0-edges", "Plain BFS that counts every edge as 1"], why: "A node reached by a 0-edge is as close as the current one, so it goes next. The deque stays sorted by distance." },
      { t: "mcq", d: 3, q: "To get rid of negative edges, someone adds 10 to every edge and runs Dijkstra. Why can the result be wrong?", o: ["Paths with more edges get a larger extra cost", "Dijkstra needs edges that are below 10", "All paths get the same extra cost", "The start no longer has distance 0"], why: "Three edges cost 30 extra, one edge only 10. So a different path may win than before." },
    ],
    code: { title: "Toll Canals", level: "Medium",
      prompt: "The delta has `n` harbours, numbered 0 to n - 1, and canals between them. A canal `{a, b, toll}` can be used in both directions, and each trip through it costs `toll` crumbs.\n\nReturn the smallest number of crumbs that takes the duck from harbour `start` to harbour `goal`, or -1 if there is no way.\n\nTolls are from 0 to 1,000,000,000, so three canals can already be more than an `int` holds. Two harbours may be joined by several canals. Up to 100,000 harbours and 250,000 canals.",
      sig: "long long cheapestTrip(int n, vector<vector<int>>& canals, int start, int goal)",
      tests: [{ args: [4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 5]], 0, 3], out: 8 }, { args: [3, [[0, 1, 7]], 0, 2], out: -1 }, { args: [2, [[0, 1, 9], [1, 0, 3]], 1, 0], out: 3 }, { args: [1, [], 0, 0], out: 0 }, { args: [5, [[0, 1, 10], [0, 2, 1], [2, 3, 1], [3, 4, 1], [4, 1, 1]], 0, 1], out: 4 }, { args: [3, [[0, 1, 0], [1, 2, 0]], 2, 0], out: 0 }, { args: [6, [[0, 1, 2], [1, 2, 2], [0, 2, 5], [3, 4, 1]], 0, 2], out: 4 }, { args: [4, [[3, 2, 1000000], [2, 1, 1000000], [1, 0, 1000000], [3, 0, 3000001]], 3, 0], out: 3000000 }, { args: [2, [[0, 0, 5]], 0, 1], out: -1 }, { args: [4, [[0, 1, 1000000000], [1, 2, 1000000000], [2, 3, 1000000000]], 0, 3], out: 3000000000 }],
      perf: { make: () => { const n = 100000, e = []; for (let i = 0; i < n; i++) { e.push([i, (i + 1) % n, 1 + ((i * 17) % 50)]); e.push([i, (i * 3 + 1) % n, 10 + ((i * 29) % 400)]); if (i % 2) e.push([i, (i * 7 + 5) % n, 20 + ((i * 13) % 700)]); } return [n, e, 0, 73337]; }, note: "100,000 harbours, 250,000 canals. Searching all harbours for the closest one each time is too slow.", out: 789,
        slow: `long long cheapestTrip(int n, vector<vector<int>>& canals, int start, int goal) {
    vector<vector<pair<int, int>>> graph(n);
    for (auto& c : canals) graph[c[0]].push_back({c[1], c[2]}), graph[c[1]].push_back({c[0], c[2]});
    vector<long long> cost(n, LLONG_MAX);
    vector<bool> done(n);
    cost[start] = 0;
    for (int k = 0; k < n; k++) {
        int u = -1;
        for (int i = 0; i < n; i++)
            if (!done[i] && cost[i] < LLONG_MAX && (u < 0 || cost[i] < cost[u])) u = i;
        if (u < 0) break;
        done[u] = true;
        for (auto [v, toll] : graph[u]) cost[v] = min(cost[v], cost[u] + toll);
    }
    return cost[goal] == LLONG_MAX ? -1 : cost[goal];
}` },
      hints: ["The number of canals does not matter here, only the sum of tolls. Which harbour is certain to have its final cost next?", "Keep pairs (cost, harbour) in a `priority_queue` with `greater<>`, and always continue from the cheapest. The cost is a `long long`.", "Pop the cheapest entry. If it is the goal, return its cost. If it is out of date, skip it. Otherwise push each neighbour that got cheaper. An empty heap means -1."],
      sol: `long long cheapestTrip(int n, vector<vector<int>>& canals,
                       int start, int goal) {
    vector<vector<pair<int, int>>> graph(n);
    for (const auto& c : canals) {
        graph[c[0]].push_back({c[1], c[2]});
        graph[c[1]].push_back({c[0], c[2]});
    }
    using Item = pair<long long, int>;    // cost, harbour
    priority_queue<Item, vector<Item>, greater<>> heap;
    vector<long long> cost(n, LLONG_MAX);
    cost[start] = 0;
    heap.push({0, start});
    while (!heap.empty()) {
        auto [c, u] = heap.top();
        heap.pop();
        if (u == goal) return c;
        if (c > cost[u]) continue;           // out of date
        for (auto [v, toll] : graph[u])
            if (c + toll < cost[v]) {
                cost[v] = c + toll;
                heap.push({cost[v], v});
            }
    }
    return -1;
}`,
      cx: { t: "O((V + E) log V)", s: "O(V + E)" } },
    side: [{ t: "Network Delay Time", slug: "network-delay-time", d: "Medium" }, { t: "Path With Minimum Effort", slug: "path-with-minimum-effort", d: "Medium" }, { t: "Path with Maximum Probability", slug: "path-with-maximum-probability", d: "Medium" }],
  },

  { n: 89,
    goal: "Connect everything for the lowest total price.",
    bug: { name: "Overbuilt Termite", blurb: "Builds a bridge between islands that were already joined, and sends you the bill twice." },
    lesson: [
      { h: "Join them all, pay the least", p: "Ten islands need power. Each possible cable has a price. Which cables do you lay so that all islands are connected and the sum is as small as possible?\n\nThe answer never contains a loop: in a loop you could drop one cable and stay connected. So it is a tree that reaches all V nodes, with V - 1 edges: a **minimum spanning tree** (MST).\n\nWe assume that the graph is connected and undirected.", key: "A spanning tree has V - 1 edges and no loop." },
      { h: "Kruskal: cheapest edges first", p: "Sort all edges by price. Take each one, unless its two ends are already connected. That question is a job for union-find. Sorting dominates the cost: O(E log E).\n\nWith the price in front, plain `sort` does the right thing: arrays, pairs and tuples compare from left to right.", code: `int find(vector<int>& parent, int x) {
    while (parent[x] != x)
        x = parent[x] = parent[parent[x]];
    return x;
}
int kruskal(int n, vector<array<int, 3>> edges) {
    sort(edges.begin(), edges.end());   // {price, a, b}
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    int total = 0;
    for (auto [price, a, b] : edges) {
        int ra = find(parent, a), rb = find(parent, b);
        if (ra == rb) continue;       // closes a loop
        parent[ra] = rb;
        total += price;
    }
    return total;
}
cout << kruskal(3, {{5, 0, 1}, {2, 1, 2}, {1, 0, 2}});`, out: "3" },
      { h: "Prim: grow one tree", p: "Start anywhere. Again and again take the cheapest edge that leads **out** of the tree to a new node. With a heap this looks almost exactly like Dijkstra. The one difference: the heap compares the price of the **edge alone**, not the length of the whole path.", code: `using P = pair<int, int>;
int prim(const vector<vector<P>>& graph) {
    vector<bool> seen(graph.size());
    priority_queue<P, vector<P>, greater<>> heap;
    heap.push({0, 0});                 // price, node
    int total = 0;
    while (!heap.empty()) {
        auto [price, u] = heap.top();
        heap.pop();
        if (seen[u]) continue;
        seen[u] = true;
        total += price;
        for (auto [v, w] : graph[u])   // neighbour, price
            if (!seen[v]) heap.push({w, v});
    }
    return total;
}
cout << prim({{{1, 5}, {2, 1}},
              {{0, 5}, {2, 2}},
              {{0, 1}, {1, 2}}});`, out: "3" },
      { h: "Why greed works here", p: "Split the nodes into any two groups. Some edge has to cross the gap. Taking the **cheapest** crossing edge is always safe: if a best tree used another crossing edge instead, you could swap it for the cheapest one and pay no more. This is the **cut property**.\n\nKruskal and Prim both only ever take cheapest crossing edges. They differ in which gap they look at.", key: "The cheapest edge across any cut is safe to take." },
      { h: "What an MST is not", p: "It makes the **total** small, not the single trips. In a triangle with prices 2, 2 and 3 the MST drops the 3, and one trip now costs 4 instead of 3. For trips use Dijkstra.\n\nA useful trick: if every island may also build its **own** power plant, add one invisible node, the \"plant\", with an edge to each island at the price of building there. Then the normal MST decides who builds and who gets a cable." },
    ],
    questions: [
      { t: "num", d: 1, q: "A connected graph has 15 nodes and 40 edges. How many edges does its minimum spanning tree have?", a: 14, why: "A tree on V nodes always has V - 1 edges, no matter how many there were to choose from." },
      { t: "mcq", d: 1, q: "In which order does Kruskal's algorithm look at the edges?", o: ["From cheapest to dearest", "From dearest to cheapest", "Outward from a start node", "In the order of the input"], why: "Cheap edges first, and each one is kept if it joins two groups. Outward from a start is Prim." },
      { t: "mcq", d: 1, q: "When does Kruskal's algorithm skip an edge?", o: ["When its ends are already connected", "When it is dearer than the last one", "When it touches a node used before", "When it does not touch the start node"], why: "Such an edge would only close a loop. Touching used nodes is normal, that is how groups grow." },
      { t: "mcq", d: 1, q: "How does Prim's algorithm build its tree?", o: ["One tree grows by its cheapest outgoing edge", "Many small trees merge, cheapest edge first", "The dearest edge of each loop is removed", "Shortest paths from the start are combined"], why: "Prim keeps one connected tree all the time. Merging many small trees is Kruskal." },
      { t: "out", d: 2, q: "Each edge is {price, a, b}. What does this print?", code: `vector<int> p = {0, 1, 2, 3};
int find(int x) { return p[x] == x ? x : find(p[x]); }
vector<array<int, 3>> e = {{5, 0, 1}, {1, 1, 2},
                           {2, 0, 2}, {4, 2, 3}};
sort(e.begin(), e.end());
for (auto [w, a, b] : e)
    if (find(a) != find(b))
        p[find(a)] = find(b), cout << w << " ";`, o: ["1 2 4", "1 2 4 5", "5 1 4", "1 2 5"], why: "1, 2 and 4 each join new groups. The edge with price 5 comes last, and 0 and 1 are connected by then." },
      { t: "bug", d: 2, q: "Prim's algorithm on pairs {price, node}: total should be the price of the tree. Which line is wrong?", code: `using P = pair<int, int>;
vector<P> g[] = {{{2, 1}, {3, 2}}, {{2, 2}}, {{2, 1}}};
vector<bool> seen(3); int total = 0;
priority_queue<P> h; h.push({0, 0});
while (!h.empty()) {
    auto [w, u] = h.top(); h.pop();
    if (seen[u]) continue;
    seen[u] = true, total += w;
    for (P edge : g[u]) h.push(edge);
}`, line: 4, fix: `priority_queue<P, vector<P>, greater<>> h; h.push({0, 0});`, check: `assert(total == 4);`, why: "`priority_queue` hands out the **largest** item, so this builds the dearest tree it can. `greater<>` makes it a min-heap." },
      { t: "order", d: 2, q: "unite(a, b) joins two groups and returns false if they were one already. Edges are {price, a, b}. Rebuild Kruskal.", lines: ["using Unite = function<bool(int, int)>;", "int kruskal(vector<array<int, 3>> edges, Unite unite) {", "    sort(edges.begin(), edges.end()); int total = 0;", "    for (auto [price, a, b] : edges)", "        if (unite(a, b)) total += price;", "    return total;", "}"], check: `vector<int> p = {0, 1, 2, 3};
auto root = [&](int x) { while (p[x] != x) x = p[x]; return x; };
auto unite = [&](int a, int b) { a = root(a), b = root(b); p[a] = b; return a != b; };
assert(kruskal({{9, 0, 1}, {1, 1, 2}, {2, 2, 0}, {4, 3, 0}}, unite) == 7);`, why: "Only edges that really join two groups are paid for. Sorting makes sure the cheap ones are asked first." },
      { t: "num", d: 2, q: "Four islands lie on a line at positions 1, 4, 6 and 13. A bridge costs the distance. What is the cheapest way to connect all?", a: 12, why: "Join neighbours only: 3 + 2 + 7 = 12. On a line that is simply the distance from first to last." },
      { t: "mcq", d: 3, q: "Every edge of a graph gets 10 crumbs dearer. What happens to its minimum spanning tree?", o: ["The same edges still form one", "Paths with few edges now win", "It loses its dearest edge", "It turns into the shortest path tree"], why: "Every spanning tree has V - 1 edges, so all get dearer by the same amount. For shortest paths this would not hold." },
      { t: "mcq", d: 3, q: "Does a minimum spanning tree contain a shortest path between every two nodes?", o: ["No, a triangle with 2, 2 and 3 shows it", "Yes, since all its edges are cheapest", "Yes, if all edges have different prices", "No, since it leaves some nodes out"], why: "The tree keeps the two edges of price 2. The ends of the 3-edge are now 4 apart. All nodes are in the tree, though." },
    ],
    code: { title: "Light Every Island", level: "Hard",
      prompt: "`n` islands, numbered 0 to n - 1, are dark. An island gets light in one of two ways:\n\n- it builds its own lamp for `lamp[i]` crumbs\n- it is joined by cables, directly or through other islands, to an island with a lamp\n\nA possible cable `{a, b, price}` joins islands a and b for `price` crumbs. Return the smallest total number of crumbs that lights every island.\n\nAll prices are from 0 to 10,000. There may be no cables at all. Up to 80,000 islands and 200,000 cables.",
      sig: "int lightIslands(vector<int>& lamp, vector<vector<int>>& cables)",
      tests: [{ args: [[5, 9, 9], [[0, 1, 2], [1, 2, 3]]], out: 10 }, { args: [[4, 1, 7], []], out: 12 }, { args: [[10, 10, 1, 1], [[0, 1, 3], [1, 2, 4], [2, 3, 5]]], out: 9 }, { args: [[], []], out: 0 }, { args: [[6], []], out: 6 }, { args: [[3, 3], [[0, 1, 8]]], out: 6 }, { args: [[3, 8], [[0, 1, 9], [1, 0, 2]]], out: 5 }, { args: [[20, 20, 20, 20], [[0, 1, 1], [1, 2, 1], [2, 0, 1], [2, 3, 30]]], out: 42 }, { args: [[0, 5, 0], [[0, 1, 0], [1, 2, 0]]], out: 0 }],
      perf: { make: () => { const n = 80000, lamp = [], c = []; for (let i = 0; i < n; i++) { lamp.push(50 + ((i * 7919) % 5000)); c.push([i, (i + 1) % n, 1 + ((i * 31) % 900)]); c.push([i, (i * 5 + 2) % n, 1 + ((i * 17) % 1500)]); if (i % 2) c.push([i, (i * 11 + 7) % n, 1 + ((i * 13) % 2000)]); } return [lamp, c]; }, note: "80,000 islands and 200,000 cables. Sorting the edges once is fine, rescanning them for every island is not.", out: 22464811,
        slow: `int lightIslands(vector<int>& lamp, vector<vector<int>>& cables) {
    int n = lamp.size(), total = 0;
    vector<array<int, 3>> e;
    for (auto& c : cables) e.push_back({c[2], c[0], c[1]});
    for (int i = 0; i < n; i++) e.push_back({lamp[i], i, n});
    vector<bool> lit(n + 1);
    lit[n] = true;
    for (int k = 0; k < n; k++) {
        array<int, 3> best = {INT_MAX, 0, 0};
        for (auto& x : e)
            if (x[0] < best[0] && lit[x[1]] != lit[x[2]]) best = x;
        lit[best[1]] = true, lit[best[2]] = true;
        total += best[0];
    }
    return total;
}` },
      hints: ["Without lamps this would be a minimum spanning tree. Can you turn a lamp into something that looks like a cable?", "Add one extra node, the sun. Building a lamp on island i is a cable from the sun to i for lamp[i] crumbs.", "Put all cables and all sun edges in one list as {price, a, b}, sort it and run Kruskal with union-find on n + 1 nodes. The total is the answer."],
      sol: `int find(vector<int>& parent, int x) {
    while (parent[x] != x)
        x = parent[x] = parent[parent[x]];
    return x;
}

int lightIslands(vector<int>& lamp,
                 vector<vector<int>>& cables) {
    int n = lamp.size(), sun = n;       // one extra node
    vector<array<int, 3>> edges;        // {price, a, b}
    for (const auto& c : cables)
        edges.push_back({c[2], c[0], c[1]});
    for (int i = 0; i < n; i++)
        edges.push_back({lamp[i], i, sun});
    sort(edges.begin(), edges.end());

    vector<int> parent(n + 1);
    iota(parent.begin(), parent.end(), 0);
    int total = 0;
    for (auto [price, a, b] : edges) {
        int ra = find(parent, a), rb = find(parent, b);
        if (ra == rb) continue;
        parent[ra] = rb;
        total += price;
    }
    return total;
}`,
      cx: { t: "O((V + E) log(V + E))", s: "O(V + E)" } },
    side: [{ t: "Min Cost to Connect All Points", slug: "min-cost-to-connect-all-points", d: "Medium" }, { t: "Number of Operations to Make Network Connected", slug: "number-of-operations-to-make-network-connected", d: "Medium" }, { t: "Remove Max Number of Edges to Keep Graph Fully Traversable", slug: "remove-max-number-of-edges-to-keep-graph-fully-traversable", d: "Hard" }],
  },

  { n: 90,
    goal: "Name the graph, choose the walk, cut through the web.",
    bug: { name: "The Weaver", blurb: "Every thread is an edge, every knot a node. She knows which one you will step on next." },
    lesson: [
      { h: "Field notes: the shortest way", p: "Look at the weights first.\n\n- All steps equal: **BFS** with a `queue`\n- Steps cost 0 or 1: BFS with a `deque`\n- Different costs, none negative: **Dijkstra**, `priority_queue` with `greater<>`\n- Negative costs: **Bellman-Ford**; for a limit on edges, let each round read a copy of the last one\n- Every pair of nodes in a small graph: **Floyd-Warshall**\n- Distance to the nearest of many: start with **all** of them in the queue\n\nIf the task adds a budget (keys, stops, breaks), the budget becomes part of the node: search over (place, budget left).", key: "Extra rules do not need a new algorithm, they need a bigger node." },
      { h: "Field notes: who belongs together", p: "- Count or measure pieces of a finished graph or grid: **DFS** or BFS with marks\n- Pieces while edges keep arriving: **union-find**\n- Connect everything for the least money: **MST**, Kruskal or Prim\n- Two teams, no edge inside a team: **two-colouring**, fails on an odd loop\n\nFor grids, cells are nodes and nobody has to build an adjacency list. If many cells ask about the border, start at the border." },
      { h: "Field notes: before and after", p: "Words like *requires*, *depends on*, *must come before* mean a directed graph and a **topological order**. Kahn's algorithm gives the order and finds loops: the output is too short.\n\nFor a directed cycle check with DFS use three states: new, open, finished. An edge to an open node is a loop.\n\nBefore you run any graph code, check four things: did you add both directions, did you mark nodes in time, did you start in every piece, and does the graph travel by reference?", key: "Both directions, marked in time, every piece visited, no copies." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You want the connection with the fewest flights between two airports. Which algorithm?", o: ["BFS", "DFS", "Kruskal", "Topological sort"], why: "Every flight counts as one step, and BFS reaches each airport with the fewest steps." },
      { t: "mcq", d: 1, q: "A tool must install packages so that everything a package needs is there first. What is this?", o: ["A topological order", "A minimum spanning tree", "A two-colouring", "A shortest path"], why: "\"Needs\" is a directed edge, and every edge has to point forward in the list." },
      { t: "num", d: 1, q: "An undirected graph has 14 edges. How many entries do all lists of its adjacency list hold together?", a: 28, why: "Each edge is stored at both of its ends." },
      { t: "mcq", d: 1, q: "All offices must be joined by cable for the lowest total price. What do you compute?", o: ["A minimum spanning tree", "Shortest paths from the head office", "A topological order", "The connected components"], why: "The sum of all chosen cables counts, not the way from one office to another." },
      { t: "mcq", d: 1, q: "Friendships arrive one by one, and in between you are asked \"are these two linked?\". What fits best?", o: ["Union-find", "A new DFS per question", "A heap of friendships", "An adjacency matrix"], why: "Merging and asking cost almost nothing with union-find. A matrix only knows direct friends." },
      { t: "bug", d: 2, q: "News spreads from all nodes in q at once, one step a day. Returns the day of the last node. Which line is wrong?", code: `int lastDay(const vector<vector<int>>& g, vector<int> q) {
    vector<int> day(g.size(), -1);
    for (int s : q) day[s] = 0;
    for (int i = 0; i < (int)q.size(); i++)
        for (int v : g[q[i]])
            if (day[v] == -1)
                day[v] = i + 1, q.push_back(v);
    return day[q.back()];
}`, line: 7, fix: `                day[v] = day[q[i]] + 1, q.push_back(v);`, check: `vector<vector<int>> g = {{1, 2}, {0}, {0, 3}, {2}};
assert(lastDay(g, {0}) == 2);
assert(lastDay(g, {0, 3}) == 1);`, why: "The day depends on who passed the news on, not on how many have passed it on already. Many nodes can hear it on the same day." },
      { t: "bug", d: 2, q: "count should end as the number of groups. Which line is wrong?", code: `vector<int> p = {0, 1, 2, 3};
int find(int x) { return p[x] == x ? x : find(p[x]); }
int count = 4;
for (auto [a, b] : {pair{0, 1}, pair{1, 0}, pair{2, 1}}) {
    int ra = find(a), rb = find(b);
    p[ra] = rb;
    count--;
}`, line: 7, fix: `    if (ra != rb) count--;`, check: `assert(count == 2);`, why: "The count may only drop when two different groups merge. The rope {1, 0} lies within a group and changes nothing." },
      { t: "out", d: 2, q: "Nodes 0 to 3 are written as a to d. What does this print?", code: `vector<vector<int>> g = {{1, 2}, {3}, {3}, {}};
vector<bool> seen(4);
string out;
void go(int u) {
    seen[u] = true;
    for (int v : g[u]) if (!seen[v]) go(v);
    out += char('a' + u);
}
go(0);
cout << string(out.rbegin(), out.rend());`, o: ["acbd", "abcd", "abdc", "dbca"], why: "Finished first is d, then b, c and a. Reversed that is a topological order: acbd." },
      { t: "order", d: 2, q: "need holds the in-degrees. Rebuild the count of all tasks that can ever be done.", lines: ["int doable(vector<vector<int>> g, vector<int> need) {", "    vector<int> q;", "    for (int u = 0; u < (int)g.size(); u++)", "        if (need[u] == 0) q.push_back(u);", "    for (int i = 0; i < (int)q.size(); i++)", "        for (int v : g[q[i]])", "            if (--need[v] == 0) q.push_back(v);", "    return q.size(); }"], check: `assert(doable({{1}, {}, {3}, {2}}, {0, 1, 1, 1}) == 2);
assert(doable({{2}, {2}, {}}, {0, 0, 2}) == 3);`, why: "First collect what is free now, then follow it. `--need[v]` crosses out a requirement and asks whether it was the last. Tasks on a loop never get into q." },
      { t: "multi", d: 2, q: "Which tasks does a plain DFS solve in O(V + E)? Pick all.", o: ["Counting the connected pieces", "Finding a loop in a directed graph", "The fewest steps between two nodes", "The cheapest way with different tolls"], n: 2, why: "Structure is the strength of DFS. For steps you need BFS, for tolls Dijkstra." },
      { t: "num", d: 2, q: "Each job takes a day, and free jobs run side by side. A before B and C, B and C before D, D before E. How many days?", a: 4, why: "The longest chain is A, B, D, E. C runs beside B." },
      { t: "out", d: 3, q: "Two rounds of Bellman-Ford. What does this print?", code: `const int INF = 1e9;
vector<int> d = {0, INF, INF, INF};
vector<array<int, 3>> e = {{2, 3, 1}, {1, 2, 2},
                           {0, 1, 4}};
for (int round = 0; round < 2; round++)
    for (auto [u, v, w] : e)
        if (d[u] < INF) d[v] = min(d[v], d[u] + w);
for (int x : d) cout << (x < INF ? x : -1) << " ";`, o: ["0 4 6 -1", "0 4 6 7", "0 4 -1 -1", "0 1 3 7"], why: "The edges come in the worst order, so each round settles only one more node. Node 3 needs the third round: that is why V - 1 rounds are required." },
      { t: "mcq", d: 3, q: "You want the cheapest flight with at most k stops. Why is it wrong to keep only the cheapest price per city?", o: ["A dearer way with fewer stops may be needed", "Prices may turn negative along the way", "The cheapest way always has more stops", "Cities can only be visited once"], why: "The cheap way may have used up the stops. Search over pairs (city, stops used), or do k + 1 Bellman-Ford rounds, where each round reads a copy of the distances from the round before." },
      { t: "mcq", d: 3, q: "Word ladder: 5,000 words of 5 letters, joined if one letter differs. How do you find neighbours without comparing all pairs?", o: ["Group words by patterns such as h*use", "Sort the words and look next door", "Group words by their first letter", "Store the words in a min-heap"], why: "Each word has 5 patterns, and words that share one are neighbours. Sorted neighbours miss a change in the first letter." },
      { t: "mcq", d: 3, q: "A big ship needs the route whose shallowest canal is as deep as possible. How do you change Dijkstra?", o: ["Max-heap, and combine depths with min", "Min-heap, and combine depths with max", "Min-heap on the negative sum of depths", "Max-heap on the sum of the depths"], why: "A route is as good as its shallowest canal, so extend with min and always continue from the deepest route. Here the plain `priority_queue` is the right one." },
      { t: "num", d: 3, q: "9 computers, cables 0-1, 1-2, 0-2, 3-4, 5-6, 6-7, 5-7, 7-8. You may unplug a cable and use it elsewhere. How few moves connect all?", a: 2, why: "There are three groups: {0,1,2}, {3,4} and {5,6,7,8}. Joining them takes 2 cables, and two are spare, one in each triangle." },
    ],
    code: { title: "Cut Through the Web", level: "Hard",
      prompt: "The Weaver has spun webs across the delta. The map `grid` is a list of strings of equal length: `.` is open water, `#` is a web.\n\nThe duck starts in the top left cell and wants to reach the bottom right cell. In one stroke it moves up, down, left or right. It carries a pair of scissors that lasts for `cuts` webs: entering a `#` cell uses one cut. With no cuts left, webs are walls.\n\nReturn the fewest strokes to the goal, or -1 if it cannot be done. Start and goal are always open water. Up to 200 x 200 cells and up to 10 cuts.",
      sig: "int throughTheWeb(vector<string>& grid, int cuts)",
      tests: [{ args: [["....", "###.", "....", ".###", "...."], 1], out: 7 }, { args: [[".#.", "###", ".#."], 1], out: -1 }, { args: [["..", ".."], 0], out: 2 }, { args: [["."], 0], out: 0 }, { args: [[".#.", "###", ".#."], 2], out: 4 }, { args: [["....", "###.", "....", ".###", "...."], 0], out: 13 }, { args: [[".#."], 0], out: -1 }, { args: [[".#."], 1], out: 2 }, { args: [["....", "###.", "....", ".###", "....", "###.", "...."], 2], out: 9 }, { args: [["....", "###.", "....", ".###", "....", "####", "...."], 1], out: 15 }],
      perf: { make: () => { const g = []; for (let r = 0; r < 200; r++) { let s = ""; for (let c = 0; c < 200; c++) s += r % 2 === 1 && c !== (r % 4 === 1 ? 199 : 0) ? "#" : "."; g.push(s); } g[199] = ".".repeat(200); return [g, 10]; }, note: "200 x 200 cells and 10 cuts. Trying all routes is hopeless, but there are only 440,000 different situations.", out: 15920,
        slow: `int best;
void walk(vector<string>& g, vector<string>& on, int r, int c, int left, int steps) {
    int rows = g.size(), cols = g[0].size();
    if (r < 0 || c < 0 || r >= rows || c >= cols || on[r][c] == 'x') return;
    if (g[r][c] == '#' && --left < 0) return;
    if (r == rows - 1 && c == cols - 1) { best = min(best, steps); return; }
    on[r][c] = 'x';
    walk(g, on, r + 1, c, left, steps + 1), walk(g, on, r, c + 1, left, steps + 1);
    walk(g, on, r - 1, c, left, steps + 1), walk(g, on, r, c - 1, left, steps + 1);
    on[r][c] = '.';
}
int throughTheWeb(vector<string>& grid, int cuts) {
    vector<string> on(grid.size(), string(grid[0].size(), '.'));
    best = INT_MAX;
    walk(grid, on, 0, 0, cuts, 0);
    return best == INT_MAX ? -1 : best;
}` },
      hints: ["Reaching a cell with 2 cuts left is a different situation from reaching it with none left. What is a node in this graph?", "Run BFS over states (row, column, cuts left). Every stroke costs 1, so the first arrival is the shortest.", "Take a state from the queue. For each neighbour, a web costs one cut; skip it if none is left. Mark (row, column, cuts left) when you push it. Return the steps at the first arrival at the goal."],
      sol: `const vector<pair<int, int>> STEPS = {
    {1, 0}, {-1, 0}, {0, 1}, {0, -1}};

int throughTheWeb(vector<string>& grid, int cuts) {
    int rows = grid.size(), cols = grid[0].size();
    // a node is a place plus the cuts that are left
    vector<vector<vector<bool>>> seen(rows,
        vector<vector<bool>>(cols, vector<bool>(cuts + 1)));
    queue<array<int, 4>> q;            // r, c, left, steps
    q.push({0, 0, cuts, 0});
    seen[0][0][cuts] = true;
    while (!q.empty()) {
        auto [r, c, left, steps] = q.front();
        q.pop();
        if (r == rows - 1 && c == cols - 1) return steps;
        for (auto [dr, dc] : STEPS) {
            int a = r + dr, b = c + dc;
            if (a < 0 || a >= rows || b < 0 || b >= cols)
                continue;
            int rest = left - (grid[a][b] == '#');
            if (rest < 0 || seen[a][b][rest]) continue;
            seen[a][b][rest] = true;
            q.push({a, b, rest, steps + 1});
        }
    }
    return -1;
}`,
      cx: { t: "O(rows · cols · cuts)", s: "O(rows · cols · cuts)" } },
    side: [{ t: "Word Ladder", slug: "word-ladder", d: "Hard" }, { t: "Cheapest Flights Within K Stops", slug: "cheapest-flights-within-k-stops", d: "Medium" }, { t: "Pacific Atlantic Water Flow", slug: "pacific-atlantic-water-flow", d: "Medium" }],
  },
]);
