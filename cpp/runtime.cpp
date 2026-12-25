//\
(window.Q = window.Q || {}).runtimeCpp = String.raw`
// Quack the Code: linked once with libc++ and libc into the runtime that every compiled program shares in the browser.
// It hands out memory in a way that makes memory bugs visible, and turns every abort into a sentence for the player.
// (For the first two lines and the last two, see quack.hpp.)
#define QUACK_RUNTIME
#include "/quack.hpp"
#include <cstdarg>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <new>

extern "C" __attribute__((import_module("quack"), import_name("fail"), noreturn)) void quack_fail(const char* kind, const char* text);

namespace std {
inline namespace __1 {
[[noreturn]] void __libcpp_verbose_abort(const char* format, ...) noexcept {
    char text[400]; va_list a; va_start(a, format); vsnprintf(text, sizeof text, format, a); va_end(a);
    quack_fail("lib", text);
}
} // namespace __1
} // namespace std

// Every block carries a small header, so a wrong delete can be told from a right one. New memory is filled with 0xCD and
// freed memory with 0xDD, and freed blocks rest for a while before they are used again: reading one gives a value nobody expects.
namespace {
struct Head { uint32_t size, mark; uint32_t pad[2]; };
constexpr uint32_t LIVE = 0x1A1B1C1D, ARRAY = 0x2A2B2C2D, DEAD = 0x3A3B3C3D;
constexpr size_t REST = 8192, REST_BYTES = 4 << 20;
Head* resting[REST]; size_t at, held;

void* take(size_t n, uint32_t mark) {
    if (n > 0x70000000) quack_fail("memory", "");
    Head* h = (Head*)malloc(n + sizeof(Head));
    if (!h) quack_fail("memory", "");
    h->size = (uint32_t)n; h->mark = mark; memset(h + 1, 0xCD, n); return h + 1;
}
void give(void* p, uint32_t mark) {
    if (!p) return;
    if ((uintptr_t)p == 0xCDCDCDCDu) quack_fail("delete", "unset");
    if ((uintptr_t)p % 16 || (uintptr_t)p + 16 > __builtin_wasm_memory_size(0) * 65536) quack_fail("delete", (uintptr_t)p == 0xDDDDDDDDu ? "twice" : "foreign");
    Head* h = (Head*)p - 1;
    if (h->mark == DEAD) quack_fail("delete", "twice");
    if (h->mark != LIVE && h->mark != ARRAY) quack_fail("delete", "foreign");
    if (h->mark != mark) quack_fail("delete", mark == ARRAY ? "single" : "array");
    h->mark = DEAD; memset(p, 0xDD, h->size);
    if (h->size > REST_BYTES / 4) { h->mark = 0; free(h); return; }
    held += h->size; Head*& slot = resting[at]; at = (at + 1) % REST;
    if (slot) { held -= slot->size; slot->mark = 0; free(slot); } slot = h;
    for (size_t i = at; held > REST_BYTES; i = (i + 1) % REST) if (resting[i] && resting[i] != h) { held -= resting[i]->size; resting[i]->mark = 0; free(resting[i]); resting[i] = nullptr; }
}
void* takeAligned(size_t n, size_t a) { void* p = aligned_alloc(a, (n + a - 1) / a * a); if (!p) quack_fail("memory", ""); return p; }
} // namespace

void* operator new(size_t n) { return take(n, LIVE); }
void* operator new[](size_t n) { return take(n, ARRAY); }
void* operator new(size_t n, const std::nothrow_t&) noexcept { return take(n, LIVE); }
void* operator new[](size_t n, const std::nothrow_t&) noexcept { return take(n, ARRAY); }
void* operator new(size_t n, std::align_val_t a) { return takeAligned(n, (size_t)a); }
void* operator new[](size_t n, std::align_val_t a) { return takeAligned(n, (size_t)a); }
void operator delete(void* p) noexcept { give(p, LIVE); }
void operator delete[](void* p) noexcept { give(p, ARRAY); }
void operator delete(void* p, size_t) noexcept { give(p, LIVE); }
void operator delete[](void* p, size_t) noexcept { give(p, ARRAY); }
void operator delete(void* p, std::align_val_t) noexcept { free(p); }
void operator delete[](void* p, std::align_val_t) noexcept { free(p); }
void operator delete(void* p, size_t, std::align_val_t) noexcept { free(p); }
void operator delete[](void* p, size_t, std::align_val_t) noexcept { free(p); }

extern "C" __attribute__((export_name("quack_flush"))) void quack_flush() { std::cout.flush(); std::cerr.flush(); fflush(stdout); fflush(stderr); }
//\
`;
