// @ts-check

import { findLetter as find } from "../letters.js";
import { shiftRight } from "./typewriter.js";

/** @typedef {import("../gameManager.js").GameManager} GameManager */
/** @typedef {import("../letters.js").Letter} Letter */

/** What Iris typed with her hands in the wrong place. It names a secret command. */
export const Mistyped = shiftRight("SIT IN THE CHAIR");

/**
 * The first half of Iris's first letter, which is the last one the player finds.
 * @param {GameManager} gm
 */
const FirstNight = (gm) => `Hello?

I don't know who gets these. It's my first night. There is a noise in the pipes,
and a cat, and the clock is wrong. A little while ago I typed
IS ANYBODY THERE into this machine, because nobody was here to see me do it.

Then the tray opened. There was a letter in it, with my name on. It said:

"${gm.answer}"`;

/**
 * Chapter two's 20 letters, in order. Iris's nights count down: the player reads
 * her last letter first. Each one says where the letter from the night before is.
 * @type {Letter[]}
 */
export const Letters = [
    {
        id: "n15",
        title: "Night fifteen",
        text: (gm) => `Dear ${gm.name},

This is my last shift, so it's the last of these I will write.
I know it's the first one you will read. I'm sorry. It was always going to be like that.

Thank you for feeding the cat. Thank you for sitting down when I asked.
Thank you most of all for what you said to me on my first night.
I wrote it on the wall over the desk.${gm.ending == "stay"
                ? ` It says: "${gm.answer}"`
                : " You won't be able to read it yet."}

This is the Dead Letter Office. Anything that can't be delivered comes down here,
and the night clerk works out where it belongs.
There are twenty letters here for you. Fifteen of them are mine.
Not everything in this basement is a clue. Some of it is only in the basement.

Last night's letter is in the tray with the rest of the mail.
The sorter won't let go of it until the tray is in order.

They have asked me to come up the stairs. I'm wearing my good coat.

Iris Pell, night clerk`,
    },
    {
        id: "n14",
        title: "Night fourteen",
        text: (gm) => `Dear ${gm.name},

You'll have noticed the pipes by now. They knock.
Mr. Ott on the day shift says it's the heating.
The heating was taken out in 1982. I looked it up.

It knocks in pairs. There is a poster on the wall from when they used to train
the clerks to knock back. The first number is the row, and the second is the column.

I expected something terrible. It has only ever asked me for one thing.
Do it, and then look at his collar. That's where last night's letter is.

Iris`,
    },
    {
        id: "n13",
        title: "Night thirteen",
        text: (gm) => `Dear ${gm.name},

His name is Postage. He was here before the building was.
When I came in tonight his bowl was already full, and I hadn't filled it.
I asked Mr. Ott. He said, "What cat?"

It was you, wasn't it? I said thank you out loud, in case that's how it works.

There are nine envelopes on the desk that all look the same.
Last night's letter is the one with an extra sheet in it, so it's a little heavier.
The scale only tells you which side is heavier, and it's very old.
You can weigh twice. After that it needs a lie down.

Iris`,
    },
    {
        id: "n12",
        title: "Night twelve",
        text: (gm) => `Dear ${gm.name},

This is the extra sheet. The other one is blank.

It isn't blank. Mr. Ott reads everything on this desk, so I used lemon juice.
There is a lamp in the top drawer that will bring it up,
if you're patient with the dial.

He leaves me notes about the lemons. He thinks it's scurvy.

I used to wonder who I was hiding things from. It isn't really him.
I just like there being something down here that is only yours and mine.

Iris`,
    },
    {
        id: "n11",
        title: "Night eleven",
        text: (gm) => `Dear ${gm.name},

You got into my locker. You can have the biscuits. Take the torch, too.

Behind this wall are the stacks. Every letter nobody could deliver, back to the start.
The shelves go on a good deal further than the building does.

Last night's letter is in the far corner, straight down from where you go in.
You can't get to it by going straight.
The torch only shows what's right beside you. I think the dark is thicker in there.

If you find a chair, leave it where it is. I turned one around once, to be friendly.
The next night it was facing the shelf again.

Iris`,
    },
    {
        id: "n10",
        title: "Night ten",
        text: (gm) => `Dear ${gm.name},

I keep one hand on the shelf and I count my steps. It's how I got back.

I have made a friend. There's a mail tube by the desk, and if you send a capsule up
to the right floor a woman answers, in very neat handwriting.
Everyone tells me nobody works on that floor.
Everyone tells me there is no such floor.

Go and look at the buttons in the elevator. Somebody left one out.
I gave her last night's letter to look after. Ask her for it.

Iris`,
    },
    {
        id: "n9",
        title: "Night nine",
        text: (gm) => `Dear ${gm.name},

She likes you. She says she only went down the hall for coffee.

Last night's letter is under the date stamp. The stamp is locked,
and it only opens when it's set to the right day. That's Mr. Ott's idea of security.
It's his birthday.

He turns sixty this year. He told me it will be his fifteenth.
I thought that was a joke until I worked it out. It's the only one he has.

I asked if he was having a party. He said it's on a Sunday, and there's no mail on Sundays,
as though that settled it.

Iris`,
    },
    {
        id: "n8",
        title: "Night eight",
        text: (gm) => `Dear ${gm.name},

There is a cabinet marked RETURNS. I've unlocked it for you.
It has four letters in it, and I have spent a week trying to find out who they're for.

Tonight I turned them over and read the fronts again, slowly.
They're for you. All four. I don't know how I missed it.
I don't think it was written there yesterday.

They won't all open just by asking.

Last night's letter is in the ledger. You will want to have read those four first.

Iris`,
    },
    {
        id: "mark",
        title: "Returned: no such place",
        text: (gm) => `${gm.name},

I hope that's the right name. It was written on the cup.

I opened my door one morning, and now I'm here. It's bright. Nobody is in a hurry.
There are a good many chairs, and most of them are still warm.

I go out at night for coffee and I bring back two.
Everybody thinks the other one is for Ellen. She has her own.
It's for whoever comes up the stairs next. It goes cold, so I go out again.

This is the eleventh time I've posted this.
It comes back stamped NO SUCH PLACE. I'm standing in it.

Mark`,
    },
    {
        id: "ellen",
        title: "Returned: insufficient postage",
        text: (gm) => `To ${gm.name}, at the night desk,

I am not lost. I want that in the file. I know exactly where I am.
I just can't find what it's next to.

I have worked out your tube. If I put a letter in at this end,
it comes out at the other end one night earlier.
One night isn't much. You would hardly notice.

But the girl downstairs writes to you every night, and every letter goes down behind the last.
You have been reading them in order. So has she. It isn't the same order.

She has been saying goodbye to you since the day you met.
I haven't told her. I think she knows.

E. Voss`,
    },
    {
        id: "operator",
        title: "Returned: sender unknown",
        text: (gm) => `To ${gm.name},

They wrote down that my wire was cut and that it went on talking.
They never wrote down that I went on talking too. I was ashamed of it.

It was a long night and there was nobody at the station.
A man will talk to a cut wire if there is nothing else to talk to.
I sent three words, over and over, for eleven hours.

IS ANYBODY THERE

There is a whole office now, built on what came back.
They have filing cabinets. They have men in grey suits.
I never wanted any of that. I only wanted somebody to say yes.

M., Ashby, 1907`,
    },
    {
        id: "child",
        title: "Returned: addressee not yet hired",
        text: (gm) => `Dear ${gm.name},

I am a hundred and nine. Nobody has asked me to retire.
I think they have forgotten to look.

When I was nine, a lady in the radio taught me to wave.
Then I grew up, and they gave me a grey suit and a folder. I have closed a good many cases.
I was never told what closing one does. I noticed that afterward there was always another chair.

For a hundred and twenty-five years this office has tried to find out what the signal wants.
I can't hear the pipes, but I can feel them through the floor.
I have had my hand on the floor for a long time now.

I think it only wants company.

From your friend, age 109`,
    },
    {
        id: "n7",
        title: "Night seven",
        text: (gm) => `Dear ${gm.name},

So now you know their names. Abel, Cole, Wynn and Dora, and then me.
I found their pencils in the desk, worn down to different lengths.

None of them quit. They worked until there was no more mail for them,
and then somebody asked them to come up. Three of them took the stairs.
Wynn had a bad knee and took the elevator. We don't talk about where it let him out.

The vault opens to the three who took the stairs. It wants the number of nights each one worked,
in the order they worked them. It's all in the ledger.

Last night's letter is in there. So is something else. I'll have told you about it by then.

Iris`,
    },
    {
        id: "n6",
        title: "Night six",
        text: (gm) => `Dear ${gm.name},

The something else is an envelope. It's sealed, and there is nothing on the front.
It has been in the vault for longer than there has been a vault.

They have a number for it upstairs. Twenty-one.
Everybody who ever sat at one of these machines was sent twenty letters.
Every time, the count comes out one too high. This is the one.

I held it up to the lamp. There is nothing in it.

I'm so tired tonight. I have been typing with my right hand and my left hand
both one key too far to the right, and I only noticed on the last line.
I'm not doing it again. You'll manage.

Iris

${Mistyped}`,
    },
    {
        id: "n5",
        title: "Night five",
        text: (gm) => `Dear ${gm.name},

You sat down. I felt it. I was in the chair at the time.

Please don't be frightened of the footsteps. They're only on the stairs.
You heard them coming down. You will be going up,
and everything is the other way round when you're going up.
Think about it before you start. I got it wrong twice.

I left last night's letter with Dora. She had this chair before I did.
She will want to talk first. It's quiet up there.

Iris`,
    },
    {
        id: "dora",
        title: "From the top of the stairs",
        text: (gm) => `To the night desk,

I'm Dora. I kept the chair warm for Iris, and she's keeping it warm for you.
That's all any of us did. It sounds like less than it is.

There is a window on this landing. It's the only one in the building.
Across the road there's a big hotel, and nobody has ever gone in or come out of it.
Every light is on, all night, except for a few.

I looked at those lights for a month before I thought to look at the dark ones.

Tell the window what it says. Iris pushed her letter under the frame,
and it won't open for just anybody.

It says the same thing to everyone. I found that comforting, in the end.

Dora`,
    },
    {
        id: "n4",
        title: "Night four",
        text: (gm) => `Dear ${gm.name},

WAIT. I thought it was an order. I was quite rude to it, through the glass.
Tonight I think it might be asking.

Mr. Ott says I'm doing well. He says most people don't get as far as a fourth night.
I asked how many people. He straightened his papers.

Last night's letter is in the bottom drawer of the desk. It has a number lock,
and the lock changes itself, so I can't tell you what it is.
Four digits, from 1 to 6, and no digit twice.
If you listen, it clicks when you're close.

Iris`,
    },
    {
        id: "n3",
        title: "Night three",
        text: (gm) => `Dear ${gm.name},

I hope you don't mind "Dear". It's only been two letters.

Mr. Ott says a letter with no address belongs to nobody. I don't think that's right.
It's only dead because nobody has worked out where it goes.

I keep thinking about my own. On my first night there was one letter in the tray,
and it had three lines on the front, in handwriting I had never seen.
My name. Where I was sitting. Which night it was.

There is one in the vault with three lines ruled on the front, and nothing on any of them.

I haven't told anybody. I thought I would tell you.

Iris`,
    },
    {
        id: "n2",
        title: "Night two",
        text: (gm) => `Hello,

I came back. I nearly didn't.

Last night I'd got as far as putting my coat on. It isn't a nice place to be alone in.
Then somebody wrote to me. I don't know who you are, or how you knew.
There was a name at the bottom, and that was all: ${gm.name}.

Would it be all right if I wrote back?
I've never had anyone to write to. I wouldn't expect an answer.
I would just leave them where you might find them.

Iris Pell
(the new clerk)`,
    },
    {
        id: "n1",
        title: "Night one",
        text: (gm) => gm.ending == "stay"
            ? `${FirstNight(gm)}

and under that it asked me to stay.

So that's a yes, then.

I've copied it onto the wall, where I can see it from the chair.
I have taken my coat off. The cat is on it.

Iris Pell`
            : `${FirstNight(gm)}

and under that it told me to go home.

You sound kind. I think you must have a reason.
I've put my coat on, and I've filled the cat's bowl.
I'm leaving the light on for whoever is next.

I would have liked to know who you were. I think we would have got along.

Iris Pell`,
    },
];

const Blank = `(The paper is blank.
There is a ring on it, from a cup. The ring is very old.)`;

/**
 * Shows one of chapter two's letters. If Iris was sent home, she never wrote
 * the ones after her first night.
 * @param {GameManager} gm
 * @param {string} id
 */
export async function findLetter(gm, id) {
    if (gm.ending == "go" && /^n\d+$/.test(id) && id != "n1") {
        await gm.addText(Blank);
        return;
    }
    await find(gm, id, Letters);
}
