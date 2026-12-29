// @ts-check

/** @typedef {import("./gameManager.js").GameManager} GameManager */
/** @typedef {{ id: string, name: string, year: number, privilege: number, passwords: string[], needs?: string }} User */

/** Higher levels can run everything the lower levels can. */
export const Privilege = {
    guest: 0,
    mark: 1,
    ellen: 2,
    office: 3,
    player: 4,
};

/**
 * Lowercase with only letters and numbers, so "July 22nd" and "july22nd" match.
 * @param {string} text
 */
export const simplify = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * `needs` hides a user until it is in gm.found. `year` is when "time" says it is for them.
 * @param {GameManager} gm
 * @returns {User[]}
 */
export const Users = (gm) => [
    { id: "guest", name: "guest", year: 1907, privilege: Privilege.guest, passwords: ["pass123"] },
    // The answer to the riddle.
    { id: "mark", name: "mark", year: 2007, privilege: Privilege.mark, passwords: ["echo", "anecho", "theecho"] },
    // The numbers in the "phone" letter, as letters of the alphabet.
    { id: "ellen", name: "ellen", year: 1982, privilege: Privilege.ellen, passwords: ["harrow"], needs: "letter phone" },
    // The "recovered" letter: a week after the note came, which was July 15th ("advice").
    {
        id: "office",
        name: "office",
        year: 1932,
        privilege: Privilege.office,
        passwords: ["july22", "july22nd", "july222007", "july22nd2007", "22july", "722", "0722", "7222007", "07222007", "72207", "072207"],
        needs: "letter recovered",
    },
    // Only exists after a game has been finished. Letter "arden" has the answer.
    ...(gm.past.length > 0 ? [{
        id: "arden",
        name: "arden",
        year: 1957,
        privilege: Privilege.office,
        passwords: ["ninenights", "9nights", "nine", "9"],
        needs: "letter arden",
    }] : []),
    // The "self" letter: the number after the 32 questions in the "devil" letter.
    {
        id: "player",
        name: gm.name.toLowerCase(),
        year: 2032,
        privilege: Privilege.player,
        passwords: ["33", "thirtythree", "33rd", "thirtythird"],
        needs: "letter self",
    },
];

/**
 * Records for "whois". `needs` hides a record until it is in gm.found.
 * @type {(gm: GameManager) => { title: string, text: string, needs?: string }[]}
 */
export const People = (gm) => [
    {
        title: "guest",
        text: `Name: guest
            Added by: mark
            Added on: July 10th, 2007
            Note: "For when they get here."`,
    },
    {
        title: "mark",
        text: `Name: mark
            Owner of this machine.
            Last logged in: July 22nd, 2007
            Last logged out: ${gm.ending ? "a moment ago" : "never"}
            Password reminder: "What am I?"`,
    },
    {
        title: "ellen",
        needs: "letter phone",
        text: `Name: ellen
            Dr. Ellen Voss, signal analysis
            Added on: March 3rd, 2007
            Last logged in: October 9th, 1982
            Password reminder: "What the phone said."`,
    },
    {
        title: "office",
        needs: "letter recovered",
        text: `Name: office
            Added by: (no record)
            Added on: (before this machine was built)
            Password reminder: "The day it closed."`,
    },
    // Only here for color. Nothing in this record is a clue.
    {
        title: "m. reed",
        needs: "letter ashby",
        text: `Name: M. Reed
            Telegraph operator, Ashby
            Last logged in: (there was nothing to log in to)
            Kept bees. Well liked. Whistled while he worked.
            Left behind: one winter coat, some jars of honey.
            Note: "The honey is still good."`,
    },
    // Everybody who has finished the game on this computer.
    ...gm.past.map(({ name, ending }) => ({
        title: `${name.toLowerCase()} (closed)`,
        text: `Name: ${name}
            Twenty letters recovered.
            The recording was ${ending == "send" ? "sent" : "erased"}.
            Last logged out: yes
            Note: "Came back anyway."`,
    })),
    ...(gm.past.length > 0 ? [{
        title: "arden",
        needs: "letter arden",
        text: `Name: arden
            Added by: guest
            Added on: tomorrow
            Password reminder: "How long I watched."`,
    }] : []),
    // The player's own record has to stay last. "whois" depends on it.
    {
        title: gm.name.toLowerCase(),
        text: gm.found.has("letter tape")
            ? `Name: ${gm.name}
                Added by: ${gm.name}
                Added on: July 11th, 2007
                Last logged out: never
                Attached: 1 letter`
            : `Name: ${gm.name}
                Added by: mark
                Added on: July 11th, 2007
                Note: "Do not explain. They work it out."`,
    },
];
