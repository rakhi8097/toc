/*
 * src/dfa.c
 * Core manual DFA implementation for Language 1(e):
 * L = { w | Na(w) mod 5 != 0, where w in (a + b)* }
 *
 * Implemented using pure C (explicit transition table, loops, and conditions)
 * without LEX, FLEX, regex, or external libraries.
 */

#include <stdio.h>
#include <string.h>
#include "dfa.h"

/*
 * Explicit DFA Transition Table: transition_table[current_state][symbol_index]
 *   Column 0 -> input symbol 'a'
 *   Column 1 -> input symbol 'b'
 */
static const State transition_table[NUM_STATES][NUM_SYMBOLS] = {
    /* q0: on 'a' -> q1, on 'b' -> q0 */
    { Q1, Q0 },
    /* q1: on 'a' -> q2, on 'b' -> q1 */
    { Q2, Q1 },
    /* q2: on 'a' -> q3, on 'b' -> q2 */
    { Q3, Q2 },
    /* q3: on 'a' -> q4, on 'b' -> q3 */
    { Q4, Q3 },
    /* q4: on 'a' -> q0, on 'b' -> q4 */
    { Q0, Q4 }
};

/* Printable names corresponding to states Q0..Q4 */
static const char *state_names[NUM_STATES] = {
    "q0", "q1", "q2", "q3", "q4"
};

/*
 * Maps an input character to its column index in transition_table.
 * Returns 0 for 'a', 1 for 'b', and -1 for any invalid character.
 */
int get_symbol_index(char ch) {
    if (ch == 'a') {
        return 0;
    } else if (ch == 'b') {
        return 1;
    }
    return -1;
}

/*
 * Computes delta(current_state, symbol) using the DFA transition table.
 * Returns STATE_INVALID if the current state is invalid or symbol is not in {a, b}.
 */
State get_next_state(State current_state, char symbol) {
    int sym_index;

    if (current_state < Q0 || current_state >= NUM_STATES) {
        return STATE_INVALID;
    }

    sym_index = get_symbol_index(symbol);
    if (sym_index == -1) {
        return STATE_INVALID;
    }

    return transition_table[current_state][sym_index];
}

/*
 * Returns the readable string name of a State value.
 */
const char *get_state_name(State s) {
    if (s >= Q0 && s < NUM_STATES) {
        return state_names[s];
    }
    return "INVALID";
}

/*
 * Checks whether state s is an accepting (final) state.
 * Final states are F = {q1, q2, q3, q4}; q0 and STATE_INVALID are non-accepting.
 */
int is_accepting_state(State s) {
    if (s == Q1 || s == Q2 || s == Q3 || s == Q4) {
        return 1;
    }
    return 0;
}

/*
 * Prints the formal 5-tuple DFA definition and transition table.
 */
void display_dfa_definition(void) {
    int i;

    printf("\n============================================================\n");
    printf("   DFA DESIGN FOR LANGUAGE 1(e)\n");
    printf("   L = { w | Na(w) mod 5 != 0, where w in (a + b)* }\n");
    printf("============================================================\n");
    printf("  States (Q)         : { q0, q1, q2, q3, q4 }\n");
    printf("  Alphabet (Sigma)   : { a, b }\n");
    printf("  Initial State      : q0\n");
    printf("  Final States (F)   : { q1, q2, q3, q4 }\n");
    printf("  Non-Final State    : { q0 }\n");
    printf("\n  Transition Table (delta):\n");
    printf("  +---------+-----+-----+\n");
    printf("  |  State  |  a  |  b  |\n");
    printf("  +---------+-----+-----+\n");
    for (i = 0; i < NUM_STATES; i++) {
        const char *label = is_accepting_state((State)i)
                            ? (i == Q1 ? "*q1" : (i == Q2 ? "*q2" : (i == Q3 ? "*q3" : "*q4")))
                            : " q0";
        printf("  | %s%-4s  | %s  | %s  |\n",
               (i == Q0) ? "->" : "  ",
               label,
               get_state_name(transition_table[i][0]),
               get_state_name(transition_table[i][1]));
    }
    printf("  +---------+-----+-----+\n");
    printf("  (Legend: -> = Initial State, * = Accepting/Final State)\n");
    printf("============================================================\n");
}

/*
 * Runs the DFA character by character on the given input string.
 * Displays the transition sequence, final state, and ACCEPTED/REJECTED verdict.
 * Returns 1 if ACCEPTED, 0 if REJECTED.
 */
int simulate_dfa(const char *input) {
    State current_state = Q0;
    State next_state;
    int i;
    int invalid_found = 0;
    char invalid_char = '\0';
    int invalid_pos = -1;

    if (strlen(input) == 0) {
        printf("Input String        : \"\" (empty string / epsilon)\n");
    } else {
        printf("Input String        : \"%s\"\n", input);
    }

    printf("Transition Sequence : %s", get_state_name(current_state));

    for (i = 0; input[i] != '\0'; i++) {
        char ch = input[i];
        next_state = get_next_state(current_state, ch);

        if (next_state == STATE_INVALID) {
            invalid_found = 1;
            invalid_char = ch;
            invalid_pos = i;
            printf(" --(%c)--> INVALID", ch);
            current_state = STATE_INVALID;
            break;
        }

        printf(" --(%c)--> %s", ch, get_state_name(next_state));
        current_state = next_state;
    }
    printf("\n");

    if (invalid_found) {
        printf("Final State         : INVALID\n");
        printf("Result              : REJECTED (Invalid character '%c' at index %d; allowed alphabet: {a, b})\n",
               invalid_char, invalid_pos);
        return 0;
    }

    printf("Final State         : %s\n", get_state_name(current_state));

    if (is_accepting_state(current_state)) {
        printf("Result              : ACCEPTED (%s is in F = {q1, q2, q3, q4})\n",
               get_state_name(current_state));
        return 1;
    } else {
        printf("Result              : REJECTED (%s is not an accepting state)\n",
               get_state_name(current_state));
        return 0;
    }
}

