// @ts-check

import { wantsToQuit } from "../programs.js";
import { sound } from "../sound.js";
import { simplify } from "../users.js";
import { findLetter } from "./letters.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

const backward = (/** @type {string} */ text) => [...text].reverse().join("");

/**
 * The cabinet of returned mail. An envelope without a question only gets read,
 * which adds "read " and its letter's id to gm.found.
 * @type {{ title: string, letter: string, text: string, question?: string, answers?: RegExp }[]}
 */
const Envelopes = [
    {
        title: "an envelope stuck to a piece of blotting paper",
        letter: "mark",
        text: `The stamp says NO SUCH PLACE. It smells of coffee.
            The flap won't lift. The blotting paper has picked up some writing:

            ${backward("IF IT RINGS, DO NOT ANSWER")}`,
        question: "What does the blotting paper say?",
        answers: /^(ifitrings)?(donot|dont)answer(it)?$/,
    },
    {
        title: "an envelope with five stamps on it",
        letter: "ellen",
        text: `The stamp says INSUFFICIENT POSTAGE. Somebody has disagreed with it, in very neat handwriting:

            "It cost 41 cents and I put 41 cents on it.
            Your office sells stamps for 3, 7 and 13 cents. I used exactly five.
            Kindly count them again."

            The stamps are too faded to read.`,
        question: "How many 7 cent stamps are there?",
        answers: /^(4|four)$/,
    },
    {
        title: "a telegram",
        letter: "operator",
        text: `The stamp says SENDER UNKNOWN. There is a telegram pinned where the letter should be.

            TRAIN IS LATE STOP LOOK FOR ME ON FRIDAY STOP BEHIND ON THE RENT AGAIN STOP
            THE BEES ARE WELL STOP CALENDAR SAYS SPRING BUT I DO NOT BELIEVE IT`,
    },
    {
        title: "a card with a drawing on it",
        letter: "child",
        text: `The stamp says ADDRESSEE NOT YET HIRED. The card is in crayon.

            A lady, waving. Under her, in careful letters:
            "It has a face and it has hands
            but it can not wave to me.
            I looked at it all day at school. What is it?"`,
        question: "What is it?",
        answers: /^(its|it is|itis)?(a|the)?(wall|school)?(clock|watch)$/,
    },
];

/**
 * Once all four are found, the ledger opens.
 * @param {GameManager} gm
 */
export async function checkReturns(gm) {
    if (gm.found.has("returns") || !Envelopes.every(({ letter }) => gm.found.has(`letter ${letter}`))) return;
    gm.found.add("returns");
    await gm.addText("That was the last of the four. The ledger on the desk has fallen open.");
}

/** @param {GameManager} gm */
export async function returns(gm) {
    const envelope = await gm.select("RETURNS. Four envelopes.", Envelopes);
    if (!envelope) return;

    const { letter, text, question, answers } = envelope;
    if (gm.found.has(`letter ${letter}`)) {
        await findLetter(gm, letter);
        return;
    }

    await gm.addText(text);
    if (!question || !answers) {
        gm.found.add(`read ${letter}`);
        return;
    }

    while (true) {
        const said = await gm.getInput(`${question} (or quit)`);
        if (wantsToQuit(said) || said.trim() == "") return;
        if (answers.test(simplify(said))) break;
        sound.wrong();
        gm.note("wrong");
        await gm.addText("The envelope stays shut.");
    }

    await gm.addText("The flap lifts.");
    await findLetter(gm, letter);
    await checkReturns(gm);
}
