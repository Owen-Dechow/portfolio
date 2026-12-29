// @ts-check

import { Command, chapterCommand, clearCommand, helpCommand, logCommand, restartCommand, soundCommand } from "../command.js";
import { hintCommand } from "../hint.js";
import { Hints } from "./hints.js";
import { Letters, findLetter } from "./letters.js";
import { answer, anybody, brightness, off, queue } from "./machine.js";
import { cat, kept, look, window } from "./room.js";

/**
 * Chapter four's commands, in the order "help" lists them.
 * @type {Command[]}
 */
export const Commands = [
    helpCommand(() => Commands),
    hintCommand(Letters, Hints, "You have every letter. Type off when you are ready."),
    logCommand(Letters, findLetter),

    new Command("look", 0, "look around the room", look),
    new Command("queue", 0, "what is waiting to be printed", queue),
    // Spelled out by the print queue.
    new Command("answer", 0, "", answer),
    // "Is anybody there", spelled out by the worn keys.
    new Command("anybody", 0, "", anybody),
    new Command("brightness", 0, "the knob on the side", brightness, "letter anybody"),

    new Command("kept", 0, "the words that meant nothing", kept, "letter answer"),
    new Command("window", 0, "see who is about", window),
    new Command("cat", 0, "there is a cat", cat),

    soundCommand,
    clearCommand,
    chapterCommand,
    restartCommand,

    new Command("off", 0, "what you came down here to do", off, "letter name"),
];
