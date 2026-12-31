// @ts-check

import { part } from "../gameManager.js";
import { hide, random, wantsToQuit } from "../programs.js";
import { sound } from "../sound.js";
import { simplify } from "../users.js";
import { findLetter } from "./letters.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

/** Five rows and five columns. C and K share a square. */
export const Square = ["ABCDE", "FGHIJ", "LMNOP", "QRSTU", "VWXYZ"];

/**
 * @param {GameManager} gm
 * @param {string} text
 */
async function wrong(gm, text) {
    sound.wrong();
    gm.note("wrong");
    await gm.addText(text);
}

const Tray = [
    { title: "the white envelope", note: `White: "I was not the first."` },
    { title: "the red envelope", note: `Red: "I was posted after the white one, but I was not the last."` },
    { title: "the green envelope", note: `Green: "The blue one was posted two places before me."` },
    { title: "the brown envelope", note: `Brown: "I was posted straight after the red one."` },
    { title: "the blue envelope", note: `Blue: (there is only a drawing of a cat)` },
];
const TrayOrder = ["blue", "white", "green", "red", "brown"];

/** @param {GameManager} gm */
export async function sort(gm) {
    if (gm.found.has("letter n14")) {
        await gm.addText("The tray is in order. It hums a little, the way people do when they're pleased.");
        return;
    }

    await gm.addText(`Five envelopes. The postmarks are smudged, but each one has a note on the back.

        ${Tray.map(({ note }) => note).join("\n")}`);

    const left = [...Tray];
    /** @type {string[]} */
    const order = [];
    const places = ["first", "second", "third", "fourth"];
    while (left.length > 1) {
        /** @type {{ title: string } | undefined} */
        const choice = await gm.select(`Which was posted ${places[order.length]}?`, left);
        if (!choice) return;
        order.push(choice.title.split(" ")[1]);
        left.splice(left.findIndex(({ title }) => title == choice.title), 1);
    }

    if (order.some((color, i) => color != TrayOrder[i])) {
        await wrong(gm, "The sorter thinks about it, and gives all five back to you.");
        return;
    }
    await gm.addText("The sorter swallows them one at a time. A sixth envelope comes out.");
    await findLetter(gm, "n14");
}

/** @param {GameManager} gm */
export async function pipes(gm) {
    if (gm.found.has("letter n13")) {
        await gm.addText("One knock. Then, after a while, another. It sounds full.");
        return;
    }

    for (const word of ["FEED", "THE", "CAT"]) {
        await gm.wait(1);
        sound.enter();
        await gm.addText([...word].map(letter => {
            const row = Square.findIndex(letters => letters.includes(letter));
            return `${row + 1} ${Square[row].indexOf(letter) + 1}`;
        }).join("   "));
    }
    await gm.addText("Then it stops, and waits, and begins again.");
}

/** @param {GameManager} gm */
export async function feed(gm) {
    if (gm.found.has("letter n13")) {
        await gm.addText("He looks at the bowl, and then at you. He has already eaten. He won't tell anyone.");
        return;
    }

    await gm.addText("You fill the bowl. There is a sound of something large getting up, and then a small cat walks in.");
    await gm.wait(2);
    await gm.addText("There is a piece of paper rolled up in his collar. The pipes have gone quiet.");
    await findLetter(gm, "n13");
}

/** @param {GameManager} gm */
export async function weigh(gm) {
    if (gm.found.has("letter n12")) {
        await gm.addText("The scale is having a lie down.");
        return;
    }

    const heavy = 1 + random(9);
    await gm.addText("Nine envelopes, numbered 1 to 9. One is heavier than the rest. You can weigh twice.");

    /** @param {string} side */
    const pan = async (side) => {
        const said = await gm.getInput(`Envelopes for the ${side} pan, such as 1 2, or quit`);
        return wantsToQuit(said) ? undefined : [...new Set(said.match(/[1-9]/g) ?? [])].map(Number);
    };

    for (let used = 0; used < 2;) {
        const left = await pan("left");
        if (!left) return;
        const right = await pan("right");
        if (!right) return;

        if (left.length == 0 || left.length != right.length || left.some(envelope => right.includes(envelope))) {
            await gm.addText("That won't tell you anything. Put the same number on each side, and no envelope on both. It doesn't count.");
            continue;
        }

        used += 1;
        await gm.wait(1);
        const side = left.includes(heavy) ? "The left side goes down." : right.includes(heavy) ? "The right side goes down." : "They balance.";
        await gm.addText(`${side}${used == 1 ? " One weighing left." : " The scale sighs and lies down."}`);
    }

    const guess = await gm.getInput("Which envelope is the heavy one?");
    if (guess.trim() != String(heavy)) {
        await wrong(gm, "It's an electricity bill. You put it back, and the nine of them shuffle themselves.");
        return;
    }
    await gm.addText("Two sheets of paper. The first one has writing on it.");
    await findLetter(gm, "n12");
}

/** @param {GameManager} gm */
export async function lamp(gm) {
    const message = "LOCKER 14 OPENS AT THE TIME THE CLOCK STOPPED";
    const max = 30;
    const target = 8 + random(max - 10);
    let position = 0;

    while (true) {
        const stopped = await gm.dial("The lamp clicks on. The blank sheet is under it.", position, max,
            (value) => hide(message, Math.abs(value - target)));
        if (stopped == undefined) return;
        if (stopped == target) break;

        position = stopped;
        await gm.addText("Something is there, but it's not clear enough to read.");
    }

    gm.found.add("lemon");
    await gm.addText(`${message}

        The room smells of lemons for a moment.`);
}

/** @param {GameManager} gm */
export async function locker(gm) {
    if (gm.found.has("letter n11")) {
        await gm.addText("Iris's locker. One coat hanger, still moving. The biscuits are where you left them.");
        return;
    }

    const said = simplify(await gm.getInput("Locker 14. The lock takes a time"));
    if (said == "") return;
    if (!/^0?452(am|pm)?$/.test(said)) {
        await wrong(gm, "It doesn't open. Something inside shifts its weight.");
        return;
    }
    await gm.addText("It opens. A coat hanger, half a packet of biscuits, a torch, and an envelope.");
    await findLetter(gm, "n11");
}

/** S is where the player goes in, G is the letter, C is only a chair, # is a shelf. */
export const Stacks = [
    "S.#...#.C",
    "#.#.#.#.#",
    "#...#...#",
    "#######.#",
    ".....#..#",
    ".###.#.##",
    ".#...#...",
    ".#.#####.",
    "G#.......",
];

/** @param {GameManager} gm */
export async function walk(gm) {
    const size = Stacks.length;
    const cells = Array.from({ length: size * size }, () => part("cell"));
    const map = part("map");
    map.append(...cells);
    const status = part("screen", "It's very quiet.");

    const stacks = part("text");
    stacks.append(
        part("", "You turn on the torch and go in. The # marks are shelves."),
        part("hint", "Arrow keys to walk, ESC to go back to the desk."),
        map, status,
    );

    let x = 0;
    let y = 0;
    const draw = () => cells.forEach((cell, i) => {
        const cx = i % size;
        const cy = Math.floor(i / size);
        const lit = Math.abs(cx - x) <= 1 && Math.abs(cy - y) <= 1;
        const thing = Stacks[cy][cx];
        cell.textContent = !lit ? "\u00a0" : thing == "G" ? "?" : thing == "C" ? "h" : thing == "S" ? "." : thing;
        cell.classList.toggle("selected", cx == x && cy == y);
    });
    draw();

    const reached = await gm.control(stacks, (key, /** @type {(reached: boolean) => void} */ finish) => {
        if (key == "Escape") finish(false);

        const nx = x + (key == "ArrowRight" ? 1 : key == "ArrowLeft" ? -1 : 0);
        const ny = y + (key == "ArrowDown" ? 1 : key == "ArrowUp" ? -1 : 0);
        const next = Stacks[ny]?.[nx];
        if (!next || next == "#" || (nx == x && ny == y)) return;

        x = nx;
        y = ny;
        draw();
        status.textContent = next == "C" ? "A chair, facing the shelf. You leave it where it is." : "It's very quiet.";
        if (next == "G") finish(true);
    }, ["ArrowUp", "ArrowLeft", "ArrowRight", "ArrowDown", "Escape"]);

    if (!reached) return;
    if (gm.found.has("letter n10")) {
        await gm.addText("There is a clean square in the dust where the letter was.");
        return;
    }
    await gm.addText("The last shelf. There is one envelope on it, and no dust on the envelope.");
    await findLetter(gm, "n10");
}

/** What the other floors send back. None of these are clues. */
const Floors = {
    b: "The capsule goes up, turns round, and lands on your desk. It's warm.",
    1: `"MAIL ROOM. We only send things down. Please don't send things up. It upsets the new ones."`,
    2: `"CAFETERIA. Tomorrow's soup is coffee."`,
    3: `"PERSONNEL. We have no record of a night clerk. We have no record of a night."`,
    4: `"RECORDS. You have a lovely voice. We've got four hours of it."`,
    6: "Your own capsule comes back. Somebody has polished it.",
    7: `"ROOF. No roof."`,
};

/** @param {GameManager} gm */
export async function tube(gm) {
    const floor = simplify(await gm.getInput("Send a capsule to which floor?")).replace(/^floor/, "");
    if (floor == "") return;

    await gm.addText("Thoomp.");
    await gm.wait(3);

    if (floor == "5") {
        if (gm.found.has("letter n9")) {
            await gm.addText(`"Still here. Still typing. I can hear you from up here, and I find it very soothing. E."`);
            return;
        }
        await gm.addText(`The capsule comes back with an envelope in it, and a note in very neat handwriting.

            "She said somebody would come for this. You took your time. Or I did. E."`);
        await findLetter(gm, "n9");
    } else {
        await gm.addText(Floors[/** @type {keyof typeof Floors} */ (floor)] ?? "The capsule doesn't come back. After a while you hear it land, a long way down.");
    }
}

/** @param {GameManager} gm */
export async function stamp(gm) {
    if (gm.found.has("letter n8")) {
        await gm.addText("FEB 29 2032. You stamp the back of your hand with it. Everybody does.");
        return;
    }

    const date = simplify(await gm.getInput("Set the stamp to which month and day?"));
    if (date == "") return;
    if (!/^((february|feb|0?2)29(th)?|29(th)?(of)?(february|feb))(2032|1972)?$/.test(date)) {
        await wrong(gm, "The stamp stays locked. That was somebody's birthday, just not his.");
        return;
    }
    await gm.addText("The stamp lifts up. There is an envelope folded very small underneath.");
    await findLetter(gm, "n8");
}

const LedgerNotes = `The clerks before Iris signed in at the front, but not in order.

    Abel, 31 nights. "Nobody to show me where anything is."
    Cole, 12 nights. "I trained the one who came next. Quick learner."
    Dora, 8 nights. "Found Abel's glasses at the back of the desk."
    Wynn, 27 nights. "Not the first, and I don't suppose I'll be the last."

    Somebody has added at the bottom:
    "Cole never met Dora."`;

/** @param {GameManager} gm */
export async function ledger(gm) {
    await gm.addText(LedgerNotes);
    if (gm.found.has("letter n7")) {
        await gm.addText(`In order: Abel, Cole, Wynn, Dora. Then ${gm.ending == "go" ? "a line with nothing on it" : "Iris"}.
            The next line has already been ruled, in pencil. It's about as long as your name.`);
        return;
    }

    const order = simplify(await gm.getInput("Write the four names in order, first to last"));
    if (order == "") return;
    if (order.replace(/and|then/g, "") != "abelcolewynndora") {
        await wrong(gm, "The ink fades as you look at it. That isn't how it went.");
        return;
    }
    await gm.addText("The ink stays. Two pages that were stuck together come apart.");
    await findLetter(gm, "n7");
}

/** @param {GameManager} gm */
export async function vault(gm) {
    if (gm.found.has("letter n6")) {
        await gm.addText("The vault is open. It's empty now. It looks bigger from the inside.");
        return;
    }

    const numbers = [];
    for (const place of ["First", "Second", "Third"]) {
        const number = await gm.dial(`${place} number`, 0, 40, String);
        if (number == undefined) return;
        numbers.push(number);
    }

    if (numbers.join(" ") != "31 12 8") {
        await wrong(gm, `${numbers.join(", ")}. The vault doesn't open. You have the feeling it's embarrassed for you.`);
        return;
    }
    await gm.addText("The door is a foot thick, and it swings open like a cupboard.\nTwo envelopes. One of them has nothing on the front.");
    await findLetter(gm, "n6");
}

/** Going up, these are reversed and swapped. */
const StepsDown = ["left", "left", "right", "left", "right"];
const StepsUp = [...StepsDown].reverse().map(turn => turn == "left" ? "right" : "left");

/** @param {GameManager} gm */
export async function sit(gm) {
    await gm.addText("You sit down in the chair. It's still warm.");
    await gm.wait(2);
    await gm.addText("Footsteps, a long way above you, coming down the stairs.");
    for (const turn of StepsDown) {
        await gm.wait(1);
        sound.wait();
        await gm.addText(`They turn ${turn}.`);
    }
    await gm.wait(2);
    await gm.addText("They stop on the other side of the door. They don't come in. They never do.");

    if (!gm.found.has("letter n5")) {
        await gm.addText("There is something taped to the bottom of the chair.");
        await findLetter(gm, "n5");
    }
}

/** @param {GameManager} gm */
export async function stairs(gm) {
    const turns = [];
    for (let landing = 1; landing <= StepsUp.length; landing++) {
        const choice = await gm.select(`Landing ${landing}. The stairs go both ways.`, [
            { title: "Turn left", turn: "left" },
            { title: "Turn right", turn: "right" },
        ]);
        if (!choice) return;
        turns.push(choice.turn);
    }

    if (turns.join() != StepsUp.join()) {
        await wrong(gm, "You open the door at the top. It's the basement. The cat looks up, and then down again.");
        return;
    }
    await gm.addText("You open the door at the top. A small landing, one window, and a cup of coffee that is still hot.");
    if (gm.found.has("letter dora")) await gm.addText("Nobody is here just now. The window is still here.");
    else await findLetter(gm, "dora");
}

const Font = {
    W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
    A: [".#.", "#.#", "###", "#.#", "#.#"],
    I: ["###", ".#.", ".#.", ".#.", "###"],
    T: ["###", ".#.", ".#.", ".#.", ".#."],
};

/** The hotel. The dark windows spell a word. */
export const hotel = () => {
    const rows = Array.from({ length: 5 }, (_, row) => `.${[..."WAIT"]
        .map(letter => Font[/** @type {keyof typeof Font} */ (letter)][row]).join(".")}.`);
    const all = ".".repeat(rows[0].length);
    return [all, ...rows, all]
        .map(row => `|${[...row].map(mark => mark == "#" ? "\u00a0\u00a0" : "[]").join("")}|`)
        .join("\n");
};

/** @param {GameManager} gm */
export async function window(gm) {
    await gm.addText(`The hotel across the road.\n\n${hotel()}`);
    if (gm.found.has("letter n4")) {
        await gm.addText("It still says WAIT. In one of the lit windows, somebody waves. You wave back.");
        return;
    }

    const said = simplify(await gm.getInput("What does it say?"));
    if (said == "") return;
    if (said != "wait") {
        await wrong(gm, "The window stays shut. The hotel doesn't change.");
        return;
    }
    await gm.addText("The window slides up an inch, and an envelope drops out of the frame.");
    await findLetter(gm, "n4");
}

/** @param {GameManager} gm */
export async function drawer(gm) {
    if (gm.found.has("letter n3")) {
        await gm.addText("The bottom drawer. A lemon, and five pencils, worn down to different lengths.");
        return;
    }

    const tries = 8;
    const digits = ["1", "2", "3", "4", "5", "6"];
    const code = Array.from({ length: 4 }, () => digits.splice(random(digits.length), 1)[0]);
    await gm.addText(`A lock with four digits, from 1 to 6, none of them twice. It takes ${tries} tries before it changes.
        A click is a right digit in the right place. A tick is a right digit in the wrong place.`);

    for (let used = 0; used < tries;) {
        const said = await gm.getInput("Four digits, or quit");
        if (wantsToQuit(said)) return;
        const guess = said.replace(/\s/g, "");
        if (!/^[1-6]{4}$/.test(guess) || new Set(guess).size < 4) {
            await gm.addText("Four different digits, from 1 to 6. That one doesn't count.");
            continue;
        }

        used += 1;
        const clicks = [...guess].filter((digit, i) => digit == code[i]).length;
        const ticks = [...guess].filter(digit => code.includes(digit)).length - clicks;
        if (clicks == 4) {
            await gm.addText("Four clicks. The drawer slides open on its own.");
            await findLetter(gm, "n3");
            return;
        }
        await gm.addText(`${guess}: ${clicks} ${clicks == 1 ? "click" : "clicks"}, ${ticks} ${ticks == 1 ? "tick" : "ticks"}. Tries left: ${tries - used}`);
    }
    await wrong(gm, `It was ${code.join("")}. You hear the lock choose something else.`);
}

/** @param {GameManager} gm */
export async function address(gm) {
    if (gm.found.has("letter n2")) {
        await gm.addText("Iris Pell\nThe night desk, Dead Letter Office\nNight one\n\nIt's in your handwriting.");
        return;
    }

    await gm.addText("The envelope from the vault. Three lines are ruled on the front.");
    const who = simplify(await gm.getInput("Who is it for?"));
    if (who == "") return;
    const where = simplify(await gm.getInput("Where is she? (or he, or they, or you)"));
    const when = simplify(await gm.getInput("Which night?"));

    const right = who.includes("iris")
        && /desk|basement|office|deadletter|chair|tray|downstairs/.test(where)
        && /^(the|her|iriss?)*(first|1st|(night)?(one|1))(night|shift)?$/.test(when);
    if (!right) {
        await wrong(gm, "The ink sinks into the paper and is gone. That isn't where it goes.");
        return;
    }

    await gm.addText("The ink stays. It looks as though it has been there for years.");
    await gm.wait(2);
    await gm.addText("There is a second envelope stuck to the back of it. It has your name on.");
    await findLetter(gm, "n2");
    await gm.addText("The first envelope has an address now. It's still empty.");
}

/** @param {GameManager} gm */
export async function write(gm) {
    if (gm.ending) {
        await gm.addText("There is no paper left. You used the last sheet.");
        return;
    }

    await gm.addText(`A clean sheet of paper. Letter twenty-one.

        Somewhere, it is her first night. She has her coat on.
        She has just typed three words into this machine. IS ANYBODY THERE`);
    const said = (await gm.getInput("What do you say to her?")).trim();
    if (said == "") {
        await gm.addText("You put the pencil down again. She can wait. It's still her first night.");
        return;
    }

    const choice = await gm.select("There is room for one more line.", [
        { title: "Ask her to stay", ending: "stay" },
        { title: "Tell her to go home", ending: "go" },
    ]);
    if (!choice) return;

    gm.answer = said;
    gm.ending = choice.ending;
    await gm.addText("You sign it, and put it in the tube. It goes down. You didn't know there was a down.");
    await gm.wait(5);
    sound.ring();
    await gm.wait(2);
    await findLetter(gm, "n1");
    await gm.wait(6);

    const stayed = choice.ending == "stay";
    await gm.addText(`LETTER 21: DELIVERED

        Night clerks:
        Abel
        Cole
        Wynn
        Dora
        ${stayed ? "Iris Pell\n        " : ""}${gm.name}`);
    await gm.wait(3);
    gm.found.add("ending");
    await gm.addText(stayed
        ? "The writing on the wall over the desk is dark enough to read now.\nThere is a light at the top of the stairs. You may leave when you like."
        : "The wall over the desk is clean. The other letters are very light in your hand.\nThere is a light at the top of the stairs. You may leave when you like.");
}
