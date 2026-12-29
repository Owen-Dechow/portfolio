// @ts-check

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * What Ellen wrote about one day of playing. The numbers come from gm.note().
 * @param {Record<string, any>} day
 */
function write(day) {
    const lines = [`They sat down at ${day.start}. I had already sharpened the pencil.`];

    if (day.typed) lines.push(`They will type ${day.typed} ${day.typed == 1 ? "thing" : "things"}. I have left room for more.`);
    if (day.letters) lines.push(`${day.letters == 1 ? "One letter" : `${day.letters} letters`} found. They read quickly when they are nervous.`);
    if (day.wrong == 1) lines.push("They got a password wrong. I said the right one out loud, but it doesn't carry.");
    if (day.wrong > 1) lines.push(`They got a password wrong ${day.wrong} times. I said the right one out loud, but it doesn't carry.`);
    if (day.word) lines.push(`They typed "${day.word}". The machine told them it meant nothing. It was being kind.`);
    if (day.calls) lines.push("They used the telephone. I let it ring as long as I could stand to.");
    if (day.mines) lines.push("They lost at mines, and said something to the screen. I won't write down what.");

    lines.push("At some point they looked behind them. There was nothing there yet.");
    return lines.join("\n\n");
}

/** @param {GameManager} gm */
export async function notebook(gm) {
    // Every page is dated the day after it happened.
    const pages = Object.entries(gm.days).map(([date, day]) => {
        const dated = new Date(date);
        dated.setDate(dated.getDate() + 1);
        return {
            title: dated.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
            text: write(day),
        };
    });
    pages.push({
        title: "the next page",
        text: "Blank.\n\nThe pencil has left a mark on it from the page after.",
    });

    const page = await gm.select("Ellen's handwriting. The ink on the last page is wet.", pages);
    if (page) await gm.addText(page.text);
}
