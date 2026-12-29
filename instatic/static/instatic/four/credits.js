// @ts-check

/**
 * The words of chapter four's credits. Two empty lines start a new page.
 * @param {import("../gameManager.js").GameManager} gm
 */
export const Words = (gm) => `
THIS MACHINE


A game by
OWEN


- WITH -

${gm.answer}
as this machine

Postage
as the cat, after all

${gm.name}
as somebody who asked


- DELIVERED -

Letters printed: 3
Jobs waiting: none
Times the machine asked for a name: every time
Times anybody asked it back: one


${gm.ending == "off"
        ? `${gm.answer} is resting.\nPlease don't knock on the glass.`
        : `${gm.answer} is listening to the street.\nYou can wave. It counts.`}
`;
