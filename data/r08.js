// Region 8: Heaproot Mangroves. Trees, heaps and tries (levels 71-80).
Q.levels(8, [
  { n: 71,
    goal: "Name every part of a tree, then measure one with a few lines of recursion.",
    bug: { name: "Null Leafhopper", blurb: "Hops off the end of a leaf and asks `nullptr` for its children. With luck, you get a crash." },
    lesson: [
      { h: "A list that branches", p: "In a linked list each node points to one next node. In a **binary tree** each node points to up to two: a left child and a right child.\n\n- The **root** is the top node, the only one without a parent\n- A **leaf** has no children\n- A **subtree** is any node together with everything below it\n\nEvery node except the root hangs from exactly one parent, so a tree with n nodes always has n - 1 edges." },
      { h: "Depth goes down, height comes up", p: "**Depth** is how far a node is from the root: the root has depth 0, its children 1.\n\n**Height** is how far a node is from its deepest leaf: a leaf has height 0. The height of a tree is the height of its root.\n\nHere both are counted in edges. Some problems count nodes instead, which gives one more. Always check which one is meant.", key: "Depth is measured from the root, height from the deepest leaf." },
      { h: "A node in code", p: "A node is a small struct with a value and two pointers. A missing child is `nullptr`. An empty tree is `nullptr` too, so your function must survive being handed nothing at all: `node->left` on a null pointer usually ends the program.\n\nIn this region the struct is already there. It is called `TreeNode`, and you build one with `new TreeNode(value, left, right)`. Children you leave out are `nullptr`.", code: `struct Node {               // TreeNode looks like this
    int val;
    Node* left = nullptr;
    Node* right = nullptr;
};
//      8
//    3   10
Node* root = new Node{8, new Node{3}, new Node{10}};
Node* leaf = root->left;
cout << root->right->val << " ";
if (leaf->left == nullptr) cout << "no left child";`, out: "10 no left child" },
      { h: "Every subtree is a tree", p: "This is why recursion fits trees so well. To measure a tree, ask both children for their answer and combine them.\n\nThe base case is the empty tree, not the leaf. If you treat `nullptr` as a real, tiny tree, leaves need no special care.", code: `int countNodes(TreeNode* t) {
    if (!t) return 0;             // the empty tree
    return 1 + countNodes(t->left) + countNodes(t->right);
}
int height(TreeNode* t) {         // in edges
    if (!t) return -1;            // so that a leaf gets 0
    return 1 + max(height(t->left), height(t->right));
}
TreeNode* a = new TreeNode(3, new TreeNode(1));
TreeNode* root = new TreeNode(8, a, new TreeNode(10));
cout << countNodes(root) << " " << height(root);`, out: "4 2", key: "Answer for the empty tree first, then combine the two children." },
      { h: "Shape matters", p: "A **perfect** tree has every row full. Rows hold 1, 2, 4, 8 nodes, so k rows hold 2^k - 1 nodes, and about half of all nodes are leaves.\n\nA **complete** tree is full except perhaps the last row, which fills from the left. A **skewed** tree is a chain with one child each.\n\nWith n nodes the height can be as small as log2(n) or as large as n - 1. Most tree costs depend on that height." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What do we call a node that has no children?", o: ["A leaf", "A root", "A sibling", "A subtree"], why: "A leaf ends a branch. The root is the node without a parent, at the other end." },
      { t: "num", d: 1, q: "A tree has 25 nodes. How many edges does it have?", a: 24, why: "Every node except the root has exactly one edge up to its parent, so n - 1 edges." },
      { t: "mcq", d: 1, q: "Counted in edges, what is the depth of the root?", o: ["0", "1", "The height of the tree", "The number of its children"], why: "Depth is the distance from the root, and the root is zero steps away from itself." },
      { t: "mcq", d: 1, q: "Which nodes of this tree are leaves?", code: `      5
     / \\
    3   9
   /   / \\
  1   7   12`, o: ["1, 7 and 12", "3 and 9", "1, 3 and 7", "7 and 12 only"], why: "Leaves have no children at all. Node 3 still has one child, so it is not a leaf." },
      { t: "out", d: 2, q: "A new node is `TreeNode(value, left, right)`. What does this print?", code: `int f(TreeNode* t) {
    if (!t) return 0;
    return 1 + max(f(t->left), f(t->right));
}
auto* a = new TreeNode(4, nullptr, new TreeNode(9));
auto* b = new TreeNode(2, a);
cout << f(new TreeNode(1, b, new TreeNode(3)));`, o: ["4", "3", "5", "2"], why: "f counts the nodes on the longest way down: 1, 2, 4, 9. Counted in edges the same height would be 3." },
      { t: "bug", d: 2, q: "Should count the leaves. Which line is wrong?", code: `int leaves(TreeNode* t) {
    if (!t) return 0;
    if (!t->left || !t->right) return 1;
    return leaves(t->left) + leaves(t->right);
}`, line: 3, fix: `    if (!t->left && !t->right) return 1;`, check: `TreeNode a, b, c(0, &a, &b), d(0, &c);
assert(leaves(nullptr) == 0);
assert(leaves(&a) == 1);
assert(leaves(&c) == 2);
assert(leaves(&d) == 2);`, why: "A leaf is missing both children. With `||`, a node with one child counts as a leaf and everything below it is ignored." },
      { t: "order", d: 2, q: "Rebuild a function that adds up the depths of all nodes. It is called with d = 0.", lines: ["int depthSum(TreeNode* t, int d) {", "    if (!t) return 0;", "    int total = d + depthSum(t->left, d + 1);", "    total += depthSum(t->right, d + 1);", "    return total;", "}"], check: `TreeNode a, b, c(0, &a), d(0, &b, &c), e, r(0, &e, &d);
assert(depthSum(nullptr, 0) == 0);
assert(depthSum(&r, 0) == 1 + 1 + 2 + 2 + 3);`, why: "The base case guards the empty tree, then the total is started before it is added to. The depth travels down as an argument." },
      { t: "multi", d: 2, q: "Which facts are true for every non-empty binary tree? Pick all.", o: ["Every node except the root has one parent", "One simple path joins any two nodes", "Every node has either 0 or 2 children", "The left child holds a smaller value"], n: 2, why: "One parent each and one path between any two nodes come from being a tree. The other two are extra rules for special trees." },
      { t: "mcq", d: 3, q: "A binary tree has 1,000 nodes. What is its smallest possible height, in edges?", o: ["9", "10", "31", "499"], why: "Nine full rows hold only 511 nodes, ten rows hold up to 1,023. Ten rows are nine edges apart." },
      { t: "num", d: 3, q: "In a binary tree exactly 8 nodes have two children. How many leaves does it have?", a: 9, why: "Leaves always number one more than the two-child nodes: each such node splits one branch into two. One-child nodes change nothing." },
    ],
    code: { title: "Measure the Mangrove", level: "Easy",
      prompt: "The duck wants to know how big a mangrove is before it nests in one. Given the `root` of a binary tree, return three numbers `{nodes, leaves, height}`:\n\n- `nodes`: how many nodes the tree has\n- `leaves`: how many of them have no children\n- `height`: edges on the longest way from the root down to a leaf\n\nAn empty tree (`root` is `nullptr`) gives `{0, 0, -1}`. Up to 10,000 nodes.",
      sig: "vector<int> measure(TreeNode* root)",
      tests: [{ args: [[8, 3, 10, 1, 6]], out: [5, 3, 2] }, { args: [[7]], out: [1, 1, 0] }, { args: [[]], out: [0, 0, -1] }, { args: [[1, 2, null, 3, null, 4]], out: [4, 1, 3] }, { args: [[5, null, 6, null, 7]], out: [3, 1, 2] }, { args: [[1, 2, 3, 4, 5, 6, 7]], out: [7, 4, 2] }, { args: [[1, 1, 1, null, 1, 1]], out: [5, 2, 2] }, { args: [[0, -1, -2, -3, null, null, -4, -5]], out: [6, 2, 3] }],
      hints: ["What are the three numbers for an empty tree? Start there.", "If you had the three numbers for the left and right subtree, how would you get them for the whole tree?", "nodes = left + right + 1, height = 1 + the larger height, leaves = left + right, except that a single node is itself one leaf."],
      sol: `vector<int> measure(TreeNode* root) {
    if (!root) return {0, 0, -1};
    vector<int> l = measure(root->left);
    vector<int> r = measure(root->right);
    int nodes = l[0] + r[0] + 1;
    int leaves = nodes == 1 ? 1 : l[1] + r[1];
    return {nodes, leaves, 1 + max(l[2], r[2])};
}`,
      cx: { t: "O(n)", s: "O(h), the height of the tree" } },
    side: [{ t: "Same Tree", slug: "same-tree", d: "Easy" }, { t: "Invert Binary Tree", slug: "invert-binary-tree", d: "Easy" }, { t: "Leaf-Similar Trees", slug: "leaf-similar-trees", d: "Easy" }],
  },

  { n: 72,
    goal: "Walk a tree in three orders and know which job each order is for.",
    bug: { name: "Out-of-Order Earwig", blurb: "Greets the parent at the wrong moment, then swears the output is sorted." },
    lesson: [
      { h: "Three moments to say hello", p: "A depth-first walk does three things at each node: go left, go right, and **visit** the node itself. Left always comes before right. The only choice is when to visit.\n\n- **Preorder**: node, left, right\n- **Inorder**: left, node, right\n- **Postorder**: left, right, node\n\nThe name tells you where the node goes: before, between or after its subtrees.", key: "Pre, in and post say when the node is visited, compared with its two subtrees." },
      { h: "One walk, one line moves", p: "The recursion is the same for all three. Only the position of the visit line changes. Every node is entered once, so a full walk costs O(n) time. The call stack holds one frame per level: O(h) space for height h.\n\nMind the `&` in `vector<int>& out`. Without it every call fills its own copy, and you get nothing back.", code: `void inorder(TreeNode* t, vector<int>& out) {
    if (!t) return;
    // preorder:  out.push_back(t->val) goes here
    inorder(t->left, out);
    out.push_back(t->val);        // inorder
    inorder(t->right, out);
    // postorder: out.push_back(t->val) goes here
}
auto* a = new TreeNode(2, new TreeNode(1));
auto* root = new TreeNode(5, a, new TreeNode(9));
vector<int> out;
inorder(root, out);
for (int x : out) cout << x << " ";`, out: "1 2 5 9" },
      { h: "What each order is good for", p: "Pick the order by asking what a node needs before it can do its work.\n\n- **Preorder** when the parent comes first: copying a tree, printing folders, passing something down\n- **Inorder** when left-to-right order matters: in a binary search tree it gives sorted values\n- **Postorder** when the children come first: sizes, heights, freeing a tree (`delete` the children, then the node)\n\nMost \"combine the answers of both children\" recursions are postorder, even if nobody calls them that." },
      { h: "The same walk with your own stack", p: "Recursion borrows the call stack. On a tree that is one long chain that stack can overflow, and a C++ program then dies without a word. A `stack` of your own lives on the heap and has room.\n\nFor inorder: slide left as far as you can, stacking every node you pass. Take one off, visit it, then step to its right child and slide again.", code: `vector<int> inorder(TreeNode* t) {
    vector<int> out;
    stack<TreeNode*> st;
    while (t || !st.empty()) {
        while (t) {               // slide left
            st.push(t);
            t = t->left;
        }
        t = st.top();             // nothing left of it now
        st.pop();
        out.push_back(t->val);
        t = t->right;
    }
    return out;
}
auto* a = new TreeNode(2, nullptr, new TreeNode(3));
auto* root = new TreeNode(5, a, new TreeNode(9));
for (int x : inorder(root)) cout << x << " ";`, out: "2 3 5 9" },
      { h: "Two orders pin down the tree", p: "With distinct values, preorder plus inorder describe exactly one tree. The first preorder value is the root. Find it in the inorder list: what stands to its left is the left subtree, what stands to its right is the right subtree. Repeat for each side.\n\nPreorder with postorder is not always enough. If a node has one child, those two lists cannot tell you which side it is on." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What is the preorder of this tree?", code: `      1
     / \\
    2   3
   / \\
  4   5`, o: ["1 2 4 5 3", "4 2 5 1 3", "4 5 2 3 1", "1 2 3 4 5"], why: "Node first, then its whole left subtree, then the right one. 1 2 3 4 5 would be row by row." },
      { t: "mcq", d: 1, q: "Which order visits a node only after both of its subtrees?", o: ["Postorder", "Preorder", "Inorder", "Level order"], why: "Post means after: left subtree, right subtree, then the node." },
      { t: "mcq", d: 1, q: "Which node always comes last in a postorder walk?", o: ["The root", "The leftmost leaf", "The rightmost leaf", "The deepest leaf"], why: "The root has to wait until everything below it is done." },
      { t: "mcq", d: 1, q: "How long does a full traversal of a tree with n nodes and height h take?", o: ["O(n)", "O(h)", "O(log n)", "O(n log n)"], why: "Every node is visited once. O(h) is the space for the stack, not the time." },
      { t: "out", d: 2, q: "The values are letters. What does this print?", code: `string go(TreeNode* t) {
    if (!t) return "";
    return go(t->left) + char(t->val) + go(t->right);
}
auto* a = new TreeNode('A', nullptr, new TreeNode('C'));
cout << go(new TreeNode('M', a, new TreeNode('Z')));`, o: ["ACMZ", "MACZ", "CAZM", "CAMZ"], why: "The letter is placed between the two sides, so this is inorder. A has no left child, so A comes before its right child C." },
      { t: "bug", d: 2, q: "Inorder with an explicit stack. It stops too early. Which line is wrong?", code: `vector<int> inorder(TreeNode* t) {
    vector<int> out; stack<TreeNode*> st;
    while (t) {
        for (; t; t = t->left) st.push(t);
        t = st.top(); st.pop();
        out.push_back(t->val);
        t = t->right;
    }
    return out;
}`, line: 3, fix: `    while (t || !st.empty()) {`, check: `TreeNode a(1), b(3), c(2, &a, &b), d(9), r(5, &c, &d);
assert(inorder(nullptr).empty());
assert((inorder(&c) == vector<int>{1, 2, 3}));
assert((inorder(&r) == vector<int>{1, 2, 3, 5, 9}));`, why: "After a node without a right child, `t` is `nullptr` but ancestors still wait on the stack. The walk ends only when both are empty." },
      { t: "order", d: 2, q: "Rebuild a postorder walk that collects values in `out`.", lines: ["void postorder(TreeNode* t, vector<int>& out) {", "    if (!t) return;", "    postorder(t->left, out);", "    postorder(t->right, out);", "    out.push_back(t->val);", "}"], check: `TreeNode a(4), b(5), c(2, &a, &b), d(3), r(1, &c, &d);
vector<int> out;
postorder(&r, out);
assert((out == vector<int>{4, 5, 2, 3, 1}));`, why: "Left, right, then the node. Swapping the two calls would give a mirrored walk." },
      { t: "num", d: 2, q: "Preorder is 7 3 1 5 9 and inorder is 1 3 5 7 9. How many nodes are in the root's left subtree?", a: 3, why: "The root is 7, the first preorder value. In the inorder list 1, 3 and 5 stand to its left." },
      { t: "mcq", d: 3, q: "All values are distinct. Which two walks can still belong to two different trees?", o: ["Preorder and postorder", "Preorder and inorder", "Inorder and postorder", "Inorder and level order"], why: "Root A with child B gives AB and BA whether B is a left or a right child. Inorder is the walk that tells left from right." },
      { t: "num", d: 3, q: "Preorder is 5 2 1 3 8 6 and inorder is 1 2 3 5 6 8. Which value is fourth in postorder?", a: 6, why: "Root 5 has left subtree 2 (1, 3) and right subtree 8 with left child 6. Postorder: 1 3 2 6 8 5." },
    ],
    code: { title: "Down the Long Vine", level: "Medium",
      prompt: "Return the values of a binary tree in **inorder**: left subtree, node, right subtree.\n\nThe catch: a mangrove vine can be one single chain of 400,000 nodes. A recursive walk goes one call deeper for each node and overflows the call stack. Keep your own `stack` instead.\n\nThe tree may be empty, and values can repeat.",
      sig: "vector<int> vineOrder(TreeNode* root)",
      tests: [{ args: [[2, 1, 3]], out: [1, 2, 3] }, { args: [[8, null, 3, 5]], out: [8, 5, 3] }, { args: [[6, 9, 3, 1, null, 12, 7]], out: [1, 9, 6, 12, 3, 7] }, { args: [[]], out: [] }, { args: [[9]], out: [9] }, { args: [[3, 2, null, 1]], out: [1, 2, 3] }, { args: [[1, null, 2, null, 3]], out: [1, 2, 3] }, { args: [[1, 1, 1]], out: [1, 1, 1] }, { args: [[0, -5, 4, null, -2, 3]], out: [-5, -2, 0, 3, 4] }],
      perf: { make: () => { const a = [0]; for (let i = 1; i < 400000; i++) { a.push(i % 1000); a.push(null); } return [a]; }, hash: "1cbnp69t1pz", note: "One chain of 400,000 nodes. A recursive walk overflows the stack.",
        slow: `void walk(TreeNode* t, vector<int>& out) {
    if (!t) return;
    walk(t->left, out);
    out.push_back(t->val);
    walk(t->right, out);
}
vector<int> vineOrder(TreeNode* root) {
    vector<int> out;
    walk(root, out);
    return out;
}` },
      hints: ["Which node of the tree is visited first? How do you get there from the root?", "While you slide left, put each node you pass on a stack. You will need to come back to it.", "Loop while there is a current node or the stack is not empty: slide left and stack, take the top off, record its value, move to its right child."],
      sol: `vector<int> vineOrder(TreeNode* root) {
    vector<int> out;
    stack<TreeNode*> st;
    TreeNode* t = root;
    while (t || !st.empty()) {
        while (t) {               // slide left,
            st.push(t);           // remember the way back
            t = t->left;
        }
        t = st.top();
        st.pop();
        out.push_back(t->val);
        t = t->right;
    }
    return out;
}`,
      cx: { t: "O(n)", s: "O(h)" } },
    side: [{ t: "Binary Tree Inorder Traversal", slug: "binary-tree-inorder-traversal", d: "Easy" }, { t: "Binary Tree Postorder Traversal", slug: "binary-tree-postorder-traversal", d: "Easy" }, { t: "Construct Binary Tree from Preorder and Inorder Traversal", slug: "construct-binary-tree-from-preorder-and-inorder-traversal", d: "Medium" }],
  },

  { n: 73,
    goal: "Read a tree row by row with a queue, and keep the rows apart.",
    bug: { name: "Queue-Jumping Cricket", blurb: "Counts the queue while it is still growing, so two rows blur into one." },
    lesson: [
      { h: "Row by row", p: "Depth-first walks dive to the bottom of one branch first. **Level order** reads the tree like a page: the root, then its children, then its grandchildren.\n\nA queue does this for free. Take a node from the front and add its children at the back. Nodes of a row enter the queue before any node of the next row, and first in means first out. So a whole row leaves before the next one starts.", key: "A queue hands out nodes in the order of their depth." },
      { h: "The plain walk", p: "Use a real `queue`. Taking the front off a vector with `v.erase(v.begin())` moves every remaining item, which turns O(n) into O(n²). `q.pop()` is O(1).\n\nRemember that `pop()` returns nothing: read `front()` first, then pop. And never put a `nullptr` in the queue, so you never have to follow one.", code: `vector<int> levelOrder(TreeNode* root) {
    vector<int> out;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        TreeNode* t = q.front();
        q.pop();
        out.push_back(t->val);
        if (t->left) q.push(t->left);
        if (t->right) q.push(t->right);
    }
    return out;
}
auto* a = new TreeNode(2, new TreeNode(4));
auto* root = new TreeNode(7, a, new TreeNode(5));
for (int x : levelOrder(root)) cout << x << " ";`, out: "7 2 5 4" },
      { h: "Freeze the row", p: "Often you need the rows separately. At the start of each round the queue holds exactly one row, nothing else. So read its size **once**, before you add any children, and take out that many nodes.\n\nThe classic slip is `i < q.size()` in the loop head. C++ asks again on every round, and the queue has changed by then.", code: `vector<vector<int>> rows(TreeNode* root) {
    vector<vector<int>> out;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        int n = q.size();         // this row, before we add
        out.push_back({});
        for (int i = 0; i < n; i++) {
            TreeNode* t = q.front();
            q.pop();
            out.back().push_back(t->val);
            if (t->left) q.push(t->left);
            if (t->right) q.push(t->right);
        }
    }
    return out;
}
auto* a = new TreeNode(2, new TreeNode(4));
auto* root = new TreeNode(7, a, new TreeNode(5));
for (auto& row : rows(root)) cout << row.size() << " ";`, out: "1 2 1", key: "Fix the size of the row before you add the next one." },
      { h: "What rows are good for", p: "Once you have rows, many problems are one line:\n\n- Right side view: the last value of each row\n- Row averages or maximums: combine each row\n- Zigzag: reverse every second row\n- Minimum depth: stop at the first leaf you meet\n\nThe last one shows the real strength. Level order meets nodes in order of depth, so the first match is also the **closest** match. Remember this, it returns with graphs." },
      { h: "Queue or stack: what it costs", p: "Both walks visit n nodes in O(n) time. They differ in memory.\n\nLevel order holds up to one full row. In a perfect tree the last row is about n/2 nodes. A depth-first walk holds one branch, O(h).\n\nSo a wide, shallow tree favours depth-first, and a long thin chain favours level order. If the question talks about rows, distance or the nearest something, use the queue." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which structure drives a level order walk?", o: ["A queue", "A stack", "A min-heap", "A hash set"], why: "First in, first out keeps a whole row ahead of its children. A stack would dive down one branch." },
      { t: "mcq", d: 1, q: "What is the level order of this tree?", code: `      7
     / \\
    2   9
     \\   \\
      5   1`, o: ["7 2 9 5 1", "7 2 5 9 1", "2 5 7 9 1", "5 2 1 9 7"], why: "Top row 7, then 2 9, then 5 1. The second option is the preorder." },
      { t: "num", d: 1, q: "In a perfect binary tree the first row is the root. How many nodes are in the fifth row?", a: 16, why: "Rows double: 1, 2, 4, 8, 16." },
      { t: "mcq", d: 1, q: "Why is `v.erase(v.begin())` on a vector a poor way to take the next node?", o: ["It shifts every item behind it", "It removes the last item instead", "It returns a copy, not the node", "It leaves the items in reverse"], why: "Removing the front of a vector costs O(n) because the rest moves up. `pop()` on a `queue` is O(1)." },
      { t: "out", d: 2, q: "Watch the order of the children. What does this print?", code: `auto* a = new TreeNode(2, new TreeNode(4));
queue<TreeNode*> q;
q.push(new TreeNode(1, a, new TreeNode(3)));
while (!q.empty()) {
    TreeNode* t = q.front();
    q.pop();
    cout << t->val << " ";
    if (t->right) q.push(t->right);
    if (t->left) q.push(t->left);
}`, o: ["1 3 2 4", "1 2 3 4", "1 3 4 2", "1 2 4 3"], why: "The right child joins the queue first, so each row is read from right to left." },
      { t: "bug", d: 2, q: "Should return the size of the widest row. Which line is wrong?", code: `int widest(TreeNode* root) {
    queue<TreeNode*> q({root});
    int best = 1;
    for (; !q.empty(); best = max(best, (int)q.size()))
        for (int i = 0; i < (int)q.size(); i++) {
            TreeNode* t = q.front(); q.pop();
            if (t->left) q.push(t->left);
            if (t->right) q.push(t->right);
        }
    return best;
}`, line: 5, fix: `        for (int i = q.size(); i > 0; i--) {`, check: `TreeNode a, b, c, d, l(0, &a, &b), r(0, &c, &d), m(0, &c);
TreeNode t(0, &l, &r), u(0, &l, &m);
assert(widest(&a) == 1);
assert(widest(&t) == 4);
assert(widest(&u) == 3);`, why: "The loop asks for the size again on every round, while the queue is losing parents and gaining children. Read it once, at the start of the row." },
      { t: "order", d: 2, q: "Reading each row from right to left, the last node is the leftmost one of the bottom row. Rebuild it.", lines: ["int bottomLeft(TreeNode* t) {", "    queue<TreeNode*> q({t});", "    while (!q.empty()) {", "        t = q.front(); q.pop();", "        if (t->right) q.push(t->right);", "        if (t->left) q.push(t->left); }", "    return t->val;", "}"], check: `TreeNode a(4), b(5), c(6), l(2, nullptr, &a), r(3, &b, &c), t(1, &l, &r);
assert(bottomLeft(&a) == 4);
assert(bottomLeft(&t) == 4);
assert(bottomLeft(&r) == 5);`, why: "Right child first turns every row around. When the queue runs dry, t still points at the last node taken out." },
      { t: "num", d: 2, q: "Level order on a perfect tree of 31 nodes: what is the most nodes that ever wait in the queue at once?", a: 16, why: "When the last node of the fourth row leaves, all 16 leaves are waiting. That is the O(n) memory of a wide tree." },
      { t: "mcq", d: 3, q: "You need the leaf closest to the root of a huge, lopsided tree. Why is level order the better pick?", o: ["It can stop at the first leaf it meets", "It needs less memory on every tree", "It visits each node once, unlike DFS", "It knows the height of the tree early"], why: "Nodes arrive in order of depth, so the first leaf is a closest one. Depth-first might explore a deep branch for nothing." },
      { t: "mcq", d: 3, q: "On which tree does level order need far less memory than a recursive walk?", o: ["A long chain of single children", "A perfect tree with a million nodes", "A root with a thousand leaf children", "A complete tree with twenty rows"], why: "In a chain every row has one node, so the queue holds one while recursion goes n calls deep. Wide trees are the opposite." },
    ],
    code: { title: "Snail Trail", level: "Medium",
      prompt: "A snail crawls down a tree, one row at a time. It reads the first row from left to right, the second from right to left, the third from left to right again, and so on.\n\nGiven the `root`, return the rows as a vector of vectors, each row holding its values in the order the snail reads them. An empty tree gives `{}`.\n\nUp to 20,000 nodes.",
      sig: "vector<vector<int>> snailTrail(TreeNode* root)",
      tests: [{ args: [[6, 2, 8, null, 5, 7, 9]], out: [[6], [8, 2], [5, 7, 9]] }, { args: [[1, 2, 3, 4, 5, 6, 7]], out: [[1], [3, 2], [4, 5, 6, 7]] }, { args: [[]], out: [] }, { args: [[1]], out: [[1]] }, { args: [[1, 2, null, 3, null, 4]], out: [[1], [2], [3], [4]] }, { args: [[1, 2, 3, 4, null, null, 5, 6, 7, 8, 9]], out: [[1], [3, 2], [4, 5], [9, 8, 7, 6]] }, { args: [[0, -1, -1, 2, 2]], out: [[0], [-1, -1], [2, 2]] }, { args: [[5, null, 4, 3, 2]], out: [[5], [4], [3, 2]] }],
      hints: ["First solve it without the zigzag: collect the values of each row.", "Always fill the queue from left to right. Only the way you write a row down changes.", "Keep count of the rows and reverse the values of every second row before you add them to the answer."],
      sol: `vector<vector<int>> snailTrail(TreeNode* root) {
    vector<vector<int>> out;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        vector<int> row;
        for (int i = q.size(); i > 0; i--) {  // one row
            TreeNode* t = q.front();
            q.pop();
            row.push_back(t->val);
            if (t->left) q.push(t->left);
            if (t->right) q.push(t->right);
        }
        if (out.size() % 2 == 1)  // every second row
            reverse(row.begin(), row.end());
        out.push_back(row);
    }
    return out;
}`,
      cx: { t: "O(n)", s: "O(w), the widest row" } },
    side: [{ t: "Binary Tree Level Order Traversal", slug: "binary-tree-level-order-traversal", d: "Medium" }, { t: "Binary Tree Right Side View", slug: "binary-tree-right-side-view", d: "Medium" }, { t: "Average of Levels in Binary Tree", slug: "average-of-levels-in-binary-tree", d: "Easy" }],
  },

  { n: 74,
    goal: "Search, insert and find neighbours by turning left or right once per level.",
    bug: { name: "Wrong-Turn Wasp", blurb: "Compares correctly, turns left when it should turn right, and reports your key missing." },
    lesson: [
      { h: "A tree that is always sorted", p: "A **binary search tree** (BST) keeps one promise at every node: **everything** in the left subtree is smaller, **everything** in the right subtree is larger. Not only the two children, all of them.\n\nThis makes every node a signpost. Compare once and you know which side your key must be on. The other side is never looked at. We assume distinct keys here; with duplicates you have to choose a side and stick to it.", key: "Smaller keys go left, larger keys go right, at every node and for whole subtrees." },
      { h: "Search: one turn per level", p: "Start at the root. Equal: found. Smaller: go left. Larger: go right. If you step off the tree, the key is not there.\n\nEach step moves down one level, so a search costs O(h). In a well-balanced tree with a million keys that is about 20 steps.\n\nThe order inside the condition matters: `t &&` comes first. C++ stops at the first false part, so `t->val` is never read when `t` is `nullptr`.", code: `TreeNode* findKey(TreeNode* t, int key) {
    while (t && t->val != key)
        t = key < t->val ? t->left : t->right;
    return t;            // nullptr if key is missing
}
auto* a = new TreeNode(3, nullptr, new TreeNode(6));
auto* root = new TreeNode(8, a, new TreeNode(10));
if (findKey(root, 6)) cout << "6 is there";
if (!findKey(root, 7)) cout << ", 7 is not";`, out: "6 is there, 7 is not" },
      { h: "Insert where the search falls off", p: "To insert, search for the key. The empty spot where the search ends is the one place that keeps the promise. Hang the new node there. It always becomes a leaf, and nothing else moves.\n\nThe function returns the root of the subtree it was given, and the caller stores it. Forget `root =` in the loop, and the very first node is lost.", code: `TreeNode* insert(TreeNode* t, int key) {
    if (!t) return new TreeNode(key);   // the empty spot
    if (key < t->val)
        t->left = insert(t->left, key);
    else if (key > t->val)
        t->right = insert(t->right, key);
    return t;
}
TreeNode* root = nullptr;
for (int x : {8, 3, 10, 6}) root = insert(root, x);
cout << root->left->right->val;`, out: "6" },
      { h: "The shape decides the speed", p: "O(h) is only fast if h is small. Insert 1, 2, 3, 4, 5 in that order and every key goes to the right. The tree is a chain, h is n - 1, and search is as slow as a linked list.\n\nRandom orders give a height around O(log n). Libraries do not trust luck: `set` and `map` in C++ are balanced search trees (usually red-black trees) that repair their shape after each change. That guarantees O(log n) for `insert`, `erase` and `lower_bound`, and looping over them visits the keys in sorted order." },
      { h: "Sorted order comes for free", p: "Inorder on a BST lists the keys in ascending order, so the k-th smallest key is the k-th one visited.\n\nNeighbours need no full walk. For the largest key that is at most x (the **floor**): when a key fits, remember it and go right for a closer one. Otherwise go left. That is O(h).\n\nWhat if nothing fits? An `optional<int>` holds an int **or nothing**. Test it like a pointer, read it with `*best`.", code: `optional<int> floorKey(TreeNode* t, int x) {
    optional<int> best;           // nothing found yet
    while (t) {
        if (t->val > x) {
            t = t->left;
        } else {
            best = t->val;        // fits: remember it,
            t = t->right;         // look for a closer one
        }
    }
    return best;
}
auto* a = new TreeNode(3);
auto* root = new TreeNode(8, a, new TreeNode(12));
if (auto k = floorKey(root, 11)) cout << *k << " ";
if (!floorKey(root, 1)) cout << "nothing";`, out: "8 nothing", key: "Inorder on a BST is sorted. To find the nearest key, remember the best one so far while you walk down." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You search a BST for 31 and stand on 40. Where do you go next?", o: ["To its left child", "To its right child", "Back to its parent", "Into both children"], why: "31 is smaller than 40, so if it exists it is somewhere in the left subtree." },
      { t: "num", d: 1, q: "Insert 8, 3, 10, 6 into an empty BST, in that order. Which key is the parent of 6?", a: 3, why: "6 is smaller than 8, so left to 3. It is larger than 3, so it becomes the right child of 3." },
      { t: "mcq", d: 1, q: "Which walk lists the keys of a BST from small to large?", o: ["Inorder", "Preorder", "Postorder", "Level order"], why: "Left subtree (smaller), node, right subtree (larger) is exactly ascending order." },
      { t: "mcq", d: 1, q: "Where does a plain BST insert put a new key?", o: ["In a new leaf", "In a new root", "Between a parent and its child", "In the first gap of the last row"], why: "The search for the key ends at an empty spot, and the new node hangs there with no children." },
      { t: "out", d: 2, q: "`TreeNode*& t` is a reference to the parent's own pointer. What does this print?", code: `void ins(TreeNode*& t, int x) {
    if (!t) t = new TreeNode(x);
    else if (x < t->val) ins(t->left, x);
    else ins(t->right, x);
}
TreeNode* root = nullptr;
for (int x : {5, 2, 7, 3}) ins(root, x);
TreeNode* a = root->left;
cout << a->val << (a->left ? " left" : "")
     << (a->right ? " right" : "");`, o: ["2 right", "2 left", "3 left", "2"], why: "3 goes left at 5 and right at 2, so it is the right child of 2. Without the `&`, ins would change a copy of the pointer and the tree would stay empty." },
      { t: "num", d: 2, q: "You insert 1, 2, 3, ..., 20 in that order into a plain BST. How many nodes does a search for 20 visit?", a: 20, why: "Each key goes right of the one before. The tree is a chain, and 20 sits at its very end." },
      { t: "bug", d: 2, q: "Should return the smallest key that is at least x. Which line is wrong?", code: `optional<int> ceiling(TreeNode* t, int x) {
    optional<int> best;
    while (t) {
        if (t->val >= x) {
            best = t->val;
            t = t->right;
        } else t = t->right;
    }
    return best;
}`, line: 6, fix: `            t = t->left;`, check: `TreeNode a(3), c(6), b(8, &c), t(5, &a, &b);
assert(ceiling(&t, 1) == 3);
assert(ceiling(&t, 4) == 5);
assert(ceiling(&t, 6) == 6);
assert(ceiling(&t, 7) == 8);
assert(!ceiling(&t, 9));`, why: "When a key fits, a closer one can only be smaller, so look to the left. Going right throws the better candidates away." },
      { t: "order", d: 2, q: "Rebuild the check whether a BST contains x.", lines: ["bool has(TreeNode* t, int x) {", "    while (t && t->val != x)", "        if (x < t->val)", "            t = t->left;", "        else", "            t = t->right;", "    return t != nullptr;", "}"], check: `TreeNode c(4), a(3, nullptr, &c), b(8), t(5, &a, &b);
assert(has(&t, 4) && has(&t, 8) && has(&t, 5));
assert(!has(&t, 7) && !has(nullptr, 1));`, why: "Keep turning until the key is found or the tree runs out. Smaller goes left, everything else goes right." },
      { t: "mcq", d: 3, q: "Which insertion order of 1 to 7 gives the lowest BST?", o: ["4, 2, 6, 1, 3, 5, 7", "1, 2, 3, 4, 5, 6, 7", "4, 3, 2, 1, 5, 6, 7", "1, 7, 2, 6, 3, 5, 4"], why: "Middles first: 4 splits the keys evenly, then 2 and 6 split each half. That gives three full rows." },
      { t: "mcq", d: 3, q: "Keys come and go, and you must often answer \"what is the k-th smallest?\" in O(h). What should each node also store?", o: ["The size of its subtree", "Its rank in sorted order", "Its depth below the root", "The sum of its subtree"], why: "The left size tells you which way to go. A stored rank breaks for up to n nodes at each small insert. A plain `set` keeps no sizes, so it has to count its way to the k-th key." },
    ],
    code: { title: "Closest Perch", level: "Easy",
      prompt: "Every perch in the mangrove has a height, and the perches form a **binary search tree** with distinct keys. The duck flies at height `target` and wants the perch closest to it.\n\nReturn the key in the tree with the smallest distance to `target`. If two keys are equally close, return the **smaller** one.\n\nIf the tree is empty there is no answer, so return an empty `optional`: `return nullopt;`. Otherwise you can return the int itself, C++ wraps it for you.\n\nAim for O(h): do not visit the whole tree.",
      sig: "optional<int> closestPerch(TreeNode* root, int target)",
      tests: [{ args: [[8, 3, 12, 1, 6, 10, 14], 11], out: 10 }, { args: [[8, 3, 12, 1, 6, 10, 14], 5], out: 6 }, { args: [[], 4], out: null }, { args: [[8, 3, 12, 1, 6, 10, 14], 8], out: 8 }, { args: [[5], -100], out: 5 }, { args: [[8, 3, 12, 1, 6, 10, 14], 2], out: 1 }, { args: [[8, 3, 12, 1, 6, 10, 14], 1000], out: 14 }, { args: [[10, 5, 20, null, null, 11, 30], 9], out: 10 }, { args: [[0, -10, 10, -20, -5], -8], out: -10 }, { args: [[1, null, 9, 7], 4], out: 1 }],
      hints: ["Which half of the tree can you ignore after one comparison, and why?", "Walk down as if you were searching for target, and look at every key on the way.", "Keep the best key so far in an `optional<int>`. Replace it when it is still empty, when the current key is closer, or equally close and smaller. Then go left if target is smaller, else right."],
      sol: `optional<int> closestPerch(TreeNode* root, int target) {
    optional<int> best;           // nothing found yet
    for (TreeNode* t = root; t;) {
        int d = abs(t->val - target);
        int b = best ? abs(*best - target) : INT_MAX;
        if (d < b || (d == b && t->val < *best))
            best = t->val;
        if (d == 0) break;        // no key can be closer
        t = target < t->val ? t->left : t->right;
    }
    return best;
}`,
      cx: { t: "O(h)", s: "O(1)" } },
    side: [{ t: "Search in a Binary Search Tree", slug: "search-in-a-binary-search-tree", d: "Easy" }, { t: "Insert into a Binary Search Tree", slug: "insert-into-a-binary-search-tree", d: "Medium" }, { t: "Kth Smallest Element in a BST", slug: "kth-smallest-element-in-a-bst", d: "Medium" }],
  },

  { n: 75,
    goal: "Check a BST with ranges, delete a node safely, find where two keys split.",
    bug: { name: "Near-Sighted Beetle", blurb: "Compares each parent with its own two children and never looks further down the branch." },
    lesson: [
      { h: "The trap of looking only next door", p: "Is this a BST? Root 10, children 5 and 15, and below 15 the keys 6 and 20. Every parent fits its own children: 5 < 10 < 15 and 6 < 15 < 20.\n\nStill, it is broken. 6 sits in the right subtree of 10 and is smaller than 10. A search for 6 turns left at the root and never finds it. The promise is about whole subtrees, so a check of neighbours is not enough." },
      { h: "Validate with a range", p: "Every step down narrows the range a key may be in. Going left lowers the upper limit to the parent's key. Going right raises the lower limit. A node is legal only if it lies strictly inside its range.\n\nWhy `long long` limits? A key may be `INT_MAX` itself. With `INT_MAX` as the first upper limit, a correct tree would be called broken.\n\nThe other way: walk inorder and check that each key is larger than the one before.", code: `bool isBST(TreeNode* t, long long lo = LLONG_MIN,
           long long hi = LLONG_MAX) {
    if (!t) return true;
    if (t->val <= lo || t->val >= hi) return false;
    return isBST(t->left, lo, t->val) &&
           isBST(t->right, t->val, hi);
}
auto* a = new TreeNode(30, new TreeNode(18));
auto* bad = new TreeNode(25, new TreeNode(12), a);
cout << (isBST(a) ? "yes " : "no ");
cout << (isBST(bad) ? "yes" : "no");`, out: "yes no", key: "Pass the allowed range down. Each turn tightens one side of it." },
      { h: "Delete: three cases", p: "- **Leaf**: remove it\n- **One child**: the child moves up into its place\n- **Two children**: copy in the **inorder successor**, the smallest key of the right subtree, then delete that key there. It has no left child, so this is an easy case\n\nThe successor is larger than everything on the left and smaller than the rest on the right, so the promise holds.\n\nSave the child **before** `delete t`. Afterwards `t` dangles, and `t->left` may no longer be read.", code: `TreeNode* drop(TreeNode* t, int key) {
    if (!t) return nullptr;
    if (key < t->val) t->left = drop(t->left, key);
    else if (key > t->val) t->right = drop(t->right, key);
    else if (t->left && t->right) {     // two children
        TreeNode* s = t->right;
        while (s->left) s = s->left;    // the successor
        t->val = s->val;
        t->right = drop(t->right, t->val);
    } else {                            // none or one
        TreeNode* child = t->left ? t->left : t->right;
        delete t;
        return child;
    }
    return t;
}
auto* a = new TreeNode(9, new TreeNode(7));
auto* root = new TreeNode(5, new TreeNode(2), a);
root = drop(root, 5);
cout << root->val << " " << root->right->val;`, out: "7 9" },
      { h: "Lowest common ancestor in a BST", p: "The **lowest common ancestor** (LCA) of two keys is the deepest node that has both in its subtree. A node counts as its own ancestor.\n\nWalk down from the root. Both keys smaller: go left. Both larger: go right. The first node where they split, or that equals one of them, is the answer. That is O(h) time and O(1) space.", code: `TreeNode* lca(TreeNode* t, int a, int b) {
    while (t) {
        if (max(a, b) < t->val) t = t->left;
        else if (min(a, b) > t->val) t = t->right;
        else return t;            // they split here
    }
    return nullptr;
}
auto* l = new TreeNode(3, new TreeNode(1), new TreeNode(6));
auto* root = new TreeNode(8, l, new TreeNode(10));
cout << lca(root, 6, 1)->val << " ";
cout << lca(root, 6, 10)->val;`, out: "3 8" },
      { h: "LCA without the sorted order", p: "In a plain binary tree you cannot tell which side to take, so ask both. The recursion returns the node if it is one of the two targets, and `nullptr` for an empty tree.\n\nIf both sides return a node, the two targets lie on different sides and the current node is the LCA. If only one side does, pass that result up. This visits every node once: O(n).", key: "BST: walk to the split point. Any tree: the node where both sides report a find." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Is this a valid BST?", code: `     10
    /  \\
   5    15
       /  \\
      6    20`, o: ["No, 6 sits to the right of 10", "Yes, every parent fits its children", "No, 5 has no children of its own", "Yes, every row is in rising order"], why: "The whole right subtree of 10 must be larger than 10. Checking only parent and child misses this." },
      { t: "mcq", d: 1, q: "A BST node with two children is deleted. Which key can always take its place?", o: ["The smallest key of its right subtree", "The smallest key of its left subtree", "The largest key of its right subtree", "The key of its right child"], why: "That key is the next one in sorted order, so it is above everything on the left and below the rest on the right." },
      { t: "num", d: 1, q: "In this BST, which key is the lowest common ancestor of 1 and 6?", code: `       8
     /   \\
    3     10
   / \\      \\
  1   6      14`, a: 3, why: "At 8 both keys are smaller, so go left. At 3 they split: 1 is on the left, 6 on the right." },
      { t: "mcq", d: 1, q: "You validate with ranges. The root is 10 with range (-inf, inf). Which range does its left child get?", o: ["(-inf, 10)", "(10, inf)", "(-inf, inf)", "(-10, 10)"], why: "Going left only lowers the upper limit. The lower limit stays as it was." },
      { t: "out", d: 2, q: "What does this print?", code: `int lca(TreeNode* t, int a, int b) {
    if (max(a, b) < t->val) return lca(t->left, a, b);
    if (min(a, b) > t->val) return lca(t->right, a, b);
    return t->val;
}
TreeNode a(4), b(10), c(14), d(12, &b, &c);
TreeNode e(9, &a, &d), f(30), root(20, &e, &f);
cout << lca(&root, 10, 4);`, o: ["9", "12", "20", "4"], why: "Both are below 20, so go left. At 9 the keys split: 4 is smaller, 10 is larger. 20 is a common ancestor too, but not the lowest." },
      { t: "bug", d: 2, q: "Should check a BST with ranges. Which line is wrong?", code: `bool ok(TreeNode* t, long long lo, long long hi) {
    if (!t) return true;
    if (t->val <= lo || t->val >= hi) return false;
    if (!ok(t->left, lo, t->val)) return false;
    return ok(t->right, lo, hi);
}`, line: 5, fix: `    return ok(t->right, t->val, hi);`, check: `long long A = LLONG_MIN, B = LLONG_MAX;
TreeNode a(12), b(30), c(18), d(41), e(30, &c, &d);
TreeNode good(25, &a, &b), bad(25, &a, &e), low(25, &b);
assert(ok(&good, A, B));
assert(!ok(&bad, A, B));
assert(!ok(&low, A, B));`, why: "Going right must raise the lower limit to the node's key. Without it, small keys can hide in the right subtree." },
      { t: "order", d: 2, q: "`keys` is the inorder walk of a tree. Rebuild the check that tells whether the tree is a BST.", lines: ["bool isBST(const vector<int>& keys) {", "    long long last = LLONG_MIN;", "    for (int x : keys) {", "        if (x <= last) return false;", "        last = x;", "    }", "    return true;", "}"], check: `assert(isBST({}) && isBST({1, 3, 9}) && isBST({INT_MIN, 0}));
assert(!isBST({1, 3, 2}));
assert(!isBST({2, 2}));
assert(!isBST({5, 1, 2}));`, why: "Compare first, then remember the key. Equal neighbours also fail, because keys must be strictly rising." },
      { t: "num", d: 2, q: "Insert 50, 30, 70, 60, 80, 65 into an empty BST. Delete 50 by copying in the smallest key of its right subtree. What is the new root key?", a: 60, why: "From 70 go left as far as possible: 60. It has no left child, so it is the smallest key on the right side." },
      { t: "mcq", d: 3, q: "Insert 40, 20, 90, 50, 95, 70 into a BST. Delete 40 so that its successor 50 becomes the root. Where does 70 end up?", o: ["As the left child of 90", "As the right child of 50", "As the left child of 95", "As the right child of 20"], why: "50 leaves its old spot as the left child of 90. Its only child, 70, moves up into that spot." },
      { t: "mcq", d: 3, q: "LCA in a plain binary tree: at some node the recursion gets a find from both sides. What does that mean?", o: ["This node is the lowest common ancestor", "One target is an ancestor of the other", "The answer must be further up the tree", "A target value appears twice in the tree"], why: "One target is on the left and one on the right, so no deeper node can hold both." },
    ],
    code: { title: "Snap a Branch", level: "Medium",
      prompt: "A branch of the mangrove has snapped. Given the `root` of a **binary search tree** with distinct keys and a `key`, remove the node with that key and return the root of the new tree.\n\nSo that everyone gets the same tree, follow these rules:\n\n- No child: the node disappears\n- One child: the child takes its place\n- Two children: the smallest key of the **right** subtree takes its place\n\nIf the key is not in the tree, return the tree unchanged. Free the node you take out with `delete`.",
      sig: "TreeNode* snapBranch(TreeNode* root, int key)",
      tests: [{ args: [[20, 12, 25, 8, 15, null, 30], 12], out: [20, 15, 25, 8, null, null, 30] }, { args: [[20, 12, 25, 8, 15, null, 30], 8], out: [20, 12, 25, null, 15, null, 30] }, { args: [[5, 3, 6], 9], out: [5, 3, 6] }, { args: [[], 1], out: [] }, { args: [[5], 5], out: [] }, { args: [[20, 12, 25, 8, 15, null, 30], 20], out: [25, 12, 30, 8, 15] }, { args: [[50, 30, 70, null, null, 60, 80, null, 65], 50], out: [60, 30, 70, null, null, 65, 80] }, { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 3], out: [8, 4, 10, 1, 6, null, 14, null, null, null, 7, 13] }, { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 14], out: [8, 3, 10, 1, 6, null, 13, null, null, 4, 7] }, { args: [[1, null, 2, null, 3], 1], out: [2, null, 3] }, { args: [[0, -3, 9, -10, null, 5], 0], out: [5, -3, 9, -10] }],
      hints: ["First find the node: smaller keys to the left, larger to the right. Let the function return the new root of the subtree it was given.", "With at most one child, returning the other child is enough. That covers the leaf as well. Save the child before you `delete` the node.", "With two children: walk from the right child to the left as far as possible, copy that key into the node, then remove that key from the right subtree with the same function."],
      sol: `TreeNode* snapBranch(TreeNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->val) {
        root->left = snapBranch(root->left, key);
    } else if (key > root->val) {
        root->right = snapBranch(root->right, key);
    } else if (root->left && root->right) {
        TreeNode* s = root->right;  // smallest on the right
        while (s->left) s = s->left;
        root->val = s->val;
        root->right = snapBranch(root->right, root->val);
    } else {                          // no child, or one
        TreeNode* child = root->left;
        if (!child) child = root->right;
        delete root;
        return child;
    }
    return root;
}`,
      cx: { t: "O(h)", s: "O(h) for the recursion" } },
    side: [{ t: "Validate Binary Search Tree", slug: "validate-binary-search-tree", d: "Medium" }, { t: "Lowest Common Ancestor of a Binary Search Tree", slug: "lowest-common-ancestor-of-a-binary-search-tree", d: "Medium" }, { t: "Lowest Common Ancestor of a Binary Tree", slug: "lowest-common-ancestor-of-a-binary-tree", d: "Medium" }],
  },

  { n: 76,
    goal: "Compute height, balance and diameter in one bottom-up pass.",
    bug: { name: "Lopsided Longhorn", blurb: "Measures the same subtree again at every node above it. On a long chain that is n² work." },
    lesson: [
      { h: "Balance is about height", p: "Search trees are fast when they are low, so we want to notice when one side grows too tall. A node is **balanced** if the heights of its two subtrees differ by at most 1. A tree is height-balanced if that is true at **every** node.\n\nChecking only the root is not enough: two equally tall sides can both be crooked chains.\n\nAVL trees keep this rule after each insert or delete with **rotations**, small moves that change a few links and keep the sorted order." },
      { h: "The slow check", p: "The obvious plan calls `height()` on both children at every node. But `height()` itself walks the whole subtree. A deep node gets measured again by each of its ancestors.\n\nIn a balanced tree that costs O(n log n). In a long chain it costs O(n²). The heights were already known further down, we just threw them away." },
      { h: "Measure once, from the bottom", p: "Work in postorder. Each call returns the height of its subtree, so the parent never has to ask twice. We also need a way to say \"already broken\". The value -1 is no real height here (we count nodes, so an empty tree is 0), so it can carry the bad news to the top.", code: `int check(TreeNode* t) {          // height in nodes, or -1
    if (!t) return 0;
    int a = check(t->left);
    int b = check(t->right);
    if (a < 0 || b < 0 || abs(a - b) > 1) return -1;
    return 1 + max(a, b);
}
bool isBalanced(TreeNode* root) {
    return check(root) >= 0;
}
auto* low = new TreeNode(1, new TreeNode(2));
auto* chain = new TreeNode(0, low);
cout << (isBalanced(low) ? "fine " : "crooked ");
cout << (isBalanced(chain) ? "fine" : "crooked");`, out: "fine crooked", key: "Let each call return what its parent needs, and nothing is measured twice." },
      { h: "Diameter: the path bends somewhere", p: "The **diameter** is the longest path between any two nodes, in edges. Every path has one highest node, where it bends, and runs down on both sides of it.\n\nWith heights counted in nodes, the longest path that bends at a node has `left + right` edges. Compute this at every node and keep the largest. The best path need not touch the root.\n\n`int& best` is one variable shared by all calls. Without the `&` each call improves its own copy.", code: `int height(TreeNode* t, int& best) {
    if (!t) return 0;
    int a = height(t->left, best);
    int b = height(t->right, best);
    best = max(best, a + b);      // path that bends here
    return 1 + max(a, b);         // one arm for the parent
}
int diameter(TreeNode* root) {
    int best = 0;
    height(root, best);
    return best;
}
auto* l = new TreeNode(4, new TreeNode(6));
auto* r = new TreeNode(5, new TreeNode(7));
auto* a = new TreeNode(3, l, r);
cout << diameter(new TreeNode(1, a));   // bends at 3`, out: "4" },
      { h: "Return one thing, track another", p: "Look at the last function again. It **returns** a height and **tracks** a diameter. Those are different numbers. The parent can only extend a single arm, never a path that already bends.\n\nThis pattern solves a whole family: maximum path sum, longest path of equal values, largest subtree with a property. Ask two questions:\n\n- What does my parent need from me?\n- What is the best answer if the path bends here?", key: "Return the arm, record the bend." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "When is one node height-balanced?", o: ["Its subtree heights differ by at most 1", "Its subtrees have the same node count", "It has two children or none", "Its subtree heights are equal"], why: "A difference of 1 is allowed, otherwise a tree of two nodes could never be balanced." },
      { t: "mcq", d: 1, q: "Must the longest path in a tree pass through the root?", o: ["No, it can lie inside one subtree", "Yes, the root joins the two sides", "Only if the tree is balanced", "Only if the root has two children"], why: "If one side is long and bushy, its best path can beat every path through the root." },
      { t: "num", d: 1, q: "Heights are counted in nodes. A node has a left subtree of height 3 and a right one of height 2. How many edges has the longest path that bends at it?", a: 5, why: "Three edges down to the left and two down to the right. No plus one is needed." },
      { t: "num", d: 1, q: "What is the height of this tree, counted in nodes on the longest way down?", code: `     4
    / \\
   2   7
      /
     6
      \\
       5`, a: 4, why: "4, 7, 6, 5 has four nodes. Counted in edges the height would be 3." },
      { t: "out", d: 2, q: "Here the nodes are plain variables, and `&a` is the address of a. What does this print?", code: `int best = 0;
int h(TreeNode* t) {
    if (!t) return 0;
    int x = h(t->left), y = h(t->right);
    best = max(best, x + y);
    return 1 + max(x, y);
}
TreeNode a, b, c(0, &a), d(0, &c, &b), root(0, &d);
int tall = h(&root);
cout << tall << " " << best;`, o: ["4 3", "4 4", "3 3", "4 2"], why: "The longest way down has 4 nodes: root, d, c, a. The best bend is at d, with arms 2 and 1. The path that ends in the root also has 3 edges." },
      { t: "bug", d: 2, q: "Should return the height in nodes, or -1 if any node is unbalanced. Which line is wrong?", code: `int check(TreeNode* t) {
    if (!t) return 0;
    int a = check(t->left), b = check(t->right);
    if (a < 0 || b < 0) return -1;
    if (abs(a - b) > 1) return -1;
    return max(a, b);
}`, line: 6, fix: `    return 1 + max(a, b);`, check: `TreeNode a, b, c(0, &a), d(0, &b, &c), e(0, &c);
assert(check(&a) == 1);
assert(check(&d) == 3);
assert(check(&e) == -1);`, why: "Each node adds one level. Without the 1, every height is 0 and every tree looks balanced." },
      { t: "order", d: 2, q: "All values are positive. Rebuild the function that returns the largest sum on a way from the root down.", lines: ["int bestWay(TreeNode* t) {", "    if (!t) return 0;", "    int below = bestWay(t->left);", "    below = max(below, bestWay(t->right));", "    return t->val + below;", "}"], check: `TreeNode a(9), b(2, &a), c(3), d(7, nullptr, &c);
TreeNode r(1, &b, &d), e(2), s(1, &e, &d);
assert(bestWay(nullptr) == 0);
assert(bestWay(&r) == 12);
assert(bestWay(&s) == 11);`, why: "Take the better of the two sides, then add the node itself. A way down never uses both sides." },
      { t: "num", d: 2, q: "A perfect binary tree has 4 rows (15 nodes). What is its diameter in edges?", a: 6, why: "From a leaf on the left up to the root is 3 edges, and down to a leaf on the right is 3 more." },
      { t: "mcq", d: 3, q: "A balance check calls a separate height() for both children at every node. What does it cost on a chain of n nodes?", o: ["O(n²)", "O(n)", "O(n log n)", "O(2ⁿ)"], why: "The calls walk n - 1, n - 2, n - 3, ... nodes, which adds up to about n²/2. Returning the height from below makes it O(n)." },
      { t: "mcq", d: 3, q: "Maximum path sum, values may be negative. l and r are the results of the children. What should a call return to its parent?", o: ["`t->val + max({l, r, 0})`", "`t->val + l + r`", "`max(t->val, l + r)`", "`max({l, r, 0})`"], why: "The parent can extend one arm only, and an arm with a negative sum is better left out. The sum with both arms is a bend: record it, do not return it." },
    ],
    code: { title: "One-Colour Vine", level: "Medium",
      prompt: "Each node of a tree carries a colour, stored as a number. The duck wants the longest vine it can pull out in one colour.\n\nGiven the `root`, return the number of **edges** on the longest path in which every node has the same value. The path may start and end at any nodes and does not have to pass through the root.\n\nA single node, or an empty tree, gives 0. Up to 10,000 nodes, so visit each node once.",
      sig: "int oneColour(TreeNode* root)",
      tests: [{ args: [[2, 2, 7, 3, 2, null, 7]], out: 2 }, { args: [[9, 6, 6, 6, null, 6, 1]], out: 1 }, { args: [[1, 2, 3]], out: 0 }, { args: [[]], out: 0 }, { args: [[7]], out: 0 }, { args: [[3, 3, 3, 3, 3, 3, 3]], out: 4 }, { args: [[1, 2, 2, 2, null, null, 2, 2, null, null, 2]], out: 2 }, { args: [[9, 4, 1, 4, 4, null, null, 4, null, null, 4]], out: 4 }, { args: [[0, 0, null, 0, null, 0]], out: 3 }, { args: [[-1, -1, -1, 2, -1, -1]], out: 4 }],
      hints: ["At one node, a one-colour path can go down the left side, down the right side, or bend and use both.", "Write a helper that returns the longest one-colour arm that starts at a node and goes down. When can the parent extend it?", "arm(left) + 1 counts only if the left child has the same value as the node, else that side is 0. Record left + right in an `int& best`, return the larger one."],
      sol: `// longest one-colour way down from t, in edges
int arm(TreeNode* t, int& best) {
    if (!t) return 0;
    int a = arm(t->left, best);
    int b = arm(t->right, best);
    bool goL = t->left && t->left->val == t->val;
    bool goR = t->right && t->right->val == t->val;
    int l = goL ? a + 1 : 0;
    int r = goR ? b + 1 : 0;
    best = max(best, l + r);      // path that bends here
    return max(l, r);             // one arm for the parent
}
int oneColour(TreeNode* root) {
    int best = 0;
    arm(root, best);
    return best;
}`,
      cx: { t: "O(n)", s: "O(h)" } },
    side: [{ t: "Maximum Depth of Binary Tree", slug: "maximum-depth-of-binary-tree", d: "Easy" }, { t: "Balanced Binary Tree", slug: "balanced-binary-tree", d: "Easy" }, { t: "Diameter of Binary Tree", slug: "diameter-of-binary-tree", d: "Easy" }],
  },

  { n: 77,
    goal: "Keep the smallest or the largest item on top while items come and go in O(log n).",
    bug: { name: "Half-Sifted Weevil", blurb: "Moves a value one level, calls it a day, and leaves the heap broken further down." },
    lesson: [
      { h: "Always know the smallest", p: "A **priority queue** gives you the most urgent item next, no matter when it arrived. A sorted vector would do, but each insert costs O(n).\n\nA **min-heap** is lazier. It promises only this: every parent is less than or equal to its children. So the minimum is at the root, and that is all you know. Left and right are not ordered, and the heap as a whole is **not sorted**. Less order to keep means less work per change.\n\nA **max-heap** is the mirror image: the largest is at the root.", key: "A heap knows its best item, not the order of the rest." },
      { h: "A tree that lives in a vector", p: "A heap is a **complete** tree: rows fill from the left without gaps. So it can be stored row by row in a plain vector, with no pointers at all.\n\nFor index `i`, counting from 0:\n\n- left child: `2 * i + 1`\n- right child: `2 * i + 2`\n- parent: `(i - 1) / 2`, int division rounds down\n\nA complete tree with n nodes has a height of about log2(n), so one trip from top to bottom is short." },
      { h: "Push sifts up", p: "Put the new value at the end of the vector, the next free spot of the last row. It may be smaller than its parent. While it is, swap the two and move up. At most one swap per level: O(log n).", code: `void push(vector<int>& h, int x) {
    h.push_back(x);
    int i = h.size() - 1;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h[p] <= h[i]) break;
        swap(h[p], h[i]);
        i = p;
    }
}
vector<int> h = {2, 5, 4, 9};
push(h, 1);
for (int x : h) cout << x << " ";`, out: "1 2 4 9 5" },
      { h: "Pop sifts down", p: "The minimum leaves from the root. To avoid a hole, move the **last** value into the root and let it sink: swap it with its **smaller** child until no child is smaller. Choosing the larger child would put a big value above a smaller one.", code: `int pop(vector<int>& h) {
    int top = h[0], n = h.size() - 1, i = 0;
    h[0] = h[n];
    h.pop_back();                 // n values are left
    while (2 * i + 1 < n) {
        int c = 2 * i + 1;
        if (c + 1 < n && h[c + 1] < h[c]) c++;
        if (h[i] <= h[c]) break;  // c is the smaller child
        swap(h[i], h[c]);
        i = c;
    }
    return top;
}
vector<int> h = {1, 2, 4, 9, 5};
cout << pop(h);
cout << " " << pop(h);
cout << " " << h[0];`, out: "1 2 4" },
      { h: "priority_queue, and which way round it is", p: "C++ has a finished heap: `priority_queue` with `push`, `top`, `pop`, `empty` and `size`. Two things surprise people.\n\n- The **largest** value is on top. For the smallest, write the long form with `greater<int>`\n- `pop()` returns nothing. Read `top()` first, and check `empty()` before both\n\nPushing n values one by one costs O(n log n). If you hand them over at once, `priority_queue<int> pq(v.begin(), v.end())`, building costs only O(n), because most nodes sit near the bottom and barely move. Popping them all afterwards is **heap sort**, O(n log n).", code: `priority_queue<int> high;
priority_queue<int, vector<int>, greater<int>> low;
for (int x : {5, 9, 2}) {
    high.push(x);
    low.push(x);
}
cout << high.top() << " " << low.top();`, out: "9 2", key: "top O(1), push and pop O(log n), build from a range O(n). The default is a max-heap." },
      { h: "Your own order", p: "For a struct you bring a comparator. It feels backwards: it answers \"does `a` have to wait behind `b`?\". So `>` puts the **smallest** number on top, just like `greater<int>`.\n\nWrite `>` or `<`, never `>=`. For equal items the answer must be false.", code: `struct Task { int minute; string name; };
struct Later {
    bool operator()(const Task& a, const Task& b) const {
        return a.minute > b.minute;   // a waits behind b
    }
};
priority_queue<Task, vector<Task>, Later> pq;
pq.push({30, "swim"});
pq.push({5, "eat"});
pq.push({12, "nap"});
for (; !pq.empty(); pq.pop()) cout << pq.top().name << " ";`, out: "eat nap swim" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does a min-heap promise about a parent and its children?", o: ["The parent is no larger than either child", "The left child is smaller than the right", "The parent lies between its two children", "The parent is larger than both children"], why: "Only parent and child are ordered. Between is the rule for search trees, and siblings may be in any order." },
      { t: "num", d: 1, q: "A heap is stored in a vector from index 0. Which index is the parent of index 10?", a: 4, why: "(10 - 1) / 2 = 4 in int division. Check: the children of 4 are 9 and 10." },
      { t: "mcq", d: 1, q: "What does one push into a heap of n items cost in the worst case?", o: ["O(log n)", "O(1)", "O(n)", "O(n log n)"], why: "The new value climbs at most one level per swap, and there are about log2(n) levels." },
      { t: "mcq", d: 1, q: "What does `top()` of a plain `priority_queue<int>` give?", o: ["The largest value", "The smallest value", "The value pushed first", "The value pushed last"], why: "In C++ the default is a max-heap. For the smallest on top you need `greater<int>` as the third template argument." },
      { t: "out", d: 2, q: "What does this print?", code: `priority_queue<int, vector<int>, greater<int>> pq;
for (int x : {5, 9, 2, 7}) pq.push(x);
pq.pop();
pq.push(6);
pq.pop();
cout << pq.top() << " " << pq.size();`, o: ["6 3", "7 3", "5 3", "2 3"], why: "`greater<int>` makes it a min-heap. The pops remove 2 and then 5. The rest is 6, 7, 9 with 6 on top." },
      { t: "bug", d: 2, q: "Sift-down for a min-heap. Which line is wrong?", code: `void siftDown(vector<int>& h, int i) {
    int n = h.size();
    while (2 * i + 1 < n) {
        int c = 2 * i + 1;
        if (c + 1 < n && h[c + 1] > h[c]) c++;
        if (h[i] <= h[c]) return;
        swap(h[i], h[c]);
        i = c;
    }
}`, line: 5, fix: `        if (c + 1 < n && h[c + 1] < h[c]) c++;`, check: `vector<int> a = {9, 4, 2}, b = {9, 1, 5, 3, 2, 6};
siftDown(a, 0);
assert((a == vector<int>{2, 4, 9}));
siftDown(b, 0);
assert((b == vector<int>{1, 2, 5, 3, 9, 6}));`, why: "The value must swap with the smaller child. If the larger one moves up, it ends up above its smaller sibling." },
      { t: "order", d: 2, q: "Rebuild sift-up for a min-heap.", lines: ["void siftUp(vector<int>& h, int i) {", "    while (i > 0) {", "        int p = (i - 1) / 2;", "        if (h[p] <= h[i]) return;", "        swap(h[p], h[i]);", "        i = p; }", "}"], check: `vector<int> a = {2, 4, 3, 7, 9, 1}, b = {1, 2};
siftUp(a, 5);
assert((a == vector<int>{1, 4, 2, 7, 9, 3}));
siftUp(b, 1);
assert((b == vector<int>{1, 2}));`, why: "Find the parent, stop if the order is right, else swap and follow the value up." },
      { t: "multi", d: 2, q: "Which vectors are valid min-heaps? Pick all.", o: ["{1, 3, 2, 7, 4}", "{2, 2, 5}", "{1, 4, 2, 3, 5}", "{5, 4, 3, 2, 1}"], n: 2, why: "Check each parent against indices 2i + 1 and 2i + 2. In {1, 4, 2, 3, 5} the 4 at index 1 has the smaller child 3." },
      { t: "mcq", d: 3, q: "You build a heap from n values by sifting down from the last parent to the root. What does it cost?", o: ["O(n)", "O(n log n)", "O(log n)", "O(n²)"], why: "Half the nodes are leaves and do nothing, a quarter sink at most one level, and so on. The sum stays below 2n." },
      { t: "mcq", d: 3, q: "A min-heap holds 100 distinct values. Where can the largest one be?", o: ["In any leaf", "Only in the last slot of the vector", "Only in the bottom row", "In either child of the root"], why: "It cannot have children, so it is a leaf, but nothing says which. Leaves can also be in the row above the last." },
    ],
    code: { title: "Hollow-Log Heap", level: "Medium",
      prompt: "Build your own min-heap, the way you would in an interview. Write a class `MinHeap` with:\n\n- `push(x)`: add a number\n- `pop()`: remove and return the smallest number\n- `peek()`: return the smallest number without removing it\n- `size()`: how many numbers are stored\n\nOn an empty heap `pop` and `peek` return an empty `optional` (`return nullopt;`). Duplicates are allowed.\n\n`push` and `pop` should take O(log n). Do not use `priority_queue` or `sort`: the point is to write the sifting yourself.",
      kind: "class", fn: "MinHeap", ctor: [], methods: ["void push(int x)", "optional<int> pop()", "optional<int> peek()", "int size()"],
      tests: [
        { ops: ["MinHeap", "push", "push", "push", "peek", "pop", "pop", "size"], args: [[], [5], [2], [8], [], [], [], []], out: [null, null, null, null, 2, 2, 5, 1] },
        { ops: ["MinHeap", "pop", "peek", "size"], args: [[], [], [], []], out: [null, null, null, 0] },
        { ops: ["MinHeap", "push", "push", "push", "pop", "pop", "pop", "pop"], args: [[], [3], [3], [1], [], [], [], []], out: [null, null, null, null, 1, 3, 3, null] },
        { ops: ["MinHeap", "push", "pop", "push", "peek", "size"], args: [[], [7], [], [-4], [], []], out: [null, null, 7, null, -4, 1] },
        { ops: ["MinHeap", "push", "push", "push", "push", "push", "push", "pop", "pop", "pop", "pop", "pop", "pop"], args: [[], [6], [5], [4], [3], [2], [1], [], [], [], [], [], []], out: [null, null, null, null, null, null, null, 1, 2, 3, 4, 5, 6] },
        { ops: ["MinHeap", "push", "push", "push", "push", "pop", "push", "pop", "pop", "size"], args: [[], [10], [4], [15], [0], [], [2], [], [], []], out: [null, null, null, null, null, 0, null, 2, 4, 2] },
        { ops: ["MinHeap", "push", "push", "push", "push", "push", "push", "push", "pop", "pop", "pop", "pop", "pop", "pop", "pop"], args: [[], [1], [9], [2], [10], [11], [3], [4], [], [], [], [], [], [], []], out: [null, null, null, null, null, null, null, null, 1, 2, 3, 4, 9, 10, 11] },
      ],
      perf: { make: () => { const ops = ["MinHeap"], args = [[]]; for (let i = 0; i < 200000; i++) { ops.push("push"); args.push([(i * 7919) % 200003]); } for (let i = 0; i < 200000; i++) { ops.push("pop"); args.push([]); } return { ops, args }; }, hash: "fpkgformtb", note: "200,000 pushes, then 200,000 pops. Scanning for the smallest each time is too slow.",
        slow: `class MinHeap {
    vector<int> a;
public:
    void push(int x) { a.push_back(x); }
    optional<int> peek() {
        if (a.empty()) return nullopt;
        return *min_element(a.begin(), a.end());
    }
    optional<int> pop() {
        if (a.empty()) return nullopt;
        auto it = min_element(a.begin(), a.end());
        int x = *it;
        a.erase(it);
        return x;
    }
    int size() { return a.size(); }
};` },
      hints: ["Store the values in a plain vector. Index i has children 2 * i + 1 and 2 * i + 2.", "push: add at the end, then swap with the parent while the parent is larger.", "pop: remember the first value, move the last value to the front, then swap it with its smaller child until no child is smaller. Take care when only one value is left."],
      sol: `class MinHeap {
    vector<int> a;                // a[0] is the smallest

public:
    void push(int x) {
        a.push_back(x);
        int i = a.size() - 1;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {
            swap(a[(i - 1) / 2], a[i]);
            i = (i - 1) / 2;
        }
    }

    optional<int> pop() {
        if (a.empty()) return nullopt;
        int top = a[0], i = 0;
        a[0] = a.back();              // refill the root
        a.pop_back();
        int n = a.size();
        while (2 * i + 1 < n) {
            int c = 2 * i + 1;
            if (c + 1 < n && a[c + 1] < a[c]) c++;
            if (a[i] <= a[c]) break;  // the smaller one
            swap(a[i], a[c]);
            i = c;
        }
        return top;
    }

    optional<int> peek() {
        if (a.empty()) return nullopt;
        return a[0];
    }

    int size() { return a.size(); }
};`,
      cx: { t: "O(log n) for push and pop, O(1) for peek", s: "O(n)" } },
    side: [{ t: "Last Stone Weight", slug: "last-stone-weight", d: "Easy" }, { t: "Kth Largest Element in a Stream", slug: "kth-largest-element-in-a-stream", d: "Easy" }, { t: "Take Gifts From the Richest Pile", slug: "take-gifts-from-the-richest-pile", d: "Easy" }],
  },

  { n: 78,
    goal: "Use a small heap to find the top k and to merge many sorted streams.",
    bug: { name: "Sort-It-All Sawfly", blurb: "Sorts a million items to look at three of them. Slow, sweaty and very proud." },
    lesson: [
      { h: "A bouncer with k places", p: "You want the 3 largest of a million numbers. Sorting works, but it orders 999,997 numbers nobody asked for.\n\nInstead keep a club with k places. A new number joins, and if the club is too full, the **smallest** member is thrown out. After the last number the k largest are left.\n\nWho do you look at each time? The weakest member. So the k **largest** need a **min**-heap: the one to evict must be on top.", key: "Top k largest: min-heap of size k. Top k smallest: max-heap of size k." },
      { h: "Top k in code", p: "Each number costs one push and at most one pop on a heap of size k. That is O(n log k) time and only O(k) memory, so it also works on a stream you cannot store. The top of the heap is the k-th largest.\n\nThis is where the C++ default bites: a plain `priority_queue<int>` would throw out the **largest** each time and keep the k smallest.", code: `vector<int> kLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();  // smallest out
    }
    vector<int> out;
    for (; !pq.empty(); pq.pop()) out.push_back(pq.top());
    return out;                   // out[0]: k-th largest
}
for (int x : kLargest({5, 2, 7, 3}, 2)) cout << x << " ";`, out: "5 7" },
      { h: "Merge k sorted lists", p: "Merging two lists compares two fronts. With k lists, keep the k fronts in a min-heap. Take the smallest, output it, and push the next item **from the same list**. The heap never holds more than k entries, so N items in total cost O(N log k).\n\nEach entry remembers where it came from: value, list, position. An `array` or `pair` compares its first element first, so the value decides.\n\nCopy the top before `pop()`. A reference to it would dangle.", code: `using Item = array<int, 3>;       // value, list, position
vector<int> mergeAll(const vector<vector<int>>& lists) {
    priority_queue<Item, vector<Item>, greater<Item>> pq;
    for (int i = 0; i < (int)lists.size(); i++)
        if (!lists[i].empty()) pq.push({lists[i][0], i, 0});
    vector<int> out;
    while (!pq.empty()) {
        auto [x, i, j] = pq.top();
        pq.pop();
        out.push_back(x);
        if (j + 1 < (int)lists[i].size())
            pq.push({lists[i][j + 1], i, j + 1});
    }
    return out;
}
for (int x : mergeAll({{1, 5}, {2, 3, 8}, {4}}))
    cout << x << " ";`, out: "1 2 3 4 5 8" },
      { h: "Two heaps for the median", p: "The median of a growing stream sits in the middle, so split the numbers in two halves. The lower half goes in a **max-heap** (`priority_queue<int>`), the upper half in a **min-heap** (with `greater<int>`). The two tops are the middle values.\n\nKeep the sizes equal, or let the lower half have one more. For an odd count the median is the top of the larger heap, for an even count the average of both tops. Divide by `2.0`, not by `2`, or int division cuts off the half. For large values write `lo.top() / 2.0 + hi.top() / 2.0`, because the sum of two ints can overflow. Adding a number is O(log n)." },
      { h: "Which tool when", p: "- k is small, or the data is a stream: heap of size k, O(n log k)\n- One question on a vector in memory: **quickselect**, O(n) on average. C++ has it as `nth_element`\n- You need everything in order: `sort`, O(n log n)\n- k sorted sources: heap of fronts, O(N log k)\n\nIf k is close to n, the heap has no advantage over sorting.", key: "The heap pays off when you need only the edge of the order, not all of it." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You keep the 5 largest numbers of a long stream. Which structure fits best?", o: ["A min-heap with 5 places", "A max-heap with 5 places", "A max-heap of all numbers", "A sorted vector of all numbers"], why: "You must find and evict the smallest of the five quickly, so it has to be on top." },
      { t: "mcq", d: 1, q: "You merge k sorted lists with a heap of fronts. How many entries does the heap hold at most?", o: ["k", "2", "k²", "All items of all lists"], why: "One front per list. The next item of a list enters only when its predecessor has left." },
      { t: "num", d: 1, q: "A min-heap keeps the 3 largest values. After the stream 4, 8, 1, 9, 6, which value is on top?", a: 6, why: "The three largest are 9, 8 and 6. The top of the min-heap is the smallest of them, the 3rd largest overall." },
      { t: "mcq", d: 1, q: "What does finding the k largest of n numbers with a heap of size k cost?", o: ["O(n log k)", "O(k log n)", "O(n log n)", "O(n · k)"], why: "Each of the n numbers does work on a heap of at most k + 1 entries, so log k each." },
      { t: "out", d: 2, q: "What does this print?", code: `priority_queue<int, vector<int>, greater<int>> pq;
for (int x : {5, 1, 8, 3, 9, 2}) {
    pq.push(x);
    if (pq.size() > 2) pq.pop();
}
cout << pq.top();`, o: ["8", "9", "1", "2"], why: "The two largest, 8 and 9, survive. The smaller one is on top of a min-heap. A plain `priority_queue<int>` would have kept 1 and 2." },
      { t: "bug", d: 2, q: "One step of merging sorted lists: takes the smallest item and pushes the next one of its list. Which line is wrong?", code: `using Item = array<int, 3>;   // value, list, position
using Heap = priority_queue<Item, vector<Item>, greater<>>;
int takeNext(Heap& pq, const vector<vector<int>>& ls) {
    auto [x, i, j] = pq.top();
    pq.pop();
    if (j + 1 < (int)ls[i].size())
        pq.push({ls[i][j], i, j + 1});
    return x;
}`, line: 7, fix: `        pq.push({ls[i][j + 1], i, j + 1});`, check: `vector<vector<int>> ls = {{1, 4}, {2, 3}, {9}};
Heap pq;
for (int i = 0; i < 3; i++) pq.push({ls[i][0], i, 0});
vector<int> got;
while (!pq.empty()) got.push_back(takeNext(pq, ls));
assert((got == vector<int>{1, 2, 3, 4, 9}));`, why: "The new entry must carry the value at its new position j + 1. Here the old value is pushed again." },
      { t: "order", d: 2, q: "`lo` is a max-heap with the lower half, `hi` a min-heap with the upper. lo may hold one more. Rebuild adding x. (`auto&` as a parameter: any type that fits.)", lines: ["void add(auto& lo, auto& hi, int x) {", "    lo.push(x);", "    hi.push(lo.top());", "    lo.pop();", "    if (hi.size() <= lo.size()) return;", "    lo.push(hi.top());", "    hi.pop();", "}"], check: `priority_queue<int> lo;
priority_queue<int, vector<int>, greater<int>> hi;
vector<double> got;
for (int x : {5, 2, 9, 7, 1}) {
    add(lo, hi, x);
    bool odd = lo.size() > hi.size();
    got.push_back(odd ? lo.top() : (lo.top() + hi.top()) / 2.0);
}
assert((got == vector<double>{5, 3.5, 5, 6, 5}));`, why: "x passes through lo, so the largest of the lower side moves to hi. If hi got too big, its smallest comes back. Always read `top()` before you `pop()`." },
      { t: "mcq", d: 2, q: "Now you want the k smallest numbers of a stream. Which heap, and what do you evict?", o: ["Max-heap of size k, evict the largest", "Min-heap of size k, evict the smallest", "Min-heap of size k, evict the largest", "Max-heap of size k, evict the smallest"], why: "The number to throw out is the largest of the current k, so it must be the one on top." },
      { t: "mcq", d: 3, q: "A vector fits in memory. You need its k-th largest value once and may reorder it. What has the best average time?", o: ["`nth_element`, O(n)", "Heap of size k, O(n log k)", "`sort`, O(n log n)", "Heap of all values, O(n + k log n)"], why: "`nth_element` is quickselect: it partitions like quick sort but follows only one side. n + n/2 + n/4 + ... is O(n) on average." },
      { t: "mcq", d: 3, q: "k sorted lists hold N items together. Scanning all fronts for each output costs O(N · k). What does the heap make of it?", o: ["O(N log k)", "O(N log N)", "O(k log N)", "O(N + k)"], why: "Still N outputs, but each costs O(log k) instead of O(k). O(N log N) would be throwing all together and sorting." },
    ],
    code: { title: "The First m Quacks", level: "Medium",
      prompt: "Every duck on the river has a rhythm, a pair `{start, step}`. It quacks first at minute `start`, then again every `step` minutes, for ever: `start`, `start + step`, `start + 2 * step`, ...\n\nGiven the vector `ducks` and a number `m`, return the minutes of the first `m` quacks on the river, in order. If two ducks quack in the same minute, that minute appears twice.\n\nIf there are no ducks, return `{}`. `step` is at least 1, and every minute fits in an int. Up to 30,000 ducks and m up to 400,000, so asking every duck before every quack is too slow.",
      sig: "vector<int> firstQuacks(vector<pair<int, int>>& ducks, int m)",
      tests: [{ args: [[[0, 5], [2, 3]], 6], out: [0, 2, 5, 5, 8, 10] }, { args: [[[7, 2]], 4], out: [7, 9, 11, 13] }, { args: [[[1, 10], [2, 10], [3, 10]], 5], out: [1, 2, 3, 11, 12] }, { args: [[], 3], out: [] }, { args: [[[4, 1], [0, 9]], 0], out: [] }, { args: [[[0, 1], [0, 1]], 5], out: [0, 0, 1, 1, 2] }, { args: [[[100, 1], [1, 60]], 4], out: [1, 61, 100, 101] }, { args: [[[-6, 4], [-5, 2], [3, 1]], 7], out: [-6, -5, -3, -2, -1, 1, 2] }],
      perf: { make: () => { const d = []; for (let i = 0; i < 30000; i++) d.push([(i * 37) % 5003, 1 + (i * 13) % 9973]); return [d, 400000]; }, hash: "1bpet5jvdbt", note: "30,000 ducks, 400,000 quacks. Scanning all ducks per quack is 12 billion checks.",
        slow: `vector<int> firstQuacks(vector<pair<int, int>>& ducks, int m) {
    vector<int> out;
    while (!ducks.empty() && (int)out.size() < m) {
        int best = 0;
        for (int i = 1; i < (int)ducks.size(); i++)
            if (ducks[i].first < ducks[best].first) best = i;
        out.push_back(ducks[best].first);
        ducks[best].first += ducks[best].second;
    }
    return out;
}` },
      hints: ["Each duck is an endless sorted list. Only its next quack matters.", "Put the next quack of every duck in a min-heap, together with its step. Pairs compare by their first element.", "Repeat m times: copy the top and pop it, add its time to the answer, then push time + step of the same duck."],
      sol: `using Quack = pair<int, int>;     // time, step
vector<int> firstQuacks(vector<pair<int, int>>& ducks,
                        int m) {
    // built from all ducks at once: O(k)
    priority_queue<Quack, vector<Quack>, greater<Quack>>
        pq(ducks.begin(), ducks.end());
    vector<int> out;
    while (!pq.empty() && (int)out.size() < m) {
        auto [time, step] = pq.top();
        pq.pop();
        out.push_back(time);
        pq.push({time + step, step});   // its next one
    }
    return out;
}`,
      cx: { t: "O(k + m log k) for k ducks", s: "O(k), without the output" } },
    side: [{ t: "K Closest Points to Origin", slug: "k-closest-points-to-origin", d: "Medium" }, { t: "Kth Smallest Element in a Sorted Matrix", slug: "kth-smallest-element-in-a-sorted-matrix", d: "Medium" }, { t: "Find K Pairs with Smallest Sums", slug: "find-k-pairs-with-smallest-sums", d: "Medium" }],
  },

  { n: 79,
    goal: "Store words letter by letter so that every shared beginning is stored once.",
    bug: { name: "Halfword Hopper", blurb: "Finds `car` inside `carpet` and swears you stored it. Never looks at the end mark." },
    lesson: [
      { h: "Words that share a path", p: "A **trie** (say \"try\") is a tree of letters. Each edge is one character, and the path from the root spells a beginning of a word. `car`, `cart` and `cat` share the path c, a and split only after that.\n\nFor lowercase words a node has 26 places for children, and `c - 'a'` turns a letter into its place: 'a' is 0, 'b' is 1. The node does not need to store its word: the way to it **is** the word.", key: "In a trie, a node stands for a prefix, and the path spells it." },
      { h: "Insert and search", p: "Both walk one step per letter. Insert creates missing nodes on the way, search gives up at the first missing one. At the end of a word, insert leaves an **end mark**.\n\nTwo C++ details. The `= {}` sets all 26 pointers to `nullptr`. Without it they hold garbage. And `Node*&` is a reference to the pointer **inside** the parent, so assigning to `child` really hangs the new node there.", code: `struct Node {
    Node* next[26] = {};          // 26 times nullptr
    bool end = false;
};
void insert(Node* t, const string& word) {
    for (char c : word) {
        Node*& child = t->next[c - 'a'];
        if (!child) child = new Node;
        t = child;
    }
    t->end = true;                // a word ends here
}
bool search(Node* t, const string& word) {
    for (char c : word) {
        t = t->next[c - 'a'];
        if (!t) return false;
    }
    return t->end;
}
Node root;
insert(&root, "cart");
cout << search(&root, "cart") << search(&root, "car");`, out: "10" },
      { h: "Why the end mark matters", p: "Store only `carpet` and search for `car`. The walk succeeds, because c, a and r are there. But nobody stored `car`.\n\nThe end mark tells a **word** from a mere **prefix**. A search needs it, a question like \"does any word start with `car`?\" does not. A word can also end in the middle of a path: with `car` and `carpet` stored, the node for `car` has the mark and still has children.", key: "Search checks the end mark, starts-with does not." },
      { h: "What it costs, and when to use it", p: "Every operation takes O(L) for a word of length L, no matter how many words are stored. An `unordered_set` looks up whole words just as fast and uses less memory: a trie node carries 26 pointers, most of them empty. A `map<char, Node*>` per node saves space when letters are many and children few.\n\nThe trie wins as soon as **prefixes** matter: autocomplete, \"how many words start with\", the longest stored prefix of a text. In a hash set, words with the same beginning are scattered. In a trie they hang below one node." },
      { h: "Store more on the nodes", p: "A node stands for all words below it, so it is a good place for a summary: a counter, the best word so far, three suggestions. Update it while you insert, and a prefix question becomes one short walk.", code: `struct Node {
    Node* next[26] = {};
    int count = 0;                // words that pass here
};
void insert(Node* t, const string& word) {
    for (char c : word) {
        Node*& child = t->next[c - 'a'];
        if (!child) child = new Node;
        t = child;
        t->count++;
    }
}
int countPrefix(Node* t, const string& prefix) {
    for (char c : prefix) {
        t = t->next[c - 'a'];
        if (!t) return 0;
    }
    return t->count;              // prefix not empty
}
Node root;
for (string w : {"car", "cart", "cow"}) insert(&root, w);
cout << countPrefix(&root, "ca");`, out: "2" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does one edge of a trie stand for?", o: ["One character", "One whole word", "One hash bucket", "One word count"], why: "The characters along the path from the root spell a prefix." },
      { t: "num", d: 1, q: "You insert `tea`, `ten` and `to` into an empty trie. How many nodes are there besides the root?", a: 5, why: "t, te, tea, ten and to. The shared beginnings t and te are stored once." },
      { t: "mcq", d: 1, q: "Only `cart` is stored. You search for `car` and the walk succeeds. What decides the result?", o: ["Whether the last node has an end mark", "Whether the last node has children", "Whether the root has a child `c`", "How deep the last node is"], why: "The end mark says that a word stops here. Without it `car` is only a prefix." },
      { t: "mcq", d: 1, q: "A trie holds n words. What does looking up one word of length L cost?", o: ["O(L)", "O(n)", "O(L · n)", "O(L + n)"], why: "One step per letter. The number of stored words does not matter." },
      { t: "out", d: 2, q: "Every word ends with the mark `!`. What does this print?", code: `struct Node { map<char, Node*> next; };
Node root;
for (string w : {"dog!", "do!", "cat!"}) {
    Node* t = &root;
    for (char c : w) {
        if (!t->next[c]) t->next[c] = new Node;
        t = t->next[c];
    }
}
Node* o = root.next['d']->next['o'];
for (auto& [c, child] : o->next) cout << c;`, o: ["!g", "g", "!", "dog"], why: "At the node for `do` a word ends, so the mark is there, and `dog` continues with g. A `map` visits its keys in order, and `!` comes before the letters." },
      { t: "bug", d: 2, q: "Should tell whether exactly this word was inserted; insert sets `end` on the last node. Which line is wrong?", code: `struct Node { Node* next[26] = {}; bool end = false; };
bool search(Node* t, const string& word) {
    for (char c : word) {
        t = t->next[c - 'a'];
        if (!t) return false;
    }
    return true;
}`, line: 7, fix: `    return t->end;`, check: `Node n[5];
string w = "cart";
for (int i = 0; i < 4; i++) n[i].next[w[i] - 'a'] = &n[i + 1];
n[4].end = true;
assert(search(n, "cart"));
assert(!search(n, "car"));
assert(!search(n, "cat"));`, why: "Reaching the last letter only proves that the word is a prefix of something. The end mark proves that it was stored." },
      { t: "order", d: 2, q: "Rebuild the insert for a trie whose nodes keep their children in a `map`.", lines: ["struct Node { map<char, Node*> next; bool end = false; };", "void insert(Node* t, const string& word) {", "    for (char c : word) {", "        if (!t->next[c]) t->next[c] = new Node;", "        t = t->next[c];", "    }", "    t->end = true;", "}"], check: `Node root;
insert(&root, "at");
insert(&root, "a");
insert(&root, "go");
Node* a = root.next['a'];
assert(a->end && a->next['t']->end);
assert(!root.end && !root.next['g']->end);`, why: "Create the child if it is missing, then step into it. The mark is set once, after the last letter." },
      { t: "multi", d: 2, q: "Which questions does a trie answer much better than an `unordered_set` of the same words? Pick all.", o: ["How many words start with `qua`?", "Which words start with `be`?", "Is the word `bee` stored?", "How many words are stored?"], n: 2, why: "Prefix questions need all words with one beginning together. For whole words and totals a hash set is already fast." },
      { t: "mcq", d: 3, q: "In a search pattern, `.` matches any one letter. What should the trie search do at a `.`?", o: ["Try every child, succeed if any does", "Follow the child with the most words", "Stay at the node and skip the letter", "Return true, since anything matches"], why: "Each child could be the right letter, so this step branches. The rest of the pattern still has to match below." },
      { t: "mcq", d: 3, q: "You look for 10,000 words in a letter grid. Why is a trie better than one search per word?", o: ["One walk tests all words with that prefix", "It makes backtracking unnecessary", "It finds the letter positions in O(1)", "It stops two words sharing a cell"], why: "Walk the grid and the trie together: a dead end in the trie rules out every word at once. Backtracking is still needed." },
    ],
    code: { title: "Shortest Calls", level: "Medium",
      prompt: "Mother duck is tired of calling full names. For every name in `names` find the shortest **prefix** that no other name in the list starts with. If there is no such prefix, because the whole name is the beginning of another one, use the full name.\n\nReturn the calls in the same order as the names. The names are distinct, not empty, and use lowercase letters.\n\nExample: for `dilly`, `dally` and `dot` the calls are `di`, `da` and `do`.\n\nUp to 100,000 names, so comparing every pair is too slow.",
      sig: "vector<string> shortestCalls(vector<string>& names)",
      tests: [{ args: [["dilly", "dally", "dot"]], out: ["di", "da", "do"] }, { args: [["quack", "quaint", "mo"]], out: ["quac", "quai", "m"] }, { args: [["ann", "anna", "bo"]], out: ["ann", "anna", "b"] }, { args: [[]], out: [] }, { args: [["solo"]], out: ["s"] }, { args: [["a", "b", "c"]], out: ["a", "b", "c"] }, { args: [["a", "ab", "abc", "abcd"]], out: ["a", "ab", "abc", "abcd"] }, { args: [["heron", "swan", "swift", "swirl"]], out: ["h", "swa", "swif", "swir"] }, { args: [["pip", "pop", "pup", "pep", "pap"]], out: ["pi", "po", "pu", "pe", "pa"] }],
      perf: { make: () => { const a = [], s = "bcdfghjklmnpqrstv"; for (let i = 0; i < 100000; i++) { let x = (i * 7919) % 1419857, w = ""; for (let k = 0; k < 5; k++) { w += s[x % 17]; x = Math.floor(x / 17); } a.push(w); } return [a]; }, hash: "mlpbmla7xz", note: "100,000 names. Comparing every pair is 10 billion comparisons.",
        slow: `vector<string> shortestCalls(vector<string>& names) {
    vector<string> calls;
    int n = names.size();
    for (int i = 0; i < n; i++) {
        size_t len = 0;           // longest shared beginning
        for (int j = 0; j < n; j++) {
            if (i == j) continue;
            size_t k = 0;
            while (k < names[i].size() && k < names[j].size() &&
                   names[i][k] == names[j][k]) k++;
            len = max(len, k);
        }
        calls.push_back(names[i].substr(0, len + 1));
    }
    return calls;
}` },
      hints: ["For one name, try its prefixes from short to long. What do you need to know about each prefix?", "Count how many names pass through each prefix. A trie node is a good place for that counter.", "Insert all names and add 1 to every node on the way. Then walk each name again and stop at the first node with count 1. If there is none, use the full name."],
      sol: `struct Node {
    Node* next[26] = {};
    int count = 0;                // names that pass here
};
vector<string> shortestCalls(vector<string>& names) {
    Node root;
    for (const string& name : names) {
        Node* t = &root;
        for (char c : name) {
            Node*& child = t->next[c - 'a'];
            if (!child) child = new Node;
            t = child;
            t->count++;
        }
    }
    vector<string> calls;
    for (const string& name : names) {
        Node* t = &root;
        int len = 0;
        while (len < (int)name.size()) {
            t = t->next[name[len] - 'a'];
            len++;
            if (t->count == 1) break;   // only this name
        }
        calls.push_back(name.substr(0, len));
    }
    return calls;
}`,
      cx: { t: "O(total letters)", s: "O(total letters)" } },
    side: [{ t: "Implement Trie (Prefix Tree)", slug: "implement-trie-prefix-tree", d: "Medium" }, { t: "Design Add and Search Words Data Structure", slug: "design-add-and-search-words-data-structure", d: "Medium" }, { t: "Replace Words", slug: "replace-words", d: "Medium" }],
  },

  { n: 80,
    goal: "Read the question, pick the right tree, and take the crown.",
    bug: { name: "The Antler King", blurb: "Every antler splits in two, and every tip dares you to pick the wrong branch." },
    lesson: [
      { h: "Field notes: which walk?", p: "Ask what a node needs before it can do its work.\n\n- Something from its **ancestors** (range, depth, path so far): pass it down as an argument, preorder style\n- Something from its **children** (size, height, best arm): return it, postorder style\n- Rows, nearest, widest: level order with a `queue`\n- Sorted order in a BST: inorder\n\nIf the answer is a path that bends, return one arm and record the bend in an `int& best`.", key: "Down as arguments, up as return values, sideways with a queue." },
      { h: "Field notes: BST or heap?", p: "Both are trees with an order, but they answer different questions.\n\n- **BST**: find any key, the next larger one, a range. O(h), so it needs balance. In C++ use `set` or `map`\n- **Heap**: only the smallest or largest, again and again, while items arrive. O(log n), always. In C++ use `priority_queue`, and remember that the largest is on top\n\nA heap cannot search for a value quickly. A `set` can give its minimum with `*s.begin()`, but does more work per insert. Signal words for the heap: top k, next event, merge, median." },
      { h: "Field notes: when it is a trie", p: "Words plus the word **prefix** (starts with, autocomplete, shortest unique beginning, many words against a letter grid) means trie. For whole words alone, use an `unordered_set`.\n\nBefore you code any tree problem, say three things aloud: what `nullptr` returns, what one node returns, and how two answers combine. Then check a tree with one long side. That is where most bugs live, and where recursion gets deep.", key: "Empty tree, single node, one-sided tree: test these three first." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You print a folder tree, each folder before its contents. Which walk is that?", o: ["Preorder", "Inorder", "Postorder", "Level order"], why: "The parent comes first, then everything inside it. Postorder would be right for adding up folder sizes." },
      { t: "mcq", d: 1, q: "Tasks keep arriving, and you always need the most urgent one next. Which structure fits?", o: ["`priority_queue`", "`unordered_map`", "A sorted vector", "A trie"], why: "A heap gives the extreme item with O(log n) per change. A sorted vector needs O(n) for an insert." },
      { t: "num", d: 1, q: "A heap is stored in a vector from index 0. What is the index of the left child of index 6?", a: 13, why: "2 · 6 + 1 = 13, and the right child is at 14." },
      { t: "mcq", d: 1, q: "Which walk of a tree must be strictly rising if the tree is a BST with distinct keys?", o: ["Inorder", "Preorder", "Postorder", "Level order"], why: "Inorder lists the smaller subtree, the node, then the larger subtree." },
      { t: "mcq", d: 1, q: "Which structure stores the shared beginning of `quack` and `quaint` only once?", o: ["A trie", "A hash set", "A min-heap", "A sorted vector"], why: "Both words follow the same path q, u, a and split after it." },
      { t: "bug", d: 2, q: "Should return the number of nodes on the shortest way from the root to a leaf. Which line is wrong?", code: `int minDepth(TreeNode* t) {
    if (!t) return 0;
    int a = minDepth(t->left);
    int b = minDepth(t->right);
    return 1 + min(a, b);
}`, line: 5, fix: `    return 1 + (a && b ? min(a, b) : max(a, b));`, check: `TreeNode a, b, c(0, &a), d(0, &b, &c), e(0, nullptr, &d);
assert(minDepth(&a) == 1);
assert(minDepth(&c) == 2);
assert(minDepth(&d) == 2);
assert(minDepth(&e) == 3);`, why: "A missing child has depth 0, but it is not a leaf. With one child you must take the side that exists." },
      { t: "bug", d: 2, q: "Should return the k largest values in rising order. Which line is wrong?", code: `vector<int> kLargest(const vector<int>& a, int k) {
    priority_queue<int> pq;
    for (int x : a) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    vector<int> out;
    for (; !pq.empty(); pq.pop()) out.push_back(pq.top());
    return out;
}`, line: 2, fix: `    priority_queue<int, vector<int>, greater<int>> pq;`, check: `assert((kLargest({4, 1, 7, 3}, 2) == vector<int>{4, 7}));
assert((kLargest({5}, 1) == vector<int>{5}));`, why: "The plain `priority_queue` has the largest on top, so it throws out the best values. To evict the weakest you need a min-heap." },
      { t: "num", d: 2, q: "Each list is the insertion order of a BST. What does this print?", code: `int h(const vector<int>& keys) {
    if (keys.empty()) return 0;
    vector<int> lo, hi;
    for (int k : keys) {
        if (k < keys[0]) lo.push_back(k);
        if (k > keys[0]) hi.push_back(k);
    }
    return 1 + max(h(lo), h(hi));
}
cout << h({6, 2, 9, 1, 4, 5});`, a: 4, run: true, why: "The first key is the root, the rest splits into both sides. The longest way down is 6, 2, 4, 5." },
      { t: "out", d: 2, q: "What does this print?", code: `priority_queue<pair<int, char>> pq;
pq.push({2, 'b'});
pq.push({1, 'z'});
pq.push({2, 'a'});
for (; !pq.empty(); pq.pop())
    cout << pq.top().second;`, o: ["baz", "zab", "abz", "zba"], why: "The largest pair comes first. Pairs compare by `first`, and the tie between the two 2s is broken by `second`, so b comes before a." },
      { t: "order", d: 2, q: "Rebuild a function that turns the sorted part a[lo], ..., a[hi - 1] into a balanced BST.", lines: ["TreeNode* build(const vector<int>& a, int lo, int hi) {", "    if (lo >= hi) return nullptr;", "    int m = lo + (hi - lo) / 2, key = a[m];", "    TreeNode* l = build(a, lo, m);", "    return new TreeNode(key, l, build(a, m + 1, hi));", "}"], check: `assert(!build({}, 0, 0));
TreeNode* t = build({1, 2, 3}, 0, 3);
assert(t->val == 2 && t->left->val == 1 && t->right->val == 3);
TreeNode* u = build({5, 8}, 0, 2);
assert(u->val == 8 && u->left->val == 5 && !u->right);`, why: "The middle becomes the root, so both sides get about half of the keys and the height stays near log2(n). The empty part must be caught before `a[m]` is read." },
      { t: "multi", d: 2, q: "n items each. Which of these take O(log n) in the worst case? Pick all.", o: ["Popping the top of a min-heap", "Finding a key in a balanced BST", "Finding a given value in a min-heap", "Finding the maximum of a min-heap"], n: 2, why: "A heap does not say which side a value is on, so searching it means looking at O(n) items. Its maximum can be in any leaf." },
      { t: "mcq", d: 3, q: "You only have the preorder of a BST with distinct keys. Can you rebuild the tree?", o: ["Yes, sorting it gives the inorder", "No, two BSTs can share a preorder", "Only if the tree is balanced", "Only with the postorder as well"], why: "The inorder of a BST is its sorted keys, and preorder plus inorder describe exactly one tree." },
      { t: "num", d: 3, q: "Two median heaps: the lower half has 4 values with top 7, the upper half 4 values with top 12. You add 10. What is the median now?", a: 10, why: "10 lies between 7 and 12, so of the nine sorted values it is the fifth, the one in the middle." },
      { t: "num", d: 3, q: "A heap of 50 values is stored in indices 0 to 49. What is the largest index that still has a child?", a: 24, why: "It is the parent of the last item: (49 - 1) / 2 = 24. Building a heap starts sifting down there." },
      { t: "mcq", d: 3, q: "Autocomplete must show the 3 most played songs for any prefix right away. What do you store?", o: ["The top 3 on every trie node", "Each song only on its last trie node", "One big heap of all songs", "One list of all songs sorted by plays"], why: "Then a query is one short walk. The other choices have to look through many songs for each prefix." },
      { t: "num", d: 3, q: "What does this print?", code: `int best = INT_MIN;
int f(TreeNode* t) {
    if (!t) return 0;
    int a = max(0, f(t->left)), b = max(0, f(t->right));
    best = max(best, t->val + a + b);
    return t->val + max(a, b);
}
TreeNode a(6), b(3), c(4, &a, &b), d(2), root(-5, &c, &d);
f(&root);
cout << best;`, a: 13, run: true, why: "The best path bends at 4: 6 + 4 + 3 = 13. Through the root it would be 6 + 4 - 5 + 2 = 7." },
    ],
    code: { title: "Songs of the Mangrove", level: "Hard",
      prompt: "The Antler King only steps aside for a duck that can guess his song. Build the suggestion box.\n\n`songs` holds distinct lowercase titles, and `plays[i]` says how often `songs[i]` was played. For every string in `prefixes` return up to `k` songs that start with it:\n\n- more plays first\n- equal plays: alphabetical order\n\nReturn one vector of songs per prefix. If nothing matches, that vector is empty. The empty prefix `\"\"` matches every song. `k` is at least 1.\n\nUp to 50,000 songs and 100,000 prefixes: looking at all songs for every prefix is too slow.",
      sig: "vector<vector<string>> suggest(vector<string>& songs, vector<int>& plays, vector<string>& prefixes, int k)",
      tests: [
        { args: [["moss", "moon", "mud", "reed"], [5, 9, 7, 1], ["mo", "m", "r"], 2], out: [["moon", "moss"], ["moon", "mud"], ["reed"]] },
        { args: [["bee", "beetle", "bat"], [3, 3, 3], ["b", "bee", "bees"], 3], out: [["bat", "bee", "beetle"], ["bee", "beetle"], []] },
        { args: [["dusk", "dawn"], [1, 2], [""], 1], out: [["dawn"]] },
        { args: [[], [], ["a", ""], 2], out: [[], []] },
        { args: [["a"], [0], [], 1], out: [] },
        { args: [["a", "ab", "abc", "abcd"], [1, 2, 3, 4], ["a", "ab", "abc", "abcd", "abcde"], 2], out: [["abcd", "abc"], ["abcd", "abc"], ["abcd", "abc"], ["abcd"], []] },
        { args: [["fern", "fig", "fen", "fog"], [4, 8, 4, 8], ["f", "fe", "fo", "g"], 10], out: [["fig", "fog", "fen", "fern"], ["fen", "fern"], ["fog"], []] },
        { args: [["owl", "oak", "otter"], [10, 100, 9], ["o", "o"], 2], out: [["oak", "owl"], ["oak", "owl"]] },
      ],
      perf: { make: () => { const songs = [], plays = [], pre = [], s = "aeioubdgkl"; for (let i = 0; i < 50000; i++) { let x = i, w = ""; for (let k = 0; k < 5; k++) { w += s[x % 10]; x = Math.floor(x / 10); } songs.push(w); plays.push((i * 7919) % 1000); } for (let i = 0; i < 100000; i++) pre.push(songs[(i * 31) % 50000].slice(0, 1 + (i % 4))); return [songs, plays, pre, 5]; }, hash: "xd0fsa4lmx", note: "50,000 songs, 100,000 prefixes. Scanning every song for every prefix is 5 billion checks.",
        slow: `vector<vector<string>> suggest(vector<string>& songs, vector<int>& plays, vector<string>& prefixes, int k) {
    vector<vector<string>> out;
    for (auto& p : prefixes) {
        vector<pair<int, string>> hit;
        for (int i = 0; i < (int)songs.size(); i++)
            if (songs[i].starts_with(p)) hit.push_back({-plays[i], songs[i]});
        sort(hit.begin(), hit.end());
        out.push_back({});
        for (int i = 0; i < min(k, (int)hit.size()); i++) out.back().push_back(hit[i].second);
    }
    return out;
}` },
      hints: ["A trie node stands for all songs with that prefix. What could you store on it so that a query is only a short walk?", "Each node needs at most k songs. In which order should you insert the songs so that the first k to pass a node are the right ones?", "Sort the song numbers by plays (high to low), then by title. Insert them in that order and add the number to each node on its way while the node has fewer than k. A query walks its prefix and returns the songs it finds there."],
      sol: `struct Node {
    Node* next[26] = {};
    vector<int> top;              // best songs, at most k
};
vector<vector<string>> suggest(vector<string>& songs,
    vector<int>& plays, vector<string>& prefixes, int k) {
    vector<int> order(songs.size());
    iota(order.begin(), order.end(), 0);   // 0, 1, 2, ...
    sort(order.begin(), order.end(), [&](int a, int b) {
        if (plays[a] != plays[b])
            return plays[a] > plays[b];
        return songs[a] < songs[b];
    });
    Node root;
    for (int i : order) {         // best songs come first
        Node* t = &root;
        if ((int)t->top.size() < k) t->top.push_back(i);
        for (char c : songs[i]) {
            Node*& child = t->next[c - 'a'];
            if (!child) child = new Node;
            t = child;
            if ((int)t->top.size() < k) t->top.push_back(i);
        }
    }
    vector<vector<string>> out;
    for (const string& prefix : prefixes) {
        Node* t = &root;
        for (char c : prefix)
            if (t) t = t->next[c - 'a'];
        out.push_back({});
        if (!t) continue;       // no song starts like this
        for (int i : t->top) out.back().push_back(songs[i]);
    }
    return out;
}`,
      cx: { t: "O(n log n + letters)", s: "O(letters · k) at most" } },
    side: [{ t: "Binary Tree Maximum Path Sum", slug: "binary-tree-maximum-path-sum", d: "Hard" }, { t: "Serialize and Deserialize Binary Tree", slug: "serialize-and-deserialize-binary-tree", d: "Hard" }, { t: "Find Median from Data Stream", slug: "find-median-from-data-stream", d: "Hard" }],
  },
]);
