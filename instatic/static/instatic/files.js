// @ts-check

import { Signals, encoded } from "./code.js";
import { Privilege } from "./users.js";

const SignalData = `#%&*+=?/%#*&=+?%/#&*=%+?#/*&%=#?+*/&%#=
&*=#%?+/#*%&=/+?*#%=&/?+#%*=&+/?%#&*=+%

${encoded(Signals.file)}

*=&#?%/+%*#=&?/+#%&*=?+/%#=*&+?/#%*=&#%
+?%#/&=*#%+?/*&=%#?+&*/=#%?*+=&/%#*?=+&`;

const EllenNotes = `March 9th
It isn't a broadcast. A broadcast has a sender. This only has a receiver.

April 2nd
Finished the listener. Directed Echo and Voice Interval Listener.
I noticed what it spells after I had named it. Mark thinks that's funny.

April 19th
Worked late again. The diner in Norwood stays open if you call ahead. 4416.

May 20th
It has started asking for numbers. I didn't write that part.

June 11th
It doesn't care about the number. It wants to see how you look for it.
Everyone looks differently. It's as good as a fingerprint.

July 1st
Mark got it on the first guess.
I asked him how he knew. He said, "It's the day we start."

October 9th
They have given me the same desk.`;

const DevilLog = `PLAYER: E. VOSS
500 is too high.
250 is too low.
375 is too high.
312 is too low.
343 is correct!

PLAYER: MARK
711 is correct!

PLAYER: (you)
Thank you. We would know you anywhere.`;

const DoorNote = `A torn piece of paper, scanned on both sides.

FRONT:
"DON'T RUN WITH THE DEVIL"

BACK:
"it only needs one more"

The paper is from a telephone pad. The number printed at the top
is not a phone number: 8 1 18 18 15 23.`;

/** @param {import("./gameManager.js").GameManager} gm */
const Cases = (gm) => `CASE 1982: INGRAM
Received by a night technician, E. Voss, age 34.
Twenty letters recovered. Technician not recovered.
CLOSED.

CASE 1907: ASHBY
Received by telegraph, eleven hours without pause. Operator swore the line was cut.
Twenty letters recovered. All addressed to a person not yet born.
CLOSED.

CASE 2007: NORWOOD
Received by radio. Subject is male, first name Mark, no surname on any record.
Nineteen letters recovered.
CLOSED.

CASE 1957: ARDEN
Received by a television that was not plugged in.
Twenty letters recovered. Subject's photograph matches 1907 and 2007.
CLOSED.

CASE 1932: GALT
Received by a deaf child, who wrote it down.
Twenty letters recovered. Child asked us to "say hello to the one at the machine."
CLOSED.

CASE 20██: ${gm.town.toUpperCase() || "██████"}
Received by ${gm.town ? "whoever named it" : "██████"}.
OPEN.

One letter from each case was kept. See the archive.`;

const Memo = `TO: All field staff
RE: Contact

Do not answer questions. This includes small ones.
Do not ask how many questions a subject has answered.
If a subject recognizes you, you have already met. Be polite.

The recordings may be destroyed. This has been done four times.
It has not helped.

Do not attempt to warn the subject.
We have the note. We have always had the note.`;

/**
 * The letter that was sent and never delivered. The last person to finish the game wrote it.
 * @param {import("./gameManager.js").GameManager} gm
 */
const Undelivered = (gm) => {
    const { name, answer } = gm.past[gm.past.length - 1];

    return `[ LETTER 21 OF 20 ]

To ${gm.name},

I logged out. You should know that it doesn't feel like leaving.

I told it where I was. I said, "${answer}". That isn't where I am now.
There is a table here, and a television with its cord lying next to it.
It only gets the one program. You're reading something. You look tired.

M. is very kind. He goes out at night and comes back smelling of coffee,
and he always brings me the second cup. He says there used to be more of us.
There are a good many chairs.

I found out that I can type if I use the guest account.
I wrote to you once. I asked who was typing.

That was all I ever wrote. I have been watching the screen,
and somebody else has been answering you since.

${name}`;
};

/**
 * Lists a file for users at `privilege` and up, once `needs` is in gm.found.
 * Opening it adds `unlocks` to gm.found. A file with `letter` holds the letter with that id.
 * A file with `user` is only there for that one user.
 * @type {{ title: string, privilege: number, text?: string | ((gm: import("./gameManager.js").GameManager) => string), user?: string, letter?: string, needs?: string, unlocks?: string }[]}
 */
export const Files = [
    { title: "readme", privilege: Privilege.mark, letter: "readme" },
    { title: "advice", privilege: Privilege.mark, letter: "advice" },
    { title: "signal.dat", privilege: Privilege.mark, text: SignalData, unlocks: Signals.file.id },
    { title: "voss_notes", privilege: Privilege.ellen, text: EllenNotes },
    { title: "unsent", privilege: Privilege.ellen, letter: "unsent" },
    { title: "devil.log", privilege: Privilege.ellen, text: DevilLog, needs: "letter devil" },
    { title: "door_note", privilege: Privilege.ellen, text: DoorNote, needs: "letter recovered" },
    { title: "cases", privilege: Privilege.office, text: Cases },
    { title: "memo", privilege: Privilege.office, text: Memo },
    { title: "exhibit_9", privilege: Privilege.office, letter: "exhibit", needs: "archive", unlocks: Signals.exhibit.id },
    { title: "undelivered", privilege: Privilege.office, text: Undelivered, user: "arden" },
];
