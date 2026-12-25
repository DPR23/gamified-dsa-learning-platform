// Region 2: Hashwater Springs (strings and hashing), levels 11-20.
Q.levels(2, [
  { n: 11,
    goal: "Treat text as a row of characters and walk it from both ends.",
    bug: { name: "Mixed-Case Mantis", blurb: "Swears that \"Duck\" and \"duck\" have never met." },
    lesson: [
      { h: "A row of characters", p: "A `string` is an array of characters. Everything from Array Shallows still works: index from 0, last character at `n - 1`, loop from left to right.\n\nOne character has the type `char` and goes in **single** quotes: `'q'`. Text goes in **double** quotes: `\"q\"`. C++ treats them as different things, even when there is only one letter.\n\nSpaces, digits and punctuation count too. `\"hi you\"` has size 6, and `'7'` is a character, not the number 7.", code: `string s = "quack";
cout << s[0] << " " << s.size() << " ";
for (char c : s) cout << c << ".";`, out: "q 5 q.u.a.c.k." },
      { h: "You may write into it", p: "A string is yours to change, letter by letter: `s[0] = 'd'`. Mind the single quotes, because `s[0] = \"d\"` does not compile.\n\nThe rules for passing arrays hold here as well. A plain `=` or a parameter `string s` copies every letter. To read, take `const string& s`. To change the caller's text, take `string& s`.", code: `string s = "puck";
string t = s;      // a copy
s[0] = 'd';
cout << s << " " << t;`, out: "duck puck", key: "Read with const string&. Change with string&." },
      { h: "Letters are numbers", p: "Inside the computer every character is a small number, its **code**. `'a'` is 97, `'b'` is 98, and so on in order. So `c - 'a'` turns a to z into 0 to 25, which makes a perfect array index.\n\nThe trap: as soon as you calculate with a `char`, the result is an `int`, and `cout` shows a number. Turn it back with `char(...)`, or store it in a `char`.", code: `char c = 'd';
cout << c - 'a' << " ";     // its place in a to z
cout << c + 1 << " ";       // an int!
cout << char(c + 1);        // a letter again`, out: "3 101 e", key: "c - 'a' turns a letter into an index from 0 to 25." },
      { h: "Comparing text", p: "`==` asks whether two strings have the same letters. `<` compares by code, letter by letter, as in a phone book, with one quirk: all capitals come first. `'Z'` is 90, `'a'` is 97. To ignore case, turn both sides into small letters with `tolower(c)`.\n\nOne trap: bare text in quotes is not yet a `string`. `\"10\" < \"9\"` with two bare texts compares where they are stored, not what they say. Put them in `string` variables first.", code: `string a = "Zebra", b = "ant";
if (a < b) cout << a << " comes first, ";
for (char& c : a) c = tolower(c);
if (b < a) cout << "now " << b;`, out: "Zebra comes first, now ant" },
      { h: "Palindromes", p: "A **palindrome** reads the same both ways: *level*, *noon*. To check one, put a marker on each end and compare. If they differ, you are done: no. If they match, step inwards.\n\nYou only need half the size in comparisons, and no second string.", code: `bool isPalindrome(const string& s) {
    int n = s.size(), lo = 0, hi = n - 1;
    while (lo < hi) {
        if (s[lo] != s[hi]) return false;
        lo++;
        hi--;
    }
    return true;
}
if (isPalindrome("level")) cout << "yes ";
if (!isPalindrome("duck")) cout << "no";`, out: "yes no", key: "One mismatch says no. Only a full check says yes." },
    ],
    questions: [
      { t: "out", d: 1, q: "What does this print?", code: `string s = "quack";
cout << s[1] << " " << s.size();`, o: ["u 5", "q 5", "u 4", "a 5"], why: "Index 1 is the second character, and the size counts all five." },
      { t: "mcq", d: 1, q: "s holds \"puck\". Which line turns it into \"duck\"?", o: ["s[0] = 'd';", "s[0] = \"d\";", "s[1] = 'd';", "s = 'd' + s;"], why: "One character needs single quotes. `\"d\"` is a whole text and does not fit into one place, so that line does not compile. `'d' + s` gives \"dpuck\"." },
      { t: "num", d: 1, q: "The code of 'a' is 97. What is 'd' - 'a'?", a: 3, why: "The codes run in order: a, b, c, d are 97 to 100. This trick turns letters into indexes from 0 to 25." },
      { t: "mcq", d: 1, q: "Which of these is a palindrome?", o: ["rotor", "rotors", "router", "motor"], why: "r-o-t-o-r reads the same from both ends." },
      { t: "out", d: 2, q: "What does this print?", code: `char c = 'c';
cout << char(c + 2) << " " << 'b' - 'a';`, o: ["e 1", "101 1", "e a", "c2 1"], why: "Two codes after c comes e, and `char` turns the number back into a letter. `'b' - 'a'` stays an int, so it prints as 1." },
      { t: "bug", d: 2, q: "Should say whether s reads the same both ways. Which line is wrong?", code: `bool isPal(const string& s) {
    int n = s.size(), lo = 0, hi = n - 1;
    while (lo < hi) {
        if (s[lo] != s[hi]) return false;
        lo++; hi++;
    }
    return true;
}`, line: 5, fix: `        lo++; hi--;`, check: `assert(isPal("noon"));
assert(!isPal("abca"));
assert(isPal("level"));
assert(isPal(""));`, why: "The markers have to walk towards each other, so the right one goes down." },
      { t: "order", d: 2, q: "Rebuild the cipher that moves every letter (a to z) k places on (k from 0 to 25), from z back to a.", lines: ["string shift(string s, int k) {", "    for (char& c : s) {", "        int step = (c - 'a' + k) % 26;", "        c = 'a' + step;", "    }", "    return s;", "}"], check: `assert(shift("xyz", 3) == "abc");
assert(shift("duck", 1) == "evdl");
assert(shift("", 5) == "");`, why: "Letter to 0-25, add, wrap with % 26, back to a letter. `char& c` writes into s, and s is the function's own copy, so the caller's text is safe." },
      { t: "num", d: 2, q: "How many comparisons does the two-ended check make on a palindrome of 9 letters?", a: 4, why: "Four pairs. The middle letter has no partner and needs no check." },
      { t: "out", d: 3, q: "cout shows true as 1 and false as 0. What does this print?", code: `string a = "Zebra", b = "ant";
string c = "10", d = "9";
cout << (a < b) << " " << (c < d);`, o: ["1 1", "0 0", "0 1", "1 0"], why: "Strings compare by character code. 'Z' is 90 and 'a' is 97; '1' comes before '9', so the text \"10\" is smaller." },
      { t: "mcq", d: 3, q: "A word may lose at most one letter to become a palindrome. Your markers meet their first mismatch. What now?", o: ["Try both: skip the left one, or the right one", "Skip the left letter and simply carry on", "Skip whichever letter is less common", "Answer no, since the ends do not match"], why: "Either letter may be the spare one, so check whether the inside is a palindrome after each choice." },
    ],
    code: { title: "Mirror Pond", level: "Easy",
      prompt: "The pond should reflect the string `s` perfectly, so that it reads the same from both ends.\n\nYou may replace single characters with others. Return the **smallest number of replacements** that turns `s` into a palindrome.\n\nCharacters must match exactly: `'D'` and `'d'` are different. An empty string needs 0.\n\nExample: `\"ducks\"` needs 2: d and s must agree, and so must u and k.",
      sig: "int mirrorFixes(const string& s)",
      tests: [{ args: ["ducks"], out: 2 }, { args: ["noon"], out: 0 }, { args: ["ab"], out: 1 }, { args: [""], out: 0 }, { args: ["x"], out: 0 }, { args: ["Dd"], out: 1 }, { args: ["abcd"], out: 2 }, { args: ["a man"], out: 2 }, { args: ["abcdefedcbx"], out: 1 }],
      hints: ["The first character only has to match the last, the second only the last but one, and so on.", "Each pair that does not match costs exactly one replacement.", "lo = 0, hi = n - 1, fixes = 0. While lo < hi: if s[lo] != s[hi], add one to fixes. Step both inwards. Return fixes."],
      sol: `int mirrorFixes(const string& s) {
    int n = s.size(), fixes = 0;
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        if (s[lo] != s[hi]) fixes++;   // change one of them
        lo++;
        hi--;
    }
    return fixes;
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Valid Palindrome", slug: "valid-palindrome", d: "Easy" }, { t: "Valid Palindrome II", slug: "valid-palindrome-ii", d: "Easy" }, { t: "Reverse String", slug: "reverse-string", d: "Easy" }],
  },
  { n: 12,
    goal: "Cut and join text without copying it a thousand times by accident.",
    bug: { name: "Concatenating Caterpillar", blurb: "Adds one letter, then copies the whole book out again. For every letter." },
    lesson: [
      { h: "Cutting with substr", p: "`s.substr(start, length)` gives you a piece of `s`. Leave out the length to go all the way to the end.\n\nThe trap is the second number. It is **how many** letters, not where to stop. To cut from index `i` up to, but not including, `j`, write `s.substr(i, j - i)`.\n\nAsking for too many letters is fine, you get what is left. But `start` may not lie beyond the end: that stops the program.", code: `string s = "waterfowl";
cout << s.substr(0, 5) << " ";   // 5 letters from 0
cout << s.substr(5) << " ";      // from 5 to the end
cout << s.substr(5, 2);          // 2 letters from 5`, out: "water fowl fo", key: "substr takes a start and a length, never a start and an end." },
      { h: "A piece is a copy", p: "`s.substr(1)` looks like nothing, but it builds a new string with all the other letters in it. It costs as many steps as the piece is long.\n\nOnce, that is fine. Inside a loop that peels off one letter at a time it adds up to `n + (n - 1) + (n - 2) + ...`, our old friend `O(n²)`.\n\nIf you only need to look, move an index instead of cutting." },
      { h: "+= is not s = s + c", p: "A `string` grows like a `vector`: it keeps spare room. So `out += c` writes one letter at the end, `O(1)` on average.\n\n`out = out + c` looks the same and is not. The right side builds a **new** string from all the old letters plus one, and that then replaces `out`. Build 100,000 letters that way and you copy five billion.\n\nAnother trap: `+=` takes a number for a letter **code**. For the digits, use `to_string(12)`.", code: `string out;
for (char c = 'a'; c <= 'e'; c++) out += c;
out += to_string(12);     // the text "12"
cout << out;`, out: "abcde12", key: "Grow a string with +=, never with s = s + c." },
      { h: "Splitting by hand", p: "`string` has no split function, so you write a small loop: collect letters, and at each separator put the piece away and start a new one. After the loop, one last piece is still in your hands. Forgetting it is the classic bug here.\n\nTwo separators next to each other leave an **empty** piece between them.", code: `vector<string> split(const string& s, char sep) {
    vector<string> parts;
    string cur;
    for (char c : s) {
        if (c != sep) {
            cur += c;
            continue;
        }
        parts.push_back(cur);   // a piece is done
        cur = "";
    }
    parts.push_back(cur);       // the last piece
    return parts;
}
for (string p : split("a,,b", ','))
    cout << "[" << p << "]";`, out: "[a][][b]" },
      { h: "Words the easy way", p: "For words separated by spaces there is a ready-made helper. A `stringstream` lets you read from a string, one word at a time. `in >> word` skips all spaces, reads the next word, and counts as false when there is nothing left. So it fits right into a `while`.\n\nTo join pieces, put the separator **before** every piece except the first. Three pieces have only two gaps.", code: `stringstream in("  hi   you there ");
string word, out;
while (in >> word) {
    if (!out.empty()) out += "-";
    out += word;
}
cout << out;`, out: "hi-you-there" },
    ],
    questions: [
      { t: "out", d: 1, q: "What does this print?", code: `string s = "duckling";
cout << s.substr(0, 4);`, o: ["duck", "duckl", "uckl", "duc"], why: "Four letters from index 0: places 0, 1, 2 and 3." },
      { t: "num", d: 1, q: "s has 50 characters. How many characters are in s.substr(3, 10)?", a: 10, why: "The second number is a length, not an end. The piece covers indexes 3 to 12. If you said 7, you read it as start and stop." },
      { t: "mcq", d: 1, q: "You build a long string from n letters. Which way is cheap?", o: ["out += c for each letter", "out = out + c for each letter", "out = c + out for each letter", "out = out.substr(0) + c for each letter"], why: "`+=` adds at the end of the same string, `O(1)` on average. The others build a whole new string for every letter." },
      { t: "out", d: 1, q: "What does this print?", code: `string out;
for (char c = 'a'; c <= 'c'; c++) {
    if (!out.empty()) out += "-";
    out += c;
}
cout << out;`, o: ["a-b-c", "-a-b-c", "a-b-c-", "abc-"], why: "The dash goes in front of every piece except the first. Three pieces, two gaps." },
      { t: "out", d: 2, q: "What does this print?", code: `string s = "pondwater";
cout << s.substr(4) + s.substr(0, 4);`, o: ["waterpond", "aterpondw", "pondwater", "waterpon"], why: "`s.substr(0, 4)` is \"pond\" and `s.substr(4)` is the rest. The two halves swap places." },
      { t: "bug", d: 2, q: "\"aab\" should become \"a2b1\". Which line is wrong?", code: `string compress(const string& s) {
    string out;
    int n = s.size(), run = 1;
    for (int i = 1; i <= n; i++) {
        if (i < n && s[i] == s[i - 1]) { run++; continue; }
        out += s[i - 1] + to_string(run);
        run = 0;
    }
    return out;
}`, line: 7, fix: `        run = 1;`, check: `assert(compress("aab") == "a2b1");
assert(compress("xyyy") == "x1y3");
assert(compress("") == "");`, why: "When a new run starts, its first letter has already been seen, so the count starts at 1." },
      { t: "order", d: 2, q: "Rebuild: cut s into pieces of k letters and put dashes between them.", lines: ["string chunks(const string& s, int k) {", "    string out;", "    for (int i = 0; i < (int)s.size(); i += k) {", "        if (i > 0) out += \"-\";", "        out += s.substr(i, k);", "    }", "    return out;", "}"], check: `assert(chunks("abcde", 2) == "ab-cd-e");
assert(chunks("abc", 3) == "abc");
assert(chunks("", 3) == "");`, why: "Step k at a time, dash first, then the piece. At the end `substr` simply gives the letters that are left." },
      { t: "mcq", d: 2, q: "You build a 1,000-letter string with `out = out + c`. About how many letters get copied in all?", o: ["500,000", "1,000", "2,000", "10,000"], why: "Each round copies everything so far: 1 + 2 + 3 + ... + 1,000 is about 1,000² / 2." },
      { t: "out", d: 3, q: "What does this print?", code: `string s = "a";
s += 'a' + 1;
s += to_string(1 + 1);
s += '0' + 3;
cout << s;`, o: ["ab23", "a98251", "aa1203", "ab251"], why: "`'a' + 1` and `'0' + 3` are numbers, and `+=` takes a number as a letter code: 'b' and '3'. `to_string` is what writes a number out in digits." },
      { t: "mcq", d: 3, q: "s starts with n letters. What is the Big-O of this loop?", code: `int hits = 0;
while (!s.empty()) {
    if (s[0] == 'a') hits++;
    s = s.substr(1);
}`, o: ["O(n²)", "O(n)", "O(n log n)", "O(log n)"], why: "Every `substr(1)` copies all the letters that are left: n - 1, n - 2, and so on. Walking an index along s would be O(n)." },
    ],
    code: { title: "Speaking Duck", level: "Easy",
      prompt: "To translate a word into Duck, move its **first letter to the end** and then add `\"ack\"`. So `pond` becomes `ondpack` and `bread` becomes `readback`.\n\nGiven a sentence `s` whose words are separated by single spaces, return the whole sentence in Duck, again with single spaces. There are only lowercase letters and spaces. An empty sentence stays empty.",
      sig: "string speakDuck(const string& s)",
      tests: [{ args: ["feed the duck"], out: "eedfack hetack uckdack" }, { args: ["pond"], out: "ondpack" }, { args: ["a b"], out: "aack back" }, { args: [""], out: "" }, { args: ["bread"], out: "readback" }, { args: ["x"], out: "xack" }, { args: ["we all float down here"], out: "ewack llaack loatfack owndack erehack" }, { args: ["quack quack"], out: "uackqack uackqack" }],
      hints: ["Solve it for a single word first. Then find a way to get at the words one by one.", "For one word w: everything from index 1 on, then the letter w[0], then \"ack\". A stringstream hands you the words.", "While there is a next word w: if out is not empty, add a space. Then add w.substr(1), w[0] and \"ack\" to out with +=."],
      sol: `string speakDuck(const string& s) {
    stringstream in(s);
    string w, out;
    while (in >> w) {
        if (!out.empty()) out += ' ';   // between words
        out += w.substr(1);
        out += w[0];
        out += "ack";
    }
    return out;
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Goat Latin", slug: "goat-latin", d: "Easy" }, { t: "Reverse Words in a String", slug: "reverse-words-in-a-string", d: "Medium" }, { t: "String Compression", slug: "string-compression", d: "Medium" }],
  },
  { n: 13,
    goal: "Turn any key into a pool number, so finding it takes one step.",
    bug: { name: "Linear Search Locust", blurb: "Reads the whole guest book from page one to find your name. Every single time." },
    lesson: [
      { h: "From name to number", p: "An array is instant if you know the **index**. But what if you only know a name? Searching an unsorted array for \"Greta\" means reading it from the start.\n\nA **hash function** fixes that. It turns any key into a number. Take the remainder by the number of pools, and you have an index. Greta always goes to pool 3, so you look only in pool 3.\n\nThe places are called **buckets**, the whole thing a **hash map**.", key: "Do not search for the key. Compute where it must be." },
      { h: "A small hash function", p: "Go through the letters. At each one, multiply what you have by 31 and add the letter's code. The `% size` squeezes the result into 0 to `size - 1`. Doing it in every round also keeps `h` small, so `h * 31` cannot overflow.\n\nWhy multiply? If you only add the codes, \"tea\" and \"eat\" get the same number. Multiplying makes the **order** of the letters count.", code: `int bucket(const string& key, int size) {
    int h = 0;
    for (char c : key) h = (h * 31 + c) % size;
    return h;
}
cout << bucket("tea", 7) << " ";
cout << bucket("eat", 7) << " ";
cout << bucket("tea", 7);`, out: "2 0 2" },
      { h: "What makes a good one", p: "- **Same key, same number.** Always. Otherwise you would never find anything again.\n- **Spread evenly.** Using only the first letter would crowd many words into a few pools.\n- **Quick.** It runs on every single lookup.\n\nWhat it does *not* promise is that two different keys get different numbers. Sometimes they share a pool. That is the next level's problem." },
      { h: "The minus trap", p: "In C++ the remainder of a negative number is **negative or zero**: `-7 % 5` is -2, not 3. Use that as a bucket number and you read in front of the array: undefined behaviour.\n\nIt happens with negative keys, and also when a hash overflows an `int`, which often leaves a negative number behind.\n\nThe cure: add `size` once and take the remainder again. That lands in 0 to `size - 1` for every number.", code: `int x = -7, size = 5;
cout << x % size << " ";
cout << (x % size + size) % size;`, out: "-2 3", key: "A negative number has a negative remainder. Add size, then % again." },
      { h: "You already own one", p: "The library's hash map is `unordered_map<Key, Value>`. Storing, finding and deleting each take `O(1)` on average, however many keys there are.\n\n`m[key] = value` stores, `m[key]` reads, `m.count(key)` says 1 if the key is there and 0 if not, `m.erase(key)` removes it.\n\nNumbers, characters and strings work as keys at once. For a `vector` or a `pair` the library has no ready-made hash.", code: `unordered_map<string, int> crumbs;
crumbs["Ada"] = 3;
crumbs["Bob"] = 5;
crumbs["Ada"] += 1;
cout << crumbs["Ada"] << " " << crumbs.size() << " ";
cout << crumbs.count("Cleo");`, out: "4 2 0", key: "Store, find, delete: O(1) on average." },
      { h: "What you give up", p: "Hashing scatters keys on purpose, so an `unordered_map` knows nothing about **size order**. Loop over it and the keys come in any order at all, and that may change as the map grows. Never build on it. \"Which key is the smallest?\" means looking at all of them.\n\nIts cousin `map` keeps the keys sorted. Every step then costs `O(log n)` instead of `O(1)`. Take it when order matters." },
    ],
    questions: [
      { t: "num", d: 1, q: "A key hashes to 47 and there are 10 buckets. Which bucket does it go to?", a: 7, why: "47 % 10 = 7. For a number that is not negative, the remainder is always a valid bucket." },
      { t: "mcq", d: 1, q: "What must every hash function do?", o: ["Give the same number for the same key", "Give a different number for every key", "Give bigger numbers for longer keys", "Give a new random number each time"], why: "If the number changed, you would look in the wrong bucket. Two keys sharing a number is allowed." },
      { t: "mcq", d: 1, q: "An unordered_map holds n items. How long does it take on average to look up one key?", o: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], why: "You compute the bucket and look only there, no matter how many other keys exist. The sorted `map` is the one with O(log n)." },
      { t: "out", d: 1, q: "What does this print?", code: `unordered_map<string, int> m;
m["bread"] = 2;
m["bread"] += 3;
m["corn"] = 1;
cout << m["bread"] << " " << m.size();`, o: ["5 2", "3 2", "5 1", "5 3"], why: "`+=` updates the value that is there, and \"corn\" is new, so there are two keys." },
      { t: "out", d: 2, q: "What does this print?", code: `int key = -8, size = 5;
cout << key % size << " ";
cout << (key % size + size) % size;`, o: ["-3 2", "2 2", "3 3", "-3 3"], why: "C++ keeps the minus sign: -8 % 5 is -3. Adding 5 gives 2, which is a real bucket." },
      { t: "bug", d: 2, q: "Should return a bucket number from 0 to size - 1. Which line is wrong?", code: `int bucket(const string& key, int size) {
    int h = 0;
    for (char c : key)
        h = (h * 31 + c) % 1000003;
    return h % 31;
}`, line: 5, fix: `    return h % size;`, check: `assert(bucket("z", 5) == 2);
for (string w : {"duck", "goose", "swan", "x"})
    assert(bucket(w, 4) >= 0 && bucket(w, 4) < 4);`, why: "The 31 belongs to the mixing. The last remainder has to be taken by the number of buckets." },
      { t: "multi", d: 2, q: "Which types work as the key of an unordered_map without any extra code? Pick all.", o: ["string", "int", "char", "vector<int>", "pair<int, int>"], n: 3, why: "The library can hash numbers, characters and strings. A vector or a pair does not compile as a key until you write a hash for it." },
      { t: "mcq", d: 2, q: "Someone hashes English words by their first letter only. What goes wrong?", o: ["Many words crowd into a few buckets", "The same word lands in two buckets", "Words that were stored cannot be found", "Short words get no bucket at all"], why: "It still works, but slowly: s is a crowd and x is nearly empty. A good hash function spreads the keys." },
      { t: "mcq", d: 3, q: "A map grows from 8 to 16 buckets. Why must the keys it already holds be placed again?", o: ["hash % size changes when size does", "The hash function has been replaced", "Old buckets cannot be copied over", "The keys have to stay in sorted order"], why: "A key with hash 13 was in bucket 13 % 8 = 5. Now it is looked for in 13 % 16 = 13, so it has to be there." },
      { t: "mcq", d: 3, q: "For which job is a sorted array a better choice than an unordered_map?", o: ["Finding the next key after 40", "Checking whether 40 is there", "Counting how often 40 appears", "Storing a value that belongs to 40"], why: "A hash map has no idea which keys are close to each other. The other three are single lookups." },
    ],
    code: { title: "Which Pool?", level: "Easy",
      prompt: "The spring has `pools` warm pools, numbered from 0. Each duck finds its pool by hashing its name:\n\n- start with `h = 0`\n- for each letter, from left to right: `h = (h * 31 + c) % pools`, where `c` is the letter\n\nReturn a vector of `pools` vectors. Number `i` holds the names of the ducks in pool `i`, in the order they arrived. Pools without a duck are empty. `pools` is between 1 and 1,000.\n\nExample: with 2 pools, `\"a\"` goes to 97 % 2 = 1 and `\"b\"` to 98 % 2 = 0.",
      sig: "vector<vector<string>> fillPools(const vector<string>& names, int pools)",
      tests: [{ args: [["a", "b", "c"], 2], out: [["b"], ["a", "c"]] }, { args: [["duck", "goose", "swan", "teal"], 3], out: [["duck", "swan"], ["goose"], ["teal"]] }, { args: [[], 3], out: [[], [], []] }, { args: [["ada", "bob"], 1], out: [["ada", "bob"]] }, { args: [["tea", "eat", "ate"], 7], out: [["eat"], [], ["tea"], [], [], [], ["ate"]] }, { args: [["ada", "ada"], 5], out: [[], [], [], [], ["ada", "ada"]] }, { args: [["mallard", "pintail", "wigeon", "eider", "gadwall"], 10], out: [[], ["eider"], ["gadwall"], ["mallard", "pintail"], [], [], [], [], [], ["wigeon"]] }, { args: [["z"], 4], out: [[], [], ["z"], []] }],
      hints: ["Start by making a vector with one empty vector per pool: vector<vector<string>> result(pools).", "Write a small helper that gives the pool number for a single name.", "For each name: h = 0; for each letter c, h = (h * 31 + c) % pools. Then push the name onto result[h]."],
      sol: `int poolOf(const string& name, int pools) {
    int h = 0;
    for (char c : name) h = (h * 31 + c) % pools;
    return h;
}

vector<vector<string>> fillPools(
    const vector<string>& names, int pools) {
    vector<vector<string>> result(pools);   // all empty
    for (const string& name : names)
        result[poolOf(name, pools)].push_back(name);
    return result;
}`,
      cx: { t: "O(total letters)", s: "O(names + pools)" } },
    side: [{ t: "Jewels and Stones", slug: "jewels-and-stones", d: "Easy" }, { t: "Check if the Sentence Is Pangram", slug: "check-if-the-sentence-is-pangram", d: "Easy" }],
  },
  { n: 14,
    goal: "Keep a hash map correct and quick when two keys want the same place.",
    bug: { name: "Clustering Cockroach", blurb: "Finds its slot taken, squats in the next one, and now nobody else can find theirs." },
    lesson: [
      { h: "It will happen", p: "Two different keys in one bucket: a **collision**. You cannot avoid them. With more keys than buckets, some bucket must hold two.\n\nEven with plenty of room it comes sooner than you think. Among 23 people, the odds are better than even that two share a birthday, though a year has 365 days.\n\nSo the bucket is only a hint. The map must also store the **key itself** and compare it.", key: "Same bucket does not mean same key. Always compare the key." },
      { h: "Way one: chaining", p: "Let every bucket hold a small row of key and value. To find a key, go to its bucket and look through that chain only. If keys are spread well, the chains stay very short. `unordered_map` works this way.\n\nA `pair<int, int>` is two values in one box, `first` and `second`. In a loop, `auto& [k, v]` gives both parts a name.", code: `using Chain = vector<pair<int, int>>;   // key, value

int getOr(const vector<Chain>& t, int key, int other) {
    int size = t.size();
    for (const auto& [k, v] : t[key % size])
        if (k == key) return v;   // the real key decides
    return other;
}
vector<Chain> t = {{}, {{1, 50}, {4, 70}}, {}};
cout << getOr(t, 4, -1) << " " << getOr(t, 7, -1);`, out: "70 -1" },
      { h: "Way two: linear probing", p: "Or keep one key per slot. If yours is taken, try the next one, and the next, and wrap around at the end. This is **linear probing**, a kind of *open addressing*.\n\nTo look a key up, walk the same path. If you reach an **empty** slot, the key is not there, because it would have been put in that slot. Below, -1 stands for empty.", code: `void place(vector<int>& slots, int key) {
    int size = slots.size(), i = key % size;
    while (slots[i] != -1)      // needs a free slot!
        i = (i + 1) % size;     // next, wrap around
    slots[i] = key;
}
vector<int> slots(4, -1);
place(slots, 3);
place(slots, 7);                // 3 is taken, so 0
for (int s : slots) cout << s << " ";`, out: "7 -1 -1 3" },
      { h: "Keep some room", p: "The **load factor** is items divided by buckets. 6 items in 8 buckets is 0.75.\n\nThe fuller the table, the longer the chains or the walks. So hash maps grow in time and place every key again, a **rehash**. Like the growing vector, that is rare, so the average stays `O(1)`. It also makes old iterators invalid. If you know that n keys will come, `m.reserve(n)` saves the rehashing.\n\nThe worst case is still `O(n)`: if every key lands in one bucket, you are searching a plain row.", key: "Average O(1), worst case O(n). Growing in time keeps you average." },
      { h: "The deletion trap", p: "With probing you must not simply empty a slot. Suppose B wanted slot 3, found A there, and moved on to slot 4. Now you delete A.\n\nLook for B: slot 3 is empty, so the search stops and says \"not here\". But B is sitting right next door.\n\nThe cure is a marker, a **tombstone**, that says: \"somebody was here, keep walking\". New keys may move in." },
      { h: "A key of your own", p: "`unordered_map` has no hash for a `pair`, so a grid cell as key does not compile. You can supply one: a struct with an `operator()`, which means the struct can be called like a function. Ours glues both numbers into one and lets the library's hash do the rest. `==` for pairs exists already.\n\nOften there is a simpler way: turn the key into something the library knows, such as the single number `r * cols + c`.", code: `struct CellHash {
    size_t operator()(const pair<int, int>& p) const {
        long long both = p.first * 1000003LL + p.second;
        return hash<long long>()(both);
    }
};
unordered_map<pair<int, int>, int, CellHash> ducks;
ducks[{2, 5}] = 7;
cout << ducks[{2, 5}] << " " << ducks.count({5, 2});`, out: "7 0" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What is a collision in a hash map?", o: ["Two different keys get the same bucket", "The same key is stored a second time", "Two keys have the same value", "A key is not found in its bucket"], why: "Different keys, same bucket number. It is normal, and the map has to cope with it." },
      { t: "num", d: 1, q: "12 items sit in 16 buckets. What is the load factor, in percent?", a: 75, why: "12 / 16 = 0.75. The higher it gets, the more keys share a bucket." },
      { t: "mcq", d: 1, q: "With chaining, what does one bucket hold?", o: ["A small row of keys with their values", "Only the key that arrived last", "Only values, without their keys", "The number of the next free bucket"], why: "Everyone who lands there joins the chain. The keys must be stored too, to tell them apart." },
      { t: "mcq", d: 1, q: "Linear probing: a key wants slot 3, but slots 3 and 4 are taken. Slots 5 and 6 are free. Where does it go?", o: ["Slot 5", "Slot 6", "Slot 2", "Slot 3"], why: "It tries 3, 4, 5 and takes the first free one." },
      { t: "out", d: 2, q: "What does this print? (-1 means empty.)", code: `vector<int> slots(5, -1);
for (int x : {7, 12, 5}) {
    int i = x % 5;
    while (slots[i] != -1) i = (i + 1) % 5;
    slots[i] = x;
}
for (int s : slots) cout << s << " ";`, o: ["5 -1 7 12 -1", "5 -1 12 -1 -1", "5 -1 12 7 -1", "7 12 5 -1 -1"], why: "7 takes slot 2. 12 also wants slot 2 and moves on to 3. 5 goes to slot 0. Nobody is overwritten." },
      { t: "bug", d: 2, q: "Should put x into the next free slot (-1 is free). It fails near the end of the table. Which line is wrong?", code: `int place(vector<int>& slots, int x) {
    int size = slots.size();
    int i = x % size;
    while (slots[i] != -1)
        i = i + 1;
    slots[i] = x;
    return i;
}`, line: 5, fix: `        i = (i + 1) % size;`, check: `vector<int> a = {-1, -1, 5}, b = {-1, 1, -1};
assert(place(a, 8) == 0);
assert(place(b, 4) == 2);`, why: "After the last slot the search has to wrap around to slot 0. Without the `%` it reads past the end." },
      { t: "order", d: 2, q: "Rebuild the lookup for a hash map with chaining. It returns -1 if the key is missing.", lines: ["using Chain = vector<pair<int, int>>;", "int get(const vector<Chain>& table, int key) {", "    int size = table.size();", "    for (const auto& [k, v] : table[key % size])", "        if (k == key) return v;", "    return -1;", "}"], check: `vector<Chain> t = {{}, {{1, 50}, {4, 70}}, {}};
assert(get(t, 4) == 70);
assert(get(t, 1) == 50);
assert(get(t, 7) == -1);`, why: "Find the bucket, compare real keys along the chain, and give up only at its end." },
      { t: "num", d: 2, q: "Slots 0 to 9, a key goes to key % 10, linear probing. You insert 23, 33 and 43 into an empty table. In which slot is 43?", a: 5, why: "All three want slot 3. 23 gets it, 33 moves to 4, and 43 passes both and lands in 5." },
      { t: "mcq", d: 3, q: "With linear probing you delete a key by simply emptying its slot. What can go wrong?", o: ["Searches stop early at the new hole", "The next insert removes two keys", "Other keys now hash to new slots", "The table counts as fuller than before"], why: "An empty slot means \"not here\". Keys that once had to walk past this slot can no longer be found." },
      { t: "mcq", d: 3, q: "n different keys all hash to the same bucket. With plain chains, how long do all n inserts take together?", o: ["O(n²)", "O(n)", "O(n log n)", "O(1)"], why: "Each insert walks the whole chain to see whether the key exists: 0 + 1 + 2 + ... + (n - 1)." },
    ],
    code: { title: "Find a Free Pool", level: "Medium",
      prompt: "There are `size` pools in a circle, numbered 0 to `size - 1`, and each fits **one** duck. Ducks arrive one by one, each with a ring number from the vector `rings`.\n\n- A duck first tries pool `ring % size`.\n- If another duck is in there, it tries the next pool, going from the last pool back to pool 0.\n- If it meets a duck with the **same ring number**, it is a double: it leaves.\n- If it has tried every pool without luck, it leaves too.\n\nReturn the pools at the end: a vector with the ring number in each pool, or `-1` where it is empty. Ring numbers go from 0 to 1,000,000,000 and `size` is at least 1.",
      sig: "vector<int> takePools(const vector<int>& rings, int size)",
      tests: [{ args: [[7, 12, 5], 5], out: [5, -1, 7, 12, -1] }, { args: [[4, 9, 14], 5], out: [9, 14, -1, -1, 4] }, { args: [[3, 3, 3], 4], out: [-1, -1, -1, 3] }, { args: [[], 3], out: [-1, -1, -1] }, { args: [[1, 2, 3], 2], out: [2, 1] }, { args: [[0, 0], 1], out: [0] }, { args: [[8, 5, 8, 2], 3], out: [5, 2, 8] }, { args: [[10, 20, 30, 20, 11], 10], out: [10, 20, 30, 11, -1, -1, -1, -1, -1, -1] }, { args: [[6], 1], out: [6] }],
      hints: ["Start with a vector of size places, all -1. A duck may try at most size pools, so a counted loop is safer than an endless one.", "Try number t is pool (ring % size + t) % size. That wraps around by itself.", "For each ring, for t from 0 to size - 1, work out that pool i. If pools[i] is -1, put the ring there and stop. If pools[i] equals the ring, stop."],
      sol: `vector<int> takePools(const vector<int>& rings, int size) {
    vector<int> pools(size, -1);
    for (int ring : rings) {
        int home = ring % size;
        for (int t = 0; t < size; t++) {   // one lap
            int i = (home + t) % size;
            if (pools[i] == ring) break;  // a double
            if (pools[i] == -1) {
                pools[i] = ring;
                break;                // leaves the t loop
            }
        }
    }
    return pools;
}`,
      cx: { t: "O(n) on average, O(n · size) at worst", s: "O(size)" } },
    side: [{ t: "Design HashMap", slug: "design-hashmap", d: "Easy" }, { t: "Design HashSet", slug: "design-hashset", d: "Easy" }],
  },
  { n: 15,
    goal: "Count how often everything appears in one pass, then ask the counts.",
    bug: { name: "Phantom Key Katydid", blurb: "Asks for a count that was never there, and by asking, puts it there." },
    lesson: [
      { h: "Tally marks", p: "To count things, keep a map from **item to number** and add one for each item you meet.\n\nIn C++ that is a single line: `cnt[x]++`. The first time you meet `x` it has no count yet, so `[]` **creates** the key with the value 0, and then the `++` makes it 1. For counting, that is exactly what you want.", code: `unordered_map<char, int> cnt;
for (char c : string("noon")) cnt[c]++;
cout << cnt['n'] << " " << cnt['o'] << " ";
cout << cnt.size();`, out: "2 2 2", key: "cnt[x]++ is the whole trick." },
      { h: "Asking with [] leaves a mark", p: "The same helpfulness bites when you only want to **look**. `if (cnt[x] > 0)` adds the key `x` if it was missing. The answer is right, but the map has grown, and `size()` is now wrong.\n\nTo ask without touching, use `cnt.count(x)`, or `find`. `find` gives an iterator to the entry: `it->first` is the key, `it->second` the value. If the key is missing you get `end()`. On a `const` map, `[]` does not even compile.", code: `unordered_map<string, int> cnt = {{"duck", 3}};
auto it = cnt.find("duck");
if (it != cnt.end()) cout << it->second << " ";
if (cnt["swan"] == 0) cout << "none ";
cout << cnt.size();       // "swan" moved in`, out: "3 none 2", key: "[] writes. To ask, use find or count." },
      { h: "Count once, ask many times", p: "`count(s.begin(), s.end(), c)` reads the whole string to count one letter. Put it in a loop over the string and you have a hidden `O(n²)`.\n\nBetter: one pass to build the counts, then a second pass to use them. That is `O(n) + O(n)`, still `O(n)`.", code: `int firstUnique(const string& s) {
    unordered_map<char, int> cnt;
    for (char c : s) cnt[c]++;      // pass 1: count
    int n = s.size();
    for (int i = 0; i < n; i++)     // pass 2: ask
        if (cnt[s[i]] == 1) return i;
    return -1;
}
cout << firstUnique("llama");`, out: "3", key: "One pass to count, one pass to ask." },
      { h: "Small alphabets", p: "If the items are only the letters a to z, you do not even need a map. A `vector<int> cnt(26)` will do, with `c - 'a'` as the index.\n\nIt is quick, and it takes the same 26 places for ten letters or ten million. So the extra memory is `O(1)`.\n\nBe sure the letters really are a to z. For `'D'`, `c - 'a'` is negative, and you write in front of the array." },
      { h: "Walking over the counts", p: "A map is a row of pairs, and `for (auto& [key, n] : cnt)` hands you each key with its number. Write `const auto&` if you only read.\n\nWith an `unordered_map` the order is anybody's guess, so never print it or compare it as if it were fixed. The sorted `map` costs `O(log n)` per step, and it walks from the smallest key to the largest.", code: `map<char, int> cnt;                // sorted by key
for (char c : string("goose")) cnt[c]++;
for (const auto& [c, n] : cnt)
    cout << c << n << " ";`, out: "e1 g1 o2 s1" },
      { h: "Counts as a budget", p: "Can you build the word \"goose\" out of a bag of letters? Count the bag. That is your budget. Then spend: for each letter you need, take one off its count. If a count is already 0, you cannot pay.\n\nYou can also compare totals. For each letter, `have / need` says how many times it would stretch, and the scarcest letter decides. Whole-number division does the rounding down for you." },
    ],
    questions: [
      { t: "out", d: 1, q: "What does this print?", code: `unordered_map<char, int> cnt;
for (char c : string("banana")) cnt[c]++;
cout << cnt['n'];`, o: ["2", "1", "3", "6"], why: "There are two n's. Each one adds 1 to the count under the key 'n'." },
      { t: "mcq", d: 1, q: "x is not a key of the map cnt. What does the expression cnt[x] do?", o: ["Adds x with the value 0", "Gives 0 and adds nothing", "Stops the program", "Gives a leftover value from memory"], why: "`[]` creates a missing key and starts it at 0. Handy for counting, a trap for asking." },
      { t: "num", d: 1, q: "How many keys does the frequency map of \"bananas\" have?", a: 4, why: "One key per different letter: b, a, n, s." },
      { t: "mcq", d: 1, q: "How long does it take on average to build the frequency map of n items with an unordered_map?", o: ["O(n)", "O(n²)", "O(log n)", "O(1)"], why: "One pass, and each item costs one O(1) update on average." },
      { t: "out", d: 2, q: "What does this print?", code: `unordered_map<int, int> cnt;
for (int x : {4, 4, 9}) cnt[x]++;
if (cnt[7] == 0) cout << "no 7, ";
cout << cnt.size();`, o: ["no 7, 3", "no 7, 2", "3", "2"], why: "The test `cnt[7] == 0` is true, but it also puts the key 7 into the map. `cnt.count(7)` would have left it at 2." },
      { t: "bug", d: 2, q: "Can `note` be built from the letters in `bag`, using each letter once? Which line is wrong?", code: `bool canBuild(const string& note, const string& bag) {
    unordered_map<char, int> cnt;
    for (char c : bag) cnt[c]++;
    for (char c : note) {
        if (cnt[c] == 0) return false;
        cnt[c] = 0;
    }
    return true;
}`, line: 6, fix: `        cnt[c]--;`, check: `assert(canBuild("aa", "aab"));
assert(!canBuild("aa", "ab"));
assert(canBuild("", "x"));`, why: "Using one letter spends one, not all of them. With `= 0` the second a is refused although it is there." },
      { t: "order", d: 2, q: "Rebuild the function that returns the most common item of a non-empty array.", lines: ["int mostCommon(const vector<int>& a) {", "    unordered_map<int, int> cnt; int best = a[0];", "    for (int x : a) {", "        cnt[x]++;", "        if (cnt[x] > cnt[best]) best = x;", "    }", "    return best;", "}"], check: `assert(mostCommon({1, 2, 2}) == 2);
assert(mostCommon({5}) == 5);
assert(mostCommon({3, 3, 4, 4, 4}) == 4);`, why: "Update the count first, then see whether x has overtaken the leader." },
      { t: "multi", d: 2, q: "You have only the counts of an array, not the array. Which questions can you still answer? Pick all.", o: ["Does any value repeat?", "Which value is most common?", "At which index is the last 7?", "Was the array sorted?"], n: 2, why: "Counting forgets where the items were. It only remembers how many there are of each." },
      { t: "mcq", d: 3, q: "You count the letters a to z in a text of n letters, using 26 counters. How much extra memory is that?", o: ["O(1)", "O(n)", "O(log n)", "O(n²)"], why: "26 is a constant. The counters do not get more when the text gets longer." },
      { t: "mcq", d: 3, q: "You have the counts of n items and want the values from most to least common in O(n). What helps?", o: ["One bucket per count, from 1 to n", "Sorting the values by their count", "A second map from value to index", "Checking every pair of counts"], why: "No count can be above n, so put each value in the bucket with its count as number and read the buckets backwards. Sorting costs O(n log n)." },
    ],
    code: { title: "Alphabet Soup", level: "Easy",
      prompt: "The soup is a string of floating `letters`. The duck wants to spell `word` as many times as it can. Every letter in the soup can be used only once.\n\nReturn how many complete copies of `word` it can spell. `word` has at least one letter and may use a letter more than once, so spelling `\"goose\"` needs two o's each time.\n\nAll letters are lowercase. The soup can hold 1,000,000 of them.",
      sig: "int spellCount(const string& word, const string& letters)",
      tests: [{ args: ["duck", "kcudduckx"], out: 2 }, { args: ["goose", "gooseooseg"], out: 2 }, { args: ["goose", "gose"], out: 0 }, { args: ["a", ""], out: 0 }, { args: ["aa", "aaaaa"], out: 2 }, { args: ["abc", "aabbbbcc"], out: 2 }, { args: ["quack", "quack"], out: 1 }, { args: ["z", "abc"], out: 0 }, { args: ["noon", "noonnoonoo"], out: 2 }],
      perf: { make: () => ["quack", "kcauq".repeat(200000)], out: 200000, note: "1,000,000 letters of soup. Count them once; do not fish them out one by one.",
        slow: `int spellCount(const string& word, const string& letters) {
    string soup = letters;
    int copies = 0;
    while (true) {
        for (char c : word) {
            int at = soup.find(c);     // -1: not there
            if (at == -1) return copies;
            soup.erase(at, 1);         // everyone slides
        }
        copies++;
    }
}` },
      hints: ["Count the letters in the soup, and count the letters in the word.", "If the word needs 2 o's and the soup has 7, the o's last for 3 copies.", "For each different letter of the word, work out have / need. The smallest of these numbers is the answer."],
      sol: `int spellCount(const string& word, const string& letters) {
    vector<int> have(26), need(26);
    for (char c : letters) have[c - 'a']++;
    for (char c : word) need[c - 'a']++;
    int copies = letters.size();        // never more
    for (int i = 0; i < 26; i++)        // scarcest decides
        if (need[i] > 0)
            copies = min(copies, have[i] / need[i]);
    return copies;
}`,
      cx: { t: "O(n)", s: "O(1) for a fixed alphabet" } },
    side: [{ t: "First Unique Character in a String", slug: "first-unique-character-in-a-string", d: "Easy" }, { t: "Ransom Note", slug: "ransom-note", d: "Easy" }, { t: "Unique Number of Occurrences", slug: "unique-number-of-occurrences", d: "Easy" }],
  },
  { n: 16,
    goal: "Answer \"have I seen this before?\" in a single step.",
    bug: { name: "Déjà Vu Dragonfly", blurb: "Compares each stone with all the others, because it cannot remember a single one." },
    lesson: [
      { h: "A map without values", p: "Sometimes you do not care how many, only **whether**. A **set** is a hash map that keeps the keys and forgets the values. In C++ it is `unordered_set`, and `set` is its sorted cousin.\n\n`insert`, `erase` and `count` are `O(1)` on average. Inserting something that is already there does nothing, so a set never holds doubles.\n\nUnlike `[]` on a map, `count` only looks. It adds nothing.", code: `unordered_set<int> seen;
seen.insert(4);
seen.insert(4);              // no effect
cout << seen.count(4) << " " << seen.count(9) << " ";
cout << seen.size();`, out: "1 0 1" },
      { h: "Have I seen you?", p: "Does an array contain a double? Comparing all pairs is `O(n²)`. Instead, walk once and carry a set of everything you have passed. Ask first, then insert. If you insert first, every item finds itself and the answer is always yes.\n\nThere is a shortcut that does both. `insert` reports back in a pair, and its `second` part is `true` only if the value was **new**: `if (!seen.insert(x).second) return true;`", code: `bool hasDouble(const vector<int>& a) {
    unordered_set<int> seen;
    for (int x : a) {
        if (seen.count(x)) return true;
        seen.insert(x);
    }
    return false;
}
if (hasDouble({3, 8, 3})) cout << "yes ";
if (!hasDouble({3, 8})) cout << "no";`, out: "yes no", key: "Ask first, then insert." },
      { h: "Vector or set?", p: "Is x in there? A vector can only answer by walking through its items, `O(n)`. A set computes the bucket, `O(1)` on average.\n\nTen thousand checks against a vector of ten thousand items is up to a hundred million steps. Pour the vector into a set once, and it is ten thousand. The two markers `begin()` and `end()` say what to pour.", code: `vector<int> a = {3, 1, 3, 3};
unordered_set<int> s(a.begin(), a.end());
cout << a.size() << " " << s.size();`, out: "4 2", key: "Many membership checks? Make it a set first." },
      { h: "Comparing two groups", p: "What do two groups have in common? Make a set of one and check the other against it. That is n + m steps instead of n times m.\n\nThe other doubles in `b` would be reported again, though. Erase each value from the set once you have reported it, and it can only match one time.", code: `vector<int> a = {1, 2, 3}, b = {3, 4, 2, 3};
unordered_set<int> left(a.begin(), a.end());
for (int x : b) {
    if (!left.count(x)) continue;
    cout << x << " ";      // in both
    left.erase(x);         // report it only once
}`, out: "3 2" },
      { h: "Start only at a start", p: "Here is a set doing something clever. In `{8, 3, 9, 1, 10, 2}`, what is the longest chain of numbers in a row? It is 1, 2, 3 or 8, 9, 10: length 3.\n\nPut everything in a set. A chain **starts** at x only if `x - 1` is not in the set. From each start, count upwards.\n\nEvery number is visited by one chain only, so this is `O(n)`, without sorting." },
    ],
    questions: [
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {3, 3, 1, 3, 2};
unordered_set<int> s(a.begin(), a.end());
cout << s.size();`, o: ["3", "5", "2", "1"], why: "The set keeps one of each: 1, 2 and 3." },
      { t: "mcq", d: 1, q: "You insert a value into a set that already contains it. What happens?", o: ["Nothing changes", "It is stored twice", "The program stops", "It is removed"], why: "A set only knows \"in\" or \"not in\". Inserting it again changes neither." },
      { t: "mcq", d: 1, q: "s is an unordered_set of n items. What does s.count(x) cost on average?", o: ["O(1)", "O(n)", "O(log n)", "O(n log n)"], why: "It hashes x and looks in one bucket. Counting in a vector would be O(n), and the sorted `set` takes O(log n)." },
      { t: "num", d: 1, q: "a = {1, 2, 3, 4} and b = {3, 4, 5}. How many items are in both sets?", a: 2, why: "Only 3 and 4 are in both." },
      { t: "out", d: 2, q: "What does this print?", code: `unordered_set<int> seen;
for (int x : {4, 9, 2, 9, 4}) {
    if (!seen.insert(x).second) {
        cout << x;
        break;
    }
}`, o: ["9", "4", "2", "94"], why: "`insert(x).second` is false when x was there already. Walking left to right, that first happens at the second 9. The second 4 comes later." },
      { t: "bug", d: 2, q: "Should return the first value that turns up a second time, or -1. Which line is wrong?", code: `int firstRepeat(const vector<int>& a) {
    unordered_set<int> seen;
    for (int x : a) {
        if (seen.count(x)) return x;
        seen = {x};
    }
    return -1;
}`, line: 5, fix: `        seen.insert(x);`, check: `assert(firstRepeat({1, 2, 1}) == 1);
assert(firstRepeat({5, 5}) == 5);
assert(firstRepeat({1, 2}) == -1);`, why: "`seen = {x}` throws the old contents away and starts again, so the set only remembers the item just before." },
      { t: "order", d: 2, q: "Rebuild the function that returns the first value of b that is not in a, or -1.", lines: ["int firstNew(const vector<int>& a, const vector<int>& b) {", "    unordered_set<int> known(a.begin(), a.end());", "    for (int x : b)", "        if (!known.count(x)) return x;", "    return -1;", "}"], check: `assert(firstNew({1, 2}, {2, 3, 1}) == 3);
assert(firstNew({1}, {1}) == -1);
assert(firstNew({}, {4, 5}) == 4);`, why: "Build the set once, before the loop. Then each check is O(1), and -1 is the answer only after all of b." },
      { t: "mcq", d: 2, q: "v is a vector of 10,000 values. You search it for 10,000 values that are not in it, one after the other. About how many comparisons?", o: ["100 million", "10,000", "20,000", "1 million"], why: "Every failed search reads the whole vector: 10,000 × 10,000. With a set it would be about 10,000 lookups." },
      { t: "mcq", d: 3, q: "You look for the longest chain of consecutive numbers with a set. When do you start counting up from x?", o: ["Only if x - 1 is not in the set", "Only if x + 1 is not in the set", "From every x, to be on the safe side", "Only if x is the smallest number"], why: "If x - 1 is there, x is in the middle of a chain that will be counted from its start. That is what keeps it O(n)." },
      { t: "mcq", d: 3, q: "Are there two equal values at most k places apart? You walk along with a set. What should it hold?", o: ["Only the last k values", "Every value seen so far", "The indexes of all repeats", "The k largest values"], why: "A repeat further back than k does not count, so erase the value that has fallen out of reach." },
    ],
    code: { title: "The Longest Convoy", level: "Medium",
      prompt: "Every duck wears a ring with a number. Ducks whose numbers follow each other, such as 7, 8, 9, form a **convoy**. It does not matter where in the row they are.\n\nGiven the vector `rings`, return the size of the longest convoy. Numbers lie between -1,000,000,000 and 1,000,000,000 and can appear more than once; doubles do not make a convoy longer. No rings at all gives 0.\n\nThere may be 200,000 rings. Aim for `O(n)`.",
      sig: "int longestConvoy(const vector<int>& rings)",
      tests: [{ args: [[8, 3, 9, 1, 10, 2, 11]], out: 4 }, { args: [[5, 5, 6]], out: 2 }, { args: [[]], out: 0 }, { args: [[42]], out: 1 }, { args: [[10, 20, 30]], out: 1 }, { args: [[-1, 1, 0, -2]], out: 4 }, { args: [[7, 7, 7]], out: 1 }, { args: [[4, 2, 1, 3, 6, 7, 8, 9, 10]], out: 5 }, { args: [[100, 1, 99, 2, 98]], out: 3 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push((i * 7919) % 200000); return [a]; }, out: 200000, note: "200,000 rings that form one giant convoy. Counting up from every single duck takes far too long.",
        slow: `int longestConvoy(const vector<int>& rings) {
    unordered_set<int> have(rings.begin(), rings.end());
    int best = 0;
    for (int x : have) {               // from every duck
        int end = x;
        while (have.count(end + 1)) end++;
        best = max(best, end - x + 1);
    }
    return best;
}` },
      hints: ["Is number x + 1 there? Many such questions at O(1) each: that calls for a set.", "Count upwards only from a duck that leads a convoy. How can you tell that nobody swims in front of x?", "Put all rings in a set. For each x in the set with x - 1 not in it: count up from x while the next number is in the set. Keep the longest."],
      sol: `int longestConvoy(const vector<int>& rings) {
    unordered_set<int> have(rings.begin(), rings.end());
    int best = 0;
    for (int x : have) {
        if (have.count(x - 1)) continue;   // not a leader
        int end = x;
        while (have.count(end + 1)) end++;
        best = max(best, end - x + 1);
    }
    return best;
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Contains Duplicate", slug: "contains-duplicate", d: "Easy" }, { t: "Intersection of Two Arrays", slug: "intersection-of-two-arrays", d: "Easy" }, { t: "Contains Duplicate II", slug: "contains-duplicate-ii", d: "Easy" }],
  },
  { n: 17,
    goal: "Turn \"find a pair\" into \"look up the one partner that fits\".",
    bug: { name: "Quadratic Gnat", blurb: "Harmless in tens, unbearable in thousands. Introduces every stone to every other stone." },
    lesson: [
      { h: "Every pair is too many", p: "You want two stones that together weigh exactly `target`. The honest plan tries each stone with each later one: about n² / 2 pairs.\n\nFor 100 stones that is 5,000 checks. For 100,000 stones it is five billion, and most of them were hopeless from the start. If you hold a 3 and need 20, there is no point in weighing it against a 5." },
      { h: "Exactly one partner fits", p: "Hold a stone of weight `x`. The only partner that works weighs `target - x`. This number is called the **complement**.\n\nSo you do not have to search for a pair. You ask one question per stone: \"have I already passed a `target - x`?\" That is a lookup, and an `unordered_map` answers it in `O(1)` on average.", key: "Fix one half, and the other half is known. Look it up." },
      { h: "One pass, one map", p: "Walk along once. For each stone, first look for its complement among the stones you have passed. If it is not there, note the stone down, with its index, and move on.\n\nThe pair is found when you reach its **second** stone, because by then the first is in the map.", code: `vector<int> findPair(const vector<int>& a, int target) {
    unordered_map<int, int> seen;   // value -> index
    int n = a.size();
    for (int i = 0; i < n; i++) {
        auto it = seen.find(target - a[i]);
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;
    }
    return {};
}
vector<int> r = findPair({8, 3, 12, 17}, 20);
cout << r[0] << " " << r[1];`, out: "0 2" },
      { h: "Look, then store", p: "Take a single stone of 6 and target 12. If you store it first and look afterwards, it finds itself and you announce a pair with only one stone in your hands. Look first, and the map holds only **earlier** stones. Two real sixes still work: the second one finds the first.\n\nAnd look with `find`, not with `seen[need]`. A missing key would give 0, which looks just like \"found at index 0\".\n\nTime is `O(n)`, and so is the memory.", key: "Look first, store second. Nobody is their own partner." },
      { h: "Counting pairs", p: "To count all pairs, store how **often** each value has passed. If you need a 4 and three of them have gone by, the stone in your hand makes three new pairs at once. Each pair is counted exactly once, when its second stone arrives.\n\nPairs grow fast. 100,000 equal stones make almost five billion of them, so count in a `long long`.", code: `vector<int> a = {4, 2, 4, 4, 0};
unordered_map<int, int> cnt;
long long pairs = 0;
for (int x : a) {
    auto it = cnt.find(4 - x);     // target is 4
    if (it != cnt.end()) pairs += it->second;
    cnt[x]++;
}
cout << pairs;`, out: "3" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "The target is 50 and you are holding 18. Which value do you look up?", o: ["32", "18", "68", "50"], why: "The complement is target - x: 50 - 18 = 32." },
      { t: "mcq", d: 1, q: "You want the indexes of the pair. What does the one-pass map store?", o: ["Each value, with its index", "Each index, with its value", "Each pair, with its sum", "Each value, with its complement"], why: "You look up by value, so the value is the key. The index is what you want to get back." },
      { t: "num", d: 1, q: "The one-pass solution has just finished the 6th item, all different, no pair yet. How many keys are in the map?", a: 6, why: "Every item is stored once it has been checked, so the map grows by one per step. That is the O(n) memory." },
      { t: "mcq", d: 1, q: "Why keep the passed values in an unordered_map and not in a vector?", o: ["Finding a value takes O(1) on average", "A vector cannot hold the same value twice", "The map keeps its values in sorted order", "A vector needs far more memory"], why: "The whole gain is the quick lookup. Searching a vector for the complement would bring back O(n²)." },
      { t: "out", d: 2, q: "What does this print?", code: `unordered_map<int, int> cnt;
int pairs = 0;
for (int x : {3, 3, 3, 5}) {
    if (cnt.count(6 - x)) pairs += cnt[6 - x];
    cnt[x]++;
}
cout << pairs;`, o: ["3", "1", "2", "6"], why: "The second 3 finds one partner, the third finds two. 5 needs a 1. In total 0 + 1 + 2 + 0 = 3." },
      { t: "bug", d: 2, q: "Should return the indexes of two values that add up to t. Which line is wrong?", code: `vector<int> pairOf(const vector<int>& a, int t) {
    unordered_map<int, int> seen;
    int n = a.size();
    for (int i = 0; i < n; i++) {
        auto it = seen.find(a[i] - t);
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;
    }
    return {};
}`, line: 5, fix: `        auto it = seen.find(t - a[i]);`, check: `assert((pairOf({4, 9, 2}, 11) == vector<int>{1, 2}));
assert((pairOf({4, 4}, 8) == vector<int>{0, 1}));
assert(pairOf({5}, 10).empty());`, why: "The value plus its partner must be t, so the partner is `t - a[i]`. Turned around, it looks for the negative of that." },
      { t: "order", d: 2, q: "Rebuild: do two items at different places differ by exactly k? (k is 0 or more.)", lines: ["bool hasGap(const vector<int>& a, int k) {", "    unordered_set<int> s;", "    for (int x : a) {", "        if (s.count(x - k) || s.count(x + k)) return true;", "        s.insert(x);", "    }", "    return false;", "}"], check: `assert(hasGap({1, 5, 3}, 2));
assert(hasGap({9, 4}, 5));
assert(!hasGap({1, 2, 4}, 5));
assert(!hasGap({1, 2}, 0));
assert(!hasGap({}, 1));`, why: "With a difference there are two possible partners, one below and one above. And look before you store: with k = 0 an item would find itself." },
      { t: "multi", d: 2, q: "Which arrays contain two items, at different places, that add up to 10? Pick all.", o: ["{5, 1, 5}", "{14, 3, -4}", "{10, 1, 2}", "{5, 4, 7}"], n: 2, why: "5 + 5 uses two places, and 14 + (-4) = 10. A single 5 cannot be used twice, and 10 would need a 0." },
      { t: "mcq", d: 3, q: "You fill the map with all values first, and only then look for t - x for each x. What must you check in addition?", o: ["The partner sits at a different index", "The partner is larger than x", "The target is not negative", "The map has an even number of keys"], why: "With everything stored up front, x = t / 2 finds itself. The one-pass version avoids that by looking before storing." },
      { t: "mcq", d: 3, q: "Four arrays of n numbers. Count the ways to pick one from each so that a + b + c + d = 0. What is fastest?", o: ["Count all a + b, then look up -(c + d)", "Count all a, then try every b, c and d", "Sort them, then try every a, b and c", "Try every a, b, c and d in turn"], why: "Two halves of n² sums each: O(n²). The trick works on any split where one half fixes what the other must be." },
    ],
    code: { title: "Raft Pairs", level: "Easy",
      prompt: "A raft carries exactly two ducks, and it floats best when their weights add up to exactly `limit`.\n\nGiven the vector `weights`, return **how many different pairs** of ducks would be perfect. A pair is two different places i < j in the row, so ducks of the same weight are still different ducks.\n\nExample: `{2, 2, 2}` with limit 4 has 3 pairs.\n\nWeights and `limit` lie between -1,000,000 and 1,000,000 (some ducks are balloons). There may be 200,000 ducks, and then the number of pairs may not fit in an `int`.",
      sig: "long long raftPairs(const vector<int>& weights, int limit)",
      tests: [{ args: [[1, 5, 3, 3], 6], out: 2 }, { args: [[2, 2, 2], 4], out: 3 }, { args: [[1, 2, 3], 10], out: 0 }, { args: [[], 0], out: 0 }, { args: [[5], 10], out: 0 }, { args: [[-4, 4, 0, 0], 0], out: 2 }, { args: [[1, 9, 1, 9], 10], out: 4 }, { args: [[7, 7, 7, 7, 7], 14], out: 10 }, { args: [[3, -1, 4, 2], 2], out: 1 }, { args: [[3, -1, 4, 2], 8], out: 0 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push((i * 31) % 4); return [a, 3]; }, out: 5000000000, note: "200,000 ducks. Weighing every pair would take twenty billion checks, and five billion pairs fit.",
        slow: `long long raftPairs(const vector<int>& weights, int limit) {
    int n = weights.size();
    long long pairs = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (weights[i] + weights[j] == limit) pairs++;
    return pairs;
}` },
      hints: ["For the duck in front of you, only one partner weight is right.", "Several ducks of that weight may have passed already. Each of them makes a new pair.", "Keep a map from weight to how many have passed. For each w: find limit - w and add its number to the answer, then add one to the entry of w."],
      sol: `long long raftPairs(const vector<int>& weights, int limit) {
    unordered_map<int, int> passed;   // weight -> how many
    long long pairs = 0;
    for (int w : weights) {
        auto it = passed.find(limit - w);
        if (it != passed.end()) pairs += it->second;
        passed[w]++;                  // store after looking
    }
    return pairs;
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Two Sum", slug: "two-sum", d: "Easy" }, { t: "Count Number of Pairs With Absolute Difference K", slug: "count-number-of-pairs-with-absolute-difference-k", d: "Easy" }, { t: "4Sum II", slug: "4sum-ii", d: "Medium" }],
  },
  { n: 18,
    goal: "Give every item a signature, so that equals land in the same group.",
    bug: { name: "Scramble Ant", blurb: "Shuffles the letters of \"listen\" and is sure you will never recognise \"silent\"." },
    lesson: [
      { h: "Same letters, new order", p: "Two words are **anagrams** if one is a reshuffle of the other: *listen* and *silent*. The order does not matter, only which letters there are and how many of each.\n\nThat is a counting question. Count up with one word, count down with the other. If every count ends at zero, they match.", code: `bool isAnagram(const string& s, const string& t) {
    vector<int> cnt(26);
    for (char c : s) cnt[c - 'a']++;
    for (char c : t) cnt[c - 'a']--;
    for (int n : cnt)
        if (n != 0) return false;
    return true;
}
if (isAnagram("listen", "silent")) cout << "yes ";
if (!isAnagram("duck", "duke")) cout << "no";`, out: "yes no" },
      { h: "Pick a signature", p: "Now sort a thousand words into anagram groups. Comparing every word with every other is slow.\n\nInstead, compute one **signature** for each word: something that is the same for all anagrams and different for everybody else. Sorted letters do the job. *tea*, *eat* and *ate* all become `aet`.\n\n`sort(from, to)` puts a range in order, smallest first, and a string is a range of letters. It sorts **in place**, so sort a copy if you still need the word.", code: `string word = "tea";
string key = word;               // a copy to sort
sort(key.begin(), key.end());
cout << word << " " << key;`, out: "tea aet", key: "Same group, same key. Different group, different key." },
      { h: "Group with a map of vectors", p: "The map goes from signature to a vector of words. Here `[]` shines: for a new key, `groups[key]` creates an empty vector, and `push_back` drops the first word into it.\n\nTo sort letters by comparing costs `O(k log k)` for a word of k letters. For n words that is `O(n · k log k)` in all.", code: `vector<string> words = {"pots", "ring", "stop", "grin"};
unordered_map<string, vector<string>> groups;
for (const string& w : words) {
    string key = w;
    sort(key.begin(), key.end());
    groups[key].push_back(w);
}
for (const string& w : groups["opst"]) cout << w << " ";
cout << groups.size();`, out: "pots stop 2" },
      { h: "Good keys and bad keys", p: "A key can fail in two ways. It can **mix strangers**: the sum of the letter codes is the same for *ad* and *bc*. Or it can **split a family**: the word itself puts *tea* and *eat* apart.\n\nWatch out when you glue numbers together. The counts 1, 11 and 11, 1 both give `\"111\"`. Put a comma between them.", key: "Test a key both ways: does it mix strangers, does it split families?" },
      { h: "A vector as the key", p: "The 26 letter counts make a fine signature too, and counting is quicker than sorting for long words. But `unordered_map` cannot hash a `vector`.\n\nThe sorted `map` can take it. It needs no hash, only a way to say which key is smaller, and vectors compare item by item, like words. So `map` wants `<`, and `unordered_map` wants a hash and `==`. The price is `O(log n)` comparisons per step.", code: `map<vector<int>, int> groups;
for (string w : {"tea", "eat", "tee"}) {
    vector<int> key(26);
    for (char c : w) key[c - 'a']++;
    groups[key]++;
}
cout << groups.size();`, out: "2" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which word is an anagram of \"below\"?", o: ["elbow", "bellow", "bowels", "blown"], why: "elbow uses b, e, l, o, w once each. The others have an extra or a different letter." },
      { t: "num", d: 1, q: "Into how many anagram groups do these fall: tea, tan, eat, nat, ate?", a: 2, why: "tea, eat, ate share the letters a, e, t. tan and nat share a, n, t." },
      { t: "out", d: 1, q: "What does this print?", code: `string s = "duck";
sort(s.begin(), s.end());
cout << s;`, o: ["cdku", "kcud", "cduk", "duck"], why: "Alphabetical order: c, d, k, u. Every anagram of duck gets this same signature. And s itself has changed, `sort` works in place." },
      { t: "mcq", d: 1, q: "What is the quickest proof that two words are not anagrams?", o: ["Their sizes differ", "Their first letters differ", "Their last letters differ", "One of them has a double letter"], why: "Anagrams use exactly the same letters, so the sizes must be equal. The order of letters proves nothing." },
      { t: "out", d: 2, q: "What does this print?", code: `unordered_map<string, vector<string>> groups;
for (string w : {"no", "on", "in", "ni", "on"}) {
    string key = w;
    sort(key.begin(), key.end());
    groups[key].push_back(w);
}
cout << groups["no"].size();`, o: ["3", "2", "1", "5"], why: "no, on and the second on all have the signature \"no\". A vector keeps both copies of \"on\"." },
      { t: "bug", d: 2, q: "Should be true only if s and t have the same letters. Which line is wrong?", code: `bool sameLetters(const string& s, const string& t) {
    vector<int> cnt(26);
    for (char c : s) cnt[c - 'a']++;
    for (char c : t) cnt[c - 'a']--;
    int off = 0;
    for (int n : cnt) off += n;
    return off == 0;
}`, line: 6, fix: `    for (int n : cnt) off += abs(n);`, check: `assert(!sameLetters("ab", "cd"));
assert(sameLetters("tea", "eat"));
assert(!sameLetters("aab", "abb"));`, why: "+1 for one letter and -1 for another cancel out in the sum. `abs` drops the minus sign, so nothing can hide: every single count has to be zero." },
      { t: "order", d: 2, q: "Rebuild the function that counts the anagram groups.", lines: ["int groupsOf(const vector<string>& words) {", "    unordered_set<string> keys;", "    for (string w : words) {", "        sort(w.begin(), w.end());", "        keys.insert(w);", "    }", "    return keys.size();", "}"], check: `assert(groupsOf({"ab", "c", "ba"}) == 2);
assert(groupsOf({"on", "no"}) == 1);
assert(groupsOf({}) == 0);`, why: "Make the signature, then store it. `string w` without an `&` is a copy, so sorting it leaves the caller's words alone." },
      { t: "mcq", d: 2, q: "Somebody uses the sum of the letter codes as the signature. What goes wrong?", o: ["\"ad\" and \"bc\" land in one group", "\"ab\" and \"ba\" land in two groups", "Words of one letter get no group", "Capital letters stop the program"], why: "97 + 100 = 98 + 99. The key is the same for true anagrams, but also for some strangers." },
      { t: "mcq", d: 3, q: "You group n words of k letters each, with sorted letters as the key. What does it cost?", o: ["O(n · k log k)", "O(n log n · k)", "O(n² · k)", "O(n + k)"], why: "Each word is sorted on its own, k log k, and there are n words. The words are never compared with all the others." },
      { t: "mcq", d: 3, q: "You group words that match after shifting all letters equally, such as abc, bcd and xyz. Which key works?", o: ["The gaps between neighbouring letters", "The letters in alphabetical order", "The first letter and the size", "The number of different letters"], why: "A shift moves all letters by the same amount, so the gaps (taken around the alphabet, mod 26) stay as they are." },
    ],
    code: { title: "Same Tune", level: "Medium",
      prompt: "Ducks sing in lowercase letters. Two songs have the **same tune** if you can turn one into the other by moving every letter the same number of steps along the alphabet, with `z` followed by `a`.\n\nSo `\"ace\"`, `\"bdf\"` and `\"yac\"` are the same tune, but `\"acd\"` is not.\n\nGroup the vector `songs` by tune and return the groups. The order of the groups does not matter, nor does the order within a group. If a song appears twice, it is in its group twice. Every song has at least one letter. There may be 100,000 songs.",
      sig: "vector<vector<string>> groupTunes(const vector<string>& songs)", cmp: "sets",
      tests: [{ args: [["ace", "bdf", "acd", "yac"]], out: [["ace", "bdf", "yac"], ["acd"]] }, { args: [["q", "e", "t"]], out: [["q", "e", "t"]] }, { args: [["by", "da", "yb"]], out: [["by", "da"], ["yb"]] }, { args: [[]], out: [] }, { args: [["duck"]], out: [["duck"]] }, { args: [["aa", "bb", "aa"]], out: [["aa", "bb", "aa"]] }, { args: [["a", "aa", "aaa"]], out: [["a"], ["aa"], ["aaa"]] }, { args: [["abab", "cdcd", "aabb", "zaza"]], out: [["abab", "cdcd", "zaza"], ["aabb"]] }, { args: [["acf", "bdg", "xzc", "fca"]], out: [["acf", "bdg", "xzc"], ["fca"]] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 100000; i++) { let x = (i * 7919) % 456976, s = "a"; for (let j = 0; j < 4; j++) { s += String.fromCharCode(97 + (x % 26)); x = Math.floor(x / 26); } a.push(s); } return [a]; }, hash: "1p6pasniegv", note: "100,000 songs, all with a tune of their own. Comparing each song with every group is too slow.",
        slow: `bool same(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    int n = s.size(), step = (t[0] - s[0] + 26) % 26;
    for (int i = 0; i < n; i++)
        if ((t[i] - s[i] + 26) % 26 != step) return false;
    return true;
}

vector<vector<string>> groupTunes(const vector<string>& songs) {
    vector<vector<string>> groups;
    for (const string& s : songs) {
        bool found = false;
        for (auto& g : groups)
            if (same(g[0], s)) {
                g.push_back(s);
                found = true;
                break;
            }
        if (!found) groups.push_back({s});
    }
    return groups;
}` },
      hints: ["You need a key that stays the same when all letters shift together.", "Move every song so that it starts with 'a'. All songs with the same tune become the same word.", "In a copy of the song, replace each letter c by 'a' + (c - first + 26) % 26, where first is the song's first letter. The + 26 keeps the remainder from going negative. Use the copy as the key of a map to vectors."],
      sol: `vector<vector<string>> groupTunes(
    const vector<string>& songs) {
    unordered_map<string, vector<string>> groups;
    for (const string& song : songs) {
        string key = song;          // shifted to start at a
        for (char& c : key)
            c = 'a' + (c - song[0] + 26) % 26;
        groups[key].push_back(song);
    }
    vector<vector<string>> out;
    for (const auto& [key, group] : groups)
        out.push_back(group);
    return out;
}`,
      cx: { t: "O(total letters)", s: "O(total letters)" } },
    side: [{ t: "Valid Anagram", slug: "valid-anagram", d: "Easy" }, { t: "Group Anagrams", slug: "group-anagrams", d: "Medium" }, { t: "Isomorphic Strings", slug: "isomorphic-strings", d: "Easy" }],
  },
  { n: 19,
    goal: "Find a word in a text without re-reading what has already matched.",
    bug: { name: "Amnesia Aphid", blurb: "Matches nine letters, fails on the tenth, and starts over as if it had learned nothing." },
    lesson: [
      { h: "The sliding stamp", p: "Find the pattern `p` (m letters) in the text (n letters). The simple way: put `p` at each start and compare. The last start that fits is `n - m`, so there are `n - m + 1` starts. Mostly this is quick, but search for `aaaab` in `aaaaaaaa...` and every start compares almost the whole pattern: `O(n · m)`.\n\nKeep both sizes in an `int`. With `text.size() - p.size()`, a pattern longer than the text wraps around to a huge number.", code: `int firstAt(const string& text, const string& p) {
    int n = text.size(), m = p.size();
    for (int i = 0; i + m <= n; i++)
        if (text.substr(i, m) == p) return i;
    return -1;
}
cout << firstAt("pondweed", "weed") << " ";
cout << firstAt("pond", "pondweed");`, out: "4 -1" },
      { h: "The library's way", p: "`text.find(p)` does the same job and returns the index of the first match. `text.find(p, from)` starts looking at `from`.\n\nIf there is no match you get `string::npos`, an enormous unsigned number, **not** -1. Never test `find(p) >= 0`: that is always true. Compare with `string::npos`.\n\nFor everyday text this is the right tool. But on nasty input it can still take `O(n · m)`.", code: `string text = "banana";
cout << text.find("an") << " " << text.find("an", 2);
if (text.find("x") == string::npos) cout << " none";`, out: "1 3 none", key: "find says \"nowhere\" with string::npos, not with -1." },
      { h: "What a mismatch tells you", p: "You search for `ababc`. Four letters matched, then the fifth did not. So you **know** the last four letters of the text: `abab`.\n\nIt ends in `ab`, and the pattern starts with `ab`. So slide the pattern until those two line up and carry on from its third letter. You need not read those letters again.\n\nThis idea is the **KMP** algorithm, named after Knuth, Morris and Pratt.", key: "What has matched is known text. Reuse it." },
      { h: "The fallback table", p: "For each prefix of the pattern, store the length of its longest **proper prefix that is also a suffix**. Proper means: not the whole thing.\n\nFor `ababc` the table is `{0, 0, 1, 2, 0}`. The 2 stands for `abab`, which starts and ends with `ab`. In the code, `k` is the length of the match we are trying to extend. If the next letter does not fit, fall back to the next shorter candidate. Building it takes `O(m)`.", code: `vector<int> table(const string& p) {
    int m = p.size(), k = 0;
    vector<int> t(m);
    for (int i = 1; i < m; i++) {
        while (k > 0 && p[i] != p[k]) k = t[k - 1];
        if (p[i] == p[k]) k++;
        t[i] = k;
    }
    return t;
}
for (int x : table("ababc")) cout << x << " ";`, out: "0 0 1 2 0" },
      { h: "Searching with the table", p: "Read the text once, left to right. `k` says how many letters of the pattern match right now. On a mismatch, `k` falls back through the table; the place in the text **never moves back**. Here `t` is the table from the last card.\n\nEach step adds at most 1 to `k`, and every fallback takes at least 1 away. So all the fallbacks together are at most n: `O(n + m)`.", code: `string text = "abababc", p = "ababc";
vector<int> t = {0, 0, 1, 2, 0};   // the table of p
int n = text.size(), m = p.size(), k = 0;
for (int i = 0; i < n; i++) {
    while (k > 0 && text[i] != p[k]) k = t[k - 1];
    if (text[i] == p[k]) k++;
    if (k == m) {
        cout << i - m + 1;         // where it starts
        break;
    }
}`, out: "2", key: "The text pointer only ever moves forward." },
      { h: "Another way: rolling hash", p: "Hash the pattern to a number. Then hash each window of m letters in the text. The next window's hash follows from the last in `O(1)`: take out the letter that leaves, put in the one that enters.\n\nIf the numbers differ, the words differ. If they are **equal**, compare the letters to be sure, because two different words can share a hash. This is the Rabin-Karp algorithm.\n\nTaking a letter out is a subtraction, so mind the minus trap from level 13." },
    ],
    questions: [
      { t: "num", d: 1, q: "The text has 10 letters and the pattern has 4. At how many places could the pattern start?", a: 7, why: "Starts 0 to 6, so n - m + 1 = 7. Any later and the pattern sticks out over the end." },
      { t: "mcq", d: 1, q: "What is the worst case of the simple search, with a text of n letters and a pattern of m letters?", o: ["O(n · m)", "O(n + m)", "O(n)", "O(m²)"], why: "About n starts, and each may compare up to m letters before it fails." },
      { t: "mcq", d: 1, q: "Which is both a proper prefix and a suffix of \"quackqua\"?", o: ["qua", "quack", "kqua", "ack"], why: "The word starts with qua and ends with qua. quack is only at the start, kqua only at the end." },
      { t: "mcq", d: 1, q: "`text.find(p)` finds no match. What does it return?", o: ["string::npos, a huge number", "A negative number", "0, the start of the text", "The size of the text"], why: "`npos` is the largest value of an unsigned type. That is why a test such as `find(p) >= 0` is always true." },
      { t: "out", d: 2, q: "What does this print?", code: `string text = "bananas", p = "ana";
int n = text.size(), m = p.size();
for (int i = 0; i + m <= n; i++)
    if (text.substr(i, m) == p) cout << i << " ";`, o: ["1 3", "1", "2 4", "1 3 5"], why: "ana starts at 1 and again at 3. The two matches share a letter, and that is allowed." },
      { t: "mcq", d: 2, q: "What is the fallback table of \"abab\"?", o: ["{0, 0, 1, 2}", "{0, 1, 2, 3}", "{0, 0, 0, 2}", "{1, 1, 2, 2}"], why: "a: 0. ab: 0. aba starts and ends with a: 1. abab starts and ends with ab: 2." },
      { t: "bug", d: 2, q: "Should return the first place where p occurs in text. It misses \"nd\" in \"pond\". Which line is wrong?", code: `int firstAt(const string& text, const string& p) {
    int n = text.size(), m = p.size();
    for (int i = 0; i < n - m; i++)
        if (text.substr(i, m) == p) return i;
    return -1;
}`, line: 3, fix: `    for (int i = 0; i <= n - m; i++)`, check: `assert(firstAt("pond", "nd") == 2);
assert(firstAt("pond", "pond") == 0);
assert(firstAt("pond", "x") == -1);`, why: "The last start that fits is n - m itself, so it must be included. Off-By-One sends its regards." },
      { t: "order", d: 2, q: "Rebuild: does p occur in t exactly at index i?", lines: ["bool matchesAt(const string& t, const string& p, int i) {", "    int n = t.size(), m = p.size();", "    if (i + m > n) return false;", "    for (int j = 0; j < m; j++)", "        if (t[i + j] != p[j]) return false;", "    return true;", "}"], check: `assert(matchesAt("duck", "uck", 1));
assert(!matchesAt("duck", "ks", 3));
assert(!matchesAt("duck", "dub", 0));`, why: "First make sure the pattern fits, or `t[i + j]` runs off the end. Only a complete match may return true." },
      { t: "num", d: 3, q: "What is the last number in the fallback table of \"aabaaa\"?", a: 2, why: "The word starts with aa and ends with aa. Three letters do not work: aab against aaa." },
      { t: "mcq", d: 3, q: "With a rolling hash, a window has the same hash as the pattern. What do you do next?", o: ["Compare the letters to be sure", "Report a match straight away", "Hash the whole text once more", "Skip ahead by the pattern's size"], why: "Equal words always have equal hashes, but equal hashes can be a collision. Only the letters prove it." },
    ],
    code: { title: "Find the Duck Call", level: "Medium",
      prompt: "You have a long recording of the river, the string `river`, and a duck call, the string `call`.\n\nReturn a vector of **all** indexes where `call` starts in `river`, smallest first. Matches may overlap: `\"ana\"` is in `\"banana\"` at 1 and at 3. If there is none, return `{}`.\n\n`call` has at least one letter. `river` may be empty, and it can have 1,000,000 letters while `call` has 500,000. So do not start from scratch after every mismatch.",
      sig: "vector<int> findCalls(const string& river, const string& call)",
      tests: [{ args: ["banana", "ana"], out: [1, 3] }, { args: ["quackquack", "quack"], out: [0, 5] }, { args: ["duck", "goose"], out: [] }, { args: ["", "a"], out: [] }, { args: ["aaaa", "aa"], out: [0, 1, 2] }, { args: ["pond", "pond"], out: [0] }, { args: ["abababcabab", "abab"], out: [0, 2, 7] }, { args: ["aabaabaaab", "aabaaa"], out: [3] }, { args: ["xyz", "z"], out: [2] }],
      perf: { make: () => ["a".repeat(1000000), "a".repeat(499999) + "b"], out: [], note: "1,000,000 letters that nearly match, everywhere. Starting over at every index means 250 billion comparisons.",
        slow: `vector<int> findCalls(const string& river, const string& call) {
    int n = river.size(), m = call.size();
    vector<int> hits;
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && river[i + j] == call[j]) j++;
        if (j == m) hits.push_back(i);
    }
    return hits;
}` },
      hints: ["Build the fallback table for `call` first. It tells you how much of a match survives a mismatch.", "Read the river once and keep k, the number of letters of the call that match right now.", "When k reaches the size of the call, note i - k + 1. Then set k = table[k - 1] and go on, so that overlapping calls are found too."],
      sol: `vector<int> findCalls(const string& river,
                      const string& call) {
    int n = river.size(), m = call.size();
    vector<int> t(m), hits;          // t: fallback table
    for (int i = 1, k = 0; i < m; i++) {
        while (k > 0 && call[i] != call[k]) k = t[k - 1];
        if (call[i] == call[k]) k++;
        t[i] = k;
    }
    for (int i = 0, k = 0; i < n; i++) {
        while (k > 0 && river[i] != call[k]) k = t[k - 1];
        if (river[i] == call[k]) k++;
        if (k == m) {
            hits.push_back(i - m + 1);
            k = t[k - 1];            // keep what overlaps
        }
    }
    return hits;
}`,
      cx: { t: "O(n + m)", s: "O(m)" } },
    side: [{ t: "Find the Index of the First Occurrence in a String", slug: "find-the-index-of-the-first-occurrence-in-a-string", d: "Easy" }, { t: "Repeated Substring Pattern", slug: "repeated-substring-pattern", d: "Easy" }, { t: "Rotate String", slug: "rotate-string", d: "Easy" }],
  },
  { n: 20,
    goal: "Two heads, one bucket: mix strings, sets, counts and signatures.",
    bug: { name: "The Collider", blurb: "Two heads that insist they are the same key. Compare them properly before you believe it." },
    lesson: [
      { h: "Which map for which question?", p: "- \"Have I seen it?\": an **`unordered_set`**.\n- \"How many of each?\": a **map to counts**, or 26 counters for letters.\n- \"Where was it?\": a **map to indexes**.\n- \"Is there a partner that fits?\": look up the **complement**.\n- \"Which ones belong together?\": a **map from signature to vector**.\n- \"Where does this word occur?\": `find`, or **KMP** if the text is nasty.\n- \"In sorted order, please\": `map` or `set`, at `O(log n)` a step.", key: "First decide what the key is. Then decide what it points to." },
      { h: "Choosing the key", p: "The key is the whole design. Ask: *when should two things count as the same?* Then build a key that is equal in exactly those cases.\n\nAnagrams: sorted letters. Shifted songs: every song moved to start at a. Rearrangeable into a palindrome: only **which letters appear an odd number of times** matters, since pairs cancel out. `string flags(26, '0')` makes 26 zeros, one flag per letter.", code: `string oddFlags(const string& word) {
    string flags(26, '0');
    for (char c : word) {
        char& f = flags[c - 'a'];
        if (f == '0') f = '1';   // odd so far
        else f = '0';            // a pair, cancels out
    }
    return flags;
}
if (oddFlags("abcab") == oddFlags("cdd"))
    cout << "same key";`, out: "same key" },
      { h: "Hidden costs", p: "- `s = s + c` and `s.substr(1)` copy the string. In a loop that is `O(n²)`. `s += c` is cheap.\n- Searching a vector is a loop. `count` on an `unordered_set` is not.\n- A missing `&` on a string or a map copies all of it.\n- Hashing a key of k letters costs `O(k)`, so long keys are not free.\n- Hash maps are `O(1)` **on average**. In the worst case everything collides and it is `O(n)`.", key: "Every short line has a price. Know it before you loop it." },
      { h: "Four stings from this region", p: "- `m[key]` adds a missing key. To ask, use `find` or `count`.\n- `s.substr(a, b)`: b is a length, not an end.\n- `x % size` is negative for a negative x.\n- `text.find(p)` says `string::npos` for \"nowhere\". It is never below 0.\n\nAnd the order of an `unordered_map` is nobody's promise. If the result must be sorted, sort it or use `map`." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "For which job is a set not enough, so that you need a map?", o: ["Counting how often each word appears", "Checking if a name was seen before", "Removing doubles from an array", "Checking if two arrays share an item"], why: "A set only knows whether something is there. A count has to be stored next to each key." },
      { t: "out", d: 1, q: "What does this print?", code: `string s = "collider";
cout << s.substr(2, 4);`, o: ["llid", "ll", "lli", "olli"], why: "Four letters starting at index 2: l, l, i, d. The second number is a length. As an end index it would have given \"ll\"." },
      { t: "num", d: 1, q: "A key hashes to 100 and there are 9 buckets. Which bucket is it?", a: 1, why: "9 × 11 = 99, so the remainder is 1." },
      { t: "mcq", d: 1, q: "In a chained hash map all n keys collide. How long does one lookup take in the worst case?", o: ["O(n)", "O(1)", "O(log n)", "O(n²)"], why: "Everything sits in one chain, so finding a key is a plain search from front to back." },
      { t: "mcq", d: 1, q: "You sort words into anagram groups. What do you use as the key?", o: ["The word's letters, sorted", "The word itself", "The word's size", "The word's first letter"], why: "Anagrams have equal sorted letters and nothing else does. Size and first letter would mix strangers." },
      { t: "bug", d: 2, q: "Should count the letters a and b share, each as often as both have it. Which line is wrong?", code: `int shared(const string& a, const string& b) {
    unordered_map<char, int> cnt;
    for (char c : a) cnt[c]++;
    int hits = 0;
    for (char c : b)
        if (cnt.count(c)) { hits++; cnt[c]--; }
    return hits;
}`, line: 6, fix: `        if (cnt[c] > 0) { hits++; cnt[c]--; }`, check: `assert(shared("ab", "aa") == 1);
assert(shared("aa", "aaa") == 2);
assert(shared("a", "b") == 0);`, why: "A key stays in the map when its number drops to 0. Ask whether there is any left, not whether the key exists." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<vector<int>> buckets(3);
for (int x : {4, 9, 7, 3}) buckets[x % 3].push_back(x);
for (const auto& b : buckets) {
    for (int x : b) cout << x << " ";
    cout << "/ ";
}`, o: ["9 3 / 4 7 / /", "3 9 / 4 7 / /", "/ 4 7 / 9 3 /", "9 / 4 / /"], why: "9 and 3 leave 0, 4 and 7 leave 1. Each chain keeps the order of arrival, and bucket 2 stays empty." },
      { t: "order", d: 2, q: "Rebuild the function that counts pairs of equal items.", lines: ["int equalPairs(const vector<int>& a) {", "    unordered_map<int, int> cnt; int pairs = 0;", "    for (int x : a) {", "        pairs += cnt[x];", "        cnt[x]++;", "    }", "    return pairs;", "}"], check: `assert(equalPairs({1, 1, 1}) == 3);
assert(equalPairs({1, 2}) == 0);
assert(equalPairs({4, 5, 4, 5}) == 2);`, why: "Each item pairs up with all equal items before it. Count itself first and it would pair with itself." },
      { t: "mcq", d: 2, q: "You use the 26 letter counts of a word as its signature. Which string is a safe key?", o: ["The counts joined with commas", "The counts joined with nothing between", "The counts added together", "The largest count and its letter"], why: "Without a separator, 1 then 11 looks the same as 11 then 1. A sum or a maximum throws most of it away." },
      { t: "num", d: 2, q: "Slots 0 to 7, a key goes to key % 8, linear probing. You insert 15, 7 and 23 into an empty table. In which slot is 23?", a: 1, why: "All three want slot 7. 15 takes it, 7 wraps around to slot 0, and 23 tries 7 and 0 before it finds slot 1." },
      { t: "multi", d: 2, q: "Which of these take O(n) time on average for n numbers? Pick all.", o: ["Building an unordered_set of them", "Counting them with an unordered_map", "The one-pass pair search", "Comparing every pair", "Sorting them by comparing"], n: 3, why: "One O(1) step per number for the first three. All pairs is O(n²), and sorting by comparisons needs about n log n." },
      { t: "bug", d: 3, q: "Is t a rotation of s, as \"ckdu\" is of \"duck\"? This says yes far too often. Which line is wrong?", code: `bool isRotation(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    string twice = s + t;
    return twice.find(t) != string::npos;
}`, line: 3, fix: `    string twice = s + s;`, check: `assert(isRotation("duck", "ckdu"));
assert(!isRotation("duck", "dcuk"));
assert(!isRotation("ab", "abc"));`, why: "s written twice contains every rotation of s. s + t always contains t, whatever it is." },
      { t: "mcq", d: 3, q: "What is the KMP fallback table of \"aaab\"?", o: ["{0, 1, 2, 0}", "{0, 1, 2, 3}", "{0, 0, 0, 0}", "{1, 2, 3, 0}"], why: "aa starts and ends with a: 1. aaa with aa: 2. aaab ends in b, and no proper prefix does: 0." },
      { t: "out", d: 3, q: "What does this print?", code: `unordered_map<int, string> m;
for (string w : {"ab", "ba", "abc", "b"})
    m[w.size()] = w;
if (m[4].empty()) cout << m.size() << " " << m[2];`, o: ["4 ba", "3 ba", "4 ab", "3 ab"], why: "The keys are the sizes 2, 3 and 1, and the second word of size 2 replaces the first. Then `m[4]` adds a fourth key, just by asking." },
      { t: "mcq", d: 3, q: "You count pairs i < j with a[i] - a[j] = k. You stand at a[j] = x, with a map of earlier values. What do you look up?", o: ["x + k", "x - k", "k - x", "k"], why: "a[i] = k + a[j] = x + k. Because i must come first, only one of the two directions counts." },
      { t: "mcq", d: 3, q: "`unordered_map<pair<int, int>, int> cells;` does not compile. What is missing?", o: ["A hash function for the pair", "A way to compare two pairs with ==", "A start value for the counts", "A fixed number of buckets"], why: "Pairs can be compared, but the library has no ready-made hash for them. Write one, use a single number such as r * cols + c, or take a `map`." },
    ],
    code: { title: "Two-Headed Words", level: "Medium",
      prompt: "The Collider likes to glue words together. A pair of words **fits** if you can rearrange all the letters of both words together into a palindrome.\n\nExample: `\"abc\"` and `\"cab\"` fit (`abccba`). So do `\"ab\"` and `\"abb\"` (`abbba`). `\"ab\"` and `\"cd\"` do not.\n\nGiven the vector `words` (lowercase letters, up to 50,000 words), return how many pairs i < j fit.\n\nLetters can be rearranged into a palindrome exactly when **at most one** of them appears an odd number of times.",
      sig: "int fittingPairs(const vector<string>& words)",
      tests: [{ args: [["abc", "cab", "ab", "abb"]], out: 4 }, { args: [["ab", "cd"]], out: 0 }, { args: [["a", "a", "a"]], out: 3 }, { args: [[]], out: 0 }, { args: [["duck"]], out: 0 }, { args: [["a", "b", "ab"]], out: 2 }, { args: [["aa", "bb", "ccc"]], out: 3 }, { args: [["noon", "level", "x"]], out: 2 }, { args: [["abcd", "abce", "dcba", "ab"]], out: 1 }, { args: [["zz", "z", "zzz", "y"]], out: 4 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 50000; i++) { let x = (i * 7919) % 1000003, s = ""; for (let j = 0; j < 5; j++) { s += String.fromCharCode(97 + (x % 12)); x = Math.floor(x / 12); } a.push(s); } return [a]; }, out: 2622939, note: "50,000 words. That is more than a billion pairs, so give every word a signature and count.",
        slow: `int fittingPairs(const vector<string>& words) {
    int n = words.size(), pairs = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int cnt[26] = {}, odd = 0;
            for (char c : words[i]) cnt[c - 'a']++;
            for (char c : words[j]) cnt[c - 'a']++;
            for (int k : cnt) odd += k % 2;
            if (odd <= 1) pairs++;
        }
    return pairs;
}` },
      hints: ["Letters that come in pairs cancel out. All that matters about a word is which letters it has an odd number of times. That is its signature.", "Two words fit if their signatures are equal, or if they differ in exactly one letter. So each word has 1 + 26 possible partner signatures.", "Keep a map from signature (26 flags, '0' or '1') to how many words had it. For each word: add the number for its own signature, then flip each of the 26 flags in turn, add the number for that, and flip it back. Then count the word itself."],
      sol: `void flip(char& flag) {
    if (flag == '0') flag = '1';
    else flag = '0';
}

int fittingPairs(const vector<string>& words) {
    unordered_map<string, int> cnt;   // flags -> words
    int pairs = 0;
    for (const string& w : words) {
        string odd(26, '0');          // one flag per letter
        for (char c : w) flip(odd[c - 'a']);
        auto it = cnt.find(odd);      // everything cancels
        if (it != cnt.end()) pairs += it->second;
        for (char& flag : odd) {      // or one is left over
            flip(flag);
            it = cnt.find(odd);
            if (it != cnt.end()) pairs += it->second;
            flip(flag);
        }
        cnt[odd]++;
    }
    return pairs;
}`,
      cx: { t: "O(total letters + 26n)", s: "O(n)" } },
    side: [{ t: "Longest Palindrome", slug: "longest-palindrome", d: "Easy" }, { t: "Word Pattern", slug: "word-pattern", d: "Easy" }, { t: "Palindrome Pairs", slug: "palindrome-pairs", d: "Hard" }],
  },
]);
