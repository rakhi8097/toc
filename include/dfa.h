/*
 * dfa.h
 * Header file for the VTU Theory of Computation Mini-Project:
 * DFA Simulator for Language 1(e)
 * L = { w | Na(w) mod 5 != 0, where w in (a + b)* }
 */

#ifndef DFA_H
#define DFA_H

#define NUM_STATES 5
#define NUM_SYMBOLS 2
#define MAX_INPUT_LEN 256

/* Enumeration representing the 5 DFA states plus an invalid/error state */
typedef enum {
    Q0 = 0,
    Q1 = 1,
    Q2 = 2,
    Q3 = 3,
    Q4 = 4,
    STATE_INVALID = -1
} State;

/* DFA core functions (implemented in src/dfa.c) */
int get_symbol_index(char ch);
State get_next_state(State current_state, char symbol);
const char *get_state_name(State s);
int is_accepting_state(State s);
void display_dfa_definition(void);
int simulate_dfa(const char *input);

/* Built-in test suite function (implemented in tests/test_cases.c) */
void run_test_cases(void);

#endif /* DFA_H */

