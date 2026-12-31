// @ts-check

import { calm, fogImage, labelSize, make, speckle } from "../three/play.js";
import { Cat, Ground, Player, Width, draw } from "../three/draw.js";

/** @typedef {import("../three/draw.js").Scene} Scene */
/** @typedef {import("./story.js").Spot} Spot */

const Reach = 100;
/** The part of the picture that shows, from top to bottom: beside the machine, and on its own. */
const Views = { split: [110, 725], whole: [0, 900] };

/** Fills a canvas with static. @param {HTMLCanvasElement} canvas */
export function fuzz(canvas) {
    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let i = 0; i < image.data.length; i += 4) {
        const light = Math.random() ** 2 * 200;
        image.data.set([light, light, light, 255], i);
    }
    ctx.putImageData(image, 0, 0);
}

/**
 * The town from chapter three, small enough to share the screen with the machine.
 * @param {HTMLElement} stage
 * @param {{ scene: () => Scene, spots: () => Spot[], dark: () => boolean, meet: (spot: Spot) => void, near: (spot: Spot | undefined) => void }} on
 * @param {number} start
 */
export function createStreet(stage, on, start) {
    const sky = make("div", "sky");
    const far = make("div", "layer");
    const near = make("div", "layer");
    const world = make("div", "layer");
    const ground = make("div");
    const marks = make("div");
    const walker = make("div", "walker");
    walker.innerHTML = Player;
    const pet = make("div", "pet");
    pet.innerHTML = Cat;
    world.append(ground, pet, walker, marks);
    const rain = make("div", "rain");
    const fog = make("div", "fog");
    fog.style.backgroundImage = fogImage;
    const grain = make("div", "grain");
    grain.style.backgroundImage = `url(${speckle()})`;
    const noise = make("canvas", "noise");
    noise.width = 520;
    noise.height = 240;
    const picture = make("div", "picture");
    picture.append(sky, far, near, world, fog, rain, make("div", "shade"));
    stage.append(picture, grain, noise);

    /** @type {{ spot: Spot, element: HTMLElement }[]} */
    let here = [];
    /** @type {Spot | undefined} */
    let close;
    let camera = -1;
    let catX = start - 95;
    let facing = 1;
    let calmSince = 0;
    let view = [...Views.split];
    let flash = 0;
    let running = true;
    let tick = 0;

    const street = {
        x: start,
        speed: 230,
        /** -1, 0 or 1, from the keyboard. */
        move: 0,
        frozen: false,
        /** @type {keyof typeof Views} */
        view: "split",
        /** @type {{ x: number, then?: () => void } | undefined} */
        goal: undefined,
        get close() {
            return close;
        },
        paint,
        goTo,
        jump: (/** @type {number} */ x) => {
            street.x = x;
            catX = x - 95;
            camera = -1;
        },
        /** Static, then `during` while nothing can be seen, then the picture again. @param {() => void} during */
        async change(during) {
            for (flash = 0; flash < 1; flash += 0.17) await nap(0.04);
            during();
            paint();
            for (flash = 1; flash > 0; flash -= 0.17) await nap(0.04);
            flash = 0;
        },
        stop: () => {
            running = false;
        },
    };

    const nap = (/** @type {number} */ seconds) => new Promise(resolve => setTimeout(resolve, seconds * 1000));

    function paint() {
        const layers = draw(on.scene());
        const { palette } = layers;
        stage.style.setProperty("--light", palette.light);
        stage.style.setProperty("--text", palette.text);
        sky.style.background = `linear-gradient(${palette.sky[0]}, ${palette.sky[1]} 38%, ${palette.sky[2]} 78%)`;
        sky.innerHTML = layers.sky;
        far.innerHTML = layers.far;
        near.innerHTML = layers.near;
        ground.innerHTML = layers.town;
        rain.hidden = !layers.rain;
        stage.classList.toggle("dark", on.dark());

        here = on.spots().map(spot => {
            const element = make("button", "spot");
            element.type = "button";
            element.tabIndex = -1; // The keyboard walks there instead.
            element.append(make("span", "", spot.name));
            element.style.left = `${spot.x}px`;
            element.style.top = `${spot.y - 62}px`;
            element.addEventListener("click", () => goTo(spot));
            return { spot, element };
        });
        marks.replaceChildren(...here.map(({ element }) => element));
        close = undefined;
    }

    /** Walks up to something and looks at it. @param {Spot} spot */
    function goTo(spot) {
        if (street.frozen) return;
        const side = street.x < spot.x ? -1 : 1;
        street.goal = {
            x: Math.abs(spot.x - street.x) <= Reach ? street.x : spot.x + side * 75,
            then: () => {
                facing = spot.x >= street.x ? 1 : -1;
                on.meet(spot);
            },
        };
    }

    stage.addEventListener("click", (ev) => {
        if (street.frozen || !(ev.target instanceof Element) || ev.target.closest("button")) return;
        street.goal = { x: Math.max(60, Math.min(Width - 60, camera + (ev.clientX - stage.getBoundingClientRect().left) / scale())) };
    });

    const scale = () => stage.clientHeight / (view[1] - view[0]);

    let last = performance.now();
    /** @param {number} now */
    function frame(now) {
        if (!running) return;
        const passed = Math.min(0.05, (now - last) / 1000);
        const step = passed * street.speed;
        last = now;

        let move = 0;
        if (!street.frozen && street.move) {
            move = street.move;
            street.goal = undefined;
        } else if (street.goal) {
            const away = street.goal.x - street.x;
            if (Math.abs(away) <= step) {
                street.x = street.goal.x;
                const { then } = street.goal;
                street.goal = undefined;
                then?.();
            } else move = Math.sign(away);
        }
        if (move) {
            facing = move;
            street.x = Math.max(60, Math.min(Width - 60, street.x + move * step));
        }
        walker.classList.toggle("walking", move != 0);

        const behind = street.x - catX;
        const catMoves = Math.abs(behind) > 105;
        if (catMoves) catX += Math.sign(behind) * Math.min(step * 1.05, Math.abs(behind) - 105);
        pet.classList.toggle("walking", catMoves);
        if (catMoves || !calmSince) calmSince = now;
        pet.classList.toggle("sitting", now - calmSince > 1400);

        const nearest = here.filter(({ spot }) => Math.abs(spot.x - street.x) <= Reach)
            .sort((a, b) => Math.abs(a.spot.x - street.x) - Math.abs(b.spot.x - street.x))[0]?.spot;
        if (nearest != close) {
            close = nearest;
            on.near(close);
        }
        for (const { spot, element } of here) element.classList.toggle("near", spot == close && !street.frozen);

        // Easing between the two views is what pulls the town up to fill the screen.
        view = view.map((edge, i) => edge + (Views[street.view][i] - edge) * Math.min(1, passed * 1.6));
        const size = scale();
        if (size > 0) {
            stage.style.setProperty("--label", String(labelSize(size)));
            const wide = stage.clientWidth / size;
            const target = Math.max(0, Math.min(Width - wide, street.x - wide / 2));
            camera = camera < 0 ? target : camera + (target - camera) * 0.12;
            for (const [layer, depth] of /** @type {[HTMLElement, number][]} */ ([[far, 0.3], [near, 0.55], [world, 1]])) {
                layer.style.transform = `translate(${-camera * depth * size}px, ${-view[0] * size}px) scale(${size})`;
            }
            const light = /** @type {SVGElement | null} */ (sky.firstElementChild);
            if (light) light.style.transform = `translate(0, ${-view[0] * size}px) scale(${size})`, light.style.transformOrigin = "0 0";
        }
        walker.style.transform = `translate(${street.x - 60 * facing}px, ${Ground - 130}px) scaleX(${facing})`;
        pet.style.transform = `translate(${catX - (street.x >= catX ? 34 : -34)}px, ${Ground - 32}px) scaleX(${street.x >= catX ? 1 : -1})`;

        // A year that has gone dark never quite stops hissing.
        const hiss = Math.max(flash, stage.classList.contains("dark") ? 0.11 : 0);
        if (hiss > 0 && !calm() && tick++ % 4 == 0) fuzz(noise);
        noise.style.opacity = String(calm() ? (flash > 0 ? 1 : 0) : hiss);
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return street;
}
