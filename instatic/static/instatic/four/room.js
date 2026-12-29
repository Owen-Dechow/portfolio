// @ts-check

import { keyboard } from "./machine.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

/** @type {{ title: string, text: (gm: GameManager) => string }[]} */
const Things = [
    {
        title: "the keyboard",
        text: () => `Some of the letters have worn off. Two of the keys are worn right through.\n\n${keyboard()}`,
    },
    {
        title: "the screen",
        text: (gm) => gm.answer
            ? "You can see yourself in it. It looks like two people."
            : "Glass, and dust, and you. It's warm, like a window with the sun on it.",
    },
    {
        title: "the printer",
        text: (gm) => gm.found.has("letter answer")
            ? "It's still warm. It looks proud of itself."
            : "The light on the front is blinking. It has a job to do, and it can't work out which one is first.",
    },
    {
        title: "the back of the machine",
        text: (gm) => `A switch, a fan that somebody has replaced, and a wire that goes into the wall.
            There's a label: PROPERTY OF THE OFFICE, NO. 2507.${gm.answer ? `\nUnder it, in pencil, in your handwriting: ${gm.answer}.` : ""}`,
    },
    { title: "the tray", text: () => "Empty. It's the first time you've seen the bottom of it. Somebody has drawn a cat there." },
    { title: "the clock", text: () => "It's right." },
];

/** @param {GameManager} gm */
export async function look(gm) {
    const thing = await gm.select("The basement, with the door open. What do you look at?", Things);
    if (thing) await gm.addText(thing.text(gm));
}

// Nothing below this line is a clue.

/** @param {GameManager} gm */
export async function kept(gm) {
    const words = gm.unknownWords;
    await gm.addText(words.length
        ? `Things you typed that I said meant nothing:\n\n${words.map(word => `"${word}"`).join("\n")}\n\nI've thought about these a lot.`
        : "You never typed anything I didn't know. I was a little disappointed.");
}

/** @param {GameManager} gm */
export async function window(gm) {
    await gm.addText(`There's a small one, up by the ceiling. You can see the bottom of ${gm.named || "Here"}: shoes, mostly.
        A pair in no hurry. A small pair, jumping. Somebody has stopped to tie a lace.`);
}

/** @param {GameManager} gm */
export async function cat(gm) {
    await gm.addText(gm.answer
        ? `He's asleep on top of ${gm.answer}. They're both humming.`
        : "He followed you down. He's asleep on top of the machine, because it's warm. He has always known there was somebody in there.");
}

const Idle = [
    "(The cursor blinks. It has very good manners. It won't start without you.)",
    "(Somebody upstairs drops a spoon.)",
    "(The fan speeds up a little when you lean in.)",
];

/** @param {GameManager} gm */
export function whenIdle(gm) {
    gm.whisper(Idle[Math.floor(Math.random() * Idle.length)]);
}
