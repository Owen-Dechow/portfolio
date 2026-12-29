// @ts-check

import { archive } from "./archive.js";
import { Command, chapterCommand, clearCommand, helpCommand, logCommand, restartCommand, soundCommand, unlocked } from "./command.js";
import { Words, credits } from "./credits.js";
import { Files } from "./files.js";
import { hintCommand } from "./hint.js";
import { Hints } from "./hints.js";
import { Letters, findLetter } from "./letters.js";
import { map } from "./map.js";
import { messages } from "./messages.js";
import { mines } from "./mines.js";
import { notebook } from "./notebook.js";
import { call, darkroom, decode, devil, listen, recover, speak, trace, transmit, tune } from "./programs.js";
import { sound } from "./sound.js";
import { People, Privilege, Users, simplify } from "./users.js";
import { reply } from "./visitors.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * Commands on this machine that the player never typed.
 * @type {{ time: string, text: string, needs?: string }[]}
 */
const OldHistory = [
    { time: "July 11th, 2007", text: "tune" },
    { time: "July 13th, 2007", text: "decode" },
    { time: "July 14th, 2007", text: "trace" },
    { time: "July 16th, 2007", text: "darkroom" },
    { time: "July 17th, 2007", text: "devil" },
    { time: "July 18th, 2007", text: "(deleted)" },
    { time: "July 22nd, 2007", text: "who is at the door" },
    { time: "July 22nd, 2007", text: "open the door", needs: "letter tape" },
];

/**
 * Shown in the help list in this order.
 * @type {Command[]}
 */
export const Commands = [
    helpCommand(() => Commands),
    hintCommand(Letters, Hints, "You have every letter. Type logout when you are ready."),
    logCommand(Letters, findLetter),

    new Command("file", Privilege.mark, "open a file", async (gm) => {
        const files = unlocked(gm, Files).filter(file =>
            gm.user.privilege >= file.privilege && (!file.user || file.user == gm.user.id));
        const file = await gm.select("Files", files);
        if (!file) return;

        if (file.unlocks) gm.found.add(file.unlocks);
        if (file.letter) await findLetter(gm, file.letter);
        if (file.text) await gm.addText(typeof file.text == "function" ? file.text(gm) : file.text);
    }),

    new Command("tune", Privilege.guest, "search the static", tune),
    new Command("decode", Privilege.guest, "break a code", decode),
    new Command("speak", Privilege.guest, "test the microphone", speak),
    new Command("trace", Privilege.mark, "find where a signal comes from", trace),
    new Command("darkroom", Privilege.mark, "develop a photograph", darkroom, "letter phone"),
    new Command("mines", Privilege.mark, "clear the field", mines),
    new Command("messages", Privilege.mark, "Mark's voicemail", messages),
    new Command("call", Privilege.ellen, "use the telephone", call),
    new Command("devil", Privilege.ellen, "D.E.V.I.L. version 33", devil),
    new Command("notebook", Privilege.ellen, "found in Ellen's top drawer", notebook, "letter ingram"),
    new Command("recover", Privilege.ellen, "bring back deleted files", recover),
    new Command("archive", Privilege.office, "one drawer for each case", archive),
    // Only mentioned in the code at the end of the "exhibit" letter.
    new Command("listen", Privilege.office, "", listen),
    // Only mentioned in "history", after the "tape" letter.
    new Command("door", Privilege.guest, "", (gm) => findLetter(gm, "door"), "letter tape"),
    new Command("transmit", Privilege.player, "finish the recording", transmit),

    new Command("whois", Privilege.guest, "look someone up", async (gm) => {
        const people = unlocked(gm, People(gm));
        const person = await gm.select("Records", people);
        if (!person) return;

        await gm.addText(person.text);
        // The player's own record is always the last one.
        if (person == people[people.length - 1] && gm.found.has("letter tape")) await findLetter(gm, "self");
    }),

    new Command("history", Privilege.guest, "what has been typed here", async (gm) => {
        // Once the player has heard the recording, their own entries are dated like the rest.
        const list = [...unlocked(gm, OldHistory), ...gm.history]
            .map(entry => `${gm.found.has("letter tape") && gm.history.includes(entry) ? "July 11th, 2007" : entry.time}: ${entry.text}`);

        // Somebody else is here too, a few seconds behind.
        if (gm.found.has("letter exhibit")) {
            const ago = (/** @type {number} */ seconds) => new Date(Date.now() - seconds * 1000).toLocaleTimeString();
            list.push(`${ago(9)}: log (guest)`, `${ago(2)}: history (guest)`);
        }
        await gm.addText(list.join("\n"));
    }),

    new Command("map", Privilege.guest, "where it has been", map, "map"),
    new Command("reply", Privilege.guest, "answer guest", reply, "guest"),

    new Command("user", Privilege.guest, "become someone else", async (gm) => {
        const options = unlocked(gm, Users(gm)).map(user => ({ title: user.name, user }));
        const choice = await gm.select(`You are ${gm.user.name}.`, options);
        if (!choice) return;

        const { user } = choice;
        // A password only has to be worked out once.
        if (!gm.found.has(`user ${user.id}`)) {
            // The word "password" in an input's placeholder makes password managers pop up.
            await gm.addText(`Password for ${user.name}?`);
            const password = await gm.getInput("Type it here");
            if (!user.passwords.includes(simplify(password))) {
                sound.wrong();
                gm.note("wrong");
                await gm.addText("No.");
                return;
            }
            gm.found.add(`user ${user.id}`);
        }

        gm.user = user;
        await gm.addText(user.id == "player" ? "You were already here." : `You are ${user.name}.`);
    }),

    new Command("time", Privilege.guest, "the date and time", async (gm) => {
        // Today's date and time, but in the user's own year.
        const now = new Date();
        now.setFullYear(gm.user.year);
        await gm.addText(now.toLocaleString());
    }),

    soundCommand,
    clearCommand,
    chapterCommand,
    restartCommand,

    new Command("logout", Privilege.guest, "leave", async (gm) => {
        const choice = await gm.select(gm.past.length > 0
            ? "You have done this before."
            : "Nobody has ever logged out of this machine.", [{ title: "Log out" }]);
        if (choice) await credits(gm, Words(gm), `"${gm.name}?"`);
    }, "ending"),
];
