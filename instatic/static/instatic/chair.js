// @ts-check

/** @typedef {import("./gameManager.js").GameManager} GameManager */

const Empty = String.raw`
          _____
         /     \
        /_______\
            |
            |         .--------.
            |         |        |
            |         |        |
            |         |--------|
            |         |________|
         ___|___      ||      ||
________/_______\_____||______||______
`;

const Coat = String.raw`
          _____
         /     \
        /_______\
            |
            |         .-/====\-.
            |         |/ :  : \|
            |         || :  : ||
            |         ||_:__:_||
            |         |________|
         ___|___      ||      ||
________/_______\_____||______||______
`;

const Sitting = String.raw`
          _____         ____
         /     \       /::::\
        /_______\      \::::/
            |         __|::|__
            |        /::::::::\
            |        |::::::::|
            |        |::::::::|
            |         |--------|
            |         |________|
         ___|___      ||      ||
________/_______\_____||______||______
`;

const Facing = String.raw`
          _____         ____
         /*****\       / oo \
        /*******\      \ __ /
       *    |    *    __|  |__
     *      |      * /        \
            |        | |    | |
            |        | |    | |
            |         |-U----U-|
            |         |________|
         ___|___      ||      ||
________/_______\_____||______||______
`;

const Gone = String.raw`
          _____
         /*****\
        /*******\
       *    |    *
     *      |      *
            |
            |
            |
            |
         ___|___
________/_______\_____..______..______
`;

/**
 * What the picture shows, latest first. The first one whose `needs` is in gm.found is used.
 * Only here to be unsettling. Nothing in it is a clue.
 */
const Stages = [
    { needs: "ending", picture: Gone, caption: "A lamp, and four marks on the floor where a chair used to be." },
    { needs: "letter tape", picture: Facing, caption: "The lamp is on. They have turned around." },
    { needs: "letter ingram", picture: Sitting, caption: "Somebody is sitting in the chair, facing away. The lamp isn't on." },
    { needs: "letter devil", picture: Coat, caption: "A chair with a coat over the back, and a lamp that isn't on." },
    { needs: "", picture: Empty, caption: "An empty chair, and a lamp that isn't on. There is nothing on the back." },
];

/**
 * The negative from the desk, as it looks at this point in the game.
 * @param {GameManager} gm
 */
export function chair(gm) {
    const stage = Stages.find(({ needs }) => !needs || gm.found.has(needs)) ?? Stages[Stages.length - 1];
    const seen = `chair ${stage.needs}`;
    // The only sign that it has changed since the player last developed it.
    const wet = stage.needs != "" && !gm.found.has(seen);

    return {
        title: `a loose negative from the desk${wet ? ", still wet" : ""}`,
        picture: stage.picture,
        caption: stage.caption,
        seen,
    };
}
