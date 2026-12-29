// @ts-check

import { Signals, encoded } from "./code.js";
import { sound } from "./sound.js";

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/** @param {GameManager} gm */
const Ending = (gm) => gm.ending == "send"
    ? `It came through tonight, a little after nine.
I nearly missed it. I had the dial between stations.

It sounds like someone typing.

I don't know who you are yet. I will play it again tomorrow, slower.
There is a name at the beginning, and I think I will write to it.
I already know how the first line goes:

"When I first began searching, they told me I was chasing shadows."`
    : `You erased it. I know, because I have a recording of you erasing it.

I have played it for Ellen. She says it changes nothing.
There was a signal in 1907, and nobody had built you yet.
Somebody sent it. I had always hoped it was you.

If it wasn't, then something else learned how you type.
Ask yourself which of these letters sounded like me.`;

/** @typedef {{ id: string, title: string, text: (gm: GameManager) => string }} Letter */

/**
 * The 20 letters, in order. Finding one adds "letter " and its id to gm.found.
 * @type {Letter[]}
 */
export const Letters = [
    {
        id: "first",
        title: "July 11th, 2007",
        text: (gm) => `Dear ${gm.name}${gm.past.length > 0 ? ", again" : ""},

When I first began searching, they told me I was chasing shadows,
but the deeper I looked, the more certain I became I had found it.
What is static? Is static nothing? Is nothing something?
The questions multiplied.

What I found, I couldn't believe.
A signal, buried in static.
Not from here. Not from now.

I couldn't share it with the world. Not without hurting them.
But you... you might be able to.
I've hidden their message on this machine.
You're the only one I trust to share it.

There are twenty letters. This is the first.${gm.town ? `

I keep hearing about a place called ${gm.town}. I can't find it on any map.` : ""}

Mark,
July 11th, 2007`,
    },
    {
        id: "riddle",
        title: "July 13th, 2007",
        text: (gm) => `${gm.name},

While I was searching I found, encoded in the static, a riddle.
The riddle was what first convinced me there was something else hidden...

"
When you speak I repeat.
All you say I say back.
I live in caves and empty rooms.
But while you listen I fade away.
What am I?
"

I'll leave more information in a file named "readme".

Mark, July 13th, 2007`,
    },
    {
        id: "readme",
        title: "July 14th, 2007",
        text: (gm) => `${gm.name},

You solved the riddle.
I thought you would; you were always good at riddles.

The signal I found wasn't just noise.
It was layered, encoded: like a whisper beneath thunder.
I traced it to a pattern, then to a location...

Mark, July 14th, 2007`,
    },
    {
        id: "advice",
        title: "July 15th, 2007",
        text: (gm) => `${gm.name},

While I was still deciphering the static, a note was left for me at my door.
It came this morning. I do not know who the note was from.
It contained only one line.
A warning.

"DON'T RUN WITH THE DEVIL"

I don't yet know what that means.

Mark, July 15th, 2007`,
    },
    {
        id: "phone",
        title: "July 16th, 2007",
        text: (gm) => `${gm.name},

I drove out to it. Nine miles past Norwood the road stops, and there is a field.
In the field there is a telephone on a pole. No wires go in or out of it.
I stood there for an hour feeling foolish. Then it rang.

A woman was reading numbers. She read them twice and hung up.

8. 1. 18. 18. 15. 23.

I know the voice. I have worked across the hall from it since March.
I called Ellen Voss at home and she picked up on the first ring.
She said she had been asleep. Then she asked me how the field was.

She has always kept an account on this machine.

Mark, July 16th, 2007`,
    },
    {
        id: "photo",
        title: "July 16th, 2007, night",
        text: (gm) => `${gm.name},

I took one roll of film out there. Twenty-four pictures of an empty field.
Only one came out. You have just seen it.

I was alone. I want that written down somewhere.

I have been looking at the figure under a glass. One hand is raised.
At first I thought it was waving at me.
I think now that it is holding something to its ear.

The number on the box has been out of service since 1982.
I checked. Then I checked who had asked them to disconnect it.
They gave me my own name.

Mark, July 16th, 2007`,
    },
    {
        id: "unsent",
        title: "July 17th, 2007",
        text: (gm) => `${gm.name},

I am leaving this one with Ellen's things. She won't be back for them.
Her desk is empty. Personnel has no record of a Dr. Voss.
The man who has the office next to hers says it has always been a closet.

I had the warning wrong. I thought it was about a person.
It is one of her programs. "Don't run with" is a strange way to put it,
unless whoever wrote it had very little time, or very little paper.

I am going to run it. I think I already have.

Mark, July 17th, 2007`,
    },
    {
        id: "call",
        title: "July 18th, 2007",
        text: (gm) => `${gm.name},

I went back to the field tonight. I had been there ten minutes when it rang.
I picked it up and I didn't say anything, and neither did whoever was calling.

It wasn't silence, though. I could hear a room.
A chair. A small fan running. And keys, somebody typing, not very fast.
They would stop, as if they were reading, and then go on again.

I stayed on the line until it went dead.
Driving home I realized I had been hearing that same typing for a week.

Was that you?

Mark, July 18th, 2007`,
    },
    {
        id: "devil",
        title: "July 19th, 2007",
        text: (gm) => `${gm.name},

So you played it too.

Ten questions will find one number in a thousand. Too high, too low, too high.
Every answer cuts the world in half. I kept thinking about that afterward.
You would need thirty-three to find one person out of everyone alive.

Then I went back over the last two weeks. Every odd phone call.
Every stranger who stopped me to ask a small, pointless question.
Was I left-handed. Did I live north of the river.
I wrote them all down and I counted them.

Thirty-two.

I have been careful not to speak to anyone since.
I wrote about it last night and then deleted the file.
You know how well things stay deleted here.

Mark, July 19th, 2007`,
    },
    {
        id: "recovered",
        title: "July 20th, 2007",
        text: (gm) => `${gm.name},

I compared the handwriting on the note. It's mine.
I have not written it yet.

A man came by this afternoon. Grey suit, no car. He said he was from the office.
I asked which office and he said, "Yes."
He had a folder with my name on it. It was old. The corners had gone soft.
The stamp on the front said CLOSED, and I read the date upside down.
It was one week to the day after the note came to my door.

I asked him what happens then.
He looked at me the way you look at a photograph.

He has an account here now. I didn't make it.

Mark, July 20th, 2007`,
    },
    {
        id: "ashby",
        title: "Ashby, 1907",
        text: (gm) => `To ${gm.name}, at the machine,

I have worked the wire at Ashby for eleven years and I never knew one
to talk with its end cut. I am holding the end of it in my hand as I write.

It spelled out a town. There is no such town in this state.
Then it spelled your name, and said you would want to know how I had it.

I asked it who was sending. It answered, YOU ARE.
I asked it who was receiving. It gave the same reply.

Some men came and took my photograph for their records.
My wife has seen it. She says it is a good likeness,
but she does not know the man.

M., March 1907`,
    },
    {
        id: "galt",
        title: "Galt, 1932",
        text: (gm) => `Dear ${gm.name},

My teacher says to write to somebody far away.
The lady says you are the farthest, but not in miles.

I can't hear the radio. I put my hand on it and then it is in my hand.
Father says it is only the motor. It does not have a motor.

The lady is teaching me what to say when I am grown.
A man will ask me which office. I am supposed to say yes.
I told her that is not an answer. She laughed. I saw her laugh.

I hope you are not lonely at the machine.

From your friend, age 9`,
    },
    {
        id: "arden",
        title: "Arden, 1957",
        text: (gm) => `${gm.name},

The set is not plugged in. I have the cord here on the table.

There is only one program. It shows a person sitting in front of a dark
piece of glass with green writing on it. That is all that ever happens.
They read. Sometimes they lean in. I have watched for nine nights.

You don't look unhappy. I wanted to tell you that.

Tonight I felt foolish and I knocked on the screen, twice, not hard.

You haven't heard it yet. But you were about here in the letter when I did.

M., November 1957`,
    },
    {
        id: "ingram",
        title: "Ingram, October 9th, 1982",
        text: (gm) => `${gm.name},

They are going to say I disappeared. I went down the hall for coffee.

When I came back it was the same desk and the same chair, still warm,
but the calendar said March and the year was wrong by twenty-five.
A man across the hall said, "Good morning, Ellen," as if he always had.

In the top drawer there was a notebook in my handwriting.
It explains how to build a thing that listens.
I suppose I had better build it, so that I can write the notebook.

He is going to telephone me one night and ask about a field.
I have decided to tell him I was asleep. He'll have enough to worry about.

E. Voss`,
    },
    {
        id: "exhibit",
        title: "July 21st, 2007",
        text: (gm) => `${gm.name},

If you're reading this, it was taken from me and put in a bag with a number on it.
Good. That means you got into their files.

I'm not the first. You have read what the others left for you.
It never visits the same town twice, but it isn't choosing them at random.
Put the towns in the order it came to them. It has been signing its work.

There is a drawer with my year on it now. It opens to the signature.

The rest I can only say in its own language:

${encoded(Signals.exhibit)}

Mark, July 21st, 2007`,
    },
    {
        id: "grey",
        title: "(on plain grey paper)",
        text: (gm) => `${gm.name},

We are not permitted to write to you. I have waited until I am very old.

I went to see him on the 20th. He asked me something at the door.
I have been deaf since I was born, and he was looking down at my folder,
so I could not see his mouth. I gave him the answer I was taught.
You have read my other letter. You know who taught me.

We have burned the recording four times. I lit two of the fires.
Each time, somebody sat down in a new town and heard it anyway.

I will tell you the one thing I have noticed, in seventy-five years.
Look at the records. Not one of them ever logged out.
I don't know that it would help. I only know that nobody has tried.

She still waves.`,
    },
    {
        id: "tape",
        title: "July 22nd, 2007",
        text: (gm) => `${gm.name},

Now you've heard it. That is all I ever found in the static.
Someone sitting at my machine, typing. Your name first, then everything after.
I heard you solve the riddle before I had shown it to anyone.

I'm sorry. I let you think we knew each other.
I have never met you. I only know how you think.

I built all of this from the recording. I put each letter where I had heard
you find it. I don't know who decided where they went. I only listened.

There is one letter on the tape I can't account for.
You find it when you finally look yourself up.

It's almost morning. Somebody is at the door, and I think I know what they'll ask.
If you want to know who it was, do what I did. This machine remembers what I did.

Mark, July 22nd, 2007`,
    },
    {
        id: "door",
        title: "July 22nd, 2007, morning",
        text: (gm) => `${gm.name},

I opened the door.

It was a man of about my height. He had a torn piece of paper in his hand
and he looked as if he had been driving all night.
He said, "I'm early. I'm a week early. I'm sorry."

I know that coat. It was hanging behind me.

I waited for the question, but he didn't ask me anything at all.
He looked past me, at the machine, and he said,
"Have they got this far?"

I said yes.
He seemed so relieved. He asked if he could sit down.

There was only the one chair.

Mark, July 22nd, 2007`,
    },
    {
        id: "self",
        title: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
        text: (gm) => `Mark,

You won't remember me writing this. Neither will I.

There is one more account on this machine, and I have been using it all along.
It opens with a number. They stopped one short with you.
They won't with me.

When it asks, it already knows. It only wants to hear how I say it.
After that the tape is finished, and somebody has to decide what to do with it.
I have read this letter many times and it never says what I chose.

Ellen says hello. She hasn't aged a day.

${gm.name}`,
    },
    {
        id: "last",
        title: "(no date)",
        text: (gm) => `${gm.name},

${Ending(gm)}

It asked where you were. On the tape you say, "${gm.answer}".
I went there this afternoon. There was a field, and a telephone.
It was already ringing.

It was for you.

Mark`,
    },
];

/**
 * Shows a letter and adds it to the log. A letter can only be found once.
 * @param {GameManager} gm
 * @param {string} id
 * @param {Letter[]} [letters] The chapter's letters.
 */
export async function findLetter(gm, id, letters = Letters) {
    const index = letters.findIndex(letter => letter.id == id);

    if (!gm.found.has(`letter ${id}`)) {
        gm.found.add(`letter ${id}`);
        sound.letter();
        gm.note("letters");
        await gm.addText(`[ LETTER ${index + 1} OF ${letters.length} ]`);
    }

    await gm.addText(letters[index].text(gm));
}
