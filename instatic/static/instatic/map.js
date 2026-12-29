// @ts-check

import { sound } from "./sound.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * The towns, joined in the order it came to them. They zigzag across the page.
 * @param {string} last The name of the sixth town.
 */
function draw(last) {
    const rows = Array.from({ length: 9 }, () => Array(64).fill("\u00a0"));

    /**
     * @param {string} text
     * @param {number} row
     * @param {number} column The middle of the text.
     */
    const put = (text, row, column) => {
        const start = Math.max(0, column - Math.floor(text.length / 2));
        [...text].forEach((letter, i) => rows[row][start + i] = letter == " " ? "\u00a0" : letter);
    };

    const towns = [["ASHBY", "1907"], ["GALT", "1932"], ["ARDEN", "1957"], ["INGRAM", "1982"], ["NORWOOD", "2007"], [last, "2032"]];
    towns.forEach(([name, year], i) => {
        const column = 4 + i * 8;
        const top = i % 2 == 0;
        put("o", top ? 2 : 6, column);
        put(name, top ? 0 : 7, column);
        put(year, top ? 1 : 8, column);

        if (i == towns.length - 1) return;
        for (let step = 1; step <= 3; step++) {
            put(top ? "\\" : "/", top ? 2 + step : 6 - step, column + step * 2);
        }
    });

    return rows.map(row => row.join("").trimEnd()).join("\n");
}

/** @param {GameManager} gm */
export async function map(gm) {
    await gm.addText(draw(gm.named.toUpperCase() || "?"));

    if (gm.named) {
        await gm.addText("The sign has already been painted.");
        return;
    }

    await gm.addText("The line stops at a place with no name. Nothing has been built there yet.\n\nWhat is it called?");
    const name = (await gm.getInput("Name the town")).trim().slice(0, 20);
    if (name == "") {
        await gm.addText("It can wait. It has until 2032.");
        return;
    }

    gm.nameTown(name);
    sound.letter();
    await gm.wait(2);
    await gm.addText(`${name}. Thank you.\n\nThey will be so happy there.`);
}
