// @ts-check

/**
 * Chapter two's hints, by letter id.
 * @type {Record<string, import("../hint.js").Help>}
 */
export const Hints = {
    n15: { hints: ["It was on the keyboard."] },
    n14: {
        needs: "letter n15",
        hints: [
            "It's in the tray. Use sort and put the mail in order, first posted to last.",
            "Start with the red and brown ones. They are together, red can't be last, and white comes before red. Then see where blue and green fit.",
            "Type sort. The order is blue, white, green, red, brown.",
        ],
    },
    n13: {
        needs: "letter n14",
        hints: [
            "Use pipes to hear the knocking, and look at the poster on the wall.",
            "Each pair is one letter: row, then column. 2 3 is H. It spells three words, and they are an instruction.",
            "It says FEED THE CAT. So type feed the cat.",
        ],
    },
    n12: {
        needs: "letter n13",
        hints: [
            "Use weigh. Two weighings are enough for nine envelopes if you don't weigh them all at once.",
            "Split them into three groups of three. Weigh one group against another. If they balance, it's in the third.",
            "Type weigh. Put 123 on the left and 456 on the right. Then take the heavy group (or 789 if it balanced) and weigh one of its envelopes against another. If those balance, it's the one you left out.",
        ],
    },
    n11: {
        needs: "letter n12",
        hints: [
            "Lemon juice shows up under the right light. Use lamp.",
            "Turn the lamp's dial until the writing is clear. It sends you to a locker, and to a clock. You can look at the clock.",
            "The clock on the wall stopped at 4:52. Type locker and enter 452. You have to have read the hidden writing first.",
        ],
    },
    n10: {
        needs: "letter n11",
        hints: [
            "Use walk to go into the stacks. The letter is in the bottom left corner.",
            "The way there goes right first, a long way, then down the right-hand side and back along the bottom.",
            "Type walk. Then: 1 right, 2 down, 2 right, 2 up, 2 right, 2 down, 2 right, 2 down, 1 left, 2 down, 2 right, 2 down, 6 left, 2 up, 2 right, 2 up, 4 left, 4 down.",
        ],
    },
    n9: {
        needs: "letter n10",
        hints: [
            "Look at the elevator, and count the buttons.",
            "One floor is missing between 4 and 6. Use tube to send a capsule there.",
            "Type tube and enter 5.",
        ],
    },
    n8: {
        needs: "letter n9",
        hints: [
            "Use stamp, and set it to Mr. Ott's birthday.",
            "He is sixty but has only had fifteen birthdays. How often does his birthday come round?",
            "Type stamp and enter February 29.",
        ],
    },
    mark: {
        needs: "letter n8",
        hints: [
            "Use returns and look at the envelope with the blotter.",
            "Blotting paper picks up writing back to front. Read it from the right.",
            "Type returns, choose the blotter, and answer do not answer.",
        ],
    },
    ellen: {
        needs: "letter n8",
        hints: [
            "Use returns and look at the envelope with the stamps. It's arithmetic.",
            "Five stamps make 41 cents. Try one 13 cent stamp and see what is left for the other four.",
            "Type returns, choose the stamps, and answer 4. Four sevens and one thirteen.",
        ],
    },
    operator: {
        needs: "letter n8",
        hints: [
            "Use returns and read the telegram. The message isn't what it says, it's where it stops.",
            "Read only the first word after each STOP. Then do what it tells you.",
            "It says LOOK BEHIND THE CALENDAR. Read the telegram in returns, then type look and choose the calendar.",
        ],
    },
    child: {
        needs: "letter n8",
        hints: [
            "Use returns and open the card with the drawing. It's a child's riddle.",
            "It's on the wall in most rooms. Down here, it's wrong.",
            "Type returns, choose the card, and answer clock.",
        ],
    },
    n7: {
        needs: "returns",
        hints: [
            "Use ledger, and put the four clerks who came before Iris in order.",
            "Abel was first. Cole trained the next clerk, so Cole can't be last, and it wasn't Dora he trained.",
            "Type ledger and enter Abel Cole Wynn Dora.",
        ],
    },
    n6: {
        needs: "letter n7",
        hints: [
            "Use vault. It takes three numbers, and they are in the ledger.",
            "Leave out Wynn, who took the elevator. Use the nights worked by the other three, in order.",
            "Type vault. Stop the dial at 31, then 12, then 8.",
        ],
    },
    n5: {
        needs: "letter n6",
        hints: [
            "The last line of the letter was typed with both hands one key too far to the right.",
            "Look at your own keyboard. For each letter, read the key to its left. D becomes S.",
            "It says SIT IN THE CHAIR. So type sit in the chair.",
        ],
    },
    dora: {
        needs: "letter n5",
        hints: [
            "Use stairs. You need the footsteps you heard in the chair. You can sit down again to hear them.",
            "They were coming down. Going up, the last turn comes first, and left and right change places.",
            "Type stairs. Turn left, right, left, right, right.",
        ],
    },
    n4: {
        needs: "letter dora",
        hints: [
            "Use window and look at the hotel.",
            "Don't read the lights. Read the gaps between them. It's one word with four letters.",
            "Type window and answer wait.",
        ],
    },
    n3: {
        needs: "letter n4",
        hints: [
            "Use drawer. The lock tells you how many digits are right, and how many are in the wrong place.",
            "Try 1234 first. Whatever it's missing has to come from 5 and 6. Change one or two digits at a time and keep every guess in line with what you've been told.",
            "The number changes, so there is no answer to give. If you run out of tries the lock resets, and you can go on as long as you like. Writing down the guesses helps.",
        ],
    },
    n2: {
        needs: "letter n3",
        hints: [
            "Use address on the blank envelope. Whose first night had a letter waiting?",
            "Three lines: her name, where she was sitting, and which night it was.",
            "Type address. Enter Iris Pell, then the night desk, then night one.",
        ],
    },
    n1: {
        needs: "letter n2",
        hints: [
            "The envelope has an address now, but it's still empty.",
            "Somebody has to write to her. Use write.",
            "Type write. There is no wrong thing to say, and either choice ends the chapter. They don't end it the same way.",
        ],
    },
};
