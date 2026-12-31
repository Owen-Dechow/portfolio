// @ts-check

import { sound } from "./sound.js";
import { isTouch } from "./touch.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

const Glyphs = "#%&*+=?/";

/**
 * The words of the credits. Change names and roles here.
 * Two empty lines start a new page.
 * @param {GameManager} gm
 */
export const Words = (gm) => `
A SIGNAL, BURIED IN STATIC


A game by
OWEN


- WITH -

Mark
as himself, and as the man at the door

Dr. Ellen Voss
as herself, 1982 and 2007

The child from Galt
as the man in the grey suit

The operator from Ashby
as somebody's good likeness

D.E.V.I.L.
as itself

${gm.name}
as the signal


- LOCATIONS -

Ashby, 1907
Galt, 1932
Arden, 1957
Ingram, 1982
Norwood, 2007
${gm.town || "(town pending)"}, 2032


- RECORDED LIVE -

Words typed at this machine: ${gm.history.length}
Questions answered: 33
Letters delivered: 20
Letters sent: 21
The recording was ${gm.ending == "send" ? "sent" : "erased"}
The recording was received anyway


- WITH THANKS TO -

Whoever wrote the note
Whoever is still on the line


No one in this story has been found.
Any resemblance to persons living
is being looked into.


${gm.past.length > 0 ? "Logged out, again:" : "First person ever to log out:"}
${gm.name}
`;

/** @param {number} seconds */
const nap = (seconds) => new Promise(resolve => setTimeout(resolve, seconds * 1000));

/**
 * @param {string} text
 * @param {number} clear 0 is all static, 1 is readable.
 */
const scramble = (text, clear) => [...text].map((letter, i) =>
    letter.trim() == "" || clear > ((i * 37) % 100) / 100
        ? letter
        : Glyphs[Math.floor(Math.random() * Glyphs.length)]).join("");

/**
 * Takes over the whole screen, shows the credits and ends the game.
 * @param {GameManager} gm
 * @param {string} words
 * @param {string} voice What the person who picks up the telephone says.
 */
export async function credits(gm, words, voice) {
    const screen = document.createElement("div");
    screen.className = "credits";
    const page = document.createElement("div");
    const line = document.createElement("canvas");
    screen.append(page, line);
    document.body.append(screen);
    gm.rest();

    // The signal: one line that moves while the machine is on.
    line.width = 600;
    line.height = 60;
    const ctx = /** @type {CanvasRenderingContext2D} */ (line.getContext("2d"));
    let strength = 1;
    let on = true;
    const drawLine = () => {
        const time = performance.now() / 1000;
        if (!on) strength *= 0.96;

        ctx.clearRect(0, 0, line.width, line.height);
        ctx.strokeStyle = "lime";
        ctx.beginPath();
        for (let x = 0; x <= line.width; x += 3) {
            const wave = Math.sin(x * 0.06 + time * 3) * Math.sin(x * 0.017 - time);
            // The line is pinned down at both ends.
            ctx.lineTo(x, 30 + wave * 22 * strength * Math.sin(x / line.width * Math.PI));
        }
        ctx.stroke();
        requestAnimationFrame(drawLine);
    };
    drawLine();

    let skip = false;
    let over = false;

    /**
     * Static turns into words, stays a while, and turns back into static.
     * @param {string} text
     * @param {number} seconds How long it stays readable.
     */
    const show = async (text, seconds) => {
        skip = false;
        sound.wait();
        for (let clear = 0; clear < 1 && !skip; clear += 0.03) {
            page.textContent = scramble(text, clear);
            await nap(0.05);
        }
        page.textContent = text;
        for (let waited = 0; waited < seconds && !skip; waited += 0.1) await nap(0.1);
        for (let clear = 1; clear > 0; clear -= 0.1) {
            page.textContent = scramble(text, clear);
            await nap(0.05);
        }
        page.textContent = "";
        await nap(0.5);
    };

    // Waiting a moment keeps the ENTER that opened the credits from skipping a page.
    await nap(1);
    const next = () => {
        if (over) gm.restart();
        skip = true;
    };
    document.addEventListener("keydown", (ev) => {
        if (ev.key == "Enter") next();
    });
    if (isTouch) screen.addEventListener("click", next);

    gm.remember();
    for (const text of words.trim().split(/\n{3,}/)) {
        await show(text, 1.5 + text.split("\n").length * 0.4);
    }

    // It rings twice, and then somebody answers.
    await nap(1.5);
    sound.ring();
    await nap(2.5);
    sound.ring();
    await nap(2.5);
    await show(voice, 2);

    on = false;
    sound.stop();
    await nap(3);
    line.remove();
    page.textContent = isTouch ? "Tap to begin again." : "Press ENTER to begin again.";
    over = true;

    return new Promise(() => { });
}
