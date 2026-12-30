/* Education timeline (about.html)
   The .edu-stage is pinned while you scroll through the section.
   Scroll progress picks the active step, moves the slider and swaps the details.
   - Desktop: slider travels down the vertical line, years are stacked on the left.
   - Tablet/phone (max-width 900px): slider travels left to right along the bottom,
     years sit on the background lines. */
(function () {
  var section = document.querySelector('.edu-timeline');
  if (!section) return;

  var stage = section.querySelector('.edu-stage');
  var items = section.querySelectorAll('.edu-item');
  var yearBtns = section.querySelectorAll('.edu-years button');
  var yearLis = section.querySelectorAll('.edu-years li');
  var dots = section.querySelectorAll('.edu-dots button');
  var slider = section.querySelector('.edu-slider');
  var header = document.querySelector('header');
  var N = items.length;
  if (N < 2) return;

  // the background lines as a fraction of the page width
  var LINES = [0.0375, 0.2775, 0.5025, 0.72225, 0.96225];
  var xs = [];
  for (var i = 0; i < N; i++) {
    xs.push(N === LINES.length
      ? LINES[i]
      : LINES[0] + (LINES[LINES.length - 1] - LINES[0]) * (i / (N - 1)));   // evenly spaced if N is not 5
  }

  var headerH = 0;
  var current = -1;
  var ticking = false;

  function measure() {
    headerH = header ? header.offsetHeight : 0;
    document.documentElement.style.setProperty('--header-h', headerH + 'px');
    for (var i = 0; i < yearLis.length; i++) {
      yearLis[i].style.setProperty('--x', (xs[i] * 100) + '%');
      yearLis[i].style.setProperty('--tx', i === 0 ? '0' : (i === N - 1 ? '-100%' : '-50%'));
    }
  }

  function setActive(index) {
    if (index === current) return;
    current = index;
    for (var i = 0; i < N; i++) {
      var on = i === index;
      items[i].classList.toggle('is-active', on);
      items[i].setAttribute('aria-hidden', on ? 'false' : 'true');
      if (yearBtns[i]) yearBtns[i].classList.toggle('is-active', on);
      if (dots[i]) {
        dots[i].classList.toggle('is-active', on);
        if (on) dots[i].setAttribute('aria-current', 'true'); else dots[i].removeAttribute('aria-current');
      }
    }
  }

  function update() {
    ticking = false;
    var top = section.getBoundingClientRect().top;
    var total = section.offsetHeight - stage.offsetHeight;          // how far the stage stays pinned
    var p = total > 0 ? Math.min(Math.max((headerH - top) / total, 0), 1) : 0;
    var pos = p * (N - 1);                                           // 0 .. N-1, fractional while scrolling

    // vertical layout: slider position as a fraction of the year track
    slider.style.setProperty('--y', (pos + 0.5) / N);

    // phone layout: slider position as a fraction of the page width, following the lines
    var lo = Math.floor(pos);
    var hi = Math.min(lo + 1, N - 1);
    slider.style.setProperty('--x', xs[lo] + (xs[hi] - xs[lo]) * (pos - lo));

    setActive(Math.round(pos));
  }

  function requestUpdate() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }

  // clicking a year or a dot scrolls to that step
  function goTo(step) {
    var total = section.offsetHeight - stage.offsetHeight;
    var y = window.scrollY + section.getBoundingClientRect().top - headerH + (step / (N - 1)) * total + 1;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  for (var b = 0; b < yearBtns.length; b++) {
    yearBtns[b].addEventListener('click', (function (s) { return function () { goTo(s); }; })(b));
  }
  for (var d = 0; d < dots.length; d++) {
    dots[d].addEventListener('click', (function (s) { return function () { goTo(s); }; })(d));
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', function () { measure(); requestUpdate(); });
  window.addEventListener('load', function () { measure(); update(); });

  measure();
  update();
})();
