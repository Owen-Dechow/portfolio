// @ts-check

/** @type {AudioContext | undefined} */
let audio;
/**
 * Everything plays through this, so it can all be turned down at once.
 * @type {GainNode | undefined}
 */
let master;
/** @type {GainNode | undefined} */
let hum;
/** @type {GainNode | undefined} */
let beeps;
/** What the player wants to hear: "both", "hum", "beeps" or "none". */
let mode = localStorage.getItem("sound") ?? "both";

function applyMode() {
    if (hum) hum.gain.value = mode == "both" || mode == "hum" ? 1 : 0;
    if (beeps) beeps.gain.value = mode == "both" || mode == "beeps" ? 1 : 0;
}

/**
 * @param {number} pitch
 * @param {number} [length] Seconds.
 * @param {number} [volume]
 * @param {number} [delay] Seconds from now.
 */
function beep(pitch, length = 0.05, volume = 0.03, delay = 0) {
    if (!audio || !beeps) return;

    const start = audio.currentTime + delay;
    const wave = audio.createOscillator();
    const gain = audio.createGain();
    wave.frequency.value = pitch;
    gain.gain.setValueAtTime(volume, start);
    // Fading out stops the beep from ending in a click.
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    wave.connect(gain).connect(beeps);
    wave.start(start);
    wave.stop(start + length);
}

/** Away from the machine, it doesn't beep. */
let outdoors = false;

/** One long note for each year that has been lit. Together they make a chord. */
const Notes = [110, 164.81, 220, 277.18, 329.63, 440];
/** @type {GainNode[]} */
let voices = [];
let singing = 0;
/** @type {BiquadFilterNode | undefined} */
let choirOut;

/** Every so often the machine beeps on its own. */
function wander() {
    setTimeout(() => {
        if (outdoors) return;
        const pitch = [660, 880, 990][Math.floor(Math.random() * 3)];
        beep(pitch, 0.08, 0.012);
        beep(pitch, 0.08, 0.012, 0.16);
        wander();
    }, 20000 + Math.random() * 40000);
}

export const sound = {
    /** Starts the hum. Browsers only allow sound after the player presses a key. */
    start() {
        if (audio) return;

        try {
            audio = new AudioContext();
        } catch {
            return; // The game works without sound.
        }

        master = audio.createGain();
        master.connect(audio.destination);
        hum = audio.createGain();
        hum.connect(master);
        beeps = audio.createGain();
        beeps.connect(master);
        applyMode();

        // Two pitches this close together make the hum slowly swell and fade.
        for (const [pitch, volume] of [[55, 0.052], [110, 0.045], [110.4, 0.045], [165, 0.022], [220, 0.018]]) {
            const wave = audio.createOscillator();
            const gain = audio.createGain();
            wave.frequency.value = pitch;
            gain.gain.value = volume;
            wave.connect(gain).connect(hum);
            wave.start();
        }

        wander();
        if (outdoors) this.outside();
        this.choir(singing);
    },

    /** Swaps the machine's hum for wind, for scenes that happen outdoors. */
    outside() {
        outdoors = true;
        if (!audio || !hum || !master) return;

        hum.disconnect();
        hum = audio.createGain();
        hum.connect(master);
        applyMode();

        const seconds = 6;
        const noise = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const wind = audio.createBufferSource();
        wind.buffer = noise;
        wind.loop = true;
        const soft = audio.createBiquadFilter();
        soft.type = "lowpass";
        soft.frequency.value = 320;
        const level = audio.createGain();
        level.gain.value = 0.05;
        // The wind rises and falls slowly.
        const gust = audio.createOscillator();
        const depth = audio.createGain();
        gust.frequency.value = 0.09;
        depth.gain.value = 0.025;
        gust.connect(depth).connect(level.gain);
        wind.connect(soft).connect(level).connect(hum);
        wind.start();
        gust.start();
        this.choir(singing);
    },

    /** Brings in the first few notes of the chord, and lets the rest fade. @param {number} count */
    choir(count) {
        singing = count;
        if (!audio || !hum) return;
        if (voices.length == 0 && count == 0) return;

        const { currentTime } = audio;
        if (voices.length == 0) {
            const soft = audio.createBiquadFilter();
            soft.type = "lowpass";
            soft.frequency.value = 900;
            soft.connect(hum);
            choirOut = soft;
            voices = Notes.map(pitch => {
                const gain = /** @type {AudioContext} */ (audio).createGain();
                gain.gain.value = 0;
                // Two waves, very slightly apart, so that each note moves a little.
                for (const drift of [-3, 3]) {
                    const wave = /** @type {AudioContext} */ (audio).createOscillator();
                    wave.type = "triangle";
                    wave.frequency.value = pitch;
                    wave.detune.value = drift;
                    wave.connect(gain);
                    wave.start();
                }
                gain.connect(soft);
                return gain;
            });
        }
        // Going outside replaces what this is connected to.
        choirOut?.disconnect();
        choirOut?.connect(hum);
        voices.forEach((voice, i) => voice.gain.setTargetAtTime(i < count ? 0.016 : 0, currentTime, i < count ? 1.6 : 2.5));
    },

    /** A letter leaving. @param {number} high From 0 to 1. */
    pluck: (high) => beep(Notes[Math.floor(Math.random() * Notes.length)] * (high > 0.5 ? 4 : 2), 0.7, 0.014),

    /** A burst of static, for turning the radio. */
    static() {
        if (!audio || !beeps) return;
        const noise = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.05 * (1 - i / data.length);
        const burst = audio.createBufferSource();
        burst.buffer = noise;
        burst.connect(beeps);
        burst.start();
    },

    /** Whether anything can be heard at the moment. */
    get on() {
        return mode != "none";
    },

    /** Fades everything out for good. */
    stop() {
        if (audio && master) master.gain.setTargetAtTime(0, audio.currentTime, 0.4);
    },

    /** @param {string} newMode "both", "hum", "beeps" or "none" */
    setMode(newMode) {
        mode = newMode;
        localStorage.setItem("sound", mode);
        applyMode();
    },

    enter: () => beep(520, 0.07),
    move: () => beep(380, 0.03, 0.015),
    wait: () => beep(240, 0.05, 0.012),
    wrong: () => beep(130, 0.25, 0.05),
    tooLow: () => beep(260, 0.18),
    tooHigh: () => beep(780, 0.18),

    letter() {
        beep(523, 0.18);
        beep(659, 0.18, 0.03, 0.14);
        beep(988, 0.5, 0.03, 0.28);
    },

    ring() {
        for (let i = 0; i < 16; i++) beep(i % 2 ? 480 : 440, 0.07, 0.04, i * 0.05);
    },
};
