// @ts-check

import { sound } from "./sound.js";
import { simplify } from "./users.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */
/** @typedef {import("./letters.js").Letter} Letter */

export class Command {
    /**
     * @param {string} name
     * @param {number} privilege Lowest privilege level that can run this command.
     * @param {string} description Shown in the help list. Leave empty to keep the command secret.
     * @param {(gm: GameManager) => void | Promise<void>} execute
     * @param {string} [needs] The command doesn't exist until this is in gm.found.
     */
    constructor(name, privilege, description, execute, needs) {
        this.name = name;
        this.privilege = privilege;
        this.description = description;
        this.execute = execute;
        this.needs = needs;
    }

    /**
     * @param {GameManager} gm
     */
    canExecute(gm) {
        return gm.user.privilege >= this.privilege;
    }

    /**
     * Runs the command only if the current user has the privilege for it.
     * @param {GameManager} gm
     */
    async tryExecute(gm) {
        if (!this.canExecute(gm)) {
            sound.wrong();
            await gm.addText(`"${this.name}" is not open to ${gm.user.name}.`);
            return;
        }

        await this.execute(gm);
    }
}

/**
 * Keeps only what the player has unlocked.
 * @template {{ needs?: string }} T
 * @param {GameManager} gm
 * @param {T[]} entries
 */
export const unlocked = (gm, entries) => entries.filter(entry => !entry.needs || gm.found.has(entry.needs));

/**
 * Runs the first command found in what the player typed, so "log", "LOG" and
 * "open the log" all work.
 * @param {GameManager} gm
 * @param {string} input
 * @param {Command[]} commands
 */
export async function runInput(gm, input, commands) {
    if (input.trim() == "") return;

    gm.history.push({ time: new Date().toLocaleTimeString(), text: input.trim() });
    gm.note("typed");

    for (const word of input.toLowerCase().replace(/log out/g, "logout").split(/[^a-z]+/)) {
        const command = unlocked(gm, commands).find(cmd => cmd.name == word);
        if (command) {
            await command.tryExecute(gm);
            return;
        }
    }

    sound.wrong();
    gm.today().word = input.trim();
    await gm.addText(`"${input.trim()}" means nothing to this machine.`);
}

/**
 * The first word in what the player typed that is the name of a command.
 * @param {string} input
 * @param {Record<string, unknown>} commands
 */
export const findCommand = (input, commands) => input.toLowerCase().split(/[^a-z]+/).find(word => Object.hasOwn(commands, word));

// The commands below work the same way in every chapter.

/** @param {() => Command[]} commands */
export const helpCommand = (commands) => new Command("help", 0, "this list", async (gm) => {
    const list = unlocked(gm, commands())
        .filter(cmd => cmd.description && cmd.canExecute(gm))
        .map(cmd => `${cmd.name}: ${cmd.description}`);
    await gm.addText(list.join("\n"));
});

/**
 * @param {Letter[]} all
 * @param {(gm: GameManager, id: string) => Promise<void>} open
 */
export const logCommand = (all, open) => new Command("log", 0, "the letters you have found", async (gm) => {
    const letters = all
        .map((letter, i) => ({ title: `${i + 1}. ${letter.title}`, id: letter.id }))
        .filter(letter => gm.found.has(`letter ${letter.id}`));
    const letter = await gm.select(`Letters found: ${letters.length} of ${all.length}`, letters);
    if (letter) await open(gm, letter.id);
});

export const soundCommand = new Command("sound", 0, "choose what you hear", async (gm) => {
    const choice = await gm.select("What do you want to hear?", [
        { title: "Hum and beeps", mode: "both" },
        { title: "Hum only", mode: "hum" },
        { title: "Beeps only", mode: "beeps" },
        { title: "Nothing", mode: "none" },
    ]);
    if (choice) sound.setMode(choice.mode);
});

export const clearCommand = new Command("clear", 0, "wipe the screen", (gm) => gm.clear());

export const chapterCommand = new Command("chapter", 0, "save, and choose another chapter", (gm) => gm.leave());

export const restartCommand = new Command("restart", 0, "erase your progress in this chapter and begin it again", async (gm) => {
    const answer = await gm.getInput("Type yes to erase everything in this chapter");
    if (simplify(answer) == "yes") await gm.restart();
});
