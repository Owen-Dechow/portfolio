// @ts-check

import { Command } from "./command.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */
/** @typedef {import("./letters.js").Letter} Letter */

/**
 * Hints for one letter, from a nudge to the full answer. They are only offered
 * once `needs` is in gm.found, so they never give away something too early.
 * @typedef {{ needs?: string, hints: string[] }} Help
 */

/**
 * @param {Letter[]} letters
 * @param {Record<string, Help>} help By letter id.
 * @param {string} finished Shown when every letter has been found.
 */
export const hintCommand = (letters, help, finished) => new Command("hint", 0, "help with the next letter", async (gm) => {
    const open = letters
        .map(({ id }, i) => ({ title: `Letter ${i + 1}`, id }))
        .filter(({ id }) => !gm.found.has(`letter ${id}`))
        .filter(({ id }) => !help[id].needs || gm.found.has(help[id].needs));

    if (open.length == 0) {
        await gm.addText(finished);
        return;
    }

    const letter = open.length == 1 ? open[0] : await gm.select("You could be looking for any of these.", open);
    if (!letter) return;

    const { hints } = help[letter.id];
    /** @param {number} i */
    const seen = (i) => gm.found.has(`hint ${letter.id} ${i}`);

    // Hints that were already given are shown again for free.
    let given = Math.max(1, hints.filter((_, i) => seen(i)).length);
    await gm.addText([`${letter.title}:`, ...hints.slice(0, given)].join("\n\n"));
    gm.found.add(`hint ${letter.id} 0`);

    while (given < hints.length) {
        const more = await gm.select("Is that enough?", [
            { title: "Yes, let me try", more: false },
            { title: given == hints.length - 1 ? "Tell me the answer" : "Another hint", more: true },
        ], false);
        if (!more?.more) return;

        await gm.addText(hints[given]);
        gm.found.add(`hint ${letter.id} ${given}`);
        given += 1;
    }
});
