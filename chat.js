// Chat assistant: a button at the bottom left of every page that answers visitors
// automatically with the ready replies in chat.json (edited in the admin panel).
// No outside service and no AI: a typed question is matched to the closest reply by its words.
// app.js adds this file after the page has loaded and passes the settings below.
{
const cfg = document.currentScript.dataset;               // endpoint, whatsapp, preview
const root = new URL(".", document.currentScript.src);    // works on the "Page not found" page too
const PHONE = "+" + cfg.whatsapp;
const KEY = "pragathi-chat";                              // this visit's messages, kept in this tab only

const PAGES = {
  "index.html": "Home", "about.html": "About Us", "careers.html": "Careers", "contact.html": "Send an enquiry",
  "property-advisory.html": "Property Advisory", "property-management.html": "Property Management",
  "resale-rental.html": "Resale and Rental", "construction-interiors.html": "Construction and Interiors",
  "legal-verification.html": "Legal Verification", "loans.html": "Financial Advisory"
};
const LINKS = {
  whatsapp: ["WhatsApp us", `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent("Hello Pragathi Proptech, I have a question.")}`],
  call: ["Call us", `tel:${PHONE}`],
  map: ["Get directions", "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("Akshyam Towers, 24 Madambakkam Main Road, Rajakilpakkam, Chennai 600073")]
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const icon = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

// ---- Matching a typed question to a reply -------------------------------
const words = s => String(s ?? "").toLowerCase().normalize("NFKC").replace(/['’]/g, "").match(/[\p{L}\p{M}\p{N}]+/gu) || [];
const stem = w => w.length > 3 ? w.replace(/ies$/, "y").replace(/([^s])s$/, "$1") : w;
// One typing slip is allowed in words of five letters or more: a wrong, missing, extra or swapped letter.
const near = (a, b) => {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
};
const prepare = item => ({
  ...item,
  exact: words(item.question).join(" "),
  keys: [...new Set(String(item.words ?? "").split(/[,\n]/).map(k => words(k).map(stem).join(" ")))].filter(Boolean).map(k => k.split(" "))
});
// These say what the property is, not what the visitor wants, so on their own they count for little.
const KINDS = new Set(["plot", "land", "villa", "apartment", "flat", "home", "house"]);
// Longer phrases count for more ("house for rent" beats "house").
const score = (item, said) => item.keys.reduce((sum, key) => {
  let best = 0;
  for (let i = 0; i + key.length <= said.length; i++) {
    if (key.every((k, j) => k === said[i + j])) { best = key.length ** 2; break; }
    if (key.every((k, j) => near(k, said[i + j]))) best = key.length ** 2 * 0.8;
  }
  return sum + (key.length === 1 && KINDS.has(key[0]) ? best * 0.3 : best);
}, 0);
const find = (items, text) => {
  const said = words(text);
  const same = items.find(i => i.exact && i.exact === said.join(" "));
  if (same) return [same];
  const stems = said.map(stem);
  return items.map(i => [i, score(i, stems)]).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1])
    .filter((r, _, all) => r[1] >= all[0][1] * 0.5).map(r => r[0]);
};

// ---- Button and window --------------------------------------------------
const build = data => {
  const items = data.items.filter(i => i && i.question && i.answer).map(prepare);
  const first = items.filter(i => i.first);
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let topic = "", log = [];
  try { ({ topic = "", log = [] } = JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch { /* start afresh */ }
  if (!Array.isArray(log)) log = [];
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ topic, log: log.slice(-40) })); } catch { /* private mode */ } };

  const open = el("button", "cbtn");
  open.type = "button";
  open.setAttribute("aria-expanded", "false");
  open.setAttribute("aria-controls", "chat");
  open.innerHTML = icon("M21 11.5a8.4 8.4 0 0 1-8.5 8.3 8.9 8.9 0 0 1-3.8-.9L3 20.5l1.7-5a8 8 0 0 1-.9-4A8.4 8.4 0 0 1 12.4 3.2 8.4 8.4 0 0 1 21 11.5zM8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01") + "<span>Ask us</span>";

  const box = el("section", "chat");
  box.id = "chat"; box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-labelledby", "chatTitle");
  box.setAttribute("data-lenis-prevent", ""); // the wheel scrolls the chat, not the page behind it
  box.innerHTML = `<div class="chead"><img src="${new URL("img/mark.png", root)}" alt="" width="34" height="34"><div><h2 id="chatTitle" tabindex="-1">Ask Pragathi</h2><p>Automatic assistant</p></div>
    <button type="button" class="cx" aria-label="Close chat">${icon("M6 6l12 12M18 6L6 18")}</button></div>
    <div class="clog" role="log" aria-label="Chat messages" tabindex="0"></div>
    <form class="cask" autocomplete="off"><input type="text" aria-label="Type your question" placeholder="Type your question" maxlength="300" enterkeyhint="send"><button type="submit" aria-label="Send">${icon("M4 12h15M13 6l6 6-6 6")}</button></form>`;
  document.body.append(open, box);
  const list = box.querySelector(".clog"), ask = box.querySelector(".cask"), input = ask.querySelector("input");

  const button = name => {
    if (name === "callback") {
      const b = el("button", "cgo", "Ask for a call back");
      b.type = "button";
      b.addEventListener("click", callback);
      return b;
    }
    const [label, href] = LINKS[name] || (PAGES[name] ? [PAGES[name], new URL(name, root).href] : []);
    if (!href) return null;
    const a = el("a", "cgo", label);
    a.href = href;
    if (/^https:/.test(href) && LINKS[name]) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  };
  const chips = questions => {
    const row = el("div", "cchips");
    questions.forEach(q => {
      const b = el("button", "cchip", q);
      b.type = "button";
      b.addEventListener("click", () => { input.value = ""; say(q); });
      row.append(b);
    });
    return row;
  };
  // m = { you: true, text } or { text, buttons: [...], ask: [...] }
  const draw = m => {
    const row = el("div", m.you ? "cmsg you" : "cmsg");
    row.append(el("span", "cvh", m.you ? "You: " : "Assistant: "), el("p", "", m.text));
    const links = (m.buttons || []).map(button).filter(Boolean);
    if (links.length) { const d = el("div", "cgos"); d.append(...links); row.append(d); }
    if (m.ask?.length) row.append(chips(m.ask));
    list.append(row);
    return row;
  };
  // Show the newest question at the top, so a long reply is read from its start.
  const toView = row => list.scrollTo({ top: row.offsetTop - 12, behavior: smooth ? "smooth" : "auto" });
  const add = m => { log.push(m); save(); return draw(m); };

  const say = text => {
    const mine = add({ you: true, text });
    const [hit, ...more] = find(items, text);
    if (hit) {
      if (hit.topic) topic = hit.topic;
      const chat = !hit.buttons?.length; // a greeting: offer the first questions again
      add({ text: hit.answer, buttons: hit.buttons, ask: chat ? first.map(i => i.question) : more.filter(i => i.buttons?.length).slice(0, 2).map(i => i.question) });
    } else {
      const english = /\p{Script=Tamil}|\p{Script=Devanagari}/u.test(text) ? " For now I can only reply to questions typed in English." : "";
      add({ text: data.no_match + english, buttons: ["callback", "whatsapp", "call", "contact.html"] });
    }
    toView(mine);
  };

  // ---- Call back: goes to the same Google Sheet as the enquiry forms ----
  function callback() {
    list.querySelector(".cback")?.closest(".cmsg").remove();
    const row = el("div", "cmsg");
    row.innerHTML = `<span class="cvh">Assistant: </span><form class="cback" novalidate><p>Leave your name and number. They are sent to our team only when you press Send.</p>
      <label for="cbName">Name</label><input id="cbName" name="name" autocomplete="name" maxlength="80">
      <label for="cbPhone">Phone</label><input id="cbPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20">
      <label for="cbNote">What is it about? (optional)</label><input id="cbNote" name="note" maxlength="300">
      <label class="ctick" for="cbOk"><input id="cbOk" type="checkbox"><span>I agree to be contacted about this enquiry.</span></label>
      <p class="cerr" role="alert"></p>
      <div class="cgos"><button type="submit" class="cgo csend">Send</button><button type="button" class="cgo cno">Cancel</button></div></form>`;
    list.append(row);
    const f = row.querySelector("form"), err = f.querySelector(".cerr"), send = f.querySelector(".csend");
    const [name, phone, note, ok] = ["cbName", "cbPhone", "cbNote", "cbOk"].map(i => f.querySelector("#" + i));
    const done = m => { row.remove(); toView(add(m)); list.focus({ preventScroll: true }); };
    f.querySelector(".cno").addEventListener("click", () => done({ text: "No problem, nothing was sent. What else would you like to know?", ask: first.map(i => i.question) }));
    f.addEventListener("input", e => { e.target.removeAttribute("aria-invalid"); err.textContent = ""; });
    f.addEventListener("submit", async e => {
      e.preventDefault();
      const digits = phone.value.replace(/\D/g, "").length;
      const bad = !name.value.trim() ? [name, "Please enter your name."]
        : digits < 10 || digits > 15 ? [phone, "Please enter your full phone number."]
        : !ok.checked ? [ok, "Please tick the box so we may contact you."] : null;
      [name, phone, ok].forEach(i => i.removeAttribute("aria-invalid"));
      err.textContent = bad ? bad[1] : "";
      if (bad) { bad[0].setAttribute("aria-invalid", "true"); bad[0].focus(); return; }
      if (cfg.preview || !cfg.endpoint) { err.textContent = "This is a preview, so nothing was sent."; return; }
      send.disabled = true; send.textContent = "Sending…";
      try {
        await fetch(cfg.endpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams({
          name: name.value.trim(), phone: phone.value.trim(), topic: topic || "Something else", consent: "yes",
          message: `Call back asked for in the website chat.${note.value.trim() ? " " + note.value.trim() : ""}`
        }) });
        done({ text: "Thank you. Your request has been sent and our team will call you back. We are open Wednesday to Monday, 10:00 AM to 7:00 PM." });
      } catch {
        err.textContent = "Sorry, it could not be sent. Please try again, or call or WhatsApp us.";
        send.disabled = false; send.textContent = "Send";
      }
    });
    toView(row);
    name.focus({ preventScroll: true });
  }

  // ---- Open and close ---------------------------------------------------
  const show = on => {
    box.hidden = !on;
    open.setAttribute("aria-expanded", on);
    document.documentElement.classList.toggle("chaton", on);
    if (!on) { open.focus({ preventScroll: true }); return; }
    if (!list.childElementCount) {
      if (log.length) { log.forEach(draw); list.scrollTop = list.scrollHeight; }
      else add({ text: data.greeting, ask: first.map(i => i.question) });
    }
    // On touch screens don't throw the keyboard up over the questions.
    (matchMedia("(hover: hover)").matches ? input : box.querySelector("h2")).focus({ preventScroll: true });
  };
  open.addEventListener("click", () => show(box.hidden));
  box.querySelector(".cx").addEventListener("click", () => show(false));
  box.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); show(false); } });
  ask.addEventListener("submit", e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    say(text);
  });
  // Phones: keep the window above the on-screen keyboard.
  const vv = window.visualViewport;
  const fit = () => {
    const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
    box.style.setProperty("--kb", (vv.scale > 1.01 ? 0 : kb) + "px");
  };
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
};

const css = document.createElement("link");
css.rel = "stylesheet"; css.href = new URL("chat.css", root);
const styled = new Promise((ok, no) => { css.onload = ok; css.onerror = no; });
document.head.append(css);
Promise.all([fetch(new URL("chat.json", root), { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), styled])
  .then(([data]) => { if (data.on !== false && Array.isArray(data.items)) build(data); })
  .catch(() => {}); // without its replies the button simply doesn't appear
}
