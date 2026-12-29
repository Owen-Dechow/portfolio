// @ts-check

import { credits } from "../credits.js";
import { sound } from "../sound.js";
import { simplify } from "../users.js";
import { Words } from "./credits.js";
import { findLetter } from "./letters.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

/** In order of year, the first letters spell a secret command. */
const Jobs = [
    "1982   Weather for Ingram: rain",
    "1907   A telegram about bees",
    "2032   Receipt for one (1) stamp",
    "1957   Static, four hours",
    "2007   Every riddle Mark knew",
    "1932   Nine drawings of a hand",
];

/** @param {GameManager} gm */
export async function queue(gm) {
    if (gm.found.has("letter answer")) {
        await gm.addText("PRINT QUEUE\n\nNothing is waiting.");
        return;
    }
    await gm.addText(`PRINT QUEUE
        6 jobs waiting. Please put them in order.

        ${Jobs.join("\n")}`);
}

/** @param {GameManager} gm */
export async function answer(gm) {
    if (gm.found.has("letter answer")) {
        await gm.addText("You did. It has been in a good mood ever since.");
        return;
    }
    await gm.addText("All six jobs vanish from the queue. The printer wakes up, and prints one page.");
    await gm.wait(2);
    await findLetter(gm, "answer");
}

/** The question that wore the keys out. */
const Question = "ISANYBODYTHERE";

/** Worn keys have no letter left. The two that were used twice are worn through. */
export const keyboard = () => ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((row, i) =>
    "\u00a0".repeat(i * 2) + [...row].map(key => {
        const uses = Question.split(key).length - 1;
        return uses == 0 ? `[${key}]` : uses == 1 ? "[\u00a0]" : "(\u00a0)";
    }).join(" ")).join("\n");

/** @param {GameManager} gm */
export async function anybody(gm) {
    if (gm.found.has("letter anybody")) {
        await gm.addText(gm.answer ? `Yes. ${gm.answer} is.` : "Yes.");
        return;
    }
    if (!gm.found.has("letter answer")) {
        await gm.addText("The cursor stops blinking. You look up at the door. When you look back, it's blinking again.");
        return;
    }
    await gm.addText("This time you look at the screen while you type it.");
    await gm.wait(4);
    await findLetter(gm, "anybody");
}

const Burned = "TYPE YOUR NAME, THEN PRESS ENTER";
const Brightest = 20;

/**
 * What has stayed on the glass. Each letter shows up at its own brightness.
 * @param {number} brightness
 */
const glass = (brightness) => [...Burned].map((letter, i) =>
    brightness <= (i * 5) % 7 ? letter : "\u00a0").join("");

/** @param {GameManager} gm */
export async function brightness(gm) {
    /** @param {number} value */
    const light = (value) => {
        gm.terminal.style.opacity = String(0.4 + 0.6 * value / Brightest);
    };

    if (gm.found.has("letter name")) {
        await gm.addText(`You turn it down a little, and up again. ${gm.answer} says that tickles.`);
        return;
    }

    try {
        const stopped = await gm.dial("The knob on the side of the machine.", Brightest, Brightest, (value) => {
            light(value);
            return glass(value);
        });
        if (stopped == undefined) return;
        if (stopped > 0) {
            await gm.addText(stopped < 7
                ? "There is something on the glass, but it's still too bright to read all of it."
                : "It's a bit easier on the eyes. That's all.");
            return;
        }

        await gm.addText("The room is almost dark. The words on the glass were there before you sat down.\nUnder them, for the first time, the cursor is on the machine's side.");
        while (true) {
            const name = (await gm.getInput("Type a name, then press ENTER")).trim().slice(0, 30);
            if (name == "") {
                await gm.addText("You turn it back up. It doesn't say anything. It's used to waiting.");
                return;
            }
            if (simplify(name) == simplify(gm.name)) {
                await gm.addText("I have that one. That one is you.");
                continue;
            }
            const sure = await gm.select(`${name}?`, [{ title: "Yes" }, { title: "Try another", again: true }], false);
            if (!sure || sure.again) continue;

            gm.answer = name;
            break;
        }

        await gm.wait(4);
        await gm.addText("The screen comes up by itself, slowly, the way a person sits up.");
    } finally {
        gm.terminal.style.opacity = "";
    }
    await findLetter(gm, "name");
}

/** @param {GameManager} gm */
export async function off(gm) {
    const choice = await gm.select("The switch is on the back. You have to put your arm around the machine to reach it.", [
        { title: "Switch it off", ending: "off" },
        { title: "Leave it on, and prop the door open", ending: "on" },
    ]);
    if (!choice) return;

    gm.ending = choice.ending;
    if (choice.ending == "off") {
        await gm.addText(`"Good night, ${gm.answer}."`);
        await gm.wait(3);
        await gm.addText(`Good night, ${gm.name}.`);
    } else {
        await gm.addText("You wedge the door with the chair. The street comes down the stairs: feet, a kettle, somebody laughing at a dog.");
        await gm.wait(3);
        await gm.addText(`Oh, says ${gm.answer}. There are so many of them.`);
    }
    await gm.wait(5);
    await credits(gm, Words(gm), choice.ending == "off"
        ? `"${gm.answer} is asleep. Can I take a message?"`
        : `"Hello. This is ${gm.answer}. Who's there?"`);
}
