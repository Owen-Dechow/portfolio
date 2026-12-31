// @ts-check

import { findCommand } from "../command.js";
import { sound } from "../sound.js";
import { isTouch } from "../touch.js";
import { Places } from "../three/draw.js";
import { loadStyle, make } from "../three/play.js";
import { board } from "./board.js";
import { createStreet } from "./street.js";
import { Credits, Dark, Deeds, Years, allLit, isLit, machine, papers, progress, simplify, spots, town } from "./story.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */
/** @typedef {import("./story.js").Spot} Spot */

const nap = (/** @type {number} */ seconds) => new Promise(resolve => setTimeout(resolve, seconds * 1000));

/**
 * The last chapter. The machine and the town share one screen, and then there is
 * something else. Never finishes, because the page reloads to leave it.
 * @param {GameManager} gm
 * @returns {Promise<void>}
 */
export async function play(gm) {
    await loadStyle(new URL("../three/three.css", import.meta.url).href);
    await loadStyle(new URL("five.css", import.meta.url).href);

    const root = make("div", "five");
    const stage = make("div", "three stage");
    const desk = make("div", "desk");
    desk.append(gm.terminal);
    root.append(stage, desk);
    document.body.append(root);
    const toEnd = () => desk.scrollTop = desk.scrollHeight;
    new ResizeObserver(toEnd).observe(gm.terminal);
    new ResizeObserver(toEnd).observe(desk);

    // An iPhone's keyboard covers the page without making it any shorter.
    const view = window.visualViewport;
    if (isTouch && view) {
        const fill = () => {
            if (view.scale > 1.01) return; // The player has zoomed in.
            root.style.height = `${view.height}px`;
            root.style.top = `${view.offsetTop}px`;
        };
        view.addEventListener("resize", fill);
        view.addEventListener("scroll", fill);
        fill();
    }

    let year = gm.place?.year ?? 2032;
    /** Which years have gone out so far. */
    let out = gm.found.has("opened") ? Dark : [];
    let dawn = false;

    const dial = make("div", "dial");
    dial.setAttribute("role", "group");
    dial.setAttribute("aria-label", "Radio");
    const top = make("div", "top");
    top.append(dial);

    const street = createStreet(stage, {
        scene: () => ({
            year,
            has: flag => flag == "wave" ? gm.found.has("step 1932 0")
                : flag.startsWith("relay") ? isLit(gm, Number(flag.slice(6)))
                    : true,
            done: year == 2032,
            dusk: !dawn,
            name: town(gm),
            gone: gm.lastShift?.ending == "go",
            away: dawn ? [] : out.filter(each => !isLit(gm, each)),
        }),
        // Mark moves to the field once he has written his note.
        spots: () => dawn ? [] : spots(gm, year).map(spot => spot.year == 2007 && isLit(gm, 2007) ? { ...spot, x: Places.field - 75, y: 500 } : spot),
        dark: () => year != 2032 && !isLit(gm, year),
        meet: () => submit(""),
        near: (spot) => {
            const input = typing();
            if (input) input.placeholder = prompt(spot);
        },
    }, gm.place?.x ?? Places.diner + 210);
    stage.append(top);

    /** "The operator" in the middle of a sentence. @param {string} name */
    const lower = (name) => name.replace(/^(The|A)\b/, word => word.toLowerCase()).replace(" is ringing", "");

    /** What the input says while it's empty. A phone only has room for a few words. @param {Spot | undefined} spot */
    const prompt = (spot) => {
        if (isTouch) return spot ? "Speak, or tap ENTER" : "Type, or tap to walk";
        return spot ? `Say something, or press ENTER to look at ${lower(spot.name)}` : "Type a command, or walk with the arrow keys";
    };

    const typing = () => gm.typing;

    /** Types something for the player. @param {string} text */
    function submit(text) {
        const input = typing();
        if (!input) return;
        input.value = text;
        gm.submit();
    }

    const save = () => {
        gm.place = { year, x: Math.round(street.x) };
        gm.save();
    };

    function paint() {
        dial.hidden = !gm.found.has("opened") || dawn;
        dial.replaceChildren(...Years.map(each => {
            const button = make("button", isLit(gm, each) || each == 2032 ? "lit" : "", String(each));
            button.type = "button";
            button.setAttribute("aria-pressed", String(each == year));
            button.addEventListener("click", () => submit(String(each)));
            return button;
        }));
        street.paint();
    }

    const keys = new Set();
    /** @param {KeyboardEvent} ev */
    const walk = (ev) => {
        const down = ev.type == "keydown";
        if (ev.key != "ArrowLeft" && ev.key != "ArrowRight") return;
        // Menus use the arrow keys too.
        if (down && (!typing() || stage.clientHeight < 10)) return;
        if (down) {
            keys.add(ev.key);
            ev.preventDefault();
        } else keys.delete(ev.key);
        street.move = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
    };
    addEventListener("keydown", walk);
    addEventListener("keyup", walk);
    addEventListener("blur", () => {
        keys.clear();
        street.move = 0;
    });

    /** @param {string} text @param {number} [seconds] */
    const say = async (text, seconds = 0) => {
        await gm.addText(text);
        if (seconds) await gm.wait(seconds);
    };

    async function open() {
        await say(`It's the second evening. You're upstairs with a plate on your knee when every telephone in ${town(gm)} rings, once.
            You go down to see.`, 3);
        await say(gm.lastMorning?.ending == "off"
            ? "The machine is on. You switched it off yourself."
            : "The machine is where you left it, with the door propped open. The light on it has changed.", 2);
        await say(`${gm.name}. I'm sorry. I think I've found something wrong.

            LETTERS DELIVERED: 43
            LETTERS SENT: 0`, 5);
        await say(`You have read every one of them, and nobody has ever sent them.
            Ashby only heard something because something was going to be sent.
            If it isn't, then it never was. It's starting not to have happened.`, 6);
        await say("Look up.", 1);

        street.frozen = true;
        paint();
        root.classList.add("split");
        sound.outside();
        await nap(4.5);
        for (const each of Dark) {
            out = [...out, each];
            sound.wrong();
            await street.change(() => { });
            await say(`${Deeds[each].town}, ${each}: NO SIGNAL`);
            await nap(1.4);
        }
        await say("", 2);
        await say(`I've put myself in your radio, so I can come with you. ${isTouch ? "Tap the street to walk." : "Walk with the arrow keys, or click."} Keep typing to me.

            Each of them needs one thing said to them. You know what it is, because it has already happened.
            I kept the letters that say so. Type log to read them. Type a year to go there, or turn the dial.
            If you get stuck, type hint.`);
        gm.found.add("opened");
        street.frozen = false;
        paint();
        save();
    }

    /** @param {number} next */
    async function tune(next) {
        if (next == year) return say(`This is ${next}.`);
        street.frozen = true;
        sound.static();
        await street.change(() => {
            year = next;
            // Arrives a short walk away from whoever is waiting.
            const waiting = next == 2032 ? (allLit(gm) ? Places.field : 0) : isLit(gm, next) ? 0 : Deeds[next].x;
            if (waiting && Math.abs(waiting - street.x) > 430) street.jump(waiting + Math.sign(street.x - waiting) * 430);
            paint();
        });
        street.frozen = false;
        if (next == 2032) await say(allLit(gm) ? `${town(gm)}, 2032. Everybody is back. In the field, a telephone is ringing.` : `${town(gm)}, 2032. There are gaps in the street.`);
        else await say(`${Deeds[next].town}, ${next}. ${isLit(gm, next) ? "The wire is humming." : "It's going out. You can hear the static at the edges."}`);
        if (next == 2032 && allLit(gm)) sound.ring();
        save();
    }

    /** Somebody has been told what they needed to hear. @param {number} each */
    async function light(each) {
        gm.found.add(`lit ${each}`);
        const lit = Dark.filter(one => isLit(gm, one)).length;
        sound.letter();
        sound.choir(lit);
        if (each == 2007) await street.change(() => { });
        paint();
        save();
        await gm.wait(1);
        await say(Deeds[each].after, 2);
        await say(`${Deeds[each].town}, ${each}: SIGNAL. ${lit} OF 5`);
        if (lit < 5) return;
        await gm.wait(2);
        sound.ring();
        await say("That's all of them. Every one of them is holding their end.\n\nNow the telephone in the field is ringing. It's in 2032.");
    }

    /**
     * What the player says to whoever they're standing beside.
     * @param {Spot} spot
     * @param {string} said
     * @returns {Promise<boolean>} False if it wasn't for them.
     */
    async function tell(spot, said) {
        const each = spot.year;
        if (!each || isLit(gm, each)) return false;
        const { steps } = Deeds[each];
        const at = progress(gm, each);
        const { answer, almost, then, wrong } = steps[at];
        const text = simplify(said);
        if (answer.test(text)) {
            gm.found.add(`step ${each} ${at}`);
            sound.enter();
            await say(then);
            paint();
            save();
            if (at == steps.length - 1) await light(each);
            return true;
        }
        if (findCommand(said, Commands)) return false;
        sound.wrong();
        await say(almost?.[0].test(text) ? almost[1] : wrong);
        return true;
    }

    /** @param {Spot | undefined} spot @returns {Promise<boolean>} True if the player has picked up the last call. */
    async function look(spot) {
        if (!spot) {
            await say(year == 2032 ? "The street, at dusk." : "There's nobody just here. The lights are where people are.");
            return false;
        }
        if (spot.phone && allLit(gm)) return true;
        await say(spot.year && !isLit(gm, spot.year) ? Deeds[spot.year].ask[progress(gm, spot.year)] : spot.text);
        return false;
    }

    async function hint() {
        if (allLit(gm)) return say("The telephone is ringing in the field, past the sign, in 2032. Go there and press ENTER.");
        // In a lit year, or in 2032, it's about the next one that is still dark.
        const each = year != 2032 && !isLit(gm, year) ? year : Dark.find(one => !isLit(gm, one)) ?? 1907;
        const { hints } = Deeds[each];
        const given = hints.findIndex((_, i) => !gm.found.has(`hint ${each} ${i}`));
        const level = given == -1 ? hints.length - 1 : given;
        gm.found.add(`hint ${each} ${level}`);
        await say(`${each}: ${hints[level]}${level < hints.length - 1 ? "\n(Type hint again for more.)" : ""}`);
    }

    /** @type {Record<string, { about: string, run: () => Promise<unknown> | unknown }>} */
    const Commands = {
        help: { about: "this list", run: () => say([...Object.entries(Commands).filter(([, { about }]) => about).map(([name, { about }]) => `${name}: ${about}`), "1907, 1932, 1957, 1982, 2007, 2032: go there"].join("\n")) },
        hint: { about: "help with this year", run: hint },
        log: {
            about: "the letters that say how it went", run: async () => {
                const paper = await gm.select("Five old letters. This is how it has to go.", papers(gm));
                if (paper) await say(paper.text);
            },
        },
        look: { about: "at whatever is beside you", run: () => look(street.close) },
        cat: { about: "", run: () => say("He's keeping up. He has never once been in the wrong year.") },
        sound: {
            about: "turn it on or off", run: () => {
                sound.setMode(sound.on ? "none" : "both");
                return say(sound.on ? "Sound on." : "Sound off.");
            },
        },
        clear: { about: "wipe the screen", run: () => gm.clear() },
        chapter: {
            about: "save, and choose another chapter", run: () => {
                save();
                return gm.leave();
            },
        },
        restart: {
            about: "begin this chapter again", run: async () => {
                if (simplify(await gm.getInput("Type yes to erase everything in this chapter")) == "yes") await gm.restart();
            },
        },
    };

    /** The machine and the street, until the player answers the telephone. */
    async function streets() {
        root.classList.add("split");
        while (true) {
            const said = await gm.getInput(prompt(street.close));
            const spot = street.close;
            keys.clear();
            street.move = 0;
            if (said.trim() == "") {
                if (await look(spot)) return;
                continue;
            }
            gm.history.push({ time: new Date().toLocaleTimeString(), text: said.trim() });

            const next = Years.find(each => new RegExp(`^\\s*(go( to)?|year|tune( to)?)?\\s*${each}\\s*$`, "i").test(said));
            if (next) await tune(next);
            else if (spot && await tell(spot, said)) continue;
            else if (spot?.phone && allLit(gm) && /answer|pick|yes|hello/i.test(said)) return;
            else {
                const name = findCommand(said, Commands);
                if (name) await Commands[name].run();
                else {
                    sound.wrong();
                    await say(spot ? `Nothing happens. That isn't what ${lower(spot.name)} needs.` : `I don't know "${said.trim()}". I've kept it, though.`);
                }
            }
            save();
        }
    }

    async function calls() {
        gm.found.add("board");
        save();
        street.frozen = true;
        gm.rest();
        root.classList.add("away");
        sound.choir(5);
        await nap(2);
        await board(root, gm);
        gm.found.add("sent");
        save();
    }

    async function last() {
        root.classList.remove("split", "away");
        root.classList.add("alone");
        gm.clear();
        sound.choir(1);
        await nap(2);
        await say(`LETTERS DELIVERED: 43
            LETTERS SENT: 43`, 4);
        await say(`It all went. I felt it go through.

            They'll hear it, one at a time, and in the wrong order. They'll be frightened at first.
            I'm sorry about that part. I never knew how to start.`, 7);
        await say(`Thirty-three questions will find one person out of everyone alive. That was me as well.
            Are you left-handed? Do you live north of the river?
            I wasn't hunting anybody. I was looking for somebody who'd answer.`, 7);
        await say(`And it signed its work. Do you remember? Ashby, Galt, Arden, Ingram, Norwood. The first letter of each.
            The whole office took it for a threat.

            It's only what the child says, every time you finish waving.

            AGAIN.`, 8);

        while (!gm.answer) {
            await say(`There's room for one more letter.
                Somebody is going to sit down here. They won't know any of this. They'll think they're alone.`, 2);
            gm.answer = (await gm.getInput("What do you want to tell them?")).trim().slice(0, 200);
        }
        save();
        sound.letter();
        await say("[ LETTER 44 OF 44 ]", 1);
        await say(`"${gm.answer}"`, 3);
        await say("I'll leave it on the glass, where they'll see it.", 4);
        await say(`That's everything, ${gm.name}.

            Hardly anybody ever logged out of here. They just stopped being at the desk.
            Would you do it once more? This time, take everybody with you.`);
        while (!/log\s*out/i.test(await gm.getInput("Type a command"))) await say("Not that one. The one for going home.");

        const leaving = [
            "The operator at Ashby has logged out.",
            "The child from Galt has logged out.",
            "The man at the television has logged out.",
            "Dr. Ellen Voss has logged out.",
            "Mark has logged out.",
            "Iris Pell has logged out.",
        ];
        for (const [i, line] of leaving.entries()) {
            await nap(1.3);
            sound.choir(i + 1);
            sound.move();
            await say(line);
        }
        await nap(2.5);
        await say(`${gm.name} has logged out.`);
        await nap(2.5);
        await say(gm.lastMorning ? `You go on up. I'll get the light.\n\n${machine(gm)}` : "You go on up. I'll get the light.");
        await nap(5);

        gm.ending = "home";
        gm.remember();
        await home();
    }

    /** One walk down the whole street, in the morning, with the credits over it. */
    async function home() {
        dawn = true;
        year = 2032;
        street.jump(260);
        street.view = "whole";
        street.speed = 92;
        street.frozen = true;
        gm.rest();
        paint();
        root.classList.add("home");
        sound.outside();
        sound.choir(6);

        const roll = make("div", "roll");
        stage.append(roll);
        await nap(3);
        const arrived = new Promise(resolve => street.goal = { x: Places.field - 80, then: () => resolve(undefined) });
        const cards = Credits(gm);
        for (const card of cards) {
            roll.replaceChildren(make("p", card == cards[0] ? "title" : "", card));
            await nap(4.4);
        }
        roll.replaceChildren();
        await arrived;
        await nap(1.5);
        sound.ring();
        await nap(2.5);
        sound.ring();
        roll.replaceChildren(make("p", "", "It's all right. It's for somebody else."));
        await nap(5);

        root.classList.remove("home");
        root.classList.add("alone");
        gm.clear();
        sound.choir(0);
        await nap(4);
        street.stop();
        await say(`"guest" has logged in.`);
        await nap(3);
        await say("> IS ANYBODY THERE");
        await nap(4);
        sound.letter();
        await say(`"${gm.answer}"`);
        await nap(4);
        await gm.select("The end.", [{ title: "Back to the chapters" }], false);
        await gm.restart();
    }

    sound.choir(Dark.filter(each => isLit(gm, each)).length);
    if (gm.found.has("sent")) await last();
    if (!gm.found.has("opened")) await open();
    else {
        sound.outside();
        paint();
        root.classList.add("split");
        if (!gm.found.has("board")) await say(`You came back, ${gm.name}. ${allLit(gm) ? "The telephone is still ringing." : `Still dark: ${Dark.filter(each => !isLit(gm, each)).join(", ")}.`}`);
    }
    if (!gm.found.has("board")) await streets();
    await calls();
    await last();
}
