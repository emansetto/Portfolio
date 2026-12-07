/* Colour the meadow: a wildflower line drawing where every closed shape is its own path.
   Pick a colour and click a shape to fill it. The rainbow swatch fills each shape with the colour it has in real life
   (kept on the shape as data-c). Save downloads the picture; the email box sends it to the visitor (api/send-desk.js). */
(() => {
  const lines = document.getElementById("clLines");
  if (!lines) return;
  const PAPER = "#FFFDF7", W = 1600, H = 1000, SHAPES = ".cl-shapes > *, .cl-sky";
  const shapes = [...lines.querySelectorAll(SHAPES)];
  let colour = "true", erasing = false, filled = false;

  const pick = (list, btn) => list.forEach(b => b.setAttribute("aria-checked", b === btn ? "true" : "false"));
  const swatches = [...document.querySelectorAll(".cl-sw")];
  const eraser = document.getElementById("clEraser");
  const setEraser = on => { erasing = on; eraser.setAttribute("aria-pressed", on); lines.classList.toggle("erasing", on); };
  swatches.forEach(b => b.addEventListener("click", () => {
    colour = b.classList.contains("cl-true") ? "true" : getComputedStyle(b).getPropertyValue("--c").trim();
    pick(swatches, b); setEraser(false);
  }));
  eraser.addEventListener("click", () => setEraser(!erasing));

  // one click fills the whole shape
  lines.addEventListener("click", e => {
    const el = e.target.closest(SHAPES);
    if (!el) return;
    if (erasing) { el.style.fill = ""; return; }
    el.style.fill = colour === "true" ? el.dataset.c : colour; filled = true;
  });
  document.getElementById("clClear").addEventListener("click", () => { shapes.forEach(el => el.style.fill = ""); filled = false; });

  // the finished picture as a PNG: the drawing with its fills, on paper
  const picture = async () => {
    const out = document.createElement("canvas"); out.width = W; out.height = H;
    const o = out.getContext("2d");
    o.fillStyle = PAPER; o.fillRect(0, 0, W, H);
    const svg = lines.cloneNode(true);
    svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const twins = svg.querySelectorAll(SHAPES);
    shapes.forEach((el, i) => { twins[i].removeAttribute("style"); if (el.style.fill) twins[i].setAttribute("fill", el.style.fill); });
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode().catch(() => {});
    o.drawImage(img, 0, 0, W, H);
    o.fillStyle = "#6B5A48"; o.font = "600 26px 'Inter Tight', sans-serif"; o.textAlign = "right";
    o.fillText(filled ? "Eman's meadow, coloured by you" : "Eman's meadow", W - 40, 50);
    return new Promise(res => out.toBlob(res, "image/png"));
  };
  const note = document.getElementById("clNote");
  const say = t => { note.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => note.textContent = "", 4000); };

  // save: download it
  document.getElementById("clSave").addEventListener("click", async () => {
    const b = await picture(); const a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "emans-meadow.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    say("Saved to your downloads");
  });

  // send it to yourself: the picture goes to api/send-desk.js, which emails it from Eman's Gmail.
  // Where that isn't available (opened locally, or email not set up yet) the device's share menu opens instead, or the picture is copied.
  const form = document.getElementById("clMail"), field = document.getElementById("clEmail"), sendBtn = form.querySelector(".cl-send");
  const fallback = async b => {
    const file = new File([b], "emans-meadow.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "Eman's meadow" }); return; } catch (err) { if (err.name === "AbortError") return; }
    }
    try { await navigator.clipboard.write([new ClipboardItem({ "image/png": b })]); say("Email isn't available here, so the picture was copied. Paste it into an email to yourself"); }
    catch { say("Email isn't available here. Use Save instead"); }
  };
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!field.checkValidity()) { field.setAttribute("aria-invalid", "true"); say("That email address doesn't look right"); field.focus(); return; }
    field.removeAttribute("aria-invalid"); sendBtn.disabled = true; sendBtn.textContent = "Sending…";
    const b = await picture();
    const image = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
    try {
      const res = await fetch("/api/send-desk", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: field.value.trim(), image, website: form.elements.website.value }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) { say("Sent. Check your inbox"); form.reset(); }
      else if (res.status === 400 || res.status === 429) say(data.message || "It couldn't be sent");
      else await fallback(b);
    } catch { await fallback(b); }
    sendBtn.disabled = false; sendBtn.textContent = "Send";
  });

  // the pop-up: opened from the paint icon in the dock; Escape, the cross or a click outside closes it
  const pop = document.getElementById("clPop"), open = document.getElementById("dkPaint");
  let from = null;
  const close = () => {
    pop.classList.remove("on"); window.__smoother && window.__smoother.paused(false); document.documentElement.classList.remove("cl-open");
    setTimeout(() => { if (!pop.classList.contains("on")) pop.hidden = true; }, 350);
    from && from.focus();
  };
  if (open) open.addEventListener("click", () => {
    from = open; pop.hidden = false;
    // sit just above the dock and grow out of the paint icon
    const dock = open.closest(".dock"), panel = pop.querySelector(".colour");
    const above = dock ? innerHeight - dock.getBoundingClientRect().top + 12 : 0; // the dock can be slid away (page end, phones)
    pop.style.setProperty("--pb", Math.round(above > 40 && above < innerHeight / 2 ? above : 16) + "px");
    const ib = open.getBoundingClientRect(), left = (innerWidth - panel.offsetWidth) / 2; // offsetWidth ignores the opening scale
    panel.style.setProperty("--ox", Math.round(ib.left + ib.width / 2 - left) + "px"); window.__smoother && window.__smoother.paused(true); document.documentElement.classList.add("cl-open");
    requestAnimationFrame(() => pop.classList.add("on"));
    setTimeout(() => pop.querySelector('.cl-sw[aria-checked="true"]').focus(), 60);
  });
  pop.querySelectorAll("[data-close]").forEach(x => x.addEventListener("click", close));
  pop.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return; // keep Tab inside the pop-up
    const f = [...pop.querySelectorAll("button:not([disabled]), input:not([tabindex='-1'])")].filter(x => x.offsetParent);
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
})();
