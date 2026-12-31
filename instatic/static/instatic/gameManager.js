// @ts-check

import { sound } from "./sound.js";
import { isTouch, pad, press } from "./touch.js";

/** Where each chapter keeps its progress, and its finished games. */
const Storage = [
    { save: "save20", past: "past" },
    { save: "save20 two", past: "past two" },
    { save: "save20 three", past: "past three" },
    { save: "save20 four", past: "past four" },
    { save: "save20 five", past: "past five" },
];

export class GameManager {
    /** 1 to 5. Each chapter is saved separately. */
    chapter = 1;

    name = "";

    /** @type {import("./users.js").User} */
    user;

    /** @type {HTMLElement} */
    terminal;

    /** @type {string|undefined} */
    input;

    /**
     * The input or menu the player is using now.
     * @type {HTMLElement|undefined}
     */
    active;

    /**
     * Things the player has unlocked, such as "letter phone", "signal" or "user mark".
     * @type {Set<string>}
     */
    found = new Set();

    /**
     * Every command the player has typed.
     * @type {{ time: string, text: string }[]}
     */
    history = [];

    /**
     * The small questions the machine has asked, and what the player said.
     * @type {{ question: string, answer: string }[]}
     */
    answers = [];

    /**
     * Games that ended with "logout", oldest first. A restart doesn't erase these.
     * @type {{ name: string, ending: string, answer: string }[]}
     */
    past = JSON.parse(localStorage.getItem("past") ?? "[]");

    /**
     * The same, for chapter two.
     * @type {{ name: string, ending: string, answer: string }[]}
     */
    shifts = JSON.parse(localStorage.getItem("past two") ?? "[]");

    /**
     * The same, for chapter three.
     * @type {{ name: string, ending: string, answer: string }[]}
     */
    visits = JSON.parse(localStorage.getItem("past three") ?? "[]");

    /**
     * The same, for chapter four. The answer is what the player named the machine.
     * @type {{ name: string, ending: string, answer: string }[]}
     */
    mornings = JSON.parse(localStorage.getItem("past four") ?? "[]");

    /**
     * The same, for the last chapter. The answer is what the player left on the glass.
     * @type {{ name: string, ending: string, answer: string }[]}
     */
    evenings = JSON.parse(localStorage.getItem("past five") ?? "[]");

    /**
     * Where the player is standing in chapters three and five.
     * @type {{ year: number, x: number } | undefined}
     */
    place;

    /** The town the player named on the map. A restart doesn't erase it. */
    named = localStorage.getItem("town") ?? "";

    /**
     * What the player did on each real day, for Ellen's notebook.
     * @type {Record<string, Record<string, any>>}
     */
    days = {};

    /** Where the player said they were, for the last letter. */
    answer = "";

    /** "send" or "erase" once the player has finished the game. */
    ending = "";

    get storage() {
        return Storage[this.chapter - 1];
    }

    /**
     * The name on a chapter's saved game, or empty if there isn't one.
     * @param {number} chapter
     * @returns {string}
     */
    savedName(chapter) {
        return JSON.parse(localStorage.getItem(Storage[chapter - 1].save) ?? "null")?.name ?? "";
    }

    /**
     * How chapter two ended, if the player has finished it. Chapter three depends on it.
     * @returns {{ ending: string, answer: string } | undefined}
     */
    get lastShift() {
        const save = JSON.parse(localStorage.getItem(Storage[1].save) ?? "null");
        return save?.ending ? save : this.shifts[this.shifts.length - 1];
    }

    /** How chapter four ended. The answer is the machine's name. @returns {{ ending: string, answer: string } | undefined} */
    get lastMorning() {
        const save = JSON.parse(localStorage.getItem(Storage[3].save) ?? "null");
        return save?.answer ? save : this.mornings[this.mornings.length - 1];
    }

    /** The first thing the player typed in their earliest saved chapter, or empty. @returns {string} */
    get firstTyped() {
        for (const { save } of Storage) {
            const first = JSON.parse(localStorage.getItem(save) ?? "null")?.history?.[0]?.text;
            if (first) return first;
        }
        return this.history[0]?.text ?? "";
    }

    /** Words the machine didn't know, from every saved chapter. Each day only keeps its last one. @returns {string[]} */
    get unknownWords() {
        const days = Storage.flatMap(({ save }) => Object.values(JSON.parse(localStorage.getItem(save) ?? "null")?.days ?? {}));
        return [...new Set([...days, ...Object.values(this.days)].map(day => day.word).filter(Boolean))];
    }

    /** Keeps the player's progress in this browser. */
    save() {
        const { name, history, answers, days, answer, ending, place } = this;
        localStorage.setItem(this.storage.save, JSON.stringify({
            name, history, answers, days, answer, ending, place, user: this.user.id, found: [...this.found],
        }));
    }

    /**
     * Brings back saved progress, if there is any.
     * @returns {string} The id of the user they were logged in as.
     */
    load() {
        const save = JSON.parse(localStorage.getItem(this.storage.save) ?? "null");
        if (!save) return "guest";

        this.name = save.name;
        this.history = save.history;
        this.answers = save.answers ?? [];
        this.days = save.days ?? {};
        this.place = save.place;
        this.answer = save.answer;
        this.ending = save.ending;
        this.found = new Set(save.found);
        return save.user;
    }

    /** The town the player named, once they are in a later game. Empty before that. */
    get town() {
        return this.past.length > 0 ? this.named : "";
    }

    /** @param {string} name */
    nameTown(name) {
        this.named = name;
        localStorage.setItem("town", name);
    }

    /**
     * Counts something the player did today.
     * @param {string} what
     */
    note(what) {
        const today = this.today();
        today[what] = (today[what] ?? 0) + 1;
    }

    today() {
        const start = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        return this.days[new Date().toDateString()] ??= { start };
    }

    /** Remembers this game after it ends. Only counts once per game. */
    remember() {
        if (this.found.has("logged out")) return;

        this.found.add("logged out");
        const past = [this.past, this.shifts, this.visits, this.mornings, this.evenings][this.chapter - 1];
        past.push({ name: this.name, ending: this.ending, answer: this.answer });
        localStorage.setItem(this.storage.past, JSON.stringify(past));
        this.save();
    }

    /** Never finishes, so nothing gets saved again before the page reloads. */
    async restart() {
        this.erase();
        location.reload();
        return new Promise(() => { });
    }

    /** Erases this chapter's saved game. */
    erase() {
        localStorage.removeItem(this.storage.save);
    }

    /** Saves and goes back to the list of chapters. Never finishes, like restart. */
    async leave() {
        this.save();
        location.reload();
        return new Promise(() => { });
    }

    /**
     * Puts something on screen and gives it the keyboard.
     * @param {HTMLElement} element
     * @param {HTMLElement} [target] The part that takes the keyboard, if not all of it.
     */
    show(element, target = element) {
        const before = this.active;
        this.terminal.append(element);
        this.active = target;
        // On a phone, focusing an input brings up the keyboard. That only happens if it was up already.
        if (!isTouch || !(target instanceof HTMLInputElement) || document.activeElement == before) target.focus();
        if (before instanceof HTMLInputElement) before.disabled = true;
    }

    /** Takes the keyboard away, for scenes that don't use it. */
    rest() {
        if (this.active instanceof HTMLInputElement) this.active.disabled = true;
        this.active?.blur();
        this.active = undefined;
    }

    /** The input, while the machine is waiting for the player to type. */
    get typing() {
        const { active } = this;
        return active instanceof HTMLInputElement && !active.disabled && !active.readOnly ? active : undefined;
    }

    /** Sends what is in the input. */
    submit() {
        const input = this.typing;
        if (!input) return;

        // Disabling it would put a phone's keyboard away, so there it waits until the next input is ready.
        if (isTouch) input.readOnly = true;
        else input.disabled = true;
        this.input = input.value;
    }

    /**
     * @param {string | undefined} [placeholder]
     */
    addInput(placeholder) {
        let input = document.createElement("input");
        input.placeholder = placeholder ? placeholder : "Type a command";
        input.setAttribute("autocapitalize", "none");
        input.setAttribute("autocorrect", "off");
        input.enterKeyHint = "enter";
        // Tells the browser and password managers to leave the game's inputs alone.
        input.autocomplete = "off";
        input.spellcheck = false;
        input.setAttribute("data-1p-ignore", ""); // 1Password
        input.setAttribute("data-bwignore", ""); // Bitwarden
        input.setAttribute("data-lpignore", "true"); // LastPass
        input.setAttribute("data-form-type", "other"); // Dashlane

        input.addEventListener("keydown", (ev) => {
            if (ev.key == "Enter" && !ev.repeat) {
                if (!this.typing) return;
                sound.enter();
                this.submit();
            }
        });

        let div = document.createElement("div");
        div.classList.add("input");
        div.append(input);
        if (isTouch) {
            const enter = document.createElement("button");
            enter.type = "button";
            enter.textContent = "ENTER";
            // Keeps the keyboard up.
            enter.addEventListener("pointerdown", ev => ev.preventDefault());
            enter.addEventListener("mousedown", ev => ev.preventDefault());
            enter.addEventListener("click", () => press(input, "Enter"));
            div.append(enter);

            // A long prompt doesn't fit inside the input on a narrow screen.
            if (input.placeholder.length > (innerWidth - 130) / 9.7) {
                this.terminal.append(part("hint", input.placeholder));
                input.setAttribute("aria-label", input.placeholder);
                input.placeholder = "";
            }
        }
        this.show(div, input);
    }

    /**
     * @param {string} text
     */
    async addText(text) {
        let div = document.createElement("div");
        div.classList.add("text");
        // Drawings are held together by hard spaces. They shrink to fit a narrow screen.
        const drawing = text.split("\n").filter(line => line.includes("\u00a0"));
        if (drawing.length > 0) fit(div, Math.max(...drawing.map(line => line.length)));
        this.terminal.append(div);
        const delay = 0;

        let lastDelay = 0;
        for (let i = 0; i < text.length; i++) {
            let charDelay = text[i].trim() == ""
                ? lastDelay + 1
                : lastDelay + delay + Math.floor(Math.random() * delay);

            setTimeout(
                () => {
                    div.textContent += text[i];
                },
                charDelay
            );

            lastDelay = charDelay;
        }

        return new Promise(resolve => {
            setTimeout(() => resolve(undefined), lastDelay);
        });

    }

    /**
     * @param {string} prompt
     * @returns {Promise<string>}
     */
    async getInput(prompt) {
        this.addInput(prompt);
        return new Promise(resolve => {
            const checkCmd = () => {
                if (this.input == undefined) {
                    setTimeout(checkCmd, 100);
                } else {
                    const ipt = this.input;
                    this.input = undefined;

                    resolve(ipt);
                }
            };
            checkCmd();
        });
    }

    /**
     * Shows something the player works with the arrow keys, ENTER and ESC.
     * @template T
     * @param {HTMLElement} element
     * @param {(key: string, finish: (result: T) => void) => void} onKey
     * @param {import("./touch.js").Key[]} [keys] The keys to put on the screen of a phone.
     * @returns {Promise<T>} Whatever was passed to `finish`.
     */
    async control(element, onKey, keys = ["ArrowUp", "ArrowLeft", "ArrowRight", "ArrowDown", "Enter", "Escape"]) {
        const usedKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Escape", " "];
        element.classList.add("control");
        element.tabIndex = 0;
        if (isTouch && keys.length > 0) element.append(pad(element, keys));

        return new Promise(resolve => {
            /** @param {T} result */
            const finish = (result) => {
                element.removeEventListener("keydown", pressed);
                element.removeAttribute("tabindex");
                element.classList.add("done");
                resolve(result);
            };

            /** @param {KeyboardEvent} ev */
            const pressed = (ev) => {
                if (!usedKeys.includes(ev.key)) return;

                ev.preventDefault(); // Stops the arrow keys and space from scrolling the page.
                if (ev.key == "Enter" && ev.repeat) return;
                if (ev.key == "Enter") sound.enter();
                else sound.move();
                onKey(ev.key, finish);
            };

            element.addEventListener("keydown", pressed);
            this.show(element);
        });
    }

    /**
     * Shows a menu the player moves through with the arrow keys.
     * @template {{ title: string }} T
     * @param {string} heading
     * @param {T[]} options
     * @param {boolean} [canGoBack] False if the player has to choose something.
     * @returns {Promise<T | undefined>} The chosen option, or undefined if they went back.
     */
    async select(heading, options, canGoBack = true) {
        const menu = part("text");
        menu.append(part("", heading), part("hint", isTouch ? "Tap one to choose it." : "Up and down to move, ENTER to choose."));

        const rows = [...options.map(option => option.title), ...(canGoBack ? ["Go back"] : [])]
            .map(title => part("option", title));
        menu.append(...rows);

        let selected = 0;
        rows[selected].classList.add("selected");

        /** @param {number} row */
        const moveTo = (row) => {
            rows[selected].classList.remove("selected");
            selected = (row + rows.length) % rows.length;
            rows[selected].classList.add("selected");
            rows[selected].scrollIntoView({ block: "nearest" });
        };

        rows.forEach((row, i) => row.addEventListener("click", () => {
            if (menu.classList.contains("done")) return;
            moveTo(i);
            press(menu, "Enter");
        }));

        return this.control(menu, (key, finish) => {
            if (key == "ArrowUp") {
                moveTo(selected - 1);
            } else if (key == "ArrowDown") {
                moveTo(selected + 1);
            } else if (key == "Enter") {
                finish(options[selected]);
            } else if (key == "Escape" && canGoBack) {
                moveTo(rows.length - 1);
                finish(undefined);
            }
        }, []);
    }

    /**
     * Shows a dial the player turns left and right.
     * @param {string} heading
     * @param {number} start
     * @param {number} max The dial goes from 0 to this.
     * @param {(value: number) => string} show What to display at each position.
     * @param {() => void} [flip] Called when the player presses up or down.
     * @returns {Promise<number | undefined>} Where they stopped, or undefined if they went back.
     */
    async dial(heading, start, max, show, flip) {
        let value = start;
        const track = part("");
        fit(track, max + 3);
        const screen = part("screen");

        const draw = () => {
            track.textContent = "[" + "-".repeat(value) + "O" + "-".repeat(max - value) + "]";
            screen.textContent = show(value);
        };
        draw();

        const dial = part("text");
        dial.append(
            part("", heading),
            part("hint", "Left and right to turn, ENTER to stop, ESC to leave."),
            track, screen,
        );

        return this.control(dial, (key, finish) => {
            if (flip && (key == "ArrowUp" || key == "ArrowDown")) {
                flip();
                draw();
            } else if (key == "ArrowLeft") {
                value = Math.max(0, value - 1);
                draw();
            } else if (key == "ArrowRight") {
                value = Math.min(max, value + 1);
                draw();
            } else if (key == "Enter") {
                finish(value);
            } else if (key == "Escape") {
                finish(undefined);
            }
        }, [...(flip ? /** @type {const} */ (["ArrowUp"]) : []), "ArrowLeft", "ArrowRight", ...(flip ? /** @type {const} */ (["ArrowDown"]) : []), "Enter", "Escape"]);
    }

    /**
     * Adds a line above the input while the player is still sitting at it.
     * @param {string} text
     */
    whisper(text) {
        this.terminal.insertBefore(part("text", text), this.terminal.lastElementChild);
    }

    clear() {
        this.terminal.innerHTML = "";
    }

    /**
     * @param {number} seconds
     */
    async wait(seconds) {
        let div = document.createElement("div");
        this.terminal.append(div);
        let start = Date.now();

        return new Promise(resolve => {
            const runAnimation = () => {
                if (Date.now() - start < seconds * 1000) {
                    div.innerText += ".";

                    if (div.innerText.length > 3)
                        div.innerText = "."
                    if (div.innerText == ".")
                        sound.wait();

                    setTimeout(runAnimation, 250);
                } else {
                    div.remove();

                    resolve(true);
                }
            };
            runAnimation();
        });
    }
}

/**
 * Shrinks a drawing if the screen is too narrow for it.
 * @param {HTMLElement} element
 * @param {number} columns How many letters wide it is.
 */
function fit(element, columns) {
    element.classList.add("drawing");
    element.style.setProperty("--columns", String(columns));
}

/**
 * Makes one piece of a control.
 * @param {string} className
 * @param {string} [text]
 */
export function part(className, text = "") {
    const div = document.createElement("div");
    div.className = className;
    div.textContent = text;
    return div;
}
