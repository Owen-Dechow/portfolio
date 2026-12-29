// @ts-check

import { Letters } from "../letters.js";
import { simplify } from "../users.js";
import { Places } from "../three/draw.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

export const Years = [1907, 1932, 1957, 1982, 2007, 2032];
/** The years that go dark, and have to be lit again. */
export const Dark = Years.slice(0, 5);

/** @param {GameManager} gm */
export const machine = (gm) => gm.lastMorning?.answer || "this machine";
/** @param {GameManager} gm */
export const town = (gm) => gm.named || "Here";
/** @param {GameManager} gm @param {number} year */
export const isLit = (gm, year) => gm.found.has(`lit ${year}`);
/** @param {GameManager} gm */
export const allLit = (gm) => Dark.every(year => isLit(gm, year));

/**
 * One thing the player has to say. `answer` is matched against what they typed
 * without spaces or marks. `almost` catches a near miss.
 * @typedef {{ answer: RegExp, then: string, wrong: string, almost?: [RegExp, string] }} Step
 */

/**
 * What has to happen in each dark year. It already did: an old letter says how it went.
 * @type {Record<number, { who: string, town: string, letter: string, x: number, y: number, ask: string[], steps: Step[], after: string, hints: string[] }>}
 */
export const Deeds = {
    1907: {
        who: "The operator", town: "ASHBY", letter: "ashby", x: Places.station + 130, y: 520,
        ask: [`He has the cut end of the wire against his ear. He holds it out so that you can hear.

            It has two questions. He has a pencil ready for the answers.

            WHO IS SENDING?`, `WHO IS RECEIVING?`],
        steps: [
            { answer: /^(itis|its)?(you|youare|youre)$/, then: "He writes it down. He looks at the wire, and then at his own hand.\n\nWHO IS RECEIVING?", wrong: "He starts to write it down, and stops. \"That isn't what it told me,\" he says." },
            { answer: /^(itis|its)?(you|youare|youre)$/, then: "YOU ARE. He puts the pencil down.", wrong: "\"No,\" he says. \"It gave the same reply both times. I remember being annoyed.\"" },
        ],
        after: `"I thought it was being clever with me," says the operator. "It meant it. It meant all of us."`,
        hints: ["He's holding the wire, at the station. The letter from Ashby says what it told him.", "He asked who was sending, and then who was receiving. The wire said the same thing twice.", "Stand by the operator in 1907. Type you are, and then type it again."],
    },
    1932: {
        who: "The child", town: "GALT", letter: "galt", x: Places.house - 160, y: 555,
        ask: [`The child can't hear you. They have one hand flat on your radio, and they're watching your face.

            They lift the other hand a little way and stop, as if they've forgotten how the rest goes.`, "A MAN WILL ASK ME WHICH OFFICE.\nWHAT DO I SAY?"],
        steps: [
            { answer: /wave/, then: "You wave. The child waves back, much too hard.\nThen they write on the step, in chalk:\n\nA MAN WILL ASK ME WHICH OFFICE.\nWHAT DO I SAY?", wrong: "The child watches your mouth. It's no use saying it. You'll have to show them." },
            { answer: /^(say|sayyes|yes)+$/, then: "YES, you write. The child frowns. You can see them thinking: that is not an answer.", wrong: "The child reads it, and rubs it out with a sleeve. That isn't how they'll remember it." },
        ],
        after: "Then they laugh. You see it more than you hear it. They'll be saying it for a hundred years.",
        hints: ["The child is outside the house. Somebody taught them two things, and they need reminding of both.", "First the thing you do with your hand. Then look at the letter from Galt: what are they supposed to say to the man?", "Stand by the child in 1932. Type wave, and then type yes."],
    },
    1957: {
        who: "The man at the television", town: "ARDEN", letter: "arden", x: Places.house + 215, y: 510,
        ask: [`He doesn't look round. The set isn't plugged in. It shows somebody in front of a dark piece of glass with green writing on it.

            They're leaning in a little. It's you. It's now.

            His hand is up, an inch from the screen. He feels foolish. He wants to know that it's all right.`],
        steps: [{
            answer: /knock.*knock|knocktwice|twoknocks/, then: "Knock, knock, on your side of the glass.",
            almost: [/knock/, "One knock. That could be anything. It could be the pipes. He waits, to see if there's another."],
            wrong: "On the screen, you type something. He can't read it from there.",
        }],
        after: "He nearly falls off the chair. Then he knocks back. Twice, not hard.\n\nYou've heard it now. You were about here when he did it.",
        hints: ["He's outside the house, with the television. He did something once, on a night when he felt foolish.", "The letter from Arden says what he did to the screen, and how many times. It's only polite to do it back.", "Stand by the man at the television in 1957 and type knock knock."],
    },
    1982: {
        who: "Ellen", town: "INGRAM", letter: "phone", x: Places.office - 130, y: 510,
        ask: [`"I've written down how to build a thing that listens," says Ellen. "I've written down that he drives out to a field, and the telephone rings, and it's me, reading him some numbers."

            She turns the notebook round. The next line is blank. The rain is getting on it.

            "I was so careful. What were they?"`],
        steps: [{
            answer: /^(8118181523|harrow)$/, then: "She writes them down, twice. 8. 1. 18. 18. 15. 23.",
            almost: [/^\d+$/, "\"Those are numbers,\" says Ellen, \"but they're not mine. There were six. I read them twice and hung up.\""],
            wrong: "\"No,\" says Ellen. \"It was numbers. I'd remember if it was anything nice.\"",
        }],
        after: `"And when he rings me at home, after?" says Ellen.

            "You were asleep."

            "I'm a terrible liar." She writes that down too.`,
        hints: ["Ellen is in the rain outside the office. She has to read Mark some numbers, twenty-five years from now.", "Mark wrote them down. It's the letter from July 16th, 2007.", "Stand by Ellen in 1982 and type 8 1 18 18 15 23."],
    },
    2007: {
        who: "Mark", town: "NORWOOD", letter: "advice", x: Places.diner + 265, y: 520,
        ask: [`Mark has a stub of pencil and half a receipt. He has been driving all night, and he's a week early.

            "There's only room for one line," he says. "I put it through my own door, and I find it in the morning, and I get it wrong. What does it say?"`],
        steps: [{ answer: /dont?(not)?runwith(the)?devil/, then: "He writes it out, and holds it away from him to look at it.", almost: [/devil/, "\"Nearly,\" says Mark. \"It was a warning. It was all in capitals.\""], wrong: "\"That's better, to be honest,\" says Mark. \"But it isn't what it said. I know every word of it.\"" }],
        after: `"That's my handwriting," says Mark. "I wondered when I'd get round to it."

            "He won't listen," you say.

            "No. But he'll write to you about it."`,
        hints: ["Mark is outside the diner. He needs the warning that somebody left at his door.", "He wrote to you about it on July 15th, 2007. It contained only one line.", "Stand by Mark in 2007 and type don't run with the devil."],
    },
};

/** @param {GameManager} gm @param {number} year How far through a year's steps the player is. */
export const progress = (gm, year) => Deeds[year].steps.filter((_, i) => gm.found.has(`step ${year} ${i}`)).length;

/**
 * The old letters that say how it went.
 * @param {GameManager} gm
 */
export const papers = (gm) => Dark.map(year => {
    const { letter } = Deeds[year];
    const { title, text } = /** @type {import("../letters.js").Letter} */ (Letters.find(({ id }) => id == letter));
    return { title, text: text(gm) };
});

/**
 * Somewhere the player can stand. `year` marks a person with something to do.
 * @typedef {{ name: string, x: number, y: number, text: string, year?: number, phone?: boolean }} Spot
 */

/** Nothing in here is a clue. @type {Record<number, Spot[]>} */
const Around = {
    1907: [
        { name: "The coffee wagon", x: Places.diner, y: 470, text: "The coffee man is still asleep. The two cups are still poured. You feel you know who they're for, now." },
        { name: "The town sign", x: Places.sign, y: 470, text: "ASHBY. The paint is wet. A." },
    ],
    1932: [
        { name: "The depot", x: Places.station, y: 440, text: "The chalk lady goes all the way to the edge of the platform. It's a good likeness. You can tell it's Ellen from the shoes." },
        { name: "The town sign", x: Places.sign, y: 470, text: "GALT. G." },
    ],
    1957: [
        { name: "A man in a grey suit", x: Places.office + 130, y: 510, text: "He's practicing his wave where he thinks nobody can see. He stops. Then he does it at you." },
        { name: "The town sign", x: Places.sign, y: 470, text: "ARDEN. A. The apple tree has come up behind it." },
    ],
    1982: [
        { name: "A sale", x: Places.house + 235, y: 520, text: "Everything on the rail is one dollar. Somebody has bought the hanger." },
        { name: "The town sign", x: Places.sign, y: 470, text: "INGRAM. I. The rain has nearly had the paint off." },
    ],
    2007: [
        { name: "The house", x: Places.house - 170, y: 510, text: "There's a light on upstairs, and a man on the step reading a note. He hasn't noticed the handwriting yet. You leave him to it." },
        { name: "The town sign", x: Places.sign, y: 470, text: "NORWOOD. N. That's all of them." },
    ],
};

/**
 * Everything to walk up to in a year.
 * @param {GameManager} gm
 * @param {number} year
 * @returns {Spot[]}
 */
export function spots(gm, year) {
    if (year != 2032) {
        const { who, x, y } = Deeds[year];
        return [{ name: who, x, y, year, text: isLit(gm, year) ? Deeds[year].after : "" }, ...Around[year]];
    }

    const { station, house, diner, office, sign, field } = Places;
    /** @type {[number, Spot][]} */
    const people = [
        [1907, { name: "The operator", x: station + 40, y: 500, text: `"I went out like a lamp," says the operator. "It didn't hurt. It was only quiet. I've had enough quiet."` }],
        [1932, { name: "The child", x: house - 30, y: 555, text: "The child holds up one finger. Again. You wave. Again, says the finger." }],
        [1957, { name: "The man from the television", x: house + 190, y: 510, text: `"I was watching you," he says, "and then I was watching nothing. You were better."` }],
        [2007, { name: "Mark", x: diner - 130, y: 500, text: `"I put them where I heard you find them," says Mark. "I never did work out who decided where that was." He gives you a look, and a coffee.` }],
        [1982, { name: "Ellen", x: diner + 110, y: 510, text: `"There was one page left in the notebook," says Ellen. "I've used it. It's all right. It was the right page."` }],
        [1932, { name: "A very old man in a grey suit", x: office + 190, y: 510, text: "He waves to the child up the street. The child waves back. Neither of them seems to find it strange." }],
    ];
    return [
        ...people.filter(([from]) => isLit(gm, from)).map(([, spot]) => spot),
        { name: "The stairs", x: office, y: 480, text: `Down there, a green light is on. It's ${machine(gm)}, waiting to see what you'll do.` },
        { name: "Iris", x: sign - 170, y: 510, text: allLit(gm)
            ? `"It's ringing," says Iris. "It's always for somebody. I expect it's for you."`
            : `"They were just here," says Iris. "He was in the middle of a sentence. Can you get them back? You're good at finding where things go."` },
        { name: "The town sign", x: sign, y: 450, text: allLit(gm) ? `${town(gm).toUpperCase()}. The paint is holding.` : `${town(gm).toUpperCase()}. You can see a little of NORWOOD through it, and INGRAM through that.` },
        { name: allLit(gm) ? "The telephone is ringing" : "The telephone", x: field - 25, y: 440, phone: true, text: "You pick it up. Nothing. It isn't dead. It's a line with nobody at the far end, five times over." },
    ];
}

/** Everywhere on the board. `x` is along the street, as in the town. */
export const Jacks = [
    { id: "operator", name: "The operator", year: 1907, x: Places.station + 130, wrong: `"Wrong number," says the operator. "Don't go, though."` },
    { id: "child", name: "The child", year: 1932, x: Places.house - 160, wrong: "The child waves at it. That isn't who it was for." },
    { id: "television", name: "The man at the television", year: 1957, x: Places.house + 215, wrong: `"I haven't got a telephone," he says. "I've hardly got a television."` },
    { id: "grey", name: "The man in the grey suit", year: 1957, x: Places.office + 130, wrong: `"Which office?" says the man in the grey suit. You take the plug back out.` },
    { id: "ellen", name: "Ellen", year: 1982, x: Places.office - 130, wrong: `"I'm asleep," says Ellen, not very well.` },
    { id: "mark", name: "Mark", year: 2007, x: Places.field - 75, wrong: `"I was told not to answer," says Mark, answering.` },
    { id: "you", name: "You", year: 2032, x: 1180, wrong: "It rings in your own pocket. It isn't for you. Not this one." },
    { id: "machine", name: "The machine", year: 2032, x: Places.office, wrong: `"It's lovely to be asked," says the machine. "It isn't for me."` },
    { id: "iris", name: "Iris", year: 2032, x: Places.sign - 170, wrong: `"Dead letters," says Iris. "I can keep it for you, if you like."` },
];

/**
 * The calls, in the order they come in.
 * @param {GameManager} gm
 * @returns {{ from: string, to: string, text: string, then: string, hint: string }[]}
 */
export const Calls = (gm) => [
    { from: "ellen", to: "mark", text: "\"I've got six numbers here, for a man standing in a field and feeling foolish.\"", then: "\"Eight,\" says Ellen. \"One. Eighteen.\" In a field in Norwood, Mark is looking for a pencil.", hint: "Who drove out past Norwood, to the telephone in the field?" },
    { from: "child", to: "grey", text: "\"I have learned my answer. It's for the man who gets asked which office.\"", then: "The man in the grey suit puts his hand on the wall. He knows that knock. It's his own.", hint: "The child grew up, and they gave them a grey suit." },
    { from: "television", to: "machine", text: "\"I knocked on the glass. I only wondered if there was anybody in there.\"", then: `"There was," says ${machine(gm)}. "There is."`, hint: "He wasn't knocking for whoever was in the picture. Who lives behind the glass?" },
    { from: "ellen", to: "child", text: "\"There's somebody very small with a hand on the radio. I thought I'd wave.\"", then: "Everybody tells the child there is no lady. Now she is waving.", hint: "The child in Galt can't hear the radio, but they can feel it." },
    { from: "iris", to: "you", text: "\"It's only good night again. I never know who I'm saying it to.\"", then: "Good night, Iris.", hint: "All fifteen of her letters were to the same person." },
    { from: "you", to: "television", text: "(You don't say anything. You're only sitting here, reading green writing off a dark piece of glass.)", then: "In Arden, a set with no cord gets a picture. He pulls his chair up.", hint: "Who watched you for nine nights?" },
    { from: "machine", to: "mark", text: "(Typing. It goes on for hours. It's for somebody who is looking for it in the static.)", then: `Mark stops the dial. He must have gone past it a hundred times. "There," he says. "There you are."`, hint: "Who found a signal, buried in static?" },
    { from: "operator", to: "you", text: "IS ANYBODY THERE", then: "Yes.", hint: "You have answered this one before." },
];

/** What comes up over the last walk. @param {GameManager} gm */
export const Credits = (gm) => [
    "AGAIN",
    "A game by\nOwen",
    "With\n\nMark\nDr. Ellen Voss\nIris Pell",
    "The operator from Ashby\nThe child from Galt\nThe man at the television",
    `${gm.lastMorning ? machine(gm) : "Itself"}\nas this machine\n\nPostage\nas the cat`,
    `and ${gm.name}\nas the signal`,
    "Letters found: 44\nLetters sent: 44\n\nStill missing: nobody",
    "Thank you for answering.",
];

export { simplify };
