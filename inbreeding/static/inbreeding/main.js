// @ts-check

/** 
 * @typedef {Object} Pedigree 
 * @property {string} name
 * @property {string} qid
 * @property {number} inbreeding
 * @property {Pedigree | null} [mother]
 * @property {Pedigree | null} [father]
 **/

/** @type {Pedigree} */
let data;

/** @type {string} */
var pedigreeUrl;

var wikiCache = {
    /** @type {Object<string, string>} */
    images: {},
    /** @type {Object<string, string>} */
    years: {}
};

async function loadData() {
    try {
        const response = await fetch(pedigreeUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        data = await response.json();
    } catch (error) {
        console.error("Unable to load JSON:", error);
    }
}


function constructLineSVG() {
    let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("id", "auto-connector-svg");
    svg.style.position = "absolute";
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.width = "100%";
    svg.style.height = "100%";
    svg.style.pointerEvents = "none";
    svg.style.zIndex = "-1";
    document.body.appendChild(svg);

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("stroke", "gray");
    line.setAttribute("stroke-width", "3");
    svg.appendChild(line);

    return [svg, line];
}


/**
 * @param {HTMLElement} root
 * @param {HTMLElement} an1
 * @param {HTMLElement} an2
 */
function constructLines(root, an1, an2) {
    let svg1 = constructLineSVG();
    let svg2 = constructLineSVG();

    function update() {
        if (an1.style.display == "none") svg1[0].style.display = "none";
        else svg1[0].style.removeProperty("display");

        if (an2.style.display == "none") svg2[0].style.display = "none";
        else svg2[0].style.removeProperty("display");

        const p1 = root.querySelectorAll("img")[0].getBoundingClientRect();
        let p2 = an1.querySelectorAll("img")[0].getBoundingClientRect();
        let s = svg1[0].getBoundingClientRect();

        const x1 = p1.left + p1.width / 2 - s.left;
        const y1 = p1.top + p1.height / 2 - s.top;
        let x2 = p2.left + p2.width / 2 - s.left;
        let y2 = p2.top + p2.height / 2 - s.top;

        svg1[1].setAttribute("x1", x1 + "px");
        svg1[1].setAttribute("y1", y1 + "px");
        svg1[1].setAttribute("x2", x2 + "px");
        svg1[1].setAttribute("y2", y2 + "px");

        p2 = an2.querySelectorAll("img")[0].getBoundingClientRect();
        s = svg2[0].getBoundingClientRect();

        x2 = p2.left + p2.width / 2 - s.left;
        y2 = p2.top + p2.height / 2 - s.top;

        svg2[1].setAttribute("x1", x1 + "px");
        svg2[1].setAttribute("y1", y1 + "px");
        svg2[1].setAttribute("x2", x2 + "px");
        svg2[1].setAttribute("y2", y2 + "px");
    }

    update();

    setInterval(() => {
        root.style.transform = `translateY(${Math.sin(Date.now() * 0.0005) * 25}px`;
        an1.style.transform = `translateY(${Math.cos(Date.now() * 0.0005) * 25}px`;
        an2.style.transform = `translateY(${Math.sin(-Date.now() * 0.0005) * 25}px`;
        update();
    }, 10);

    window.addEventListener("resize", update);
    window.addEventListener("scroll", update);
}

/**
 * @param {string} qid
 */
async function fetchWikidataImage(qid) {
    if (wikiCache.images[qid])
        return wikiCache.images[qid];

    const url = `https://www.wikidata.org/w/api.php?action=wbgetclaims&property=P18&entity=${qid}&format=json&origin=*`;
    const res = await fetch(url);
    const data = await res.json();

    const claims = data.claims?.P18;
    if (!claims || !claims.length) return null;

    const filename = claims[0].mainsnak.datavalue.value.replace(/ /g, "_");

    const file = `https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/${filename}`;

    wikiCache.images[qid] = file;
    return file;
}

/**
 * @param {string} qid
 */
async function fetchWikidataYears(qid) {
    if (wikiCache.years[qid])
        return wikiCache.years[qid];

    const url = `https://www.wikidata.org/w/api.php?action=wbgetclaims&props=claims&entity=${qid}&format=json&origin=*`;
    const res = await fetch(url);
    const data = await res.json();

    const claims = data.claims || {};

    /**
     * @param {string} prop
     */
    function extractYear(prop) {
        const time = claims[prop]?.[0]?.mainsnak?.datavalue?.value?.time;
        if (!time) return null;

        // Extract full year (handles BCE and long years)
        const match = time.match(/^([+-]?\d+)/);
        if (!match) return null;

        const year = match[1].replace(/^\+/, "");
        if (year === "0000") return null;

        return year;
    }

    const birth = extractYear("P569");
    const death = extractYear("P570");

    let time;
    if (!birth && !death) time = "Unknown";
    if (birth && death) time = `${birth}-${death}`;
    time = birth || death || "Unknown";

    wikiCache.years[qid] = time;
    return time;
}





function resetImages() {
    let s = /** @type {HTMLImageElement} */ (document.querySelector(".subject img"));
    let f = /** @type {HTMLImageElement} */ (document.querySelector(".father img"));
    let m = /** @type {HTMLImageElement} */ (document.querySelector(".mother img"));

    [s, f, m].forEach(e => e.src = "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png");
}

/**
 * @param {string[]} path
 */
function setSubject(path) {
    resetImages();
    let pedigree = data;

    path.forEach(key => {
        pedigree = pedigree[key];
    });

    let s = /** @type {HTMLElement} */ (document.querySelector(".subject"));
    let lis = s.querySelectorAll("li");
    lis[0].textContent = pedigree["name"];
    lis[1].textContent = "(Unknown)";
    lis[2].textContent = Math.round(pedigree["inbreeding"] * 10000) / 100 + "% Inbred";

    s.onclick = () => {
        path.pop();
        setSubject(path);
    };

    fetchWikidataImage(pedigree["qid"]).then(url => {
        let img = s.querySelector("img");
        if (img && url) img.src = url;
    });

    let y1 = lis[1];
    fetchWikidataYears(pedigree["qid"]).then(y => { y1.textContent = "(" + y + ")"; });

    let m = /** @type {HTMLElement} */ (document.querySelector(".mother"));
    let mPed = pedigree["mother"];

    let downArrow = /** @type {HTMLElement} */ (s.querySelector(".down-arrow"));
    if (path.length) {
        downArrow.style.removeProperty("display");
    } else {
        downArrow.style.display = "none";
    }

    if (mPed) {
        lis = m.querySelectorAll("li");
        lis[0].textContent = mPed["name"];
        lis[1].textContent = "(Unknown)";
        lis[2].textContent = Math.round(mPed["inbreeding"] * 10000) / 100 + "% Inbred";
        m.onclick = () => {
            setSubject([...path, "mother"]);
        };

        fetchWikidataImage(mPed["qid"]).then(url => {
            let img = m.querySelector("img");
            if (img && url) img.src = url;
        });

        let y1 = lis[1];
        fetchWikidataYears(mPed["qid"]).then(y => { y1.textContent = "(" + y + ")"; });

        m.style.removeProperty("display");
    } else {
        m.style.display = "none";
    }

    let f = /** @type {HTMLElement} */ (document.querySelector(".father"));
    let fPed = pedigree["father"];

    if (fPed) {
        lis = f.querySelectorAll("li");
        lis[0].textContent = fPed["name"];
        lis[1].textContent = "(Unknown)";
        lis[2].textContent = Math.round(fPed["inbreeding"] * 10000) / 100 + "% Inbred";
        f.onclick = () => {
            setSubject([...path, "father"]);
        };

        fetchWikidataImage(fPed["qid"]).then(url => {
            let img = f.querySelector("img");
            if (img && url) img.src = url;
        });

        let y1 = lis[1];
        fetchWikidataYears(fPed["qid"]).then(y => { y1.textContent = "(" + y + ")"; });

        f.style.removeProperty("display");
    } else {
        f.style.display = "none";
    }
}


document.addEventListener("DOMContentLoaded", async () => {
    await loadData();

    let s = /** @type {HTMLElement} */ (document.querySelector(".subject"));
    let m = /** @type {HTMLElement} */ (document.querySelector(".mother"));
    let f = /** @type {HTMLElement} */ (document.querySelector(".father"));

    constructLines(s, m, f);
    setSubject([]);
})
