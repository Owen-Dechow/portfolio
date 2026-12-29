// @ts-check

import { sound } from "../sound.js";
import { newNotes } from "./notes.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

/** Small things that happen in the basement. Each one happens once, in this order. None are clues. */
const Happenings = [
    "The light flickers. When it comes back, the pencils have been straightened.",
    "Something goes past in the tube without stopping.",
    "The elevator bell rings. The elevator is out of order. Nobody gets out.",
    "Upstairs, somebody drags a chair across a floor, and then sits in it.",
    "The machine prints a receipt for one (1) stamp. You didn't buy a stamp.",
    "For a moment you can smell somebody else's soap.",
    "Somewhere in the stacks, a telephone rings four times and gives up.",
    "Your cup is on the other side of the desk. It's been refilled.",
];

let quiet = 0;

/** @param {GameManager} gm */
export async function afterCommand(gm) {
    if (!gm.found.has("letter n14") || gm.ending) return;

    const arrived = newNotes(gm);
    if (arrived > 0) {
        await gm.addText(arrived == 1 ? "There is a new note from the day shift." : `There are ${arrived} new notes from the day shift.`);
        return;
    }

    quiet += 1;
    const next = Happenings.findIndex((_, i) => !gm.found.has(`happened ${i}`));
    if (next == -1 || quiet < 4 || Math.random() > 0.4) return;

    quiet = 0;
    gm.found.add(`happened ${next}`);
    await gm.wait(1);
    sound.wait();
    await gm.addText(Happenings[next]);
}

const Idle = [
    "(The pipes knock once, to see if you're still there.)",
    "(Something small walks across the keyboard. It doesn't press anything.)",
    "(The chair creaks.)",
    "(A page turns in the ledger.)",
];

/** @param {GameManager} gm */
export function whenIdle(gm) {
    if (!gm.found.has("letter n13")) return;
    sound.wait();
    gm.whisper(Idle[Math.floor(Math.random() * Idle.length)]);
}
