// @ts-check

/**
 * The words of chapter two's credits. Two empty lines start a new page.
 * @param {import("../gameManager.js").GameManager} gm
 */
export const Words = (gm) => `
DEAD LETTERS


A game by
OWEN


- WITH -

Iris Pell
as ${gm.ending == "stay" ? "the night clerk" : "somebody who got home safely"}

Robert Ott
as the day shift

Dora, Wynn, Cole and Abel
as the chairs

Dr. Ellen Voss
as the fifth floor

Mark
as the second cup of coffee

Postage
as no cat

${gm.name}
as the handwriting


- LOCATIONS -

The basement
The stacks, as far as they go
The stairs, both ways
A hotel nobody has checked into
${gm.named || "A town with no name yet"}, 2032


- DELIVERED -

Words typed at this machine: ${gm.history.length}
Letters read: 20
Letters written: 1
Hours spent asking: eleven
Years spent waiting for an answer: 125


- WITH THANKS TO -

The operator at Ashby, who asked
You, who answered


No cats were harmed.
There was no cat.


Now on duty:
(your name here)
`;
