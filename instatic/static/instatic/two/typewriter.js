// @ts-check

const Rows = ["QWERTYUIOP[", "ASDFGHJKL;", "ZXCVBNM,"];

/**
 * What comes out when both hands are one key too far to the right.
 * @param {string} text
 */
export const shiftRight = (text) => [...text.toUpperCase()].map(letter => {
    const row = Rows.find(keys => keys.includes(letter));
    return row ? row[row.indexOf(letter) + 1] : letter;
}).join("");
