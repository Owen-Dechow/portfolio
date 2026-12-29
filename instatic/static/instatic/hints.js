// @ts-check

/**
 * Chapter one's hints, by letter id.
 * @type {Record<string, import("./hint.js").Help>}
 */
export const Hints = {
    first: { hints: ["You are holding it."] },
    riddle: {
        hints: [
            "Mark found something buried in static. This machine has a receiver.",
            "Use tune and switch to FM. Stop where the text is completely clear, then decode what you saved. It tells you what to do next.",
            "It answers when you speak. After decoding the signal, type speak and say anything six times.",
        ],
    },
    readme: {
        needs: "letter riddle",
        hints: [
            "The riddle's answer is also a password.",
            "It repeats what you say, and it lives in caves. Use it with the user command.",
            "Type user, choose mark, and enter echo. Then type file and open readme.",
        ],
    },
    advice: {
        needs: "letter riddle",
        hints: [
            "Mark keeps more than one file.",
            "You have to be mark to see his files. The riddle is how you get in.",
            "Type user, choose mark, and enter echo. Then type file and open advice.",
        ],
    },
    phone: {
        needs: "letter riddle",
        hints: [
            "Mark says he traced the signal to a location. You can do the same.",
            "Be mark, and use trace. Each number is how many steps away the source is, never diagonally. Two readings leave only a few squares.",
            "As mark, type trace. Read a corner first, then a corner next to it. Those two distances give exactly one square. Take the third reading there.",
        ],
    },
    photo: {
        needs: "letter phone",
        hints: [
            "Mark took a camera to the field.",
            "Be mark, and use darkroom. Too little leaves gaps, too much burns it.",
            "As mark, type darkroom, choose the roll from the field, and press right 15 times. Then press ENTER.",
        ],
    },
    unsent: {
        needs: "letter phone",
        hints: [
            "The woman on the telephone has an account here. She read out something useful.",
            "Six numbers, all below 27. Count through the alphabet.",
            "Type user, choose ellen, and enter harrow. Then type file and open unsent.",
        ],
    },
    call: {
        needs: "letter photo",
        hints: [
            "There is a number in the photograph of the field.",
            "It is written on the box, over two lines. Ellen can use the telephone.",
            "As ellen (password harrow), type call and dial 2507. Say anything when somebody picks up.",
        ],
    },
    devil: {
        needs: "letter phone",
        hints: [
            "The warning was about one of Ellen's programs. Run it anyway.",
            "As ellen, type devil. Start at 500 and cut what is left in half every time.",
            "As ellen (password harrow), type devil and make 711 your first guess. It is always right.",
        ],
    },
    recovered: {
        needs: "letter devil",
        hints: [
            "Mark wrote something about the devil and deleted it.",
            "As ellen, use recover. All three missing words are in letters you have read. Try log.",
            "As ellen, type recover. The words are thunder, field and thirty-two.",
        ],
    },
    ashby: {
        needs: "letter recovered",
        hints: [
            "The office has an account now. The password is the date stamped on Mark's folder.",
            "One week after the note came to his door. The letter called July 15th says when that was. Then use archive.",
            "Type user, choose office, and enter july 22. Type archive, open 1907 ASHBY, and answer norwood.",
        ],
    },
    galt: {
        needs: "letter recovered",
        hints: [
            "The office keeps one drawer for each case. The child has already told you the lady's name.",
            "As office (the date is one week after July 15th), use archive. Read only the first letter of each line on the notebook page.",
            "As office (password july 22), type archive, open 1932 GALT, and answer ellen.",
        ],
    },
    arden: {
        needs: "letter recovered",
        hints: [
            "The office keeps one drawer for each case. Look at the years on them.",
            "As office (the date is one week after July 15th), use archive. The drawers are all the same number of years apart. Which comes next?",
            "As office (password july 22), type archive, open 1957 ARDEN, and answer 2032.",
        ],
    },
    ingram: {
        needs: "letter recovered",
        hints: [
            "Ellen's account remembers the last time she used it.",
            "Use whois to look her up. The drawer is in the office's archive, and the office password is the date one week after July 15th.",
            "As office (password july 22), type archive, open 1982 INGRAM, and answer october 9.",
        ],
    },
    exhibit: {
        needs: "archive",
        hints: [
            "Opening the first four drawers filed something new.",
            "It is with the office's files.",
            "As office (password july 22), type file and open exhibit_9.",
        ],
    },
    grey: {
        needs: "letter exhibit",
        hints: [
            "It has been signing its work. There is a new drawer in the archive to try the signature on.",
            "Put the towns in order of their years, and look at how each one starts.",
            "Ashby, Galt, Arden, Ingram, Norwood. As office, type archive, open 2007 NORWOOD, and answer again.",
        ],
    },
    tape: {
        needs: "letter exhibit",
        hints: [
            "The last lines of exhibit_9 are in code.",
            "Use decode on them. They name a command that help never shows.",
            "As office (password july 22), type listen.",
        ],
    },
    door: {
        needs: "letter tape",
        hints: [
            "Mark says the machine remembers what he did.",
            "Look at the end of his part of history. You can do the last thing he did.",
            "Type open the door.",
        ],
    },
    self: {
        needs: "letter tape",
        hints: [
            "There is one letter Mark can't account for. He says when you find it.",
            "You find it when you look yourself up. There is a command for looking people up.",
            "Type whois and choose your own name, at the bottom.",
        ],
    },
    last: {
        needs: "letter self",
        hints: [
            "There is one more account, and it is yours. You need all nineteen other letters first.",
            "It opens with a number. Thirty-two questions was one short. Then help has something new.",
            "Type user, choose your own name, and enter 33. Then type transmit.",
        ],
    },
};
