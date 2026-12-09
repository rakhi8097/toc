# VTU Theory of Computation Mini-Project: DFA Simulator for Language 1(e)

## Problem Statement

Design and implement a Deterministic Finite Automaton (DFA) simulator in **pure C** (without using `LEX`, `FLEX`, or any automatic scanner generator) for the language:

$$L = \{ w \mid N_a(w) \bmod 5 \neq 0,\; w \in (a + b)^* \}$$

That is, the set of all strings over the alphabet $\{a, b\}$ in which the number of `'a'`s is **not** a multiple of 5.

---

## Project Structure

```text
toc project/
├── include/
│   └── dfa.h           # State enum, constants, and function prototypes
├── src/
│   ├── dfa.c           # Core manual DFA transition table and simulation logic
│   └── main.c          # Menu interface and interactive multi-string loop
├── tests/
│   └── test_cases.c    # Automated 17-case test suite (valid & invalid inputs)
├── dfa_simulator.exe   # Compiled Windows executable
└── README.md           # Formal DFA specification, build guide, and test summary
```

---

## Formal DFA Definition

$$M = (Q, \Sigma, \delta, q_0, F)$$

- **States ($Q$):** $\{q_0, q_1, q_2, q_3, q_4\}$  
  State $q_i$ corresponds to $N_a(w) \bmod 5 = i$.
- **Alphabet ($\Sigma$):** $\{a, b\}$
- **Initial State ($q_0$):** $q_0$ ($0 \bmod 5 = 0$)
- **Final / Accepting States ($F$):** $\{q_1, q_2, q_3, q_4\}$ (every state except $q_0$)
- **Transition Function ($\delta$):**
  - $\delta(q_i, a) = q_{(i + 1) \bmod 5}$
  - $\delta(q_i, b) = q_i$

### Transition Table

| Current State | Input `'a'` | Input `'b'` |
| :--- | :---: | :---: |
| $\rightarrow q_0$ | $q_1$ | $q_0$ |
| $*q_1$ | $q_2$ | $q_1$ |
| $*q_2$ | $q_3$ | $q_2$ |
| $*q_3$ | $q_4$ | $q_3$ |
| $*q_4$ | $q_0$ | $q_4$ |

> `->` indicates the initial state, `*` indicates accepting (final) states.

---

## Compilation & Execution

### Using GCC (Linux / MinGW / Code::Blocks)
```bash
gcc -Wall -Wextra -std=c99 -Iinclude src/main.c src/dfa.c tests/test_cases.c -o dfa_simulator
./dfa_simulator
```

### Using MSVC (`cl.exe` on Windows Developer Command Prompt)
```cmd
cl /W4 /Iinclude src\main.c src\dfa.c tests\test_cases.c /Fe:dfa_simulator.exe
dfa_simulator.exe
```

---

## Features & Test Coverage

1. **Interactive Multi-String Testing (Option 1):** Enter as many strings as needed (including empty string `""` by pressing Enter), view character-by-character state transitions, final state, and `ACCEPTED`/`REJECTED` result.
2. **Built-In Test Suite (Option 2):** Automatically verifies 17 test cases covering:
   - Empty string `""` (Rejected at `q0`)
   - Strings with only `'b'`s (`"b"`, `"bbbb"`) (Rejected at `q0`)
   - 1 to 4 `'a'`s (`"a"`, `"aa"`, `"aaa"`, `"aaaa"`) (Accepted at `q1`–`q4`)
   - Multiples of 5 `'a'`s (`"aaaaa"`, `"bababababa"`, `"aabbaaabb"`, `"aaaaaaaaaa"`) (Rejected at `q0`)
   - Mixed valid strings (`"ababa"`, `"aaaaaa"`) (Accepted)
   - Invalid symbols (`"abc"`, `"123"`, `"a b"`, `"Ab"`) (Rejected at `INVALID`)
3. **DFA Specification Viewer (Option 3):** Prints the formal 5-tuple and transition table.

