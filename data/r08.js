// Region 8: Heaproot Mangroves. Trees, heaps and tries (levels 71-80).
Q.levels(8, [
  { n: 71,
    goal: "Name every part of a tree, then measure one with a few lines of recursion.",
    bug: { name: "Null Leafhopper", blurb: "Hops off the end of a leaf and asks None for its children. Crashes every time." },
    lesson: [
      { h: "A list that branches", p: "In a linked list each node points to one next node. In a **binary tree** each node points to up to two: a left child and a right child.\n\n- The **root** is the top node, the only one without a parent\n- A **leaf** has no children\n- A **subtree** is any node together with everything below it\n\nEvery node except the root hangs from exactly one parent, so a tree with n nodes always has n - 1 edges." },
      { h: "Depth goes down, height comes up", p: "**Depth** is how far a node is from the root: the root has depth 0, its children 1.\n\n**Height** is how far a node is from its deepest leaf: a leaf has height 0. The height of a tree is the height of its root.\n\nHere both are counted in edges. Some problems, including LeetCode's \"maximum depth\", count nodes instead, which gives one more. Always check which one is meant.", key: "Depth is measured from the root, height from the deepest leaf." },
      { h: "A node in code", p: "A node is a small object with a value and two links. A missing child is simply `None` (Python) or `null` (JavaScript). An empty tree is `None` too, so your function must survive being handed nothing at all.", code: { py: `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

#      8
#     / \\
#    3   10
root = TreeNode(8, TreeNode(3), TreeNode(10))`, js: `class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}
//      8
//     / \\
//    3   10
const root = new TreeNode(8, new TreeNode(3), new TreeNode(10));` } },
      { h: "Every subtree is a tree", p: "This is why recursion fits trees so well. To measure a tree, ask both children for their answer and combine them.\n\nThe base case is the empty tree, not the leaf. If you treat `None` as a real, tiny tree, leaves need no special care.", code: { py: `def size(node):
    if node is None:       # the empty tree
        return 0
    return 1 + size(node.left) + size(node.right)

def height(node):          # in edges
    if node is None:
        return -1          # so that a leaf gets 0
    return 1 + max(height(node.left), height(node.right))`, js: `function size(node) {
  if (node === null) return 0;     // the empty tree
  return 1 + size(node.left) + size(node.right);
}
function height(node) {            // in edges
  if (node === null) return -1;    // so that a leaf gets 0
  return 1 + Math.max(height(node.left), height(node.right));
}` }, key: "Answer for the empty tree first, then combine the two children." },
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
      { t: "out", d: 2, q: "Each tree is (value, left, right). What does this print?", code: `def f(t):
    if t is None:
        return 0
    return 1 + max(f(t[1]), f(t[2]))
a = (4, None, (9, None, None))
b = (2, a, None)
print(f((1, b, (3, None, None))))`, o: ["4", "3", "5", "2"], why: "f counts the nodes on the longest way down: 1, 2, 4, 9. Counted in edges the same height would be 3." },
      { t: "bug", d: 2, q: "Should count the leaves. Which line is wrong?", code: `def leaves(t):
    if t is None:
        return 0
    if not t.left or not t.right:
        return 1
    return leaves(t.left) + leaves(t.right)`, line: 4, fix: `    if not t.left and not t.right:`, check: `class N:
    def __init__(s, l=None, r=None): s.left, s.right = l, r
assert leaves(None) == 0
assert leaves(N()) == 1
assert leaves(N(N(N(), N()))) == 2`, why: "A leaf is missing both children. With `or`, a node with one child counts as a leaf and everything below it is ignored." },
      { t: "order", d: 2, q: "Rebuild a function that adds up the depths of all nodes. It is called with d = 0.", lines: ["def depth_sum(t, d):", "    if t is None:", "        return 0", "    total = d + depth_sum(t.left, d + 1)", "    total += depth_sum(t.right, d + 1)", "    return total"], check: `class N:
    def __init__(s, l=None, r=None): s.left, s.right = l, r
assert depth_sum(None, 0) == 0
assert depth_sum(N(N(), N(N(), N(N()))), 0) == 1 + 1 + 2 + 2 + 3`, why: "The base case guards the empty tree, then the total is started before it is added to. The depth travels down as an argument." },
      { t: "multi", d: 2, q: "Which facts are true for every non-empty binary tree? Pick all.", o: ["Every node except the root has one parent", "One simple path joins any two nodes", "Every node has either 0 or 2 children", "The left child holds a smaller value"], n: 2, why: "One parent each and one path between any two nodes come from being a tree. The other two are extra rules for special trees." },
      { t: "mcq", d: 3, q: "A binary tree has 1,000 nodes. What is its smallest possible height, in edges?", o: ["9", "10", "31", "499"], why: "Nine full rows hold only 511 nodes, ten rows hold up to 1,023. Ten rows are nine edges apart." },
      { t: "num", d: 3, q: "In a binary tree exactly 8 nodes have two children. How many leaves does it have?", a: 9, why: "Leaves always number one more than the two-child nodes: each such node splits one branch into two. One-child nodes change nothing." },
    ],
    code: { title: "Measure the Mangrove", level: "Easy",
      prompt: "The duck wants to know how big a mangrove is before it nests in one. Given the `root` of a binary tree, return a list `[nodes, leaves, height]`:\n\n- `nodes`: how many nodes the tree has\n- `leaves`: how many of them have no children\n- `height`: edges on the longest way from the root down to a leaf\n\nAn empty tree gives `[0, 0, -1]`. Up to 10,000 nodes.",
      fn: "measure", args: ["root"], types: ["tree"],
      tests: [{ args: [[8, 3, 10, 1, 6]], out: [5, 3, 2] }, { args: [[7]], out: [1, 1, 0] }, { args: [[]], out: [0, 0, -1] }, { args: [[1, 2, null, 3, null, 4]], out: [4, 1, 3] }, { args: [[5, null, 6, null, 7]], out: [3, 1, 2] }, { args: [[1, 2, 3, 4, 5, 6, 7]], out: [7, 4, 2] }, { args: [[1, 1, 1, null, 1, 1]], out: [5, 2, 2] }, { args: [[0, -1, -2, -3, null, null, -4, -5]], out: [6, 2, 3] }],
      hints: ["What are the three numbers for an empty tree? Start there.", "If you had the three numbers for the left and right subtree, how would you get them for the whole tree?", "nodes = left + right + 1, height = 1 + the larger height, leaves = left + right, except that a single node is itself one leaf."],
      sol: { py: `def measure(root):
    if root is None:
        return [0, 0, -1]
    left_nodes, left_leaves, left_height = measure(root.left)
    right_nodes, right_leaves, right_height = measure(root.right)
    nodes = left_nodes + right_nodes + 1
    leaves = 1 if nodes == 1 else left_leaves + right_leaves
    return [nodes, leaves, 1 + max(left_height, right_height)]`, js: `function measure(root) {
  if (root === null) return [0, 0, -1];
  const [leftNodes, leftLeaves, leftHeight] = measure(root.left);
  const [rightNodes, rightLeaves, rightHeight] = measure(root.right);
  const nodes = leftNodes + rightNodes + 1;
  const leaves = nodes === 1 ? 1 : leftLeaves + rightLeaves;
  return [nodes, leaves, 1 + Math.max(leftHeight, rightHeight)];
}` },
      cx: { t: "O(n)", s: "O(h), the height of the tree" } },
    side: [{ t: "Same Tree", slug: "same-tree", d: "Easy" }, { t: "Invert Binary Tree", slug: "invert-binary-tree", d: "Easy" }, { t: "Leaf-Similar Trees", slug: "leaf-similar-trees", d: "Easy" }],
  },

  { n: 72,
    goal: "Walk a tree in three orders and know which job each order is for.",
    bug: { name: "Out-of-Order Earwig", blurb: "Greets the parent at the wrong moment, then swears the output is sorted." },
    lesson: [
      { h: "Three moments to say hello", p: "A depth-first walk does three things at each node: go left, go right, and **visit** the node itself. Left always comes before right. The only choice is when to visit.\n\n- **Preorder**: node, left, right\n- **Inorder**: left, node, right\n- **Postorder**: left, right, node\n\nThe name tells you where the node goes: before, between or after its subtrees.", key: "Pre, in and post say when the node is visited, compared with its two subtrees." },
      { h: "One walk, one line moves", p: "The recursion is the same for all three. Only the position of the visit line changes. Every node is entered once, so a full walk costs O(n) time. The call stack holds one frame per level, so it needs O(h) space for height h.", code: { py: `def inorder(node, out):
    if node is None:
        return out
    # preorder:  out.append(node.val) here
    inorder(node.left, out)
    out.append(node.val)       # inorder
    inorder(node.right, out)
    # postorder: out.append(node.val) here
    return out`, js: `function inorder(node, out = []) {
  if (node === null) return out;
  // preorder:  out.push(node.val) here
  inorder(node.left, out);
  out.push(node.val);          // inorder
  inorder(node.right, out);
  // postorder: out.push(node.val) here
  return out;
}` } },
      { h: "What each order is good for", p: "Pick the order by asking what a node needs before it can do its work.\n\n- **Preorder** when the parent comes first: copying a tree, printing folders, passing something down\n- **Inorder** when left-to-right order matters: in a binary search tree it gives sorted values\n- **Postorder** when the children come first: sizes, heights, deleting a tree\n\nMost \"combine the answers of both children\" recursions are postorder, even if nobody calls them that." },
      { h: "The same walk with your own stack", p: "Recursion borrows the call stack. On a tree that is one long chain, that stack can overflow. You can keep the stack yourself.\n\nFor inorder: slide left as far as you can, stacking every node you pass. Pop one, visit it, then step to its right child and slide again.", code: { py: `def inorder(root):
    out, stack = [], []
    node = root
    while node or stack:
        while node:              # slide left
            stack.append(node)
            node = node.left
        node = stack.pop()       # nothing left of it now
        out.append(node.val)
        node = node.right
    return out`, js: `function inorder(root) {
  const out = [], stack = [];
  let node = root;
  while (node || stack.length) {
    while (node) {               // slide left
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();          // nothing left of it now
    out.push(node.val);
    node = node.right;
  }
  return out;
}` } },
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
      { t: "out", d: 2, q: "Each tree is (letter, left, right). What does this print?", code: `def go(t):
    if not t:
        return ""
    v, l, r = t
    return go(l) + v + go(r)
a = ("A", None, ("C", None, None))
print(go(("M", a, ("Z", None, None))))`, o: ["ACMZ", "MACZ", "CAZM", "CAMZ"], why: "The letter is placed between the two sides, so this is inorder. A has no left child, so A comes before its right child C." },
      { t: "bug", d: 2, q: "Inorder with an explicit stack. It stops too early. Which line is wrong?", code: `def inorder(t):
    out, st = [], []
    while t:
        while t:
            st.append(t); t = t.left
        t = st.pop()
        out.append(t.val)
        t = t.right
    return out`, line: 3, fix: `    while t or st:`, check: `class N:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
assert inorder(None) == []
assert inorder(N(2, N(1), N(3))) == [1, 2, 3]
assert inorder(N(5, N(2, None, N(3)), N(9))) == [2, 3, 5, 9]`, why: "After a node without a right child, `t` is None but ancestors still wait on the stack. The walk ends only when both are empty." },
      { t: "order", d: 2, q: "Rebuild a postorder walk that collects values in out.", lines: ["def postorder(t, out):", "    if t is None:", "        return out", "    postorder(t.left, out)", "    postorder(t.right, out)", "    out.append(t.val)", "    return out"], check: `class N:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
assert postorder(None, []) == []
assert postorder(N(1, N(2, N(4), N(5)), N(3)), []) == [4, 5, 2, 3, 1]`, why: "Left, right, then the node. Swapping the two calls would give a mirrored walk." },
      { t: "num", d: 2, q: "Preorder is 7 3 1 5 9 and inorder is 1 3 5 7 9. How many nodes are in the root's left subtree?", a: 3, why: "The root is 7, the first preorder value. In the inorder list 1, 3 and 5 stand to its left." },
      { t: "mcq", d: 3, q: "All values are distinct. Which two walks can still belong to two different trees?", o: ["Preorder and postorder", "Preorder and inorder", "Inorder and postorder", "Inorder and level order"], why: "Root A with child B gives AB and BA whether B is a left or a right child. Inorder is the walk that tells left from right." },
      { t: "num", d: 3, q: "Preorder is 5 2 1 3 8 6 and inorder is 1 2 3 5 6 8. Which value is fourth in postorder?", a: 6, why: "Root 5 has left subtree 2 (1, 3) and right subtree 8 with left child 6. Postorder: 1 3 2 6 8 5." },
    ],
    code: { title: "Down the Long Vine", level: "Medium",
      prompt: "Return the values of a binary tree in **inorder**: left subtree, node, right subtree.\n\nThe catch: a mangrove vine can be one single chain of 50,000 nodes. A recursive walk goes one call deeper for each node and overflows the call stack. Keep your own stack instead.\n\nThe tree may be empty, and values can repeat.",
      fn: "vineOrder", args: ["root"], types: ["tree"],
      tests: [{ args: [[2, 1, 3]], out: [1, 2, 3] }, { args: [[1, null, 2, 3]], out: [1, 3, 2] }, { args: [[5, 4, 8, 11, null, 13, 4, 7, 2]], out: [7, 11, 2, 4, 5, 13, 8, 4] }, { args: [[]], out: [] }, { args: [[9]], out: [9] }, { args: [[3, 2, null, 1]], out: [1, 2, 3] }, { args: [[1, null, 2, null, 3]], out: [1, 2, 3] }, { args: [[1, 1, 1]], out: [1, 1, 1] }, { args: [[0, -5, 4, null, -2, 3]], out: [-5, -2, 0, 3, 4] }],
      perf: { make: () => { const a = [0]; for (let i = 1; i < 50000; i++) { a.push(i); a.push(null); } return [a]; }, note: "One chain of 50,000 nodes. A recursive walk overflows the stack." },
      hints: ["Which node of the tree is visited first? How do you get there from the root?", "While you slide left, put each node you pass on a stack. You will need to come back to it.", "Loop while there is a current node or the stack is not empty: slide left and stack, pop, record the value, move to the right child."],
      sol: { py: `def vineOrder(root):
    out, stack = [], []
    node = root
    while node or stack:
        while node:            # slide left, remember the way back
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node.val)
        node = node.right
    return out`, js: `function vineOrder(root) {
  const out = [], stack = [];
  let node = root;
  while (node || stack.length) {
    while (node) {             // slide left, remember the way back
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();
    out.push(node.val);
    node = node.right;
  }
  return out;
}` },
      cx: { t: "O(n)", s: "O(h)" } },
    side: [{ t: "Binary Tree Inorder Traversal", slug: "binary-tree-inorder-traversal", d: "Easy" }, { t: "Binary Tree Postorder Traversal", slug: "binary-tree-postorder-traversal", d: "Easy" }, { t: "Construct Binary Tree from Preorder and Inorder Traversal", slug: "construct-binary-tree-from-preorder-and-inorder-traversal", d: "Medium" }],
  },

  { n: 73,
    goal: "Read a tree row by row with a queue, and keep the rows apart.",
    bug: { name: "Queue-Jumping Cricket", blurb: "Counts the queue while it is still growing, so two rows blur into one." },
    lesson: [
      { h: "Row by row", p: "Depth-first walks dive to the bottom of one branch first. **Level order** reads the tree like a page: the root, then its children, then its grandchildren.\n\nA queue does this for free. Take a node from the front and add its children at the back. Nodes of a row enter the queue before any node of the next row, and first in means first out. So a whole row leaves before the next one starts.", key: "A queue hands out nodes in the order of their depth." },
      { h: "The plain walk", p: "Use a real queue. `list.pop(0)` in Python and `shift()` on a big JavaScript array may move every remaining item, which can turn O(n) into O(n²). `deque.popleft()` is O(1). In JavaScript, a moving index into a growing array does the same job.", code: { py: `from collections import deque

def level_order(root):
    if root is None:
        return []
    out, queue = [], deque([root])
    while queue:
        node = queue.popleft()
        out.append(node.val)
        if node.left:
            queue.append(node.left)
        if node.right:
            queue.append(node.right)
    return out`, js: `function levelOrder(root) {
  if (!root) return [];
  const out = [], queue = [root];
  for (let i = 0; i < queue.length; i++) {  // i is the front
    const node = queue[i];
    out.push(node.val);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return out;
}` } },
      { h: "Freeze the row", p: "Often you need the rows separately. At the start of each round the queue holds exactly one row, nothing else. So read its length **once**, before you add any children, and take out that many nodes.\n\nAn easy variant: keep the current row as a plain list and build the next row from it.", code: { py: `def rows(root):
    out = []
    row = [root] if root else []
    while row:
        out.append([node.val for node in row])
        nxt = []
        for node in row:
            if node.left: nxt.append(node.left)
            if node.right: nxt.append(node.right)
        row = nxt
    return out`, js: `function rows(root) {
  const out = [];
  let row = root ? [root] : [];
  while (row.length) {
    out.push(row.map((node) => node.val));
    const next = [];
    for (const node of row) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    row = next;
  }
  return out;
}` }, key: "Fix the size of the row before you add the next one." },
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
      { t: "mcq", d: 1, q: "In Python, why prefer deque.popleft() to list.pop(0) for the queue?", o: ["pop(0) shifts every item behind it", "pop(0) removes the last item", "pop(0) returns a copy, not the node", "pop(0) puts the items in reverse"], why: "Removing the front of a list costs O(n) because the rest moves up. popleft is O(1)." },
      { t: "out", d: 2, q: "Trees are (value, left, right). Watch the order of children. What does this print?", code: `from collections import deque
t = (1, (2, (4, None, None), None), (3, None, None))
q, out = deque([t]), []
while q:
    v, l, r = q.popleft()
    out.append(v)
    q.extend(c for c in (r, l) if c)
print(out)`, o: ["[1, 3, 2, 4]", "[1, 2, 3, 4]", "[1, 3, 4, 2]", "[1, 2, 4, 3]"], why: "The right child joins the queue first, so each row is read from right to left." },
      { t: "bug", d: 2, q: "Should return the size of the widest row. Which line is wrong?", code: `def widest(root):
    row, best = [root], 0
    while row:
        best = max(best, len(row))
        nxt = []
        for n in row:
            nxt = [c for c in (n.left, n.right) if c]
        row = nxt
    return best`, line: 7, fix: `            nxt += [c for c in (n.left, n.right) if c]`, check: `class N:
    def __init__(s, l=None, r=None): s.left, s.right = l, r
assert widest(N()) == 1
assert widest(N(N(N(), N()), N(N(), N()))) == 4
assert widest(N(N(N(), N()), N(N()))) == 3`, why: "`=` throws away the children collected so far, so only the last node's children survive. The next row needs all of them." },
      { t: "order", d: 2, q: "Each node has a list kids. Rebuild the function that returns the values row by row.", lines: ["def rows(root):", "    row, out = [root], []", "    while row:", "        out.append([n.val for n in row])", "        row = [k for n in row for k in n.kids]", "    return out"], check: `class N:
    def __init__(s, v, *k): s.val, s.kids = v, k
assert rows(N(1)) == [[1]]
assert rows(N(1, N(2, N(5)), N(3), N(4, N(6)))) == [[1], [2, 3, 4], [5, 6]]`, why: "Record the row before you replace it with the next one. The loop ends when a row comes out empty." },
      { t: "num", d: 2, q: "Level order on a perfect tree of 31 nodes: what is the most nodes that ever wait in the queue at once?", a: 16, why: "When the last node of the fourth row leaves, all 16 leaves are waiting. That is the O(n) memory of a wide tree." },
      { t: "mcq", d: 3, q: "You need the leaf closest to the root of a huge, lopsided tree. Why is level order the better pick?", o: ["It can stop at the first leaf it meets", "It needs less memory on every tree", "It visits each node once, unlike DFS", "It knows the height of the tree early"], why: "Nodes arrive in order of depth, so the first leaf is a closest one. Depth-first might explore a deep branch for nothing." },
      { t: "mcq", d: 3, q: "On which tree does level order need far less memory than a recursive walk?", o: ["A long chain of single children", "A perfect tree with a million nodes", "A root with a thousand leaf children", "A complete tree with twenty rows"], why: "In a chain every row has one node, so the queue holds one while recursion goes n calls deep. Wide trees are the opposite." },
    ],
    code: { title: "Snail Trail", level: "Medium",
      prompt: "A snail crawls down a tree, one row at a time. It reads the first row from left to right, the second from right to left, the third from left to right again, and so on.\n\nGiven the `root`, return a list of rows, each row holding its values in the order the snail reads them. An empty tree gives `[]`.\n\nUp to 20,000 nodes.",
      fn: "snailTrail", args: ["root"], types: ["tree"],
      tests: [{ args: [[3, 9, 20, null, null, 15, 7]], out: [[3], [20, 9], [15, 7]] }, { args: [[1, 2, 3, 4, 5, 6, 7]], out: [[1], [3, 2], [4, 5, 6, 7]] }, { args: [[]], out: [] }, { args: [[1]], out: [[1]] }, { args: [[1, 2, null, 3, null, 4]], out: [[1], [2], [3], [4]] }, { args: [[1, 2, 3, 4, null, null, 5, 6, 7, 8, 9]], out: [[1], [3, 2], [4, 5], [9, 8, 7, 6]] }, { args: [[0, -1, -1, 2, 2]], out: [[0], [-1, -1], [2, 2]] }, { args: [[5, null, 4, 3, 2]], out: [[5], [4], [3, 2]] }],
      hints: ["First solve it without the zigzag: collect the values of each row.", "Always build the next row from left to right. Only the way you write a row down changes.", "Keep a counter or a flag for the row number and reverse the values of every second row before you add them to the answer."],
      sol: { py: `def snailTrail(root):
    out = []
    row = [root] if root else []
    while row:
        values = [node.val for node in row]
        if len(out) % 2 == 1:      # every second row is read backwards
            values.reverse()
        out.append(values)
        row = [c for node in row for c in (node.left, node.right) if c]
    return out`, js: `function snailTrail(root) {
  const out = [];
  let row = root ? [root] : [];
  while (row.length) {
    const values = row.map((node) => node.val);
    if (out.length % 2 === 1) values.reverse();  // every second row backwards
    out.push(values);
    const next = [];
    for (const node of row) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    row = next;
  }
  return out;
}` },
      cx: { t: "O(n)", s: "O(w), the widest row" } },
    side: [{ t: "Binary Tree Level Order Traversal", slug: "binary-tree-level-order-traversal", d: "Medium" }, { t: "Binary Tree Right Side View", slug: "binary-tree-right-side-view", d: "Medium" }, { t: "Average of Levels in Binary Tree", slug: "average-of-levels-in-binary-tree", d: "Easy" }],
  },

  { n: 74,
    goal: "Search, insert and find neighbours by turning left or right once per level.",
    bug: { name: "Wrong-Turn Wasp", blurb: "Compares correctly, turns left when it should turn right, and reports your key missing." },
    lesson: [
      { h: "A tree that is always sorted", p: "A **binary search tree** (BST) keeps one promise at every node: **everything** in the left subtree is smaller, **everything** in the right subtree is larger. Not only the two children, all of them.\n\nThis makes every node a signpost. Compare once and you know which side your key must be on. The other side is never looked at. We assume distinct keys here; with duplicates you have to choose a side and stick to it.", key: "Smaller keys go left, larger keys go right, at every node and for whole subtrees." },
      { h: "Search: one turn per level", p: "Start at the root. Equal: found. Smaller: go left. Larger: go right. If you step off the tree, the key is not there.\n\nEach step moves down one level, so a search costs O(h). In a well-balanced tree with a million keys that is about 20 steps.", code: { py: `def search(node, key):
    while node and node.val != key:
        node = node.left if key < node.val else node.right
    return node            # None if the key is missing`, js: `function search(node, key) {
  while (node && node.val !== key) {
    node = key < node.val ? node.left : node.right;
  }
  return node;             // null if the key is missing
}` } },
      { h: "Insert where the search falls off", p: "To insert, search for the key. The empty spot where the search ends is the one place that keeps the promise. Hang the new node there. It always becomes a leaf, and nothing else moves.", code: { py: `def insert(node, key):
    if node is None:
        return TreeNode(key)        # the empty spot
    if key < node.val:
        node.left = insert(node.left, key)
    elif key > node.val:
        node.right = insert(node.right, key)
    return node`, js: `function insert(node, key) {
  if (node === null) return new TreeNode(key);  // the empty spot
  if (key < node.val) node.left = insert(node.left, key);
  else if (key > node.val) node.right = insert(node.right, key);
  return node;
}` } },
      { h: "The shape decides the speed", p: "O(h) is only fast if h is small. Insert 1, 2, 3, 4, 5 in that order and every key goes to the right. The tree is a chain, h is n - 1, and search is as slow as a linked list.\n\nRandom orders give a height around O(log n). Libraries do not trust luck: red-black and AVL trees repair their shape after each change, which guarantees O(log n)." },
      { h: "Sorted order comes for free", p: "Inorder visits left, node, right, so on a BST it lists the keys in ascending order. The k-th smallest key is the k-th one visited.\n\nYou can also find neighbours without a full walk. For the largest key that is at most x (the **floor**): whenever a node fits, remember it and go right, looking for something closer. Otherwise go left. This costs O(h).", key: "Inorder on a BST is sorted. To find the nearest key, remember the best one so far while you walk down." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You search a BST for 31 and stand on 40. Where do you go next?", o: ["To its left child", "To its right child", "Back to its parent", "Into both children"], why: "31 is smaller than 40, so if it exists it is somewhere in the left subtree." },
      { t: "num", d: 1, q: "Insert 8, 3, 10, 6 into an empty BST, in that order. Which key is the parent of 6?", a: 3, why: "6 is smaller than 8, so left to 3. It is larger than 3, so it becomes the right child of 3." },
      { t: "mcq", d: 1, q: "Which walk lists the keys of a BST from small to large?", o: ["Inorder", "Preorder", "Postorder", "Level order"], why: "Left subtree (smaller), node, right subtree (larger) is exactly ascending order." },
      { t: "mcq", d: 1, q: "Where does a plain BST insert put a new key?", o: ["In a new leaf", "In a new root", "Between a parent and its child", "In the first gap of the last row"], why: "The search for the key ends at an empty spot, and the new node hangs there with no children." },
      { t: "out", d: 2, q: "A BST node is [key, left, right]. What does this print?", code: `def ins(t, x):
    if not t:
        return [x, None, None]
    side = 1 if x < t[0] else 2
    t[side] = ins(t[side], x)
    return t
t = None
for x in [5, 2, 7, 3]: t = ins(t, x)
print(t[1])`, o: ["[2, None, [3, None, None]]", "[2, [3, None, None], None]", "[3, [2, None, None], None]", "[2, None, None]"], why: "3 goes left at 5 and right at 2, so it is the right child of 2. t[1] is that whole left subtree." },
      { t: "num", d: 2, q: "You insert 1, 2, 3, ..., 20 in that order into a plain BST. How many nodes does a search for 20 visit?", a: 20, why: "Each key goes right of the one before. The tree is a chain, and 20 sits at its very end." },
      { t: "bug", d: 2, q: "Should return the largest key that is at most x. Which line is wrong?", code: `def floor(t, x):
    best = None
    while t:
        if t.val <= x:
            best = t.val
            t = t.left
        else:
            t = t.left
    return best`, line: 6, fix: `            t = t.right`, check: `class N:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
t = N(5, N(3), N(8, N(6)))
assert floor(t, 9) == 8
assert floor(t, 7) == 6
assert floor(t, 5) == 5
assert floor(t, 1) is None`, why: "When a key fits, a closer one can only be larger, so look to the right. Going left throws the better candidates away." },
      { t: "order", d: 2, q: "Rebuild the check whether a BST contains x.", lines: ["def has(t, x):", "    while t and t.val != x:", "        if x < t.val:", "            t = t.left", "        else:", "            t = t.right", "    return t is not None"], check: `class N:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
t = N(5, N(3, None, N(4)), N(8))
assert has(t, 4) and has(t, 8) and has(t, 5)
assert not has(t, 7) and not has(None, 1)`, why: "Keep turning until the key is found or the tree runs out. Smaller goes left, everything else goes right." },
      { t: "mcq", d: 3, q: "Which insertion order of 1 to 7 gives the lowest BST?", o: ["4, 2, 6, 1, 3, 5, 7", "1, 2, 3, 4, 5, 6, 7", "4, 3, 2, 1, 5, 6, 7", "1, 7, 2, 6, 3, 5, 4"], why: "Middles first: 4 splits the keys evenly, then 2 and 6 split each half. That gives three full rows." },
      { t: "mcq", d: 3, q: "Keys come and go, and you must often answer \"what is the k-th smallest?\" in O(h). What should each node also store?", o: ["The size of its subtree", "Its rank in sorted order", "Its depth below the root", "The sum of its subtree"], why: "The left size tells you which way to go. A stored rank breaks for up to n nodes whenever a small key is inserted." },
    ],
    code: { title: "Closest Perch", level: "Easy",
      prompt: "Every perch in the mangrove has a height, and the perches form a **binary search tree** with distinct keys. The duck flies at height `target` and wants the perch closest to it.\n\nReturn the key in the tree with the smallest distance to `target`. If two keys are equally close, return the **smaller** one. If the tree is empty, return `null` (`None` in Python).\n\nAim for O(h): do not visit the whole tree.",
      fn: "closestPerch", args: ["root", "target"], types: ["tree", "json"],
      tests: [{ args: [[8, 3, 12, 1, 6, 10, 14], 11], out: 10 }, { args: [[8, 3, 12, 1, 6, 10, 14], 5], out: 6 }, { args: [[8, 3, 12, 1, 6, 10, 14], 8], out: 8 }, { args: [[], 4], out: null }, { args: [[5], -100], out: 5 }, { args: [[8, 3, 12, 1, 6, 10, 14], 2], out: 1 }, { args: [[8, 3, 12, 1, 6, 10, 14], 1000], out: 14 }, { args: [[10, 5, 20, null, null, 11, 30], 9], out: 10 }, { args: [[0, -10, 10, -20, -5], -8], out: -10 }, { args: [[1, null, 9, 7], 4], out: 1 }],
      hints: ["Which half of the tree can you ignore after one comparison, and why?", "Walk down as if you were searching for target, and look at every key on the way.", "Keep the best key so far. Replace it when the current key is closer, or equally close and smaller. Then go left if target is smaller, else right."],
      sol: { py: `def closestPerch(root, target):
    best = None
    node = root
    while node:
        if best is None:
            best = node.val
        else:
            # compare by distance first, then by key
            best = min(best, node.val, key=lambda k: (abs(k - target), k))
        if node.val == target:
            break
        node = node.left if target < node.val else node.right
    return best`, js: `function closestPerch(root, target) {
  let best = null;
  let node = root;
  while (node) {
    const d = Math.abs(node.val - target);
    const b = best === null ? Infinity : Math.abs(best - target);
    if (d < b || (d === b && node.val < best)) best = node.val;
    if (node.val === target) break;
    node = target < node.val ? node.left : node.right;
  }
  return best;
}` },
      cx: { t: "O(h)", s: "O(1)" } },
    side: [{ t: "Search in a Binary Search Tree", slug: "search-in-a-binary-search-tree", d: "Easy" }, { t: "Insert into a Binary Search Tree", slug: "insert-into-a-binary-search-tree", d: "Medium" }, { t: "Kth Smallest Element in a BST", slug: "kth-smallest-element-in-a-bst", d: "Medium" }],
  },

  { n: 75,
    goal: "Check a BST with ranges, delete a node safely, find where two keys split.",
    bug: { name: "Near-Sighted Beetle", blurb: "Compares each parent with its own two children and never looks further down the branch." },
    lesson: [
      { h: "The trap of looking only next door", p: "Is this a BST? Root 10, children 5 and 15, and below 15 the keys 6 and 20. Every parent fits its own children: 5 < 10 < 15 and 6 < 15 < 20.\n\nStill, it is broken. 6 sits in the right subtree of 10 and is smaller than 10. A search for 6 turns left at the root and never finds it. The promise is about whole subtrees, so a check of neighbours is not enough." },
      { h: "Validate with a range", p: "Every step down narrows the range a key may be in. The root may be anything. Going left lowers the upper limit to the parent's key. Going right raises the lower limit. A node is legal only if it lies strictly inside its range.\n\nThe other way: walk inorder and check that each key is larger than the one before.", code: { py: `def is_bst(node, lo=float("-inf"), hi=float("inf")):
    if node is None:
        return True
    if not lo < node.val < hi:
        return False
    return (is_bst(node.left, lo, node.val) and
            is_bst(node.right, node.val, hi))`, js: `function isBST(node, lo = -Infinity, hi = Infinity) {
  if (node === null) return true;
  if (!(lo < node.val && node.val < hi)) return false;
  return isBST(node.left, lo, node.val) &&
         isBST(node.right, node.val, hi);
}` }, key: "Pass the allowed range down. Each turn tightens one side of it." },
      { h: "Delete: three cases", p: "- **Leaf**: remove it\n- **One child**: the child moves up into its place\n- **Two children**: copy in the **inorder successor**, the smallest key of the right subtree, then delete that key from the right subtree\n\nThe successor is larger than everything on the left and smaller than the rest on the right, so the promise holds. It has no left child, so deleting it is one of the easy cases.", code: { py: `def delete(node, key):
    if node is None:
        return None
    if key < node.val:
        node.left = delete(node.left, key)
    elif key > node.val:
        node.right = delete(node.right, key)
    elif node.left is None:
        return node.right          # leaf or one child
    elif node.right is None:
        return node.left
    else:
        succ = node.right
        while succ.left:
            succ = succ.left
        node.val = succ.val
        node.right = delete(node.right, succ.val)
    return node`, js: `function remove(node, key) {
  if (node === null) return null;
  if (key < node.val) node.left = remove(node.left, key);
  else if (key > node.val) node.right = remove(node.right, key);
  else if (node.left === null) return node.right;  // leaf or one child
  else if (node.right === null) return node.left;
  else {
    let succ = node.right;
    while (succ.left) succ = succ.left;
    node.val = succ.val;
    node.right = remove(node.right, succ.val);
  }
  return node;
}` } },
      { h: "Lowest common ancestor in a BST", p: "The **lowest common ancestor** (LCA) of two keys is the deepest node that has both in its subtree. A node counts as its own ancestor.\n\nWalk down from the root. Both keys smaller: go left. Both larger: go right. The first node where they split, or that equals one of them, is the answer. That is O(h) time and O(1) space.", code: { py: `def lca(node, a, b):
    while node:
        if a < node.val and b < node.val:
            node = node.left
        elif a > node.val and b > node.val:
            node = node.right
        else:
            return node        # they split here`, js: `function lca(node, a, b) {
  while (node) {
    if (a < node.val && b < node.val) node = node.left;
    else if (a > node.val && b > node.val) node = node.right;
    else return node;          // they split here
  }
  return null;
}` } },
      { h: "LCA without the sorted order", p: "In a plain binary tree you cannot tell which side to take, so ask both. The recursion returns the node if it is one of the two targets, and `None` for an empty tree.\n\nIf both sides return something, the two targets lie on different sides and the current node is the LCA. If only one side does, pass that result up. This visits every node once: O(n).", key: "BST: walk to the split point. Any tree: the node where both sides report a find." },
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
      { t: "out", d: 2, q: "Trees are (key, left, right). What does this print?", code: `def lca(t, a, b):
    while t:
        if max(a, b) < t[0]: t = t[1]
        elif min(a, b) > t[0]: t = t[2]
        else: return t[0]
T = lambda v, l=None, r=None: (v, l, r)
r = T(20, T(9, T(4), T(12, T(10), T(14))), T(30))
print(lca(r, 10, 4))`, o: ["9", "12", "20", "4"], why: "Both are below 20, so go left. At 9 the keys split: 4 is smaller, 10 is larger. 20 is a common ancestor too, but not the lowest." },
      { t: "bug", d: 2, q: "Should check a BST with ranges. Which line is wrong?", code: `def ok(t, lo, hi):
    if t is None:
        return True
    if not lo < t.val < hi:
        return False
    if not ok(t.left, lo, t.val):
        return False
    return ok(t.right, lo, hi)`, line: 8, fix: `    return ok(t.right, t.val, hi)`, check: `class N:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
I = float("inf")
assert ok(N(10, N(5), N(15)), -I, I)
assert not ok(N(10, N(5), N(15, N(6), N(20))), -I, I)
assert not ok(N(10, N(12)), -I, I)`, why: "Going right must raise the lower limit to the node's key. Without it, small keys can hide in the right subtree." },
      { t: "order", d: 2, q: "inorder(t) yields the keys in inorder. Rebuild the BST check that uses it.", lines: ["def is_bst(t):", "    prev = None", "    for x in inorder(t):", "        if prev is not None and x <= prev:", "            return False", "        prev = x", "    return True"], check: `def inorder(t):
    return t
assert is_bst([]) and is_bst([1, 3, 9]) and is_bst([0, 1])
assert not is_bst([1, 3, 2]) and not is_bst([2, 2]) and not is_bst([5, 1, 2])`, why: "Compare first, then remember the key. Equal neighbours also fail, because keys must be strictly rising." },
      { t: "num", d: 2, q: "Insert 50, 30, 70, 60, 80, 65 into an empty BST. Delete 50 by copying in the smallest key of its right subtree. What is the new root key?", a: 60, why: "From 70 go left as far as possible: 60. It has no left child, so it is the smallest key on the right side." },
      { t: "mcq", d: 3, q: "Insert 40, 20, 90, 50, 95, 70 into a BST. Delete 40 so that its successor 50 becomes the root. Where does 70 end up?", o: ["As the left child of 90", "As the right child of 50", "As the left child of 95", "As the right child of 20"], why: "50 leaves its old spot as the left child of 90. Its only child, 70, moves up into that spot." },
      { t: "mcq", d: 3, q: "LCA in a plain binary tree: at some node the recursion gets a find from both sides. What does that mean?", o: ["This node is the lowest common ancestor", "One target is an ancestor of the other", "The answer must be further up the tree", "A target value appears twice in the tree"], why: "One target is on the left and one on the right, so no deeper node can hold both." },
    ],
    code: { title: "Snap a Branch", level: "Medium",
      prompt: "A branch of the mangrove has snapped. Given the `root` of a **binary search tree** with distinct keys and a `key`, delete the node with that key and return the root of the new tree.\n\nSo that everyone gets the same tree, follow these rules:\n\n- No child: the node disappears\n- One child: the child takes its place\n- Two children: the smallest key of the **right** subtree takes its place\n\nIf the key is not in the tree, return the tree unchanged.",
      fn: "snapBranch", args: ["root", "key"], types: ["tree", "json"], ret: "tree",
      tests: [{ args: [[5, 3, 6, 2, 4, null, 7], 3], out: [5, 4, 6, 2, null, null, 7] }, { args: [[5, 3, 6, 2, 4, null, 7], 2], out: [5, 3, 6, null, 4, null, 7] }, { args: [[5, 3, 6], 9], out: [5, 3, 6] }, { args: [[], 1], out: [] }, { args: [[5], 5], out: [] }, { args: [[5, 3, 6, 2, 4, null, 7], 5], out: [6, 3, 7, 2, 4] }, { args: [[50, 30, 70, null, null, 60, 80, null, 65], 50], out: [60, 30, 70, null, null, 65, 80] }, { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 3], out: [8, 4, 10, 1, 6, null, 14, null, null, null, 7, 13] }, { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 14], out: [8, 3, 10, 1, 6, null, 13, null, null, 4, 7] }, { args: [[1, null, 2, null, 3], 1], out: [2, null, 3] }, { args: [[0, -3, 9, -10, null, 5], 0], out: [5, -3, 9, -10] }],
      hints: ["First find the node: smaller keys to the left, larger to the right. Let the function return the new root of the subtree it was given.", "With at most one child, returning the other child is enough. That covers the leaf as well.", "With two children: walk from the right child to the left as far as possible, copy that key into the node, then delete that key from the right subtree with the same function."],
      sol: { py: `def snapBranch(root, key):
    if root is None:
        return None
    if key < root.val:
        root.left = snapBranch(root.left, key)
    elif key > root.val:
        root.right = snapBranch(root.right, key)
    elif root.left is None:        # no child, or only a right one
        return root.right
    elif root.right is None:
        return root.left
    else:
        succ = root.right          # smallest key on the right side
        while succ.left:
            succ = succ.left
        root.val = succ.val
        root.right = snapBranch(root.right, succ.val)
    return root`, js: `function snapBranch(root, key) {
  if (root === null) return null;
  if (key < root.val) root.left = snapBranch(root.left, key);
  else if (key > root.val) root.right = snapBranch(root.right, key);
  else if (root.left === null) return root.right;  // no child, or only a right one
  else if (root.right === null) return root.left;
  else {
    let succ = root.right;                         // smallest key on the right side
    while (succ.left) succ = succ.left;
    root.val = succ.val;
    root.right = snapBranch(root.right, succ.val);
  }
  return root;
}` },
      cx: { t: "O(h)", s: "O(h) for the recursion" } },
    side: [{ t: "Validate Binary Search Tree", slug: "validate-binary-search-tree", d: "Medium" }, { t: "Lowest Common Ancestor of a Binary Search Tree", slug: "lowest-common-ancestor-of-a-binary-search-tree", d: "Medium" }, { t: "Lowest Common Ancestor of a Binary Tree", slug: "lowest-common-ancestor-of-a-binary-tree", d: "Medium" }],
  },

  { n: 76,
    goal: "Compute height, balance and diameter in one bottom-up pass.",
    bug: { name: "Lopsided Longhorn", blurb: "Measures the same subtree again at every node above it. On a long chain that is n² work." },
    lesson: [
      { h: "Balance is about height", p: "Search trees are fast when they are low, so we want to notice when one side grows too tall. A node is **balanced** if the heights of its two subtrees differ by at most 1. A tree is height-balanced if that is true at **every** node.\n\nChecking only the root is not enough: two equally tall sides can both be crooked chains.\n\nAVL trees keep this rule after each insert or delete with **rotations**, small moves that change a few links and keep the sorted order." },
      { h: "The slow check", p: "The obvious plan calls `height()` on both children at every node. But `height()` itself walks the whole subtree. A deep node gets measured again by each of its ancestors.\n\nIn a balanced tree that costs O(n log n). In a long chain it costs O(n²). The heights were already known further down, we just threw them away." },
      { h: "Measure once, from the bottom", p: "Work in postorder. Each call returns the height of its subtree, so the parent never has to ask twice. We also need a way to say \"already broken\". The value -1 is no real height here (we count nodes, so an empty tree is 0), so it can carry the bad news to the top.", code: { py: `def is_balanced(root):
    def check(node):            # height in nodes, or -1
        if node is None:
            return 0
        a = check(node.left)
        b = check(node.right)
        if a < 0 or b < 0 or abs(a - b) > 1:
            return -1
        return 1 + max(a, b)
    return check(root) >= 0`, js: `function isBalanced(root) {
  function check(node) {        // height in nodes, or -1
    if (node === null) return 0;
    const a = check(node.left);
    const b = check(node.right);
    if (a < 0 || b < 0 || Math.abs(a - b) > 1) return -1;
    return 1 + Math.max(a, b);
  }
  return check(root) >= 0;
}` }, key: "Let each call return what its parent needs, and nothing is measured twice." },
      { h: "Diameter: the path bends somewhere", p: "The **diameter** is the longest path between any two nodes, in edges. Every path has one highest node, where it bends. Below it the path runs down the left side and down the right side.\n\nWith heights counted in nodes, the longest path that bends at a node has `left + right` edges. Compute this at every node and keep the largest. The best path need not touch the root.", code: { py: `def diameter(root):
    best = 0
    def height(node):
        nonlocal best
        if node is None:
            return 0
        a, b = height(node.left), height(node.right)
        best = max(best, a + b)     # path that bends here
        return 1 + max(a, b)        # one arm for the parent
    height(root)
    return best`, js: `function diameter(root) {
  let best = 0;
  function height(node) {
    if (node === null) return 0;
    const a = height(node.left), b = height(node.right);
    best = Math.max(best, a + b);   // path that bends here
    return 1 + Math.max(a, b);      // one arm for the parent
  }
  height(root);
  return best;
}` } },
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
      { t: "out", d: 2, q: "A tree is (left, right). What does this print?", code: `best = 0
def h(t):
    global best
    if not t: return 0
    a, b = h(t[0]), h(t[1])
    best = max(best, a + b)
    return 1 + max(a, b)
L = (None, None)
print(h((((L, None), L), None)), best)`, o: ["4 3", "4 4", "3 3", "4 2"], why: "The longest way down has 4 nodes. The best bend is one below the root, with arms 2 and 1. The root's own path also has 3 edges." },
      { t: "bug", d: 2, q: "Should return the height in nodes, or -1 if any node is unbalanced. Which line is wrong?", code: `def check(t):
    if t is None:
        return 0
    a, b = check(t.left), check(t.right)
    if a < 0 or b < 0:
        return -1
    if abs(a - b) > 1:
        return -1
    return max(a, b)`, line: 9, fix: `    return 1 + max(a, b)`, check: `class N:
    def __init__(s, l=None, r=None): s.left, s.right = l, r
assert check(N()) == 1
assert check(N(N(), N(N()))) == 3
assert check(N(N(N()))) == -1`, why: "Each node adds one level. Without the 1, every height is 0 and every tree looks balanced." },
      { t: "order", d: 2, q: "All values are positive. Rebuild the function that returns the largest sum on a way from the root down.", lines: ["def best_way(t):", "    if t is None:", "        return 0", "    below = best_way(t.left)", "    below = max(below, best_way(t.right))", "    return t.val + below"], check: `class N:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
assert best_way(None) == 0
assert best_way(N(1, N(2, N(9)), N(7, None, N(3)))) == 12
assert best_way(N(1, N(2), N(7, None, N(3)))) == 11`, why: "Take the better of the two sides, then add the node itself. A way down never uses both sides." },
      { t: "num", d: 2, q: "A perfect binary tree has 4 rows (15 nodes). What is its diameter in edges?", a: 6, why: "From a leaf on the left up to the root is 3 edges, and down to a leaf on the right is 3 more." },
      { t: "mcq", d: 3, q: "A balance check calls a separate height() for both children at every node. What does it cost on a chain of n nodes?", o: ["O(n²)", "O(n)", "O(n log n)", "O(2ⁿ)"], why: "The calls walk n - 1, n - 2, n - 3, ... nodes, which adds up to about n²/2. Returning the height from below makes it O(n)." },
      { t: "mcq", d: 3, q: "Maximum path sum, values may be negative. l and r are the results of the children. What should a call return to its parent?", o: ["node + max(l, r, 0)", "node + l + r", "max(node, l + r)", "max(l, r, 0)"], why: "The parent can extend one arm only, and an arm with a negative sum is better left out. node + l + r is a bend: record it, do not return it." },
    ],
    code: { title: "One-Colour Vine", level: "Medium",
      prompt: "Each node of a tree carries a colour, stored as a number. The duck wants the longest vine it can pull out in one colour.\n\nGiven the `root`, return the number of **edges** on the longest path in which every node has the same value. The path may start and end at any nodes and does not have to pass through the root.\n\nA single node, or an empty tree, gives 0. Up to 10,000 nodes, so visit each node once.",
      fn: "oneColour", args: ["root"], types: ["tree"],
      tests: [{ args: [[5, 4, 5, 1, 1, null, 5]], out: 2 }, { args: [[1, 4, 5, 4, 4, null, 5]], out: 2 }, { args: [[1, 2, 3]], out: 0 }, { args: [[]], out: 0 }, { args: [[7]], out: 0 }, { args: [[3, 3, 3, 3, 3, 3, 3]], out: 4 }, { args: [[1, 2, 2, 2, null, null, 2, 2, null, null, 2]], out: 2 }, { args: [[9, 4, 1, 4, 4, null, null, 4, null, null, 4]], out: 4 }, { args: [[0, 0, null, 0, null, 0]], out: 3 }, { args: [[-1, -1, -1, 2, -1, -1]], out: 4 }],
      hints: ["At one node, a one-colour path can go down the left side, down the right side, or bend and use both.", "Let the function return the longest one-colour arm that starts at a node and goes down. When can the parent extend it?", "arm(left) + 1 counts only if the left child has the same value as the node, else that side is 0. Record left + right as a candidate, return the larger one."],
      sol: { py: `def oneColour(root):
    best = 0

    def arm(node):
        """Longest one-colour way down from node, in edges."""
        nonlocal best
        if node is None:
            return 0
        a, b = arm(node.left), arm(node.right)
        left = a + 1 if node.left and node.left.val == node.val else 0
        right = b + 1 if node.right and node.right.val == node.val else 0
        best = max(best, left + right)   # path that bends here
        return max(left, right)          # one arm for the parent

    arm(root)
    return best`, js: `function oneColour(root) {
  let best = 0;
  // Longest one-colour way down from node, in edges.
  function arm(node) {
    if (node === null) return 0;
    const a = arm(node.left), b = arm(node.right);
    const left = node.left && node.left.val === node.val ? a + 1 : 0;
    const right = node.right && node.right.val === node.val ? b + 1 : 0;
    best = Math.max(best, left + right);   // path that bends here
    return Math.max(left, right);          // one arm for the parent
  }
  arm(root);
  return best;
}` },
      cx: { t: "O(n)", s: "O(h)" } },
    side: [{ t: "Maximum Depth of Binary Tree", slug: "maximum-depth-of-binary-tree", d: "Easy" }, { t: "Balanced Binary Tree", slug: "balanced-binary-tree", d: "Easy" }, { t: "Diameter of Binary Tree", slug: "diameter-of-binary-tree", d: "Easy" }],
  },

  { n: 77,
    goal: "Keep the smallest item on top while items come and go in O(log n).",
    bug: { name: "Half-Sifted Weevil", blurb: "Moves a value one level, calls it a day, and leaves the heap broken further down." },
    lesson: [
      { h: "Always know the smallest", p: "A **priority queue** gives you the most urgent item next, no matter when it arrived. A sorted array would do, but each insert costs O(n).\n\nA **min-heap** is lazier. It promises only this: every parent is less than or equal to its children. So the minimum is at the root, and that is all you know. Left and right are not ordered, and the heap as a whole is **not sorted**. Less order to keep means less work per change.", key: "A heap knows its smallest item, not the order of the rest." },
      { h: "A tree that lives in an array", p: "A heap is a **complete** tree: rows fill from the left without gaps. So it can be stored row by row in a plain array, with no links at all.\n\nFor index `i`, counting from 0:\n\n- left child: `2i + 1`\n- right child: `2i + 2`\n- parent: `(i - 1) // 2`, rounded down\n\nA complete tree with n nodes has a height of about log2(n), so one trip from top to bottom is short." },
      { h: "Push sifts up", p: "Put the new value at the end of the array, the next free spot of the last row. It may be smaller than its parent. While it is, swap the two and move up. At most one swap per level: O(log n).", code: { py: `def push(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i > 0:
        p = (i - 1) // 2
        if heap[p] <= heap[i]:
            break
        heap[p], heap[i] = heap[i], heap[p]
        i = p`, js: `function push(heap, x) {
  heap.push(x);
  let i = heap.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (heap[p] <= heap[i]) break;
    [heap[p], heap[i]] = [heap[i], heap[p]];
    i = p;
  }
}` } },
      { h: "Pop sifts down", p: "The minimum leaves from the root. To avoid a hole, move the **last** value into the root and let it sink: swap it with its **smaller** child until no child is smaller. Choosing the larger child would put a big value above a smaller one.", code: { py: `def pop(heap):
    top, last = heap[0], heap.pop()
    if heap:
        heap[0], i = last, 0
        while 2 * i + 1 < len(heap):
            c = 2 * i + 1
            if c + 1 < len(heap) and heap[c + 1] < heap[c]:
                c += 1                  # the smaller child
            if heap[i] <= heap[c]:
                break
            heap[i], heap[c] = heap[c], heap[i]
            i = c
    return top`, js: `function pop(heap) {
  const top = heap[0], last = heap.pop();
  if (heap.length) {
    heap[0] = last;
    let i = 0;
    while (2 * i + 1 < heap.length) {
      let c = 2 * i + 1;
      if (c + 1 < heap.length && heap[c + 1] < heap[c]) c++;  // smaller child
      if (heap[i] <= heap[c]) break;
      [heap[i], heap[c]] = [heap[c], heap[i]];
      i = c;
    }
  }
  return top;
}` } },
      { h: "Building, sorting, and your language", p: "Turning n values into a heap by sifting down from the last parent to the root costs only O(n): most nodes sit near the bottom and barely move. Popping all n afterwards gives **heap sort**, O(n log n).\n\nPython has `heapq` (`heappush`, `heappop`, `heapify`) for min-heaps. For a max-heap, push negated values. JavaScript has no built-in heap, so be able to write one in an interview.", key: "Peek O(1), push and pop O(log n), build O(n)." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does a min-heap promise about a parent and its children?", o: ["The parent is no larger than either child", "The left child is smaller than the right", "The parent lies between its two children", "The parent is larger than both children"], why: "Only parent and child are ordered. Between is the rule for search trees, and siblings may be in any order." },
      { t: "num", d: 1, q: "A heap is stored in an array that starts at index 0. Which index is the parent of index 10?", a: 4, why: "(10 - 1) // 2 = 4. Check: the children of 4 are 9 and 10." },
      { t: "mcq", d: 1, q: "What does one push into a heap of n items cost in the worst case?", o: ["O(log n)", "O(1)", "O(n)", "O(n log n)"], why: "The new value climbs at most one level per swap, and there are about log2(n) levels." },
      { t: "mcq", d: 1, q: "heapq keeps the smallest number on top. What is the usual trick to get the largest?", o: ["Push the negated numbers", "Read the last array item", "Sort the heap before each pop", "Push the numbers in reverse order"], why: "The largest number has the smallest negative. The last array item is just some leaf, not the maximum." },
      { t: "out", d: 2, q: "What does this print?", code: `import heapq
h = []
for x in [5, 9, 2, 7]:
    heapq.heappush(h, x)
heapq.heappop(h)
heapq.heappush(h, 6)
heapq.heappop(h)
print(h[0], len(h))`, o: ["6 3", "7 3", "5 3", "2 3"], why: "The pops remove 2 and then 5. The rest is 6, 7, 9 with 6 on top." },
      { t: "bug", d: 2, q: "Sift-down for a min-heap. Which line is wrong?", code: `def sift_down(h, i):
    while 2 * i + 1 < len(h):
        c = 2 * i + 1
        if c + 1 < len(h) and h[c + 1] > h[c]:
            c += 1
        if h[i] <= h[c]:
            return
        h[i], h[c] = h[c], h[i]
        i = c`, line: 4, fix: `        if c + 1 < len(h) and h[c + 1] < h[c]:`, check: `a = [9, 4, 2]
sift_down(a, 0)
assert a == [2, 4, 9]
b = [9, 1, 5, 3, 2, 6]
sift_down(b, 0)
assert b == [1, 2, 5, 3, 9, 6]`, why: "The value must swap with the smaller child. If the larger one moves up, it ends up above its smaller sibling." },
      { t: "order", d: 2, q: "Rebuild sift-up for a min-heap.", lines: ["def sift_up(h, i):", "    while i > 0:", "        p = (i - 1) // 2", "        if h[p] <= h[i]:", "            return", "        h[p], h[i] = h[i], h[p]", "        i = p"], check: `a = [2, 4, 3, 7, 9, 1]
sift_up(a, 5)
assert a == [1, 4, 2, 7, 9, 3]
b = [1, 2]
sift_up(b, 1)
assert b == [1, 2]`, why: "Find the parent, stop if the order is right, else swap and follow the value up." },
      { t: "multi", d: 2, q: "Which arrays are valid min-heaps? Pick all.", o: ["[1, 3, 2, 7, 4]", "[2, 2, 5]", "[1, 4, 2, 3, 5]", "[5, 4, 3, 2, 1]"], n: 2, why: "Check each parent against indices 2i + 1 and 2i + 2. In [1, 4, 2, 3, 5] the 4 at index 1 has the smaller child 3." },
      { t: "mcq", d: 3, q: "You build a heap from n values by sifting down from the last parent to the root. What does it cost?", o: ["O(n)", "O(n log n)", "O(log n)", "O(n²)"], why: "Half the nodes are leaves and do nothing, a quarter sink at most one level, and so on. The sum stays below 2n." },
      { t: "mcq", d: 3, q: "A min-heap holds 100 distinct values. Where can the largest one be?", o: ["In any leaf", "Only in the last array slot", "Only in the bottom row", "In either child of the root"], why: "It cannot have children, so it is a leaf, but nothing says which. Leaves can also be in the row above the last." },
    ],
    code: { title: "Hollow-Log Heap", level: "Medium",
      prompt: "Build your own min-heap, the way you would in an interview. Write a class `MinHeap` with:\n\n- `push(x)`: add a number, return nothing\n- `pop()`: remove and return the smallest number\n- `peek()`: return the smallest number without removing it\n- `size()`: how many numbers are stored\n\nOn an empty heap `pop` and `peek` return `null` (`None` in Python). Duplicates are allowed.\n\n`push` and `pop` should take O(log n). Do not use `heapq` or sort: the point is to write the sifting yourself.",
      kind: "class", fn: "MinHeap", ctor: [], methods: { push: ["x"], pop: [], peek: [], size: [] },
      tests: [
        { ops: ["MinHeap", "push", "push", "push", "peek", "pop", "pop", "size"], args: [[], [5], [2], [8], [], [], [], []], out: [null, null, null, null, 2, 2, 5, 1] },
        { ops: ["MinHeap", "pop", "peek", "size"], args: [[], [], [], []], out: [null, null, null, 0] },
        { ops: ["MinHeap", "push", "push", "push", "pop", "pop", "pop", "pop"], args: [[], [3], [3], [1], [], [], [], []], out: [null, null, null, null, 1, 3, 3, null] },
        { ops: ["MinHeap", "push", "pop", "push", "peek", "size"], args: [[], [7], [], [-4], [], []], out: [null, null, 7, null, -4, 1] },
        { ops: ["MinHeap", "push", "push", "push", "push", "push", "push", "pop", "pop", "pop", "pop", "pop", "pop"], args: [[], [6], [5], [4], [3], [2], [1], [], [], [], [], [], []], out: [null, null, null, null, null, null, null, 1, 2, 3, 4, 5, 6] },
        { ops: ["MinHeap", "push", "push", "push", "push", "pop", "push", "pop", "pop", "size"], args: [[], [10], [4], [15], [0], [], [2], [], [], []], out: [null, null, null, null, null, 0, null, 2, 4, 2] },
        { ops: ["MinHeap", "push", "push", "push", "push", "push", "push", "push", "pop", "pop", "pop", "pop", "pop", "pop", "pop"], args: [[], [1], [9], [2], [10], [11], [3], [4], [], [], [], [], [], [], []], out: [null, null, null, null, null, null, null, null, 1, 2, 3, 4, 9, 10, 11] },
      ],
      perf: { make: () => { const ops = ["MinHeap"], args = [[]]; for (let i = 0; i < 20000; i++) { ops.push("push"); args.push([(i * 7919) % 20011]); } for (let i = 0; i < 20000; i++) { ops.push("pop"); args.push([]); } return { ops, args }; }, note: "20,000 pushes, then 20,000 pops. Scanning for the smallest each time is too slow." },
      hints: ["Store the values in a plain array. Index i has children 2i + 1 and 2i + 2.", "push: append, then swap with the parent while the parent is larger.", "pop: remember the first value, move the last value to the front, then swap it with its smaller child until no child is smaller. Take care when only one value is left."],
      sol: { py: `class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        while i > 0:
            p = (i - 1) // 2
            if a[p] <= a[i]:
                break
            a[p], a[i] = a[i], a[p]
            i = p

    def pop(self):
        a = self.a
        if not a:
            return None
        top, last = a[0], a.pop()
        if a:                       # something is left: refill the root
            a[0], i = last, 0
            while 2 * i + 1 < len(a):
                c = 2 * i + 1
                if c + 1 < len(a) and a[c + 1] < a[c]:
                    c += 1          # the smaller child
                if a[i] <= a[c]:
                    break
                a[i], a[c] = a[c], a[i]
                i = c
        return top

    def peek(self):
        return self.a[0] if self.a else None

    def size(self):
        return len(self.a)`, js: `class MinHeap {
  constructor() {
    this.a = [];
  }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p] <= a[i]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (!a.length) return null;
    const top = a[0], last = a.pop();
    if (a.length) {                 // something is left: refill the root
      a[0] = last;
      let i = 0;
      while (2 * i + 1 < a.length) {
        let c = 2 * i + 1;
        if (c + 1 < a.length && a[c + 1] < a[c]) c++;  // the smaller child
        if (a[i] <= a[c]) break;
        [a[i], a[c]] = [a[c], a[i]];
        i = c;
      }
    }
    return top;
  }
  peek() {
    return this.a.length ? this.a[0] : null;
  }
  size() {
    return this.a.length;
  }
}` },
      cx: { t: "O(log n) for push and pop, O(1) for peek", s: "O(n)" } },
    side: [{ t: "Last Stone Weight", slug: "last-stone-weight", d: "Easy" }, { t: "Kth Largest Element in a Stream", slug: "kth-largest-element-in-a-stream", d: "Easy" }, { t: "Take Gifts From the Richest Pile", slug: "take-gifts-from-the-richest-pile", d: "Easy" }],
  },

  { n: 78,
    goal: "Use a small heap to find the top k and to merge many sorted streams.",
    bug: { name: "Sort-It-All Sawfly", blurb: "Sorts a million items to look at three of them. Slow, sweaty and very proud." },
    lesson: [
      { h: "A bouncer with k places", p: "You want the 3 largest of a million numbers. Sorting works, but it orders 999,997 numbers nobody asked for.\n\nInstead keep a club with k places. A new number joins, and if the club is too full, the **smallest** member is thrown out. After the last number the k largest are left.\n\nWho do you look at each time? The weakest member. So the k **largest** need a **min**-heap: the one to evict must be on top.", key: "Top k largest: min-heap of size k. Top k smallest: max-heap of size k." },
      { h: "Top k in code", p: "Each number costs one push and at most one pop on a heap of size k. That is O(n log k) time and only O(k) memory, so it also works on a stream you cannot store. The top of the heap is the k-th largest. `MinHeap` in the JavaScript version is the class from the last level.", code: { py: `import heapq

def k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)    # evict the smallest
    return heap                    # heap[0] is the k-th largest`, js: `function kLargest(nums, k) {
  const heap = new MinHeap();
  for (const x of nums) {
    heap.push(x);
    if (heap.size() > k) heap.pop();   // evict the smallest
  }
  return heap;                         // peek() is the k-th largest
}` } },
      { h: "Merge k sorted lists", p: "Merging two lists compares two fronts. With k lists, keep the k fronts in a min-heap. Pop the smallest, output it, and push the next item **from the same list**. The heap never holds more than k entries, so N items in total cost O(N log k).\n\nEach entry must remember where it came from: value, list number, position.", code: { py: `import heapq

def merge(lists):
    heap = [(a[0], i, 0) for i, a in enumerate(lists) if a]
    heapq.heapify(heap)
    out = []
    while heap:
        x, i, j = heapq.heappop(heap)
        out.append(x)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out`, js: `// here MinHeap orders its entries by entry[0]
function merge(lists) {
  const heap = new MinHeap();
  lists.forEach((a, i) => { if (a.length) heap.push([a[0], i, 0]); });
  const out = [];
  while (heap.size()) {
    const [x, i, j] = heap.pop();
    out.push(x);
    if (j + 1 < lists[i].length) heap.push([lists[i][j + 1], i, j + 1]);
  }
  return out;
}` } },
      { h: "Two heaps for the median", p: "The median of a growing stream sits in the middle, so split the numbers in two halves. The lower half goes in a **max-heap**, the upper half in a **min-heap**. The two tops are the middle values.\n\nKeep the sizes equal, or let the lower half have one more. For an odd count the median is the top of the larger heap, for an even count the average of both tops. Adding a number is O(log n)." },
      { h: "Which tool when", p: "- k is small, or the data is a stream: heap of size k, O(n log k)\n- One question on an array in memory: **quickselect**, O(n) on average\n- You need everything in order: sort, O(n log n)\n- k sorted sources: heap of fronts, O(N log k)\n\nIf k is close to n, the heap has no advantage over sorting.", key: "The heap pays off when you need only the edge of the order, not all of it." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You keep the 5 largest numbers of a long stream. Which structure fits best?", o: ["A min-heap with 5 places", "A max-heap with 5 places", "A max-heap of all numbers", "A sorted list of all numbers"], why: "You must find and evict the smallest of the five quickly, so it has to be on top." },
      { t: "mcq", d: 1, q: "You merge k sorted lists with a heap of fronts. How many entries does the heap hold at most?", o: ["k", "2", "k²", "All items of all lists"], why: "One front per list. The next item of a list enters only when its predecessor has left." },
      { t: "num", d: 1, q: "A min-heap keeps the 3 largest values. After the stream 4, 8, 1, 9, 6, which value is on top?", a: 6, why: "The three largest are 9, 8 and 6. The top of the min-heap is the smallest of them, the 3rd largest overall." },
      { t: "mcq", d: 1, q: "What does finding the k largest of n numbers with a heap of size k cost?", o: ["O(n log k)", "O(k log n)", "O(n log n)", "O(n · k)"], why: "Each of the n numbers does work on a heap of at most k + 1 entries, so log k each." },
      { t: "out", d: 2, q: "What does this print?", code: `import heapq
h = []
for x in [5, 1, 8, 3, 9, 2]:
    heapq.heappush(h, x)
    if len(h) > 2:
        heapq.heappop(h)
print(h[0])`, o: ["8", "9", "1", "2"], why: "The two largest, 8 and 9, survive. The smaller one is on top of a min-heap." },
      { t: "bug", d: 2, q: "Merges non-empty sorted lists with heapq functions. Which line is wrong?", code: `def merge(ls):
    out, h = [], [(a[0], i, 0) for i, a in enumerate(ls)]
    heapify(h)
    while h:
        x, i, j = heappop(h)
        out.append(x)
        if j + 1 < len(ls[i]):
            heappush(h, (ls[i][j], i, j + 1))
    return out`, line: 8, fix: `            heappush(h, (ls[i][j + 1], i, j + 1))`, check: `from heapq import heapify, heappop, heappush
assert merge([[1, 4], [2, 3], [9]]) == [1, 2, 3, 4, 9]
assert merge([[5]]) == [5]`, why: "The new entry must carry the value at its new position j + 1. Here the old value is pushed again." },
      { t: "order", d: 2, q: "lo is a max-heap (negated) with the lower half, hi a min-heap. lo may hold one more. Rebuild adding x.", lines: ["def add(lo, hi, x):", "    heappush(lo, -x)", "    heappush(hi, -heappop(lo))", "    if len(hi) > len(lo):", "        heappush(lo, -heappop(hi))"], check: `from heapq import heappush, heappop
lo, hi, got = [], [], []
for x in [5, 2, 9, 7, 1]:
    add(lo, hi, x)
    got.append(-lo[0] if len(lo) > len(hi) else (hi[0] - lo[0]) / 2)
assert got == [5, 3.5, 5, 6, 5]`, why: "x passes through lo, so the largest of the lower side moves to hi. If hi got too big, its smallest comes back." },
      { t: "mcq", d: 2, q: "Now you want the k smallest numbers of a stream. Which heap, and what do you evict?", o: ["Max-heap of size k, evict the largest", "Min-heap of size k, evict the smallest", "Min-heap of size k, evict the largest", "Max-heap of size k, evict the smallest"], why: "The number to throw out is the largest of the current k, so it must be the one on top." },
      { t: "mcq", d: 3, q: "An array fits in memory. You need its k-th largest value once and may reorder it. What has the best average time?", o: ["Quickselect, O(n)", "Heap of size k, O(n log k)", "Sorting, O(n log n)", "Heap of all values, O(n + k log n)"], why: "Quickselect partitions like quick sort but follows only one side: n + n/2 + n/4 + ... is O(n) on average." },
      { t: "mcq", d: 3, q: "k sorted lists hold N items together. Scanning all fronts for each output costs O(N · k). What does the heap make of it?", o: ["O(N log k)", "O(N log N)", "O(k log N)", "O(N + k)"], why: "Still N outputs, but each costs O(log k) instead of O(k). O(N log N) would be throwing all together and sorting." },
    ],
    code: { title: "The First m Quacks", level: "Medium",
      prompt: "Every duck on the river has a rhythm `[start, step]`. It quacks first at minute `start`, then again every `step` minutes, for ever: `start`, `start + step`, `start + 2 * step`, ...\n\nGiven the list `ducks` and a number `m`, return the minutes of the first `m` quacks on the river, in order. If two ducks quack in the same minute, that minute appears twice.\n\nIf there are no ducks, return `[]`. `step` is at least 1. Up to 2,000 ducks and m up to 50,000, so asking every duck before every quack is too slow.",
      fn: "firstQuacks", args: ["ducks", "m"],
      tests: [{ args: [[[0, 5], [2, 3]], 6], out: [0, 2, 5, 5, 8, 10] }, { args: [[[7, 2]], 4], out: [7, 9, 11, 13] }, { args: [[[1, 10], [2, 10], [3, 10]], 5], out: [1, 2, 3, 11, 12] }, { args: [[], 3], out: [] }, { args: [[[4, 1], [0, 9]], 0], out: [] }, { args: [[[0, 1], [0, 1]], 5], out: [0, 0, 1, 1, 2] }, { args: [[[100, 1], [1, 60]], 4], out: [1, 61, 100, 101] }, { args: [[[-6, 4], [-5, 2], [3, 1]], 7], out: [-6, -5, -3, -2, -1, 1, 2] }],
      perf: { make: () => { const d = []; for (let i = 0; i < 2000; i++) d.push([(i * 37) % 501, 1 + (i * 13) % 97]); return [d, 50000]; }, note: "2,000 ducks, 50,000 quacks. Scanning all ducks per quack is 100 million checks." },
      hints: ["Each duck is an endless sorted list. Only its next quack matters.", "Put the next quack of every duck in a min-heap, together with its step.", "Repeat m times: take the smallest time, add it to the answer, then put time + step of the same duck back into the heap."],
      sol: { py: `import heapq

def firstQuacks(ducks, m):
    heap = [(start, step) for start, step in ducks]
    heapq.heapify(heap)
    out = []
    while heap and len(out) < m:
        time, step = heap[0]
        out.append(time)
        # pop this quack and push the duck's next one
        heapq.heapreplace(heap, (time + step, step))
    return out`, js: `function firstQuacks(ducks, m) {
  const heap = ducks.map(([start, step]) => [start, step]);
  const siftDown = (i) => {
    while (2 * i + 1 < heap.length) {
      let c = 2 * i + 1;
      if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
      if (heap[i][0] <= heap[c][0]) return;
      [heap[i], heap[c]] = [heap[c], heap[i]];
      i = c;
    }
  };
  for (let i = (heap.length >> 1) - 1; i >= 0; i--) siftDown(i);  // heapify
  const out = [];
  while (heap.length && out.length < m) {
    out.push(heap[0][0]);
    heap[0][0] += heap[0][1];   // the same duck's next quack
    siftDown(0);
  }
  return out;
}` },
      cx: { t: "O(k + m log k) for k ducks", s: "O(k), without the output" } },
    side: [{ t: "K Closest Points to Origin", slug: "k-closest-points-to-origin", d: "Medium" }, { t: "Kth Smallest Element in a Sorted Matrix", slug: "kth-smallest-element-in-a-sorted-matrix", d: "Medium" }, { t: "Find K Pairs with Smallest Sums", slug: "find-k-pairs-with-smallest-sums", d: "Medium" }],
  },

  { n: 79,
    goal: "Store words letter by letter so that every shared beginning is stored once.",
    bug: { name: "Halfword Hopper", blurb: "Finds `car` inside `carpet` and swears you stored it. Never looks at the end mark." },
    lesson: [
      { h: "Words that share a path", p: "A **trie** (say \"try\") is a tree of letters. Each edge is one character, and the path from the root spells a beginning of a word. `car`, `cart` and `cat` share the path c, a and split only after that.\n\nA node can have as many children as there are letters, so children live in a map or in an array of 26 places. The node itself does not need to store its word: the way to it **is** the word.", key: "In a trie, a node stands for a prefix, and the path spells it." },
      { h: "Insert and search", p: "Both walk one step per letter. Insert creates missing nodes on the way, search gives up at the first missing one. At the end of a word, insert leaves an **end mark**.", code: { py: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True             # a word ends here

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node:
                return False
            node = node[ch]
        return "$" in node`, js: `class Trie {
  constructor() {
    this.root = new Map();
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.has(ch)) node.set(ch, new Map());
      node = node.get(ch);
    }
    node.set("$", true);             // a word ends here
  }
  search(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.has(ch)) return false;
      node = node.get(ch);
    }
    return node.has("$");
  }
}` } },
      { h: "Why the end mark matters", p: "Store only `carpet` and search for `car`. The walk succeeds, because c, a and r are there. But nobody stored `car`.\n\nThe end mark tells a **word** from a mere **prefix**. A search needs it, a question like \"does any word start with `car`?\" does not. A word can also end in the middle of a path: with `car` and `carpet` stored, the node for `car` has the mark and still has children.", key: "Search checks the end mark, starts-with does not." },
      { h: "What it costs, and when to use it", p: "Every operation takes O(L) for a word of length L, no matter how many words are stored. A hash set looks up whole words just as fast and uses less memory. So do not reach for a trie only to test membership.\n\nThe trie wins as soon as **prefixes** matter: autocomplete, \"how many words start with\", the longest stored prefix of a text. In a hash set, words with the same beginning are scattered. In a trie they hang below one node." },
      { h: "Store more on the nodes", p: "A node stands for all words below it, so it is a good place for a summary: a counter, the best word so far, a list of three suggestions. Update it while you insert, and a prefix question becomes one short walk.", code: { py: `def insert(root, word):
    node = root
    for ch in word:
        node = node.setdefault(ch, {"count": 0})
        node["count"] += 1     # one more word passes here

def count_prefix(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node:
            return 0
        node = node[ch]
    return node["count"]       # for a non-empty prefix`, js: `const newNode = () => ({ next: new Map(), count: 0 });

function insert(root, word) {
  let node = root;
  for (const ch of word) {
    if (!node.next.has(ch)) node.next.set(ch, newNode());
    node = node.next.get(ch);
    node.count++;              // one more word passes here
  }
}
function countPrefix(root, prefix) {
  let node = root;
  for (const ch of prefix) {
    node = node.next.get(ch);
    if (!node) return 0;
  }
  return node.count;           // for a non-empty prefix
}` } },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does one edge of a trie stand for?", o: ["One character", "One whole word", "One hash bucket", "One word count"], why: "The characters along the path from the root spell a prefix." },
      { t: "num", d: 1, q: "You insert `tea`, `ten` and `to` into an empty trie. How many nodes are there besides the root?", a: 5, why: "t, te, tea, ten and to. The shared beginnings t and te are stored once." },
      { t: "mcq", d: 1, q: "Only `cart` is stored. You search for `car` and the walk succeeds. What decides the result?", o: ["Whether the last node has an end mark", "Whether the last node has children", "Whether the root has a child `c`", "How deep the last node is"], why: "The end mark says that a word stops here. Without it `car` is only a prefix." },
      { t: "mcq", d: 1, q: "A trie holds n words. What does looking up one word of length L cost?", o: ["O(L)", "O(n)", "O(L · n)", "O(L + n)"], why: "One step per letter. The number of stored words does not matter." },
      { t: "out", d: 2, q: "What does this print?", code: `def build(words):
    root = {}
    for w in words:
        node = root
        for c in w:
            node = node.setdefault(c, {})
        node["$"] = True
    return root
print(sorted(build(["dog", "do", "cat"])["d"]["o"]))`, o: ["['$', 'g']", "['g']", "['$']", "['do', 'dog']"], why: "At the node for `do` a word ends, so the mark is there, and `dog` continues with g." },
      { t: "bug", d: 2, q: "Should tell whether the exact word was inserted; insert sets node[\"$\"]. Which line is wrong?", code: `def search(root, word):
    node = root
    for c in word:
        if c not in node:
            return False
        node = node[c]
    return True`, line: 7, fix: `    return "$" in node`, check: `t = {"c": {"a": {"r": {"t": {"$": True}}}}}
assert search(t, "cart") is True
assert search(t, "car") is False
assert search(t, "cat") is False`, why: "Reaching the last letter only proves that the word is a prefix of something. The end mark proves that it was stored." },
      { t: "order", d: 2, q: "Rebuild the insert for a trie of nested dicts.", lines: ["def insert(root, word):", "    node = root", "    for c in word:", "        if c not in node:", "            node[c] = {}", "        node = node[c]", "    node[\"$\"] = True"], check: `t = {}
insert(t, "at")
insert(t, "a")
assert t == {"a": {"$": True, "t": {"$": True}}}`, why: "Create the child if it is missing, then step into it. The mark is set once, after the last letter." },
      { t: "multi", d: 2, q: "Which questions does a trie answer much better than a hash set of the same words? Pick all.", o: ["How many words start with `qua`?", "Which words start with `be`?", "Is the word `bee` stored?", "How many words are stored?"], n: 2, why: "Prefix questions need all words with one beginning together. For whole words and totals a hash set is already fast." },
      { t: "mcq", d: 3, q: "In a search pattern, `.` matches any one letter. What should the trie search do at a `.`?", o: ["Try every child, succeed if any does", "Follow the child with the most words", "Stay at the node and skip the letter", "Return True, since anything matches"], why: "Each child could be the right letter, so this step branches. The rest of the pattern still has to match below." },
      { t: "mcq", d: 3, q: "You look for 10,000 words in a letter grid. Why is a trie better than one search per word?", o: ["One walk tests all words with that prefix", "It makes backtracking unnecessary", "It finds the letter positions in O(1)", "It stops two words sharing a cell"], why: "Walk the grid and the trie together: a dead end in the trie rules out every word at once. Backtracking is still needed." },
    ],
    code: { title: "Shortest Calls", level: "Medium",
      prompt: "Mother duck is tired of calling full names. For every name in `names` find the shortest **prefix** that no other name in the list starts with. If there is no such prefix, because the whole name is the beginning of another one, use the full name.\n\nReturn the calls in the same order as the names. The names are distinct, not empty, and use lowercase letters.\n\nExample: for `dilly`, `dally` and `dot` the calls are `di`, `da` and `do`.\n\nUp to 20,000 names, so comparing every pair is too slow.",
      fn: "shortestCalls", args: ["names"],
      tests: [{ args: [["dilly", "dally", "dot"]], out: ["di", "da", "do"] }, { args: [["quack", "quaint", "mo"]], out: ["quac", "quai", "m"] }, { args: [["ann", "anna", "bo"]], out: ["ann", "anna", "b"] }, { args: [[]], out: [] }, { args: [["solo"]], out: ["s"] }, { args: [["a", "b", "c"]], out: ["a", "b", "c"] }, { args: [["a", "ab", "abc", "abcd"]], out: ["a", "ab", "abc", "abcd"] }, { args: [["zebra", "dog", "duck", "dove"]], out: ["z", "dog", "du", "dov"] }, { args: [["pip", "pop", "pup", "pep", "pap"]], out: ["pi", "po", "pu", "pe", "pa"] }],
      perf: { make: () => { const a = [], s = "bcdfghjklm"; for (let i = 0; i < 20000; i++) { let x = i, w = ""; for (let k = 0; k < 5; k++) { w += s[x % 10]; x = Math.floor(x / 10); } a.push(w + "ling"); } return [a]; }, note: "20,000 names. Comparing every pair is 200 million comparisons." },
      hints: ["For one name, try its prefixes from short to long. What do you need to know about each prefix?", "Count how many names pass through each prefix. A trie node is a good place for that counter.", "Insert all names and add 1 to every node on the way. Then walk each name again and stop at the first node with count 1. If there is none, use the full name."],
      sol: { py: `def shortestCalls(names):
    root = {}
    for name in names:
        node = root
        for ch in name:
            node = node.setdefault(ch, {"count": 0})
            node["count"] += 1          # one more name passes here
    calls = []
    for name in names:
        node, call = root, name
        for i, ch in enumerate(name):
            node = node[ch]
            if node["count"] == 1:      # only this name is left
                call = name[:i + 1]
                break
        calls.append(call)
    return calls`, js: `function shortestCalls(names) {
  const newNode = () => ({ next: new Map(), count: 0 });
  const root = newNode();
  for (const name of names) {
    let node = root;
    for (const ch of name) {
      if (!node.next.has(ch)) node.next.set(ch, newNode());
      node = node.next.get(ch);
      node.count++;                     // one more name passes here
    }
  }
  return names.map((name) => {
    let node = root;
    for (let i = 0; i < name.length; i++) {
      node = node.next.get(name[i]);
      if (node.count === 1) return name.slice(0, i + 1);  // only this name is left
    }
    return name;
  });
}` },
      cx: { t: "O(total letters)", s: "O(total letters)" } },
    side: [{ t: "Implement Trie (Prefix Tree)", slug: "implement-trie-prefix-tree", d: "Medium" }, { t: "Design Add and Search Words Data Structure", slug: "design-add-and-search-words-data-structure", d: "Medium" }, { t: "Replace Words", slug: "replace-words", d: "Medium" }],
  },

  { n: 80,
    goal: "Read the question, pick the right tree, and take the crown.",
    bug: { name: "The Antler King", blurb: "Every antler splits in two, and every tip dares you to pick the wrong branch." },
    lesson: [
      { h: "Field notes: which walk?", p: "Ask what a node needs before it can do its work.\n\n- Something from its **ancestors** (range, depth, path so far): pass it down as an argument, preorder style\n- Something from its **children** (size, height, best arm): return it, postorder style\n- Rows, nearest, widest: level order with a queue\n- Sorted order in a BST: inorder\n\nIf the answer is a path that bends, return one arm and record the bend.", key: "Down as arguments, up as return values, sideways with a queue." },
      { h: "Field notes: BST or heap?", p: "Both are trees with an order, but they answer different questions.\n\n- **BST**: find any key, the next larger one, the k-th one, a range. O(h), so it needs balance\n- **Heap**: only the smallest or largest, again and again, while items arrive. O(log n), always\n\nA heap cannot search for a value quickly. A BST can find its minimum but needs more care. Signal words for the heap: top k, next event, merge, median." },
      { h: "Field notes: when it is a trie", p: "Words plus the word **prefix** (starts with, autocomplete, shortest unique beginning, dictionary against a letter grid) means trie. For whole words alone, use a hash set.\n\nBefore you code any tree problem, say three things aloud: what the empty tree returns, what one node returns, and how two answers combine. Then check a tree with one long side. That is where most bugs live, and where recursion gets deep.", key: "Empty tree, single node, one-sided tree: test these three first." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You print a folder tree, each folder before its contents. Which walk is that?", o: ["Preorder", "Inorder", "Postorder", "Level order"], why: "The parent comes first, then everything inside it. Postorder would be right for adding up folder sizes." },
      { t: "mcq", d: 1, q: "Tasks keep arriving, and you always need the most urgent one next. Which structure fits?", o: ["A heap", "A trie", "A sorted array", "A hash map"], why: "A heap gives the extreme item with O(log n) per change. A sorted array needs O(n) for an insert." },
      { t: "num", d: 1, q: "A heap is stored in an array from index 0. What is the index of the left child of index 6?", a: 13, why: "2 · 6 + 1 = 13, and the right child is at 14." },
      { t: "mcq", d: 1, q: "Which walk of a tree must be strictly rising if the tree is a BST with distinct keys?", o: ["Inorder", "Preorder", "Postorder", "Level order"], why: "Inorder lists the smaller subtree, the node, then the larger subtree." },
      { t: "mcq", d: 1, q: "Which structure stores the shared beginning of `quack` and `quaint` only once?", o: ["A trie", "A hash set", "A min-heap", "A sorted array"], why: "Both words follow the same path q, u, a and split after it." },
      { t: "bug", d: 2, q: "Should return the number of nodes on the shortest way from the root to a leaf. Which line is wrong?", code: `def min_depth(t):
    if t is None:
        return 0
    a = min_depth(t.left)
    b = min_depth(t.right)
    return 1 + min(a, b)`, line: 6, fix: `    return 1 + (min(a, b) or max(a, b))`, check: `class N:
    def __init__(s, l=None, r=None): s.left, s.right = l, r
assert min_depth(N()) == 1
assert min_depth(N(N())) == 2
assert min_depth(N(None, N(N(), N(N())))) == 3
assert min_depth(N(N(), N(N()))) == 2`, why: "A missing child has depth 0, but it is not a leaf. With one child you must take the side that exists." },
      { t: "bug", d: 2, q: "Should return the k largest values in rising order (k ≥ 1). Which line is wrong?", code: `def k_largest(a, k):
    h = []
    for x in a:
        heappush(h, x)
        if len(h) >= k:
            heappop(h)
    return sorted(h)`, line: 5, fix: `        if len(h) > k:`, check: `from heapq import heappush, heappop
assert k_largest([4, 1, 7, 3], 2) == [4, 7]
assert k_largest([5], 1) == [5]`, why: "Evict only when there is one too many. With >= the heap never keeps more than k - 1 values." },
      { t: "num", d: 2, q: "Each list is the insertion order of a BST. What does this print?", code: `def h(keys):
    if not keys:
        return 0
    r = keys[0]
    lo = [k for k in keys if k < r]
    hi = [k for k in keys if k > r]
    return 1 + max(h(lo), h(hi))
print(h([6, 2, 9, 1, 4, 5]))`, a: 4, run: true, why: "The first key is the root, the rest splits into both sides. The longest way down is 6, 2, 4, 5." },
      { t: "out", d: 2, q: "What does this print?", code: `import heapq
h = [(2, "b"), (1, "z"), (2, "a")]
heapq.heapify(h)
out = ""
while h:
    out += heapq.heappop(h)[1]
print(out)`, o: ["zab", "zba", "abz", "bza"], why: "Tuples compare by the first item. The tie between the two 2s is broken by the second item, so a comes before b." },
      { t: "order", d: 2, q: "Rebuild a function that turns a sorted list into a balanced BST of (key, left, right).", lines: ["def build(a):", "    if not a:", "        return None", "    m = len(a) // 2", "    left = build(a[:m])", "    return (a[m], left, build(a[m + 1:]))"], check: `assert build([]) is None
assert build([1, 2, 3]) == (2, (1, None, None), (3, None, None))
assert build([5, 8]) == (8, (5, None, None), None)`, why: "The middle becomes the root, so both sides get about half of the keys and the height stays near log2(n)." },
      { t: "multi", d: 2, q: "n items each. Which of these take O(log n) in the worst case? Pick all.", o: ["Popping the top of a min-heap", "Finding a key in a balanced BST", "Finding a given value in a min-heap", "Finding the maximum of a min-heap"], n: 2, why: "A heap does not say which side a value is on, so searching it means looking at O(n) items. Its maximum can be in any leaf." },
      { t: "mcq", d: 3, q: "You only have the preorder of a BST with distinct keys. Can you rebuild the tree?", o: ["Yes, sorting it gives the inorder", "No, two BSTs can share a preorder", "Only if the tree is balanced", "Only with the postorder as well"], why: "The inorder of a BST is its sorted keys, and preorder plus inorder describe exactly one tree." },
      { t: "num", d: 3, q: "Two median heaps: the lower half has 4 values with top 7, the upper half 4 values with top 12. You add 10. What is the median now?", a: 10, why: "10 lies between 7 and 12, so of the nine sorted values it is the fifth, the one in the middle." },
      { t: "num", d: 3, q: "A heap of 50 values is stored in indices 0 to 49. What is the largest index that still has a child?", a: 24, why: "It is the parent of the last item: (49 - 1) // 2 = 24. Building a heap starts sifting down there." },
      { t: "mcq", d: 3, q: "Autocomplete must show the 3 most played songs for any prefix right away. What do you store?", o: ["The top 3 on every trie node", "Each song only on its last trie node", "One big heap of all songs", "One list of all songs sorted by plays"], why: "Then a query is one short walk. The other choices have to look through many songs for each prefix." },
      { t: "num", d: 3, q: "Trees are (value, left, right). What does this print?", code: `best = -99
def f(t):
    global best
    if not t: return 0
    a, b = max(0, f(t[1])), max(0, f(t[2]))
    best = max(best, t[0] + a + b)
    return t[0] + max(a, b)
n = lambda v, l=None, r=None: (v, l, r)
f(n(-5, n(4, n(6), n(3)), n(2))); print(best)`, a: 13, run: true, why: "The best path bends at 4: 6 + 4 + 3 = 13. Through the root it would be 6 + 4 - 5 + 2 = 7." },
    ],
    code: { title: "Songs of the Mangrove", level: "Hard",
      prompt: "The Antler King only steps aside for a duck that can guess his song. Build the suggestion box.\n\n`songs` is a list of distinct lowercase titles, and `plays[i]` says how often `songs[i]` was played. For every string in `prefixes` return up to `k` songs that start with it:\n\n- more plays first\n- equal plays: alphabetical order\n\nReturn a list with one list of songs per prefix. If nothing matches, that list is empty. The empty prefix `\"\"` matches every song. `k` is at least 1.\n\nUp to 5,000 songs and 20,000 prefixes: looking at all songs for every prefix is too slow.",
      fn: "suggest", args: ["songs", "plays", "prefixes", "k"],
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
      perf: { make: () => { const songs = [], plays = [], pre = [], s = "aeioubdgkl"; for (let i = 0; i < 5000; i++) { let x = i, w = ""; for (let k = 0; k < 5; k++) { w += s[x % 10]; x = Math.floor(x / 10); } songs.push(w); plays.push((i * 7919) % 1000); } for (let i = 0; i < 20000; i++) pre.push(songs[(i * 31) % 5000].slice(0, 1 + (i % 4))); return [songs, plays, pre, 5]; }, note: "5,000 songs, 20,000 prefixes. Scanning every song for every prefix is 100 million checks." },
      hints: ["A trie node stands for all songs with that prefix. What could you store on it so that a query is only a short walk?", "Each node needs at most k songs. In which order should you insert the songs so that the first k to pass a node are the right ones?", "Sort the songs by plays (high to low), then by title. Insert them in that order and add the song to each node on its way while the node has fewer than k. A query walks its prefix and returns the list it finds."],
      sol: { py: `def suggest(songs, plays, prefixes, k):
    # best songs first: then the first k to pass a node are its top k
    order = sorted(range(len(songs)), key=lambda i: (-plays[i], songs[i]))
    root = {"top": []}
    for i in order:
        node = root
        if len(node["top"]) < k:
            node["top"].append(songs[i])
        for ch in songs[i]:
            node = node.setdefault(ch, {"top": []})
            if len(node["top"]) < k:
                node["top"].append(songs[i])
    out = []
    for prefix in prefixes:
        node = root
        for ch in prefix:
            node = node.get(ch)
            if node is None:
                break
        out.append(list(node["top"]) if node else [])
    return out`, js: `function suggest(songs, plays, prefixes, k) {
  const newNode = () => ({ next: new Map(), top: [] });
  // best songs first: then the first k to pass a node are its top k
  const order = songs.map((_, i) => i).sort((a, b) =>
    plays[b] - plays[a] || (songs[a] < songs[b] ? -1 : 1));
  const root = newNode();
  for (const i of order) {
    let node = root;
    if (node.top.length < k) node.top.push(songs[i]);
    for (const ch of songs[i]) {
      if (!node.next.has(ch)) node.next.set(ch, newNode());
      node = node.next.get(ch);
      if (node.top.length < k) node.top.push(songs[i]);
    }
  }
  return prefixes.map((prefix) => {
    let node = root;
    for (const ch of prefix) {
      node = node.next.get(ch);
      if (!node) return [];
    }
    return [...node.top];
  });
}` },
      cx: { t: "O(n log n + letters)", s: "O(letters · k) at most" } },
    side: [{ t: "Binary Tree Maximum Path Sum", slug: "binary-tree-maximum-path-sum", d: "Hard" }, { t: "Serialize and Deserialize Binary Tree", slug: "serialize-and-deserialize-binary-tree", d: "Hard" }, { t: "Find Median from Data Stream", slug: "find-median-from-data-stream", d: "Hard" }],
  },
]);
