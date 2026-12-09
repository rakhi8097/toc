/*
 * tests/test_cases.c
 * Predefined test suite for verifying the DFA Simulator for Language 1(e):
 * L = { w | Na(w) mod 5 != 0, where w in (a + b)* }
 */

#include <stdio.h>
#include "dfa.h"

typedef struct {
    const char *input;
    int expected_accept; /* 1 = ACCEPTED, 0 = REJECTED */
    const char *description;
} TestCase;

/*
 * Executes all predefined test cases and prints a PASS/FAIL summary.
 */
void run_test_cases(void) {
    TestCase tests[] = {
        { "",           0, "Empty string (Na = 0, 0 mod 5 == 0)" },
        { "b",          0, "Single 'b' (Na = 0, 0 mod 5 == 0)" },
        { "bbbb",       0, "Only 'b's (Na = 0, 0 mod 5 == 0)" },
        { "a",          1, "1 'a' -> ends in q1" },
        { "aa",         1, "2 'a's -> ends in q2" },
        { "aaa",        1, "3 'a's -> ends in q3" },
        { "aaaa",       1, "4 'a's -> ends in q4" },
        { "aaaaa",      0, "5 'a's -> wraps around to q0" },
        { "ababa",      1, "3 'a's and 2 'b's -> ends in q3" },
        { "bababababa", 0, "5 'a's and 5 'b's -> ends in q0" },
        { "aabbaaabb",  0, "5 'a's mixed with 'b's -> ends in q0" },
        { "aaaaaa",     1, "6 'a's -> ends in q1" },
        { "aaaaaaaaaa", 0, "10 'a's -> ends in q0" },
        { "abc",        0, "Invalid symbol 'c'" },
        { "123",        0, "Invalid digits" },
        { "a b",        0, "Invalid whitespace character" },
        { "Ab",         0, "Invalid uppercase 'A'" }
    };

    int total = (int)(sizeof(tests) / sizeof(tests[0]));
    int passed = 0;
    int i;

    printf("\n==================== BUILT-IN TEST SUITE ====================\n");
    for (i = 0; i < total; i++) {
        int actual;
        printf("\nTest %d: %s\n", i + 1, tests[i].description);
        printf("------------------------------------------------------------\n");
        actual = simulate_dfa(tests[i].input);
        if (actual == tests[i].expected_accept) {
            printf("Status              : [PASS]\n");
            passed++;
        } else {
            printf("Status              : [FAIL] (Expected %s)\n",
                   tests[i].expected_accept ? "ACCEPTED" : "REJECTED");
        }
        printf("------------------------------------------------------------\n");
    }

    printf("\nTest Summary: %d / %d tests passed.\n", passed, total);
    printf("=============================================================\n");
}

