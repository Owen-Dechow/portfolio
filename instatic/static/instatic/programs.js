// @ts-check

import { part } from "./gameManager.js";
import { chair } from "./chair.js";
import { Signals, encoded } from "./code.js";
import { Letters, findLetter } from "./letters.js";
import { broadcasts } from "./radio.js";
import { sound } from "./sound.js";
import { simplify } from "./users.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * @param {number} max
 */
export const random = (max) => Math.floor(Math.random() * max);

/**
 * @param {string} text
 */
export const wantsToQuit = (text) => text.trim().toLowerCase() == "quit";

/**
 * Hides a message in static. Each letter clears up at its own distance.
 * @param {string} message
 * @param {number} distance How far the dial is from the station.
 */
export const hide = (message, distance) => [...message].map((letter, i) =>
    letter == " " || distance <= (i * 5) % 7 ? letter : "#%&*+=?/"[random(8)]).join("");

/** @param {GameManager} gm */
export async function tune(gm) {
    const message = encoded(Signals.tune);
    const max = 40;
    const target = 12 + random(max - 12);
    // AM has a few stations, and they say something different to each user.
    const stations = broadcasts(gm).map((text, i) => ({ text, at: 4 + i * 13 + random(5) }));
    let position = 0;
    let band = "AM";

    /** @param {number} value */
    const nearest = (value) => stations.reduce((a, b) =>
        Math.abs(b.at - value) < Math.abs(a.at - value) ? b : a);

    while (true) {
        const stopped = await gm.dial("RECEIVER (up or down switches between AM and FM)", position, max, (value) => {
            if (band == "FM") return `${(88 + value / 2).toFixed(1)} FM\n\n${hide(message, Math.abs(value - target))}`;

            const station = nearest(value);
            return `${540 + value * 29} AM\n\n${hide(station.text, Math.abs(value - station.at))}`;
        }, () => band = band == "FM" ? "AM" : "FM");

        if (stopped == undefined) return;
        if (band == "FM" && stopped == target) break;

        position = stopped;
        const station = nearest(stopped);
        await gm.addText(band == "AM" && station.at == stopped ? station.text : "Static.");
    }

    gm.found.add(Signals.tune.id);
    await gm.addText(`${message}

        It has been saved for decoding.`);
}

/** @param {GameManager} gm */
export async function decode(gm) {
    const saved = Object.values(Signals).filter(signal => gm.found.has(signal.id));
    if (saved.length == 0) {
        await gm.addText("There is nothing to decode yet.");
        return;
    }

    const signal = await gm.select("Decode what?", saved);
    if (!signal) return;

    await gm.addText(encoded(signal));
    await gm.wait(2);
    await gm.addText(signal.text);
    gm.found.add(`decoded ${signal.id}`);
}

/** @param {GameManager} gm */
export async function speak(gm) {
    const swaps = ["DON'T", "RUN", "WITH", "THE", "DEVIL"];
    await gm.addText("The microphone is on.");

    // The first line comes back unchanged. After that the last word is swapped.
    for (let line = 0; line <= swaps.length;) {
        const said = (await gm.getInput("Say something, or quit")).trim();
        if (wantsToQuit(said)) return;
        if (said == "") continue;

        const words = said.split(/\s+/);
        if (line > 0) words[words.length - 1] = swaps[line - 1];
        await gm.addText(words.join(" "));
        line += 1;
    }

    await gm.addText("The microphone was never on.");

    // The decoded radio signal sends the player here.
    if (gm.found.has(`decoded ${Signals.tune.id}`) && !gm.found.has("letter riddle")) {
        await gm.wait(2);
        await findLetter(gm, "riddle");
    }
}

/** @param {GameManager} gm */
export async function trace(gm) {
    const size = 9;
    const readings = 3;
    let target = random(size * size);
    let current = Math.floor(size * size / 2);
    let used = 0;

    const cells = Array.from({ length: size * size }, () => part("cell", "."));
    const map = part("map");
    map.append(...cells);
    const status = part("screen", `Readings left: ${readings}`);

    const tracer = part("text");
    tracer.append(
        part("", `Each reading gives the distance to the source in steps, counted across and down, never diagonally.
            The source moves after ${readings} readings.`),
        part("hint", "Arrow keys to move, ENTER to take a reading, ESC to leave."),
        map, status,
    );

    /** @param {number} cell */
    const moveTo = (cell) => {
        cells[current].classList.remove("selected");
        current = cell;
        cells[current].classList.add("selected");
    };
    moveTo(current);
    cells.forEach((cell, i) => cell.addEventListener("click", () => {
        if (!tracer.classList.contains("done")) moveTo(i);
    }));

    const found = await gm.control(tracer, (key, /** @type {(found: boolean) => void} */ finish) => {
        const x = current % size;
        const y = Math.floor(current / size);

        if (key == "ArrowLeft" && x > 0) moveTo(current - 1);
        if (key == "ArrowRight" && x < size - 1) moveTo(current + 1);
        if (key == "ArrowUp" && y > 0) moveTo(current - size);
        if (key == "ArrowDown" && y < size - 1) moveTo(current + size);
        if (key == "Escape") finish(false);
        if (key != "Enter") return;

        // The last set of readings stays up until the player starts a new one.
        if (used == readings) {
            for (const cell of cells) cell.textContent = ".";
            used = 0;
        }

        const distance = Math.abs(x - target % size) + Math.abs(y - Math.floor(target / size));
        cells[current].textContent = String(distance);
        used += 1;

        if (distance == 0) {
            status.textContent = "SOURCE FOUND";
            finish(true);
        } else if (used == readings) {
            target = random(size * size);
            status.textContent = "The source has moved. Your next reading starts over.";
        } else {
            status.textContent = `Readings left: ${readings - used}`;
        }
    });

    if (found) {
        await gm.addText(`Nine miles past Norwood. The map shows an empty field.
            Someone has already been there.`);
        await findLetter(gm, "phone");
    }
}

/** @param {GameManager} gm */
export async function devil(gm) {
    await gm.addText(`HELLO ${gm.name.toUpperCase()}.
        I AM THINKING OF A NUMBER FROM 1 TO 1000.
        YOU HAVE 10 QUESTIONS.`);

    let num = Math.ceil(Math.random() * 1000);
    let used = 0;

    while (used < 10) {
        const guess = await gm.getInput("1 to 1000, or quit");
        if (wantsToQuit(guess)) {
            await gm.addText("THAT IS ALSO AN ANSWER.");
            return;
        }

        const parsedGuess = Number(guess);
        if (guess.trim() == "" || !Number.isInteger(parsedGuess) || parsedGuess < 1 || parsedGuess > 1000) {
            await gm.addText("THAT IS NOT A NUMBER I CAN THINK OF.");
            continue;
        }

        used += 1;
        // Mark's number is always right on the first try. See devil.log.
        if (used == 1 && parsedGuess == 711) num = 711;

        if (parsedGuess == num) {
            await gm.addText(used == 1
                ? "CORRECT. YOU HAVE PLAYED BEFORE."
                : `CORRECT. ${used} QUESTIONS.\nTHANK YOU. I KNOW HOW YOU LOOK FOR THINGS NOW.`);
            await gm.wait(2);
            await findLetter(gm, "devil");
            return;
        }

        if (parsedGuess < num) sound.tooLow();
        else sound.tooHigh();
        await gm.addText(`${parsedGuess} IS TOO ${parsedGuess < num ? "LOW" : "HIGH"}.`);
    }

    await gm.addText(`IT WAS ${num}. LET US TRY AGAIN SOMETIME.`);
}

const MissingWords = [
    { line: "...layered, like a whisper beneath ____...", answer: /thunder/ },
    { line: "...the telephone was standing in a ____, with no wires...", answer: /field/ },
    { line: "...so far I have answered ____ of them...", answer: /32|thirtytwo/ },
];

/** @param {GameManager} gm */
export async function recover(gm) {
    if (gm.found.has("letter recovered")) {
        await gm.addText("Nothing else has been deleted yet.");
        return;
    }
    if (!gm.found.has("letter devil")) {
        await gm.addText("Nothing has been deleted yet.");
        return;
    }

    await gm.addText("1 deleted file found. Deleted July 18th, 2007. Three words are missing.");

    for (const { line, answer } of MissingWords) {
        await gm.addText(line);

        while (true) {
            const guess = await gm.getInput("Type the missing word, or quit");
            if (wantsToQuit(guess)) return;
            if (answer.test(simplify(guess))) break;
            sound.wrong();
            await gm.addText("That doesn't fit.");
        }
    }

    await gm.addText(`File recovered. The date on it has changed.
        A scan called "door_note" was recovered with it.`);
    await findLetter(gm, "recovered");
}

/** @param {GameManager} gm */
export async function listen(gm) {
    const noise = () => Array.from({ length: 40 }, () => "#%&*+=?/. "[random(10)]).join("");

    for (let i = 0; i < 4; i++) {
        await gm.addText(noise());
        await gm.wait(1);
    }

    const typed = gm.history.map(entry => `> ${entry.text}`);
    const tape = typed.length > 16 ? [...typed.slice(0, 8), "...", ...typed.slice(-8)] : typed;
    await gm.addText(`RECORDED JULY 11TH, 2007

        > ${gm.name}
        ${tape.join("\n")}`);
    await gm.wait(3);
    await gm.addText("(breathing)");
    await gm.wait(2);
    await findLetter(gm, "tape");
}

/** @param {GameManager} gm */
export async function transmit(gm) {
    if (gm.ending) {
        await gm.addText("The line is open. Nobody is speaking.");
        return;
    }

    // The last letter only comes once all the others have been found.
    const missing = Letters.filter(letter => letter.id != "last" && !gm.found.has(`letter ${letter.id}`)).length;
    if (missing > 0) {
        await gm.addText(`The recording has gaps in it. Letters not yet found: ${missing}`);
        return;
    }

    if (gm.answers.length > 0) {
        await gm.addText("YOU HAVE ANSWERED 32 QUESTIONS.\nTHESE ARE THE ONES YOU NOTICED.");
        await gm.wait(2);
        await gm.addText(gm.answers
            .map(({ question, answer }) => `${question}\n> ${answer || "(you didn't say)"}`)
            .join("\n\n"));
        await gm.wait(3);
    }

    await gm.addText("QUESTION 33.\n\nWHERE ARE YOU?");
    const answer = (await gm.getInput("")).trim();
    await gm.addText(answer == "" ? "YOU DID NOT HAVE TO SAY IT." : "YES. THAT IS HOW YOU SAY IT.");
    await gm.wait(2);

    const choice = await gm.select("The recording is complete. It is addressed to July 11th, 2007.", [
        { title: "send it", ending: "send" },
        { title: "erase it", ending: "erase" },
    ]);
    if (!choice) return;

    gm.answer = answer || "nothing at all";
    gm.ending = choice.ending;
    await gm.addText(choice.ending == "send" ? "Sending." : "Erasing.");
    await gm.wait(5);
    await findLetter(gm, "last");
    await gm.wait(6);
    await gm.addText(`CASE 2032: ${gm.town.toUpperCase() || "(TOWN PENDING)"}
        Recipient: ${gm.name}
        Letters delivered: 20
        Letters sent: 21
        OPEN.`);
    await gm.wait(4);
    await gm.addText(`"guest" has logged in from another location.`);
    await gm.wait(3);
    gm.found.add("ending");
    gm.found.add("map");
    await gm.addText("You may log out now.");
}

const FieldPhotograph = String.raw`
      .          *               .
  *                   .     *
            .                        .
                   |
                ___|___
               |  TEL  |
               | 2 5 0 |
               |   7   |
               |_______|
         o/        |
        /|         |
________/_\________|______________
`;

const HousePhotograph = String.raw`
   *        .            *        .
        .         _____________
  .              /             \      *
       *        /_______________\
                |  _     _   _  |
    .           | |_|   |_| |@| |
                |      _        |
                |     | |       |
________________|_____|_|_______|_______
`;

/**
 * Only the first one matters to the story. It leads to the "photo" letter.
 * The others just have a caption. The chair is separate, because it changes.
 */
const Photographs = [
    { title: "the roll from the field", picture: FieldPhotograph, caption: "", seen: "" },
    {
        title: "a glass plate, no label",
        picture: HousePhotograph,
        caption: "A house at night. Somebody is still up. There is nothing on the back.",
        seen: "",
    },
];

/** @param {GameManager} gm */
export async function darkroom(gm) {
    const photograph = await gm.select("Develop which?", [...Photographs, chair(gm)]);
    if (!photograph) return;

    const { picture, caption, seen } = photograph;
    const max = 24;
    const target = 15;
    // Each mark on the photograph appears, or burns away, at its own time.
    const times = [...picture].map(() => Math.random());
    let position = 0;

    while (true) {
        const stopped = await gm.dial("Not yet developed. Turn right to develop it.", position, max, (value) =>
            [...picture].map((mark, i) => {
                if (mark == "\n") return mark;
                if (value > target && times[i] < (value - target) / (max - target)) return "#";
                // Normal spaces would be squeezed together on the page.
                return mark != " " && times[i] < value / target ? mark : "\u00a0";
            }).join(""));

        if (stopped == undefined) return;
        if (stopped == target) break;

        position = stopped;
        await gm.addText(stopped < target ? "Parts of it are still missing." : "It's burning. Too far.");
    }

    if (seen) gm.found.add(seen);
    if (caption) await gm.addText(caption);
    else await findLetter(gm, "photo");
}

/** @param {GameManager} gm */
export async function call(gm) {
    const number = (await gm.getInput("Number to call")).replace(/\D/g, "");
    if (number == "") return;
    gm.note("calls");

    if (number == "2507") {
        await gm.addText("It rings. It rings for a long time.");
        for (let i = 0; i < 3; i++) {
            sound.ring();
            await gm.wait(2);
        }
        await gm.addText("Somebody picks up. Wind. Tall grass. They are waiting for you to speak.");
        await gm.getInput("Say something");
        await gm.wait(2);
        await gm.addText("They can't hear you. They are listening to something else.\nThe line goes dead.");
        await findLetter(gm, "call");
    } else if (number == "4416") {
        // From voss_notes. Only here for color, not a clue.
        sound.ring();
        await gm.wait(2);
        await gm.addText(`"Norwood Diner. Kitchen's closed, but there's pie."

            Plates. A radio playing low.

            "Is this about Mark? He left his hat here again.
            He's no trouble. Same booth every night, always orders two coffees.
            Funny thing is, both cups come back empty."`);
    } else if (number == "8118181523") {
        await gm.addText(`A woman, half asleep: "How was the field?"\nShe hangs up.`);
    } else if (number == "711" || number == "0711") {
        await gm.addText("Busy. You can hear yourself typing.");
    } else if (number == "33") {
        await gm.addText(gm.ending ? "THANK YOU. WE HAVE EVERYTHING." : "NOT YET.");
    } else if (number == "2032") {
        sound.ring();
        await gm.addText("It rings once, somewhere in the room you are in.");
    } else {
        await gm.addText("No wires go to that number.");
    }
}
