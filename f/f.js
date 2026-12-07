/* Direction F: the room's grid, the work bands, the about, scrolling, sound and soap bubbles. */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const D = window.EMAN || { projects: [], experience: [] };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- the grid: equal squares, always a whole number across ---------- */
  /* the board is 22 squares by 13 (8 by 15 on a phone); the squares grow to fill the space above the links */
  const room = $("#room"), bd = $("#bd");
  const fitGrid = () => {
    const phone = innerWidth < 640, cols = phone ? 8 : 22, rows = phone ? 15 : 13;
    const w = room.clientWidth, h = room.clientHeight;
    const cell = Math.floor(Math.min((w * (phone ? .92 : .82)) / cols, (h - (phone ? 100 : 150)) / rows, 43));
    bd.style.setProperty("--cell", cell + "px");
  };
  new ResizeObserver(fitGrid).observe(room); fitGrid();

  /* ---------- selected work: the same section as the Framer site (two columns of video cards) ----------
     the old folder-tab bands are in _f.js.folder-bands.bak */
  const FU = "https://framerusercontent.com/assets/";
  const WORK = [
    { id: "mal", name: "Mal Islamic Banking", status: ["Design challenge", "idea"], solved: "Showed users what changed in their spending", desc: "An AI assistant for a digital bank in the UAE that answers “How is my spending this month?”", problem: "Monthly totals didn't say if it was a good month", meta: "iOS · chat assistant", video: FU + "DseFFjj2aOw4T2TTvF2vxCZhaA.mp4", link: "https://www.figma.com/make/NBU2WDhc4FKAUPhzw1faJY/Animated-Search-Bar-Prototype?t=IzOxJSL4trxORaGS-1" },
    { id: "agriuber", name: "Agriuber", status: ["Live", "live"], solved: "Made buying fresh food online feel reliable", desc: "A customer website and four dashboards that get fresh produce from local vendors to the door.", problem: "Buying fresh food online felt like a gamble", meta: "B2B. B2C. Marketplace", video: FU + "JkgkVLuVuNn8JGpw7GIynv6y0.mp4", link: "https://via-basket.com/en" },
    { id: "foot-champz", name: "Foot Champz", status: ["Live on the App Store", "live"], solved: "Made the app's purpose clear to new players", desc: "The first minutes of a football community app in Qatar: splash, onboarding and sign-up.", problem: "New players couldn't tell what the app was for", meta: "iOS · Football community app", video: FU + "BoJjatfbjQp8mLYk6XO4DA3DSF8.mp4", link: "https://apps.apple.com/eg/app/champz-play-football/id6738053223" },
    { id: "webops", name: "WebOps", status: ["Live", "live"], solved: "Let users see where their request stands", desc: "A support-ticket flow inside a platform for building and hosting web apps.", problem: "Users couldn't tell if anyone saw their request", meta: "Web app · Support tickets", video: FU + "ReC0OHPVvjXqTGkVACawi4cc3o.mp4", link: "https://app.thewebops.com/confirmation" },
  ];
  /* the work as a sideways scroll: on a wide screen the section holds still and the projects slide past, one big card at a time.
     (The stacked folders are in _f.js.folders.bak, the big rows in _f.js.big-rows.bak, the two-column cards in _f.js.grid-cards.bak.)
     The words come from the case studies (projects/case-data.js) */
  const CS = window.CASES || {};
  const FOLDER = [["#E3EEF5", "#1E4A66"], ["#E2F1EE", "#1F5A50"], ["#EAEAF6", "#3B3D7A"], ["#F2EEE4", "#5E4A2A"]]; // sky and sea, like the hero
  const arrowSvg = '<svg viewBox="0 0 40 16" aria-hidden="true"><path d="M2 9c8-3 20-4 33-1M29 3l7 5-7 5"/></svg>';
  $("#fws").innerHTML = `<header class="sw-head"><div><p class="sw-kick">Some of my work</p><h2 class="sw-title">Messy problems.<br>Simple products.<br><span>Results you can measure.</span></h2></div><p class="hs-all"><a href="projects/index.html">See all projects ${arrowSvg}</a></p></header>
    <div class="hs" id="hs"><div class="hs-track" id="hsTrack">` + WORK.map((p, i) => {
    const c = CS[p.id] || {}, href = `projects/${p.id}.html`, [bg, ink] = FOLDER[i % FOLDER.length];
    const facts = (c.facts || []).filter(([k]) => k !== "Client").slice(0, 3);
    return `<article class="hs-card" id="work-${p.id}" style="--bg:${bg};--ink:${ink}" aria-labelledby="hs-${p.id}">
      <div class="hs-text">
        <p class="hs-num"><span>${esc(p.name)}</span>${p.status ? `<span class="hs-status is-${p.status[1]}">${esc(p.status[0])}</span>` : ""}</p>
        <h3 id="hs-${p.id}"><a href="${href}">${esc(p.solved || p.name)}</a></h3>${p.desc ? `<p class="hs-desc">${esc(p.desc)}</p>` : ""}
      </div>
      <a class="hs-media" href="${href}" tabindex="-1" aria-hidden="true"><video muted loop playsinline preload="metadata" src="${p.video}"></video></a>
    </article>`;
  }).join("") + '</div><div class="hs-bar" aria-hidden="true"><span id="hsFill"></span></div></div>';
  const vids = [...document.querySelectorAll(".hs-media video")];
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause(); }), { threshold: .35 });
  vids.forEach(v => io.observe(v));
  if (reduce) vids.forEach(v => v.controls = true);
  /* pointing at a project: a round "View" follows the pointer (mouse only); the whole card opens the case study */
  if (matchMedia("(pointer: fine)").matches) {
    const view = document.createElement("div"); view.className = "hs-view"; view.setAttribute("aria-hidden", "true"); view.textContent = "View";
    document.body.appendChild(view);
    const at = e => { view.style.left = e.clientX + "px"; view.style.top = e.clientY + "px"; };
    document.querySelectorAll(".hs-card").forEach(card => {
      card.addEventListener("pointerenter", e => { at(e); view.classList.add("on"); });
      card.addEventListener("pointermove", at);
      card.addEventListener("pointerleave", () => view.classList.remove("on"));
    });
  }

  /* ---------- scrolling, with GSAP ----------
     the room folds into a rounded card as you leave it, the hello drifts up, the lily grows;
     the work bands then stack like folder dividers, each tab staying visible along the top */
  let smoother = null;
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger, ...(window.ScrollSmoother ? [ScrollSmoother] : []));
    if (window.ScrollSmoother) smoother = ScrollSmoother.create({ wrapper: "#smooth-wrapper", content: "#smooth-content", smooth: 1.1, effects: false, smoothTouch: .1 });
    window.__smoother = smoother; // the notebook pauses scrolling while it is open
    /* arriving with #work (from a case study page): jump there once the page has measured itself */
    const landing = location.hash && document.querySelector(location.hash);
    if (landing && smoother) addEventListener("load", () => setTimeout(() => { ScrollTrigger.refresh(); smoother.scrollTo(landing, false, "top top"); }, 120));
    const side = () => Math.max(12, innerWidth * .035);

    /* tidy up: on a wide screen the hero holds still while you scroll, and the messy board gets tidied.
       The grid fades, the loose notes and dots go, my things glide into two neat groups on the left and right,
       and my words line up into one sentence in the middle. Then the board folds away as before.
       (Delete this block to go back to the plain fold.) */
    let tidyST = null;
    if (innerWidth >= 900) {
      const LEFT = ["#lamp", ".o-cup", ".o-croissant", ".o-player", ".o-books", ".o-plant"];
      const RIGHT = ["#meCard", ".o-folder", ".o-clock", ".o-candle", ".o-chair"];
      const WORDS = [".w1", ".w2", ".w3", ".w4"];
      const cellPx = () => parseFloat(bd.style.getPropertyValue("--cell")) || 43;
      const tilt = el => parseFloat(getComputedStyle(el).getPropertyValue("--rt")) || 0;
      // where an item should go, in the board's own coordinates (offsets ignore transforms, so this is safe to recompute)
      const slot = (el, side, i) => {
        const W = room.clientWidth, H = room.clientHeight, bx = bd.offsetLeft, by = bd.offsetTop;
        const half = Math.min(230, W * .19), zone = Math.min(330, W / 2 - half - 30), x0 = side ? W / 2 + half : W / 2 - half - zone; // each group sits close beside the text
        const col = i % 2, row = Math.floor(i / 2), rows = 3;
        const cx = x0 + zone * (col ? .74 : .3) + (row % 2 ? 10 : -10) * (side ? -1 : 1);
        const cy = H * (.27 + row * .2) + (col ? 14 : -8);
        const box = Math.min(zone * .4, H * .19);
        const s = Math.min(1.1, box / el.offsetWidth, box / el.offsetHeight);
        return { x: cx - bx - (el.offsetLeft + el.offsetWidth / 2), y: cy - by - (el.offsetTop + el.offsetHeight / 2), s };
      };
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "+=110%", pin: true, scrub: .6, invalidateOnRefresh: true } });
      tidyST = tl.scrollTrigger;
      tl.to(bd, { "--gl": "rgba(110,185,165,0)", ease: "none", duration: .5 }, 0)
        .to(".room-sky, .page-sky", { opacity: 1, ease: "none", duration: .6 }, 0) // the beige wall turns to sky
        .to(WORDS, { backgroundColor: "rgba(251,252,240,0)", ease: "none", duration: .3 }, 0) // the word squares go clear so lines can sit close
        .to([".bd>.dot", ".sticky", ".n-me", ".pen-arrow"], { autoAlpha: 0, scale: .85, ease: "power1.in", duration: .35, stagger: .03 }, 0);
      [[LEFT, 0], [RIGHT, 1]].forEach(([list, sd]) => list.map(s => $(s)).filter(Boolean).forEach((el, i) => {
        tl.to(el, { x: () => slot(el, sd, i).x, y: () => slot(el, sd, i).y, scale: () => slot(el, sd, i).s, rotation: () => -tilt(el) + (i % 2 ? 3 : -3),
          ease: "power2.inOut", duration: .8 }, .05 + i * .04);
      }));
      // the board's words drift to the middle and fade, and a short, centred intro takes their place
      WORDS.forEach((s, i) => { const w = $(s);
        tl.to(w, { x: () => room.clientWidth / 2 - bd.offsetLeft - (w.offsetLeft + w.offsetWidth / 2), y: () => room.clientHeight * .47 - bd.offsetTop - (w.offsetTop + w.offsetHeight / 2),
          scale: .8, autoAlpha: 0, ease: "power2.in", duration: .55 }, .05 + i * .04); });
      tl.fromTo("#tidyIntro", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, ease: "power2.out", duration: .45 }, .5);
      // my links: the board's row fades out, and a copy that sits inside the intro (so it is always just under the text,
      // whatever the window size) fades in with it. The old version moved the board's row and could land on the text.
      const links = $("#intro > .links"), ti = $("#tidyIntro");
      if (links) {
        const twin = links.cloneNode(true);
        twin.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
        twin.classList.add("ti-links"); ti.appendChild(twin);
        tl.to(links, { autoAlpha: 0, ease: "none", duration: .15 }, .2);
      }
      tl.to({}, { duration: .25 }); // hold the tidy board a moment before it folds away
    }

    gsap.timeline({ scrollTrigger: { trigger: ".hero", start: () => tidyST ? tidyST.end : "top top", end: () => (tidyST ? tidyST.end : 0) + innerHeight, scrub: true, invalidateOnRefresh: true } })
      .fromTo("#room", { clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: () => `inset(0px ${side()}px 6% ${side()}px round 0px 0px 36px 36px)`, ease: "none" }, 0)
      .to("#intro", { yPercent: -18, autoAlpha: .25, ease: "none" }, 0);
    /* the sideways scroll: the section pins and scrolling down slides the cards to the left, with a progress line underneath */
    if (false && matchMedia("(min-width: 900px)").matches) { // the sideways scroll is off: the projects now stack one below the other (to bring it back, delete "false &&")
      const track = $("#hsTrack"), dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#hs", start: "top top", end: () => "+=" + dist(), pin: true, scrub: .6, invalidateOnRefresh: true,
        onUpdate: st => gsap.set("#hsFill", { scaleX: st.progress }) } });
    }
    /* stacking cards: on a wide screen each project holds still near the top while the next one slides up over it,
       and the one underneath shrinks and dims a little, like a pile of folders (without it: _f.js.no-stack.bak) */
    /* the projects arrive as a small tilted pile in the middle of the first row, then deal out to their places, once per visit
       (without this block they simply sit in the grid) */
    {
      const cards = gsap.utils.toArray(".hs-card"), track = $("#hsTrack"), tilt = [-7, 5, -3, 8];
      const toPile = card => { // how far a card has to move to sit on the pile
        const t = track.getBoundingClientRect(), r = card.getBoundingClientRect(), first = cards[0].getBoundingClientRect();
        return { x: t.left + t.width / 2 - (r.left + r.width / 2), y: first.top + first.height / 2 - (r.top + r.height / 2) };
      };
      gsap.set(cards, { autoAlpha: 0 });
      ScrollTrigger.create({ trigger: track, start: "top 72%", once: true, onEnter: () => {
        const at = cards.map(toPile);
        cards.forEach((c, i) => gsap.set(c, { x: at[i].x, y: at[i].y - 60, scale: .42, rotation: tilt[i % 4], zIndex: 10 - i, transformOrigin: "50% 50%" }));
        gsap.timeline({ onComplete: () => gsap.set(cards, { clearProps: "transform,zIndex,visibility,opacity" }) })
          .to([...cards].reverse(), { autoAlpha: 1, y: i => at[cards.length - 1 - i].y, duration: .45, ease: "power3.out", stagger: .08 }) // they drop onto the pile
          .to(cards, { x: 0, y: 0, scale: 1, rotation: 0, duration: .9, ease: "back.out(1.15)", stagger: .09 }, "+=.25"); // and deal out
      } });
    }
    if (false && matchMedia("(min-width: 900px)").matches) { // the stacking full-screen cards are off: the projects sit two to a row (back up: _f.js.full-screen-cards.bak)
      const cards = gsap.utils.toArray(".hs-card"), last = cards[cards.length - 1], top = i => 0; // each card fills the whole screen (the smaller pile with peeking edges is in _f.js.stack-cards.bak)
      cards.forEach((card, i) => {
        if (card === last) return;
        ScrollTrigger.create({ trigger: card, start: () => "top " + top(i), endTrigger: last, end: () => "top " + top(cards.length - 1), pin: true, pinSpacing: false, invalidateOnRefresh: true });
        gsap.fromTo(card, { "--s": 1, "--dim": 0 }, { "--s": .93, "--dim": .35, ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: () => "top " + top(i + 1), scrub: true, invalidateOnRefresh: true } });
      });
    }
  } else $(".work").classList.add("static");


  /* ---------- the mood board: drag the pinned things around; a click on a project goes to it ----------
     a drag only starts after the pointer moves a few pixels, so a plain click still works */
  document.querySelectorAll(".drag").forEach(el => {
    let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, id = null;
    const set = (x, y) => { el.style.setProperty("--dx", x + "px"); el.style.setProperty("--dy", y + "px"); };
    el.addEventListener("pointerdown", e => {
      if (e.button) return; id = e.pointerId; moved = false; sx = e.clientX; sy = e.clientY;
      ox = parseFloat(el.style.getPropertyValue("--dx")) || 0; oy = parseFloat(el.style.getPropertyValue("--dy")) || 0;
      el.setPointerCapture(id); e.preventDefault();
    });
    el.addEventListener("pointermove", e => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; el.classList.add("dragging"); }
      set(ox + dx, oy + dy);
    });
    const end = e => { if (e.pointerId !== id) return; id = null; el.classList.remove("dragging"); };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    el.addEventListener("click", e => {
      if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; return; } // a drag is not a click
      const href = el.getAttribute("href"); if (!href) return;
      const t = document.querySelector(href); if (!t) return;
      e.preventDefault();
      const band = t.closest(".fw, .sw-card") || t;
      if (smoother) { const y = smoother.offset(band, "top top"); requestAnimationFrame(() => gsap.to(smoother, { scrollTop: y, duration: reduce ? 0 : 1.1, ease: "power2.inOut", overwrite: true })); } else band.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
    el.addEventListener("dragstart", e => e.preventDefault());
  });
  /* the lamp: hovering turns the light on (with a little tug, as if pulling the chain); leaving turns it off */
  const lamp = $("#lamp");
  const light = on => { // the light comes from the lamp's shade and fills the whole hero
    if (on) { const r = lamp.getBoundingClientRect(), b = room.getBoundingClientRect();
      room.style.setProperty("--lx", (r.left + r.width / 2 - b.left) + "px"); room.style.setProperty("--ly", (r.top + r.height * .25 - b.top) + "px"); }
    lamp.classList.toggle("lit", on); room.classList.toggle("lit", on);
    if (on) { lamp.classList.remove("click"); void lamp.offsetWidth; lamp.classList.add("click"); }
  };
  lamp.addEventListener("pointerenter", () => light(true));
  lamp.addEventListener("pointerleave", () => light(false));
  lamp.addEventListener("animationend", () => lamp.classList.remove("click"));

  /* the CD player: a click plays a calm little piano loop, soft chords rolled slowly (Fmaj7, Em7, Dm7, Cmaj7) with a quiet tune on top
     and a gentle echo, made in the browser; another click stops it */
  const player = $("#player");
  const CHORDS = [[41, [57, 60, 64, 60, 57, 60], [69, 72]], [40, [55, 59, 62, 59, 55, 59], [67, 71]], [38, [53, 57, 60, 57, 53, 57], [65, 69]], [36, [52, 55, 59, 55, 52, 55], [64]]];
  const STEP = .42, BAR = 8; // an eighth note (slow), and eighths in a bar
  let pac = null, bus = null, loopT = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function key(m, t, len, vel) { // one soft note: a round sine with a little body, a gentle attack and a long fade
    [[1, "sine", 1], [2, "triangle", .12]].forEach(([mul, type, g]) => {
      const o = pac.createOscillator(), v = pac.createGain();
      o.type = type; o.frequency.value = hz(m) * mul;
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vel * g, t + .02);
      v.gain.exponentialRampToValueAtTime(.0005, t + len * STEP + 1.2);
      o.connect(v).connect(bus); o.start(t); o.stop(t + len * STEP + 1.3);
    });
  }
  function pass() {
    const t0 = pac.currentTime + .05;
    CHORDS.forEach(([bass, arp, tune], b) => {
      const t = t0 + b * BAR * STEP;
      key(bass, t, BAR, .08);
      arp.forEach((m, i) => key(m, t + (i + 1) * STEP, 3, .045));
      tune.forEach((m, i) => key(m, t + i * 4 * STEP, tune.length > 1 ? 4 : 8, .06));
    });
    loopT = setTimeout(pass, CHORDS.length * BAR * STEP * 1000);
  }
  function play(on) {
    player.setAttribute("aria-pressed", String(on)); player.classList.toggle("playing", on);
    player.setAttribute("aria-label", on ? "Stop piano music" : "Play piano music");
    player.dataset.say = on ? "click to stop" : "click for some piano";
    clearTimeout(loopT);
    if (bus) { const b = bus; b.gain.setTargetAtTime(0, pac.currentTime, .3); setTimeout(() => b.disconnect(), 1500); bus = null; }
    if (!on) return;
    pac = pac || new (window.AudioContext || window.webkitAudioContext)(); pac.resume();
    // soft and quiet: a low filter, a gentle fade in, and a faint echo for a sense of room
    const lp = pac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500;
    const echo = pac.createDelay(1), fb = pac.createGain(), wet = pac.createGain();
    echo.delayTime.value = .38; fb.gain.value = .28; wet.gain.value = .22;
    bus = pac.createGain(); bus.gain.setValueAtTime(0, pac.currentTime); bus.gain.linearRampToValueAtTime(.55, pac.currentTime + 1.2);
    bus.connect(lp); lp.connect(pac.destination); lp.connect(echo); echo.connect(fb).connect(echo); echo.connect(wet).connect(pac.destination);
    pass();
  }
  player.addEventListener("click", () => play(player.getAttribute("aria-pressed") !== "true"));

  /* hovering an item with a data-say shows its little note beside the pointer (mouse only) */
  const say = $("#say"); document.body.appendChild(say); // outside the smooth-scroll layer, so it sits right at the pointer
  if (matchMedia("(pointer: fine)").matches) document.querySelectorAll("[data-say]").forEach(el => {
    // the note is now the cursor itself: a blue arrow whose tip is the pointer, with the message in a blue pill
    const msg = say.querySelector("em"), at = e => { say.style.translate = `${e.clientX - 4}px ${e.clientY - 3}px`; };
    el.addEventListener("pointerenter", e => { msg.textContent = el.dataset.say; at(e); say.classList.add("on"); say.classList.remove("quiet"); });
    el.addEventListener("pointermove", at);
    el.addEventListener("pointerleave", () => say.classList.remove("on", "quiet"));
    el.addEventListener("pointerdown", () => say.classList.add("quiet"));
    el.addEventListener("pointerup", () => { say.classList.remove("quiet"); requestAnimationFrame(() => { msg.textContent = el.dataset.say; }); }); // e.g. the CD player: "click to stop"
  });

  /* my photo opens my notebook (book.js), by click or Enter/Space */
  const meCard = $("#meCard");
  meCard.addEventListener("click", () => window.openBook && window.openBook(meCard));
  meCard.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); window.openBook && window.openBook(meCard); } });

  /* ---------- the alarm clock: a real clock, always on Cairo time ---------- */
  const clock = $("#clock");
  if (clock) {
    const NS = "http://www.w3.org/2000/svg", CX = 275, CY = 476;
    const ticks = clock.querySelector(".ticks"), nums = clock.querySelector(".nums");
    for (let i = 0; i < 60; i++) { // the minute marks, longer at each hour
      const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 194 : 199, r2 = 207;
      const l = document.createElementNS(NS, "line");
      l.setAttribute("x1", CX + r1 * Math.sin(a)); l.setAttribute("y1", CY - r1 * Math.cos(a));
      l.setAttribute("x2", CX + r2 * Math.sin(a)); l.setAttribute("y2", CY - r2 * Math.cos(a));
      if (big) l.classList.add("big"); ticks.append(l);
    }
    for (let h = 1; h <= 12; h++) { // the numbers
      const a = h * 30 * Math.PI / 180, t = document.createElementNS(NS, "text");
      t.setAttribute("x", CX + 160 * Math.sin(a)); t.setAttribute("y", CY - 160 * Math.cos(a)); t.textContent = h; nums.append(t);
    }
    const hands = { h: clock.querySelector(".h-hour"), m: clock.querySelector(".h-min"), s: clock.querySelector(".h-sec") };
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" });
    const said = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", hour: "numeric", minute: "2-digit" });
    const turn = (g, deg) => g.setAttribute("transform", `rotate(${deg} ${CX} ${CY})`);
    const show = () => {
      const p = Object.fromEntries(fmt.formatToParts(new Date()).map(x => [x.type, +x.value]));
      turn(hands.h, (p.hour % 12) * 30 + p.minute * .5);
      turn(hands.m, p.minute * 6 + p.second * .1);
      turn(hands.s, p.second * 6);
      const now = said.format(new Date()).toLowerCase();
      clock.dataset.say = `tick tock, it's ${now} here in Cairo`; clock.setAttribute("aria-label", `A clock: it's ${now} in Cairo`);
    };
    show(); setTimeout(() => { show(); setInterval(show, 1000); }, 1000 - Date.now() % 1000); // tick on the second
  }
  /* the selection box on my photo shows the photo's real size */
  meCard.addEventListener("pointerenter", () => { const r = meCard.querySelector(".ph").getBoundingClientRect(); $("#selSize").textContent = Math.round(r.width) + " × " + Math.round(r.height); });

  /* ---------- the links: each letter flips on hover ---------- */
  document.querySelectorAll(".links a, .cl-copy, .foot-links a").forEach(a => { // the board's links, the top links and the footer's
    const t = a.textContent; a.setAttribute("aria-label", t);
    a.innerHTML = `<span class="roll" aria-hidden="true">${[...t].map((c, k) => {
      const ch = c === " " ? "&nbsp;" : esc(c);
      return `<span class="ch" style="--k:${k}"><span data-c="${ch}">${ch}</span></span>`;
    }).join("")}</span>`;
  });
  // both copy buttons (the board's and the footer's) copy my email and say so next to themselves
  document.querySelectorAll(".copy-mail").forEach(cm => { const msg = cm.nextElementSibling;
    cm.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText("emansetto@gmail.com"); msg.textContent = "Copied"; } catch { msg.textContent = "emansetto@gmail.com"; }
      msg.classList.add("on"); setTimeout(() => msg.classList.remove("on"), 1600);
    }); });
  const fy = $("#footYear"); if (fy) fy.textContent = new Date().getFullYear();
  const ft = $(".foot-top"); if (ft) ft.addEventListener("click", e => { e.preventDefault(); window.__smoother ? window.__smoother.scrollTo(0, true) : scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- the dock ----------
     the dock's icons take you to the work, open my notebook, or go to the contact footer,
     and a small dot sits under the part of the page you're on (the old hanging "Menu" tab is in _f.js.tab-nav.bak) */
  const dock = $("#dock");
  if (dock) {
    // each frame: put the dock's dot under the part of the page that fills the screen
    const parts = [["#contact", $('.dk[href="#contact"]')], ["#work", $('.dk[href="#work"]')]].map(([s, a]) => [$(s), a]);
    let dotOn = null;
    const mark = () => {
      dock.classList.toggle("at-top", (window.__smoother ? window.__smoother.scrollTop() : scrollY) < 120);
    const base = $(".foot-base"); dock.classList.toggle("at-end", !!base && base.getBoundingClientRect().top < innerHeight - 10); // the dock steps aside at the very bottom, so the footer needs no empty band under it // phones: the dock waits until you scroll, so it doesn't cover the hero links
      const hit = parts.find(([sec]) => sec && sec.getBoundingClientRect().top < innerHeight * .6);
      const a = hit ? hit[1] : null;
      if (a !== dotOn) { dotOn && dotOn.removeAttribute("aria-current"); a && a.setAttribute("aria-current", "true"); dotOn = a; }
    };
    mark(); addEventListener("scroll", mark, { passive: true }); if (window.gsap) gsap.ticker.add(mark);
    const go = (e, sel) => { e.preventDefault(); const t = $(sel), sm = window.__smoother;
      if (sm) sm.scrollTo(t, true, "top top"); else t.scrollIntoView({ behavior: "smooth" }); };
    dock.querySelectorAll('a.dk[href^="#"]').forEach(a => { const id = a.getAttribute("href"); a.addEventListener("click", e => go(e, id)); });
    // the email tile copies my address and says so for a moment
    const mail = $("#dkMail");
    if (mail) mail.addEventListener("click", async () => { const l = mail.querySelector(".dk-l");
      try { await navigator.clipboard.writeText("emansetto@gmail.com"); l.textContent = "copied!"; } catch { location.href = "mailto:emansetto@gmail.com"; return; }
      clearTimeout(mail.t); mail.t = setTimeout(() => l.textContent = "email", 1600); });
    $("#dkMe").addEventListener("click", e => window.openBook && window.openBook(e.currentTarget));
  }

  /* ---------- sound: the two recorded pops ---------- */
  let on = localStorage.getItem("bubbles-sound") !== "off", ac = null, ready = null;
  const raw = { soft: fetch("sfx/pop-soft.wav").then(r => r.arrayBuffer()), loud: fetch("sfx/pop.wav").then(r => r.arrayBuffer()) };
  for (const k of ["cup", "croissant", "chair", "folder", "lamp", "clock"]) raw[k] = fetch(`sfx/${k}.mp3`).then(r => r.arrayBuffer());
  const bufs = {};
  function wake() { // the first touch makes the audio; every pop waits until the sounds are decoded
    if (!on) return Promise.resolve();
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      ready = Promise.all(Object.keys(raw).map(async k => { try { bufs[k] = await ac.decodeAudioData((await raw[k]).slice(0)); } catch (e) {} }));
    }
    if (ac.state !== "running") ac.resume().catch(() => {});
    return ready;
  }
  function popSound(d, x) {
    if (!on || !ac || !bufs.soft) return;
    const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner();
    s.buffer = d > 54 ? bufs.loud : bufs.soft;
    s.playbackRate.value = Math.max(.8, Math.min(1.35, 1.25 - d / 300)) * (.95 + Math.random() * .1);
    g.gain.value = .55 + Math.min(.45, d / 160); p.pan.value = Math.max(-.7, Math.min(.7, x / innerWidth * 2 - 1));
    s.connect(g); g.connect(p); p.connect(ac.destination); s.start();
  }
  for (const ev of ["pointerdown", "click", "touchend", "keydown"]) addEventListener(ev, wake, { capture: true });
  const snd = $("#snd");
  const showSnd = () => { snd.setAttribute("aria-pressed", on); snd.title = snd.querySelector(".vh").textContent = on ? "Sound on" : "Sound off"; };
  snd.addEventListener("click", () => { on = !on; localStorage.setItem("bubbles-sound", on ? "on" : "off"); if (on) wake(); else if (player.getAttribute("aria-pressed") === "true") play(false); showSnd(); }); // mute means everything, the piano too
  showSnd();

  /* ---------- hover sounds: real recordings from Mixkit (free licence), in sfx/ ----------
     a small sip for the coffee (quieter, and only its first second), a crunch for the croissant, a creak for the chair,
     paper sliding for the folder, a switch for the lamp, a couple of seconds of ticking for the clock. They follow the sound button, and (as browsers require)
     start working after the first click or key press on the page. The old made-up sounds are in _f.js.synth-sounds.bak. */
  const fx = () => on && ac && ac.state === "running";
  const SOFT = { cup: { vol: .3, len: 1.2 }, clock: { vol: .7, len: 2.2 } }; // the coffee: a little sip, not the whole drink
  const sfx = name => {
    if (!fx() || !bufs[name]) return null;
    const s = ac.createBufferSource(), g = ac.createGain();
    const o = SOFT[name] || {}, t = ac.currentTime, len = o.len || bufs[name].duration;
    s.buffer = bufs[name]; g.gain.setValueAtTime(o.vol ?? .6, t);
    if (o.len) { g.gain.setValueAtTime(o.vol, t + len - .25); g.gain.linearRampToValueAtTime(0, t + len); }
    s.connect(g).connect(ac.destination); s.start(t, 0, len);
    return { s, g };
  };
  // only things you do something with make a sound
  const HOVER = { ".o-cup": "cup", ".o-croissant": "croissant", ".o-chair": "chair", ".o-folder": "folder", ".o-lamp": "lamp", ".o-clock": "clock" };
  if (matchMedia("(pointer: fine)").matches) Object.entries(HOVER).forEach(([sel, name]) => document.querySelectorAll(sel).forEach(el => {
    let last = 0;
    el.addEventListener("pointerenter", () => {
      if (performance.now() - last < 700) return; // not again and again
      last = performance.now(); el._snd = sfx(name);
    });
    if (name === "clock") el.addEventListener("pointerleave", () => { // the ticking stops the moment you move away
      const p = el._snd; el._snd = null; if (!p) return;
      const t = ac.currentTime; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0, t + .03);
      try { p.s.stop(t + .04); } catch {}
    });
  }));
  lamp.addEventListener("pointerleave", () => sfx("lamp")); // the switch clicks on (hover above) and off again

  /* ---------- soap bubbles drifting up through the room, and again through the sky after the work ---------- */
  const bubbleField = box => { if (!box) return;
  const list = [];
  let W = 0, H = 0;
  const size = () => { const r = box.getBoundingClientRect(); W = r.width; H = r.height; };
  size(); addEventListener("resize", size);
  const MAX = () => W < 640 ? 8 : 13;
  function spawn(initial) {
    const big = Math.random() < .25, d = Math.round(big ? 60 + Math.random() * 40 : 16 + Math.random() * 40);
    const b = document.createElement("div");
    b.className = "bub in"; b.style.setProperty("--d", d + "px"); b.style.setProperty("--hue", Math.round(Math.random() * 360) + "deg");
    b.innerHTML = '<span class="film"></span>';
    const o = { el: b, d, x: d + Math.random() * (W - d * 2), y: initial ? H * (.12 + Math.random() * .78) : H * (.55 + Math.random() * .4),
      vx: (Math.random() - .5) * 10, vy: -(5 + Math.random() * 12) * (big ? .7 : 1), ph: Math.random() * 6.28, wob: 8 + Math.random() * 14 };
    b.addEventListener("pointerdown", e => { e.preventDefault(); wake().then(() => pop(o)); });
    box.appendChild(b); list.push(o); place(o, 0);
  }
  const place = (o, t) => { o.el.style.transform = `translate(${o.x + Math.sin(t * .9 + o.ph) * o.wob}px, ${o.y}px)`; };
  let T = 0, prev = performance.now();
  function pop(o) {
    const i = list.indexOf(o); if (i < 0) return; list.splice(i, 1);
    const x = o.x + Math.sin(T * .9 + o.ph) * o.wob, y = o.y;
    popSound(o.d, x);
    o.el.classList.remove("in"); o.el.classList.add("pop"); setTimeout(() => o.el.remove(), 160);
    if (!reduce) {
      const ring = document.createElement("span"); ring.className = "ring"; ring.style.setProperty("--d", o.d + "px");
      ring.style.transform = `translate(${x}px, ${y}px)`; box.appendChild(ring); setTimeout(() => ring.remove(), 320);
      for (let k = 0, n = 6 + Math.round(o.d / 12); k < n; k++) {
        const a = Math.random() * Math.PI * 2, r0 = o.d * .45, dist = o.d * (.35 + Math.random() * .6), s = 2 + Math.random() * 3.5;
        const dr = document.createElement("span"); dr.className = "drop"; dr.style.setProperty("--s", s + "px"); box.appendChild(dr);
        const sx = x + Math.cos(a) * r0, sy = y + Math.sin(a) * r0;
        dr.animate([{ transform: `translate(${sx}px, ${sy}px)`, opacity: .95 },
                    { transform: `translate(${sx + Math.cos(a) * dist}px, ${sy + Math.sin(a) * dist + 18 + Math.random() * 20}px)`, opacity: 0 }],
          { duration: 360 + Math.random() * 260, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => dr.remove();
      }
    }
    setTimeout(() => list.length < MAX() && spawn(false), 900 + Math.random() * 1600);
  }
  for (let i = 0; i < MAX(); i++) spawn(true);
  (function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - prev) / 1000); prev = now; T += dt;
    if (reduce) return;
    for (const o of [...list]) {
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.x < o.d / 2 || o.x > W - o.d / 2) o.vx *= -1;
      if (o.y < -o.d) { o.el.remove(); list.splice(list.indexOf(o), 1); spawn(false); continue; }
      place(o, T);
    }
  })(performance.now());
  setInterval(() => { if (!document.hidden && list.length < MAX()) spawn(false); }, 2600);
  };
  bubbleField($("#bubbles")); bubbleField($("#bubbles2"));

  /* ---------- "See all projects" opens every project in a pop-up the full width of the page
     (without JavaScript the link still goes to projects/index.html) ---------- */
  const allLink = $(".hs-all a");
  if (allLink && window.HTMLDialogElement) {
    const C = window.CASES || {}, ids = Object.keys(C);
    const COLORS = [["#FFFFFF", "#2F2A25"]]; // white cards like the homepage (the coloured ones are in _f.js.colour-popup-cards.bak)
    const arrow = '<svg viewBox="0 0 40 16" aria-hidden="true"><path d="M2 9c8-3 20-4 33-1M29 3l7 5-7 5"/></svg>';
    const dlg = document.createElement("dialog");
    dlg.className = "ap-pop"; dlg.setAttribute("aria-labelledby", "apPopH");
    dlg.innerHTML = `<div class="ap-pop-in">
      <header class="ap-pop-head"><div><p class="sw-kick">Some of my work</p><h2 id="apPopH">All projects</h2><p class="ap-pop-count">${ids.length} projects</p></div>
        <button type="button" class="ap-pop-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <ul class="ap-pop-grid">${ids.map((id, i) => { const c = C[id], [bg, ink] = COLORS[i % COLORS.length];
        const kind = String(c.kicker || "").replace(/^Case study · /, ""), facts = (c.facts || []).filter(([k]) => k !== "Client").slice(0, 3);
        return `<li><a class="ap-pop-card" href="projects/${id}.html" style="--bg:${bg};--ink:${ink}">
          <span class="ap-pop-media"><video muted loop playsinline preload="none" data-src="${c.video || ""}"></video></span>
          <span class="ap-pop-text"><span class="ap-pop-kind">${esc(kind)}</span><span class="ap-pop-name">${esc(c.name)}</span><span class="ap-pop-story">${esc(c.title)}</span>
          <span class="ap-pop-facts">${facts.map(([k, v]) => `<span><b>${esc(k)}</b> ${esc(v)}</span>`).join("")}</span>
          <span class="ap-pop-go">Read the case study ${arrow}</span></span></a></li>`; }).join("")}</ul></div>`;
    document.body.appendChild(dlg);
    const pvids = [...dlg.querySelectorAll("video")];
    const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
      if (e.isIntersecting && dlg.open) { if (!v.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause(); }), { root: dlg, rootMargin: "120px" });
    pvids.forEach(v => vio.observe(v));
    const close = () => { if (!dlg.open || dlg.classList.contains("closing")) return; dlg.classList.add("closing");
      setTimeout(() => { dlg.classList.remove("closing"); dlg.close(); }, reduce ? 0 : 280); };
    allLink.addEventListener("click", e => { e.preventDefault(); dlg.showModal(); dlg.scrollTop = 0; smoother && smoother.paused(true); document.documentElement.classList.add("pop-open"); });
    dlg.addEventListener("close", () => { pvids.forEach(v => v.pause()); smoother && smoother.paused(false); document.documentElement.classList.remove("pop-open"); allLink.focus(); });
    dlg.addEventListener("cancel", e => { e.preventDefault(); close(); }); // Esc closes it with the slide-down
    dlg.querySelector(".ap-pop-x").addEventListener("click", close);
    dlg.addEventListener("click", e => { if (e.target === dlg) close(); }); // a click on the dimmed strip above closes it
  }
})();
