//\
(window.Q = window.Q || {}).hpp = String.raw`
// Quack the Code: what every snippet and every solution is compiled with.
// The same file is used by tools/validate.mjs (native g++) and by the game (Clang in the browser).
// The odd line above and the one at the end are for a page opened straight from disk: it can only read this file as a
// script. For JavaScript the C++ is one long string; for C++ those two lines are comments. So: no backticks in here.
#pragma once
#include <algorithm>
#include <array>
#include <bit>
#include <bitset>
#include <cassert>
#include <chrono>
#include <climits>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <functional>
#include <iomanip>
#include <iostream>
#include <iterator>
#include <limits>
#include <list>
#include <map>
#include <memory>
#include <numeric>
#include <optional>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <string>
#include <string_view>
#include <tuple>
#include <type_traits>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};
struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {}
};

namespace quack {
// In the browser everything marked OUT is compiled once, into the runtime (cpp/runtime.cpp), so the player's program stays small.
#ifdef __wasm__
#define QUACK_OUT
__attribute__((import_module("quack"), import_name("emit"))) void host_emit(const char* p, size_t n);
__attribute__((import_module("quack"), import_name("tick"))) void host_tick(); // the player's time starts now
#else
#define QUACK_OUT inline
#endif
void emit(const std::string& s);

// ---- a small JSON value: enough for test arguments ----
struct J {
    char t = 'n'; // n null, b bool, i integer, d double, s string, a array
    long long i = 0; double d = 0; std::string s; std::vector<J> a;
    J(); J(const J&); J(J&&) noexcept; ~J();
    const J& at(size_t k) const; size_t size() const;
};
struct Reader { const char *p, *e; void ws(); J get(); };

// ---- JSON to C++ and back ----
template <class T> struct Conv;
template <class T> T from(const J& j) { return Conv<T>::in(j); }
template <class T> void put(std::string& o, const T& v) { Conv<T>::out(o, v); }
void putInt(std::string& o, long long v); void putReal(std::string& o, double v); void putText(std::string& o, const char* s);
template <class T> requires(std::is_integral_v<T>) struct Conv<T> { static T in(const J& j) { return (T)j.i; } static void out(std::string& o, T v) { putInt(o, (long long)v); } };
template <class T> requires(std::is_floating_point_v<T>) struct Conv<T> { static T in(const J& j) { return (T)j.d; } static void out(std::string& o, T v) { putReal(o, (double)v); } };
template <> struct Conv<bool> { static bool in(const J& j) { return j.i != 0; } static void out(std::string& o, bool v) { putText(o, v ? "true" : "false"); } };
template <> struct Conv<std::string> { static std::string in(const J& j); static void out(std::string& o, const std::string& v); };
template <> struct Conv<char> { static char in(const J& j); static void out(std::string& o, char v); };
template <> struct Conv<ListNode*> { static ListNode* in(const J& j); static void out(std::string& o, ListNode* v); };
template <> struct Conv<TreeNode*> { static TreeNode* in(const J& j); static void out(std::string& o, TreeNode* r); };
template <class T> struct Conv<std::vector<T>> {
    __attribute__((noinline)) static std::vector<T> in(const J& j) { std::vector<T> r; r.reserve(j.size()); for (size_t k = 0; k < j.size(); k++) r.push_back(from<T>(j.at(k))); return r; }
    __attribute__((noinline)) static void out(std::string& o, const std::vector<T>& v) { putText(o, "["); bool f = true; for (const T& x : v) { if (!f) putText(o, ","); f = false; put<T>(o, x); } putText(o, "]"); }
};
template <class A, class B> struct Conv<std::pair<A, B>> {
    static std::pair<A, B> in(const J& j) { return {from<A>(j.at(0)), from<B>(j.at(1))}; }
    static void out(std::string& o, const std::pair<A, B>& v) { putText(o, "["); put<A>(o, v.first); putText(o, ","); put<B>(o, v.second); putText(o, "]"); }
};
template <class T> struct Conv<std::optional<T>> { static std::optional<T> in(const J& j) { if (j.t == 'n') return std::nullopt; return from<T>(j); } static void out(std::string& o, const std::optional<T>& v) { if (v) put<T>(o, *v); else putText(o, "null"); } };
#ifdef __wasm__
#ifdef QUACK_RUNTIME
#define QUACK_ONCE template
#else
#define QUACK_ONCE extern template
#endif
QUACK_ONCE struct Conv<std::vector<int>>; QUACK_ONCE struct Conv<std::vector<long long>>; QUACK_ONCE struct Conv<std::vector<char>>; QUACK_ONCE struct Conv<std::vector<double>>; QUACK_ONCE struct Conv<std::vector<bool>>;
QUACK_ONCE struct Conv<std::vector<std::string>>; QUACK_ONCE struct Conv<std::vector<std::vector<int>>>; QUACK_ONCE struct Conv<std::vector<std::vector<char>>>; QUACK_ONCE struct Conv<std::vector<std::vector<std::string>>>; QUACK_ONCE struct Conv<std::vector<std::pair<int, int>>>;
#endif

// ---- calling the player's code: the types come from the signature in the level ----
double& spent();
struct Clock { Clock(); ~Clock(); };
// f runs on the arguments in j (A is the type of each one). What it returns is written down as an R.
template <class R, class... A, class F> std::string call(const J& j, int inplace, F&& f) {
    size_t k = 0; std::tuple<A...> a{from<A>(j.at(k++))...}; std::string o;
    if constexpr (std::is_void_v<R>) { { Clock c; std::apply(f, a); } putText(o, "null"); }
    else { std::optional<R> r; { Clock c; r.emplace(std::apply(f, a)); } put<R>(o, *r); }
    if (inplace >= 0) { o.clear(); int i = 0; std::apply([&](auto&... x) { (void)((i++ == inplace ? (put<std::decay_t<decltype(x)>>(o, x), true) : false) || ...); }, a); }
    return o;
}
// the arguments of a constructor stay alive: a class may keep a reference to them
template <class C, class... A> std::unique_ptr<C> make(const J& j) { size_t k = 0; auto* a = new std::tuple<A...>{from<A>(j.at(k++))...}; return std::apply([](auto&... x) { return std::make_unique<C>(x...); }, *a); }

// stdin holds [test, test, ...]; a test is [args] for a function, [[ops],[args]] for a class
int serve(std::string (*one)(const J&));

#if !defined(__wasm__) || defined(QUACK_RUNTIME)
#ifdef __wasm__
void emit(const std::string& s) { host_emit(s.data(), s.size()); }
#else
inline void emit(const std::string& s) { FILE* f = fopen(getenv("QUACK_OUT"), "a"); fwrite(s.data(), 1, s.size(), f); fputc('\n', f); fclose(f); }
#endif
QUACK_OUT J::J() = default; QUACK_OUT J::J(const J&) = default; QUACK_OUT J::J(J&&) noexcept = default; QUACK_OUT J::~J() = default;
QUACK_OUT const J& J::at(size_t k) const { return a.at(k); }
QUACK_OUT size_t J::size() const { return a.size(); }
QUACK_OUT void Reader::ws() { while (p < e && (*p == ' ' || *p == '\n' || *p == '\t' || *p == '\r')) p++; }
QUACK_OUT J Reader::get() {
    ws(); J v; if (p >= e) return v; char c = *p;
    if (c == '[') { v.t = 'a'; p++; ws(); if (*p == ']') { p++; return v; } while (true) { v.a.push_back(get()); ws(); if (*p++ == ']') break; } return v; }
    if (c == '"') { v.t = 's'; p++; while (*p != '"') { if (*p == '\\') { p++; char x = *p++; if (x == 'n') v.s += '\n'; else if (x == 't') v.s += '\t'; else if (x == 'r') v.s += '\r'; else if (x == 'u') { v.s += char(strtol(std::string(p, p + 4).c_str(), nullptr, 16)); p += 4; } else v.s += x; } else v.s += *p++; } p++; return v; }
    if (c == 't') { p += 4; v.t = 'b'; v.i = 1; return v; }
    if (c == 'f') { p += 5; v.t = 'b'; return v; }
    if (c == 'n') { p += 4; return v; }
    const char* q = p; bool neg = *q == '-', real = false; if (neg) q++;
    unsigned long long n = 0; while (q < e && *q >= '0' && *q <= '9') n = n * 10 + (*q++ - '0');
    if (q < e && (*q == '.' || *q == 'e' || *q == 'E')) real = true;
    if (real) { char* end; v.t = 'd'; v.d = strtod(p, &end); v.i = (long long)v.d; p = end; } else { v.t = 'i'; v.i = neg ? (long long)(0 - n) : (long long)n; v.d = (double)v.i; p = q; }
    return v;
}
QUACK_OUT void putInt(std::string& o, long long v) { o += std::to_string(v); }
QUACK_OUT void putReal(std::string& o, double v) { char b[40]; if (std::isfinite(v)) snprintf(b, sizeof b, "%.12g", v); else snprintf(b, sizeof b, "\"%s\"", v != v ? "nan" : v > 0 ? "inf" : "-inf"); o += b; }
QUACK_OUT void putText(std::string& o, const char* s) { o += s; }
QUACK_OUT std::string Conv<std::string>::in(const J& j) { return j.s; }
QUACK_OUT void Conv<std::string>::out(std::string& o, const std::string& v) { o += '"'; for (unsigned char c : v) { if (c == '"' || c == '\\') { o += '\\'; o += char(c); } else if (c < 32) { char b[8]; snprintf(b, sizeof b, "\\u%04x", c); o += b; } else o += char(c); } o += '"'; }
QUACK_OUT char Conv<char>::in(const J& j) { return j.t == 's' ? (j.s.empty() ? '\0' : j.s[0]) : char(j.i); }
QUACK_OUT void Conv<char>::out(std::string& o, char v) { Conv<std::string>::out(o, std::string(1, v)); }
QUACK_OUT ListNode* Conv<ListNode*>::in(const J& j) { ListNode h, *t = &h; for (auto& x : j.a) t = t->next = new ListNode((int)x.i); return h.next; }
QUACK_OUT void Conv<ListNode*>::out(std::string& o, ListNode* v) { o += '['; int n = 0; for (; v; v = v->next) { if (n) o += ','; if (++n > 2000000) { o += "\"the list never ends\""; break; } o += std::to_string(v->val); } o += ']'; }
QUACK_OUT TreeNode* Conv<TreeNode*>::in(const J& j) {
    if (j.a.empty() || j.a[0].t == 'n') return nullptr;
    auto* r = new TreeNode((int)j.a[0].i); std::queue<TreeNode*> q; q.push(r); size_t k = 1;
    while (!q.empty() && k < j.a.size()) { auto* t = q.front(); q.pop(); for (TreeNode** c : {&t->left, &t->right}) if (k < j.a.size()) { if (j.a[k].t != 'n') q.push(*c = new TreeNode((int)j.a[k].i)); k++; } }
    return r;
}
QUACK_OUT void Conv<TreeNode*>::out(std::string& o, TreeNode* r) {
    std::vector<TreeNode*> v; if (r) v.push_back(r);
    for (size_t i = 0; i < v.size() && v.size() < 4000000; i++) if (v[i]) { auto* t = v[i]; v.push_back(t->left); v.push_back(t->right); }
    while (!v.empty() && !v.back()) v.pop_back();
    o += '['; for (size_t i = 0; i < v.size(); i++) { if (i) o += ','; o += v[i] ? std::to_string(v[i]->val) : "null"; } o += ']';
}
QUACK_OUT double& spent() { static double ms = 0; return ms; }
QUACK_OUT std::chrono::steady_clock::time_point& started() { static std::chrono::steady_clock::time_point t; return t; }
QUACK_OUT Clock::Clock() {
#ifdef __wasm__
    host_tick();
#endif
    started() = std::chrono::steady_clock::now();
}
QUACK_OUT Clock::~Clock() { spent() += std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - started()).count(); }
QUACK_OUT int serve(std::string (*one)(const J&)) {
    std::string in; char b[1 << 16]; size_t n; while ((n = fread(b, 1, sizeof b, stdin)) > 0) in.append(b, n);
    Reader r{in.data(), in.data() + in.size()}; J all = r.get();
    for (auto& t : all.a) { spent() = 0; std::string o = one(t); std::cout.flush(); fflush(stdout); emit("{\"out\":" + o + ",\"ms\":" + std::to_string(spent()) + "}"); }
    return 0;
}
#endif
} // namespace quack
//\
`;
