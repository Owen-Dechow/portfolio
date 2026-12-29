// @ts-check

import { Command, chapterCommand, clearCommand, helpCommand, logCommand, restartCommand, soundCommand } from "../command.js";
import { credits } from "../credits.js";
import { hintCommand } from "../hint.js";
import { Words } from "./credits.js";
import { Hints } from "./hints.js";
import { Letters, findLetter } from "./letters.js";
import { notes } from "./notes.js";
import { address, drawer, feed, lamp, ledger, locker, pipes, sit, sort, stairs, stamp, tube, vault, walk, weigh, window, write } from "./puzzles.js";
import { returns } from "./returns.js";
import { cat, coffee, look, lost } from "./room.js";

/**
 * Chapter two's commands, in the order "help" lists them. Everybody is the night
 * clerk here, so commands are unlocked by letters and not by users.
 * @type {Command[]}
 */
export const Commands = [
    helpCommand(() => Commands),
    hintCommand(Letters, Hints, "You have every letter. Type leave when you are ready."),
    logCommand(Letters, findLetter),

    new Command("look", 0, "look around the room", look),
    new Command("sort", 0, "put the tray in order", sort),
    new Command("pipes", 0, "listen to the pipes", pipes, "letter n14"),
    // Only spelled out by the pipes.
    new Command("feed", 0, "", feed, "letter n14"),
    new Command("weigh", 0, "use the scale", weigh, "letter n13"),
    new Command("lamp", 0, "the lamp in the top drawer", lamp, "letter n12"),
    new Command("locker", 0, "open locker 14", locker, "lemon"),
    new Command("walk", 0, "go into the stacks", walk, "letter n11"),
    new Command("tube", 0, "send a capsule upstairs", tube, "letter n10"),
    new Command("stamp", 0, "set the date stamp", stamp, "letter n9"),
    new Command("returns", 0, "open the cabinet of returned mail", returns, "letter n8"),
    new Command("ledger", 0, "the names of the other clerks", ledger, "returns"),
    new Command("vault", 0, "three numbers", vault, "letter n7"),
    // Only named in the mistyped line at the end of a letter.
    new Command("sit", 0, "", sit, "letter n6"),
    new Command("stairs", 0, "go up", stairs, "letter n5"),
    new Command("window", 0, "look across the road", window, "letter dora"),
    new Command("drawer", 0, "the bottom drawer of the desk", drawer, "letter n4"),
    new Command("address", 0, "the envelope with nothing on the front", address, "letter n3"),
    new Command("write", 0, "letter twenty-one", write, "letter n2"),

    new Command("notes", 0, "from the day shift", notes, "letter n14"),
    new Command("cat", 0, "there is no cat", cat),
    new Command("coffee", 0, "the machine in the corridor", coffee),
    new Command("lost", 0, "lost property", lost),

    new Command("time", 0, "the date and time", async (gm) => {
        const now = new Date();
        now.setFullYear(gm.user.year);
        await gm.addText(`${now.toLocaleString()}\nThe clock on the wall disagrees.`);
    }),
    soundCommand,
    clearCommand,
    chapterCommand,
    restartCommand,

    new Command("leave", 0, "go up to the light", async (gm) => {
        const choice = await gm.select("The desk will be all right without you. Somebody always comes.", [{ title: "Leave" }]);
        if (choice) await credits(gm, Words(gm), `"Yes. I'm here."`);
    }, "ending"),
];
