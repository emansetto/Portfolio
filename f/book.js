/* Eman's notebook, copied from direction A: click my photo on the board and a scrapbook flies out of it.
   Click the right page (or →) to turn forward, the left page (or ←) to go back, swipe on touch, Esc to close.
   Every page is in PAGES below, in Eman's own words (her story and her CV). */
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
const T = t => '<p class="bk-title">' + t + '</p>', P = t => '<p class="bk-cap">' + t + '</p>';

/* the field guide: about me, where I've worked (ticket stubs), my toolbox (seed packets), say hello (a postcard), then my work */
const fg = `<div class="fg"><p class="fg-k">field guide · no. 01</p><p class="fg-n">Eman Setto</p><dl>
  <dt>kind</dt><dd>product designer</dd><dt>habitat</dt><dd>New Cairo, Egypt</dd><dt>often found</dt><dd>asking why</dd>
  <dt>speaks</dt><dd>Arabic and English</dd><dt>studied</dt><dd>Computer Science</dd></dl></div>`;
const tags = `<div class="fg-tags">${D.roles.map(r => `<span>${esc(r)}</span>`).join("")}</div>`;
const JOBS = [
  { at: "Freelance", role: "product designer", where: "New Cairo", when: "2026 → now", c: "#DCEBF5",
    did: ["AgriUber: one website and four dashboards for a fresh-produce marketplace.", "Foot Champz: an app for people who play football together, live on the App Store."] },
  { at: "IPXBit", role: "product designer", where: "UAE", when: "2024 → 2026", c: "#E3EEDA",
    did: ["Owned the design of three products: a mobile app, an admin panel and a partner dashboard.", "Built the design system all three share."] },
  { at: "WebOps", role: "UI/UX designer", where: "Egypt", when: "2023 → 2024", c: "#F7DDE4",
    did: ["Led the design of the WebOps AI App Builder.", "Online stores for Abdulaziz Stores and Mgroup."] },
  { at: "Abudiyab", role: "UI/UX designer", where: "Saudi Arabia", when: "2022 → 2023", c: "#FBEBC4",
    did: ["Redesigned the Abudiyab car-rental app.", "Designed the 4Go car app for iOS and Android."] },
];
const stub = j => `<button type="button" class="tk" style="--c:${j.c}" aria-pressed="false" aria-label="${esc(j.at)}, ${esc(j.role)}, ${esc(j.when.replace("→", "to"))}. Show what I did">
  <span class="tk-in"><span class="tk-f"><span class="tk-main"><b>${esc(j.at)}</b><span>${esc(j.role)}</span></span><span class="tk-side"><i>${esc(j.where)}</i><span>${esc(j.when)}</span></span></span>
  <span class="tk-b">${j.did.map(d => `<span>${esc(d)}</span>`).join("")}</span></span></button>`;
const sprout = '<svg class="sp-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V11" stroke="#4F7A3E" stroke-width="1.8" stroke-linecap="round"/><path d="M12 13C12 8 8 6 4 6c0 4 3 7 8 7Z" fill="#7DB38A" stroke="#4F7A3E" stroke-width="1.2"/><path d="M12 11c0-4 3-6 8-6 0 4-3 6-8 6Z" fill="#8DBF6A" stroke="#4F7A3E" stroke-width="1.2"/></svg>';
const TOOLS = [
  ["Figma", "flows, prototypes and design systems", "#F7D9CF"], ["Framer", "live websites", "#DCEBF5"],
  ["Photoshop", "images and mockups", "#D6E6F7"], ["Illustrator", "icons and illustration", "#FBE3C4"],
  ["FigJam", "workshops and user flows", "#E7DDF5"], ["Miro", "mapping things out with a team", "#FFF1B8"],
  ["Claude", "research and first ideas", "#F6DCCB"], ["Cursor", "prototypes in real code", "#E6E6E1"],
  ["Notion", "notes and docs", "#EFEBE2"], ["Jira", "sprints with developers", "#D9E5F7"],
];
/* small drawn versions of each tool's logo, for the postcard stamps */
const LOGO = {
  Figma: '<svg viewBox="0 0 24 24"><rect x="6" y="1.5" width="6" height="7" rx="3" ry="3" fill="#F24E1E"/><rect x="12" y="1.5" width="6" height="7" rx="3" ry="3" fill="#FF7262"/><rect x="6" y="8.5" width="6" height="7" rx="3" ry="3" fill="#A259FF"/><circle cx="15" cy="12" r="3.2" fill="#1ABCFE"/><path d="M6 18.5a3 3 0 0 1 3-3h3v3a3 3 0 1 1-6 0Z" fill="#0ACF83"/><path d="M9 1.5h3v7H9a3 3 0 0 1 0-7ZM15 1.5h-3v7h3a3 3 0 0 0 0-7ZM9 8.5h3v7H9a3 3 0 0 1 0-7Z" fill="none"/></svg>',
  Framer: '<svg viewBox="0 0 24 24"><path d="M5 2h14v7h-7zM5 9h7l7 7H5zM5 16h7v7z" fill="#111"/></svg>',
  Photoshop: '<svg viewBox="0 0 24 24"><rect x="1.5" y="2.5" width="21" height="19" rx="4.5" fill="#001E36"/><text x="12" y="16.2" text-anchor="middle" font-family="Inter Tight,Arial,sans-serif" font-weight="700" font-size="10" fill="#31A8FF">Ps</text></svg>',
  Illustrator: '<svg viewBox="0 0 24 24"><rect x="1.5" y="2.5" width="21" height="19" rx="4.5" fill="#330000"/><text x="12" y="16.2" text-anchor="middle" font-family="Inter Tight,Arial,sans-serif" font-weight="700" font-size="10" fill="#FF9A00">Ai</text></svg>',
  FigJam: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" fill="#fff" stroke="#E5E0D8"/><circle cx="8.5" cy="8.5" r="3.3" fill="#A259FF"/><rect x="13" y="5.2" width="6.2" height="6.6" rx="1.6" fill="#FFC700"/><path d="M5.5 18.5 9 13l3.5 5.5z" fill="#0ACF83"/><circle cx="16" cy="16" r="3.2" fill="#F24E1E"/></svg>',
  Miro: '<svg viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="4.5" fill="#FFD02F"/><path d="M8 5.5 10.8 6.8 8.6 12l3 6.5M11.6 5.5l2.8 1.3-2.4 5.2 3.2 6.5M15.2 5.5 18 6.8l-2.4 5.2 2.9 6.5" fill="none" stroke="#050038" stroke-width="2" stroke-linejoin="round"/></svg>',
  Claude: '<svg viewBox="0 0 24 24"><g stroke="#D97757" stroke-width="2.4" stroke-linecap="round">' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 7.2 : 9.6; return '<line x1="12" y1="12" x2="' + (12 + Math.cos(a) * r).toFixed(1) + '" y2="' + (12 + Math.sin(a) * r).toFixed(1) + '"/>'; }).join("") + '</g></svg>',
  Cursor: '<svg viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="4.5" fill="#111"/><path d="M12 4.5 18.8 8.3v7.4L12 19.5l-6.8-3.8V8.3z" fill="none" stroke="#fff" stroke-width="1.3"/><path d="M12 4.5v7.5l6.8 3.7M12 12l-6.8-3.7" fill="none" stroke="#fff" stroke-width="1.3" opacity=".7"/></svg>',
  Notion: '<svg viewBox="0 0 24 24"><rect x="2.5" y="2" width="19" height="20" rx="3" fill="#fff" stroke="#111" stroke-width="1.6"/><path d="M8 17V7.5l8 9.5V7" fill="none" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  Jira: '<svg viewBox="0 0 24 24"><path d="M21.6 11.4 12.6 2.4 12 1.8 3 10.8a1 1 0 0 0 0 1.4l6.2 6.2L12 21.2l9.6-8.4a1 1 0 0 0 0-1.4ZM12 14.9 8.9 11.8 12 8.7l3.1 3.1Z" fill="#2684FF"/><path d="M12 8.7a5.2 5.2 0 0 1 0-7.3L5.2 8.2l3.7 3.6z" fill="#0052CC"/><path d="M15.1 11.8 12 14.9a5.2 5.2 0 0 1 0 7.3l6.8-6.8z" fill="#0052CC"/></svg>',
};
const packets = list => `<div class="sp-grid">${list.map(([n, f, c], i) => `<div class="sp pk" style="--c:${c};--r:${[-1.5, 1, .8, -1, 1.2, -.8][i % 6]}deg"><span class="pk-stamp" aria-hidden="true">${LOGO[n] || `<i>${n[0]}</i>`}</span><span class="pk-mark" aria-hidden="true"></span><b>${n}</b><span class="sp-for">${f}</span><span class="pk-lines" aria-hidden="true"></span></div>`).join("")}</div>`;
const good = `<div class="bk-note sp-good"><p class="sp-h">what I'm good at</p><p>user research · usability testing · user flows · information architecture · design systems · Arabic (RTL) interfaces · developer handoff · HTML and CSS</p></div>`;
const card = `<div class="pc"><div class="pc-msg"><p>Happy to talk about products, people, and the small details in between.</p><p class="pc-sig">Eman</p></div>
  <div class="pc-to"><span class="pc-stamp" aria-hidden="true">${ST.daisy}</span>
  <p><span class="pc-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></svg></span><button type="button" class="pc-copy" title="Copy email">${esc(D.email)}</button><span class="pc-done" aria-live="polite"></span></p>
  <p><span class="pc-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3.5"/><path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.3c0-1.7 1.1-2.8 2.5-2.8s2.5 1 2.5 2.8V17"/></svg></span><a href="${D.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a></p><p><span class="pc-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 6.5h5a2.6 2.6 0 0 1 0 5.2H3zM3 11.7h5.6a2.9 2.9 0 0 1 0 5.8H3zM3 6.5v11"/><path d="M14 14.2h7a3.5 3.5 0 1 0-1 2.6M14.8 7.5h5"/></svg></span><a href="${D.links.behance}" target="_blank" rel="noopener">Behance</a></p><p><span class="pc-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 9h3"/></svg></span><a href="${D.links.resume}" target="_blank" rel="noopener">Résumé</a></p></div></div>`;

const PAGES = {
  cover: `<div class="nb-label"><p class="nb-k">work journal</p><p class="nb-n">Eman's notebook</p><p class="nb-s">about me, my work and the little things</p></div><p class="nb-open">open me</p>`,
  p1: T("about me") + fg
    + (photo ? drag("me", 50, 60, 7, 5, pol('<img src="' + photo + '" alt="">', "spotted in Cairo"), "", "A polaroid of Eman you can move") : "") + drag("daisy", 8, 74, 3.6, -12, ST.daisy),
  p2: T("in a few words") + P("After college I got lost for a while, jumping from one tech field to another. What brought me back was people: their feelings, their frustrations, and the small things that make a day easier.")
    + tags + '<div class="bk-index fg-q"><i class="pin"></i><p class="bk-big">Who are we solving this for, and what problem are we actually trying to solve?</p></div>',
  p3: T("where I've worked") + '<p class="bk-cap tk-hint">click a ticket to see what I did there</p>' + JOBS.map(stub).join(""),
  p4: drag("stEG", 14, 22, 5, -12, ART.stEG, "ink") + drag("stSA", 40, 46, 6.6, 6, ART.stSA, "ink") + drag("stAE", 18, 68, 6, -7, ART.stAE, "ink"),
  p5: T("my toolbox") + '<p class="bk-cap tk-hint">to design with</p>' + packets(TOOLS.slice(0, 6)),
  p6: '<p class="bk-cap tk-hint sp-sub">to think and build with</p>' + packets(TOOLS.slice(6)) + good,
  p7: T("say hello") + card,
  end: ``, // the last right-hand page: a plain endpaper
  back: ``,
};
// each sheet: [front (a right-hand page), back (the next left-hand page)]
const SHEETS = [["cover", "p1"], ["p2", "p3"], ["p4", "p5"], ["p6", "p7"], ["end", "back"]];
const N = SHEETS.length;
const face = (k, side, num) => `<div class="bk-face ${side} ${k === "cover" || k === "back" ? "bk-cover" : k === "end" ? "bk-paper bk-end" : "bk-paper"}">${PAGES[k]}${num ? `<span class="bk-num">${num}</span>` : ""}</div>`;

const ov = document.createElement("div");
ov.className = "bk-ov"; ov.hidden = true;
ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Eman's notebook");
ov.innerHTML = `<button class="bk-backdrop" aria-label="Close the notebook" tabindex="-1"></button>
  <div class="bk-scene" aria-hidden="true"></div>
  <p class="bk-hint" id="bkHint">pick things up and move them around · click a page to turn it</p>
  <div class="bk-stage"><div class="bk-book" id="bkBook">${SHEETS.map(([f, b], i) => `<div class="bk-sheet" data-i="${i}">${face(f, "front", i && f !== "end" ? i * 2 : 0)}${face(b, "back", b === "back" ? 0 : i * 2 + 1)}</div>`).join("")}</div></div>
  <div class="bk-bar"><button id="bkPrev" aria-label="Previous page">←</button><button id="bkNext" aria-label="Next page">→</button><span id="bkWhere">cover</span><span class="sep"></span><button id="bkClose" aria-label="Close the notebook">esc</button><span>close</span></div>`;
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
  book.classList.toggle("open", k > 0 && k < N);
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
  $("#bkWhere").textContent = k === 0 ? "cover" : k === N ? "the end" : "page " + k + " of " + (N - 1);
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


/* the postcard: click the email to copy it */
book.querySelectorAll(".pc-copy").forEach(btn => btn.addEventListener("click", async () => {
  const done = btn.nextElementSibling;
  try { await navigator.clipboard.writeText(D.email); done.textContent = "copied"; } catch { location.href = "mailto:" + D.email; }
  setTimeout(() => done.textContent = "", 1600);
}));
/* ticket stubs: click one to flip it and read what I did there */
book.querySelectorAll(".tk").forEach(t => t.addEventListener("click", () => t.setAttribute("aria-pressed", t.getAttribute("aria-pressed") !== "true")));

/* the board opens the book from my photo */
window.openBook = open;
})();
