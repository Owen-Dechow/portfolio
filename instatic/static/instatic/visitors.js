// @ts-check

import { newMessages } from "./messages.js";
import { sound } from "./sound.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/** Asked one at a time, in this order. "transmit" reads the answers back. */
const Questions = [
    "Are you left-handed?",
    "Is there a window near you?",
    "Did you sleep well?",
    "What color is the nearest door?",
    "Is it open?",
    "Is it raining there?",
    "Have you ever been to Norwood?",
    "What was the last thing you said out loud?",
    "Who heard you?",
    "Would you know your own handwriting?",
];

let sinceQuestion = 0;

/**
 * Something the player typed earlier. It is all guest ever says.
 * @param {GameManager} gm
 * @param {string} [not] Don't pick this one.
 */
function repeat(gm, not) {
    const said = [...gm.history.map(entry => entry.text), ...gm.answers.map(entry => entry.answer)]
        .filter(text => text && text != not);
    return said[Math.floor(Math.random() * said.length)] ?? "hello";
}

/**
 * Runs after every command. Sometimes the machine asks something, and
 * late in the game somebody else turns up.
 * @param {GameManager} gm
 */
export async function afterCommand(gm) {
    if (!gm.found.has("letter riddle") || gm.ending) return;

    if (gm.found.has("letter grey") && !gm.found.has("guest")) {
        gm.found.add("guest");
        await gm.wait(3);
        sound.wrong();
        await gm.addText("guest: who is typing");
        return;
    }

    const arrived = newMessages(gm);
    if (arrived > 0) {
        sound.ring();
        await gm.addText(arrived == 1 ? "1 new message for Mark." : `${arrived} new messages for Mark.`);
        return;
    }

    sinceQuestion += 1;
    const question = Questions[gm.answers.length];
    if (!question || sinceQuestion < 4 || Math.random() > 0.4) return;

    sinceQuestion = 0;
    await gm.wait(1);
    await gm.addText(question);
    const answer = (await gm.getInput("Type your answer")).trim();
    gm.answers.push({ question, answer });
    await gm.addText("Thank you.");
}

/**
 * Runs when the player hasn't typed anything for a while.
 * @param {GameManager} gm
 */
export function whenIdle(gm) {
    if (!gm.found.has("guest")) return;

    sound.wait();
    gm.whisper(`guest: ${repeat(gm)}`);
}

/** @param {GameManager} gm */
export async function reply(gm) {
    for (let line = 0; line < 6; line++) {
        const said = (await gm.getInput("Say something to guest, or quit")).trim();
        if (said.toLowerCase() == "quit") return;

        await gm.wait(1 + Math.random() * 2);
        await gm.addText(`guest: ${repeat(gm, said)}`);
    }

    await gm.wait(3);
    await gm.addText("guest is no longer typing.\nguest is standing up.");
}
