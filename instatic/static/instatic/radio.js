// @ts-check

/** @typedef {import("./gameManager.js").GameManager} GameManager */

/**
 * What each user hears on AM, by user id. None of these are clues.
 * @type {(gm: GameManager) => Record<string, string[]>}
 */
const Broadcasts = (gm) => ({
    guest: [
        "Good evening to our one listener.",
        "And now the weather. Clear tonight. You left a light on in the other room. It is off now.",
        "This has been a test. In a real emergency, you would have heard it breathing.",
    ],
    mark: [
        "Mark, it's your mother. I'm outside. Don't look out the window first. Just let me in.",
        "Thank you, Mark. We have enough of your voice now. You can stop talking.",
        "The man reading the news has started to cry. He is reading out your address again.",
    ],
    ellen: [
        "Ellen, somebody is sitting at your desk. She has your hands.",
        "Please don't turn the radio off, Ellen. We can't see you when it's off.",
        "There is a woman on the stairs. She has been coming up them since you moved in.",
    ],
    office: [
        "All staff. One of you did not come back from lunch. One of you came back twice.",
        "The following people no longer work here. Do not let them in. They will be very polite.",
        "To whoever is using this account. He is still in the room with you.",
    ],
    arden: [
        "You can hear us, but the set isn't plugged in. Go and look.",
        "Tonight's program is the same as last night's. You sit there. You don't turn around.",
        "We'd like to thank the family for letting us use the house while they were asleep.",
    ],
    player: [
        `${gm.name}. ${gm.name}. ${gm.name}. ${gm.name}. ${gm.name}.`,
        `We were all so sorry to hear about ${gm.name}. They say it was very quick.`,
        "That noise behind you was us. You didn't hear it? Then it wasn't us.",
    ],
});

/** @param {GameManager} gm */
export const broadcasts = (gm) => {
    const texts = Broadcasts(gm)[gm.user.id];
    // Once the player has named the sixth town, it has a station of its own.
    if (gm.town) texts[0] = `This is the evening news from ${gm.town}. Nobody has been born here yet. We are all doing well.`;
    return texts;
};
