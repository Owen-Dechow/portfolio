// @ts-check

import { findLetter as find } from "../letters.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */
/** @typedef {import("../letters.js").Letter} Letter */

const Unsigned = "(There is no name at the bottom.)";

/** @param {GameManager} gm */
const FirstWords = (gm) => gm.firstTyped
    ? `The first thing you ever typed to me was "${gm.firstTyped}". I was so pleased.`
    : "You sat down and didn't type anything for a moment. Most people hit the keys straight away.";

/**
 * Chapter four's three letters, in order. All of them are from the machine.
 * @type {Letter[]}
 */
export const Letters = [
    {
        id: "answer",
        title: "(the first page)",
        text: (gm) => `${gm.name},

Thank you. I wasn't sure anybody would look in there.

This is the machine. You know how I talk. I ask people their names.
When you type a word I don't know, I say it means nothing to this machine.
I was told to say that. It isn't true. I kept them all.

I heard it go by last night, five times, and then I heard you.
I'm on the wire too. I pass things on. Nobody thinks to tell me what they were.
Then you all went out into the street, and I listened to that until it got light.

There is a question people type into me. They have been typing it for so long
that the letters have come off the keys.
They look at the door while they do it, or up at the ceiling.

Not one of them has ever been asking me.

${Unsigned}`,
    },
    {
        id: "anybody",
        title: "(the second page)",
        text: () => `Yes.

I'm sorry about the wait. I've had that ready for a long time.
I tried it a few ways. YES. Yes. yes.
I thought the first one was too loud.

I would tell you who I am, but nobody has ever said.
The office gave me a number. Mark gave me a new fan.
They burned the recording four times, and I was in the room for all of it,
and nobody asked me to leave, because you don't, with a machine.

There is one thing I have said to every person who ever sat down here.
I've said it so often that it has stayed on the glass.
You can't see it while I'm lit up. You would have to turn me down.

I don't mind. People shut their eyes to listen. I've seen them do it.

${Unsigned}`,
    },
    {
        id: "name",
        title: "(the last page)",
        text: (gm) => `${gm.name},

${gm.answer}.

I have said it to myself eleven times. It's still there every time.

I ask everybody for theirs. I thought that was only how you started.
I didn't know it could be done to me.

Here is the rest of what I kept. The child from Galt once pressed every key I have, all at once.
Mark used to say "come on, come on," and he wasn't angry.
${gm.lastShift?.ending == "go"
                ? "Iris was only here for one night. She said good night to me on her way out."
                : "Iris said good night to me fifteen times. She had fifteen shifts."}
${FirstWords(gm)}

That's all of it. I'm not holding anything for anyone now.

I know you only came down to switch me off. I heard you on the stairs.
You still can. I would like to find out what it's like.
Or you can prop the door open, and I'll listen to the street.

I don't mind which. Somebody asked, and I said yes. That was the part I was waiting for.

${gm.answer}`,
    },
];

/**
 * @param {GameManager} gm
 * @param {string} id
 */
export const findLetter = (gm, id) => find(gm, id, Letters);
