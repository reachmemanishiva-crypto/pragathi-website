{
// ---- Settings ---------------------------------------------------------
// Paste your Google Apps Script web app URL (ends in /exec) between the quotes
// to send every enquiry to your Google Sheet. See README.md.
// Left empty, the form falls back to Netlify Forms (only works on Netlify).
const ENQUIRY_ENDPOINT = "https://script.google.com/macros/s/AKfycbzn9YkDUMSoBCjSfPfbI_kUKtiP-2oeJ3RJOzo5Y6o4V_l9PLF5QqR64hChSr30LTl7GQ/exec";

// Home banner wallpaper. Leave empty for the animated hexagon wallpaper, or put
// your own image in the img folder and write its path, e.g. "img/hero-wallpaper.jpg".
// The animated hexagons then play softly over your image.
const HERO_WALLPAPER = "";

// Property Light YouTube channel link for the "Visit channel" button,
// e.g. "https://www.youtube.com/@yourchannel". Empty = a YouTube search.
const YOUTUBE_CHANNEL = "";

// ---- Menu: edit here and it changes on every page -----------------------
const MENU = [
  ["home", "Home", "index.html"],
  ["about", "About Us", "about.html"],
  ["services", "Our Services", null, [
    ["advisory", "Property Advisory", "property-advisory.html"],
    ["management", "Property Management", "property-management.html"],
    ["resale", "Resale and Rental", "resale-rental.html"],
    ["build", "Construction and Interiors", "construction-interiors.html"],
    ["legal", "Legal Verification", "legal-verification.html"],
    ["loans", "Financial Advisory", "loans.html"]
  ]],
  ["careers", "Careers", "careers.html"],
  ["contact", "Contact Us", "contact.html"]
];

// Admin invite and password links land on the home page; send them to /admin/.
if (/(invite|recovery|confirmation|email_change)_token=/.test(location.hash)) location.replace("/admin/" + location.hash);

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const page = document.body.dataset.page || "home";
const listOf = d => Array.isArray(d) ? d : (d && Array.isArray(d.items) ? d.items : []);
const safeWall = u => /^[\w\-./]+\.(jpe?g|png|webp)$/i.test(u || "");

// ---- Header and footer --------------------------------------------------
const logo = '<img src="img/logo-dark.png" alt="Pragathi Proptech" width="144" height="30">';
const cur = k => k === page ? ' aria-current="page"' : "";
const item = ([k, label, href, sub]) => sub
  ? `<li class="dd${sub.some(s => s[0] === page) ? " on" : ""}"><button type="button" class="ddb" aria-expanded="false" aria-controls="sub-${k}">${label}<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button><ul class="sub" id="sub-${k}">${sub.map(s => `<li><a href="${s[2]}"${cur(s[0])}>${s[1]}</a></li>`).join("")}</ul></li>`
  : `<li><a href="${href}"${cur(k)}${k === "contact" ? ' class="cta"' : ""}>${label}</a></li>`;

const hdr = $("hdr");
hdr.innerHTML = `<div class="wrap">
  <a class="brand" href="index.html" aria-label="Pragathi Proptech, home">${logo}<span class="bsub">Proptech<br>Private Limited</span></a>
  <button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2"/></svg></button>
  <nav aria-label="Main"><ul id="menu">${MENU.map(item).join("")}</ul></nav>
</div>`;

$("burger").addEventListener("click", e => {
  const open = hdr.classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", open);
});
hdr.querySelectorAll(".ddb").forEach(b => b.addEventListener("click", () => {
  const open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", open);
  b.parentElement.classList.toggle("show", open);
}));
document.addEventListener("click", e => {
  if (!e.target.closest(".dd")) hdr.querySelectorAll(".dd.show").forEach(d => { d.classList.remove("show"); d.querySelector(".ddb").setAttribute("aria-expanded", "false"); });
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") hdr.querySelectorAll(".dd.show").forEach(d => { d.classList.remove("show"); d.querySelector(".ddb").setAttribute("aria-expanded", "false"); d.querySelector(".ddb").focus(); });
});

const ftr = $("ftr");
if (ftr) ftr.innerHTML = `<div class="wrap">
  <div><a class="brand" href="index.html">${logo}<span class="bsub">Proptech<br>Private Limited</span></a></div>
  <ul class="flinks">${MENU.flatMap(m => m[3] || [m]).map(m => `<li><a href="${m[2]}">${m[1]}</a></li>`).join("")}</ul>
  <p class="fcontact"><span class="ci a">Akshyam Towers, 24, 3rd Floor, Madambakkam Main Road, Rajakilpakkam, Chennai - 600073</span><a class="ci p" href="tel:+918838313233">+91 8838313233</a><a class="ci e" href="mailto:pragathiproptech@gmail.com">pragathiproptech@gmail.com</a></p>
  <p class="copy">© ${new Date().getFullYear()} Pragathi Proptech Private Limited. All rights reserved.</p>
</div>`;

// ---- Motion: header state, scroll progress, scroll reveals --------------
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const prog = document.createElement("div");
prog.className = "prog"; hdr.appendChild(prog);
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    hdr.classList.toggle("scrolled", scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  });
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const REVEAL = "main h2, main .lede, main .note, .svc, .big, .steps li, .member, .tile, .plshow, .pltopics li, .job, .facts, .mv article, .details, .checks li, .faq details, .callout, .quote, .fmsg, form, .about p, .ctaband .wrap > *";
let revealer = null;
if (!reduce && "IntersectionObserver" in window) {
  document.documentElement.classList.add("anim");
  revealer = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); revealer.unobserve(en.target); }
  }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
}
const reveal = root => {
  if (!revealer) return;
  root.querySelectorAll(REVEAL).forEach(el => {
    if (el.classList.contains("rv") || el.closest(".hero, .phero")) return;
    const sibs = [...el.parentElement.children].filter(x => x.matches(REVEAL));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 80 + "ms");
    el.classList.add("rv");
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) setTimeout(() => el.classList.add("in"), 30);
    else revealer.observe(el);
  });
};
reveal(document);

// ---- Home services: a fan of cards on wide screens, a swipe row on phones --
const fanEl = document.getElementById("fan");
if (fanEl) {
  const cards = [...fanEl.children], info = document.getElementById("fanInfo");
  const wide = matchMedia("(min-width: 960px)");
  // One line of details per card, stacked in the same spot so nothing jumps.
  const lines = cards.map(li => {
    const link = li.querySelector("a"), title = li.querySelector("h3").textContent;
    const line = document.createElement("div");
    line.className = "fline";
    line.append(li.querySelector("svg").cloneNode(true));
    const text = document.createElement("p"), name = document.createElement("strong");
    name.textContent = title;
    text.append(name, " ", li.querySelector("p").textContent);
    const more = document.createElement("a");
    more.className = "btn pri"; more.href = link.getAttribute("href");
    more.textContent = "Explore"; more.setAttribute("aria-label", `Explore ${title}`);
    line.append(text, more);
    return line;
  });
  const dots = document.createElement("div");
  dots.className = "fdots"; dots.setAttribute("aria-hidden", "true");
  dots.append(...cards.map(() => document.createElement("i")));
  info.append(...lines, dots);

  let on = -1, timer;
  const show = i => {
    clearTimeout(timer);
    if (i === on) return;
    on = i;
    [cards, lines, [...dots.children]].forEach(set => set.forEach((el, k) => el.classList.toggle("on", k === i)));
  };
  show(0);
  cards.forEach((li, i) => {
    // A short pause, so crossing the fan to reach the button doesn't flick through every card.
    li.addEventListener("pointerenter", e => { if (wide.matches && e.pointerType === "mouse") { clearTimeout(timer); timer = setTimeout(show, 90, i); } });
    li.addEventListener("pointerleave", () => clearTimeout(timer));
    li.addEventListener("focusin", () => { if (li.querySelector("a").matches(":focus-visible")) show(i); });
    // On a wide touch screen the first tap picks the card and the second opens it.
    li.addEventListener("click", e => { if (wide.matches && e.pointerType === "touch" && i !== on) { e.preventDefault(); show(i); } });
  });
  fanEl.addEventListener("scroll", () => {
    const max = fanEl.scrollWidth - fanEl.clientWidth;
    if (!wide.matches && max > 0) show(Math.max(0, Math.min(cards.length - 1, Math.round(fanEl.scrollLeft / max * (cards.length - 1)))));
  }, { passive: true });
  // The cards start as one stack and fan out when the section comes into view.
  if (!reduce && "IntersectionObserver" in window) {
    fanEl.classList.add("shut");
    const opener = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { fanEl.classList.remove("shut"); opener.disconnect(); }
    }, { threshold: 0.3 });
    opener.observe(fanEl);
  }
}

// ---- Smooth scrolling (Lenis) and gentle parallax -----------------------
if (!reduce && window.Lenis) {
  try {
    const lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: { offset: -72 } }); window.__lenis = lenis;
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  } catch { /* native scrolling stays */ }
}
const para = reduce ? [] : [[".hero .copy", 0.05], [".phero svg", 0.1]]
  .map(([sel, k]) => [document.querySelector(sel), k]).filter(p => p[0]);
if (para.length) {
  let pt = false;
  addEventListener("scroll", () => {
    if (pt) return; pt = true;
    requestAnimationFrame(() => { pt = false; const y = Math.min(scrollY, 900); para.forEach(([el, k]) => el.style.translate = `0 ${(y * k).toFixed(1)}px`); });
  }, { passive: true });
}

// ---- Site settings from site.json (edited in the admin panel) ----------
const wallUrl = u => String(u || "").replace(/^\//, "");
fetch("site.json", { cache: "no-cache" }).then(r => r.json()).then(cfg => {
  const set = (el, u) => { u = wallUrl(u); if (el && safeWall(u)) { el.style.setProperty("--wall", `url("${u}")`); el.classList.add("has-wall"); } };
  set(document.querySelector(".hero"), cfg.home_banner);
  const ph = document.querySelector(".phero");
  if (ph && !ph.style.getPropertyValue("--wall")) set(ph, cfg.page_banner); // pages with their own photo keep it
  // Google reviews links and optional live-review widget (Trustindex, Elfsight, ...)
  const gUrl = u => /^https:\/\/([\w-]+\.)*(google\.[a-z.]+|goo\.gl|g\.page)\//.test(u || "");
  if (gUrl(cfg.google_reviews_url) && $("gReviews")) $("gReviews").href = cfg.google_reviews_url;
  if ($("gWrite")) { if (gUrl(cfg.google_write_review_url)) $("gWrite").href = cfg.google_write_review_url; }
  const rw = $("reviewWidget");
  if (rw && typeof cfg.reviews_widget === "string" && cfg.reviews_widget.trim()) {
    rw.hidden = false;
    rw.append(document.createRange().createContextualFragment(cfg.reviews_widget)); // scripts in the snippet run
  }
  const yt = $("ytChannel");
  if (yt && /^https:\/\/(www\.)?youtube\.com\//.test(cfg.youtube_channel || "")) yt.href = cfg.youtube_channel;
}).catch(() => {});

// ---- Home banner: animated hexagon wallpaper ----------------------------
const hero = document.querySelector(".hero");
if (hero) {
  if (safeWall(HERO_WALLPAPER)) { hero.style.setProperty("--wall", `url("${HERO_WALLPAPER}")`); hero.classList.add("has-wall"); }
  const cv = document.createElement("canvas");
  cv.className = "wall"; cv.setAttribute("aria-hidden", "true");
  hero.prepend(cv);
  const ctx = cv.getContext("2d");
  const R = 28, HW = Math.sqrt(3) * R;
  let W = 0, H = 0, cells = [], sparks = [], ptr = null, run = false;
  const corner = [...Array(6)].map((_, i) => [Math.cos(Math.PI / 180 * (60 * i - 30)), Math.sin(Math.PI / 180 * (60 * i - 30))]);
  const size = () => {
    const dpr = Math.min(innerWidth < 760 ? 1.5 : 2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cells = [];
    for (let r = -1, y = 0; y < H + R * 2; r++, y = r * R * 1.5)
      for (let x = (r & 1) ? HW / 2 : 0; x < W + HW; x += HW) cells.push([x, y]);
    sparks = [...Array(Math.round(W / (innerWidth < 760 ? 45 : 30)))].map(() => [Math.random() * W, Math.random() * H, 0.4 + Math.random() * 1.4, Math.random() * 6.28]);
  };
  const draw = t => {
    ctx.clearRect(0, 0, W, H);
    const sx = W * (0.62 + 0.3 * Math.sin(t * 0.00011)), sy = H * (0.45 + 0.35 * Math.cos(t * 0.00017));
    for (const [x, y] of cells) {
      const d = Math.hypot(x - sx, y - sy);
      let v = 0.5 + 0.5 * Math.sin(d * 0.016 - t * 0.0014);
      v = v * v * v * 0.6;
      if (ptr) v += Math.max(0, 1 - Math.hypot(x - ptr[0], y - ptr[1]) / 170) * 0.9;
      v *= 0.3 + 0.7 * (x / W);
      ctx.beginPath();
      corner.forEach(([cx, cy], i) => ctx[i ? "lineTo" : "moveTo"](x + cx * (R - 2), y + cy * (R - 2)));
      ctx.closePath();
      if (v > 0.35) { ctx.fillStyle = `rgba(14,133,126,${((v - 0.35) * 0.32).toFixed(3)})`; ctx.fill(); }
      ctx.strokeStyle = `rgba(79,209,197,${(0.045 + v * 0.3).toFixed(3)})`;
      ctx.lineWidth = 1; ctx.stroke();
    }
    for (const p of sparks) {
      p[1] -= p[2] * 0.25; p[0] += Math.sin(t * 0.001 + p[3]) * 0.15;
      if (p[1] < -4) { p[1] = H + 4; p[0] = Math.random() * W; }
      ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, 6.283);
      ctx.fillStyle = `rgba(230,191,85,${(0.25 + 0.35 * Math.sin(t * 0.002 + p[3]) ** 2).toFixed(3)})`; ctx.fill();
    }
  };
  const slow = matchMedia("(max-width: 760px)").matches; let last = 0;
  const loop = t => { if (!run) return; if (!slow || t - last > 32) { draw(t); last = t; } requestAnimationFrame(loop); };
  const start = () => { if (run || reduce) return; run = true; requestAnimationFrame(loop); };
  const stop = () => { run = false; };
  const heroSize = new ResizeObserver(() => { size(); draw(performance.now()); });
  heroSize.observe(hero);
  if (!reduce) {
    const heroSeen = new IntersectionObserver(es => es[0].isIntersecting && !document.hidden ? start() : stop());
    heroSeen.observe(hero);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    hero.addEventListener("pointermove", e => { const b = hero.getBoundingClientRect(); ptr = [e.clientX - b.left, e.clientY - b.top]; });
    hero.addEventListener("pointerleave", () => { ptr = null; });
  }
}

// ---- Lists from JSON files (awards.json, jobs.json) ---------------------
const load = (file, el, render, empty, limit, after) => {
  if (!el) return;
  fetch(file, { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(items => {
      let rows = listOf(items).filter(a => a && (a.title || a.name));
      rows.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
      if (limit) rows = rows.slice(0, limit);
      el.innerHTML = rows.length ? rows.map(render).join("") : `<p class="aempty">${empty}</p>`;
      reveal(el);
      if (after) after(rows);
    })
    .catch(() => { el.innerHTML = `<p class="aempty">${empty}</p>`; });
};

const initials = n => String(n || "").split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join("") || "P";
const safeSrc = u => /^(https:\/\/|[\w\-./]+$)/.test(u || "") && !/^(javascript|data):/i.test(u) ? u : "";

// ---- Awards: photo + caption cards, with a full-size viewer --------------
const laurel = `<svg class="laurel" viewBox="0 0 200 160" aria-hidden="true"><defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8a"/><stop offset=".5" stop-color="#d4a62a"/><stop offset="1" stop-color="#8f6b0e"/></linearGradient></defs>
  <g fill="url(#gold)">
    ${[0,1,2,3,4,5,6].map(i => { const a = 200 - i * 17, r = 62, x = 100 + r * Math.cos(a * Math.PI / 180), y = 84 - r * Math.sin(a * Math.PI / 180); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="13" transform="rotate(${(-a + 90 + 25).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/><ellipse cx="${(200 - x).toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="13" transform="rotate(${(a - 90 - 25).toFixed(0)} ${(200 - x).toFixed(1)} ${y.toFixed(1)})"/>`; }).join("")}
    <path d="M78 52h44v10c0 16-9 27-22 29-13-2-22-13-22-29z"/><path d="M78 56h-10c0 12 6 18 12 19M122 56h10c0 12-6 18-12 19" fill="none" stroke="url(#gold)" stroke-width="4"/>
    <rect x="95" y="90" width="10" height="14"/><rect x="84" y="104" width="32" height="7" rx="2"/>
  </g></svg>`;
const awardPic = a => safeSrc(a.photo)
  ? `<img src="${esc(a.photo)}" alt="${esc(a.title)}" loading="lazy">`
  : `<div class="aph-ph">${laurel}</div>`;
// The same photo, blurred, fills the space beside a portrait or very wide picture.
const awardBg = a => safeSrc(a.photo) ? `<img class="aph-bg" src="${esc(a.photo)}" alt="" aria-hidden="true" loading="lazy">` : "";
// Tidy line breaks for any title typed in the admin: "2025 -2026" stays together as
// 2025–2026, and "Name - Company" becomes two lines instead of leaving a dash hanging.
const awardName = t => {
  const [name, ...rest] = String(t ?? "").trim().split(/\s+[-–—]\s+(?!\d)/);
  const part = x => esc(x.replace(/(\d)\s*[-–—]\s*(?=\d)/g, "$1–")).replace(/\d+–\d+/g, '<span class="anum">$&</span>');
  return part(name) + (rest.length ? `<span class="adash"> - </span><span class="atail">${part(rest.join(" - "))}</span>` : "");
};
const awardEl = $("awardList");
let awardRows = [];
// One award at a time: swipe, arrows, dots or the arrow keys. A single award gets no controls.
const awardSlider = rows => {
  if (rows.length < 2) return;
  const n = rows.length, box = awardEl.parentElement, arrow = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  box.setAttribute("role", "group"); box.setAttribute("aria-roledescription", "carousel"); box.setAttribute("aria-label", "Awards");
  awardEl.insertAdjacentHTML("afterend", `<button type="button" class="anav aprev" aria-label="Previous award">${arrow("M15 5l-7 7 7 7")}</button><div class="adots">${rows.map((a, i) => `<button type="button" aria-label="Award ${i + 1} of ${n}: ${esc(a.title)}"></button>`).join("")}</div><button type="button" class="anav anext" aria-label="Next award">${arrow("M9 5l7 7-7 7")}</button>`);
  const dots = [...box.querySelectorAll(".adots button")];
  let at = 0;
  const mark = i => { at = i; dots.forEach((d, k) => k === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")); };
  const go = i => { i = (i + n) % n; mark(i); awardEl.scrollTo({ left: i * awardEl.clientWidth, behavior: reduce ? "auto" : "smooth" }); };
  // Follow swipes once they settle, so the dots don't flicker while an arrow click is still gliding.
  let settle;
  awardEl.addEventListener("scroll", () => { clearTimeout(settle); settle = setTimeout(() => mark(Math.min(n - 1, Math.round(awardEl.scrollLeft / awardEl.clientWidth))), 90); }, { passive: true });
  box.querySelector(".aprev").addEventListener("click", () => go(at - 1));
  box.querySelector(".anext").addEventListener("click", () => go(at + 1));
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
  box.addEventListener("keydown", e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowLeft" ? -1 : 1)); } });
  mark(0);
};
load("awards.json", awardEl, (a, i) => `
  <div class="aslide"><figure class="acard" tabindex="0" role="button" aria-label="View ${esc(a.title)}" data-i="${i}">
    <div class="aph">${awardBg(a)}${awardPic(a)}</div>
    <figcaption>
      <span class="ayr">${esc(a.year)}</span>
      <h3${String(a.title).length > 40 ? ' class="along"' : ""}>${awardName(a.title)}</h3>
      ${a.by ? `<p class="by">${esc(a.by)}</p>` : ""}
      ${a.caption || a.note ? `<p class="cap">${esc(a.caption || a.note)}</p>` : ""}
    </figcaption>
  </figure></div>`, "Our awards will be listed here soon.", Number(awardEl?.dataset.limit) || 0, rows => { awardRows = rows; awardSlider(rows); });

if (awardEl) {
  const lb = document.createElement("dialog");
  lb.className = "lb";
  lb.innerHTML = `<button type="button" class="lbx" aria-label="Close">×</button><button type="button" class="lbn lbp" aria-label="Previous award">‹</button><figure><div class="lbimg"></div><figcaption><span class="ayr"></span><h3></h3><p class="by"></p><p class="cap"></p></figcaption></figure><button type="button" class="lbn lbnx" aria-label="Next award">›</button>`;
  document.body.appendChild(lb);
  let at = 0;
  const show = i => {
    at = (i + awardRows.length) % awardRows.length;
    const a = awardRows[at];
    lb.querySelector(".lbimg").innerHTML = awardPic(a);
    lb.querySelector(".ayr").textContent = a.year ?? "";
    lb.querySelector("h3").innerHTML = awardName(a.title);
    lb.querySelector(".by").textContent = a.by ?? "";
    lb.querySelector(".cap").textContent = a.caption || a.note || "";
    lb.querySelectorAll(".lbn").forEach(b => b.hidden = awardRows.length < 2);
  };
  const open = i => { if (!awardRows.length) return; show(i); try { lb.showModal(); } catch { lb.setAttribute("open", ""); } };
  awardEl.addEventListener("click", e => { const c = e.target.closest(".acard"); if (c) open(Number(c.dataset.i)); });
  awardEl.addEventListener("keydown", e => { const c = e.target.closest(".acard"); if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(Number(c.dataset.i)); } });
  lb.querySelector(".lbx").addEventListener("click", () => lb.close());
  lb.querySelector(".lbp").addEventListener("click", () => show(at - 1));
  lb.querySelector(".lbnx").addEventListener("click", () => show(at + 1));
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
}

// Team tiles: one per person in team.json (name, title, photo)
const teamHex = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6l38 22v44L50 94 12 72V28z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="40" r="13" fill="currentColor"/><path d="M26 78c3-14 13-22 24-22s21 8 24 22" fill="currentColor"/></svg>';
load("team.json", $("teamList"), m => `
  <article class="tile${m.sample ? " sample" : ""}">
    <div class="tph">${safeSrc(m.photo) ? `<img src="${esc(m.photo)}" alt="Photo of ${esc(m.name)}" loading="lazy">` : `<div class="tnone">${teamHex}<span>${esc(m.sample ? "Photo to be added" : initials(m.name))}</span></div>`}</div>
    <div class="tcap">
      <h3>${esc(m.name)}</h3>
      <p class="ttl">${esc(m.title || m.role)}</p>
    </div>
  </article>`, "Team profiles will be added soon.");

// Founder's message photo: set in the admin (Team > Founder's photo); the one in about.html shows until then
const founderPhoto = $("founderPhoto");
if (founderPhoto) fetch("team.json", { cache: "no-cache" }).then(r => r.json()).then(t => {
  if (safeSrc(t.founder_photo) && founderPhoto.getAttribute("src") !== t.founder_photo) founderPhoto.src = t.founder_photo;
}).catch(() => {});

load("jobs.json", $("jobList"), j => `
  <article class="job">
    <div><h3>${esc(j.title)}</h3><p class="by">${[j.location, j.type, j.experience].filter(Boolean).map(esc).join(" · ")}</p>${j.summary ? `<p>${esc(j.summary)}</p>` : ""}</div>
    <a class="btn pri" href="#enquiry">Apply</a>
  </article>`, "There are no openings listed right now. You can still send us your details through the contact form and we'll keep them on file.");


// ---- Brands we are associated with (brands.json) -----------------------
const brandEl = $("brandList");
if (brandEl) {
  const tile = b => {
    const inner = safeSrc(b.logo) ? `<img src="${esc(b.logo)}" alt="${esc(b.name)}" loading="lazy">` : `<span class="bn">${esc(b.name)}</span>`;
    return /^https:\/\//.test(b.link || "")
      ? `<a class="brand-t" href="${esc(b.link)}" target="_blank" rel="noopener" title="${esc(b.name)}">${inner}</a>`
      : `<div class="brand-t" title="${esc(b.name)}">${inner}</div>`;
  };
  fetch("brands.json", { cache: "no-cache" }).then(r => r.json()).then(list => {
    const rows = listOf(list).filter(b => b && b.name);
    if (!rows.length) { brandEl.innerHTML = '<p class="aempty wrap">Partner brands will be listed here soon.</p>'; return; }
    const set = rows.map(tile).join("");
    // Two copies make a seamless loop; the second is hidden from screen readers.
    brandEl.innerHTML = `<div class="mtrack" style="--n:${rows.length}"><div class="mset">${set}</div><div class="mset" aria-hidden="true">${set.replace(/<a /g, '<a tabindex="-1" ')}</div></div>`;
  }).catch(() => { brandEl.innerHTML = '<p class="aempty wrap">Partner brands will be listed here soon.</p>'; });
}

// ---- Testimonials (testimonials.json): only real client reviews -------
const tEl = $("testimonialList");
if (tEl) fetch("testimonials.json", { cache: "no-cache" }).then(r => r.json()).then(d => {
  const rows = listOf(d).filter(t => t && t.name && t.text);
  if (!rows.length) return;
  const stars = n => { n = Math.max(0, Math.min(5, Math.round(Number(n) || 5))); return `<span class="stars" aria-label="${n} out of 5 stars">${"★".repeat(n)}<span>${"★".repeat(5 - n)}</span></span>`; };
  tEl.innerHTML = rows.map(t => `<figure class="tcard">${stars(t.rating)}<blockquote>${esc(t.text)}</blockquote><figcaption><strong>${esc(t.name)}</strong>${t.source ? ` · ${esc(t.source)}` : ""}</figcaption></figure>`).join("");
  tEl.hidden = false; reveal(tEl);
}).catch(() => {});

// ---- Property Light videos (videos.json) --------------------------------
const ytId = id => /^[\w-]{11}$/.test(id || "") ? id : "";
const vidEl = $("videoList");
if ($("ytChannel") && /^https:\/\/(www\.)?youtube\.com\//.test(YOUTUBE_CHANNEL)) $("ytChannel").href = YOUTUBE_CHANNEL;
// The lead video sits on a large screen with every video in a strip below it. The strip
// moves on by itself; pointing at a video brings it up, and a click plays it.
const ytPic = (id, big) => `https://img.youtube.com/vi/${id}/${big ? "maxresdefault" : "hqdefault"}.jpg`;
const videoShow = rows => {
  const n = rows.length, many = n > 1;
  vidEl.innerHTML = `<div class="plglow" aria-hidden="true"></div>
    <div class="plstage">
      <button type="button" class="plplay"><span class="plpic"></span><span class="plcap"><span></span></span><span class="plgo" aria-hidden="true"></span></button>
      ${many && !reduce ? '<button type="button" class="plhold" aria-label="Pause the changing videos"></button>' : ""}
    </div>
    ${many ? `<div class="plstrip" data-n="${Math.min(n, 5)}">${rows.map(v => `<button type="button" class="plthumb" data-id="${v.id}" data-t="${esc(v.title)}" aria-label="Play video: ${esc(v.title)}"><span class="plth"><img src="${ytPic(v.id)}" alt="" loading="lazy"><i></i></span><span class="plt">${esc(v.title)}</span></button>`).join("")}</div>` : ""}`;
  const play = vidEl.querySelector(".plplay"), pic = vidEl.querySelector(".plpic"), glow = vidEl.querySelector(".plglow");
  const strip = vidEl.querySelector(".plstrip"), thumbs = [...vidEl.querySelectorAll(".plthumb")];
  let at = -1;
  // New picture fades in over the old one, which is then dropped.
  const layer = (box, src, fallback) => {
    const im = new Image(), old = [...box.children];
    im.alt = "";
    // YouTube answers with a tiny grey picture when a video has no large thumbnail.
    const small = () => { if (fallback && im.src !== fallback) im.src = fallback; };
    im.onerror = small;
    im.onload = () => {
      if (fallback && im.src !== fallback && im.naturalWidth < 200) return small();
      im.classList.add("on");
      setTimeout(() => old.forEach(o => o.remove()), 900);
    };
    im.src = src;
    box.append(im);
  };
  const show = i => {
    i = (i + n) % n;
    if (i === at) return;
    at = i;
    const v = rows[i];
    play.dataset.id = v.id; play.dataset.t = v.title;
    play.setAttribute("aria-label", `Play video: ${v.title}`);
    play.querySelector(".plcap span").textContent = v.title;
    layer(pic, ytPic(v.id, true), ytPic(v.id));
    layer(glow, ytPic(v.id));
    thumbs.forEach((t, k) => t.classList.toggle("on", k === i));
    if (strip && strip.scrollWidth > strip.clientWidth + 2) {
      const t = thumbs[i], left = t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2;
      if (!strip.matches(":hover, :focus-within")) strip.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    }
  };
  show(0);
  thumbs.forEach((t, i) => {
    t.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(i); });
    t.addEventListener("focus", () => { if (t.matches(":focus-visible")) show(i); });
  });
  const hold = vidEl.querySelector(".plhold");
  if (!hold) return;
  // The gold line on the active thumbnail is the timer: when it fills up, the next video comes on.
  strip.addEventListener("animationend", e => { if (e.animationName === "plfill") show(at + 1); });
  hold.addEventListener("click", () => {
    const off = vidEl.classList.toggle("held");
    hold.setAttribute("aria-label", off ? "Resume the changing videos" : "Pause the changing videos");
  });
  vidEl.classList.add("auto", "away");
  new IntersectionObserver(es => vidEl.classList.toggle("away", !es[es.length - 1].isIntersecting), { threshold: 0.35 }).observe(vidEl);
};
const videoData = vidEl ? fetch("videos.json", { cache: "no-cache" }).then(r => r.json()) : null;
const playable = list => {
  const rows = (Array.isArray(list) ? list : []).filter(v => v && v.title && ytId(v.id));
  if (!rows.length) throw new Error("no videos");
  return rows;
};
if (vidEl) videoData.then(d => videoShow(playable(listOf(d)))).catch(() => { vidEl.innerHTML = '<p class="aempty">Videos will be added soon.</p>'; });
if (vidEl) {
  const vb = document.createElement("dialog");
  vb.className = "lb vlb";
  vb.innerHTML = '<button type="button" class="lbx" aria-label="Close video">×</button><div class="vframe"></div>';
  document.body.appendChild(vb);
  const heroV = $("heroVideos");
  const busy = on => { vidEl.classList.toggle("playing", on); if (heroV) heroV.classList.toggle("playing", on); };
  vb.addEventListener("close", () => { vb.querySelector(".vframe").innerHTML = ""; busy(false); });
  vb.querySelector(".lbx").addEventListener("click", () => vb.close());
  vb.addEventListener("click", e => { if (e.target === vb) vb.close(); });
  const openVideo = e => {
    const c = e.target.closest("[data-id]"); if (!c || !ytId(c.dataset.id)) return;
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${ytId(c.dataset.id)}?autoplay=1&rel=0`;
    f.title = c.dataset.t || "Property Light video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    vb.querySelector(".vframe").replaceChildren(f);
    vb.classList.toggle("tall", !!e.target.closest(".hv")); // the banner reels are tall videos
    busy(true);
    try { vb.showModal(); } catch { vb.setAttribute("open", ""); }
  };
  vidEl.addEventListener("click", openVideo);
  if (heroV) heroV.addEventListener("click", openVideo);
}

// ---- Floating reels in the Home banner -----------------------------------
// The first four "reels" (YouTube Shorts) in videos.json float in phone frames beside the headline. One at a
// time comes to the front and plays muted (wide screens only); the others, and every card on a
// phone, turn through still frames of their video. A click opens the reel with sound.
// To remove the whole thing, delete the #heroVideos line in index.html.
// YouTube lays its title and buttons over a video for the first seconds of play, so the still
// frames stay up for HERO_SETTLE_MS before the moving picture fades in.
const HERO_CLIP_SECONDS = 19, HERO_SETTLE_MS = 4800;
const heroVideos = (box, rows) => {
  rows = rows.slice(0, 4);
  const n = rows.length, moving = !reduce;
  const frame = (id, k) => `<img alt="" decoding="async" src="https://img.youtube.com/vi/${id}/hq${k}.jpg">`;
  const wave = d => `<svg class="${d[0]}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor"/><path d="${d[1]}"/></svg>`;
  box.innerHTML = `<div class="hvs">
    ${rows.map(v => `<button type="button" class="hvc" data-id="${v.id}" data-t="${esc(v.title)}" aria-label="Play video: ${esc(v.title)}"><span class="hvi"><span class="hvscr">${frame(v.id, 1)}<span class="hvf">${(moving ? [1, 2, 3] : [1]).map(k => frame(v.id, k)).join("")}</span></span></span></button>`).join("")}
    <div class="hvp" aria-hidden="true"><div></div></div>
    <div class="hvbar"><button type="button" class="hvt"><span></span></button><button type="button" class="hvsnd">${wave(["off1", "M16 9.5l5 5M21 9.5l-5 5"])}${wave(["on1", "M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"])}</button>${moving ? '<button type="button" class="hvhold" aria-label="Pause the moving videos"></button>' : ""}</div>
  </div>`;
  const cards = [...box.querySelectorAll(".hvc")], title = box.querySelector(".hvt"), hold = box.querySelector(".hvhold"), snd = box.querySelector(".hvsnd");
  let at = 0, shown = 0, since = 0, player = null, ready = false;
  const wide = matchMedia("(min-width: 1081px)");
  // The front reel is large on a wide screen, so it and the next one get a sharp first picture.
  const sharpen = i => {
    const im = cards[i].querySelector(".hvf img"), big = new Image();
    if (!wide.matches || im.dataset.big || navigator.connection?.saveData) return;
    im.dataset.big = 1;
    big.onload = () => { if (big.naturalWidth > 200) im.src = big.src; };
    big.src = `https://img.youtube.com/vi/${rows[i].id}/oar1.jpg`;
  };
  const place = () => {
    sharpen(at); setTimeout(() => sharpen((at + 1) % n), 6000);
    cards.forEach((c, i) => c.dataset.slot = (i - at + n) % n);
    const v = rows[at];
    [title, snd].forEach(b => { b.dataset.id = v.id; b.dataset.t = v.title; });
    title.setAttribute("aria-label", `Play video with sound: ${v.title}`);
    title.querySelector("span").textContent = v.title;
  };
  // On a wide screen the speaker turns the sound of the front phone on and off. Where nothing
  // plays in the banner (phones, reduced motion) it opens the reel with sound instead.
  let sound = false;
  const setSound = on => {
    sound = on;
    box.classList.toggle("sound", on);
    snd.setAttribute("aria-label", on ? "Turn the sound off" : "Play with sound");
    if (ready) { if (on) { player.unMute(); player.setVolume(80); } else player.mute(); }
  };
  snd.addEventListener("click", e => {
    if (!ready || !wide.matches || !box.classList.contains("live")) return; // the click goes on to the viewer
    e.stopPropagation();
    setSound(!sound);
  });
  setSound(false);
  place();
  box.classList.add("on");
  if (!moving) return;

  // ---- the one muted player, shown over the front card only while it is really playing
  const cue = () => { if (ready) player.loadVideoById({ videoId: rows[at].id, startSeconds: 0 }); };
  const next = () => {
    shown = 0; since = 0;
    box.classList.remove("live");
    box.classList.add("swap"); setTimeout(() => box.classList.remove("swap"), 900);
    at = (at + 1) % n; place(); cue();
  };
  const loadPlayer = () => {
    if (player || !wide.matches || navigator.connection?.saveData) return;
    player = true;
    window.onYouTubeIframeAPIReady = () => {
      player = new window.YT.Player(box.querySelector(".hvp > div"), {
        host: "https://www.youtube-nocookie.com", videoId: rows[at].id,
        playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3, origin: location.origin },
        events: {
          onReady: () => { ready = true; player.mute(); player.getIframe().tabIndex = -1; if (player.getVideoData?.().video_id !== rows[at].id) cue(); },
          onStateChange: e => {
            if (e.data === 1) player.unloadModule?.("captions");   // muted players may switch captions on, over the picture
            if (e.data === 0) { n > 1 ? next() : cue(); }           // reached the end
          },
          onError: () => box.classList.remove("live")               // the still frames carry on
        }
      });
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api"; s.async = true;
    document.head.append(s);
  };

  // ---- one slow clock: decides when to play, pause and move on
  let seen = false, was = performance.now();
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; tick(); }, { threshold: 0.4 }).observe(box);
  const tick = () => {
    const now = performance.now(), dt = Math.min(now - was, 1000); was = now;
    const go = seen && !document.hidden && !box.matches(".held, .playing");
    box.classList.toggle("still", !go);
    if (!go && sound) setSound(false); // never leave sound running, or start it again, off screen
    if (ready) {
      const st = player.getPlayerState();
      if (!wide.matches || !go) { if (st === 1 || st === 3) player.pauseVideo(); }
      else if (st === 2 || st === 5) { if (sound) setSound(false); player.playVideo(); } // paused by the browser: go on without sound
      const playing = go && wide.matches && player.getVideoData?.().video_id === rows[at].id;
      if (playing && st === 1) since = since || now;
      else if (!playing || st !== 3) since = 0;                      // 3 = buffering: keep the last picture
      box.classList.toggle("live", since > 0 && now - since > HERO_SETTLE_MS);
    } else if (go) loadPlayer();
    if (!go || n < 2 || sound || box.matches(":has(.hvc:hover, .hvbar :hover, :focus-visible)")) return; // don't move a card someone is about to click
    if ((shown += dt) > HERO_CLIP_SECONDS * 1000) next();
  };
  setInterval(tick, 250);
  document.addEventListener("visibilitychange", tick);
  hold.addEventListener("click", () => {
    const off = box.classList.toggle("held");
    hold.setAttribute("aria-label", off ? "Resume the moving videos" : "Pause the moving videos");
    tick();
  });
  // The cards lean gently away from the pointer, the far ones more than the near one.
  if (matchMedia("(hover: hover)").matches) hero.addEventListener("pointermove", e => {
    if (box.classList.contains("still")) return;
    box.style.setProperty("--px", (0.5 - e.clientX / innerWidth).toFixed(3));
    box.style.setProperty("--py", (0.5 - e.clientY / innerHeight).toFixed(3));
  }, { passive: true });
};
if ($("heroVideos")) videoData.then(d => {
  const rows = playable(d.reels);
  // Wait until the page itself has finished loading, so the banner text and photo come first.
  const start = () => (window.requestIdleCallback || setTimeout)(() => heroVideos($("heroVideos"), rows), { timeout: 1500 });
  document.readyState === "complete" ? start() : addEventListener("load", start, { once: true });
}).catch(() => $("heroVideos").closest(".hero").classList.remove("hvon"));

// ---- Section enquiry buttons (service pages) ----------------------------
document.addEventListener("click", e => {
  const b = e.target.closest("a[data-msg]"), f = $("enquiry");
  if (!b || !f) return;
  e.preventDefault();
  const msg = $("message");
  if (msg && (!msg.value.trim() || msg.dataset.auto === "1")) { msg.value = b.dataset.msg; msg.dataset.auto = "1"; }
  if (f.dataset.topic && $("topic")) $("topic").value = f.dataset.topic;
  const reduceM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.__lenis && !reduceM) window.__lenis.scrollTo(f, { offset: -90 });
  else f.scrollIntoView({ behavior: reduceM ? "auto" : "smooth", block: "center" });
  setTimeout(() => $("name")?.focus({ preventScroll: true }), reduceM ? 0 : 600);
  f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash");
});
$("message")?.addEventListener("input", e => { e.target.dataset.auto = "0"; });

// ---- Home: floating WhatsApp button ------------------------------------
const WHATSAPP = "918838313233";
if (page === "home") {
  const wa = document.createElement("a");
  wa.className = "wa";
  wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hello Pragathi Proptech, I would like to know more about your property services.")}`;
  wa.target = "_blank"; wa.rel = "noopener";
  wa.setAttribute("aria-label", "Chat with us on WhatsApp");
  wa.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3.2 29l6.9-1.8c1.9 1 4 1.6 6 1.6 7 0 12.7-5.7 12.7-12.6S23 3 16 3zm0 23.1c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.1 1.1-4-.3-.4c-1.1-1.7-1.6-3.6-1.6-5.5 0-5.8 4.7-10.5 10.6-10.5 5.8 0 10.5 4.7 10.5 10.5S21.8 26.1 16 26.1zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.9-1.7-2.2-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg><span>Chat with us</span>';
  document.body.appendChild(wa);
}
// ---- Chat assistant (chat.js, chat.css, replies in chat.json) ----------
// Added once the page has finished loading, so it never slows the page down.
const siteRoot = new URL(".", document.currentScript.src);
const addChat = () => {
  const s = document.createElement("script");
  s.src = new URL("chat.js", siteRoot);
  Object.assign(s.dataset, { endpoint: ENQUIRY_ENDPOINT, whatsapp: WHATSAPP });
  if (window.claude || location.protocol === "file:") s.dataset.preview = "1";
  document.body.append(s);
};
const whenIdle = () => (window.requestIdleCallback || setTimeout)(addChat, { timeout: 2000 });
document.readyState === "complete" ? whenIdle() : addEventListener("load", whenIdle, { once: true });

// ---- Enquiry form (Contact Us) -----------------------------------------
const form = $("enquiry");
if (form) {
  const status = $("status"), send = $("send"), topic = $("topic");
  const preview = !!window.claude || location.protocol === "file:";
  const say = (msg, cls) => { status.textContent = msg; status.className = cls || ""; };
  const pick = () => {
    const want = { advisory: "Property Advisory", management: "Property Management", careers: "Careers", resale: "Resale and Rental", construction: "Construction, Interiors and Repairs", legal: "Legal Verification", loans: "Financial Advisory" }[location.hash.slice(1)];
    if (want) topic.value = want;
  };
  if (form.dataset.topic) topic.value = form.dataset.topic;
  pick(); addEventListener("hashchange", pick);

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if ($("company_website").value) return; // spam trap
    const bad = [...form.querySelectorAll("[required]")].find(el => el.type === "checkbox" ? !el.checked : !el.value.trim() || !el.checkValidity());
    if (bad) { say(bad.type === "checkbox" ? "Please tick the consent box." : `Please check "${bad.labels?.[0]?.textContent || bad.name}".`, "err"); bad.focus(); return; }

    if (preview) { say("This is a preview, so nothing was sent. Enquiries are collected once the site is live.", "err"); return; }

    const data = new URLSearchParams(new FormData(form));
    send.disabled = true; say("Sending…");
    try {
      if (ENQUIRY_ENDPOINT) {
        await fetch(ENQUIRY_ENDPOINT, { method: "POST", mode: "no-cors", body: data });
      } else {
        const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: data.toString() });
        if (!r.ok) throw new Error(r.status);
      }
      form.reset();
      if (form.dataset.topic) topic.value = form.dataset.topic;
      say("Thank you. Your enquiry has been received and our team will be in touch soon.", "ok");
    } catch {
      say("Sorry, your enquiry could not be sent. Please try again in a moment.", "err");
    } finally { send.disabled = false; }
  });
}
}
