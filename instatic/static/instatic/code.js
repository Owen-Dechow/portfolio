// @ts-check

/**
 * Encodes text. A number moves every letter that many places. A word
 * moves each letter by the next letter of the word (A = 0, B = 1 and so on).
 * @param {string} text
 * @param {string} key
 */
function cipher(text, key) {
    const shifts = /^\d+$/.test(key.trim())
        ? [Number(key) % 26]
        : [...key.toUpperCase().replace(/[^A-Z]/g, "")].map(letter => letter.charCodeAt(0) - 65);
    if (shifts.length == 0) return text.toUpperCase();

    let i = 0;
    return text.toUpperCase().replace(/[A-Z]/g, letter => {
        const shift = shifts[i % shifts.length];
        i += 1;
        return String.fromCharCode((letter.charCodeAt(0) - 65 + shift) % 26 + 65);
    });
}

/**
 * Messages the player can solve with "decode". Each one shows up once its `id` is in gm.found.
 */
export const Signals = {
    tune: { id: "signal", title: "the signal from the radio", key: "7", text: "I ANSWER ONLY WHEN YOU SPEAK" },
    file: { id: "signal.dat", title: "signal.dat", key: "11", text: "THE STATIC IS LOUDEST WHERE YOU ARE" },
    exhibit: { id: "exhibit_9", title: "the last lines of exhibit_9", key: "AGAIN", text: "ELLEN LEFT ONE COMMAND OFF THE LIST. WHEN THE ROOM IS QUIET, LISTEN." },
};

/** @param {{ text: string, key: string }} signal */
export const encoded = (signal) => cipher(signal.text, signal.key);
