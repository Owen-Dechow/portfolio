// @ts-check

import { GameManager } from "./gameManager.js";
import { chooseChapter } from "./chapters.js";
import { runInput } from "./command.js";
import { sound } from "./sound.js";

document.addEventListener("DOMContentLoaded", async () => {
    const gm = new GameManager();

    // @ts-ignore
    gm.terminal = document.querySelector(".terminal");

    // Keeps the newest text in view whenever something is added to the screen.
    new ResizeObserver(() => scrollTo(0, document.documentElement.scrollHeight)).observe(gm.terminal);

    // The on-screen keyboard makes the page shorter.
    addEventListener("resize", () => {
        if (gm.active instanceof HTMLInputElement) scrollTo(0, document.documentElement.scrollHeight);
    });

    for (const type of ["keydown", "pointerup"]) {
        document.addEventListener(type, () => sound.start(), { capture: true, once: true });
    }

    // If the player lost their place, pressing any key puts them back where they were.
    document.addEventListener("keydown", () => {
        if (document.activeElement != gm.active) gm.active?.focus();
    });

    const { chapter, userId } = await chooseChapter(gm);
    const isNew = gm.name == "";

    while (gm.name == "") {
        gm.name = (await gm.getInput("Type your name, then press ENTER")).trim();
    }
    const users = chapter.users(gm);
    gm.user = users.find(user => user.id == userId) ?? users[0];
    gm.found.add("user guest");
    // The map turns up once a game has been finished.
    if (gm.past.length > 0 || gm.ending) gm.found.add("map");

    gm.clear();
    // Some chapters don't happen at the machine.
    if (chapter.play) {
        if (isNew) await chapter.begin(gm);
        await chapter.play(gm);
        return;
    }

    await gm.wait(3);
    if (isNew) await chapter.begin(gm);
    else await chapter.resume(gm);
    gm.save();

    while (true) {
        const idle = setTimeout(() => chapter.whenIdle(gm), 20000 + Math.random() * 30000);
        const input = await gm.getInput("");
        clearTimeout(idle);

        await runInput(gm, input, chapter.commands);
        await chapter.afterCommand(gm);
        gm.save();
    }
})
