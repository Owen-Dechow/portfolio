// @ts-check

import { Places } from "./draw.js";

/** @typedef {import("./draw.js").Scene} Scene */

/**
 * What the story can do to the world.
 * @typedef {{
 *     say: (...lines: string[]) => Promise<void>,
 *     add: (...flags: string[]) => void,
 *     relay: () => Promise<void>,
 *     answer: () => Promise<void>,
 * }} World
 */

/**
 * Something the player can walk up to. `look` runs when they do, and `use` when
 * they are holding the item with that id. `x` is where it is and `y` how high its label sits.
 * @typedef {{
 *     id: string, name: string, x: number, y: number,
 *     look: string[] | ((world: World) => Promise<void>),
 *     use?: Record<string, (world: World) => Promise<void>>,
 *     no?: string,
 * }} Thing
 */

export const Years = [1907, 1932, 1957, 1982, 2007, 2032];

/** The years somebody has to pass the question on in. The player is the last one. */
export const Relays = Years.slice(0, 5);

/**
 * Things the player can carry. An item is in the bag from when `id` is found until `gone` is.
 * @type {{ id: string, name: string, gone: string }[]}
 */
export const Items = [
    { id: "wave", name: "A wave", gone: "" },
    { id: "hat", name: "A brown hat", gone: "gave hat" },
    { id: "coffee", name: "The second coffee", gone: "gave coffee" },
    { id: "notebook", name: "Ellen's notebook", gone: "gave notebook" },
    { id: "cord", name: "A television cord", gone: "gave cord" },
    { id: "apple", name: "An apple", gone: "planted" },
    { id: "hanger", name: "A wire hanger", gone: "aerial" },
    { id: "drawing", name: "A paper lady", gone: "gave drawing" },
    { id: "honey", name: "A jar of honey", gone: "" },
];

/** @param {Scene} s */
export const bag = ({ has }) => Items.filter(({ id, gone }) => has(id) && !(gone && has(gone)));

/** @param {Scene} s */
export const ready = ({ has }) => Relays.every(year => has(`relay ${year}`));

/** What every sign says once the player has read two of them. */
const Layers = "It's the same post as before, with the same knot in the wood. They never moved the town. They only painted over it.";

/**
 * Everything in the current year.
 * @param {Scene} s
 * @param {{ name: string, past?: { ending: string, answer: string } }} player
 * @returns {Thing[]}
 */
export function things(s, player) {
    const { year, has } = s;
    const { station, house, diner, office, sign, field } = Places;
    const plot = sign + 220;
    /** @type {Record<number, () => Thing[]>} */
    const byYear = { 1907: y1907, 1932: y1932, 1957: y1957, 1982: y1982, 2007: y2007, 2032: y2032 };
    return s.done ? evening() : byYear[year]();

    /** @param {string} name @param {string} older @returns {Thing} */
    function post(name, older) {
        return {
            id: "sign", name: "The town sign", x: sign, y: 470,
            look: async (w) => {
                const again = has("read sign") && !has(`sign ${year}`);
                w.add(`sign ${year}`, "read sign");
                await w.say(`${name}. ${older}`, ...(again ? [Layers] : []));
            },
        };
    }

    /** @returns {Thing[]} */
    function y1907() {
        return [
            {
                id: "operator", name: "The operator", x: station + 130, y: 520,
                look: has("relay 1907")
                    ? ["“It's gone through,” he says. “I felt it go. I'll stay on a bit, in case.”", "He has stopped tapping. He is listening, which looks almost the same."]
                    : ["He is sitting at the edge of the platform with the end of a cut wire in his hand. He taps it on the rail. Three words, and then the same three words.",
                        "“Eleven hours,” he says. “I know it's cut. You needn't tell me it's cut.”",
                        "“I would mend it, only there isn't a foot of copper left in Ashby. All I want is something to join it with.”",
                        "He looks at you for longer than people do. “I'm sorry. You put me in mind of somebody I've been talking to.”"],
                use: {
                    cord: async (w) => {
                        w.add("gave cord");
                        await w.say("He strips the cord with his teeth and twists the ends together. “This isn't from here,” he says. “What's it off?”", "You tell him. “And what,” he says, “is a television?”");
                        await w.relay();
                        await w.say("“There. Now it only wants somebody to pass it on.” He gives you a jar of honey for your trouble. He says it keeps.");
                        w.add("honey");
                    },
                    apple: async (w) => w.say("“You have it,” he says. “Or put it in the ground. There's not a tree in this town.”"),
                    honey: async (w) => w.say("“I know,” he says. “I just gave it to you.”"),
                },
                no: "He turns it over politely. “I couldn't join a wire with that,” he says.",
            },
            { id: "frame", name: "A house, not finished", x: house, y: 470, look: ["It's only the frame. On one of the beams a carpenter has marked how tall the child who lives here will be.", "Nobody lives here. There isn't a floor."] },
            { id: "wagon", name: "The coffee wagon", x: diner, y: 470, look: ["The coffee man has fallen asleep standing up. There are two cups on the counter, both poured.", "You leave them. One of them is clearly for somebody."] },
            { id: "surveyor", name: "A man in a grey suit", x: office + 215, y: 510, look: ["He is measuring a hole. “Basement first,” he says. “Then we'll see if we need anything on top of it.”"], use: { wave: async (w) => w.say("He writes down that you waved.") } },
            post("ASHBY", "The first coat of paint. It isn't quite dry."),
            {
                id: "plot", name: has("planted") ? "Something planted" : "Soft earth", x: plot, y: 600,
                look: has("planted") ? ["You can't see anything yet. Only the mark of your own heel."] : ["A patch of soft, dark earth beside the sign. Somebody dug it over and then never thought what to put in it."],
                use: {
                    apple: async (w) => {
                        w.add("planted");
                        await w.say("You push the apple into the ground with your heel and cover it over.", "It will need about fifty years.");
                    },
                },
                no: "You could bury it, but you don't think it would grow.",
            },
            { id: "lastpole", name: "The last pole", x: field, y: 560, look: ["The poles stop here. After this there is only grass, a long way of it, leaning over as though something had just gone through."] },
        ];
    }

    /** @returns {Thing[]} */
    function y1932() {
        return [
            { id: "depot", name: "The depot", x: station, y: 440, look: ["No trains since the spring. Somebody has drawn on the platform in chalk: a lady, waving. She goes all the way to the edge."] },
            {
                id: "child", name: "A child", x: house - 150, y: 555,
                look: async (w) => {
                    if (has("relay 1932")) return w.say("The child is writing it out again, larger. When you go, they wave. They are very good at it.");
                    if (!has("wave")) {
                        await w.say("A child of about nine is sitting by a radio, with one hand flat on top of it. You say hello. They don't turn round.",
                            "You try waving. The child looks at your hand and shakes their head. That isn't how you do it.",
                            "They show you. Elbow up, fingers loose, like wiping mist off a window. They make you do it until it's right.");
                        w.add("wave");
                        return;
                    }
                    await w.say("On the step there is a crayon drawing with a hole in it, the shape of a lady. Somebody has cut her out, and not very kindly.",
                        "The child points at the hole, and then up the street, at the men in grey.");
                },
                use: {
                    wave: async (w) => w.say("Elbow up, fingers loose. The child nods, and waves back."),
                    drawing: async (w) => {
                        w.add("gave drawing");
                        await w.say("The child fits the lady into the hole. She has been a long time in a drawer, and she has faded, but the edges still match.",
                            "They take your hand and put it on the radio. You feel it before you hear it. Three words, over and over, in the wood.");
                        await w.relay();
                        await w.say("The child writes it down in crayon. Under it, in careful letters, they write PASS IT ON.");
                    },
                    apple: async (w) => w.say("They already have one. They show you. It has one very small bite out of it, to make it last."),
                },
                no: "The child looks at it carefully, front and back, and hands it to you again.",
            },
            {
                id: "soup", name: "The soup kitchen", x: diner + 170, y: 510,
                look: async (w) => {
                    if (has("apple")) return w.say("“One each,” says the woman with the ladle. There is nobody else in the line. “One each,” she says again.");
                    await w.say("“One bowl, one apple, and don't hold up the line,” says a woman with a ladle. There isn't a line.", "The soup is finished. She gives you the apple.");
                    w.add("apple");
                },
                use: { honey: async (w) => w.say("She looks at the label, and then at you. “My father keeps bees,” she says. “Kept.” She won't take it.") },
            },
            { id: "sweeper", name: "A man in a grey suit", x: office + 120, y: 510, look: ["He is sweeping the step of a very small building with a very large door.", "“Which office is this?” you say. “Yes,” he says."], use: { wave: async (w) => w.say("He looks behind him to see who you mean. There is only the door.") } },
            post("GALT", "The paint is thick. If you tilt your head, the letters underneath say ASHBY."),
            has("planted")
                ? { id: "tree", name: "A young tree", x: plot, y: 440, look: ["It's about as tall as you are. It already has more apples than it can really carry."], use: { hanger: async (w) => w.say("It would bend right over. It needs another twenty-five years.") } }
                : { id: "plot", name: "Hard earth", x: plot, y: 600, look: ["The ground has gone hard. If something was ever going to grow here, it ought to have been started years ago."], use: { apple: async (w) => w.say("You can't get your heel into it. It would have been easier before the frost got to it. Twenty-five years before, say.") } },
            { id: "grass", name: "The field", x: field, y: 600, look: ["Grass. It leans toward you a little, the way a person does when they haven't quite heard."] },
        ];
    }

    /** @returns {Thing[]} */
    function y1957() {
        return [
            { id: "bus", name: "The bus timetable", x: station, y: 440, look: ["Buses to Ashby: see other side. Buses to Galt: see other side.", "You look at the other side. It says YOU ARE HERE."] },
            {
                id: "watcher", name: "The man at the television", x: house + 215, y: 520,
                look: async (w) => {
                    if (has("relay 1957")) return w.say("He has written it on the back of his hand, so as not to lose it. “I'm just waiting for somebody to come by,” he says. “I'd like to do it properly.”");
                    if (has("aerial")) {
                        await w.say("The snow on the screen has cleared. It's a station platform at night, and a man with a wire in his hand.", "“Is he asking me?” says the man in the chair. “I think he's asking anybody,” you say.");
                        await w.relay();
                        await w.say("He gets up. He looks surprised to be standing. “Well, then,” he says. “Somebody had better go and tell someone.”");
                        return;
                    }
                    await w.say("He has carried his chair outside, to watch the set through the window. “It isn't plugged in,” he says. “I like people to know that.”",
                        "“There used to be a person on it. They sat and read, mostly. Then one night they got up, and now it's only snow.”",
                        "He looks at the screen, and at you, and at the screen. “It wants an aerial,” he says. “Somewhere high up. There's nothing high up in Arden.”");
                },
                use: {
                    hanger: async (w) => w.say(has("planted") ? "“That would do it,” he says. “Get it up that tree. I'd go myself, but I'd miss something.”" : "“That would do for an aerial,” he says, “if there were anything to hang it on. This town never had a tree.”"),
                    coffee: async (w) => w.say("“Is that for me?” he says. You both look at it. “No,” he says. “It isn't, is it.”"),
                },
                no: "“That's very kind,” he says, and goes on looking at the snow.",
            },
            ...(has("cord") ? [] : [/** @type {Thing} */ ({
                id: "cord", name: "The loose cord", x: house + 115, y: 610,
                look: async (w) => {
                    await w.say("The television's cord is lying in the grass under the window. There is good copper in it. “Take it,” says the man in the chair. “It's never needed it.”");
                    w.add("cord");
                },
            })]),
            { id: "jukebox", name: "The diner", x: diner, y: 420, look: ["The jukebox only has one record, and it's mostly static. Two people are dancing to it, slowly, with their eyes shut."] },
            {
                id: "clerk", name: "A man in a grey suit", x: office + 130, y: 510,
                look: has("drawing")
                    ? ["He has put the folder down on the step and is standing beside it, as though it belonged to somebody else."]
                    : ["He is about thirty-four, and he has a folder. You say good evening. He looks at your mouth, and then down at the folder, before you've finished.",
                        "You ask him about the drawing. He goes on looking at the folder. You don't think he heard a word."],
                use: {
                    wave: async (w) => {
                        if (has("drawing")) return w.say("He waves back.");
                        await w.say("Elbow up, fingers loose, like wiping mist off a window.", "The folder comes down. For a moment he is nine years old.",
                            "He goes inside. A long way back, a drawer opens. When he comes out he has a lady made of paper, and he holds her out to you in both hands.");
                        w.add("drawing");
                    },
                    drawing: async (w) => w.say("He shakes his head and folds your fingers over her. He points down the street, at the house, and then a good deal further back than that."),
                },
                no: "He writes it in the folder. He doesn't look up.",
            },
            post("ARDEN", "You scratch at the corner. Under ARDEN it says GALT, and under GALT it says ASHBY."),
            has("planted")
                ? {
                    id: "tree", name: "The apple tree", x: plot, y: 330,
                    look: has("aerial") ? ["The hanger is humming, up at the top. There isn't any wind."] : ["Fifty years old, and by a long way the highest thing in town. You planted it tonight."],
                    use: {
                        hanger: async (w) => {
                            w.add("aerial");
                            await w.say("You climb with the hanger in your teeth. From the top you can see the whole street, and that there is nothing around it in any direction.", "You hook the hanger over the last branch. It starts to hum. Down the street somebody calls out, “There. Leave it there.”");
                        },
                        cord: async (w) => w.say("It isn't long enough to reach the house, and it wouldn't be polite to ask for another."),
                    },
                    no: "You could hang it up there, but you can't think who would thank you.",
                }
                : { id: "plot", name: "Bare earth", x: plot, y: 600, look: ["Nobody ever planted anything here. It's a pity. It would have been fifty years old by now."], use: { apple: async (w) => w.say("You could, but the man at the television is waiting for something tall, and he isn't going to wait until 2007.") } },
            { id: "newphone", name: "A new telephone", x: field, y: 440, look: ["They have put a telephone out here, on a pole. The number on it is 2507. It isn't connected to anything.", "Somebody has cut the grass around it, so it will be easy to find."] },
        ];
    }

    /** @returns {Thing[]} */
    function y1982() {
        return [
            { id: "video", name: "The video shop", x: station, y: 440, look: ["A tape is playing in the window. It shows a street in the rain, and somebody standing with their back to you, looking in at a window.", "You lift your arm. You thought so."] },
            { id: "sale", name: "A house for sale", x: house, y: 440, look: ["It has been for sale since the man who lived here went up the stairs. You can see right through to the back, and there aren't any stairs.", "The television is still on."] },
            ...(has("hanger") ? [] : [/** @type {Thing} */ ({
                id: "hanger", name: "A coat rail", x: diner + 264, y: 550,
                look: async (w) => {
                    await w.say("Outside the diner there's a coat rail, with one wire hanger on it. A label says FREE TO A GOOD HOME.");
                    w.add("hanger");
                },
            })]),
            { id: "diner", name: "The diner", x: diner, y: 420, look: ["CLOSED FOR ONE HOUR, says the card in the door. It's a very old card.", "If you want coffee, it will have to be from some other year."] },
            {
                id: "ellen", name: "A woman in the rain", x: office - 130, y: 510,
                look: has("relay 1982")
                    ? ["“I'm all right now,” says Ellen. “I know what it's next to.” She points at you with the empty cup. “It's next to this.”"]
                    : ["She is standing outside the office in a white coat, holding an empty cup. “I only went down the hall for coffee,” she says. “It has been a very long hall.”",
                        "“Every door I try is the right door in the wrong year. I could go back to my desk. But I said I was getting coffee, and I finish things.”",
                        "“It has to be real coffee. Not from the machine.”"],
                use: {
                    coffee: async (w) => {
                        w.add("gave coffee");
                        await w.say("She drinks it standing in the rain, all of it, with her eyes shut. “Norwood,” she says. “Twenty-five years from now. You can taste the pie.”",
                            "“Right. That's that finished.” She takes out a notebook, and listens, and writes three words on a clean page.");
                        await w.relay();
                        await w.say("“Give this to Mark. Tell him we had it wrong. It was never a signal.” She puts the notebook in your hands. “It's a question.”");
                        w.add("notebook");
                    },
                    notebook: async (w) => w.say("“Not me,” she says. “I know what it says. Mark.”"),
                    honey: async (w) => w.say("“In coffee?” she says. She thinks about it. “If I had any coffee.”"),
                },
                no: "“That's not coffee,” she says. She isn't unkind about it.",
            },
            post("INGRAM", "The paint is so thick now that the letters have soft edges, like something under snow."),
            has("planted")
                ? { id: "tree", name: "The apple tree", x: plot, y: 310, look: ["It's enormous. The rain hasn't got through to the ground underneath. Somebody has put a chair there, and you are careful not to look at it for too long."], use: { hanger: async (w) => w.say("There's nobody left at the television to see it. You're twenty-five years late.") } }
                : { id: "plot", name: "A puddle", x: plot, y: 600, look: ["Where a tree might have been, there's a puddle in the shape of one."] },
            { id: "engineer", name: "A telephone engineer", x: field + 90, y: 510, look: ["He is disconnecting the telephone. It takes him no time at all, because there's nothing to disconnect.", "“Who asked you to?” you say. He looks at the sheet. “Mark,” he says. “No surname. He hasn't moved here yet.”"] },
        ];
    }

    /** @returns {Thing[]} */
    function y2007() {
        const mark = /** @type {Thing} */ (has("relay 2007")
            ? { id: "mark", name: "Mark", x: field - 75, y: 500, look: ["He is standing by the telephone with his hat on, holding the receiver out to the wind.", "“I'm letting it through,” he says. “Somebody will be at the other end. I've got a good idea who.”"], use: { wave: async (w) => w.say("He waves back with the receiver. For a second you hear yourself, a long way off, laughing.") } }
            : {
                id: "mark", name: "A man with two coffees", x: diner + 265, y: 520,
                look: has("gave hat")
                    ? ["Mark has his hat on, and looks a good deal better for it. “Go on,” he says. “Before it gets cold. It always gets cold.”"]
                    : ["“I'd get up,” he says, “but I've lost my hat, and I don't feel dressed.” He has a coffee in one hand and the other hand over a second cup.",
                        "“That one is for somebody,” he says. “I don't know who yet. I just always get two.”", `He looks at you as if he were trying to remember how you type. “It's ${player.name}, isn't it,” he says. He doesn't seem surprised.`],
                use: {
                    hat: async (w) => {
                        w.add("gave hat");
                        await w.say("He turns it round by the brim. “This is older than it was last night,” he says, and puts it on. He stands up straighter.", "He takes his hand off the second cup. “I think this is for whoever you're on your way to,” he says. “Don't let it go cold.”");
                        w.add("coffee");
                    },
                    coffee: async (w) => w.say("“It's not for me,” he says. “I've got one.”"),
                    notebook: async (w) => {
                        w.add("gave notebook");
                        await w.say("“That's Ellen's,” he says. He reads the last page, and then he reads it again. It's only three words long.",
                            "“I thought it was telling me something. All that time. I built a whole machine to find out what.” He shuts the book. “I could have just said yes.”");
                        await w.relay();
                        await w.say("He leaves the money on the table. “I know a telephone,” he says.");
                    },
                    honey: async (w) => w.say("He holds it up to the light. “Somebody in my family kept bees,” he says. “In Ashby, I think. I don't know how I know that.”"),
                },
                no: "“I don't think that's mine,” he says. He checks. “No.”",
            });
        return [
            { id: "storage", name: "Storage units", x: station, y: 440, look: ["One of the units is open. There is a lamp in it, and four marks on the floor where a chair used to be. The lamp is on."] },
            { id: "dale", name: "The man downstairs", x: house - 170, y: 510, look: ["“You're not him from upstairs, are you?” he says. “Walks up and down all night. I went up to have a word.”", "“He was out. It was still going.” He listens for a moment. “It's stopped now. I don't know that I like that any better.”"] },
            mark,
            { id: "oldclerk", name: "An old man in a grey suit", x: office + 120, y: 510, look: ["He has a folder that says CLOSED. He sees you coming from a long way off, and he waves first."], use: { wave: async (w) => w.say("You wave back. He watches your hand, and nods.") } },
            post("NORWOOD", "Somebody has started sanding it, for the next one. In one place they've gone right through, and you can see bare wood."),
            has("planted")
                ? { id: "tree", name: "The apple tree", x: plot, y: 300, look: ["A hundred years old. Somebody has cut a heart in the bark, with only one set of initials in it. They've left room."] }
                : { id: "plot", name: "A patch of weeds", x: plot, y: 600, look: ["Dandelions, mostly. Something has been lying down in them."] },
            { id: "phone", name: "The telephone", x: field, y: 440, look: has("relay 2007") ? ["Mark has the receiver. You leave him to it. The other end is the one that needs somebody."] : ["No wires go in or out of it. You pick it up. It isn't dead. It sounds like someone holding their breath."] },
        ];
    }

    /** @returns {Thing[]} */
    function y2032() {
        const went = player.past?.ending == "go";
        const stayed = player.past?.ending == "stay";
        const job = "“There was a man at Ashby who asked a question down a wire. Everybody who heard it wrote it down and filed it. As far as I can tell, not one of them ever passed it on.”";
        return [
            ...(has("radio") ? [] : [/** @type {Thing} */ ({
                id: "radio", name: "A small radio", x: office + 170, y: 620,
                look: async (w) => {
                    await w.say("A pocket radio, left in the grass. The dial has years on it where the numbers should be.", "There's a note under it, in pencil. “It only gets six stations. They're all this one. M.”");
                    w.add("radio");
                    await w.say("You put it in your pocket. Turn the dial at the top of the page, whenever you like, to hear what else is on.");
                },
            })]),
            { id: "newstation", name: "The station", x: station, y: 440, look: ["Everything is new. The timetable is up, and there's nothing on it. The bench still has its plastic on."] },
            {
                id: "iris", name: went ? "A woman in a good coat" : "Iris", x: house - 165, y: 510,
                look: async (w) => {
                    if (ready(s)) return w.say(went ? "“Is that the telephone?” she says. “That's never rung before. Somebody ought to get that.”" : "“It's ringing,” says Iris. “I don't think it's for me.”");
                    if (has("met iris")) return w.say(went ? "“It wants passing along,” she says. “Every one of them would need to do it. One person who doesn't, and that's that.”" : "“One person in every town,” says Iris. “Find the one who's nearest to it, and find out what they're missing.”");
                    if (went) await w.say("She is looking up at the front of an empty house. “You're early,” she says. “Nobody can move in until the telephone's working.”",
                        "“I nearly had a job near here once. Nights. Somebody told me to go home, so I went. I've had a lovely time.” She looks at you. “I never found out who it was.”");
                    else if (stayed) await w.say("You know the coat before you know her. “So that's what you look like,” says Iris.", `“I had it on the wall for fifteen nights. ‘${player.past?.answer}’ I used to say it back.”`);
                    else await w.say("“You came up from the desk,” she says. “So did I. I'm Iris. They told me there would be chairs. There were. I didn't fancy sitting down.”");
                    await w.say("She nods at the street. The beds are made. The clocks are right. There isn't a soul in any of it. “It's waiting,” she says.", job,
                        "“If it had got this far, there's a telephone in the field that would ring. I'd start with him, or with anyone. It has to go through all five.”");
                    w.add("met iris");
                },
                use: { wave: async (w) => w.say("She waves back. “Who taught you that?” she says. “That's a good one.”"), honey: async (w) => w.say("She tries some on the end of her finger. “That's a hundred and twenty-five years old,” she says. “It's still good.”") },
                no: "“That's for somebody else,” she says. “You can tell by how you're holding it.”",
            },
            { id: "newdiner", name: "The diner", x: diner, y: 420, look: ["Twelve stools, all clean. A pie under glass. Two cups on the counter, upside down, waiting to be turned over."] },
            { id: "olddoor", name: "The door you came out of", x: office - 20, y: 480, look: ["It's only a door now, standing in the grass. The stairs still go down. You can hear the machine, a long way below, leaving itself on.", "You walk round the back. There's more grass."] },
            { id: "sign", name: "The town sign", x: sign, y: 470, look: [s.name ? `${s.name.toUpperCase()}. You named it, and somebody has painted it. They've used a very thin coat, as if they weren't sure.` : "They've sanded it right down to the wood, and then left it. It doesn't say anything at all."] },
            has("planted")
                ? { id: "tree", name: "The apple tree", x: plot, y: 290, look: ["It's the only old thing here. Everything else still smells of paint."] }
                : { id: "plot", name: "New grass", x: plot, y: 600, look: ["It's been laid in strips. You can see the joins. Nothing has been allowed to grow here."] },
            ...(has("hat") ? [] : [/** @type {Thing} */ ({
                id: "hat", name: "A brown hat", x: field + 62, y: 455,
                look: async (w) => {
                    await w.say("A brown hat, hung on the corner of the telephone. The label says: “If found, return to the Norwood Diner. He'll be in.”", "It's been out here about twenty-five years. It's still warm inside.");
                    w.add("hat");
                },
            })]),
            {
                id: "telephone", name: ready(s) ? "The telephone is ringing" : "The telephone", x: field - 25, y: 440,
                look: ready(s) ? (w) => w.answer() : ["A telephone on a pole, with no wires. You pick it up. It isn't dead. It's just that nobody has asked it anything yet."],
            },
        ];
    }

    /** After the end, everybody is here. @returns {Thing[]} */
    function evening() {
        const p = Places;
        return [
            { id: "e1", name: "The operator", x: p.station + 40, y: 500, look: ["“I'd have gone on, you know,” he says. “If you hadn't.” He is still holding a bit of the wire."] },
            { id: "e2", name: "The child", x: p.house - 30, y: 555, look: ["The child waves. Then they put a hand flat on the ground, and laugh, and pull you down so you can feel it too. Feet. Dozens of them."] },
            { id: "e3", name: "The man from the television", x: p.house + 190, y: 510, look: ["“It went dark, so I came out,” he says. “I'd forgotten there was a street.”"] },
            { id: "e4", name: "Mark", x: p.diner - 130, y: 500, look: ["He gives you a coffee. It's hot. “I've been trying to do that for twenty-five years,” he says."] },
            { id: "e5", name: "Ellen", x: p.diner + 110, y: 510, look: ["“I've closed the notebook,” says Ellen. “There's a page left. I thought I'd leave it.”"] },
            { id: "e6", name: "A very old man in a grey suit", x: p.office + 190, y: 510, look: ["He isn't carrying the folder. He waves to you, and then to everyone else, one at a time, so that nobody is missed."] },
            { id: "e7", name: "Iris", x: p.sign - 170, y: 510, look: [player.past?.ending == "go" ? "“It was you,” she says. “On my first night.” She doesn't ask. “I did go home. I'd like you to know that. And then I came here.”" : "“No more letters,” says Iris. “I'd only have to walk them over.” There is paint on her good coat."] },
            { id: "e8", name: "The town sign", x: p.sign, y: 450, look: [`${s.name.toUpperCase()}. Nobody has left any room to paint over it.`] },
            { id: "e9", name: "The telephone", x: p.field, y: 440, look: ["You pick it up, to be sure. There's no wind in it now. There's just the sound of a town, a little behind the one you're standing in."] },
        ];
    }
}

/** The answer going back the way the question came. */
export const Return = [
    { year: 2007, x: Places.field - 40, text: "In Norwood, Mark hears it first. He takes his hat off." },
    { year: 1982, x: Places.office - 100, text: "In Ingram, Ellen writes it down. She closes the notebook, and it stays closed." },
    { year: 1957, x: Places.house + 150, text: "In Arden, a man turns off a television and goes out to see who is about." },
    { year: 1932, x: Places.house - 120, text: "In Galt, a child feels it come up through the floor, and waves." },
    { year: 1907, x: Places.station + 160, text: "And in Ashby, eleven hours into the night, the wire goes warm in the operator's hand." },
];

/**
 * Hints, in the order that makes the most sense. The cat gives the first one that isn't `done`,
 * from a nudge to the answer.
 * @type {{ done: (s: Scene) => boolean, hints: string[] }[]}
 */
export const Hints = [
    { done: s => s.has("radio"), hints: ["The cat is sniffing at something in the grass, just past the door.", "Pick up the small radio to the right of the door you came out of."] },
    { done: s => s.has("met iris"), hints: ["The cat looks up the street to the left. Somebody is standing outside the house.", "Talk to the woman outside the house in 2032. She knows what's wrong here."] },
    { done: s => s.has("cord"), hints: ["The cat bats at something long and thin that isn't there. The operator in 1907 needs copper.", "There is copper in a cord. Which year has a television that doesn't need one?", "Turn the radio to 1957 and pick up the loose cord under the window of the house."] },
    { done: s => s.has("relay 1907"), hints: ["The cat tugs at the cord in your pocket. Somebody has a wire to mend.", "Go to 1907. Choose the cord in your bag, and then the operator at the station."] },
    { done: s => s.has("wave"), hints: ["The cat lifts one paw. There's a child who could teach you something.", "Turn the radio to 1932 and visit the child outside the house."] },
    { done: s => s.has("drawing"), hints: ["The cat stares at a man in a grey suit. He can't hear you, but he was a child once.", "The child from 1932 grew up and went to work for the office. Show him something he'll remember.", "In 1957, choose the wave in your bag, and then the man in the grey suit outside the office."] },
    { done: s => s.has("relay 1932"), hints: ["The cat sits on the paper lady. She came out of somebody's drawing.", "In 1932, choose the paper lady in your bag, and then the child."] },
    { done: s => s.has("hat"), hints: ["The cat has a brown hair on his nose. Somebody in 2007 can't get up without his hat.", "It blew a long way, and a long time. Look in the field, in the last year on the dial.", "In 2032, take the brown hat from the corner of the telephone."] },
    { done: s => s.has("coffee"), hints: ["The cat licks his lips. The hat belongs at the Norwood Diner.", "In 2007, choose the hat in your bag, and then the man with two coffees."] },
    { done: s => s.has("relay 1982"), hints: ["The cat walks around the cup so as not to spill it. Who went out for coffee and never came back?", "In 1982, choose the coffee in your bag, and then the woman in the rain outside the office."] },
    { done: s => s.has("relay 2007"), hints: ["The cat looks at the notebook, and then at the diner. Ellen told you who it's for.", "In 2007, choose the notebook in your bag, and then Mark, outside the diner."] },
    { done: s => s.has("apple"), hints: ["The cat looks up, at where the top of a tree would be. The man in 1957 needs something high.", "Trees take time, and you have plenty of it. You need something to plant first.", "In 1932, ask at the soup kitchen. She'll give you an apple."] },
    { done: s => s.has("planted"), hints: ["The cat digs a small, neat hole. That apple would grow, if it had long enough.", "In 1907 there's soft earth to the right of the town sign. Choose the apple, and then the earth."] },
    { done: s => s.has("hanger"), hints: ["The cat is watching the top of the tree. It would hold an aerial, if you had something made of wire.", "In 1982, take the wire hanger from the coat rail beside the diner."] },
    { done: s => s.has("aerial"), hints: ["The cat bats at the hanger. It would like to be somewhere high.", "In 1957, choose the hanger in your bag, and then the apple tree beside the sign."] },
    { done: s => s.has("relay 1957"), hints: ["The cat listens. Somebody down the street is shouting that the picture is back.", "In 1957, go back and talk to the man at the television."] },
    { done: s => s.done, hints: ["The cat has both ears up. Somewhere past the sign, in the last year on the dial, something is ringing.", "In 2032, walk to the field and answer the telephone."] },
];
