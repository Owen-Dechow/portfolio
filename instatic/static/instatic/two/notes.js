// @ts-check

import { unlocked } from "../command.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */

/**
 * What Mr. Ott on the day shift leaves on the desk, oldest first. Each note
 * turns up once `needs` is in gm.found. None of these are clues.
 * @type {{ id: string, title: string, needs: string, text: string }[]}
 */
const Notes = [
    {
        id: "welcome",
        title: "Welcome",
        needs: "letter n14",
        text: `Night Clerk,

            Welcome to the Dead Letter Office. Please initial the sheet.
            Please do not initial the other sheet. We don't know whose that is.

            R. Ott, Day Supervisor`,
    },
    {
        id: "crumbs",
        title: "Crumbs",
        needs: "letter n12",
        text: `Night Clerk,

            There were crumbs on the scale. There were also paw prints on the scale.
            As I have said before, there is no cat. Please ask it to stay off the scale.

            R. Ott`,
    },
    {
        id: "torch",
        title: "Torch",
        needs: "letter n10",
        text: `Night Clerk,

            The torch was returned with its batteries in backward and it still works.
            I would rather not have noticed that.

            If you go into the stacks, please come out by the same door.
            We had to repaint after the last time.

            R. Ott`,
    },
    {
        id: "cake",
        title: "Cake",
        needs: "letter n8",
        text: `Night Clerk,

            Somebody left a cake on my desk. It had fifteen candles.
            I am not upset. I would like to know who told you.
            I had two slices. The second was for the morning, but I had it then.

            Thank you.

            R. Ott`,
    },
    {
        id: "chairs",
        title: "Chairs",
        needs: "letter n5",
        text: `Night Clerk,

            Facilities counted the chairs again and there is one more than last week.
            That's you, I expect. Congratulations.

            R. Ott`,
    },
    {
        id: "sleep",
        title: "(no title)",
        needs: "letter n3",
        text: `Night Clerk,

            I sometimes come down at night when I can't sleep. I don't come in.
            I stand on the other side of the door for a bit and listen to somebody typing.
            I hope that isn't strange. It's a comfort to know someone has the desk.

            I never could make it past a fourth night, myself.

            Robert`,
    },
];

/**
 * How many notes have turned up since this was last called.
 * @param {GameManager} gm
 */
export function newNotes(gm) {
    const arrived = unlocked(gm, Notes).filter(({ id }) => !gm.found.has(`note ${id}`));
    for (const { id } of arrived) gm.found.add(`note ${id}`);
    return arrived.length;
}

/** @param {GameManager} gm */
export async function notes(gm) {
    const note = await gm.select("Notes from the day shift", unlocked(gm, Notes).map(note => ({
        ...note,
        title: note.title + (gm.found.has(`read note ${note.id}`) ? "" : " (new)"),
    })));
    if (!note) return;

    gm.found.add(`read note ${note.id}`);
    await gm.addText(note.text);
}
