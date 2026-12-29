// @ts-check

/**
 * Chapter four's hints, by letter id.
 * @type {Record<string, import("../hint.js").Help>}
 */
export const Hints = {
    answer: {
        hints: [
            "Something is waiting to be printed. Use queue.",
            "The jobs are out of order. Put them in order of year, and look at how each one starts.",
            "From 1907 to 2032, the first letters spell ANSWER. So type answer.",
        ],
    },
    anybody: {
        needs: "letter answer",
        hints: [
            "Use look, and look at the keyboard. The blank keys are the ones that spell the question.",
            "You know this question. An operator sent it from Ashby in 1907. Nobody has ever put it to the machine.",
            "Type is anybody there.",
        ],
    },
    name: {
        needs: "letter anybody",
        hints: [
            "There is a knob on the side. Use brightness.",
            "Turn it all the way down to the left and press ENTER. Then do what the glass says, but not for yourself.",
            "Type brightness, hold the left arrow until the knob stops, and press ENTER. Then give the machine a name. Any name will do, as long as it isn't yours.",
        ],
    },
};
