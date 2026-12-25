/* Region 5: Linklog Lagoon. Linked lists, levels 41-50. */
{
/* helpers for the hidden checks of list questions: mk builds a list, un reads it back (at most 60 nodes, in case of a loop) */
const LL = `auto mk = [](vector<int> a) {
    ListNode* h = nullptr;
    for (int i = (int)a.size() - 1; i >= 0; i--) h = new ListNode(a[i], h);
    return h;
};
auto un = [](ListNode* h) {
    vector<int> o;
    for (; h && o.size() < 60; h = h->next) o.push_back(h->val);
    return o;
};
`;
Q.levels(5, [
  { n: 41,
    goal: "Follow links from node to node, and tell a pointer apart from the node it points to.",
    bug: { name: "Null Gnat", blurb: "Asks a missing node for its next. Crashes exactly one step past the end." },
    lesson: [
      { h: "Logs on a rope", p: "A `vector` keeps its items side by side, so item 500 is easy to locate. A **linked list** does not. Each item lives in its own **node**, somewhere in memory, and holds two things: a value and a rope to the next node.\n\nIn C++ that is `struct ListNode { int val; ListNode* next; };`. You keep only the first node, the **head**. The last node's rope is tied to nothing: `nullptr`." },
      { h: "What a pointer is", p: "The rope is a **pointer**: a variable that holds an address, the place in memory where something lives. `new ListNode(8)` makes a node and hands you its address. If `p` is a pointer to a node:\n\n- `*p` is the node itself\n- `p->val` is its value, short for `(*p).val`\n- `p == nullptr` means it points to nothing\n\nCopying a pointer copies the address, not the node.", code: `ListNode* a = new ListNode(8);  // a holds an address
ListNode* b = a;                // the same address
b->val = 5;                     // changes the one node
cout << a->val << " " << (a == b);`, out: "5 1", key: "A pointer is an address. Copy it, and two names lead to the same node." },
      { h: "Building and walking", p: "`new ListNode(3, c)` makes a node that holds 3 and points to `c`. So you can build a list from its last node to its first.\n\nTo visit every node, start at the head and follow `next` until you fall off the end. That loop is the base of almost everything in this lagoon. `while (p)` is the short way to write `while (p != nullptr)`.", code: `int total(ListNode* head) {
    int sum = 0;
    ListNode* p = head;
    while (p) {               // p points to a real node
        sum += p->val;
        p = p->next;          // step to the next log
    }
    return sum;
}
ListNode* c = new ListNode(6);
ListNode* b = new ListNode(3, c);
ListNode* head = new ListNode(8, b);   // 8 -> 3 -> 6
cout << total(head);`, out: "17" },
      { h: "Moving a finger, cutting a rope", p: "Two lines look alike and do very different things:\n\n- `p = p->next` moves your **finger**. The list stays the same.\n- `p->next = x` ties a **rope**. The list itself changes.\n\nWhen a function takes `ListNode* head`, it gets its own copy of the address. Moving that copy is safe: the caller's `head` still points to the first node.", key: "`p = ...` moves a finger. `p->next = ...` changes the list." },
      { h: "What it costs", p: "Compare with an array of n items:\n\n- read item k: array O(1), list O(k), because you walk there\n- insert at the front: array O(n), list O(1), because nothing shifts\n- insert or delete next to a node you already hold: list O(1)\n\nSo a list is good when you add and remove at known places. It is bad when you jump around by index.", key: "Lists trade fast indexing for cheap cutting and splicing." },
      { h: "Guard the order of your checks", p: "`p->next` with `p == nullptr` is undefined behaviour, and nearly always a crash. If you need two things to exist, test the nearer one first: `while (p && p->next)`. `&&` stops at the first false, so `p->next` is only read when `p` is real.\n\nTest every list function on three lists: empty, one node, two nodes. Most bugs live there.", code: `int lastValue(ListNode* head) {
    if (!head) return -1;     // an empty list
    ListNode* p = head;
    while (p->next) p = p->next;   // stop ON the last node
    return p->val;
}
cout << lastValue(new ListNode(4, new ListNode(9)));
cout << " " << lastValue(nullptr);`, out: "9 -1" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does `next` hold in the last node of a singly linked list?", o: ["`nullptr`", "The address of the first node", "Its own address", "The number of nodes"], why: "There is no node after it, and `nullptr` is how you notice the end." },
      { t: "mcq", d: 1, q: "How do you reach node number k of a singly linked list?", o: ["Walk there from the head, O(k)", "Jump there with `head[k]`, O(1)", "Halve the list again and again, O(log k)", "Walk back from the tail, O(1)"], why: "Nodes are scattered in memory. Only the ropes tell you where the next one is, so `head[k]` would read memory that is no node at all." },
      { t: "num", d: 1, q: "The list is 8 → 3 → 6 → 1 and you start at the head. How many `next` steps bring you to the node holding 1?", a: 3, why: "8 to 3, 3 to 6, 6 to 1. Four nodes are joined by three ropes." },
      { t: "mcq", d: 1, q: "What does the line `p = p->next;` change?", o: ["Which node p points to", "Which node comes after p", "The length of the list", "The value stored in the node"], why: "It only moves the finger. No rope in the list is touched." },
      { t: "out", d: 2, q: "What does this print?", code: `ListNode* c = new ListNode(3);
ListNode* b = new ListNode(2, c);
ListNode* a = new ListNode(1, b);
b->val = 9;
b = b->next;
cout << a->val << " " << a->next->val << " " << b->val;`, o: ["1 9 3", "1 2 3", "1 9 9", "1 3 3"], why: "`b->val = 9` changes the second node itself, so `a->next` sees it too. Moving b afterwards changes nothing in the list." },
      { t: "bug", d: 2, q: "Should count the nodes, 0 for an empty list. Which line is wrong?", code: `int length(ListNode* head) {
    int n = 0;
    ListNode* p = head;
    while (p->next) {
        n++;
        p = p->next;
    }
    return n;
}`, line: 4, fix: `    while (p) {`, check: LL + `assert(length(mk({5, 6, 7})) == 3);
assert(length(mk({5})) == 1);
assert(length(nullptr) == 0);`, why: "`while (p->next)` stops on the last node without counting it, and it crashes on an empty list. Count while p itself exists." },
      { t: "order", d: 2, q: "Rebuild it: turn a vector into a linked list in the same order, starting from the end.", lines: ["ListNode* build(const vector<int>& a) {", "    ListNode* head = nullptr;", "    for (int i = (int)a.size() - 1; i >= 0; i--)", "        head = new ListNode(a[i], head);", "    return head;", "}"], check: LL + `assert((un(build({4, 5, 6})) == vector<int>{4, 5, 6}));
assert(build({}) == nullptr);`, why: "Each new node goes in front of what exists, so the last value must be added first." },
      { t: "mcq", d: 2, q: "`p` may be `nullptr`. Which loop condition can crash?", o: ["while (p->next && p)", "while (p && p->next)", "while (p != nullptr)", "while (p)"], why: "It reads `p->next` before it asks whether `p` exists. Test the nearer thing first." },
      { t: "mcq", d: 3, q: "You hold only a node `p` in the middle of a singly linked list. You need the node before it. What can you do?", o: ["Nothing: no rope leads backwards", "Use `p - 1`, the address before p", "Read `p->prev`, every node has one", "Walk to the end, which links to the head"], why: "Every rope points forward. `p - 1` works inside an array, but list nodes are not neighbours in memory. Without the head, the earlier nodes are out of reach." },
      { t: "mcq", d: 3, q: "You add 1,000 values at the end, one by one, walking there from the head each time. How many steps in total?", o: ["About 500,000", "About 1,000", "About 2,000", "About 10,000"], why: "The walks get longer: 0 + 1 + 2 + ... + 999 is about 500,000. Keep a pointer to the last node and each add is O(1)." },
    ],
    code: { title: "Rising Logs", level: "Warm-up",
      prompt: "A raft is a linked list of log weights, given by its `head`. Return how many logs are **heavier than the log right before them**.\n\nThe first log has nothing before it, so it never counts. An empty raft (`head` is `nullptr`) gives `0`.\n\nExample: in 3 → 5 → 5 → 2 → 8 the answer is 2 (the first 5 and the 8).",
      sig: "int risingLogs(ListNode* head)",
      tests: [{ args: [[3, 5, 5, 2, 8]], out: 2 }, { args: [[1, 2, 3, 4]], out: 3 }, { args: [[]], out: 0 }, { args: [[7]], out: 0 }, { args: [[9, 4, 1]], out: 0 }, { args: [[2, 2, 2]], out: 0 }, { args: [[-5, -3, -4, 0]], out: 2 }, { args: [[1, 0, 1, 0, 1]], out: 2 }],
      hints: ["Walk along the list and compare each node with the one after it.", "Stop when the node you stand on has no next node. An empty list needs care too.", "Start with `p = head`. While `p && p->next`: if `p->next->val > p->val` add one, then `p = p->next`."],
      sol: `int risingLogs(ListNode* head) {
    int rises = 0;
    ListNode* p = head;
    while (p && p->next) {        // p first, then p->next
        if (p->next->val > p->val) rises++;
        p = p->next;
    }
    return rises;
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Convert Binary Number in a Linked List to Integer", slug: "convert-binary-number-in-a-linked-list-to-integer", d: "Easy" }, { t: "Design Linked List", slug: "design-linked-list", d: "Medium" }, { t: "Linked List Components", slug: "linked-list-components", d: "Medium" }],
  },

  { n: 42,
    goal: "Splice nodes in and cut them out without losing the rest of the list.",
    bug: { name: "Adrift Ant", blurb: "Cuts the rope first, then wonders where the rest of the raft went." },
    lesson: [
      { h: "Insert: tie on before you let go", p: "To put `node` after `p`, two ropes must change. The order matters:\n\n- first `node->next = p->next`: the new log holds on to the rest\n- then `p->next = node`: `p` lets go of the rest and takes the new log\n\nThe other way round, `p->next` already points to the new log when you copy it, so the log gets tied to itself and the rest drifts away.", key: "Tie the new node to the rest first, then tie the old node to the new one." },
      { h: "Delete: skip it, then free it", p: "Make the rope pass the node by. You must hold the node **before** it, because that rope is the one that changes.\n\nIn C++ this is only half the job. A node made with `new` stays in memory until somebody calls `delete` on it. If nobody can reach it any more and nobody deleted it, that is a **leak**. So whoever cuts a node out keeps its address and deletes it.", code: `void insertAfter(ListNode* p, int val) {
    p->next = new ListNode(val, p->next);
}
void deleteAfter(ListNode* p) {
    ListNode* gone = p->next;
    if (!gone) return;         // nothing to remove
    p->next = gone->next;      // skip it
    delete gone;               // give its memory back
}
ListNode* head = new ListNode(1, new ListNode(2));
insertAfter(head, 7);          // 1 -> 7 -> 2
deleteAfter(head->next);       // 1 -> 7
cout << head->val << " " << head->next->val;`, out: "1 7" },
      { h: "Dangling pointers", p: "After `delete gone` the variable `gone` still holds the old address, but the node is no longer yours. Such a pointer is **dangling**. Reading `gone->next` now is undefined behaviour: it may even seem to work.\n\n- Read what you need **before** the `delete`.\n- Delete each node exactly once.\n- Make sure no rope still leads to it.", key: "First take the next address, then delete. Never the other way round." },
      { h: "The head has nobody before it", p: "If the first node must go, the **head itself** moves on. But a function with a `ListNode* head` parameter moves only its own copy. So either **return** the new head, or take a **reference to the pointer**, `ListNode*&`. Then the function changes the caller's pointer.\n\nSuch a function can cut the node behind any rope: the head, or a `next` in the middle.", code: `// cuts out the node that this rope leads to
void cut(ListNode*& rope) {
    ListNode* gone = rope;
    rope = gone->next;
    delete gone;
}
ListNode* head = new ListNode(4, new ListNode(9));
head->next->next = new ListNode(5);   // 4 -> 9 -> 5
cut(head);                            // 9 -> 5
cut(head->next);                      // 9
cout << head->val << " " << (head->next == nullptr);`, out: "9 1" },
      { h: "Do not step after a delete", p: "When you delete while walking, look at `p->next`. If it is bad, cut it and **stay** where you are, because the new neighbour may be bad as well. Step forward only when the neighbour is fine.\n\nAt the front there may be several bad nodes in a row. One `if` removes one of them. You need a `while`.", key: "After a delete, look again. Step only when the next node stays.", code: `void cut(ListNode*& rope) {
    ListNode* gone = rope;
    rope = gone->next;
    delete gone;
}
ListNode* removeAll(ListNode* head, int bad) {
    while (head && head->val == bad) cut(head);
    ListNode* p = head;
    while (p && p->next) {
        if (p->next->val == bad) cut(p->next);  // stay
        else p = p->next;                       // step
    }
    return head;
}
ListNode* h = new ListNode(6, new ListNode(1));
h->next->next = new ListNode(6);      // 6 -> 1 -> 6
h = removeAll(h, 6);
cout << h->val << " " << (h->next == nullptr);`, out: "1 1" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You insert `node` after `p`. Which line must come first?", o: ["node->next = p->next;", "p->next = node;", "p = node;", "node->next = p;"], why: "The new node must hold the rest before p lets go of it." },
      { t: "mcq", d: 1, q: "What does `p->next = p->next->next;` do?", o: ["Takes the node after p out of the list", "Takes p itself out of the list", "Moves p forward by two nodes", "Swaps the two nodes after p"], why: "p's rope now skips one node. p itself does not move. The skipped node still sits in memory until you `delete` it." },
      { t: "num", d: 1, q: "How many `next` ropes are written to insert one node between two others in a singly linked list?", a: 2, why: "One in the new node, and one in the node before it." },
      { t: "mcq", d: 1, q: "You already hold the node before the right spot. What does inserting there cost?", o: ["O(1)", "O(n)", "O(log n)", "O(n²)"], why: "Two assignments, whatever the length. Only finding the spot takes a walk." },
      { t: "out", d: 2, q: "The two ropes are tied in the wrong order. What does this print?", code: `ListNode* h = new ListNode(1, new ListNode(2));
ListNode* x = new ListNode(7);
h->next = x;
x->next = h->next;
cout << h->val << " " << h->next->val << " "
     << h->next->next->val;`, o: ["1 7 7", "1 7 2", "1 2 7", "1 7 1"], why: "`h->next` is already x when it is copied, so x points to itself. Node 2 is lost: nobody can reach it, not even to delete it." },
      { t: "bug", d: 2, q: "Should remove every node with value x that comes after the head. Which line is wrong?", code: `void removeRest(ListNode* head, int x) {
    ListNode* p = head;
    while (p && p->next) {
        if (p->next->val == x) {
            ListNode* gone = p->next;
            p->next = gone->next;
            delete gone;
        }
        p = p->next;
    }
}`, line: 9, fix: `        else p = p->next;`, check: LL + `ListNode* h = mk({1, 6, 6, 2});
removeRest(h, 6);
assert((un(h) == vector<int>{1, 2}));
h = mk({1, 6});
removeRest(h, 6);
assert((un(h) == vector<int>{1}));`, why: "After a delete you must look at the new neighbour first. Stepping at once walks past the second of two bad nodes." },
      { t: "order", d: 2, q: "Rebuild it: put `node` right after position k (the head is position 0).", lines: ["void insertAt(ListNode* head, int k, ListNode* node) {", "    ListNode* p = head;", "    for (int i = 0; i < k; i++)", "        p = p->next;", "    node->next = p->next;", "    p->next = node;", "}"], check: LL + `ListNode* h = mk({1, 2, 3});
insertAt(h, 1, new ListNode(9));
assert((un(h) == vector<int>{1, 2, 9, 3}));
h = mk({1});
insertAt(h, 0, new ListNode(9));
assert((un(h) == vector<int>{1, 9}));`, why: "Walk k steps, tie the new node to the rest, then tie p to the new node." },
      { t: "mcq", d: 2, q: "Why does removing the head need special treatment?", o: ["No earlier node has a rope to change", "The head node has no `next` rope", "`delete` does not work on the head", "The other nodes link back to the head"], why: "Every other node is removed by changing the rope before it. For the head you move the head pointer, and the caller must learn about it." },
      { t: "mcq", d: 3, q: "You hold only `p`, a middle node. Its value must vanish from the list in O(1). How?", o: ["Copy the next node into p, then remove that one", "`delete p`, and the list closes the gap itself", "Set `p->next` to `nullptr`, which cuts p out", "Set `p = p->next`, so the old node is skipped"], why: "You cannot reach the rope before p. So let p take over its neighbour's value and remove the neighbour. After `delete p` the node before would hold a dangling pointer. The trick fails only for the last node." },
      { t: "num", d: 3, q: "What number does this print?", code: `ListNode* h = nullptr;
for (int v = 6; v >= 1; v--) h = new ListNode(v, h);
for (ListNode* p = h; p && p->next; p = p->next) {
    ListNode* gone = p->next;
    p->next = gone->next;
    delete gone;
}
int sum = 0;
for (ListNode* p = h; p; p = p->next) sum += p->val;
cout << sum;`, a: 9, run: true, why: "The list is 1 to 6. Each round removes one node and steps to the one after it, so 2, 4 and 6 go. 1 + 3 + 5 = 9." },
    ],
    code: { title: "Raft Repair", level: "Easy",
      prompt: "The raft is a linked list of log weights, given by `head`. In one repair:\n\n- every log with weight `rotten` is cut out (and deleted)\n- right after every log with weight `weak` an extra log of the same weight is spliced in\n\nAll other logs keep their order. `rotten` and `weak` are always different. Return the head of the repaired raft, which may be empty.\n\nExample: 4 → 7 → 2 → 7 with `rotten = 7` and `weak = 2` becomes 4 → 2 → 2.",
      sig: "ListNode* repairRaft(ListNode* head, int rotten, int weak)",
      tests: [{ args: [[4, 7, 2, 7], 7, 2], out: [4, 2, 2] }, { args: [[1, 2, 3], 9, 3], out: [1, 2, 3, 3] }, { args: [[5, 5, 1], 5, 8], out: [1] }, { args: [[], 1, 2], out: [] }, { args: [[6, 6, 6], 6, 1], out: [] }, { args: [[3, 3], 0, 3], out: [3, 3, 3, 3] }, { args: [[1, 9, 9, 2, 9], 9, 1], out: [1, 1, 2] }, { args: [[9, 2, 9, 9, 2], 9, 2], out: [2, 2, 2, 2] }, { args: [[8], 1, 2], out: [8] }],
      hints: ["Treat the front separately: rotten logs may come first, and more than one of them.", "Walk with p on a log that is good. Decide what to do with p itself (double it?) and with `p->next` (cut it?).", "After the front is clean: while p: if p is weak, splice `new ListNode(weak, p->next)` after it and step onto it. Then while `p->next` is rotten, cut it. Then `p = p->next`."],
      sol: `// cuts out the log that this rope leads to
void cut(ListNode*& rope) {
    ListNode* gone = rope;
    rope = gone->next;
    delete gone;
}

ListNode* repairRaft(ListNode* head, int rotten, int weak) {
    while (head && head->val == rotten) cut(head);
    ListNode* p = head;
    while (p) {
        if (p->val == weak) {
            p->next = new ListNode(weak, p->next);
            p = p->next;         // step onto the extra log
        }
        while (p->next && p->next->val == rotten)
            cut(p->next);
        p = p->next;
    }
    return head;
}`,
      cx: { t: "O(n)", s: "O(1) besides the added logs" } },
    side: [{ t: "Remove Linked List Elements", slug: "remove-linked-list-elements", d: "Easy" }, { t: "Delete Node in a Linked List", slug: "delete-node-in-a-linked-list", d: "Medium" }, { t: "Insert Greatest Common Divisors in Linked List", slug: "insert-greatest-common-divisors-in-linked-list", d: "Medium" }],
  },

  { n: 43,
    goal: "Turn every link around in one pass with three pointers.",
    bug: { name: "The Backswimmer", blurb: "Flips a rope before saving the next log, then swims off upside down with half the list." },
    lesson: [
      { h: "Turn the ropes, not the logs", p: "To reverse 1 → 2 → 3 you could copy the values into a `vector` and write them back. That needs O(n) extra space.\n\nBetter: leave every node where it is and make its rope point the other way. Node 2 used to point to 3. Now it should point to 1. When every rope is turned, the old tail is the new head. No `new`, no `delete`: the same nodes, tied differently." },
      { h: "Three fingers", p: "The moment you turn a rope, you lose the way forward. So hold three places: `prev` (the part already turned), `cur` (the log in your hand) and `nxt` (the rest). Save, turn, step.\n\nTwo pointers in one declaration need a star each: `ListNode *a, *b;`. In `ListNode* a, b;` the `b` is a whole node, not a pointer.", key: "Save the next node before you turn the rope.", code: `ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *cur = head;
    while (cur) {
        ListNode* nxt = cur->next;  // save the way forward
        cur->next = prev;           // turn the rope
        prev = cur;                 // step both fingers
        cur = nxt;
    }
    return prev;                    // the old tail
}
ListNode* h = new ListNode(1, new ListNode(2));
h->next->next = new ListNode(3);
for (ListNode* p = reverseList(h); p; p = p->next)
    cout << p->val << " ";`, out: "3 2 1" },
      { h: "What is true after each round", p: "Follow 1 → 2 → 3:\n\n- start: turned part empty, rest 1 2 3\n- round 1: turned 1, rest 2 3\n- round 2: turned 2 → 1, rest 3\n- round 3: turned 3 → 2 → 1, rest empty\n\nAt every moment the list is in two pieces, and `prev` and `cur` are their heads. When `cur` is `nullptr`, `prev` holds everything. That is why you return `prev`.", key: "prev is the head of the finished part. At the end it is the whole answer." },
      { h: "Turning only a piece", p: "Often only part of the list is reversed: the first k nodes, or positions 2 to 4. The same loop does it, stopped after k rounds. Then two loose ends need tying:\n\n- the node that was first in the piece is now **last** and must point to `cur`, the rest\n- whatever came before the piece must point to `prev`, the new first node\n\nKeep a finger on the piece's first node before you begin." },
      { h: "The recursive version", p: "Trust the function to reverse everything after the head. Then the old second node is the tail of that result, so tie the head behind it.\n\nIt reads nicely, but every node adds a call to the call stack: O(n) space. The call stack is small, and a list of a few hundred thousand nodes can overflow it. The loop has no such limit.", code: `ListNode* reverseList(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* newHead = reverseList(head->next);
    head->next->next = head;    // old second node -> head
    head->next = nullptr;
    return newHead;
}
ListNode* h = new ListNode(4, new ListNode(7));
h = reverseList(h);
cout << h->val << " " << h->next->val;`, out: "7 4" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "The reversal loop has ended because `cur` is `nullptr`. What is the new head?", o: ["prev", "cur", "The old head", "The second node"], why: "prev points to the last node you turned, which was the tail. cur is `nullptr` by now." },
      { t: "mcq", d: 1, q: "What must be saved before you write `cur->next = prev;` ?", o: ["The old cur->next", "The old value of prev", "The value inside cur", "The head of the list"], why: "That rope is the only way to the rest of the list, and you are about to overwrite it." },
      { t: "num", d: 1, q: "You reverse a list of 6 nodes with the three-finger loop. How many rounds does the loop run?", a: 6, why: "One round per node, including the first, whose rope becomes `nullptr`." },
      { t: "mcq", d: 1, q: "How much extra space does the loop version need?", o: ["O(1)", "O(n)", "O(log n)", "O(n²)"], why: "Three pointers, however long the list is." },
      { t: "out", d: 2, q: "The list is 1 → 2 → 3 → 4 and the loop stops after two rounds. What does this print?", code: `ListNode *prev = nullptr, *cur = nullptr;
for (int v = 4; v >= 1; v--) cur = new ListNode(v, cur);
for (int i = 0; i < 2; i++) {
    ListNode* nxt = cur->next;
    cur->next = prev;
    prev = cur;
    cur = nxt;
}
cout << prev->val << prev->next->val << cur->val;`, o: ["213", "123", "321", "234"], why: "Two nodes are turned, so prev is 2 → 1. The rest still starts at 3." },
      { t: "bug", d: 2, q: "Should reverse the list. Which line is wrong?", code: `ListNode* rev(ListNode* head) {
    ListNode *prev = nullptr, *cur = head;
    while (cur->next) {
        ListNode* nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}`, line: 3, fix: `    while (cur) {`, check: LL + `assert((un(rev(mk({1, 2, 3}))) == vector<int>{3, 2, 1}));
assert((un(rev(mk({5}))) == vector<int>{5}));
assert(rev(nullptr) == nullptr);`, why: "The loop quits on the last node before turning its rope, so that node is lost. It also crashes on an empty list." },
      { t: "order", d: 2, q: "Rebuild the reversal, using `head` itself as the moving finger.", lines: ["ListNode* rev(ListNode* head) {", "    ListNode* prev = nullptr;", "    while (head) {", "        ListNode* nxt = head->next;", "        head->next = prev;", "        prev = head;", "        head = nxt; }", "    return prev; }"], check: LL + `assert(rev(nullptr) == nullptr);
assert((un(rev(mk({1, 2, 3}))) == vector<int>{3, 2, 1}));`, why: "Save, turn, step. Any other order loses the rest of the list or ties a node to the wrong place." },
      { t: "mcq", d: 2, q: "Reversing 5,000,000 nodes **recursively** crashes, the loop does not. Why?", o: ["Every node adds a call to the stack", "Recursion cannot change a rope", "Every call copies the whole list", "The running time is quadratic"], why: "The time is fine, O(n). But the calls pile up n deep, and the call stack has only a few megabytes." },
      { t: "mcq", d: 3, q: "Reverse only the nodes 2 to 4 of 1 → 2 → 3 → 4 → 5. Which ropes join the edges?", o: ["1 points to 4, and 2 points to 5", "1 points to 2, and 4 points to 5", "1 points to 5, and 4 points to 2", "1 points to 4, and 4 points to 5"], why: "4 is now first in the piece and 2 is last. The result is 1 → 4 → 3 → 2 → 5." },
      { t: "num", d: 3, q: "1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 is reversed in groups of 3. An incomplete group stays as it is. What is the 4th value now?", a: 6, why: "The result is 3 2 1, 6 5 4, 7 8. The second group starts with 6." },
    ],
    code: { title: "Turn the Bow", level: "Easy",
      prompt: "A raft is a linked list, given by `head`. Turn round its **first `k` logs** and leave the rest as it is. Return the new head.\n\nIf the raft has fewer than `k` logs, turn all of them. If `k` is 0 or 1, nothing changes.\n\nExample: 1 → 2 → 3 → 4 → 5 with `k = 3` becomes 3 → 2 → 1 → 4 → 5.\n\nRe-tie the ropes instead of copying values. A raft may be very long, so avoid recursion.",
      sig: "ListNode* turnBow(ListNode* head, int k)",
      tests: [{ args: [[1, 2, 3, 4, 5], 3], out: [3, 2, 1, 4, 5] }, { args: [[1, 2], 5], out: [2, 1] }, { args: [[4, 8, 6], 1], out: [4, 8, 6] }, { args: [[], 3], out: [] }, { args: [[7], 1], out: [7] }, { args: [[1, 2, 3], 0], out: [1, 2, 3] }, { args: [[1, 2, 3], 3], out: [3, 2, 1] }, { args: [[5, 5, 1, 5], 2], out: [5, 5, 1, 5] }, { args: [[9, 8, 7, 6], 2], out: [8, 9, 7, 6] }],
      hints: ["Start from the full reversal and stop it after k rounds.", "After the rounds, prev is the new front and cur is the start of the untouched rest. Which log must be tied to cur?", "If head is `nullptr` or k < 2, return head. Reverse while cur exists and k > 0. The old head is now the last turned log: `head->next = cur`. Return prev."],
      sol: `ListNode* turnBow(ListNode* head, int k) {
    if (!head || k < 2) return head;
    ListNode *prev = nullptr, *cur = head;
    for (; cur && k > 0; k--) {
        ListNode* nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    head->next = cur;     // the old first log is now last
    return prev;
}`,
      cx: { t: "O(k)", s: "O(1)" } },
    side: [{ t: "Reverse Linked List", slug: "reverse-linked-list", d: "Easy" }, { t: "Reverse Linked List II", slug: "reverse-linked-list-ii", d: "Medium" }, { t: "Swap Nodes in Pairs", slug: "swap-nodes-in-pairs", d: "Medium" }],
  },

  { n: 44,
    goal: "Send one pointer at double speed and find the middle in a single pass.",
    bug: { name: "Midpoint Midge", blurb: "Always lands one log beside the middle, but only when the length is even." },
    lesson: [
      { h: "Half the speed, half the way", p: "A list does not know its length. To find the middle you could walk once to count, then walk half the way again.\n\nOr send two ducks. The fast one swims two logs per step, the slow one swims one. When the fast duck reaches the end, the slow duck has covered exactly half the distance. It is standing in the middle.", key: "When fast reaches the end, slow is in the middle." },
      { h: "The code", p: "Fast needs two ropes ahead of it, so check both `fast` and `fast.next` before each step.", code: { py: `def middle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n    return slow`, js: `function middle(head) {\n  let slow = head, fast = head;\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  return slow;\n}` } },
      { h: "Odd and even lengths", p: "With 5 nodes there is one middle: node 3. With 6 nodes there are two candidates, 3 and 4. The start position decides which one you get:\n\n- both start at the head: slow ends on the **second** middle, node 4\n- fast starts at `head.next`: slow ends on the **first** middle, node 3\n\nChoose on purpose. If you plan to cut the list in two, you want the first middle, because you must change **its** rope.", key: "Cutting the list? Start fast at head.next, so slow stops just before the cut." },
      { h: "What the middle is good for", p: "Once you can cut a list in half, several problems open up:\n\n- merge sort on a list: split, sort both halves, merge\n- is it a palindrome? Reverse the second half and compare it with the first\n- pair the first node with the last, the second with the second to last\n\nAll of them use O(1) extra space, because nothing is copied.", code: { py: `def is_palindrome(head):\n    mid = middle(head)\n    a, b = head, reverse(mid)     # from the last level\n    while b:\n        if a.val != b.val:\n            return False\n        a, b = a.next, b.next\n    return True`, js: `function isPalindrome(head) {\n  const mid = middle(head);\n  let a = head, b = reverse(mid);  // from the last level\n  while (b) {\n    if (a.val !== b.val) return false;\n    a = a.next;\n    b = b.next;\n  }\n  return true;\n}` } },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Fast moves two nodes per step, slow moves one. Fast reaches the end. Where is slow?", o: ["In the middle", "At the end as well", "Back at the head", "One node behind fast"], why: "Slow always covers half the distance that fast covers." },
      { t: "num", d: 1, q: "The list is 1 → 2 → 3 → 4 → 5 → 6 → 7 and both pointers start at the head. Which value does slow stop on?", a: 4, why: "Fast visits 1, 3, 5, 7 in three steps. Slow takes three steps too and stands on 4." },
      { t: "mcq", d: 1, q: "Why does the loop test `fast and fast.next`, not just `fast`?", o: ["Because it reads fast.next.next", "Because slow could be None", "Because it makes fast start earlier", "Because it saves one step at the end"], why: "If fast.next is None, reading its next would crash. Fast jumps two ropes, so both must be checked." },
      { t: "mcq", d: 1, q: "The list has 6 nodes and both pointers start at the head. On which node does slow stop?", o: ["Node 4", "Node 3", "Node 5", "Node 6"], why: "Fast goes 1, 3, 5, then off the end: three steps. Slow goes from 1 to 4, the second of the two middles." },
      { t: "out", d: 2, q: "Here fast starts one node ahead. What does this print?", code: `class N:\n    def __init__(s, v, n=None): s.v, s.next = v, n\nh = N(3, N(8, N(1, N(6))))\nslow, fast = h, h.next\nwhile fast and fast.next:\n    slow, fast = slow.next, fast.next.next\nprint(slow.v)`, o: ["8", "1", "3", "6"], why: "Fast goes from node 2 to node 4 and has to stop. Slow took one step, to the first of the two middles." },
      { t: "bug", d: 2, q: "Should cut a list of 2 or more nodes into two halves. Which line is wrong?", code: `def split(head):\n    slow, fast = head, head.next\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n    second = slow\n    slow.next = None\n    return head, second`, line: 6, fix: `    second = slow.next`, check: LL + `a, b = split(mk([1, 2, 3, 4]))\nassert (un(a), un(b)) == ([1, 2], [3, 4])\na, b = split(mk([1, 2, 3]))\nassert (un(a), un(b)) == ([1, 2], [3])`, why: "Slow is the last node of the first half. The second half begins one node later, and it is lost if you do not save it before the cut." },
      { t: "order", d: 2, q: "Rebuild the search for the middle node.", lines: ["def middle(head):", "    slow = fast = head", "    while fast and fast.next:", "        slow, fast = slow.next, fast.next.next", "    return slow"], check: LL + `assert middle(mk([1, 2, 3])).val == 2\nassert middle(mk([1, 2, 3, 4])).val == 3\nassert middle(mk([1])).val == 1\nassert middle(None) is None`, why: "Start together, move while fast has two ropes ahead, and answer with slow." },
      { t: "multi", d: 2, q: "Both pointers start at the head. For which list lengths does slow stop on node 3? Pick all.", o: ["4", "5", "3", "6"], n: 2, why: "Slow stops on node n // 2 + 1. That is 3 for n = 4 and for n = 5." },
      { t: "mcq", d: 3, q: "Is a singly linked list a palindrome? You may use only O(1) extra space. What follows after finding the middle?", o: ["Reverse the second half and compare", "Copy the first half to an array and compare", "Walk back from the tail and compare", "Compare each node with the one after it"], why: "Turned round, the second half can be read from the tail inwards. Copying needs O(n) space, and ropes do not lead back." },
      { t: "mcq", d: 3, q: "In one pass you want the node **one third** of the way along. What do you change?", o: ["Fast moves three nodes per slow step", "Fast starts three nodes ahead of slow", "Slow waits for the first three steps", "Slow moves two nodes and fast three"], why: "Slow must cover a third of fast's distance. A head start only gives a fixed gap, not a fixed share." },
    ],
    code: { title: "Partner Logs", level: "Medium",
      prompt: "On a balanced raft the first log is partnered with the last, the second with the second to last, and so on. With an odd number of logs the middle one stands **alone**.\n\nGiven the `head` of a list with at least one log, return the largest partner weight: the sum of two partners, or the weight of the lone middle log by itself.\n\nExample: 5 → 4 → 2 → 1 has partners 5 + 1 and 4 + 2, so the answer is 6.\n\nWeights may be negative. Can you do it with O(1) extra space?",
      fn: "bestPartners", args: ["head"], types: ["list"],
      tests: [{ args: [[5, 4, 2, 1]], out: 6 }, { args: [[4, 2, 2, 3]], out: 7 }, { args: [[1, 9, 3]], out: 9 }, { args: [[8]], out: 8 }, { args: [[1, 100000]], out: 100001 }, { args: [[-5, -2, -3]], out: -2 }, { args: [[-5, -9, -1, -4]], out: -9 }, { args: [[0, 0, 0, 0, 0]], out: 0 }, { args: [[1, 2, 30, 4, 5, 6]], out: 34 }, { args: [[7, -8, 3, -8, 1]], out: 8 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 60000; i++) a.push((i * 7919) % 100003); return [a]; }, note: "60,000 logs. Walking to the partner of every log from the head is far too slow." },
      hints: ["You need to read the second half backwards. What could you do to its ropes?", "Find the middle, reverse the part after it, then walk both halves together.", "Start fast at head.next so that slow ends on the last node of the first half. Reverse slow.next. Walk a from the head and b from the reversed half. If the length is odd, slow is the lone middle log."],
      sol: { py: `def bestPartners(head):\n    slow, fast = head, head.next\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n    # fast is None exactly when the length is odd\n    best = slow.val if fast is None else None\n    prev, cur = None, slow.next       # reverse the second half\n    while cur:\n        cur.next, prev, cur = prev, cur, cur.next\n    a, b = head, prev\n    while b:\n        pair = a.val + b.val\n        if best is None or pair > best:\n            best = pair\n        a, b = a.next, b.next\n    return best`, js: `function bestPartners(head) {\n  let slow = head, fast = head.next;\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  // fast is null exactly when the length is odd\n  let best = fast === null ? slow.val : -Infinity;\n  let prev = null, cur = slow.next;    // reverse the second half\n  while (cur) {\n    const nxt = cur.next;\n    cur.next = prev;\n    prev = cur;\n    cur = nxt;\n  }\n  for (let a = head, b = prev; b; a = a.next, b = b.next) {\n    best = Math.max(best, a.val + b.val);\n  }\n  return best;\n}` },
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Middle of the Linked List", slug: "middle-of-the-linked-list", d: "Easy" }, { t: "Palindrome Linked List", slug: "palindrome-linked-list", d: "Easy" }, { t: "Delete the Middle Node of a Linked List", slug: "delete-the-middle-node-of-a-linked-list", d: "Medium" }],
  },

  { n: 45,
    goal: "Detect a loop with two pointers, then find the node where it begins.",
    bug: { name: "Whirligig", blurb: "A beetle that swims in circles. Follows next for ever, because nobody told it the end is tied to the middle." },
    lesson: [
      { h: "A list without an end", p: "If the last log is tied to an earlier one, `while p: p = p.next` never stops. There is no None to find.\n\nThe simple defence is to remember every node you visited in a set. Meet one again and you have a loop. It works in O(n) time but needs O(n) space. (Remember the **nodes**, not their values: values may repeat.)" },
      { h: "The tortoise and the hare", p: "Send two pointers at different speeds. Without a loop, the fast one falls off the end. With a loop, both end up going round inside it, and the fast one catches up.", key: "No loop: fast reaches None. Loop: fast meets slow.", code: { py: `def has_loop(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:          # the same node\n            return True\n    return False`, js: `function hasLoop(head) {\n  let slow = head, fast = head;\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n    if (slow === fast) return true;   // the same node\n  }\n  return false;\n}` } },
      { h: "Why they must meet", p: "Could the fast one jump over the slow one for ever? Look at the gap between them, measured round the loop. In each step fast gains two and slow gains one, so the gap shrinks by exactly **one**. A number that falls by one each step cannot skip zero.\n\nSo after slow enters the loop, they meet within one lap. Total time O(n), extra space O(1)." },
      { h: "Where does the loop begin?", p: "They meet somewhere inside the loop, usually not at its entrance. Now move one pointer back to the head and let **both** walk one step at a time. They meet again exactly at the entrance.\n\nWhy? Say the entrance is `a` steps from the head and they met `b` steps into the loop. Slow walked a + b, fast walked twice that. The difference, a + b, is a whole number of laps. So from the meeting point, `a` more steps also end at the entrance.", key: "After they meet: one back to the head, both at speed one, and they meet at the entrance.", code: { py: `def loop_start(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n        if slow is fast:\n            slow = head\n            while slow is not fast:\n                slow, fast = slow.next, fast.next\n            return slow\n    return None`, js: `function loopStart(head) {\n  let slow = head, fast = head;\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n    if (slow === fast) {\n      slow = head;\n      while (slow !== fast) { slow = slow.next; fast = fast.next; }\n      return slow;\n    }\n  }\n  return null;\n}` } },
      { h: "Loops without ropes", p: "Anything of the form \"from here, exactly one next place\" behaves like a linked list. An array where `a[i]` is the next index. A rule that turns one number into another. If there are only finitely many places, you must repeat one sooner or later.\n\nThat is how you find a duplicate in an array of n + 1 numbers from 1 to n without extra memory: two positions with the same value lead to the same next place, which is the entrance of a loop." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "The list has **no** loop. How do the two pointers find out?", o: ["Fast reaches None", "Fast meets slow", "Slow returns to the head", "Both stop at the same time"], why: "Without a loop there is an end, and the fast pointer gets there first." },
      { t: "mcq", d: 1, q: "Both pointers are inside the loop. How does the gap between them change per step?", o: ["It shrinks by one node", "It is cut in half", "It shrinks by two nodes", "It stays the same"], why: "Fast gains 2, slow gains 1. A gap that falls by one at a time must hit zero." },
      { t: "num", d: 1, q: "1 → 2 → 3 → 4 → 5, and node 5 points back to node 3. How many nodes are in the loop?", a: 3, why: "3, 4 and 5 go round. Nodes 1 and 2 are the tail that leads in." },
      { t: "mcq", d: 1, q: "Finding a loop: a set of visited nodes or two pointers. How much extra space does each need?", o: ["Set O(n), pointers O(1)", "Set O(1), pointers O(n)", "Set O(n), pointers O(n)", "Set O(1), pointers O(1)"], why: "Both take O(n) time. The two pointers win on memory." },
      { t: "out", d: 2, q: "From place i you go to nxt[i]. Where do the pointers first meet?", code: `nxt = [1, 2, 3, 4, 2]\nslow = fast = 0\nwhile True:\n    slow = nxt[slow]\n    fast = nxt[nxt[fast]]\n    if slow == fast: break\nprint(slow)`, o: ["3", "2", "4", "0"], why: "Slow visits 1, 2, 3 while fast visits 2, 4, 3. They meet at 3, although the loop begins at 2." },
      { t: "bug", d: 2, q: "Should say whether the list has a loop. Which line is wrong?", code: `def has_loop(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow.val == fast.val:\n            return True\n    return False`, line: 6, fix: `        if slow is fast:`, check: LL + `assert has_loop(mk([7, 1, 7, 7, 7])) is False\nh = mk([1, 2, 3]); h.next.next.next = h.next\nassert has_loop(h) is True`, why: "Different nodes may hold equal values, so ask whether it is the same **node**. Also, fast may just have reached None, and then `fast.val` crashes." },
      { t: "order", d: 2, q: "`meet` is where fast and slow met. Rebuild the search for the entrance of the loop.", lines: ["def entrance(head, meet):", "    p = head", "    while p is not meet:", "        p, meet = p.next, meet.next", "    return p"], check: LL + `ns = [N(i) for i in range(5)]\nfor i in range(4): ns[i].next = ns[i + 1]\nns[4].next = ns[2]\nassert entrance(ns[0], ns[3]) is ns[2]`, why: "Both walk at speed one. They are the same number of steps away from the entrance." },
      { t: "num", d: 2, q: "The loop begins 4 steps after the head. Slow and fast have met. One goes back to the head and both walk one step at a time. After how many steps do they meet?", a: 4, why: "The pointer from the head needs 4 steps to the entrance, and the other one arrives there at the same moment." },
      { t: "mcq", d: 3, q: "Why can fast never jump over slow for ever?", o: ["Seen from slow, it moves one node per step", "It visits every second node, so it meets slow", "The loop is always longer than the tail", "Slow stops when it enters the loop"], why: "Only the relative speed counts: 2 - 1 = 1. Moving one node at a time, it cannot skip slow." },
      { t: "mcq", d: 3, q: "An array of n + 1 numbers from 1 to n: go from i to a[i]. Why does the loop's entrance give the duplicate?", o: ["Two indices lead to the same next place", "Every number points back to itself", "The largest number closes the loop", "The array is sorted by the walk"], why: "The entrance has two ways in: from the tail and from the loop. Two indices that lead to the same place hold the same value." },
    ],
    code: { title: "The Whirlpool", level: "Medium",
      prompt: "Stones are numbered from 0. From stone `i` the current carries the duck to stone `nxt[i]`, or out to open water if `nxt[i]` is `-1`.\n\nThe duck starts on stone 0. If it goes round for ever, return the **first stone it visits twice** (the entrance of the whirlpool). If it reaches open water, return `-1`. If there are no stones, return `-1`.\n\nExample: `[1, 2, 3, 1]` goes 0, 1, 2, 3, 1, ... so the answer is 1.\n\nUp to 100,000 stones. Try to use O(1) extra space.",
      fn: "whirlpool", args: ["nxt"],
      tests: [{ args: [[1, 2, 3, 1]], out: 1 }, { args: [[1, 2, -1]], out: -1 }, { args: [[1, 2, 0]], out: 0 }, { args: [[]], out: -1 }, { args: [[0]], out: 0 }, { args: [[-1]], out: -1 }, { args: [[2, 1, 4, 3, -1]], out: -1 }, { args: [[3, 0, 2, 5, 1, 4, 2]], out: 0 }, { args: [[4, 2, 1, 1, 3]], out: 1 }, { args: [[1, 1]], out: 1 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 100000; i++) a.push(i + 1); a[99999] = 70000; return [a]; }, note: "100,000 stones in one long current. Searching a list of visited stones at every step is too slow." },
      hints: ["This is a linked list in disguise: `nxt[i]` is the rope of stone i.", "Run a slow and a fast pointer. If either reaches -1, there is no whirlpool.", "slow = fast = 0. Move slow once and fast twice, checking for -1 after each move of fast. When they meet, set slow = 0 and move both by one until they are equal."],
      sol: { py: `def whirlpool(nxt):\n    if not nxt:\n        return -1\n    slow = fast = 0\n    while True:\n        for _ in range(2):             # fast moves twice\n            fast = nxt[fast]\n            if fast == -1:\n                return -1              # open water\n        slow = nxt[slow]\n        if slow == fast:\n            break\n    slow = 0                           # now both at speed one\n    while slow != fast:\n        slow, fast = nxt[slow], nxt[fast]\n    return slow`, js: `function whirlpool(nxt) {\n  if (!nxt.length) return -1;\n  let slow = 0, fast = 0;\n  do {\n    for (let step = 0; step < 2; step++) {   // fast moves twice\n      fast = nxt[fast];\n      if (fast === -1) return -1;            // open water\n    }\n    slow = nxt[slow];\n  } while (slow !== fast);\n  slow = 0;                                  // now both at speed one\n  while (slow !== fast) {\n    slow = nxt[slow];\n    fast = nxt[fast];\n  }\n  return slow;\n}` },
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Linked List Cycle", slug: "linked-list-cycle", d: "Easy" }, { t: "Linked List Cycle II", slug: "linked-list-cycle-ii", d: "Medium" }, { t: "Find the Duplicate Number", slug: "find-the-duplicate-number", d: "Medium" }],
  },

  { n: 46,
    goal: "Merge sorted lists by comparing only the two front nodes.",
    bug: { name: "Unzipped Moth", blurb: "Merges two lists neatly, then flies off without the tail that was left over." },
    lesson: [
      { h: "Only the fronts matter", p: "Two rafts are sorted from light to heavy. You want one sorted raft. Which log comes first? It must be one of the two **front** logs, because everything else is at least as heavy as one of them.\n\nTake the lighter front, move that raft up by one, and ask the same question again. That is the whole algorithm." },
      { h: "A dummy node to build on", p: "The first log needs something to be tied to. Start with a throwaway **dummy** node and keep a finger called `tail` on the end of the result. In the end the real list begins at `dummy.next`.", code: { py: `def merge(a, b):\n    dummy = tail = ListNode(0)\n    while a and b:\n        if a.val <= b.val:\n            tail.next = a\n            a = a.next\n        else:\n            tail.next = b\n            b = b.next\n        tail = tail.next\n    tail.next = a or b          # the leftover part\n    return dummy.next`, js: `function merge(a, b) {\n  const dummy = new ListNode(0);\n  let tail = dummy;\n  while (a && b) {\n    if (a.val <= b.val) {\n      tail.next = a;\n      a = a.next;\n    } else {\n      tail.next = b;\n      b = b.next;\n    }\n    tail = tail.next;\n  }\n  tail.next = a || b;           // the leftover part\n  return dummy.next;\n}` } },
      { h: "The leftover is free", p: "When one list runs out, the other may still hold thousands of logs. They are already sorted and already tied together. One rope attaches them all: O(1), where an array would have to copy each item.\n\nThe total time is O(m + n), because each comparison places one log for good. The extra space is O(1): no node is copied, only ropes are re-tied.", key: "Compare the fronts, take the smaller, and tie on the leftover in one move." },
      { h: "Merging many lists", p: "With k sorted lists you could merge them one after another into a growing result. But the early logs are then walked again in every merge: O(N * k) for N logs in total.\n\nMerge in **pairs** instead, like a tournament. After each round half as many lists remain, so there are about log k rounds, and each round touches every log once: O(N log k).", key: "Merge in pairs, not one after another: O(N log k)." },
      { h: "Merge sort for lists", p: "You can now sort any list: find the middle, cut, sort both halves, merge. That is O(n log n), and it never jumps to an index, which lists are bad at.", code: { py: `def sort_list(head):\n    if not head or not head.next:\n        return head\n    slow, fast = head, head.next       # first middle\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n    second, slow.next = slow.next, None   # cut\n    return merge(sort_list(head), sort_list(second))`, js: `function sortList(head) {\n  if (!head || !head.next) return head;\n  let slow = head, fast = head.next;   // first middle\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  const second = slow.next;\n  slow.next = null;                    // cut\n  return merge(sortList(head), sortList(second));\n}` } },
    ],
    questions: [
      { t: "num", d: 1, q: "You merge 2 → 5 → 9 with 1 → 6. What is the third value of the result?", a: 5, why: "The merged list is 1, 2, 5, 6, 9." },
      { t: "mcq", d: 1, q: "One of the two lists runs out during the merge. What next?", o: ["Tie on the rest of the other list", "Stop, because the merge is finished", "Compare the rest with the dummy node", "Start again from the two heads"], why: "The rest is sorted already and larger than everything placed, so one rope is enough." },
      { t: "mcq", d: 1, q: "How long does it take to merge sorted lists of lengths m and n?", o: ["O(m + n)", "O(m * n)", "O(log(m + n))", "O(m log n)"], why: "Every comparison puts one node in its final place." },
      { t: "mcq", d: 1, q: "What is the dummy node for?", o: ["The first result node has something to follow", "It marks where the merged list comes to an end", "It keeps a copy of the smaller of the two heads", "It counts how many nodes have been merged"], why: "With a dummy, `tail.next = ...` works from the first round on. No special case for an empty result." },
      { t: "out", d: 2, q: "What does this print?", code: `a, b, out = [2, 6, 7], [1, 6, 8, 9], []\nwhile a and b:\n    side = a if a[0] <= b[0] else b\n    out.append(side.pop(0))\nprint(out, a, b)`, o: ["[1, 2, 6, 6, 7] [] [8, 9]", "[1, 2, 6, 6, 7, 8, 9] [] []", "[1, 2, 6, 7] [] [6, 8, 9]", "[1, 2, 6, 6] [7] [8, 9]"], why: "The loop ends when `a` is empty. 8 and 9 were never moved, which is why the leftover has to be attached afterwards." },
      { t: "bug", d: 2, q: "Should merge two sorted lists. Which line is wrong?", code: `def merge(a, b):\n    dummy = tail = N(0)\n    while a and b:\n        if a.val <= b.val: tail.next, a = a, a.next\n        else: tail.next, b = b, b.next\n        tail = tail.next\n    tail.next = a and b\n    return dummy.next`, line: 7, fix: `    tail.next = a or b`, check: LL + `assert un(merge(mk([1, 4]), mk([2, 3, 5, 6]))) == [1, 2, 3, 4, 5, 6]\nassert un(merge(mk([]), mk([1]))) == [1]`, why: "After the loop one of them is None, so `a and b` is always None and the leftover is lost. `a or b` picks the one that still has nodes." },
      { t: "order", d: 2, q: "Rebuild the recursive merge.", lines: ["def merge(a, b):", "    if not a or not b:", "        return a or b", "    if b.val < a.val:", "        a, b = b, a", "    a.next = merge(a.next, b)", "    return a"], check: LL + `assert un(merge(mk([1, 4]), mk([2, 3, 5]))) == [1, 2, 3, 4, 5]\nassert un(merge(mk([3]), mk([1, 2]))) == [1, 2, 3]\nassert un(merge(None, mk([1]))) == [1]\nassert merge(None, None) is None`, why: "Handle empty lists, make `a` the one with the smaller front, then let the rest be merged behind it." },
      { t: "mcq", d: 2, q: "k sorted lists hold N nodes in total. You merge them in pairs, round after round. The cost is", o: ["O(N log k)", "O(N * k)", "O(k log N)", "O(N + k)"], why: "About log k rounds, and every round touches all N nodes once." },
      { t: "num", d: 3, q: "You merge sorted lists of 5 and 3 nodes. What is the largest number of value comparisons that can happen?", a: 7, why: "Each comparison places one of the 8 nodes, and the last node is placed without one. In general at most m + n - 1." },
      { t: "mcq", d: 3, q: "Merging 100 equal lists one after another into a growing result is slow. Why?", o: ["Early nodes are walked again and again", "The result must be sorted after each merge", "Longer lists need slower comparisons", "Each merge copies all of its nodes"], why: "Nodes from the first list take part in all 99 merges. In pairs, each node takes part in only about 7." },
    ],
    code: { title: "One Clean Raft", level: "Medium",
      prompt: "Two rafts, `a` and `b`, are linked lists sorted in ascending order. Join them into one ascending raft in which **every weight appears only once**, even if it appears several times in one raft or in both.\n\nReturn the head of the new raft. Either raft, or both, may be empty.\n\nExample: 1 → 3 → 3 → 8 and 2 → 3 → 9 give 1 → 2 → 3 → 8 → 9.\n\nUp to 40,000 logs in each raft.",
      fn: "cleanRaft", args: ["a", "b"], types: ["list", "list"], ret: "list",
      tests: [{ args: [[1, 3, 3, 8], [2, 3, 9]], out: [1, 2, 3, 8, 9] }, { args: [[], [4, 4]], out: [4] }, { args: [[1, 2, 3], [1, 2, 3]], out: [1, 2, 3] }, { args: [[], []], out: [] }, { args: [[5], []], out: [5] }, { args: [[7, 7, 7], [7]], out: [7] }, { args: [[-3, 0, 0, 2], [-3, -1, 5, 5]], out: [-3, -1, 0, 2, 5] }, { args: [[10, 11], [1, 2]], out: [1, 2, 10, 11] }, { args: [[0], [0, 0, 1]], out: [0, 1] }],
      perf: { make: () => { const a = [], b = []; for (let i = 0; i < 40000; i++) { a.push(i * 2); b.push(i * 2 + 1); } return [a, b]; }, note: "80,000 logs. Walking to the end of the result before each step makes this quadratic." },
      hints: ["Merge as usual, but look at the last log you placed before you add another.", "Every log you take is either new (larger than the last placed value) or a repeat that you drop.", "While a or b: take the smaller front (or the only one left) and advance that raft. If the result is empty or the value differs from tail.val, attach it. At the end set tail.next to None."],
      sol: { py: `def cleanRaft(a, b):\n    dummy = tail = ListNode(0)\n    while a or b:\n        if not b or (a and a.val <= b.val):\n            node, a = a, a.next\n        else:\n            node, b = b, b.next\n        if tail is dummy or node.val != tail.val:   # not a repeat\n            tail.next = node\n            tail = node\n    tail.next = None            # cut off dropped repeats\n    return dummy.next`, js: `function cleanRaft(a, b) {\n  const dummy = new ListNode(0);\n  let tail = dummy;\n  while (a || b) {\n    let node;\n    if (!b || (a && a.val <= b.val)) {\n      node = a;\n      a = a.next;\n    } else {\n      node = b;\n      b = b.next;\n    }\n    if (tail === dummy || node.val !== tail.val) {   // not a repeat\n      tail.next = node;\n      tail = node;\n    }\n  }\n  tail.next = null;             // cut off dropped repeats\n  return dummy.next;\n}` },
      cx: { t: "O(m + n)", s: "O(1)" } },
    side: [{ t: "Merge Two Sorted Lists", slug: "merge-two-sorted-lists", d: "Easy" }, { t: "Sort List", slug: "sort-list", d: "Medium" }, { t: "Merge In Between Linked Lists", slug: "merge-in-between-linked-lists", d: "Medium" }],
  },

  { n: 47,
    goal: "Use a dummy head and a fixed gap to edit any node, even the first or the nth from the end.",
    bug: { name: "Headless Fly", blurb: "Handles every node except the first. Ask it to delete the head and it falls apart." },
    lesson: [
      { h: "Give the head a neighbour", p: "Most list bugs come from one fact: the head has no node before it. So put one there. Create a **dummy** node whose `next` is the head. Now every real node has a predecessor and the special case is gone.\n\nAt the end return `dummy.next`, not `head`. The old head may have been removed.", key: "With a dummy in front, the first node is just another node.", code: { py: `def remove_all(head, bad):\n    dummy = ListNode(0, head)\n    p = dummy\n    while p.next:\n        if p.next.val == bad:\n            p.next = p.next.next\n        else:\n            p = p.next\n    return dummy.next`, js: `function removeAll(head, bad) {\n  const dummy = new ListNode(0, head);\n  let p = dummy;\n  while (p.next) {\n    if (p.next.val === bad) p.next = p.next.next;\n    else p = p.next;\n  }\n  return dummy.next;\n}` } },
      { h: "The nth node from the end", p: "You cannot count backwards in a singly linked list. But you can hold a **gap**. Send `lead` ahead by n nodes, then move `lead` and `trail` together. When `lead` stands on the last node, `trail` is n nodes behind it.\n\nIt is like two ducks tied together with a rope of length n. When the first one touches the shore, you know where the second one is.", key: "A fixed gap of n turns \"from the end\" into one forward pass." },
      { h: "Stop one node early", p: "To delete a node you need the one **before** it. Start both pointers at the dummy, and that is exactly where `trail` stops. It even works when the head itself must go.", code: { py: `def drop_nth_from_end(head, n):\n    dummy = ListNode(0, head)\n    lead = trail = dummy\n    for _ in range(n):\n        lead = lead.next\n    while lead.next:              # until lead is the last node\n        lead, trail = lead.next, trail.next\n    trail.next = trail.next.next\n    return dummy.next`, js: `function dropNthFromEnd(head, n) {\n  const dummy = new ListNode(0, head);\n  let lead = dummy, trail = dummy;\n  for (let i = 0; i < n; i++) lead = lead.next;\n  while (lead.next) {             // until lead is the last node\n    lead = lead.next;\n    trail = trail.next;\n  }\n  trail.next = trail.next.next;\n  return dummy.next;\n}` } },
      { h: "Two dummies, two lists", p: "Say all small logs should come before all large ones, with the order inside each group unchanged. Moving nodes around in one list is fiddly. Instead grow **two** lists, each with its own dummy and tail. Then tie the second behind the first.\n\nOne trap: the last large log may still point to an old neighbour. Set its `next` to None, or you create a loop.", key: "When you build a list, end it: set the last next to None." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You worked with a dummy node in front of the list. What do you return?", o: ["dummy.next", "dummy", "head", "head.next"], why: "The old head may be gone. `dummy.next` always points to the current first node." },
      { t: "mcq", d: 1, q: "Lead is n nodes ahead of trail and stands on the last node. Where is trail?", o: ["Just before the nth node from the end", "On the nth node from the end", "Just after the nth node from the end", "On the nth node from the start"], why: "With n = 1 trail is on the second to last node, one before the last. That is the place you need for a delete." },
      { t: "num", d: 1, q: "The list is 4 → 8 → 15 → 16 → 23 → 42. What is the 2nd value from the end?", a: 23, why: "42 is the 1st from the end and 23 is the 2nd." },
      { t: "mcq", d: 1, q: "Why does a dummy node remove special cases?", o: ["Every real node now has one before it", "The list now ends where it begins", "The list is kept sorted at all times", "The length is stored in the dummy"], why: "Deleting or inserting always changes the rope of the node before. Now the first node has one too." },
      { t: "out", d: 2, q: "What does this print?", code: `class N:\n    def __init__(s, v, n=None): s.v, s.next = v, n\nh = N(1, N(2, N(3, N(4, N(5)))))\nlead = trail = h\nfor _ in range(3): lead = lead.next\nwhile lead.next:\n    lead, trail = lead.next, trail.next\nprint(trail.v, trail.next.v)`, o: ["2 3", "3 4", "1 2", "2 5"], why: "Lead starts on 4 and moves once to 5. Trail moves once to 2, right before 3, the 3rd from the end." },
      { t: "bug", d: 2, q: "Should remove the nth node from the end. Which line is wrong?", code: `def drop_nth(head, n):\n    dummy = N(0, head)\n    lead = trail = dummy\n    for _ in range(n):\n        lead = lead.next\n    while lead.next:\n        lead, trail = lead.next, trail.next\n    trail.next = trail.next.next\n    return head`, line: 9, fix: `    return dummy.next`, check: LL + `assert un(drop_nth(mk([1, 2, 3]), 2)) == [1, 3]\nassert un(drop_nth(mk([1, 2]), 2)) == [2]\nassert drop_nth(mk([1]), 1) is None`, why: "It works until the head itself is removed. `head` still names the old first node, which is no longer part of the list." },
      { t: "order", d: 2, q: "Rebuild it: remove every node with value x, using a dummy.", lines: ["def remove(head, x):", "    p = dummy = N(0, head)", "    while p.next:", "        if p.next.val == x: p.next = p.next.next", "        else: p = p.next", "    return dummy.next"], check: LL + `assert un(remove(mk([6, 6, 1, 6]), 6)) == [1]\nassert un(remove(mk([1, 2]), 6)) == [1, 2]\nassert remove(None, 1) is None`, why: "Look at the neighbour, skip it or step to it, and return what follows the dummy." },
      { t: "mcq", d: 2, q: "No dummy: lead starts n nodes after `head`, then `while lead.next:` runs. What if n equals the length?", o: ["Lead is None, so it crashes", "Trail ends on the last node", "The loop runs for ever", "The last node is removed"], why: "n steps from the head lead past the end, and None has no next. From a dummy the same n steps end on the last node." },
      { t: "num", d: 3, q: "1 → 2 → 3 → 4 → 5 is rotated to the right by 12 places (the last node moves to the front, 12 times). Which value is the head now?", a: 4, why: "Five rotations change nothing, so 12 % 5 = 2 places count. The last two nodes move to the front: 4 5 1 2 3." },
      { t: "mcq", d: 3, q: "Move all values below x to the front and keep the order inside both groups. What is the clean way?", o: ["Grow two lists from two dummies, then join", "Swap values from both ends, as in quick sort", "Move each small node to the front when met", "Sort the whole list, then cut it at x"], why: "Two lists keep both orders without effort. Moving nodes to the front one by one reverses the small group, and the other two mix up the order as well." },
    ],
    code: { title: "Spin the Raft", level: "Medium",
      prompt: "One **turn** takes the last log of the raft and ties it to the front. Given the `head` of a linked list and a number `k`, return the head after `k` turns.\n\nExample: 1 → 2 → 3 → 4 → 5 with `k = 2` becomes 4 → 5 → 1 → 2 → 3.\n\nThe raft may be empty and `k` may be 0. `k` can be as large as 1,000,000,000, so do not make the turns one by one.",
      fn: "spinRaft", args: ["head", "k"], types: ["list", "json"], ret: "list",
      tests: [{ args: [[1, 2, 3, 4, 5], 2], out: [4, 5, 1, 2, 3] }, { args: [[0, 1, 2], 4], out: [2, 0, 1] }, { args: [[], 3], out: [] }, { args: [[7], 99], out: [7] }, { args: [[1, 2], 0], out: [1, 2] }, { args: [[1, 2, 3], 3], out: [1, 2, 3] }, { args: [[1, 2, 3, 4], 1], out: [4, 1, 2, 3] }, { args: [[5, 5, 6], 5], out: [5, 6, 5] }, { args: [[9, 8, 7, 6], 1000000000], out: [9, 8, 7, 6] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 1000; i++) a.push(i); return [a, 999999937]; }, note: "Almost a billion turns. Doing them one at a time never ends." },
      hints: ["After as many turns as there are logs, everything is back where it began.", "Only k % length turns matter. Then the last k logs move to the front together.", "Walk to the tail and count n. If k % n is 0, return head. Otherwise tie the tail to the head, walk n - k % n - 1 steps from the head to the new tail, take the next node as the new head and cut there."],
      sol: { py: `def spinRaft(head, k):\n    if not head:\n        return None\n    n, tail = 1, head\n    while tail.next:\n        tail = tail.next\n        n += 1\n    k %= n\n    if k == 0:\n        return head\n    tail.next = head                 # close the ring\n    p = head\n    for _ in range(n - k - 1):       # walk to the new tail\n        p = p.next\n    new_head, p.next = p.next, None  # cut\n    return new_head`, js: `function spinRaft(head, k) {\n  if (!head) return null;\n  let n = 1, tail = head;\n  while (tail.next) {\n    tail = tail.next;\n    n++;\n  }\n  k %= n;\n  if (k === 0) return head;\n  tail.next = head;                  // close the ring\n  let p = head;\n  for (let i = 0; i < n - k - 1; i++) p = p.next;   // walk to the new tail\n  const newHead = p.next;\n  p.next = null;                     // cut\n  return newHead;\n}` },
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Remove Nth Node From End of List", slug: "remove-nth-node-from-end-of-list", d: "Medium" }, { t: "Partition List", slug: "partition-list", d: "Medium" }, { t: "Swapping Nodes in a Linked List", slug: "swapping-nodes-in-a-linked-list", d: "Medium" }],
  },

  { n: 48,
    goal: "Give every node a rope in both directions, and keep the two in agreement.",
    bug: { name: "Half-Hitch Louse", blurb: "Updates next and forgets prev. Fine on the way out, lost on the way back." },
    lesson: [
      { h: "A rope in each direction", p: "In a **doubly linked list** each node has `next` and `prev`. You can walk both ways. More important: a node you hold can remove **itself**, because it knows both neighbours. In a singly linked list you would have to walk from the head to find the one before.\n\nThe price is one more pointer per node, and one more thing to forget.", key: "With prev and next, any node you hold can be removed in O(1)." },
      { h: "Removing a node", p: "The two neighbours take each other's hand and the node drops out. Notice that the lines change the **neighbours'** ropes, not the node's own.", code: { py: `def remove(node):\n    node.prev.next = node.next\n    node.next.prev = node.prev\n\ndef insert_after(p, node):\n    node.prev = p             # the new node's own ropes first\n    node.next = p.next\n    p.next.prev = node        # then the neighbours\n    p.next = node`, js: `function remove(node) {\n  node.prev.next = node.next;\n  node.next.prev = node.prev;\n}\n\nfunction insertAfter(p, node) {\n  node.prev = p;              // the new node's own ropes first\n  node.next = p.next;\n  p.next.prev = node;         // then the neighbours\n  p.next = node;\n}` } },
      { h: "Four ropes, one safe order", p: "An insert writes four ropes: two in the new node, one in each neighbour. A safe habit: first fill in the new node, which harms nobody. Then change the far neighbour, and change `p.next` **last**, because until then it is your only way to the rest.\n\nTo test it, check that `node.next.prev is node` for every node.", key: "Fill in the new node first. Change `p.next` last." },
      { h: "Sentinels at both ends", p: "The code above crashes at the ends, where a neighbour is missing. The cure is a dummy at **each** end, called sentinels. They hold no data and never leave. Every real node now has two neighbours, and no line needs an `if`.\n\nAn empty list is simply the two sentinels tied to each other.", code: { py: `class Node:\n    def __init__(self, val=None):\n        self.val, self.prev, self.next = val, None, None\n\nclass DList:\n    def __init__(self):\n        self.head, self.tail = Node(), Node()    # sentinels\n        self.head.next = self.tail\n        self.tail.prev = self.head\n\n    def push_front(self, val):\n        node = Node(val)\n        insert_after(self.head, node)\n        return node                  # keep it to remove it later\n\n    def is_empty(self):\n        return self.head.next is self.tail`, js: `class Node {\n  constructor(val = null) { this.val = val; this.prev = null; this.next = null; }\n}\n\nclass DList {\n  constructor() {\n    this.head = new Node();          // sentinels\n    this.tail = new Node();\n    this.head.next = this.tail;\n    this.tail.prev = this.head;\n  }\n\n  pushFront(val) {\n    const node = new Node(val);\n    insertAfter(this.head, node);\n    return node;                     // keep it to remove it later\n  }\n\n  isEmpty() { return this.head.next === this.tail; }\n}` } },
      { h: "Finding the node to remove", p: "Removing is O(1) only if you already **hold** the node. Searching for it is still O(n). So a doubly linked list is usually paired with a hash map from key to node. The map finds the node, the list removes or moves it.\n\nThat pair gives you \"remove from anywhere\" and \"keep an order\" at the same time. You will build a cache with it in the next level." },
    ],
    questions: [
      { t: "num", d: 1, q: "How many ropes (`prev` and `next`) are written to insert one node between two others in a doubly linked list?", a: 4, why: "Two in the new node, one in the left neighbour, one in the right neighbour." },
      { t: "mcq", d: 1, q: "What can a doubly linked list do in O(1) that a singly linked one cannot?", o: ["Remove the last node when you hold it", "Find a node by the value it stores", "Jump to the node in the middle", "Insert a new node at the front"], why: "The last node knows its predecessor. In a singly linked list you must walk there. Inserting at the front is O(1) in both." },
      { t: "mcq", d: 1, q: "In a healthy doubly linked list, what is `node.next.prev` ?", o: ["node itself", "node.next", "node.prev", "Always None"], why: "One step forward and one step back brings you home. It is a good test for broken ropes." },
      { t: "mcq", d: 1, q: "What does the second rope cost?", o: ["One more pointer per node", "O(n) more time per insert", "O(log n) more time per delete", "A second copy of each value"], why: "A constant amount of memory per node. Inserting and removing remain O(1)." },
      { t: "out", d: 2, q: "One rope is changed at the end. What does this print?", code: `class N:\n    prev = next = None\n    def __init__(s, v): s.v = v\na, b, c = N(1), N(2), N(3)\na.next, b.prev = b, a\nb.next, c.prev = c, b\na.next = c\nprint(a.next.v, c.prev.v, b.next.v)`, o: ["3 2 3", "3 1 3", "2 2 3", "3 1 2"], why: "Only `a.next` was changed. `c.prev` still points to b, so the list is broken: forward skips b, backward does not." },
      { t: "bug", d: 2, q: "Should insert `node` between p and p.next. Which line is wrong?", code: `def insert_after(p, node):\n    node.prev = p\n    node.next = p.next\n    p.next = node\n    p.next.prev = node`, line: 5, fix: `    node.next.prev = node`, check: `class N:\n    prev = next = None\na, b, x = N(), N(), N()\na.next, b.prev = b, a\ninsert_after(a, x)\nassert a.next is x and x.next is b\nassert b.prev is x and x.prev is a`, why: "After `p.next = node`, `p.next` is the new node itself, so its prev now points to itself. The right neighbour is `node.next`." },
      { t: "order", d: 2, q: "Rebuild it: collect all values from back to front. `tail` and the first node are sentinels.", lines: ["def backwards(tail):", "    out, p = [], tail.prev", "    while p.prev:", "        out.append(p.val)", "        p = p.prev", "    return out"], check: `class N:\n    def __init__(s, v): s.val, s.prev, s.next = v, None, None\nns = [N(v) for v in [None, 1, 2, 3, None]]\nfor x, y in zip(ns, ns[1:]): x.next, y.prev = y, x\nassert backwards(ns[-1]) == [3, 2, 1]\ne = [N(None), N(None)]; e[1].prev = e[0]\nassert backwards(e[1]) == []`, why: "Only the front sentinel has no prev, so the loop stops there without collecting it." },
      { t: "mcq", d: 2, q: "A list has sentinels `head` and `tail`. What does it look like when it is empty?", o: ["head.next is tail", "head.next is None", "head is None", "head is tail"], why: "The sentinels never leave. With nothing between them they are neighbours." },
      { t: "mcq", d: 3, q: "`x.prev.next = x.next` and `x.next.prev = x.prev` remove x. Why does either order work?", o: ["Neither line changes x's own ropes", "Both lines write to the same rope", "The second line repairs the first", "x is deleted only after both lines"], why: "Both lines read x.prev and x.next, and neither of them writes to x. So the first line cannot spoil the second." },
      { t: "mcq", d: 3, q: "Python's `deque` is a doubly linked list of **blocks** with many items each, not of single items. What is gained?", o: ["Fewer pointers and better cache use", "O(1) access to any index", "Items that are kept in sorted order", "O(1) removal from the middle"], why: "One pair of pointers serves a whole block, and neighbours sit side by side in memory. Middle access is still O(n)." },
    ],
    code: { title: "The Lock Keeper's Line", level: "Medium",
      prompt: "Boats wait in line at a lock. Every name is unique. Build `BoatLine`:\n\n- `join(name)` puts a boat at the back.\n- `cut(name, other)` puts a **new** boat directly in front of `other`, which is in the line.\n- `leave(name)` takes a boat out of the line, wherever it is.\n- `ahead(name)` returns the boat directly in front of `name`, or `null` / `None` if `name` is first.\n- `line()` returns all names, front to back.\n\nAll except `line` should be O(1). `name` in `leave` and `ahead` is always in the line. A boat that left may come back later.",
      kind: "class", fn: "BoatLine", ctor: [], methods: { join: ["name"], cut: ["name", "other"], leave: ["name"], ahead: ["name"], line: [] },
      tests: [
        { ops: ["BoatLine", "join", "join", "cut", "line"], args: [[], ["Moss"], ["Fern"], ["Ash", "Fern"], []], out: [null, null, null, null, ["Moss", "Ash", "Fern"]] },
        { ops: ["BoatLine", "join", "join", "ahead", "ahead"], args: [[], ["Moss"], ["Fern"], ["Fern"], ["Moss"]], out: [null, null, null, "Moss", null] },
        { ops: ["BoatLine", "join", "join", "join", "leave", "ahead", "line"], args: [[], ["a"], ["b"], ["c"], ["b"], ["c"], []], out: [null, null, null, null, null, "a", ["a", "c"]] },
        { ops: ["BoatLine", "line"], args: [[], []], out: [null, []] },
        { ops: ["BoatLine", "join", "leave", "line", "join", "line"], args: [[], ["a"], ["a"], [], ["b"], []], out: [null, null, null, [], null, ["b"]] },
        { ops: ["BoatLine", "join", "cut", "cut", "ahead", "ahead", "line"], args: [[], ["z"], ["y", "z"], ["x", "y"], ["x"], ["y"], []], out: [null, null, null, null, null, "x", ["x", "y", "z"]] },
        { ops: ["BoatLine", "join", "join", "join", "leave", "leave", "line", "join", "ahead", "line"], args: [[], ["a"], ["b"], ["c"], ["a"], ["c"], [], ["a"], ["a"], []], out: [null, null, null, null, null, null, ["b"], null, "b", ["b", "a"]] },
        { ops: ["BoatLine", "join", "join", "leave", "cut", "line", "ahead"], args: [[], ["a"], ["b"], ["a"], ["a", "b"], [], ["b"]], out: [null, null, null, null, null, ["a", "b"], "a"] },
      ],
      perf: { make: () => { const ops = ["BoatLine"], args = [[]], n = 15000; for (let i = 0; i < n; i++) { ops.push("join"); args.push(["b" + i]); } for (let i = 0; i < n; i++) { const j = (i * 7) % n; ops.push("cut", "ahead", "leave"); args.push(["c" + j, "b" + j], ["b" + j], ["b" + j]); } ops.push("line"); args.push([]); return { ops, args }; }, note: "60,000 operations in a line of 15,000 boats. Searching an array for each name is too slow." },
      hints: ["Which structure lets you take out an element in the middle in O(1), if you are already holding it?", "Use a doubly linked list with sentinels, and a map from name to node so that you never search.", "Write one helper that puts a new node between two neighbours. join uses (tail.prev, tail), cut uses (other.prev, other). leave ties the two neighbours together and removes the name from the map."],
      sol: { py: `class _Boat:\n    def __init__(self, name):\n        self.name, self.prev, self.next = name, None, None\n\nclass BoatLine:\n    def __init__(self):\n        self.head, self.tail = _Boat(None), _Boat(None)   # sentinels\n        self.head.next, self.tail.prev = self.tail, self.head\n        self.where = {}                                   # name -> node\n\n    def _put_before(self, name, right):\n        node, left = _Boat(name), right.prev\n        node.prev, node.next = left, right\n        left.next = right.prev = node\n        self.where[name] = node\n\n    def join(self, name):\n        self._put_before(name, self.tail)\n\n    def cut(self, name, other):\n        self._put_before(name, self.where[other])\n\n    def leave(self, name):\n        node = self.where.pop(name)\n        node.prev.next, node.next.prev = node.next, node.prev\n\n    def ahead(self, name):\n        return self.where[name].prev.name      # the sentinel's name is None\n\n    def line(self):\n        out, p = [], self.head.next\n        while p is not self.tail:\n            out.append(p.name)\n            p = p.next\n        return out`, js: `class BoatLine {\n  constructor() {\n    this.head = { name: null };                 // sentinels\n    this.tail = { name: null, prev: this.head };\n    this.head.next = this.tail;\n    this.where = new Map();                     // name -> node\n  }\n\n  putBefore(name, right) {\n    const left = right.prev;\n    const node = { name, prev: left, next: right };\n    left.next = node;\n    right.prev = node;\n    this.where.set(name, node);\n  }\n\n  join(name) { this.putBefore(name, this.tail); }\n\n  cut(name, other) { this.putBefore(name, this.where.get(other)); }\n\n  leave(name) {\n    const node = this.where.get(name);\n    this.where.delete(name);\n    node.prev.next = node.next;\n    node.next.prev = node.prev;\n  }\n\n  ahead(name) { return this.where.get(name).prev.name; }  // the sentinel's name is null\n\n  line() {\n    const out = [];\n    for (let p = this.head.next; p !== this.tail; p = p.next) out.push(p.name);\n    return out;\n  }\n}` },
      cx: { t: "O(1) per operation, O(n) for line", s: "O(n)" } },
    side: [{ t: "Flatten a Multilevel Doubly Linked List", slug: "flatten-a-multilevel-doubly-linked-list", d: "Medium" }, { t: "All O`one Data Structure", slug: "all-oone-data-structure", d: "Hard" }],
  },

  { n: 49,
    goal: "Combine a hash map and a doubly linked list to drop the least recently used item in O(1).",
    bug: { name: "Cache Cricket", blurb: "Throws out the item you used one second ago and proudly keeps the one from last year." },
    lesson: [
      { h: "A small shelf near the door", p: "A **cache** keeps a few items close by because fetching them again is slow. The shelf has room for `capacity` items. When it is full and something new arrives, one item must go.\n\nWhich one? A good guess: the one nobody has touched for the longest time. That rule is called **LRU**, least recently used. Browsers, databases and processors use it or something close to it." },
      { h: "Two questions, two structures", p: "Every operation asks two things: *where is this key?* and *which item is the oldest?*\n\n- A **hash map** answers the first in O(1), but knows nothing about order.\n- A **doubly linked list** keeps the order. The newest item is at one end and the oldest at the other. Any node can be moved in O(1), if you hold it.\n\nLet the map point at the list's nodes, and each covers the other's weakness.", key: "The map finds the node. The list knows the age." },
      { h: "Put together", p: "Every `get` and `put` moves its item to the newest end. When there is one item too many, the node at the oldest end is removed from the list **and** from the map.", code: { py: `# Node(key, val) also has .prev and .next\nclass LRUCache:\n    def __init__(self, capacity):\n        self.cap, self.map = capacity, {}\n        self.old, self.new = Node(), Node()   # sentinels\n        self.old.next, self.new.prev = self.new, self.old\n\n    def _touch(self, node):                   # tie in at the newest end\n        node.prev, node.next = self.new.prev, self.new\n        node.prev.next = node.next.prev = node\n\n    def _remove(self, node):\n        node.prev.next, node.next.prev = node.next, node.prev\n\n    def get(self, key):\n        if key not in self.map:\n            return -1\n        node = self.map[key]\n        self._remove(node)\n        self._touch(node)\n        return node.val\n\n    def put(self, key, val):\n        if key in self.map:\n            self._remove(self.map[key])\n        node = self.map[key] = Node(key, val)\n        self._touch(node)\n        if len(self.map) > self.cap:\n            oldest = self.old.next\n            self._remove(oldest)\n            del self.map[oldest.key]`, js: `// Node(key, val) also has .prev and .next\nclass LRUCache {\n  constructor(capacity) {\n    this.cap = capacity;\n    this.map = new Map();\n    this.old = new Node();                    // sentinels\n    this.new = new Node();\n    this.old.next = this.new;\n    this.new.prev = this.old;\n  }\n  touch(node) {                               // tie in at the newest end\n    node.prev = this.new.prev;\n    node.next = this.new;\n    node.prev.next = node;\n    this.new.prev = node;\n  }\n  remove(node) {\n    node.prev.next = node.next;\n    node.next.prev = node.prev;\n  }\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const node = this.map.get(key);\n    this.remove(node);\n    this.touch(node);\n    return node.val;\n  }\n  put(key, val) {\n    if (this.map.has(key)) this.remove(this.map.get(key));\n    const node = new Node(key, val);\n    this.map.set(key, node);\n    this.touch(node);\n    if (this.map.size > this.cap) {\n      const oldest = this.old.next;\n      this.remove(oldest);\n      this.map.delete(oldest.key);\n    }\n  }\n}` } },
      { h: "The shortcut your language offers", p: "Python's `OrderedDict` and JavaScript's `Map` remember insertion order and find keys fast. Take a key out and put it back, and it becomes the newest. The first key is the oldest. Learn the long version first: interviewers often ask for it.", code: { py: `from collections import OrderedDict\n\ncache = OrderedDict()\n\ndef get(key):\n    if key not in cache:\n        return -1\n    cache.move_to_end(key)            # newest now\n    return cache[key]\n\ndef put(key, val, capacity):\n    cache[key] = val\n    cache.move_to_end(key)\n    if len(cache) > capacity:\n        cache.popitem(last=False)     # drop the oldest`, js: `const cache = new Map();\n\nfunction get(key) {\n  if (!cache.has(key)) return -1;\n  const val = cache.get(key);\n  cache.delete(key);                  // newest now\n  cache.set(key, val);\n  return val;\n}\n\nfunction put(key, val, capacity) {\n  cache.delete(key);\n  cache.set(key, val);\n  if (cache.size > capacity) {\n    cache.delete(cache.keys().next().value);   // drop the oldest\n  }\n}` } },
      { h: "Where people slip", p: "- Reading counts as using. A `get` must move the item too.\n- Updating an existing key makes it newest, but must **not** push anything out.\n- The node needs to store its **key**, not only its value. When you evict it, you must delete that key from the map.\n- A failed `get` changes nothing.", key: "Reading is using: a get moves the item to the newest end." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "The capacity is 2. You put A, put B, get A, put C. Which item is thrown out?", o: ["B", "A", "C", "Neither, both stay"], why: "Reading A made it newer than B, so B is the least recently used." },
      { t: "mcq", d: 1, q: "Which two structures together give O(1) `get` and `put`?", o: ["Hash map and doubly linked list", "Hash map and sorted array", "Two stacks, inbox and outbox", "Doubly linked list and binary search"], why: "The map finds an item at once, and the list can move or drop it at once." },
      { t: "mcq", d: 1, q: "A `get` finds its key. What changes in the cache?", o: ["The item becomes the newest", "Nothing, it only reads", "The item is taken out", "The oldest item is dropped"], why: "Reading counts as using. Without the move you would evict popular items." },
      { t: "num", d: 1, q: "The capacity is 3. You put 5 different keys and do nothing else. How many items were thrown out?", a: 2, why: "The first three fit. The fourth and the fifth each push one out." },
      { t: "out", d: 2, q: "What does this print, from oldest to newest?", code: `from collections import OrderedDict\nc = OrderedDict()\nfor k in "abcadb":\n    if k in c: c.move_to_end(k)\n    c[k] = 1\n    if len(c) > 3: c.popitem(last=False)\nprint("".join(c))`, o: ["adb", "cad", "bda", "abd"], why: "a b c, then a is used: b c a. d pushes out b: c a d. b returns and pushes out c: a d b." },
      { t: "bug", d: 2, q: "`c` is an OrderedDict, oldest first. Should put a key into the LRU cache. Which line is wrong?", code: `def put(c, cap, k, v):\n    if k in c:\n        c.move_to_end(k)\n    elif len(c) >= cap:\n        c.popitem()\n    c[k] = v`, line: 5, fix: `        c.popitem(last=False)`, check: `from collections import OrderedDict\nc = OrderedDict()\nfor k in [1, 2, 3]: put(c, 2, k, k)\nassert list(c) == [2, 3]\nput(c, 2, 2, 9)\nassert list(c.items()) == [(3, 3), (2, 9)]`, why: "`popitem()` takes the **last** pair, the newest one. The oldest is at the front, which needs `last=False`." },
      { t: "order", d: 2, q: "`c` is a plain dict, oldest key first. Rebuild the `get` that also marks the key as newest.", lines: ["def get(c, k):", "    if k not in c:", "        return -1", "    v = c.pop(k)", "    c[k] = v", "    return v"], check: `c = {1: 10, 2: 20}\nassert get(c, 1) == 10\nassert list(c) == [2, 1]\nassert get(c, 9) == -1\nassert list(c) == [2, 1]`, why: "Dicts keep insertion order. Taking the key out and putting it back moves it to the newest end." },
      { t: "mcq", d: 2, q: "Why does every list node store its key and not only its value?", o: ["To delete the key from the map later", "To keep the list sorted by key", "To let get work without the map", "To tell equal values apart"], why: "On eviction you reach the node through the list. Its key tells you which map entry must go too." },
      { t: "mcq", d: 3, q: "The cache is full. You `put` a key that is **already** in it. What should happen?", o: ["Update it, make it newest, evict nothing", "Evict the oldest item, then update it", "Update it and leave its age as it was", "Refuse it, since there is no free place"], why: "The number of keys does not grow, so nothing has to leave. Writing counts as using." },
      { t: "num", d: 3, q: "How many requests find their item in the cache? The capacity is 3.", code: `cache, hits = [], 0\nfor k in [1, 2, 3, 1, 4, 2, 1, 5, 1]:\n    if k in cache:\n        hits += 1\n        cache.remove(k)\n    elif len(cache) == 3: cache.pop(0)\n    cache.append(k)\nprint(hits)`, a: 3, run: true, why: "Only the later requests for 1 are hits. 2 was pushed out by 4 just before it was needed again." },
    ],
    code: { title: "The Lock-Side Cache", level: "Medium",
      prompt: "Build an LRU cache with a fixed `capacity` (at least 1).\n\n- `get(key)` returns the value, or `-1` if the key is missing. A found key becomes the most recently used.\n- `put(key, value)` adds or updates a key and makes it the most recently used. If there are now more than `capacity` keys, drop the least recently used one.\n- `oldest()` returns the key that would be dropped next, or `null` / `None` if the cache is empty. It does **not** count as a use.\n\nAll three must run in O(1) on average.",
      kind: "class", fn: "LRUCache", ctor: ["capacity"], methods: { get: ["key"], put: ["key", "value"], oldest: [] },
      tests: [
        { ops: ["LRUCache", "put", "put", "get", "put", "get", "get"], args: [[2], [1, 10], [2, 20], [1], [3, 30], [2], [1]], out: [null, null, null, 10, null, -1, 10] },
        { ops: ["LRUCache", "put", "put", "put", "oldest", "get", "oldest"], args: [[3], [5, 1], [6, 2], [7, 3], [], [5], []], out: [null, null, null, null, 5, 1, 6] },
        { ops: ["LRUCache", "oldest", "get", "put", "oldest"], args: [[2], [], [1], [1, 1], []], out: [null, null, -1, null, 1] },
        { ops: ["LRUCache", "put", "put", "get", "get", "oldest"], args: [[1], [1, 1], [2, 2], [1], [2], []], out: [null, null, null, -1, 2, 2] },
        { ops: ["LRUCache", "put", "put", "put", "get", "get", "oldest"], args: [[2], [1, 1], [2, 2], [1, 9], [2], [1], []], out: [null, null, null, null, 2, 9, 2] },
        { ops: ["LRUCache", "put", "put", "put", "put", "get", "get", "get"], args: [[2], [1, 1], [2, 2], [1, 5], [3, 3], [2], [1], [3]], out: [null, null, null, null, null, -1, 5, 3] },
        { ops: ["LRUCache", "put", "put", "oldest", "oldest", "put", "get"], args: [[2], [4, 0], [5, 0], [], [], [6, 0], [4]], out: [null, null, null, 4, 4, null, -1] },
        { ops: ["LRUCache", "put", "put", "get", "put", "get"], args: [[2], [1, 1], [2, 2], [8], [3, 3], [1]], out: [null, null, null, -1, null, -1] },
      ],
      perf: { make: () => { const ops = ["LRUCache"], args = [[20000]]; for (let i = 0; i < 25000; i++) { ops.push("put"); args.push([i, i]); } for (let i = 0; i < 25000; i++) { ops.push("get", "oldest"); args.push([24999 - (i * 13) % 20000], []); } return { ops, args }; }, note: "75,000 operations on 20,000 keys. Searching a list for each key is too slow." },
      hints: ["You need to find a key fast and to know the order of use. No single simple structure does both.", "Use a map from key to node and a doubly linked list with sentinels, oldest at one end, newest at the other.", "Write two helpers: unlink(node) and append(node) at the newest end. get = unlink + append. put = unlink the old node if there is one, append a new one, and if the map is too big, remove the node next to the old sentinel from both structures."],
      sol: { py: `class _Node:\n    def __init__(self, key=None, val=None):\n        self.key, self.val, self.prev, self.next = key, val, None, None\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.cap, self.map = capacity, {}\n        self.old, self.new = _Node(), _Node()      # sentinels\n        self.old.next, self.new.prev = self.new, self.old\n\n    def _unlink(self, node):\n        node.prev.next, node.next.prev = node.next, node.prev\n\n    def _append(self, node):                       # newest end\n        node.prev, node.next = self.new.prev, self.new\n        node.prev.next = node.next.prev = node\n\n    def get(self, key):\n        if key not in self.map:\n            return -1\n        node = self.map[key]\n        self._unlink(node)\n        self._append(node)\n        return node.val\n\n    def put(self, key, value):\n        if key in self.map:\n            self._unlink(self.map[key])\n        node = self.map[key] = _Node(key, value)\n        self._append(node)\n        if len(self.map) > self.cap:\n            victim = self.old.next\n            self._unlink(victim)\n            del self.map[victim.key]\n\n    def oldest(self):\n        return self.old.next.key                   # None if empty`, js: `class LRUCache {\n  constructor(capacity) {\n    this.cap = capacity;\n    this.map = new Map();                 // key -> node\n    this.old = { key: null };             // sentinels\n    this.new = { key: null, prev: this.old };\n    this.old.next = this.new;\n  }\n\n  unlink(node) {\n    node.prev.next = node.next;\n    node.next.prev = node.prev;\n  }\n\n  append(node) {                          // newest end\n    node.prev = this.new.prev;\n    node.next = this.new;\n    node.prev.next = node;\n    this.new.prev = node;\n  }\n\n  get(key) {\n    const node = this.map.get(key);\n    if (!node) return -1;\n    this.unlink(node);\n    this.append(node);\n    return node.val;\n  }\n\n  put(key, value) {\n    if (this.map.has(key)) this.unlink(this.map.get(key));\n    const node = { key, val: value };\n    this.map.set(key, node);\n    this.append(node);\n    if (this.map.size > this.cap) {\n      const victim = this.old.next;\n      this.unlink(victim);\n      this.map.delete(victim.key);\n    }\n  }\n\n  oldest() { return this.old.next.key; }  // null if empty\n}` },
      cx: { t: "O(1) per operation", s: "O(capacity)" } },
    side: [{ t: "LRU Cache", slug: "lru-cache", d: "Medium" }, { t: "LFU Cache", slug: "lfu-cache", d: "Hard" }],
  },

  { n: 50,
    goal: "Combine dummy heads, fast and slow pointers, reversal and merging on one long list.",
    bug: { name: "The Dangling Centipede", blurb: "A hundred segments, each held by one rope. Cut carelessly and the rest drifts away." },
    lesson: [
      { h: "Hear the pattern in the question", p: "Most list problems are built from five moves:\n\n- *the head may change* or *build a new list*: **dummy head**\n- *middle*, *half*, *loop*: **fast and slow** pointers\n- *nth from the end*: two pointers with a **fixed gap**\n- *backwards*, *palindrome*, *pair first with last*: **reverse** a part\n- *sorted lists*: **merge**\n\nHarder problems chain two or three of them. Name the moves before you write a line.", key: "Name the moves first: dummy, fast and slow, gap, reverse, merge." },
      { h: "Reverse a segment and tie it back", p: "Reversing k nodes in the middle of a list leaves two loose ends. Hold the node **before** the segment. After the reversal, the segment's old first node is its last.", code: { py: `def reverse_after(before, k):\n    """Reverse the k nodes after 'before'. Return the segment's new last node."""\n    first = cur = before.next\n    prev = None\n    for _ in range(k):\n        nxt = cur.next\n        cur.next = prev\n        prev, cur = cur, nxt\n    before.next = prev      # new first node of the segment\n    first.next = cur        # old first node, now last\n    return first`, js: `// Reverse the k nodes after 'before'. Return the segment's new last node.\nfunction reverseAfter(before, k) {\n  const first = before.next;\n  let prev = null, cur = first;\n  for (let i = 0; i < k; i++) {\n    const nxt = cur.next;\n    cur.next = prev;\n    prev = cur;\n    cur = nxt;\n  }\n  before.next = prev;       // new first node of the segment\n  first.next = cur;         // old first node, now last\n  return first;\n}` } },
      { h: "Before you call it done", p: "Run your code in your head on four lists: empty, one node, two nodes, and one where the **head** is affected. Then ask:\n\n- Did I save `next` before I overwrote it?\n- Does the last node point to None, or did I leave a loop?\n- Do I return `dummy.next`, not the old head?\n\nDraw it. Three boxes and some arrows on paper beat ten minutes of staring.", key: "Save next, end the list with None, return the real head." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You must delete nodes, and the head may be one of them. What do you set up first?", o: ["A dummy node before the head", "A set of all visited nodes", "A copy of the list in an array", "A second pointer at the tail"], why: "Then the head has a predecessor like every other node, and no special case is needed." },
      { t: "mcq", d: 1, q: "Which pair of pointers finds the middle in one pass?", o: ["One moves 1 node, the other 2", "Both move 1 node, n apart", "One moves 1 node, the other 3", "One starts at each end"], why: "At double speed, fast reaches the end when slow is halfway. In a singly linked list nothing can start at the end and walk back." },
      { t: "num", d: 1, q: "1 → 2 → 3 → 4 → 5 is reversed. What is the value of the **second** node now?", a: 4, why: "The list is 5 → 4 → 3 → 2 → 1." },
      { t: "mcq", d: 1, q: "You write `p.next = x` without saving the old `p.next` first. What can happen?", o: ["The rest of the list is lost", "p itself moves on to x", "x is stored in the list twice", "The list is turned around"], why: "That rope was the only way to the nodes behind p." },
      { t: "mcq", d: 1, q: "In an LRU cache, what does the hash map store for each key?", o: ["The list node of that key", "The key's position in the list", "The time of its last use", "The key that is evicted next"], why: "With the node in hand, the list can move or remove it in O(1). Positions would change all the time." },
      { t: "out", d: 2, q: "What does this print?", code: `class N:\n    def __init__(s, v, n=None): s.v, s.next = v, n\ndef rev(h, p=None):\n    while h: h.next, p, h = p, h, h.next\n    return p\nh = rev(N(1, N(2, N(3))))\nh.next = rev(h.next)\nprint(h.v, h.next.v, h.next.next.v)`, o: ["3 1 2", "3 2 1", "1 3 2", "2 1 3"], why: "The first call gives 3 2 1. The second one turns only the part after 3 around again." },
      { t: "bug", d: 2, q: "Numbers are stored as lists of digits, ones first. This should add two of them. Which line is wrong?", code: `def add(a, b):\n    tail = dummy = N(0)\n    carry, val = 0, lambda p: p.val if p else 0\n    while a or b:\n        s = val(a) + val(b) + carry\n        tail.next = tail = N(s % 10)\n        carry = s // 10\n        a, b = a and a.next, b and b.next\n    return dummy.next`, line: 4, fix: `    while a or b or carry:`, check: LL + `assert un(add(mk([2, 4]), mk([5, 6, 1]))) == [7, 0, 2]\nassert un(add(mk([9, 9]), mk([1]))) == [0, 0, 1]`, why: "99 + 1 = 100 needs a third digit. When both lists are finished a carry may still be waiting." },
      { t: "order", d: 2, q: "Rebuild the loop detector.", lines: ["def has_loop(head):", "    slow = fast = head", "    while fast and fast.next:", "        slow, fast = slow.next, fast.next.next", "        if slow is fast:", "            return True", "    return False"], check: LL + `h = mk([1, 2, 3, 4])\nassert has_loop(h) is False\nh.next.next.next.next = h.next\nassert has_loop(h) is True\nassert has_loop(None) is False`, why: "Move first, compare second. At the start both are on the head, so comparing first would always say True." },
      { t: "multi", d: 2, q: "Which operations take O(1) time? Pick all.", o: ["Insert after a node you hold", "Remove a held node, doubly linked", "Find the middle of a singly linked list", "Remove the held tail, singly linked"], n: 2, why: "For the last one you need the node before the tail, and only a walk from the head finds it." },
      { t: "num", d: 2, q: "1 → 4 → 7 and 2 → 3 → 9 are merged into one sorted list. What is the sum of its first four values?", a: 10, why: "The merged list starts 1, 2, 3, 4." },
      { t: "mcq", d: 2, q: "Two singly linked lists of 7 and 4 nodes join and share their last nodes. How do you find the junction?", o: ["Give the long list a 3-node head start", "Give the short list a 3-node head start", "Start both at their heads and compare", "Compare the middles of the two lists"], why: "The shared part is equally long for both, so the extra 3 nodes are in front. After skipping them, both pointers arrive together." },
      { t: "out", d: 3, q: "Every number leads to the next one through f. What does this print?", code: `f = lambda x: (x * x + 1) % 11\nslow, fast = f(0), f(f(0))\nwhile slow != fast:\n    slow, fast = f(slow), f(f(fast))\nslow = 0\nwhile slow != fast:\n    slow, fast = f(slow), f(fast)\nprint(slow, f(slow))`, o: ["4 6", "6 4", "5 4", "0 1"], why: "The chain is 0, 1, 2, 5, 4, 6, 4, 6, ... The second loop finds where the cycle begins: at 4, followed by 6." },
      { t: "bug", d: 3, q: "Should turn 1 2 3 4 5 into 1 5 2 4 3. `middle` and `reverse` are correct. Which line is wrong?", code: `def fold(head):\n    mid = middle(head)\n    a, b = head, reverse(mid.next)\n    mid = None\n    while b:\n        a.next, a = b, a.next\n        b.next, b = a, b.next\n    return head`, line: 4, fix: `    mid.next = None`, check: LL + `def middle(h):\n    s = f = h\n    while f.next and f.next.next: s, f = s.next, f.next.next\n    return s\ndef reverse(h):\n    p = None\n    while h: h.next, p, h = p, h, h.next\n    return p\nassert un(fold(mk([1, 2, 3, 4, 5]))) == [1, 5, 2, 4, 3]\nassert un(fold(mk([1, 2, 3, 4]))) == [1, 4, 2, 3]\nassert un(fold(mk([1]))) == [1]`, why: "`mid = None` only drops the name. The middle node still points to its old neighbour, so the finished list ends in a loop. You must cut the rope." },
      { t: "mcq", d: 3, q: "You reverse a list in groups of k with O(1) extra space. What must you hold when a new group begins?", o: ["The last node of the part before it", "The first node of the group after it", "The last node of the whole list", "The values of the group, in an array"], why: "Its rope must be tied to the group's new first node. The next group is found on the way, and nothing is copied." },
      { t: "num", d: 3, q: "A → B → C → D → E → F, and F points back to C. Slow and fast both start at A. After how many steps do they meet?", a: 4, why: "The loop has 4 nodes. They meet when both are inside it and fast is a whole number of laps ahead. After 4 steps slow is on E, and fast, 8 steps in, is on E as well." },
      { t: "mcq", d: 3, q: "Copy a list whose nodes also have a `random` rope to any node. How do you handle ropes to nodes not copied yet?", o: ["Map each old node to its copy, then tie", "Copy the nodes in order of their values", "Let a fast pointer copy the nodes first", "Point the copies at the old nodes instead"], why: "First make all copies and note old → new in a map. Then every rope can be translated, wherever it leads." },
    ],
    code: { title: "Twist the Segments", level: "Hard",
      prompt: "The centipede is a linked list, given by `head`. Reverse its nodes in **groups of `k`**: the first k nodes, then the next k, and so on. If fewer than `k` nodes are left at the end, they stay in their original order.\n\nReturn the new head. `k` is at least 1. Re-tie the ropes: do not copy values, and try to use only O(1) extra space.\n\nExample: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 with `k = 3` becomes 3 → 2 → 1 → 6 → 5 → 4 → 7 → 8.\n\nUp to 60,000 segments.",
      fn: "twistSegments", args: ["head", "k"], types: ["list", "json"], ret: "list",
      tests: [{ args: [[1, 2, 3, 4, 5, 6, 7, 8], 3], out: [3, 2, 1, 6, 5, 4, 7, 8] }, { args: [[1, 2, 3, 4], 2], out: [2, 1, 4, 3] }, { args: [[1, 2, 3], 4], out: [1, 2, 3] }, { args: [[], 2], out: [] }, { args: [[5, 6, 7], 1], out: [5, 6, 7] }, { args: [[1, 2, 3], 3], out: [3, 2, 1] }, { args: [[9], 1], out: [9] }, { args: [[1, 2, 3, 4, 5], 2], out: [2, 1, 4, 3, 5] }, { args: [[1, 1, 2, 2, 3, 3], 3], out: [2, 1, 1, 3, 3, 2] }, { args: [[4, 3, 2, 1, 0], 4], out: [1, 2, 3, 4, 0] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 60000; i++) a.push(i); return [a, 2]; }, note: "30,000 groups. Walking from the head to every group is too slow." },
      hints: ["Which moves do you need? A dummy head, a count of k nodes, and the reversal of a segment.", "Hold `before`, the node in front of the group. First check that k nodes really follow it. If not, you are finished.", "Loop: walk k steps from before to `last` (return dummy.next if you fall off). first = before.next, rest = last.next. Reverse the group with prev starting at rest, until cur is rest. Then before.next = last and before = first."],
      sol: { py: `def twistSegments(head, k):\n    dummy = ListNode(0, head)\n    before = dummy\n    while True:\n        last = before\n        for _ in range(k):               # is there a full group?\n            last = last.next\n            if not last:\n                return dummy.next\n        first, rest = before.next, last.next\n        prev, cur = rest, first          # its new end is tied to rest\n        while cur is not rest:\n            nxt = cur.next\n            cur.next = prev\n            prev, cur = cur, nxt\n        before.next = last               # last is now the first of the group\n        before = first                   # first is now the last of the group`, js: `function twistSegments(head, k) {\n  const dummy = new ListNode(0, head);\n  let before = dummy;\n  while (true) {\n    let last = before;\n    for (let i = 0; i < k; i++) {        // is there a full group?\n      last = last.next;\n      if (!last) return dummy.next;\n    }\n    const first = before.next, rest = last.next;\n    let prev = rest, cur = first;        // its new end is tied to rest\n    while (cur !== rest) {\n      const nxt = cur.next;\n      cur.next = prev;\n      prev = cur;\n      cur = nxt;\n    }\n    before.next = last;                  // last is now the first of the group\n    before = first;                      // first is now the last of the group\n  }\n}` },
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Reorder List", slug: "reorder-list", d: "Medium" }, { t: "Copy List with Random Pointer", slug: "copy-list-with-random-pointer", d: "Medium" }, { t: "Add Two Numbers", slug: "add-two-numbers", d: "Medium" }],
  },
]);
}
