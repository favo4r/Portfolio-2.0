/* Home page hero: scroll effect (tablet and desktop; phones show the plain image).

   - The photo window is pinned to the bottom of the screen. As you scroll down from the
     top, the window grows UPWARD over the FAVOUR heading, and the image fades from the
     dark version (.dark) to the bright version (.bright).
   - Once the window is fully open the photo scrolls away with the page like normal.
   - The page layout never changes while this runs: the window is absolutely positioned
     inside .hero-imgs-track, which keeps a fixed height.

   Tweak the feel with these two numbers:
     GROW_SPEED  how much faster the top edge rises than the page scrolls (1 = same speed).
     HERO_FADE   set to false to turn the dark -> bright fade off. */
const HERO_FADE = true;
const GROW_SPEED = 1.6;

(function () {
    var track = document.querySelector(".hero-imgs-track");
    var win = document.querySelector(".hero-imgs");
    var probe = document.querySelector(".hero-imgs-probe");
    var bright = document.querySelector(".bright");
    var texts = document.querySelector(".hero-texts");
    if (!track || !win || !probe || !texts) return;

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var phone = window.matchMedia("(max-width: 640px)");   // no scroll effect on phones
    var header = document.querySelector("header");
    var brightReady = false;
    var ticking = false;
    var m = null;   // measurements

    function setHeaderVar() {
        // phones size the hero to "the screen minus the header", so CSS needs the header height
        if (header) document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
    }

    function teardown() {
        // remove everything the effect set, so the CSS layout takes over
        m = null;
        track.style.height = "";
        track.style.removeProperty("--hero-full");
        win.style.height = "";
        win.style.transform = "";
        if (bright) bright.style.opacity = "";
        document.querySelector(".hero").classList.remove("hero-fx");
    }

    function measure() {
        setHeaderVar();
        if (phone.matches) { teardown(); return; }
        var vh = window.innerHeight;
        var trackTop = track.getBoundingClientRect().top + window.scrollY;   // page position of the image's top edge at scroll 0
        var full = probe.offsetHeight;                                        // final height (set in CSS as --hero-h)
        var start = Math.min(Math.max(vh - trackTop, vh * 0.3), full);        // visible window at the top of the page
        var distance = (full - start) / GROW_SPEED;                           // scroll distance the effect lasts

        m = { full: full, start: start, distance: Math.max(distance, 1) };

        // the track keeps the room the effect needs, so nothing below it jumps
        track.style.height = Math.round(start + m.distance) + "px";
        track.style.setProperty("--hero-full", Math.round(full) + "px");
        document.querySelector(".hero").classList.add("hero-fx");
    }

    function update() {
        ticking = false;
        if (!m) return;

        var s = Math.min(Math.max(window.scrollY, 0), m.distance);   // scroll progress inside the effect
        var p = s / m.distance;                                       // 0 .. 1

        win.style.height = Math.round(m.start + GROW_SPEED * s) + "px";
        win.style.transform = "translate3d(0," + (-(GROW_SPEED - 1) * s).toFixed(1) + "px,0)";

        if (HERO_FADE && brightReady && bright) bright.style.opacity = p;
    }

    function requestUpdate() {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }

    function remeasure() { measure(); update(); }

    // only fade to the bright image if it really loads, so a missing file can never blank the hero
    if (bright) {
        var match = /url\(["']?(.*?)["']?\)/.exec(getComputedStyle(bright).backgroundImage);
        if (match) {
            var img = new Image();
            img.onload = function () { brightReady = true; update(); };
            img.onerror = function () { console.warn("Hero fade skipped: bright image not found:", match[1]); };
            img.src = match[1];
        }
    }

    setHeaderVar();
    window.addEventListener("resize", setHeaderVar);
    if (reduceMotion) return;     // visitors who asked for less motion keep the plain hero
    phone.addEventListener("change", remeasure);

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);   // heading height changes when the font loads

    remeasure();
})();
