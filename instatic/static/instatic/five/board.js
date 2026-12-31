// @ts-check

import { sound } from "../sound.js";
import { isTouch } from "../touch.js";
import { calm, make } from "../three/play.js";
import { Ground, Width, draw } from "../three/draw.js";
import { fuzz } from "./street.js";
import { Calls, Jacks, Years, town } from "./story.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

/** The band of each year's picture that shows on the board. */
const Top = 250;
const Tall = 430;
/** Seconds before the static reaches the middle. */
const Patience = 120;

const nap = (/** @type {number} */ seconds) => new Promise(resolve => setTimeout(resolve, seconds * 1000));

/**
 * One year as a thin strip. It's drawn as images, so that each keeps its own colors.
 * @param {number} year
 * @param {string} name What the sixth town is called.
 */
function strip(year, name) {
    const evening = year == 2032;
    const { palette, ...layers } = draw({
        year, has: flag => flag != "radio", done: evening, dusk: evening, name, gone: false,
        away: evening ? Years : [],
    });
    const element = make("div", "strip");
    element.style.background = `linear-gradient(${palette.sky[1]}, ${palette.sky[2]} 90%)`;
    element.append(...[layers.sky, layers.far, layers.near, layers.town].map(layer => {
        const image = make("img");
        image.alt = "";
        const text = layer.replace(/^<svg [^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${Top} ${Width} ${Tall}" width="${Width / 2}" height="${Tall / 2}" preserveAspectRatio="none">`);
        image.src = `data:image/svg+xml,${encodeURIComponent(text)}`;
        return image;
    }), make("span", "", String(year)));
    return { element, light: palette.light };
}

/**
 * All six years at once. The player joins callers to whoever they are looking for,
 * while static comes in from both sides. Finishes when every call has got through.
 * @param {HTMLElement} root
 * @param {GameManager} gm
 */
export async function board(root, gm) {
    const calls = Calls(gm);
    const element = make("div", "board");
    const frame = make("div", "years");
    const strips = Years.map(year => strip(year, town(gm)));
    const canvas = make("canvas");
    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
    const note = make("div", "call");
    note.setAttribute("aria-live", "polite");
    const count = make("small");
    const said = make("p");
    const reply = make("p", "reply");
    note.append(count, said, reply);
    frame.append(...strips.map(({ element }) => element), canvas);
    element.append(frame, note);
    root.append(element);

    /** @param {string} id */
    const find = (id) => /** @type {typeof Jacks[number]} */ (Jacks.find(jack => jack.id == id));
    /** Where a jack is, from 0 to 1. @param {typeof Jacks[number]} jack */
    const at = ({ year, x }) => ({ x: x / Width, y: (Years.indexOf(year) + (Ground - 70 - Top) / Tall) / Years.length });

    /** @type {((id: string) => void) | undefined} */
    let pick;
    const buttons = Jacks.map(jack => {
        const button = make("button", "jack");
        button.type = "button";
        button.append(make("span", "", jack.name));
        const { x, y } = at(jack);
        button.style.left = `${x * 100}%`;
        button.style.top = `${y * 100}%`;
        button.style.setProperty("--light", strips[Years.indexOf(jack.year)].light);
        button.addEventListener("click", () => pick?.(jack.id));
        frame.append(button);
        return { jack, button };
    });

    /** @type {{ from: string, to: string, born: number }[]} */
    let cables = [];
    let caller = "";
    let level = 0; // How far the static has come, from 0 to 1.
    let creeping = false;
    let grace = 0;
    let sending = 0; // Goes from 0 to 1 as the letters leave.
    let running = true;
    /** @type {{ x: number, y: number } | undefined} */
    let pointer;
    /** @type {(() => void) | undefined} */
    let swamped;

    const noise = make("canvas");
    noise.width = 240;
    noise.height = 150;
    const veil = make("canvas");
    veil.width = 240;
    veil.height = 150;

    /** @param {{ x: number, y: number }} a @param {{ x: number, y: number }} b @param {number} w @param {number} h @param {number} time */
    const curve = (a, b, w, h, time) => {
        const sway = calm() ? 0 : Math.sin(time * 0.7 + a.x * 9) * 5;
        const middle = { x: (a.x + b.x) / 2 * w + sway + (b.y - a.y) * h * 0.18, y: (a.y + b.y) / 2 * h + Math.abs(b.x - a.x) * w * 0.12 };
        return (/** @type {number} */ t) => ({
            x: (1 - t) ** 2 * a.x * w + 2 * t * (1 - t) * middle.x + t * t * b.x * w,
            y: (1 - t) ** 2 * a.y * h + 2 * t * (1 - t) * middle.y + t * t * b.y * h,
        });
    };

    let last = performance.now();
    let ticks = 0;
    /** @param {number} now */
    function paint(now) {
        if (!running) return;
        const passed = Math.min(0.1, (now - last) / 1000);
        last = now;
        const time = now / 1000;
        if (creeping) {
            if (grace > 0) grace -= passed;
            else level += passed / Patience;
            if (level >= 1) swamped?.();
        }

        const w = frame.clientWidth;
        const h = frame.clientHeight;
        const sharp = Math.min(2, devicePixelRatio);
        if (canvas.width != Math.round(w * sharp) || canvas.height != Math.round(h * sharp)) {
            canvas.width = Math.round(w * sharp);
            canvas.height = Math.round(h * sharp);
        }
        ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.lineCap = "round";

        /** @param {(t: number) => { x: number, y: number }} point @param {number} end @param {string} color @param {number} strength */
        const cable = (point, end, color, strength) => {
            const line = new Path2D();
            for (let i = 0; i <= 40; i++) {
                const { x, y } = point(end * i / 40);
                if (i == 0) line.moveTo(x, y);
                else line.lineTo(x, y);
            }
            ctx.strokeStyle = color;
            for (const [width, alpha] of [[14, 0.1], [6, 0.25], [2.2, 1]]) {
                ctx.lineWidth = width * (1 + sending);
                ctx.globalAlpha = Math.min(1, alpha * strength);
                ctx.stroke(line);
            }
            ctx.globalAlpha = 1;
        };

        cables.forEach(({ from, to, born }, i) => {
            const start = find(from);
            const point = curve(at(start), at(find(to)), w, h, time + i);
            const grown = Math.min(1, (now - born) / 900);
            const color = strips[Years.indexOf(start.year)].light;
            cable(point, grown, color, 0.8 + sending * 0.5);
            if (grown < 1) return;

            // A small light goes along each one. At the end there are forty-three.
            const lights = sending > 0 ? 6 : 1;
            for (let j = 0; j < lights; j++) {
                const { x, y } = point((time * (0.22 + sending * 0.5) + i * 0.37 + j / lights) % 1);
                const glow = ctx.createRadialGradient(x, y, 0, x, y, 11);
                glow.addColorStop(0, "#fff");
                glow.addColorStop(0.3, color);
                glow.addColorStop(1, "transparent");
                ctx.fillStyle = glow;
                ctx.fillRect(x - 11, y - 11, 22, 22);
            }
        });

        if (caller && pointer) cable(curve(at(find(caller)), pointer, w, h, time), 1, "#fff", 0.45);

        // The static, thickest at the edges.
        if (level > 0) {
            const veiled = /** @type {CanvasRenderingContext2D} */ (veil.getContext("2d"));
            if (ticks++ % 3 == 0 || calm() && ticks == 1) {
                if (!calm() || ticks == 1) fuzz(noise);
                veiled.globalCompositeOperation = "source-over";
                veiled.clearRect(0, 0, 240, 150);
                veiled.drawImage(noise, 0, 0);
                veiled.globalCompositeOperation = "destination-in";
                const fade = veiled.createLinearGradient(0, 0, 240, 0);
                const edge = Math.min(0.499, level * 0.5);
                fade.addColorStop(0, "#000");
                fade.addColorStop(edge * 0.55, "rgba(0, 0, 0, .85)");
                fade.addColorStop(edge, "transparent");
                fade.addColorStop(1 - edge, "transparent");
                fade.addColorStop(1 - edge * 0.55, "rgba(0, 0, 0, .85)");
                fade.addColorStop(1, "#000");
                veiled.fillStyle = fade;
                veiled.fillRect(0, 0, 240, 150);
            }
            ctx.imageSmoothingEnabled = false;
            ctx.globalAlpha = 0.88;
            ctx.drawImage(veil, 0, 0, w, h);
            ctx.globalAlpha = 1;
        }

        if (sending > 0) {
            ctx.fillStyle = `rgba(255, 250, 238, ${Math.max(0, sending * 1.7 - 0.7) ** 2})`;
            ctx.fillRect(0, 0, w, h);
        }
        requestAnimationFrame(paint);
    }
    requestAnimationFrame(paint);

    const aim = (/** @type {{ jack: typeof Jacks[number] } | undefined} */ over) => pointer = over && over.jack.id != caller ? at(over.jack) : undefined;
    frame.addEventListener("pointermove", (ev) => {
        const area = frame.getBoundingClientRect();
        pointer = { x: (ev.clientX - area.left) / area.width, y: (ev.clientY - area.top) / area.height };
    });
    for (const each of buttons) each.button.addEventListener("focus", () => aim(each));

    /** The arrow keys go to the closest light in that direction. @param {KeyboardEvent} ev */
    const arrows = (ev) => {
        const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
        if (!way) return;
        ev.preventDefault();
        sound.move();
        const now = buttons.find(({ button }) => button == document.activeElement) ?? buttons.find(({ jack }) => jack.id == caller) ?? buttons[0];
        const from = at(now.jack);
        const next = buttons.filter(each => each != now).map(each => {
            const to = at(each.jack);
            const dx = (to.x - from.x) * 1.6;
            const dy = to.y - from.y;
            const along = dx * way[0] + dy * way[1];
            const across = Math.abs(dx * way[1]) + Math.abs(dy * way[0]);
            return { each, along, cost: along + across * 1.5 };
        }).filter(({ along }) => along > 0.02).sort((a, b) => a.cost - b.cost)[0];
        next?.each.button.focus();
    };
    addEventListener("keydown", arrows);

    // The years come in one at a time.
    for (const [i, { element }] of strips.entries()) {
        await nap(0.5);
        element.classList.add("in");
        sound.move();
        if (i == 0) said.textContent = "You pick it up, and the street falls away underneath you.";
    }
    await nap(1.2);
    said.textContent = "It's the same street, six times over. Somebody is calling on every line.";
    reply.textContent = "One light flashes: that's who is calling. Choose who they're looking for. " + (isTouch ? "Tap their light." : "Click, or use the arrow keys and ENTER.");
    frame.classList.add("ready");
    const go = make("button", "go", "Take the first call");
    go.type = "button";
    note.append(go);
    go.focus();
    await new Promise(resolve => go.addEventListener("click", resolve, { once: true }));
    go.remove();

    const done = calls.findIndex((_, i) => !gm.found.has(`call ${i}`));
    cables = calls.slice(0, done == -1 ? calls.length : done).map(({ from, to }) => ({ from, to, born: 0 }));

    for (let i = cables.length; i < calls.length;) {
        const call = calls[i];
        const { name, year } = find(call.from);
        caller = call.from;
        pointer = undefined;
        for (const { jack, button } of buttons) button.classList.toggle("calling", jack.id == caller);
        count.textContent = `CALL ${i + 1} OF ${calls.length}   ${name.toUpperCase()}, ${year}`;
        said.textContent = call.text;
        sound.ring();
        creeping = true;
        grace = 12;
        let misses = 0;

        const through = await new Promise((/** @type {(value: boolean) => void} */ resolve) => {
            swamped = () => resolve(false);
            pick = (id) => {
                if (id == call.to) return resolve(true);
                if (id == caller) {
                    reply.textContent = "That's who is calling.";
                    return;
                }
                misses += 1;
                level = Math.min(0.96, level + 0.14);
                sound.wrong();
                reply.textContent = find(id).wrong + (misses > 1 ? ` (${call.hint})` : "");
            };
        });
        pick = undefined;
        swamped = undefined;
        creeping = false;
        caller = "";
        for (const { button } of buttons) button.classList.remove("calling");

        if (through) {
            cables.push({ from: call.from, to: call.to, born: performance.now() });
            gm.found.add(`call ${i}`);
            gm.save();
            sound.letter();
            level = Math.max(0, level - 0.35);
            reply.textContent = "";
            said.textContent = call.then;
            i += 1;
            await nap(4);
        } else {
            // The static takes one line with it, and the player gets a clue.
            sound.static();
            const lost = cables.pop();
            if (lost) {
                i -= 1;
                gm.found.delete(`call ${i}`);
            }
            level = 0.25;
            said.textContent = lost ? "The static closes over the middle, and one of the lines comes down." : "The static closes over the middle, and the call is lost.";
            await nap(3);
            reply.textContent = calls[i].hint;
        }
    }

    removeEventListener("keydown", arrows);
    frame.classList.remove("ready");
    count.textContent = "ALL LINES OPEN";
    said.textContent = "Now everything you've ever read goes back the way it came.";
    reply.textContent = "";
    await nap(2.5);
    for (sending = 0.01; sending < 1; sending += 0.006) {
        level = Math.max(0, level - 0.02);
        if (Math.random() < 0.3) sound.pluck(sending);
        await nap(0.05);
    }
    await nap(1);
    element.classList.add("gone");
    await nap(2.5);
    running = false;
    element.remove();
}
