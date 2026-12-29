// @ts-check

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * Mark's voicemail, oldest first. Each message arrives once `needs` is in gm.found.
 * None of these are clues.
 * @type {(gm: GameManager) => { id: string, title: string, needs: string, text: string }[]}
 */
const Messages = (gm) => [
    {
        id: "dale",
        title: "July 12th, 8:40 AM",
        needs: "user mark",
        text: `"Mark, it's Dale, downstairs. Rent's fine, it's not about the rent.

            It's the walking. Up and down over my head, all night long.
            I know you said you work nights. That's why I'm calling.

            Who's up there when you're out?"`,
    },
    {
        id: "dentist",
        title: "July 14th, 11:05 AM",
        needs: "letter phone",
        text: `"Hello, this is the dentist's office, returning your call.

            Yes, we can confirm the records you asked about are yours.
            We're a little confused, though. You said you needed them
            so that somebody would be able to recognize you.

            Anyway. You're due for a cleaning."`,
    },
    {
        id: "diner",
        title: "July 17th, 10:22 PM",
        needs: "letter call",
        text: `"Hi, hon, it's the diner. You left your hat again.

            Don't drive back for it. Your friend says he'll bring it to you.
            He says he knows the way."`,
    },
    {
        id: "grass",
        title: "July 19th, 3:15 AM",
        needs: "letter recovered",
        text: `(Somebody walking through tall grass.)

            (They stop.)

            (They seem to be listening to the message being recorded.)`,
    },
    {
        id: "mark",
        title: "July 23rd, 6:00 AM",
        needs: "letter door",
        text: `"Hi. It's Mark. I suppose I'm leaving this for myself.

            I'm all right. I wanted somebody to have that on a recording.
            It's very bright, and nobody here is in any hurry.
            I keep thinking I left the machine on.

            If I'm not the one who picked this up, would you leave it on?
            It's how we see you."`,
    },
    {
        id: "typing",
        title: "(no date)",
        needs: "letter self",
        text: `(Keys. Somebody typing, not very fast.)

            ${gm.history.slice(-3).map(entry => `> ${entry.text}`).join("\n")}

            (The typing stops. They have started to read.)`,
    },
];

/**
 * How many messages have arrived since this was last called.
 * @param {GameManager} gm
 */
export function newMessages(gm) {
    const arrived = Messages(gm).filter(message =>
        gm.found.has(message.needs) && !gm.found.has(`message ${message.id}`));
    for (const message of arrived) gm.found.add(`message ${message.id}`);
    return arrived.length;
}

/** @param {GameManager} gm */
export async function messages(gm) {
    const arrived = Messages(gm)
        .filter(message => gm.found.has(message.needs))
        .map(message => ({
            ...message,
            title: message.title + (gm.found.has(`heard ${message.id}`) ? "" : " (new)"),
        }));

    const message = await gm.select("Messages for Mark", arrived);
    if (!message) return;

    gm.found.add(`message ${message.id}`);
    gm.found.add(`heard ${message.id}`);
    await gm.wait(1);
    await gm.addText(message.text);
}
