// @ts-check

/** Whether the player is using a finger, with no keyboard or mouse. */
export const isTouch = matchMedia("(pointer: coarse)").matches;

// The page's styles use this too.
document.documentElement.classList.toggle("touch", isTouch);

/** What each key is called on the pad. */
const Names = {
    ArrowUp: "\u2191", ArrowDown: "\u2193", ArrowLeft: "\u2190", ArrowRight: "\u2192",
    Enter: "ENTER", Escape: "ESC", " ": "SPACE",
};

/** @typedef {keyof typeof Names} Key */

/**
 * Presses a key for the player.
 * @param {HTMLElement} element
 * @param {string} key
 * @param {boolean} [repeat]
 */
export const press = (element, key, repeat = false) =>
    element.dispatchEvent(new KeyboardEvent("keydown", { key, repeat, cancelable: true }));

/**
 * On-screen keys, for something that is worked with the keyboard. Holding an arrow repeats it.
 * @param {HTMLElement} element What the keys are sent to.
 * @param {Key[]} keys
 */
export function pad(element, keys) {
    const box = document.createElement("div");
    box.className = "pad";
    box.addEventListener("contextmenu", ev => ev.preventDefault());

    const arrows = document.createElement("div");
    arrows.className = "arrows";
    arrows.classList.toggle("flat", !keys.includes("ArrowUp"));
    const actions = document.createElement("div");
    actions.className = "actions";
    box.append(arrows, actions);

    for (const key of keys) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = Names[key];
        button.dataset.key = key;
        button.setAttribute("aria-label", key == " " ? "Space" : key.replace("Arrow", ""));
        const isArrow = key.startsWith("Arrow");
        (isArrow ? arrows : actions).append(button);

        let timer = 0;
        const stop = () => clearTimeout(timer);
        const again = () => {
            if (!button.isConnected || element.classList.contains("done")) return;
            press(element, key, true);
            timer = setTimeout(again, 90);
        };
        button.addEventListener("pointerdown", (ev) => {
            if (!isArrow || ev.button != 0) return;
            stop();
            press(element, key);
            timer = setTimeout(again, 350);
        });
        for (const type of ["pointerup", "pointercancel", "pointerleave"]) button.addEventListener(type, stop);
        button.addEventListener("click", (ev) => {
            // An arrow was already pressed when the finger went down. A click with no pointer is a screen reader.
            if (!isArrow || ev.detail == 0) press(element, key);
        });
    }
    return box;
}
