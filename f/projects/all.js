/* The all-projects page: one card per case study in case-data.js, in the homepage's "sky and sea" colours.
   A new project shows up here as soon as it is added to window.CASES. */
(() => {
  const C = window.CASES || {}, ids = Object.keys(C);
  const COLORS = [["#E3EEF5", "#1E4A66"], ["#E2F1EE", "#1F5A50"], ["#EAEAF6", "#3B3D7A"], ["#F2EEE4", "#5E4A2A"]];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  document.getElementById("apCount").textContent = ids.length + (ids.length === 1 ? " project" : " projects");
  document.getElementById("apGrid").innerHTML = ids.map((id, i) => {
    const c = C[id], [bg, ink] = COLORS[i % COLORS.length];
    const kind = String(c.kicker || "").replace(/^Case study · /, "");
    const facts = (c.facts || []).filter(([k]) => k !== "Client").slice(0, 3);
    return `<li><a class="ap-card" href="${id}.html" style="--bg:${bg};--ink:${ink}">
      <span class="ap-media"><video muted loop playsinline preload="none" data-src="${c.video || ""}"></video></span>
      <span class="ap-text">
        <span class="ap-kind">${esc(kind)}</span>
        <span class="ap-name">${esc(c.name)}</span>
        <span class="ap-story">${esc(c.title)}</span>
        <span class="ap-facts">${facts.map(([k, v]) => `<span><b>${esc(k)}</b> ${esc(v)}</span>`).join("")}</span>
        <span class="ap-go">Read the case study <svg viewBox="0 0 40 16" aria-hidden="true"><path d="M2 9c8-3 20-4 33-1M29 3l7 5-7 5"/></svg></span>
      </span></a></li>`;
  }).join("");
  // videos load and play only while they are on screen (and stay still for people who prefer less motion)
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!still) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: "120px" });
  document.querySelectorAll(".ap-media video").forEach(v => io.observe(v));
})();
