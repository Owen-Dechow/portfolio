// @ts-check

/**
 * The town at night. Every function returns a piece of SVG as text.
 * Nearly everything is a silhouette, and each year has one color of light.
 * Everything stands on the line y = Ground, and the street below it is wet.
 */

export const Width = 4200;
export const Height = 900;
export const Ground = 650;

/** Where each place is, from left to right. */
export const Places = { station: 480, house: 1140, diner: 1800, office: 2460, sign: 3080, field: 3740 };

/**
 * `body` is what buildings and people are made of. `mist` is the air in front of them.
 * @typedef {{ sky: [string, string, string], body: string, side: string, far: string, near: string, mist: string, light: string, text: string }} Palette
 * @type {Record<number, Palette>}
 */
export const Palettes = {
    1907: { sky: ["#05070c", "#0d1420", "#27303c"], body: "#07090d", side: "#10151c", far: "#1a222d", near: "#111821", mist: "#3a4656", light: "#e6a457", text: "#e9dcc6" },
    1932: { sky: ["#0c0806", "#21160f", "#57402c"], body: "#0b0705", side: "#1a110b", far: "#35261a", near: "#21160f", mist: "#6e5238", light: "#d58f4c", text: "#eadbc6" },
    1957: { sky: ["#04090c", "#0c1a21", "#28434e"], body: "#05090b", side: "#0d171c", far: "#1a2f38", near: "#101f26", mist: "#3e616d", light: "#a9d3e0", text: "#dce8ec" },
    1982: { sky: ["#07090a", "#13181a", "#364043"], body: "#070909", side: "#121718", far: "#252d2f", near: "#181e20", mist: "#4b5759", light: "#c3cf94", text: "#e2e6dc" },
    2007: { sky: ["#0c0605", "#28130a", "#7a4218"], body: "#0b0605", side: "#1b0e08", far: "#4a270f", near: "#2b160a", mist: "#91531f", light: "#ffa23f", text: "#f2e0ca" },
    2032: { sky: ["#0f1418", "#39444b", "#93a0a5"], body: "#161c20", side: "#262f34", far: "#6d7a80", near: "#48545a", mist: "#a7b3b7", light: "#eef3f2", text: "#eef2f2" },
};

/** 2032 once the question has been answered. It is the only time it gets light. @type {Palette} */
export const Dawn = { sky: ["#2b3946", "#96897f", "#f3cf9f"], body: "#1b1a1d", side: "#30292a", far: "#a08877", near: "#665754", mist: "#eec598", light: "#ffd08a", text: "#fff1dc" };

/** The evening after that, for the last chapter. @type {Palette} */
export const Dusk = { sky: ["#0a0d1c", "#2b2c4c", "#a3604f"], body: "#0d0b12", side: "#1c1822", far: "#4f3c4e", near: "#2e2535", mist: "#8c5f62", light: "#ffbf73", text: "#f6e6d6" };

/** @param {number} x @param {number} y @param {number} w @param {number} h @param {string} fill @param {number} [opacity] */
const box = (x, y, w, h, fill, opacity = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" opacity="${opacity}"/>`;

/** @param {string} d @param {string} fill */
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;

/** @param {string} d @param {string} color @param {number} [width] @param {number} [opacity] */
const line = (d, color, width = 2, opacity = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** @param {number} x @param {number} y @param {number} r @param {number} [opacity] @param {number} [flat] Less than 1 squashes it, for light on the ground. */
const glow = (x, y, r, opacity = 0.6, flat = 1) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * flat}" fill="url(#glow)" opacity="${opacity}"/>`;

/** @param {string} text */
const escape = (text) => text.replace(/[&<>"]/g, mark => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[mark] ?? mark);

/** @param {string} text @param {number} x @param {number} y @param {number} size @param {string} fill @param {number} [opacity] */
const words = (text, x, y, size, fill, opacity = 1) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" opacity="${opacity}" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="600" letter-spacing="${size / 5}">${escape(text)}</text>`;

/** Boards, bricks or panels: thin lines that only just show. @param {Palette} p @param {number} x @param {number} y @param {number} w @param {number} h @param {number} gap */
const boards = (p, x, y, w, h, gap) => line(Array.from({ length: Math.floor(h / gap) }, (_, i) => `M${x} ${y + (i + 1) * gap} h${w}`).join(" "), p.mist, 1, 0.13);

/** A wall, slightly lighter toward the street, with a lit edge. @param {Palette} p @param {number} x @param {number} w @param {number} h @param {number} [gap] */
const wall = (p, x, w, h, gap = 11) => box(x, Ground - h, w, h, "url(#wall)") + boards(p, x, Ground - h, w, h, gap) + box(x, Ground - h, 1.5, h, p.mist, 0.35);

/** @param {Palette} p @param {number} x @param {number} y @param {number} w @param {number} h @param {boolean | number} lit */
const pane = (p, x, y, w, h, lit) => (lit ? glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.9, 0.38 * Number(lit)) + box(x, y, w, h, "url(#pane)", 0.45 + 0.5 * Number(lit)) + glow(x + w / 2, Ground + 6, w * 1.6, 0.3 * Number(lit), 0.16)
    : box(x, y, w, h, p.mist, 0.1))
    + line(`M${x + w / 2} ${y} v${h} M${x} ${y + h * 0.45} h${w}`, p.body, 3) + line(`M${x - 4} ${y + h + 3} h${w + 8}`, p.mist, 2, 0.3);

/** @param {Palette} p @param {number} x @param {number} w @param {number} h */
const door = (p, x, w, h) => box(x, Ground - h, w, h, p.body) + line(`M${x} ${Ground} v${-h} h${w} v${h}`, p.mist, 1.5, 0.35) + line(`M${x + w - 9} ${Ground - h * 0.48} v6`, p.light, 2, 0.6);

/** A lamp on a post, and what it does to the air under it. @param {Palette} p @param {number} x @param {number} h @param {number} [on] */
const lamp = (p, x, h, on = 1) => line(`M${x} ${Ground} V${Ground - h} q0 -16 18 -16 h22`, p.body, 5)
    + path(`M${x + 30} ${Ground - h - 18} h26 l5 9 h-36 Z`, p.body)
    + (on ? `<path d="M${x + 32} ${Ground - h - 8} h22 L${x + 165} ${Ground + 8} H${x - 80} Z" fill="url(#cone)" opacity="${0.42 * on}"/>`
        + glow(x + 43, Ground - h - 6, 120, 0.7 * on) + glow(x + 43, Ground - h - 6, 26, on) + glow(x + 43, Ground + 6, 170, 0.5 * on, 0.13) : "");

/**
 * People are seen from a distance, against the light.
 * @param {Palette} p
 * @param {{ x: number, tone?: string, pose?: "stand" | "sit" | "wave" | "hold", hat?: boolean, skirt?: boolean, size?: number, flip?: boolean, cup?: boolean, stoop?: number }} look
 */
function person(p, { x, tone = p.body, pose = "stand", hat, skirt, size = 1, flip, cup, stoop = 0 }) {
    const limb = (/** @type {string} */ d, w = 7) => line(d, tone, w);
    const sit = pose == "sit";
    const up = sit ? -30 : 0; // Sitting lowers the body.
    const legs = sit
        ? limb("M-2 -41 L20 -42 L22 -3 h6", 7.5) + limb("M-1 -37 L15 -38 L16 -2 h6", 7.5)
        : limb("M-4 -60 L-4.5 -2 M4 -60 L5 -2", skirt ? 4.5 : 6.5) + limb("M-4.5 -1.5 h-3 M5 -1.5 h3.5", 3.5);
    const hem = skirt ? -29 : -38;
    const coat = sit
        ? "M-11 -36 Q-13 -58 -9 -74 Q-5 -80 -1 -81 L4 -81 Q9 -78 10 -72 Q11 -54 11 -38 Z"
        : `M-3 -108 L3 -108 Q11 -104.5 13 -99 Q12 -84 9.5 -73 Q11.5 -56 13.5 ${hem} Q0 ${hem + 3} -13.5 ${hem} Q-11.5 -56 -9.5 -73 Q-12 -84 -13 -99 Q-11 -104.5 -3 -108 Z`;
    // Only the side toward the light catches it.
    const edge = sit ? "M4 -81 Q9 -78 10 -72 Q11 -54 11 -38" : `M3 -108 Q11 -104.5 13 -99 Q12 -84 9.5 -73 Q11.5 -56 13.5 ${hem}`;
    const rest = "M-11.5 -98 Q-15 -82 -13.5 -72 L-12 -58";
    const arms = {
        stand: limb(`${rest} M11.5 -98 Q15 -82 13.5 -72 L12 -58`, 5),
        sit: limb("M5 -72 Q8 -58 11 -54 L23 -50", 5),
        hold: limb(`${rest} M11 -98 Q15 -86 15 -80 L28 -84`, 5),
        wave: limb(`${rest} M11 -99 L22 -106 L24 -126`, 5),
    }[pose];
    const head = `<g transform="translate(${stoop} ${-up + stoop / 2})">${limb("M0 -105 V-113", 5.5)}<ellipse cx="0" cy="-119" rx="6.4" ry="8.2" fill="${tone}"/>
        <path d="M5 -124 Q7.2 -119 4.5 -113.5" fill="none" stroke="${p.light}" stroke-width="1" opacity=".5"/>
        ${skirt ? path("M-6.8 -117 Q-8 -128.5 0 -128.8 Q8 -128.5 6.8 -117 L7.4 -109 Q5 -107.5 4 -110 L-4 -110 Q-5 -107.5 -7.4 -109 Z", p.body) : ""}
        ${hat ? path("M-12 -122.5 Q0 -120.5 12 -122.5 L12 -124.2 L7 -125 L5.6 -132 Q0 -134.5 -5.6 -132 L-7 -125 L-12 -124.2 Z", p.body) : ""}</g>`;
    return `<g transform="translate(${x} ${Ground + 3}) scale(${flip ? -size : size} ${size})">${legs}${path(coat, tone)}${arms}${line(edge, p.light, 1, 0.45)}${head}
        ${cup ? box(27, -92, 5.5, 8, p.light, 0.9) : ""}</g>`;
}

/** One leg of the player, bent at the hip and the knee. @param {string} name @param {string} color */
const leg = (name, color) => `<g class="thigh ${name}"><path d="M-4.6 -64 L4.8 -64 L3.6 -31 L-3.2 -31 Z" fill="${color}"/>
    <g class="shin ${name}"><path d="M-3.4 -33 Q0 -35 3.7 -33 L2.6 -5 Q7 -3.6 10 -1.6 L10 0 L-3 0 L-2.8 -6 Z" fill="${color}"/></g></g>`;

/** The player, from the side, walking right: a long coat with the hood up, so there is no face to see. */
export const Player = `<svg viewBox="-60 -140 300 146" width="300" height="146">
    <defs><linearGradient id="torch"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path class="beam" d="M20 -58 L230 -92 L230 6 L20 -54 Z" fill="url(#torch)"/>
    ${leg("far", "#07080b")}${leg("close", "#0b0d11")}
    <g class="torso">
        <path d="M-9.5 -97 Q-11.5 -108 -9.5 -117 Q-6.5 -128.5 2.5 -129 Q9.5 -128.5 11.5 -122.5 Q9.5 -116 9.8 -111 Q8.5 -107 8.5 -103 Q11.5 -97 11.5 -86 L11 -66 Q12.5 -48 15 -31 Q2 -28 -13 -32 Q-10 -52 -9.5 -68 Q-12 -84 -9.5 -97 Z" fill="#0a0c10"/>
        <path d="M11.3 -122.5 Q6 -119.5 6 -113.5 Q6.5 -109.5 9 -108.5 L9.8 -111 Q9.5 -116 11.3 -122.5 Z" fill="#000"/>
        <path d="M-8 -104 Q-1 -99 8 -103.5" fill="none" stroke="#171b21" stroke-width="1.4"/>
        <path d="M2.5 -129 Q9.5 -128.5 11.5 -122.5 M9.2 -108 Q8.5 -106 8.5 -103 Q11.5 -97 11.5 -86 L11 -66 Q12.5 -48 15 -31" fill="none" stroke="var(--light)" stroke-width="1" opacity=".6"/>
        <path d="M-2.5 -101 Q-6.5 -84 -3 -71 L0.5 -65 L15 -57.5 L17 -61.5 L5 -69.5 Q4.5 -86 3.5 -100 Z" fill="#12151a"/>
        <path d="M14 -60.5 L21 -58.5 L20.3 -54.5 L13.3 -56.8 Z" fill="#1b1f26"/>
    </g></svg>`;

/** One of the cat's legs. @param {"fore" | "hind"} kind @param {"far" | "close"} side */
const paw = (kind, side) => {
    const color = side == "far" ? "#030405" : "#08090c";
    const [upper, lower] = kind == "fore"
        ? ["M7.5 -17 L13 -17 L11.6 -6.5 L9 -6.5 Z", "M9 -7.5 L11.6 -7.5 L11.2 -1.6 Q13.4 -1.4 13.6 0 L9.2 0 Z"]
        : ["M-18 -18 Q-9 -20 -8.5 -14 Q-10 -9.5 -13.5 -6 L-16 -7.5 Q-14.5 -11 -18 -18 Z", "M-16.2 -8 L-13.4 -6.5 L-13.3 -1.6 Q-11.2 -1.4 -11 0 L-15.4 0 Z"];
    return `<g transform="translate(${side == "far" ? 2.2 : 0} 0)"><g class="${kind} ${side}"><path d="${upper}" fill="${color}"/><g class="${kind} lower ${side}"><path d="${lower}" fill="${color}"/></g></g></g>`;
};

const CatHead = `<path d="M11.5 -26 Q11.8 -31.5 14.6 -33 L14.8 -38 L18.3 -34.3 L20.6 -37.6 L21.7 -32.6 Q24.6 -30.8 25.9 -27.9 Q25.7 -25.8 22.6 -24.9 Q19 -22.8 15 -22.5 Q11.5 -23 11.5 -26 Z" fill="#08090c"/>
    <path d="M20.6 -37.6 L21.7 -32.6 Q24.6 -30.8 25.9 -27.9" fill="none" stroke="var(--light)" stroke-width=".7" opacity=".55"/>
    <ellipse cx="21.6" cy="-29.3" rx="1" ry=".8" fill="var(--light)"/>`;

/** The cat, facing right. It walks when it has to, and sits down when it can. */
export const Cat = `<svg viewBox="-34 -42 68 44" width="68" height="44">
    <g class="up">${paw("hind", "far")}${paw("fore", "far")}
        <path class="tail" d="M-16.5 -20.5 Q-24 -19.5 -27 -25 Q-29.5 -31 -26 -35.5" fill="none" stroke="#08090c" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-18.3 -17 Q-18.3 -23.3 -12 -23.6 Q-3 -21.3 5 -23.7 Q10 -25.5 13 -30 L19 -23 Q17.5 -16 12.5 -12.6 Q3 -11.3 -5 -13.3 Q-11 -11.5 -16 -13 Q-18.3 -14.5 -18.3 -17 Z" fill="#08090c"/>
        ${paw("hind", "close")}${paw("fore", "close")}${CatHead}</g>
    <g class="down"><path class="tail" d="M-8 -1.7 Q-15 -.7 -19 -2.6 Q-21.5 -4.4 -20.5 -6.8" fill="none" stroke="#08090c" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-9.5 0 Q-14 -8 -8.5 -15.5 Q-4.5 -20.5 -1.5 -27 L4.5 -26 Q8 -17.5 6 -11.5 L6.2 -1.5 Q8.3 -1.3 8.5 0 Z" fill="#08090c"/>
        <path d="M6.1 -22 Q7.4 -17 6 -11.5 L6.2 -1.5" fill="none" stroke="var(--light)" stroke-width=".7" opacity=".4"/>
        <g transform="translate(-13.5 -1.5)">${CatHead}</g></g></svg>`;

/** A bare tree that branches the same way every time. @param {Palette} p @param {number} x @param {number} grown 1 is young, 4 is old. */
function tree(p, x, grown) {
    let out = "";
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    /** @param {number} fx @param {number} fy @param {number} angle @param {number} length @param {number} width @param {number} depth */
    const branch = (fx, fy, angle, length, width, depth) => {
        const tx = fx + Math.cos(angle) * length;
        const ty = fy + Math.sin(angle) * length;
        out += line(`M${fx.toFixed(1)} ${fy.toFixed(1)} Q${(fx + (tx - fx) * 0.5 + (random() - 0.5) * length * 0.25).toFixed(1)} ${((fy + ty) / 2).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`, p.body, width);
        if (depth == 0) return;
        const count = depth > 3 ? 3 : 2;
        for (let i = 0; i < count; i++) branch(tx, ty, angle + (i - (count - 1) / 2) * 0.62 + (random() - 0.5) * 0.4, length * (0.68 + random() * 0.16), width * 0.62, depth - 1);
    };
    branch(x, Ground + 4, -Math.PI / 2, 34 + grown * 21, 4 + grown * 4.5, grown < 1.5 ? 4 : 6);
    return out;
}

/**
 * Everything that can change how the town looks. In the last chapter it can be evening, and
 * the people who came from the years in `away` are missing.
 * @typedef {{ year: number, has: (flag: string) => boolean, done: boolean, name: string, gone: boolean, dusk?: boolean, away?: number[] }} Scene
 */

/** @param {Palette} p @param {Scene} s */
function station(p, { year, done }) {
    const x = Places.station;
    const label = { 1907: "TELEGRAPH", 1932: "DEPOT", 1957: "BUS", 1982: "VIDEO", 2007: "STORAGE", 2032: "STATION" }[year] ?? "";
    const lit = { 1907: 1, 1932: 0, 1957: 0.35, 1982: 1, 2007: 0, 2032: 0 }[year] || done;
    return wall(p, x - 200, 400, 165)
        + path(`M${x - 255} ${Ground - 158} L${x - 175} ${Ground - 252} H${x + 175} L${x + 255} ${Ground - 158} Z`, p.body) + line(`M${x - 175} ${Ground - 252} H${x + 175} L${x + 255} ${Ground - 158}`, p.mist, 1.5, 0.4)
        + box(x + 90, Ground - 300, 26, 60, p.body) + line([-225, -120, 120, 225].map(at => `M${x + at} ${Ground} v-158`).join(" "), p.body, 7)
        + pane(p, x - 165, Ground - 122, 62, 62, lit) + pane(p, x + 100, Ground - 122, 62, 62, lit && year != 1982 ? 0.5 : lit)
        + (year == 1932 ? line(`M${x - 170} ${Ground - 116} l72 48 M${x - 170} ${Ground - 66} l72 -46 M${x + 95} ${Ground - 116} l72 48`, p.side, 11) : "")
        + door(p, x - 27, 54, 112) + words(label, x, Ground - 192, 21, p.light, lit ? 0.75 : 0.35)
        + (year == 1907 ? line(`M${x + 192} ${Ground - 158} v18`, p.body, 2) + glow(x + 192, Ground - 130, 170, 0.85) + glow(x + 192, Ground - 130, 20, 1) + glow(x + 192, Ground + 6, 200, 0.5, 0.14) : "")
        + (year == 2007 ? box(x - 25, Ground - 110, 50, 110, p.light, 0.75) + glow(x, Ground - 60, 150, 0.6) + glow(x, Ground + 6, 120, 0.5, 0.15) : "")
        + box(x - 290, Ground - 9, 580, 12, p.body);
}

/** @param {Palette} p @param {Scene} s */
function house(p, { year, has, done }) {
    const x = Places.house;
    const left = x - 140;
    const top = Ground - 220;
    if (year == 1907) {
        // Only the frame is up.
        return line(`M${left} ${Ground} V${top} H${x + 140} V${Ground} M${left - 15} ${top + 10} L${x} ${top - 120} L${x + 155} ${top + 10} M${x} ${Ground} V${top - 120}
            M${x - 70} ${Ground} V${top - 55} M${x + 70} ${Ground} V${top - 55} M${left} ${Ground - 110} H${x + 140} M${left} ${Ground} L${x - 70} ${Ground - 110}`, p.body, 8);
    }
    const tv = year == 1957 || year == 1982;
    return box(x + 62, top - 110, 26, 80, p.body) + wall(p, left, 280, 220)
        + path(`M${left - 22} ${top + 4} L${x} ${top - 125} L${x + 162} ${top + 4} Z`, p.body) + line(`M${x} ${top - 125} L${x + 162} ${top + 4}`, p.mist, 1.5, 0.45)
        + pane(p, x - 20, top - 52, 40, 42, year == 2007 || done ? 0.9 : 0)
        + pane(p, x - 100, top + 34, 42, 56, done) + pane(p, x + 48, top + 34, 42, 56, year == 1932 || done ? 0.6 : 0)
        + pane(p, x + 18, Ground - 118, 86, 70, tv ? 1.15 : done || year == 1932)
        + (year == 1957 && !has("aerial") ? `<rect x="${x + 18}" y="${Ground - 118}" width="86" height="70" filter="url(#snow)" opacity=".55"/>` : "")
        + (year == 1957 && has("aerial") ? line(`M${x + 24} ${Ground - 60} h74 M${x + 82} ${Ground - 60} v-44`, p.body, 4) + path(`M${x + 52} ${Ground - 60} v-22 q6 -8 12 0 v22 Z M${x + 58} ${Ground - 88} m-5 0 a5 6 0 1 0 10 0 a5 6 0 1 0 -10 0`, p.body) : "")
        + door(p, x - 92, 50, 112) + box(x - 112, Ground - 9, 90, 12, p.body)
        + (year == 1982 ? line(`M${x + 205} ${Ground} v-92 h60 M${x + 220} ${Ground - 90} v8 M${x + 255} ${Ground - 90} v8`, p.body, 4) + box(x + 210, Ground - 82, 55, 30, p.side) + words("SALE", x + 238, Ground - 62, 11, p.light, 0.7) : "");
}

/** @param {Palette} p @param {Scene} s */
function diner(p, { year, done }) {
    const x = Places.diner;
    if (year == 1907) {
        return path(`M${x - 88} ${Ground - 34} v-92 h176 v92 Z M${x - 105} ${Ground - 122} l20 -34 h170 l20 34 Z`, p.body) + pane(p, x - 55, Ground - 112, 110, 38, 0.8)
            + words("COFFEE", x, Ground - 48, 15, p.light, 0.55) + line(`M${x - 82} ${Ground - 22} a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M${x + 34} ${Ground - 22} a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M${x + 88} ${Ground - 40} l60 34`, p.body, 5);
    }
    const label = { 1932: "SOUP", 1957: "DINER", 1982: "DINER", 2007: "DINER", 2032: "DINER" }[year] ?? "";
    const lit = { 1932: 0.45, 1957: 0.9, 1982: 0.35, 2007: 1, 2032: 0 }[year] || Number(done);
    const neon = year == 1957 || year == 2007 || done;
    return wall(p, x - 215, 430, 140, 9) + box(x - 228, Ground - 152, 456, 16, p.body) + line(`M${x - 228} ${Ground - 152} h456`, p.light, 1.5, neon ? 0.8 : 0.25)
        + pane(p, x - 195, Ground - 112, 150, 58, lit) + pane(p, x + 45, Ground - 112, 150, 58, lit) + line(`M${x - 145} ${Ground - 112} v58 M${x - 95} ${Ground - 112} v58 M${x + 95} ${Ground - 112} v58 M${x + 145} ${Ground - 112} v58`, p.body, 3)
        + door(p, x - 24, 48, 110) + line(`M${x - 80} ${Ground - 152} v-32 M${x + 80} ${Ground - 152} v-32`, p.body, 5) + box(x - 115, Ground - 236, 230, 54, p.body)
        + (neon ? glow(x, Ground - 208, 190, 0.6) : "") + words(label, x, Ground - 198, 31, p.light, neon ? 1 : 0.4);
}

/** @param {Palette} p @param {Scene} s */
function office(p, { year }) {
    const x = Places.office;
    if (year == 1907) {
        return path(`M${x - 135} ${Ground} L${x - 105} ${Ground + 40} H${x + 105} L${x + 135} ${Ground} Z`, "#000") + line([-150, -50, 50, 150].map(at => `M${x + at} ${Ground + 4} v-46`).join(" "), p.body, 5)
            + line(`M${x - 150} ${Ground - 36} q50 9 100 0 q50 9 100 0 q50 9 100 0`, p.light, 1, 0.6) + glow(x + 180, Ground - 40, 90, 0.7) + glow(x + 180, Ground - 40, 12, 1) + line(`M${x + 180} ${Ground} v-30`, p.body, 6);
    }
    if (year == 2032) {
        return glow(x, Ground - 70, 190, 0.35) + box(x - 48, Ground - 146, 96, 148, p.body) + box(x - 38, Ground - 136, 76, 138, "url(#pane)", 0.75)
            + [0, 1, 2, 3, 4].map(i => box(x - 38, Ground - 10 - i * 13, 76, 6, p.body, 0.75 - i * 0.13)).join("") + path(`M${x + 38} ${Ground - 136} l46 -9 v158 l-46 -11 Z`, p.side) + glow(x, Ground + 6, 130, 0.5, 0.15);
    }
    const floors = { 1932: 2, 1957: 4, 1982: 6, 2007: 8 }[year] ?? 1;
    const h = 120 + floors * 52;
    let windows = "";
    for (let floor = 0; floor < floors; floor++) {
        for (let i = 0; i < 6; i++) windows += pane(p, x - 152 + i * 54, Ground - 158 - floor * 52, 32, 34, (floor * 7 + i * 5 + year) % 11 == 0 ? 0.7 : 0);
    }
    return wall(p, x - 175, 350, h, 26) + box(x - 183, Ground - h - 8, 366, 10, p.body) + windows + door(p, x - 32, 64, 104)
        + words("THE OFFICE", x, Ground - 114, 11, p.light, 0.7) + glow(x, Ground - 108, 90, 0.5) + glow(x, Ground + 6, 110, 0.35, 0.15);
}

/** @param {Palette} p @param {Scene} s */
function sign(p, { year, has, name }) {
    const x = Places.sign;
    const text = { 1907: "ASHBY", 1932: "GALT", 1957: "ARDEN", 1982: "INGRAM", 2007: "NORWOOD" }[year] ?? name.toUpperCase();
    const size = Math.min(30, 230 / Math.max(text.length, 1));
    const grown = has("planted") ? { 1907: 0, 1932: 1, 1957: 2.4, 1982: 3, 2007: 3.4, 2032: 3.8 }[year] ?? 0 : 0;
    const plot = x + 220;
    return line(`M${x - 88} ${Ground} v-150 M${x + 88} ${Ground} v-150`, p.body, 7) + box(x - 108, Ground - 162, 216, 62, p.side) + line(`M${x - 108} ${Ground - 162} h216`, p.light, 1.5, 0.5)
        + glow(x, Ground - 130, 150, 0.35) + words(text, x, Ground - 131 + size * 0.36, size, p.light, 0.9)
        + (grown ? tree(p, plot, grown) : `<ellipse cx="${plot}" cy="${Ground + 5}" rx="46" ry="6" fill="#000" opacity=".8"/>`)
        + (year == 1957 && has("aerial") ? line(`M${plot} ${Ground - 312} v-22 l-20 15 h40 l-20 -15 q8 -6 1 -11`, p.light, 2) + glow(plot, Ground - 325, 60, 0.6) : "");
}

/** @param {Palette} p @param {Scene} s */
function field(p, { year, has, done }) {
    const x = Places.field;
    let grass = "";
    for (let i = 0; i < 150; i++) {
        const at = x - 420 + i * 6;
        const h = 16 + (i * 29) % 38;
        grass += `M${at} ${Ground + 6} q${3 + i % 4} ${-h / 2} ${8 + (i % 5) * 3} ${-h} `;
    }
    const phone = year >= 1957 ? line(`M${x} ${Ground} v-195`, p.body, 8) + box(x - 24, Ground - 158, 48, 72, p.body) + line(`M${x - 24} ${Ground - 158} h48 v72`, p.light, 1.4, 0.8)
        + words("2507", x + 2, Ground - 141, 10, p.light, 0.9) + line(`M${x - 3} ${Ground - 116} m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M${x + 14} ${Ground - 130} v28`, p.light, 1.6, 0.6) + glow(x, Ground - 125, 130, 0.45) : "";
    const hat = year == 2032 && !has("hat") && !done ? path(`M${x + 6} ${Ground - 158} h40 v-3 h-9 l-3 -14 q-8 -4 -17 0 l-3 14 h-8 Z`, p.body) + line(`M${x + 34} ${Ground - 175} l3 14 h9`, p.light, 1.3, 0.8) : "";
    return phone + hat + line(grass, p.body, 2.2);
}

/** The poles, and the wire once somebody in this year has passed the question on. @param {Palette} p @param {Scene} s */
function poles(p, { year, has, done }) {
    if (year == 2032 && !done) return "";
    const at = [-520, 90, 800, 1475, 2140, 2790, 3480, 4130];
    const top = Ground - 372;
    const joined = done || has(`relay ${year}`);
    return at.map((x, i) => {
        const next = at[i + 1];
        const middle = (x + next) / 2;
        const wire = !next ? "" : joined
            ? line(`M${x} ${top + 14} Q${middle} ${top + 96} ${next} ${top + 14}`, p.light, 7, 0.16) + line(`M${x} ${top + 14} Q${middle} ${top + 96} ${next} ${top + 14}`, p.light, 1.8, 0.95)
            : line(`M${x + 30} ${top + 14} q12 50 3 ${100 + (i * 31) % 60}`, p.body, 2);
        return line(`M${x} ${Ground} V${top} M${x - 34} ${top + 14} h68 M${x - 24} ${top + 34} h48`, p.body, 6) + wire;
    }).join("");
}

/** @param {Palette} p @param {Scene} s */
function lamps(p, { year }) {
    if (year == 1907 || year == 2032) return "";
    const on = { 1932: 0.45, 1957: 0.7, 1982: 0.85, 2007: 1 }[year] ?? 0;
    return [860, 1460, 2150, 2820].filter((_, i) => year != 1932 || i % 2 == 0).map(x => lamp(p, x, 262, on)).join("");
}

/** The people standing around. @param {Palette} p @param {Scene} s */
function people(p, { year, has, done, gone, away = [] }) {
    const { station, house, diner, office, field, sign } = Places;
    const grey = p.near;
    const white = p.mist;
    const chair = (/** @type {number} */ x) => line(`M${x - 12} ${Ground + 2} v-38 h24 v38 M${x - 12} ${Ground - 36} v-36`, p.body, 4);
    if (done) {
        /** @type {[number, string][]} */
        const all = [
            [1907, person(p, { x: station + 40, hat: true })],
            [1932, person(p, { x: house - 30, size: 0.68, pose: "wave" })],
            [1957, person(p, { x: house + 190, flip: true })],
            [2007, person(p, { x: diner - 130, hat: true, pose: "hold", cup: true })],
            [1982, person(p, { x: diner + 110, tone: white, skirt: true, pose: "hold", cup: true, flip: true })],
            [1932, person(p, { x: office + 190, tone: grey, hat: true, pose: "wave", flip: true, stoop: 4 })],
            [2032, person(p, { x: sign - 170, skirt: true })],
        ];
        return all.filter(([from]) => from == 2032 || !away.includes(from)).map(([, drawn]) => drawn).join("");
    }
    if (year == 1907) return chair(station + 130) + person(p, { x: station + 130, pose: "sit", hat: true })
        + (has("relay 1907") ? "" : line(`M${station + 158} ${Ground - 50} q26 30 50 52 q40 6 90 2`, p.light, 1.6, 0.8)) + person(p, { x: office + 215, tone: grey, hat: true, flip: true, pose: "hold" });
    if (year == 1932) return person(p, { x: house - 160, size: 0.68, pose: has("wave") ? "wave" : "sit" }) + box(house - 135, Ground - 44, 34, 44, p.body) + box(house - 128, Ground - 36, 20, 9, p.light, 0.8) + glow(house - 118, Ground - 32, 60, 0.6)
        + person(p, { x: diner + 170, skirt: true, pose: "hold", flip: true }) + person(p, { x: office + 120, tone: grey, hat: true });
    if (year == 1957) return chair(house + 215) + person(p, { x: house + 215, pose: "sit", flip: true })
        + (has("cord") ? "" : line(`M${house + 104} ${Ground - 48} q22 34 2 42 q-22 6 10 9`, p.light, 2, 0.75)) + person(p, { x: office + 130, tone: grey, hat: true, pose: has("drawing") ? "wave" : "hold", flip: true });
    if (year == 1982) return person(p, { x: office - 130, tone: white, skirt: true, pose: "hold", cup: has("relay 1982") }) + person(p, { x: field + 90, flip: true, pose: "hold" })
        + (has("hanger") ? "" : line(`M${diner + 236} ${Ground} v-104 h56 v104`, p.body, 4) + line(`M${diner + 264} ${Ground - 102} v7 l-15 12 h30 l-15 -12`, p.light, 1.6, 0.9));
    if (year == 2007) return (has("relay 2007") ? person(p, { x: field - 75, hat: true, pose: "hold" }) : chair(diner + 265) + person(p, { x: diner + 265, hat: has("gave hat"), pose: "sit" }) + (has("coffee") ? "" : box(diner + 292, Ground - 62, 7, 10, p.light, 0.9)))
        + person(p, { x: house - 170 }) + person(p, { x: office + 120, tone: grey, hat: true, pose: "wave", flip: true, stoop: 3 });
    const radio = has("radio") ? "" : box(office + 152, Ground - 18, 36, 20, p.body) + line(`M${office + 184} ${Ground - 18} l12 -30`, p.body, 1.6) + box(office + 157, Ground - 13, 16, 4, "#ffb35c") + `<circle cx="${office + 165}" cy="${Ground - 11}" r="34" fill="#ffb35c" opacity=".16"/>`;
    return radio + person(p, { x: house - 165, skirt: true, stoop: gone ? 3 : 0 });
}

const Letters = {
    W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"], A: [".#.", "#.#", "###", "#.#", "#.#"], I: ["###", ".#.", ".#.", ".#.", "###"], T: ["###", ".#.", ".#.", ".#.", ".#."],
    H: ["#.#", "#.#", "###", "#.#", "#.#"], O: ["###", "#.#", "#.#", "#.#", "###"], M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"], E: ["###", "#..", "##.", "#..", "###"],
};

/** The hotel across the road. Its dark windows say WAIT. In the end its lit ones say HOME. @param {Palette} p @param {boolean} done */
function hotel(p, done) {
    const word = done ? "HOME" : "WAIT";
    const rows = Array.from({ length: 5 }, (_, row) => `.${[...word].map(letter => Letters[/** @type {keyof typeof Letters} */ (letter)][row]).join(".")}.`);
    const wide = rows[0].length;
    const all = [".".repeat(wide), ...rows, ".".repeat(wide), ".".repeat(wide), ".".repeat(wide)];
    const x = 1300;
    const y = 200;
    return box(x - 20, y - 24, wide * 19 + 32, 500, p.near) + line(`M${x + 60} ${y - 24} v-40 M${x + 60} ${y - 54} h30`, p.near, 4) + glow(x + wide * 9, y + 110, 330, done ? 0.5 : 0.3)
        + all.map((row, i) => [...row].map((mark, j) => box(x + j * 19, y + i * 28, 10, 18, (mark == "#") == done ? p.light : p.body, (mark == "#") == done ? 0.85 : 0.35)).join("")).join("");
}

/** Hills, with a line of bare trees along the top. @param {number} base @param {number} height @param {number} length @param {string} fill @param {number} shift @param {number} trees */
function hills(base, height, length, fill, shift, trees) {
    const at = (/** @type {number} */ x) => base - height * (0.5 + 0.35 * Math.sin((x + shift) / length) + 0.15 * Math.sin((x + shift) / length * 2.7));
    let d = `M0 ${Height}`;
    for (let x = 0; x <= Width; x += 30) d += ` L${x} ${at(x).toFixed(1)}`;
    let woods = "";
    for (let i = 0; i < trees; i++) {
        const x = (i * 97 + (i * i * 31) % 90) % Width;
        const h = 24 + (i * 37) % 46;
        woods += `M${x} ${(at(x) + 4).toFixed(1)} v${-h} m0 ${h * 0.4} l${-h * 0.2} ${-h * 0.3} m${h * 0.2} ${h * 0.12} l${h * 0.22} ${-h * 0.34} `;
    }
    return path(`${d} L${Width} ${Height} Z`, fill) + line(woods, fill, 2.4);
}

/** @param {Palette} p @param {string} inside */
const svg = (p, inside) => `<svg viewBox="0 0 ${Width} ${Height}" width="${Width}" height="${Height}" aria-hidden="true"><defs>
    <radialGradient id="glow"><stop offset="0" stop-color="${p.light}" stop-opacity=".95"/><stop offset=".25" stop-color="${p.light}" stop-opacity=".38"/><stop offset=".6" stop-color="${p.light}" stop-opacity=".09"/><stop offset="1" stop-color="${p.light}" stop-opacity="0"/></radialGradient>
    <linearGradient id="cone" x2="0" y2="1"><stop offset="0" stop-color="${p.light}" stop-opacity=".8"/><stop offset="1" stop-color="${p.light}" stop-opacity=".04"/></linearGradient>
    <linearGradient id="wall" x2="0" y2="1"><stop offset="0" stop-color="${p.body}"/><stop offset="1" stop-color="${p.side}"/></linearGradient>
    <linearGradient id="pane" x2="0" y2="1"><stop offset="0" stop-color="${p.light}" stop-opacity=".75"/><stop offset="1" stop-color="${p.light}"/></linearGradient>
    <linearGradient id="mist" x2="0" y2="1"><stop offset="0" stop-color="${p.mist}" stop-opacity="0"/><stop offset="1" stop-color="${p.mist}" stop-opacity=".42"/></linearGradient>
    <linearGradient id="wet" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
    <mask id="sink"><rect y="${Ground}" width="${Width}" height="170" fill="url(#wet)"/></mask>
    <filter id="soft" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.5 5"/></filter>
    <filter id="snow"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -1.7"/></filter>
    </defs>${inside}</svg>`;

/**
 * The layers of the picture, from the back to the front.
 * @param {Scene} scene
 */
export function draw(scene) {
    const p = scene.done ? (scene.dusk ? Dusk : Dawn) : Palettes[scene.year];
    const town = station(p, scene) + house(p, scene) + diner(p, scene) + office(p, scene) + sign(p, scene);
    const front = lamps(p, scene) + field(p, scene) + people(p, scene);

    return {
        palette: p,
        // A moon behind cloud in Ashby, and the sun in the end. Every other sky is empty.
        sky: svg(p, scene.year == 1907 ? glow(760, 190, 330, 0.16) + glow(760, 190, 60, 0.3) : scene.done ? glow(620, 600, 900, 0.75) + glow(620, 590, 120, 0.9) : ""),
        far: svg(p, hills(600, 190, 330, p.far, 200, 60) + (scene.year == 2032 ? hotel(p, scene.done) : "") + box(0, 380, Width, Ground - 380, "url(#mist)")),
        near: svg(p, hills(660, 120, 210, p.near, 900, 70) + box(0, 440, Width, Ground - 440, "url(#mist)")),
        town: svg(p, `<g id="all">${poles(p, scene)}${town}${box(0, Ground - 210, Width, 210, "url(#mist)", 0.55)}${front}</g>
            ${box(0, Ground, Width, Height - Ground, p.body)}${line(`M0 ${Ground} H${Width}`, p.mist, 1.5, 0.3)}
            <g mask="url(#sink)"><use href="#all" transform="translate(0 ${Ground * 2}) scale(1 -1)" opacity=".5" filter="url(#soft)"/></g>`),
        rain: scene.year == 1982,
    };
}
