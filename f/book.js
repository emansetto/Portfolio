/* Eman's notebook, copied from direction A: click my photo on the board and a scrapbook flies out of it.
   Click the right page (or →) to turn forward, the left page (or ←) to go back, swipe on touch, Esc to close.
   Every page is in PAGES below, in Eman's own words from her story. */
(() => {
const D = window.EMAN, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);
const photo = D.photo || "";

/* stickers, drawn as SVG so they stay crisp */
const ST = {
  daisy: `<svg viewBox="0 0 60 60">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="30" cy="14" rx="5" ry="12" fill="#fff" stroke="#E6DFD3" transform="rotate(${i * 30} 30 30)"/>`).join("")}<circle cx="30" cy="30" r="8" fill="#F2B705"/></svg>`,
  compass: `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#F7CADA" stroke="#16181F" stroke-width="3"/><circle cx="30" cy="30" r="19" fill="#fff" stroke="#16181F" stroke-width="2"/><path d="M30 14 L35 30 L30 46 L25 30Z" fill="#E0457B"/><path d="M30 30 L35 30 L30 46 L25 30Z" fill="#1A3776"/><circle cx="30" cy="30" r="2.5" fill="#16181F"/></svg>`,
  heart: `<svg viewBox="0 0 60 60"><path d="M30 52 C 8 36, 4 24, 10 15 C 16 7, 26 9, 30 17 C 34 9, 44 7, 50 15 C 56 24, 52 36, 30 52Z" fill="#E0457B" stroke="#16181F" stroke-width="3"/><path d="M15 20 C 17 16, 20 15, 23 15" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  puzzle: `<svg viewBox="0 0 60 60"><path d="M10 18 H22 a6 6 0 1 1 12 0 H46 V30 a6 6 0 1 1 0 12 V50 H10 Z" fill="#A9D3F7" stroke="#16181F" stroke-width="3" stroke-linejoin="round"/><path d="M17 26 h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`,
  star: `<svg viewBox="0 0 60 60"><path d="M30 6 L36.5 22 L54 23.5 L40.5 34.5 L45 52 L30 42.5 L15 52 L19.5 34.5 L6 23.5 L23.5 22Z" fill="#F2B705" stroke="#16181F" stroke-width="3" stroke-linejoin="round"/></svg>`,
  mail: `<svg viewBox="0 0 60 60"><rect x="8" y="15" width="44" height="32" rx="5" fill="#C5EBD9" stroke="#16181F" stroke-width="3"/><path d="M10 18 L30 33 L50 18" fill="none" stroke="#16181F" stroke-width="3" stroke-linejoin="round"/></svg>`,
};
const st = (k, cls = "") => `<span class="bk-sticker ${cls}" aria-hidden="true">${ST[k]}</span>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* things you can pick up and move around a page. x/y: where they start (% of the page), w: width in em, r: tilt */
const ART = {
  map: '<svg viewBox="0 0 100 80"><path d="M4 8 L30 4 L58 10 L96 5 L92 40 L97 74 L60 70 L32 76 L6 72 L9 40Z" fill="#F7E8C6" stroke="#C9A86A" stroke-width="1.5"/><path d="M30 4 L32 76 M58 10 L60 70" stroke="#C9A86A" stroke-width=".8" opacity=".6"/><path d="M14 60 C 26 40, 40 64, 52 44 S 74 24, 82 22" fill="none" stroke="#B81D53" stroke-width="2.2" stroke-dasharray="4 4" stroke-linecap="round"/><circle cx="14" cy="60" r="3" fill="#1A3776"/><path d="M78 16 l8 8 M86 16 l-8 8" stroke="#1A3776" stroke-width="3" stroke-linecap="round"/></svg>',
  pzA: '<svg viewBox="0 0 58 50"><path d="M3 3 H50 V15 a7 7 0 1 1 0 14 V47 H3 Z" fill="#A9D3F7" stroke="#16181F" stroke-width="2.5" stroke-linejoin="round"/><text x="26" y="30" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="15" fill="#1A3776">why?</text></svg>',
  pzB: '<svg viewBox="0 0 58 50"><path d="M10 3 H57 V47 H10 V29 a7 7 0 1 0 0 -14 Z" fill="#F7CADA" stroke="#16181F" stroke-width="2.5" stroke-linejoin="round"/><text x="36" y="30" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="13" fill="#8E1D45">what if?</text></svg>',
  stEG: '<svg viewBox="0 0 80 80"><g fill="none" stroke="#B81D53" stroke-width="2.4"><circle cx="40" cy="40" r="35"/><circle cx="40" cy="40" r="27"/></g><text x="40" y="38" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="700" font-size="11" fill="#B81D53">EGYPT</text><text x="40" y="52" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="8" fill="#B81D53">NEW CAIRO</text></svg>',
  stSA: '<svg viewBox="0 0 96 60"><rect x="4" y="4" width="88" height="52" rx="6" fill="none" stroke="#2F6B3A" stroke-width="2.4"/><rect x="9" y="9" width="78" height="42" rx="3" fill="none" stroke="#2F6B3A" stroke-width="1"/><text x="48" y="30" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="700" font-size="11" fill="#2F6B3A">SAUDI ARABIA</text><text x="48" y="43" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="8" fill="#2F6B3A">ABUDIYAB</text></svg>',
  stAE: '<svg viewBox="0 0 90 64"><ellipse cx="45" cy="32" rx="41" ry="28" fill="none" stroke="#1A3776" stroke-width="2.4"/><text x="45" y="31" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="700" font-size="13" fill="#1A3776">UAE</text><text x="45" y="44" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="8" fill="#1A3776">IPXBIT</text></svg>',
  env: '<svg viewBox="0 0 120 80"><rect x="3" y="3" width="114" height="74" rx="4" fill="#FFFDF6" stroke="#C9B89A" stroke-width="1.5"/><path d="M4 5 L60 44 L116 5" fill="none" stroke="#C9B89A" stroke-width="1.5"/><rect x="92" y="10" width="20" height="24" rx="1" fill="none" stroke="#C9B89A" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M30 58 h44 M30 66 h30" stroke="#C9B89A" stroke-width="1.6" stroke-linecap="round"/></svg>',
  stamp: '<svg viewBox="0 0 40 48"><rect x="2" y="2" width="36" height="44" fill="#fff" stroke="#E6DFD3" stroke-width="3" stroke-dasharray="2 2"/><rect x="6" y="6" width="28" height="36" fill="#F7CADA"/><path d="M20 36 C 8 28, 6 22, 9 17 C 12 13, 17 14, 20 18 C 23 14, 28 13, 31 17 C 34 22, 32 28, 20 36Z" fill="#E0457B"/></svg>',
};
function drag(id, x, y, w, r, inner, cls, label) {
  const a11y = label ? 'role="img" aria-label="' + esc(label) + '"' : 'aria-hidden="true"';
  return '<div class="bk-drag ' + (cls || "") + '" data-id="' + id + '" style="--x:' + x + '%;--y:' + y + '%;width:' + w + 'em;--rot:' + r + 'deg" ' + a11y + '>' + inner + '</div>';
}
const pol = (inner, cap) => '<div class="bk-pol">' + inner + '<span>' + cap + '</span></div>';
const shots = D.projects.map((p, i) => drag("proj-" + p.id, [6, 52, 8, 54][i % 4], [17, 15, 49, 47][i % 4], 8, [-4, 3, 2.5, -3][i % 4],
  pol('<video muted playsinline preload="metadata" src="' + p.video + '#t=1.5" style="background:' + p.tint + '"></video>', esc(p.name)), "", p.name + ", a polaroid you can move")).join("");
const jobs = [...D.experience].reverse().map(e => `<p><b>${esc(e.where)}</b>: ${esc(e.role.toLowerCase())}${/\d/.test(e.when) ? `, ${esc(e.when)}` : ""}</p>`).join("");
const links = `<div class="bk-note"><p><a href="mailto:${D.email}">${D.email}</a></p><p><a href="${D.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a></p><p><a href="${D.links.behance}" target="_blank" rel="noopener">Behance</a></p><p><a href="${D.links.resume}" target="_blank" rel="noopener">Résumé</a></p></div>`;
const T = t => '<p class="bk-title">' + t + '</p>', P = t => '<p class="bk-cap">' + t + '</p>';

const PAGES = {
  cover: `<div class="bk-cover-in"><div class="bk-card">${photo ? `<img src="${photo}" alt="">` : ""}<div><b>Eman Setto</b><span>Product designer</span><span>New Cairo, Egypt</span><i></i></div></div><p class="bk-cover-title">how I got here</p></div><span class="bk-cover-daisy">${ST.daisy}</span>`,
  p1: T("I got lost first") + P("After college I explored different fields in tech, trying to work out what to learn and where to start.") + P("I kept jumping from one to another until, honestly, I got lost.")
    + drag("map", 7, 63, 7.4, -5, ART.map) + drag("compass", 63, 66, 4.4, 8, ST.compass),
  p2: T("so I looked at myself") + P("I stopped looking for the right field and started looking at myself.") + P("What I really care about is people: their feelings, their frustrations, and finding ways to make things easier for them.")
    + (photo ? drag("me", 42, 56, 8.2, 4, pol('<img src="' + photo + '" alt="">', "me, figuring it out"), "", "A polaroid of Eman you can move") : "") + drag("heart", 9, 72, 3.8, -10, ST.heart),
  p3: T("why, though?") + P("When something doesn't work, I don't just accept it.") + P("I start asking why it's happening, and what a better answer could be.")
    + drag("pzA", 8, 58, 7, -4, ART.pzA, "pz-a") + drag("pzB", 50, 74, 7, 7, ART.pzB, "pz-b") + '<p class="bk-fit" aria-live="polite"></p>',
  p4: T("and UX made sense") + P("It brought together the two things I care about most: understanding people, and solving problems.")
    + drag("sticky", 14, 42, 9.4, -3, '<div class="bk-sticky">people<br>+ problems<br>= UX ♡</div>', "", "A sticky note: people plus problems equals UX") + drag("star", 66, 76, 3.8, 12, ST.star),
  p5: T("where I've been") + '<div class="bk-note">' + jobs + '</div>' + P("The more products I worked on, the more curious I got about everything behind the interface: the users, the business and the technology.")
    + drag("stEG", 70, 1, 3.6, -12, ART.stEG, "ink") + drag("stSA", 6, 82, 5, 6, ART.stSA, "ink") + drag("stAE", 58, 82, 4.6, -7, ART.stAE, "ink"),
  p6: T("things I've made") + shots + '<button class="bk-btn bk-btn-abs" data-go="work">see them all</button>',
  p7: T("the question") + '<div class="bk-space"></div>' + P("AI changes how fast we design and build. The question that comes first stays the same.")
    + drag("card", 6, 18, 15.5, -2, '<div class="bk-index"><i class="pin"></i><p class="bk-big">Who are we solving this for, and what problem are we actually trying to solve?</p></div>') + drag("star2", 74, 80, 3.6, -8, ST.star),
  p8: T("say hello") + P("Happy to talk about products, people, and the small details in between.") + links
    + drag("env", 44, 68, 8.6, -4, ART.env, "env") + drag("stamp", 12, 76, 2.6, 10, ART.stamp, "stamp") + '<p class="bk-fit pink" aria-live="polite"></p>',
  back: `<span style="width:4em;display:block">${ST.daisy}</span>`,
};
// each sheet: [front (a right-hand page), back (the next left-hand page)]
const SHEETS = [["cover", "p1"], ["p2", "p3"], ["p4", "p5"], ["p6", "p7"], ["p8", "back"]];
const N = SHEETS.length;
const face = (k, side, num) => `<div class="bk-face ${side} ${k === "cover" || k === "back" ? "bk-cover" : "bk-paper"}">${PAGES[k]}${num ? `<span class="bk-num">${num}</span>` : ""}</div>`;

const ov = document.createElement("div");
ov.className = "bk-ov"; ov.hidden = true;
ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Eman's notebook");
ov.innerHTML = `<button class="bk-backdrop" aria-label="Close the notebook" tabindex="-1"></button>
  <div class="bk-scene" aria-hidden="true">${[[7,16,4,-12],[88,10,3.2,20],[10,80,3.6,8],[91,72,4.4,-6],[60,92,2.8,14]].map(([x, y, w, r]) => '<span style="left:' + x + '%;top:' + y + '%;width:' + w + 'em;rotate:' + r + 'deg">' + ST.daisy + '</span>').join("")}</div>
  <p class="bk-hint" id="bkHint">pick things up and move them around · click a page to turn it</p>
  <div class="bk-stage"><div class="bk-book" id="bkBook">${SHEETS.map(([f, b], i) => `<div class="bk-sheet" data-i="${i}">${face(f, "front", i ? i * 2 : 0)}${face(b, "back", b === "back" ? 0 : i * 2 + 1)}</div>`).join("")}</div></div>
  <div class="bk-bar"><button id="bkPrev" aria-label="Previous page">←</button><button id="bkNext" aria-label="Next page">→</button><span>flip</span><span class="sep"></span><button id="bkClose" aria-label="Close the notebook">esc</button><span>close</span></div>`;
document.body.appendChild(ov);
const book = $("#bkBook"), sheets = [...book.querySelectorAll(".bk-sheet")];

let k = 0, side = 1, narrow = false, opener = null; // k = how many sheets are turned; side matters only on phones (0 left page, 1 right page)
function size() {
  narrow = innerWidth < 720;
  const pw = narrow ? Math.min(innerWidth - 40, 380) : Math.min(360, (innerWidth - 80) / 2, (innerHeight - 150) / 1.32 );
  ov.style.setProperty("--pw", pw + "px"); ov.style.setProperty("--ph", pw * 1.32 + "px");
  return pw;
}
// closed: the cover (or back cover) is centred; open: the spread is centred, and phones show one page of it at a time
function layout() {
  sheets.forEach((s, i) => { s.classList.toggle("flipped", i < k); s.style.zIndex = i < k ? i + 1 : N - i; });
  shift();
}
function turn(dir) {
  if (narrow && k > 0 && k < N) { // on a phone, look at the other page of the spread before turning
    if (dir > 0 && side === 0) { side = 1; return layout(); }
    if (dir < 0 && side === 1) { side = 0; return layout(); }
  }
  const nk = Math.max(0, Math.min(N, k + dir)); if (nk === k) return;
  const s = sheets[dir > 0 ? k : nk]; s.style.zIndex = N + 5; // the turning page rides on top
  k = nk; side = dir > 0 ? 0 : 1;
  if (window.KeysSfx) window.KeysSfx.page();
  sheets.forEach((t, i) => t.classList.toggle("flipped", i < k));
  shift();
  setTimeout(layout, reduce ? 0 : 480); // restack once the page is past halfway
}
function shift() {
  const pw = size();
  const x = k === 0 ? -pw / 2 : k === N ? pw / 2 : narrow ? (side ? -pw / 2 : pw / 2) : 0;
  book.style.transform = `translateX(${x}px)`;
  $("#bkPrev").disabled = k === 0; $("#bkNext").disabled = k === N;
}

function open(from) {
  opener = from; k = 0; side = 1; ov.hidden = false; layout();
  document.documentElement.style.overflow = "hidden"; if (window.__smoother) window.__smoother.paused(true);
  $("#bkHint").style.opacity = .85;
  if (!reduce && from) {
    const r = from.getBoundingClientRect(), b = $(".bk-stage").getBoundingClientRect();
    gsap.fromTo(".bk-stage", { x: r.left + r.width / 2 - (b.left + b.width / 2), y: r.top + r.height / 2 - (b.top + b.height / 2), scale: r.width / b.width * 2, rotate: -10, autoAlpha: 0 },
      { x: 0, y: 0, scale: 1, rotate: 0, autoAlpha: 1, duration: .75, ease: "power3.out" });
    gsap.fromTo(".bk-backdrop", { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 });
  }
  setTimeout(() => $("#bkNext").focus({ preventScroll: true }), 50);
  setTimeout(() => { if (!ov.hidden && k === 0) turn(1); }, reduce ? 0 : 650);
}
function close() {
  if (ov.hidden) return;
  const done = () => { ov.hidden = true; document.documentElement.style.overflow = ""; if (window.__smoother) window.__smoother.paused(false); opener && opener.focus({ preventScroll: true }); };
  if (reduce || !opener) return done();
  const r = opener.getBoundingClientRect(), b = $(".bk-stage").getBoundingClientRect();
  gsap.to(".bk-stage", { x: r.left + r.width / 2 - (b.left + b.width / 2), y: r.top + r.height / 2 - (b.top + b.height / 2), scale: .15, rotate: -10, autoAlpha: 0, duration: .5, ease: "power2.in", onComplete: () => { gsap.set(".bk-stage", { clearProps: "all" }); done(); } });
  gsap.to(".bk-backdrop", { autoAlpha: 0, duration: .4 });
}

$("#bkPrev").addEventListener("click", () => turn(-1));
$("#bkNext").addEventListener("click", () => turn(1));
$("#bkClose").addEventListener("click", close);
ov.querySelector(".bk-backdrop").addEventListener("click", close);
document.addEventListener("keydown", e => {
  if (ov.hidden) return;
  if (e.key === "Escape") close();
  else if (e.key === "ArrowRight") turn(1);
  else if (e.key === "ArrowLeft") turn(-1);
});
// click a page: right side turns forward, left side back; on touch a swipe does the same
let px = null;
book.addEventListener("pointerdown", e => { px = e.target.closest(".bk-drag") ? null : e.clientX; });
book.addEventListener("pointerup", e => {
  if (px === null || e.target.closest("a,button")) { px = null; return; }
  const dx = e.clientX - px; px = null;
  if (Math.abs(dx) > 40) return turn(dx < 0 ? 1 : -1);
  turn(e.clientX >= innerWidth / 2 ? 1 : -1);
});
ov.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) { close(); setTimeout(() => { const t = document.getElementById(g.dataset.go); t && (window.__smoother ? window.__smoother.scrollTo(t, true, "top top") : t.scrollIntoView({ behavior: "smooth" })); }, 550); } });
addEventListener("resize", () => { if (!ov.hidden) layout(); });

/* things on the pages: drag them anywhere on their page. Where you leave them is remembered. */
const KEY = "nb-pos", saved = JSON.parse(localStorage.getItem(KEY) || "{}");
const items = [...book.querySelectorAll(".bk-drag")];
const place = el => { const p = saved[el.dataset.id]; if (p) { el.style.setProperty("--x", p.x + "%"); el.style.setProperty("--y", p.y + "%"); } };
items.forEach(place);
const pct = (el, face) => ({ x: parseFloat(el.style.getPropertyValue("--x")), y: parseFloat(el.style.getPropertyValue("--y")),
  w: el.offsetWidth / face.offsetWidth * 100, h: el.offsetHeight / face.offsetHeight * 100 });
/* two little rewards: the puzzle pieces fit together, and the stamp goes on the envelope */
function check(face) {
  const A = face.querySelector(".pz-a"), B = face.querySelector(".pz-b"), env = face.querySelector(".env"), st = face.querySelector(".stamp"), msg = face.querySelector(".bk-fit");
  if (A && B) {
    const a = pct(A, face), b = pct(B, face), tx = a.x + a.w * 40 / 58, ty = a.y;
    const fit = Math.abs(b.x - tx) < 5 && Math.abs(b.y - ty) < 5;
    if (fit) { B.style.setProperty("--x", tx + "%"); B.style.setProperty("--y", ty + "%"); saved.pzB = { x: tx, y: ty }; }
    [A, B].forEach(el => el.classList.toggle("fit", fit)); msg.textContent = fit ? "that's how I work: why, then what if" : "";
  }
  if (env && st) {
    const e = pct(env, face), s2 = pct(st, face), tx = e.x + e.w * .77, ty = e.y + e.h * .1;
    const on = Math.abs(s2.x - tx) < 6 && Math.abs(s2.y - ty) < 7;
    if (on) { st.style.setProperty("--x", tx + "%"); st.style.setProperty("--y", ty + "%"); saved.stamp = { x: tx, y: ty }; }
    st.classList.toggle("fit", on); msg.textContent = on ? "sent! to be continued…" : "";
  }
}
book.querySelectorAll(".bk-face").forEach(check);
items.forEach(el => {
  el.addEventListener("pointerdown", e => {
    if (e.button) return;
    e.preventDefault(); e.stopPropagation();
    const face = el.closest(".bk-face"), r = face.getBoundingClientRect(), er = el.getBoundingClientRect();
    const ox = e.clientX - er.left, oy = e.clientY - er.top;
    el.setPointerCapture(e.pointerId); el.classList.add("lift");
    face.appendChild(el); // what you pick up goes on top
    const move = ev => {
      const w = er.width / r.width * 100, h = er.height / r.height * 100;
      const x = Math.max(-w * .3, Math.min(100 - w * .7, (ev.clientX - ox - r.left) / r.width * 100));
      const y = Math.max(-h * .3, Math.min(100 - h * .7, (ev.clientY - oy - r.top) / r.height * 100));
      el.style.setProperty("--x", x + "%"); el.style.setProperty("--y", y + "%");
    };
    const up = () => {
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      el.classList.remove("lift");
      saved[el.dataset.id] = { x: parseFloat(el.style.getPropertyValue("--x")), y: parseFloat(el.style.getPropertyValue("--y")) };
      check(face); localStorage.setItem(KEY, JSON.stringify(saved));
          };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    $("#bkHint").style.opacity = 0;
  });
});


/* the board opens the book from my photo */
window.openBook = open;
})();
