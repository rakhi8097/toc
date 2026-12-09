# DFA Simulator for Language 1(e) — GCC Build & Execution Guide

**Language:**
$$L = \{ w \mid N_a(w) \bmod 5 \neq 0,\; w \in (a + b)^* \}$$

This project is a pure C Deterministic Finite Automaton (DFA) simulator implemented manually using a five-state transition table—without `LEX`, `FLEX`, regular expressions, or external DFA libraries.

---

## Project Structure

Navigate to the project root folder (`C:\Users\Rakhi\Desktop\toc project`):

```text
toc project/
├── include/
│   └── dfa.h                # State enum, constants, and function declarations
├── src/
│   ├── dfa.c                # Five-state transition table and simulation logic
│   └── main.c               # Menu interface and multi-string input loop
├── tests/
│   └── test_cases.c         # 17 predefined verification test cases
├── dfa_simulator.exe        # Compiled executable (Windows)
└── submission_materials/    # Report, GCC README, and viva preparation notes
```

---

## Prerequisites

Make sure **GCC** is installed and available on your `PATH`. Check by running:

```powershell
gcc --version
```

Expected output (verified on Windows with WinLibs MinGW-w64):

```text
gcc.exe (MinGW-W64 x86_64-ucrt-posix-seh, built by Brecht Sanders, r3) 16.2.0
```

If GCC is not installed on Windows, install WinLibs via `winget` and open a new PowerShell terminal:

```powershell
winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT
```

On Ubuntu/Debian Linux:

```bash
sudo apt update && sudo apt install build-essential
```

---

## Compilation Using GCC

Open a terminal in the project root directory (`C:\Users\Rakhi\Desktop\toc project`) and run:

### Windows (PowerShell / Command Prompt)
```powershell
gcc -Wall -Wextra -std=c99 -Iinclude src/main.c src/dfa.c tests/test_cases.c -o dfa_simulator.exe
```

### Linux / macOS
```bash
gcc -Wall -Wextra -std=c99 -Iinclude src/main.c src/dfa.c tests/test_cases.c -o dfa_simulator
```

**Flag explanations:**
- `-Wall -Wextra`: Enables all common compiler warnings so issues are caught early.
- `-std=c99`: Compiles using the portable ISO C99 standard.
- `-Iinclude`: Tells GCC to look inside the `include/` directory for `"dfa.h"`.
- `-o dfa_simulator.exe`: Names the output executable file.

---

## Running the Program

### Windows
```powershell
.\dfa_simulator.exe
```

### Linux / macOS
```bash
./dfa_simulator
```

---

## Menu Options

When the program starts, it prints the formal DFA definition and transition table, then shows:

```text
Main Menu:
  1. Test multiple strings interactively
  2. Run built-in test cases
  3. Display DFA definition and transition table
  4. Exit
Enter your choice (1-4):
```

- **Option `1` (Interactive Mode):** Enter as many strings over `{a, b}` as you like. Press `Enter` alone to test the empty string $\varepsilon$ (`""`). Type `exit` to return to the main menu.
- **Option `2` (Built-In Test Suite):** Automatically runs all 17 test cases (empty string, `'b'`-only strings, `1`–`10` `'a'`s, mixed strings, and invalid characters) and prints `17 / 17 tests passed.`
- **Option `3` (Display DFA Definition):** Prints the 5-tuple ($Q, \Sigma, \delta, q_0, F$) and transition table.
- **Option `4` (Exit):** Exits cleanly.

---

## Quick Verification Example

```text
Input String        : "aab"
Transition Sequence : q0 --(a)--> q1 --(a)--> q2 --(b)--> q2
Final State         : q2
Result              : ACCEPTED (q2 is in F = {q1, q2, q3, q4})
```

```text
Input String        : "aaaaa"
Transition Sequence : q0 --(a)--> q1 --(a)--> q2 --(a)--> q3 --(a)--> q4 --(a)--> q0
Final State         : q0
Result              : REJECTED (q0 is not an accepting state)
```

```text
Input String        : "abx"
Transition Sequence : q0 --(a)--> q1 --(b)--> q1 --(x)--> INVALID
Final State         : INVALID
Result              : REJECTED (Invalid character 'x' at index 2; allowed alphabet: {a, b})
```

