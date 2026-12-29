// @ts-check

import { Commands } from "./cmds.js";
import { findLetter } from "./letters.js";
import { Commands as CommandsTwo } from "./two/cmds.js";
import { findLetter as findLetterTwo } from "./two/letters.js";
import { afterCommand as afterCommandTwo, whenIdle as whenIdleTwo } from "./two/visitors.js";
import { Commands as CommandsFour } from "./four/cmds.js";
import { findLetter as findLetterFour } from "./four/letters.js";
import { whenIdle as whenIdleFour } from "./four/room.js";
import { play as playFive } from "./five/play.js";
import { play } from "./three/play.js";
import { Users } from "./users.js";
import { afterCommand, whenIdle } from "./visitors.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * `begin` runs in a new game and `resume` in a saved one. A chapter with `play`
 * leaves the machine and takes over the page, so it has no commands.
 * @typedef {{
 *     number: number,
 *     title: string,
 *     commands: import("./command.js").Command[],
 *     users: (gm: GameManager) => import("./users.js").User[],
 *     begin: (gm: GameManager) => Promise<void>,
 *     resume: (gm: GameManager) => Promise<void>,
 *     afterCommand: (gm: GameManager) => Promise<void>,
 *     whenIdle: (gm: GameManager) => void,
 *     play?: (gm: GameManager) => Promise<void>,
 * }} Chapter
 */

/** @type {Chapter[]} */
const Chapters = [
    {
        number: 1,
        title: "Chapter One: A Signal, Buried in Static",
        commands: Commands,
        users: Users,
        begin: async (gm) => {
            await findLetter(gm, "first");
            await gm.addText("This machine answers to typed words. Type help to see the ones it admits to.\nIf you get stuck, type hint.");
        },
        resume: async (gm) => {
            await gm.addText(`You came back, ${gm.name}.`);
        },
        afterCommand,
        whenIdle,
    },
    {
        number: 2,
        title: "Chapter Two: Dead Letters",
        commands: CommandsTwo,
        users: () => [{ id: "clerk", name: "the night clerk", year: 2032, privilege: 0, passwords: [] }],
        begin: async (gm) => {
            await gm.addText(`DEAD LETTER OFFICE
                Basement. Night shift.
                Clerk on duty: ${gm.name}

                There is a letter on the keyboard.`);
            await gm.wait(2);
            await findLetterTwo(gm, "n15");
            await gm.addText("Type help to see what the night clerk can do.\nIf you get stuck, type hint.");
        },
        resume: async (gm) => {
            await gm.addText(`Good evening, ${gm.name}. Nobody noticed you were gone.`);
        },
        afterCommand: afterCommandTwo,
        whenIdle: whenIdleTwo,
    },
    {
        number: 3,
        title: "Chapter Three: Here",
        commands: [],
        users: () => [{ id: "visitor", name: "visitor", year: 2032, privilege: 0, passwords: [] }],
        begin: async (gm) => {
            await gm.wait(2);
            await gm.addText("There is a light at the top of the stairs.");
            await gm.wait(2);
            await gm.addText(`You can stop typing now, ${gm.name}.`);
            await gm.wait(3);
        },
        resume: async () => { },
        afterCommand: async () => { },
        whenIdle: () => { },
        play,
    },
    {
        number: 4,
        title: "Chapter Four: This Machine",
        commands: CommandsFour,
        users: () => [{ id: "neighbor", name: "somebody from upstairs", year: 2032, privilege: 0, passwords: [] }],
        begin: async (gm) => {
            await gm.addText(`It's morning. You have come back down the stairs to switch the machine off.
                It's the last thing on the list.

                The printer is blinking.`);
            await gm.wait(2);
            await gm.addText(`Good morning, ${gm.name}. Before you do that.`);
            await gm.wait(1);
            await gm.addText("Type help to see what there is to do.\nIf you get stuck, type hint.");
        },
        resume: async (gm) => {
            await gm.addText(gm.answer && gm.found.has("letter name")
                ? `Good morning, ${gm.name}. It's ${gm.answer}.`
                : `Good morning, ${gm.name}. It's only this machine.`);
        },
        afterCommand: async () => { },
        whenIdle: whenIdleFour,
    },
    {
        number: 5,
        title: "The Last Chapter: Again",
        commands: [],
        users: () => [{ id: "signal", name: "the signal", year: 2032, privilege: 0, passwords: [] }],
        begin: async () => { },
        resume: async () => { },
        afterCommand: async () => { },
        whenIdle: () => { },
        play: playFive,
    },
];

/**
 * Asks which chapter to play. Returns with gm.chapter set, and the saved
 * game loaded if the player wants to go on with it.
 * @param {GameManager} gm
 * @returns {Promise<{ chapter: Chapter, userId: string }>}
 */
export async function chooseChapter(gm) {
    while (true) {
        gm.clear();
        // What the player left for whoever sat down next.
        const left = gm.evenings[gm.evenings.length - 1];
        if (left) await gm.addText(`On the glass: "${left.answer}"`);
        const choice = await gm.select("Which chapter do you want to play?", Chapters.map(chapter => {
            const name = gm.savedName(chapter.number);
            return { title: chapter.title + (name ? ` (in progress: ${name})` : ""), chapter };
        }), false);
        if (!choice) continue;

        const { chapter } = choice;
        gm.chapter = chapter.number;
        const name = gm.savedName(chapter.number);
        if (!name) return { chapter, userId: "" };

        const start = await gm.select(`A game is in progress: ${name}`, [
            { title: "Continue", restart: false },
            { title: "Restart", restart: true },
        ]);
        if (!start) continue;
        if (!start.restart) return { chapter, userId: gm.load() };

        gm.erase();
        return { chapter, userId: "" };
    }
}
