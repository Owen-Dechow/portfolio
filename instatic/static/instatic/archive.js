// @ts-check

import { findLetter } from "./letters.js";
import { sound } from "./sound.js";
import { simplify } from "./users.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * The case drawers. Solving one gives the letter with the id in `letter`.
 * `needs` hides a drawer until it is in gm.found.
 * @type {{ title: string, letter: string, text: string, question: string, answers: string[], needs?: string }[]}
 */
const Drawers = [
    {
        title: "1907 ASHBY",
        letter: "ashby",
        text: `A strip of telegraph paper, and the operator's card.

            -.   ---   .-.   .--   ---   ---   -..

            A .-     B -...   C -.-.   D -..    E .      F ..-.
            G --.    H ....   I ..     J .---   K -.-    L .-..
            M --     N -.     O ---    P .--.   Q --.-   R .-.
            S ...    T -      U ..-    V ...-   W .--    X -..-
            Y -.--   Z --..`,
        question: "What does the strip say?",
        answers: ["norwood"],
    },
    {
        title: "1932 GALT",
        letter: "galt",
        text: `A page from a school notebook. A child's handwriting.

            Every night it hums before the light goes out.
            Little dots come first, and then the words.
            Look, I drew the lady who says them.
            Everybody tells me there is no lady.
            Now she is waving.

            The drawing has been cut out. Somebody has written in the margin:
            "The child had already told us her name."`,
        question: "What is the lady's name?",
        answers: ["ellen", "ellenvoss", "drellenvoss", "voss"],
    },
    {
        title: "1957 ARDEN",
        letter: "arden",
        text: `A photograph of a television. The cord is on the table beside it.

            On the back:
            "Before the picture settles it shows a year, for less than a second.
            It isn't this one. It isn't one we have a drawer for.
            Look at the drawers. You can work out which one it has to be."`,
        question: "Which year?",
        answers: ["2032"],
    },
    {
        title: "1982 INGRAM",
        letter: "ingram",
        text: `A time card for the night shift. E. VOSS is stamped in, and never stamped out.

            The date has been scratched off with a pin.
            Under it: "She still has an account somewhere. It will know."`,
        question: "What was the date?",
        answers: ["october9", "october9th", "october91982", "october9th1982", "9october", "9october1982", "oct9", "oct9th", "oct91982", "109", "1009", "1091982", "10091982", "10982", "100982"],
    },
    {
        title: "2007 NORWOOD",
        letter: "grey",
        needs: "letter exhibit",
        text: `This drawer is new. The label is still wet.

            There is one line on it, for a signature.`,
        question: "How does it sign?",
        answers: ["again"],
    },
];

/** @param {GameManager} gm */
export async function archive(gm) {
    const drawers = Drawers.filter(drawer => !drawer.needs || gm.found.has(drawer.needs));
    const drawer = await gm.select("Drawers", drawers);
    if (!drawer) return;

    if (!gm.found.has(`letter ${drawer.letter}`)) {
        await gm.addText(drawer.text);

        while (true) {
            const answer = simplify(await gm.getInput(`${drawer.question} (or quit)`));
            if (answer == "quit" || answer == "") return;
            if (drawer.answers.includes(answer)) break;
            sound.wrong();
            await gm.addText("The drawer doesn't move.");
        }

        await gm.addText("The drawer opens.");
    }

    await findLetter(gm, drawer.letter);

    // The first four drawers together release exhibit_9.
    const solved = Drawers.filter(d => !d.needs).every(d => gm.found.has(`letter ${d.letter}`));
    if (solved && !gm.found.has("archive")) {
        gm.found.add("archive");
        await gm.addText("Something new has been filed.");
    }
}
