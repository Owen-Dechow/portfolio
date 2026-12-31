// @ts-check

import { part } from "./gameManager.js";
import { sound } from "./sound.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

const Size = 9; // The page's .map style is also 9 squares wide.
const Mines = 10;

/**
 * The squares touching this one, including diagonally.
 * @param {number} cell
 */
function around(cell) {
    const x = cell % Size;
    const y = Math.floor(cell / Size);
    const found = [];

    for (let ny = Math.max(0, y - 1); ny <= Math.min(Size - 1, y + 1); ny++) {
        for (let nx = Math.max(0, x - 1); nx <= Math.min(Size - 1, x + 1); nx++) {
            if (nx != x || ny != y) found.push(ny * Size + nx);
        }
    }

    return found;
}

/**
 * A game with no part in the story.
 * @param {GameManager} gm
 */
export async function mines(gm) {
    const cells = Array.from({ length: Size * Size }, () => part("cell", "."));
    const map = part("map");
    map.append(...cells);
    const status = part("screen", `Mines: ${Mines}`);

    const field = part("text");
    field.append(
        part("", "Clear the field. A number is how many mines touch that square, counting diagonals."),
        part("hint", "Arrow keys to move, ENTER to dig, SPACE to mark a mine, ESC to leave."),
        map, status,
    );

    /** @type {Set<number>} */
    const buried = new Set();
    /** @type {Set<number>} */
    const dug = new Set();
    /** @type {Set<number>} */
    const marked = new Set();
    let current = Math.floor(cells.length / 2);

    /** @param {number} cell */
    const moveTo = (cell) => {
        cells[current].classList.remove("selected");
        current = cell;
        cells[current].classList.add("selected");
    };
    moveTo(current);
    cells.forEach((cell, i) => cell.addEventListener("click", () => {
        if (!field.classList.contains("done")) moveTo(i);
    }));

    /** Mines are placed after the first dig, so it is always safe. */
    const bury = () => {
        const safe = [current, ...around(current)];
        while (buried.size < Mines) {
            const cell = Math.floor(Math.random() * cells.length);
            if (!safe.includes(cell)) buried.add(cell);
        }
    };

    /**
     * Digs a square. If no mines touch it, the squares around it are dug too.
     * @param {number} cell
     */
    const dig = (cell) => {
        if (dug.has(cell) || marked.has(cell)) return;
        dug.add(cell);

        const near = around(cell).filter(other => buried.has(other)).length;
        cells[cell].textContent = near ? String(near) : "\u00a0";
        if (near == 0) around(cell).forEach(dig);
    };

    const result = await gm.control(field, (key, /** @type {(result: string) => void} */ finish) => {
        const x = current % Size;
        const y = Math.floor(current / Size);

        if (key == "ArrowLeft" && x > 0) moveTo(current - 1);
        if (key == "ArrowRight" && x < Size - 1) moveTo(current + 1);
        if (key == "ArrowUp" && y > 0) moveTo(current - Size);
        if (key == "ArrowDown" && y < Size - 1) moveTo(current + Size);
        if (key == "Escape") finish("left");

        if (key == " " && !dug.has(current)) {
            if (marked.has(current)) marked.delete(current);
            else marked.add(current);
            cells[current].textContent = marked.has(current) ? "!" : ".";
            status.textContent = `Mines: ${Mines}  Marked: ${marked.size}`;
        }

        // A marked square can't be dug by accident.
        if (key == "Enter" && !marked.has(current)) {
            if (buried.size == 0) bury();

            if (buried.has(current)) {
                for (const cell of buried) cells[cell].textContent = "*";
                sound.wrong();
                gm.note("mines");
                finish("lost");
                return;
            }

            dig(current);
            if (dug.size == cells.length - Mines) finish("won");
        }
    }, ["ArrowUp", "ArrowLeft", "ArrowRight", "ArrowDown", "Enter", " ", "Escape"]);

    if (result == "won") await gm.addText("The field is clear. Nothing was buried here.");
    if (result == "lost") await gm.addText("That was a mine. Nobody was hurt. It's only a game.");
}
