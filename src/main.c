/*
 * src/main.c
 * Entry point and user interface for the DFA Simulator (Language 1e).
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "dfa.h"

/*
 * Safely reads a line from stdin into buffer and removes trailing '\r' / '\n'.
 * Flushes any extra characters if the input line exceeds size - 1 characters.
 * Returns 1 on success, 0 on EOF.
 */
static int read_line(char *buffer, int size) {
    int len;
    int ch;

    if (fgets(buffer, size, stdin) == NULL) {
        return 0;
    }

    len = (int)strlen(buffer);
    if (len > 0 && buffer[len - 1] == '\n') {
        buffer[len - 1] = '\0';
        len--;
    } else {
        while ((ch = getchar()) != '\n' && ch != EOF) {
            /* discard remaining characters on the line */
        }
    }

    if (len > 0 && buffer[len - 1] == '\r') {
        buffer[len - 1] = '\0';
    }

    return 1;
}

/*
 * Interactive loop allowing the user to test multiple strings one after another.
 */
static void run_interactive_mode(void) {
    char input[MAX_INPUT_LEN];
    int count = 1;

    printf("\n--- Interactive Multi-String DFA Simulation ---\n");
    printf("Enter strings over {a, b} (press Enter alone to test empty string).\n");
    printf("Type \"exit\" to return to the main menu.\n");

    while (1) {
        printf("\n[String %d] Enter string: ", count);
        if (!read_line(input, sizeof(input))) {
            printf("\nEnd of input reached.\n");
            break;
        }

        if (strcmp(input, "exit") == 0 || strcmp(input, "EXIT") == 0) {
            printf("Returning to main menu...\n");
            break;
        }

        printf("------------------------------------------------------------\n");
        simulate_dfa(input);
        printf("------------------------------------------------------------\n");
        count++;
    }
}

int main(void) {
    char choice_buf[32];
    int choice;

    display_dfa_definition();

    while (1) {
        char *endptr;

        printf("\nMain Menu:\n");
        printf("  1. Test multiple strings interactively\n");
        printf("  2. Run built-in test cases\n");
        printf("  3. Display DFA definition and transition table\n");
        printf("  4. Exit\n");
        printf("Enter your choice (1-4): ");

        if (!read_line(choice_buf, sizeof(choice_buf))) {
            break;
        }

        choice = (int)strtol(choice_buf, &endptr, 10);
        while (*endptr == ' ' || *endptr == '\t') {
            endptr++;
        }
        if (endptr == choice_buf || *endptr != '\0') {
            printf("Invalid menu choice. Please enter a number from 1 to 4.\n");
            continue;
        }

        switch (choice) {
            case 1:
                run_interactive_mode();
                break;
            case 2:
                run_test_cases();
                break;
            case 3:
                display_dfa_definition();
                break;
            case 4:
                printf("Exiting DFA Simulator. Goodbye!\n");
                return 0;
            default:
                printf("Invalid menu choice. Please enter a number from 1 to 4.\n");
                break;
        }
    }

    return 0;
}

