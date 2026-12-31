// @ts-check

import { sound } from "../sound.js";
import { isTouch } from "../touch.js";
import { Cat, Ground, Height, Places, Player, Width, draw } from "./draw.js";
import { Hints, Items, Relays, Return, Years, bag, ready, things } from "./story.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */
/** @typedef {import("./story.js").Thing} Thing */

const Speed = 230; // Units a second. The picture is 900 units high.
const Reach = 95;
const Narrowest = 620; // How much of the street should fit across the screen.

/** Names are part of the picture. This keeps them readable when it is small. @param {number} scale */
export const labelSize = (scale) => Math.max(1, 0.75 / scale);

/** @param {number} seconds */
const nap = (seconds) => new Promise(resolve => setTimeout(resolve, seconds * 1000));

/** Drifting fog, as a background image. */
export const fogImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="500"><filter id="f" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".0025 .009" numOctaves="4" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .82  0 0 0 0 .84  2.6 0 0 0 -1"/></filter><rect width="1600" height="500" filter="url(#f)"/></svg>`)}")`;

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {string} [className]
 * @param {string} [text]
 */
export function make(tag, className = "", text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

/** Adds a stylesheet and waits for it. @param {string} href */
export const loadStyle = (href) => new Promise(resolve => {
    const style = make("link");
    style.rel = "stylesheet";
    style.href = href;
    style.onload = style.onerror = resolve;
    document.head.append(style);
});

/** A square of film grain. */
export function speckle() {
    const tile = make("canvas");
    tile.width = tile.height = 256;
    const ctx = /** @type {CanvasRenderingContext2D} */ (tile.getContext("2d"));
    const image = ctx.createImageData(256, 256);
    for (let i = 0; i < image.data.length; i += 4) {
        const light = Math.random() * 255;
        image.data.set([light, light, light, 255], i);
    }
    ctx.putImageData(image, 0, 0);
    return tile.toDataURL();
}

/** @param {string} text @param {() => void} press */
function button(text, press) {
    const element = make("button", "", text);
    element.type = "button";
    element.addEventListener("click", (ev) => {
        press();
        // Leaves the keyboard free for walking after a click with the mouse.
        if (ev.detail > 0) element.blur();
    });
    return element;
}

/**
 * Chapter three. It isn't at the machine: the player walks through one town in
 * six different years. Never finishes, because the page reloads to leave it.
 * @param {GameManager} gm
 * @returns {Promise<void>}
 */
export async function play(gm) {
    await loadStyle(new URL("three.css", import.meta.url).href);

    gm.rest();
    gm.terminal.hidden = true;
    sound.outside();

    // The picture.
    const root = make("div", "three");
    const sky = make("div", "sky");
    const far = make("div", "layer");
    const near = make("div", "layer");
    const world = make("div", "layer");
    const town = make("div");
    const spots = make("div");
    const walker = make("div", "walker");
    walker.innerHTML = Player;
    const pet = make("div", "pet");
    pet.innerHTML = Cat;
    world.append(town, pet, walker, spots);
    const rain = make("div", "rain");
    const fog = make("div", "fog");
    fog.style.backgroundImage = fogImage;
    const grain = make("div", "grain");
    grain.style.backgroundImage = `url(${speckle()})`;
    const noise = make("canvas", "noise");
    noise.width = 200;
    noise.height = 110;

    // The things laid over it.
    const top = make("div", "top");
    const left = make("div", "side");
    const dial = make("div", "dial");
    dial.setAttribute("role", "group");
    dial.setAttribute("aria-label", "Radio");
    const right = make("div", "side right");
    top.append(left, dial, right);
    const bagBox = make("div", "bag");
    const page = make("div", "page");
    page.setAttribute("aria-live", "polite");
    page.hidden = true;
    root.append(sky, far, near, world, fog, rain, make("div", "shade"), grain, noise, top, bagBox, page);
    document.body.append(root);

    let year = gm.place?.year ?? 2032;
    let x = gm.place?.x ?? Places.office - 90;
    let catX = x - 90;
    let camera = -1;
    let facing = 1;
    let busy = false;
    /** @type {string} The id of the item in the player's hand. */
    let holding = "";
    /** @type {{ x: number, then?: () => void } | undefined} */
    let goal;
    /** @type {{ thing: Thing, element: HTMLElement }[]} */
    let here = [];
    /** @type {Set<string>} */
    const keys = new Set();
    /** @type {(() => void) | undefined} */
    let turnPage;

    const scene = () => ({
        year,
        has: (/** @type {string} */ flag) => gm.found.has(flag),
        done: gm.ending != "" && year == 2032,
        name: gm.named || (gm.ending ? "Here" : ""),
        gone: gm.lastShift?.ending == "go",
    });

    const save = () => {
        gm.place = { year, x: Math.round(x) };
        gm.save();
    };

    /** Shows the year again after something in it has changed. */
    function paint() {
        const now = scene();
        const picture = draw(now);
        const { palette } = picture;
        root.style.setProperty("--light", palette.light);
        root.style.setProperty("--text", palette.text);
        sky.style.background = `linear-gradient(${palette.sky[0]}, ${palette.sky[1]} 38%, ${palette.sky[2]} 72%)`;
        sky.innerHTML = picture.sky;
        far.innerHTML = picture.far;
        near.innerHTML = picture.near;
        town.innerHTML = picture.town;
        rain.hidden = !picture.rain;

        here = things(now, { name: gm.name, past: gm.lastShift }).map(thing => {
            const element = button("", () => goTo(thing));
            element.className = "spot";
            element.append(make("span", "", thing.name));
            element.style.left = `${thing.x}px`;
            element.style.top = `${thing.y - 62}px`;
            return { thing, element };
        });
        // Left to right, so the Tab key goes along the street.
        here.sort((a, b) => a.thing.x - b.thing.x);
        spots.replaceChildren(...here.map(({ element }) => element));

        dial.hidden = !now.has("radio") || now.done;
        dial.replaceChildren(...Years.map(each => {
            const element = button(String(each), () => tune(each));
            element.setAttribute("aria-pressed", String(each == year));
            if (now.has(`relay ${each}`)) {
                element.classList.add("lit");
                element.title = "Passed on";
            }
            return element;
        }));
        paintBag();
        resize();
    }

    function paintBag() {
        const items = gm.ending ? [] : bag(scene());
        if (!items.some(({ id }) => id == holding)) holding = "";
        const row = make("div", "items");
        row.append(...items.map(({ id, name }) => {
            const element = button(name, () => {
                holding = holding == id ? "" : id;
                paintBag();
            });
            element.setAttribute("aria-pressed", String(id == holding));
            return element;
        }));
        const held = Items.find(({ id }) => id == holding);
        bagBox.replaceChildren(...(held ? [make("p", "", "Who or what is it for?")] : []), row);
    }

    let scale = 1;
    function resize() {
        // On a tall, narrow screen the picture stops short of the bottom, so that enough of the street fits across.
        scale = Math.min(root.clientHeight / Height, Math.max(root.clientWidth / Narrowest, root.clientHeight * 0.6 / Height));
        root.style.setProperty("--tall", `${scale * Height}px`);
        root.style.setProperty("--label", String(labelSize(scale)));
        place();
    }

    /** Puts everything where it should be for this moment. */
    function place() {
        const wide = root.clientWidth / scale;
        const target = Math.max(0, Math.min(Width - wide, x - wide / 2));
        camera = camera < 0 || busy == false && Math.abs(target - camera) > 1500 ? target : camera + (target - camera) * 0.12;
        for (const [layer, depth] of /** @type {[HTMLElement, number][]} */ ([[far, 0.3], [near, 0.55], [world, 1]])) {
            layer.style.transform = `translate(${-camera * depth * scale}px, 0) scale(${scale})`;
        }
        const picture = /** @type {SVGElement | null} */ (sky.firstElementChild);
        if (picture) picture.style.transform = `scale(${scale})`, picture.style.transformOrigin = "0 0";
        walker.style.transform = `translate(${x - 60 * facing}px, ${Ground - 140 + 10}px) scaleX(${facing})`;
        pet.style.transform = `translate(${catX - (x >= catX ? 34 : -34)}px, ${Ground - 42 + 10}px) scaleX(${x >= catX ? 1 : -1})`;
    }

    /** When the cat last stopped. It sits down a moment later. */
    let calmSince = 0;
    let last = performance.now();
    /** @param {number} now */
    function frame(now) {
        const step = Math.min(0.05, (now - last) / 1000) * Speed;
        last = now;

        let move = 0;
        if (!busy) {
            move = Number(keys.has("ArrowRight") || keys.has("d")) - Number(keys.has("ArrowLeft") || keys.has("a"));
            if (move) goal = undefined;
            else if (goal) {
                const away = goal.x - x;
                if (Math.abs(away) <= step) {
                    x = goal.x;
                    const { then } = goal;
                    goal = undefined;
                    then?.();
                } else move = Math.sign(away);
            }
        }
        if (move) {
            facing = move;
            x = Math.max(60, Math.min(Width - 60, x + move * step));
        }
        walker.classList.toggle("walking", move != 0);

        // The cat keeps a little way behind, and doesn't hurry.
        const behind = x - catX;
        const catMoves = Math.abs(behind) > 105;
        if (catMoves) catX += Math.sign(behind) * Math.min(step * 1.05, Math.abs(behind) - 105);
        pet.classList.toggle("walking", catMoves);
        if (catMoves || !calmSince) calmSince = now;
        pet.classList.toggle("sitting", now - calmSince > 1400);

        const close = nearest();
        for (const { thing, element } of here) element.classList.toggle("near", thing == close);
        place();
        requestAnimationFrame(frame);
    }

    const nearest = () => {
        const close = here.map(({ thing }) => thing).filter(thing => Math.abs(thing.x - x) <= Reach);
        return close.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    };

    /** Walks up to something, stops beside it and looks at it. @param {Thing} thing */
    function goTo(thing) {
        if (busy) return;
        const side = x < thing.x ? -1 : 1;
        const stop = Math.abs(thing.x - x) <= Reach ? x : thing.x + side * 75;
        goal = {
            x: Math.max(60, Math.min(Width - 60, stop)),
            then: () => {
                facing = thing.x >= x ? 1 : -1;
                meet(thing);
            },
        };
    }

    /** @param {Thing} thing */
    async function meet(thing) {
        const item = holding;
        holding = "";
        paintBag();
        await during(async () => {
            if (item) {
                const use = thing.use?.[item];
                if (use) await use(story);
                else await story.say(thing.no ?? "You try it. Nothing about it seems to want that.");
            } else if (typeof thing.look == "function") await thing.look(story);
            else await story.say(...thing.look);
        });
    }

    /** Runs something while the player can't walk off. @param {() => Promise<void>} action */
    async function during(action) {
        if (busy) return;
        busy = true;
        world.classList.add("busy");
        bagBox.hidden = true;
        top.inert = true;
        await action();
        page.hidden = true;
        bagBox.hidden = false;
        top.inert = false;
        world.classList.remove("busy");
        busy = false;
        paint();
        save();
    }

    /**
     * Shows one page of text and waits for the player to turn it.
     * @param {string} text
     */
    async function showPage(text) {
        page.replaceChildren(make("p", "", text), make("small", "", isTouch ? "Tap to go on" : "Click, or press ENTER"));
        page.hidden = false;
        await new Promise(resolve => turnPage = () => resolve(undefined));
        turnPage = undefined;
        sound.move();
    }

    /**
     * Asks the player to choose one of a few buttons.
     * @param {HTMLElement} box
     * @param {string[]} options
     * @returns {Promise<string>}
     */
    const choose = (box, options) => new Promise(resolve => {
        const row = make("div", "choices");
        row.append(...options.map(option => button(option, () => resolve(option))));
        box.append(row);
        /** @type {HTMLElement} */ (row.firstElementChild).focus();
    });

    /** Static, and then another year. @param {number} next */
    async function change(next) {
        sound.static();
        const ctx = /** @type {CanvasRenderingContext2D} */ (noise.getContext("2d"));
        const flicker = async (/** @type {number} */ from, /** @type {number} */ to) => {
            for (let i = 0; i <= 6; i++) {
                if (!calm()) {
                    const image = ctx.createImageData(noise.width, noise.height);
                    for (let j = 0; j < image.data.length; j += 4) {
                        const light = Math.random() ** 2 * 190;
                        image.data.set([light, light, light, 255], j);
                    }
                    ctx.putImageData(image, 0, 0);
                }
                noise.style.opacity = String(from + (to - from) * i / 6);
                await nap(0.04);
            }
        };
        if (calm()) {
            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, noise.width, noise.height);
        }
        await flicker(0, 1);
        year = next;
        paint();
        await flicker(1, 0);
    }

    /** Turns the radio. @param {number} next */
    async function tune(next) {
        if (next == year || busy) return;
        goal = undefined;
        await during(async () => {
            await change(next);
            if (next == 2032 && ready(scene()) && !gm.ending) {
                sound.ring();
                await showPage("Somewhere out past the sign, a telephone is ringing.");
            }
        });
    }

    /** @type {import("./story.js").World} */
    const story = {
        say: async (...lines) => {
            for (const text of lines) await showPage(text);
        },
        add: (...flags) => {
            for (const flag of flags) gm.found.add(flag);
            paint();
        },
        relay: async () => {
            gm.found.add(`relay ${year}`);
            paint();
            sound.letter();
            const passed = Relays.filter(each => gm.found.has(`relay ${each}`)).length;
            await showPage(`All down the street, the wire pulls tight and begins to hum. IS ANYBODY THERE. ${passed == 5 ? "That's all five." : `That's ${["", "one", "two", "three", "four"][passed]} of five.`}`);
        },
        answer,
    };

    async function answer() {
        await story.say("You pick it up. Wind. Tall grass. A long way off, somebody is breathing.",
            "Then a voice, very tired, and no older than you are. He's been at this for eleven hours.");
        page.replaceChildren(make("p", "", "“Is anybody there?”"));
        page.hidden = false;
        const before = gm.lastShift?.answer;
        const options = [...new Set([...(before && before.length <= 90 ? [before] : []), "Yes.", "I'm here.", "I've been here the whole time."])];
        const said = await choose(page, options);

        await showPage(`“${said}”`);
        await showPage("Nothing, for a long time.");
        for (const stop of Return) {
            page.hidden = true;
            x = stop.x;
            catX = x - 95;
            camera = -1;
            await change(stop.year);
            sound.letter();
            await showPage(stop.text);
        }
        await showPage(`“${said}” He listens to it twice. Then he sits for a while with his hand over his eyes.`);
        await showPage("He puts down the wire, and he goes home.");

        gm.answer = said;
        gm.ending = "answered";
        x = Places.office - 60;
        catX = x - 95;
        camera = -1;
        page.hidden = true;
        await change(2032);
        gm.remember();
        save();
        await showPage("Nobody had ever been born here. They had all been waiting to be asked in.");
        await showPage("It got light. There was somebody on every step, and across the road the hotel had stopped telling anyone to wait.");
        await showPage(gm.named
            ? `Somebody had given the sign a second coat. ${gm.named}, it said, as if it had never been called anything else.`
            : "And somebody had painted the sign. It was what the man at Ashby had heard, or near enough.");
        page.hidden = true;
        await finish();
    }

    async function finish() {
        const end = make("div", "end");
        end.append(make("h1", "", scene().name), make("p", "", `A game by Owen

            With Iris, Ellen, Mark, the operator, the child,
            and the man at the television

            Is anybody there?
            “${gm.answer}”`));
        root.append(end);
        const choice = await choose(end, ["Stay a while", "Back to the chapters"]);
        if (choice != "Stay a while") await gm.leave();
        end.remove();
    }

    /** The cat gives hints. Asking again about the same thing says a little more. */
    async function ask() {
        await during(async () => {
            const now = scene();
            const next = Hints.findIndex(({ done }) => !done(now));
            if (next == -1) return showPage("The cat is asleep on somebody's good coat. There's nothing left to do.");

            const { hints } = Hints[next];
            const given = hints.findIndex((_, i) => !gm.found.has(`hint ${next} ${i}`));
            const level = given == -1 ? hints.length - 1 : given;
            gm.found.add(`hint ${next} ${level}`);
            await showPage(hints[level]);
        });
    }

    left.append(button("Chapters", () => {
        if (busy) return;
        save();
        gm.leave();
    }));
    const quiet = button(sound.on ? "Sound on" : "Sound off", () => {
        sound.setMode(sound.on ? "none" : "both");
        quiet.textContent = sound.on ? "Sound on" : "Sound off";
    });
    right.append(quiet, button("Hint", ask));

    page.addEventListener("click", () => turnPage?.());
    addEventListener("resize", resize);
    addEventListener("blur", () => keys.clear());
    addEventListener("keyup", (ev) => keys.delete(ev.key.length == 1 ? ev.key.toLowerCase() : ev.key));
    addEventListener("keydown", (ev) => {
        if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
        const key = ev.key.length == 1 ? ev.key.toLowerCase() : ev.key;
        const press = key == "Enter" || key == " ";

        // A focused button already answers to ENTER and space.
        if (press && document.activeElement instanceof HTMLButtonElement) return;
        if (press || key.startsWith("Arrow")) ev.preventDefault();
        if (press && turnPage) {
            if (!ev.repeat) turnPage();
            return;
        }
        if (busy) return;

        keys.add(key);
        if (press || key == "ArrowUp" || key == "w") {
            const thing = nearest();
            if (thing && !ev.repeat) goTo(thing);
        }
        const number = Number(key);
        const item = number > 0 ? bag(scene())[number - 1] : undefined;
        if (item && !gm.ending) {
            holding = holding == item.id ? "" : item.id;
            paintBag();
        }
        const turn = key == "," ? -1 : key == "." ? 1 : 0;
        const next = Years[Years.indexOf(year) + turn];
        if (turn && next && !dial.hidden) tune(next);
        if (key == "h") ask();
    });

    // Clicking the street walks there.
    root.addEventListener("click", (ev) => {
        if (busy || !(ev.target instanceof Element) || ev.target.closest("button, .page, .end, .bag, .top")) return;
        goal = { x: Math.max(60, Math.min(Width - 60, camera + ev.clientX / scale)) };
    });

    paint();
    requestAnimationFrame(frame);
    save();

    if (!gm.found.has("arrived")) {
        await during(async () => {
            await story.say("The stairs go on for much longer than they should.", "At the top there is a door, and past the door there is a street. It's night here too.");
            await showPage(isTouch
                ? "Tap where you want to go. Tap a point of light to go up to it."
                : "Walk with the arrow keys, or click where you want to go. Click a point of light to go up to it, or press ENTER beside it.");
            gm.found.add("arrived");
        });
    }

    return new Promise(() => { });
}
