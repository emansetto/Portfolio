/* Vercel function: emails a visitor the meadow they coloured on the homepage (f/colour.js posts here).
   It sends from Eman's Gmail with an app password kept in Vercel's settings, never in the code:
     GMAIL_USER          the Gmail address it sends from
     GMAIL_APP_PASSWORD  a Google "app password" for that account
   The email's words are fixed here; a visitor can only choose where it goes and the picture.
   To keep it from being misused: only this site may call it, only a PNG under 2MB, and one email per visitor a minute. */
const nodemailer = require("nodemailer");

const recent = new Map(); // address or visitor → last send time (best effort: resets when Vercel starts a fresh copy)
const EMAIL = /^[^\s@<>()"',;:]{1,64}@[^\s@<>()"',;:]{1,190}\.[a-z]{2,24}$/i;
const allowed = o => /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(o) || /^http:\/\/localhost(:\d+)?$/i.test(o) || (!!process.env.SITE_ORIGIN && o === process.env.SITE_ORIGIN); // this site only (SITE_ORIGIN: your own domain, if you add one)

module.exports = async (req, res) => {
  const no = (code, message) => res.status(code).json({ ok: false, message });
  if (req.method !== "POST") return no(405, "Use POST");
  const origin = req.headers.origin || "";
  if (!allowed(origin)) return no(403, "Not allowed from here");
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return no(503, "Email isn't set up yet");

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const email = String(body && body.email || "").trim(), image = String(body && body.image || "");
  if (body && body.website) return res.status(200).json({ ok: true }); // a hidden field only bots fill in
  if (!EMAIL.test(email)) return no(400, "That email address doesn't look right");
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(image);
  if (!m) return no(400, "The picture is missing");
  const png = Buffer.from(m[1], "base64");
  if (png.length < 8 || png.length > 2 * 1024 * 1024 || png.readUInt32BE(0) !== 0x89504e47) return no(400, "The picture is missing");

  const who = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anon", now = Date.now();
  for (const k of [who, email.toLowerCase()]) if (now - (recent.get(k) || 0) < 60000) return no(429, "Just sent one. Try again in a minute");
  recent.set(who, now); recent.set(email.toLowerCase(), now);

  try {
    const mail = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
    await mail.sendMail({
      from: `"Eman Setto" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "The meadow you coloured",
      text: "Hi!\n\nHere's the meadow, the way you coloured it on my portfolio. Thanks for stopping by and taking a little break.\n\nEman",
      html: "<p>Hi!</p><p>Here's the meadow, the way you coloured it on my portfolio. Thanks for stopping by and taking a little break.</p><p>Eman</p>",
      attachments: [{ filename: "emans-meadow.png", content: png, contentType: "image/png" }],
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("send-desk failed:", err && err.message);
    return no(502, "It couldn't be sent right now");
  }
};
