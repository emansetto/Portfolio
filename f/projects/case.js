/* Builds one case study page from case-data.js. Each projects/<id>.html sets <body data-case="<id>">. */
(() => {
  const id = document.body.dataset.case, c = window.CASES[id];
  if (!c) return;
  const FU = "https://framerusercontent.com/";
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
  const num = i => String(i + 1).padStart(2, "0");
  const arrow = `<svg class="cs-arrow" viewBox="0 0 40 16" aria-hidden="true"><path d="M2 9c8-3 20-4 33-1M29 3l7 5-7 5"/></svg>`;
  document.title = `${c.name} · Eman Setto`;

  /* the screens beside the chapters: Mal and Agriuber swap screens as you read; the others show their video */
  const panel = c.shots
    ? `<div class="cs-screens${c.phone ? " phone" : ""}">${c.shots.map((s, i) => `<img src="${FU + s}" alt="" data-shot="${i}" loading="${i ? "lazy" : "eager"}">`).join("")}</div>
       <p class="cs-cap"><span id="csCap">${esc(c.captions[0])}</span><span id="csCount">01 / ${num(c.chapters.length - 1)}</span></p>`
    : `<div class="cs-screens video"><video muted loop playsinline autoplay preload="metadata" src="${c.video}" aria-label="${esc(c.name)} walkthrough video"></video></div>`;

  const chapter = (ch, i) => `<article class="cs-ch" data-step="${i}">
      <p class="cs-n"><b>${num(i)}</b>${esc(ch.label)}</p>
      ${ch.quote ? `<blockquote>${esc(ch.quote)}</blockquote>` : `<h3>${esc(ch.title)}</h3>`}
      ${ch.avoid ? `<p class="cs-avoid"><span>${esc(ch.avoid[0])}</span><s>${esc(ch.avoid[1])}</s></p>` : ""}
      ${ch.body ? `<p>${esc(ch.body)}</p>` : ""}
      ${ch.bullets ? `<ul>${ch.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
      ${ch.tag ? `<p class="cs-tag">${esc(ch.tag)}</p>` : ""}
    </article>`;

  const flow = c.flow ? `<ol class="cs-flow">${c.flow.steps.map((s, i) => `<li>${esc(s)}</li>${i < c.flow.steps.length - 1 ? `<li class="a" aria-hidden="true">${arrow}</li>` : ""}`).join("")}</ol>` : "";

  document.getElementById("case").innerHTML = `
    <header class="cs-hero">
      <p class="cs-kicker">${esc(c.kicker)}</p>
      <h1>${esc(c.title)}</h1>
      <p class="cs-intro">${esc(c.intro)}</p>
      <dl class="cs-facts">${c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <figure class="cs-film"><span class="tape" aria-hidden="true"></span><video muted loop playsinline autoplay preload="metadata" src="${c.video}" aria-label="${esc(c.name)} walkthrough video"></video></figure>
    </header>

    <section class="cs-story" aria-label="The story">
      <div class="cs-side">${panel}</div>
      <div class="cs-chs">${c.chapters.map(chapter).join("")}</div>
    </section>

    ${c.outcome ? `<section class="cs-block cs-outcome"><p class="cs-label">${esc(c.outcome.label)}</p><h2>${esc(c.outcome.title)}</h2>
      <dl class="cs-stats">${c.outcome.stats.map(([n, l]) => `<div><dt>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join("")}</dl>${flow}</section>` : ""}

    ${c.flow && c.flow.title ? `<section class="cs-block">${flow}<p class="cs-label">${esc(c.flow.label)}</p><h2>${esc(c.flow.title)}</h2>
      ${c.flow.img ? `<figure class="cs-shot"><img src="${FU + c.flow.img}" alt="" loading="lazy"></figure>` : ""}</section>` : ""}

    ${c.explore ? `<section class="cs-block"><p class="cs-label">Design exploration</p><h2>${esc(c.explore.title)}</h2>
      <figure class="cs-shot"><img src="${FU + c.explore.img}" alt="" loading="lazy"></figure>
      <div class="cs-notes">
        <div class="cs-note blue"><span class="tape" aria-hidden="true"></span><p class="cs-label">Why</p><h3>${esc(c.explore.why[0])}</h3><p>${esc(c.explore.why[1])}</p></div>
        <div class="cs-note peach"><span class="tape" aria-hidden="true"></span><p class="cs-label">Trade-off · open decision</p><h3>${esc(c.explore.trade[0])}</h3><p>${esc(c.explore.trade[1])}</p></div>
      </div></section>` : ""}

    <section class="cs-block"><h2>${esc(c.principlesTitle)}</h2>
      <ol class="cs-princ">${c.principles.map(([h, b], i) => `<li><b>${num(i)}</b><h3>${esc(h)}</h3><p>${esc(b)}</p></li>`).join("")}</ol>
      ${c.note ? `<p class="cs-end"><b>${esc(c.note[0])}</b> — ${esc(c.note[1])}</p>` : ""}</section>

    <a class="cs-next" href="${c.next[0]}.html"><span>Next case study</span><strong>${esc(c.next[1])} ${arrow}</strong></a>`;

  /* the chapter in the middle of the screen is the bright one, and the screens follow it */
  const chs = [...document.querySelectorAll(".cs-ch")], imgs = [...document.querySelectorAll("[data-shot]")];
  const cap = document.getElementById("csCap"), count = document.getElementById("csCount");
  let active = -1;
  const show = i => {
    if (i === active) return; active = i;
    chs.forEach((el, k) => el.classList.toggle("on", k === i));
    if (c.shots) { imgs.forEach((im, k) => im.classList.toggle("on", k === c.stepShot[i])); cap.textContent = c.captions[i]; count.textContent = `${num(i)} / ${num(c.chapters.length - 1)}`; }
  };
  const pick = () => { const mid = innerHeight / 2; let best = 0, d = 1e9;
    chs.forEach((el, k) => { const r = el.getBoundingClientRect(), dd = Math.abs(r.top + r.height / 2 - mid); if (dd < d) { d = dd; best = k; } }); show(best); };
  addEventListener("scroll", pick, { passive: true }); addEventListener("resize", pick); pick();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll("video").forEach(v => { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
})();
