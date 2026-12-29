// @ts-check

import { findLetter } from "./letters.js";
import { Square } from "./puzzles.js";
import { checkReturns } from "./returns.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

/**
 * The first text whose `needs` is in gm.found.
 * @param {GameManager} gm
 * @param {{ needs?: string, text: string }[]} stages Latest first.
 */
const latest = (gm, stages) => stages.find(({ needs }) => !needs || gm.found.has(needs))?.text ?? "";

/** @param {GameManager} gm */
const Wall = (gm) => {
    if (gm.ending == "stay") return `Over the desk, in pencil, in Iris's handwriting: "${gm.answer}"`;
    if (gm.ending == "go") return "Over the desk there is nothing at all. The paint is very clean.";
    return "Over the desk, somebody has written a line in pencil. It's too faint to read. You would swear it was fainter yesterday.";
};

const Poster = `There is also a poster. KNOCK BACK: IT'S ONLY POLITE.

    \u00a0  1 2 3 4 5
    ${Square.map((row, i) => `${i + 1}  ${[...row].join(" ")}`).join("\n")}

    (K uses the same square as C.)`;

/**
 * Things in the room. Most of them are only there.
 * @type {{ title: string, look: (gm: GameManager) => string | Promise<void> }[]}
 */
const Things = [
    {
        title: "the desk",
        look: (gm) => latest(gm, [
            { needs: "ending", text: "Your desk. A machine, a tray, a cup. Someone has sharpened all the pencils." },
            { needs: "letter n6", text: "The machine, the tray, and an envelope with nothing on the front. You keep putting it down somewhere else. It keeps being in the middle of the desk." },
            { text: "A machine, a tray, a scale, nine envelopes, and a ring where a cup used to be." },
        ]),
    },
    { title: "the wall", look: (gm) => `${Wall(gm)}\n\n${Poster}` },
    {
        title: "the clock",
        look: (gm) => gm.found.has("ending")
            ? "It's going. It says 5:00. The night shift is over."
            : "It stopped at 4:52. Somebody dusts it.",
    },
    {
        title: "the calendar",
        look: async (gm) => {
            if (gm.found.has("read operator") && !gm.found.has("letter operator")) {
                await gm.addText("You look behind the calendar. There is a letter pinned there, brown at the edges.");
                await findLetter(gm, "operator");
                await checkReturns(gm);
                return;
            }
            await gm.addText("2032. The picture is a lighthouse. It's the same lighthouse every month, but the light is a little closer each time.");
        },
    },
    {
        title: "the elevator",
        look: () => `OUT OF ORDER. The doors are open, and the light inside is on.

            The buttons say:   B   1   2   3   4   6   7

            There is a cane leaning in the corner.`,
    },
    {
        title: "the chair",
        look: (gm) => latest(gm, [
            { needs: "ending", text: "It's yours. It fits you very well. It always did." },
            { needs: "letter n5", text: "It's warm. There's a bit of tape on the bottom. It creaks when you look away." },
            { text: "An ordinary chair, pulled out a little from the desk, as if someone had just stood up. You have been standing this whole time." },
        ]),
    },
    {
        title: "the coat hook",
        look: (gm) => gm.ending == "go"
            ? "Empty. The hook is still shiny. Nobody ever hung anything on it."
            : "A label over it says IRIS. There is cat hair on the wall underneath.",
    },
    {
        title: "the door",
        look: () => "It opens inward. There are marks on the floor from it opening outward.",
    },
];

/** @param {GameManager} gm */
export async function look(gm) {
    const thing = await gm.select("The room is small and very tidy. What do you look at?", Things);
    if (!thing) return;
    const seen = await thing.look(gm);
    if (seen) await gm.addText(seen);
}

// Nothing below this line is a clue.

/** @param {GameManager} gm */
export async function cat(gm) {
    await gm.addText(latest(gm, [
        { needs: "ending", text: gm.ending == "go"
            ? "Postage is asleep by the door, facing it. He has been there for some time."
            : "Postage is asleep on a good coat. It wasn't here a minute ago." },
        { needs: "letter dora", text: "He's sitting at the bottom of the stairs, looking up. His tail is going." },
        { needs: "letter n7", text: "He's asleep on the ledger. When you move him he is much heavier than nine envelopes." },
        { needs: "letter n10", text: "He's watching the tube. He has been watching it since you sent something up. He's very patient." },
        { needs: "letter n13", text: "Postage lets you touch the top of his head, once. He is purring. So are the pipes." },
        { text: "There is an empty bowl on the floor that says POSTAGE. Something under the desk is looking at you." },
    ]));
}

/** @param {GameManager} gm */
export async function coffee(gm) {
    const cup = await gm.select("The machine in the corridor. Everything is free, and has been since 1957.", [
        { title: "Coffee", text: "It gives you two. You only pressed it once." },
        { title: "Tea", text: "It gives you coffee, and apologizes in very small print." },
        { title: "Soup", text: "It's coffee, with a spoon." },
        { title: "The button with no label", text: `It hums for a long time. A paper cup drops down, empty, with "${gm.name}" written on the side.` },
    ]);
    if (!cup) return;
    await gm.wait(2);
    await gm.addText(cup.text);
}

const LostThings = [
    { title: "a brown hat", text: `The label inside says "If found, return to the Norwood Diner. He'll be in."` },
    { title: "one glove", text: "It's a left one. The tag says it was handed in by the other glove." },
    { title: "a jar of honey", text: "Ashby, 1907. You try a little. It's still good." },
    { title: "a television", text: "The cord is wrapped around it. It's showing a small room and somebody's back. You decide not to turn around." },
    { title: "an umbrella", text: "It's wet. It's been in here for eleven years." },
    { title: "a set of keys", text: "They're yours. You check your pocket, and yours are still there. You put these ones back." },
    { title: "a box of slides, unlabeled", text: "Twenty-four pictures of an empty field. In the last one, it's a different time of day, and the grass is flat in one place." },
];

/** @param {GameManager} gm */
export async function lost(gm) {
    const thing = await gm.select("LOST PROPERTY. Please take only what is yours.", LostThings);
    if (thing) await gm.addText(thing.text);
}
