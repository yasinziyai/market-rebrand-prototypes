// Market rebrand prototype: the 4 tab screens (home, cart, orders, profile).
// The variant is the <body> class (vA / vB / vC, vD = C with B's header and a
// floating tab bar, vE = quiet: B's header, neutral surfaces, logo colours
// only as thin accents, vF = E with the app's current category row); markup is shared and the
// look comes from src/app.css. State lives in localStorage per variant.
(() => {
  const V = document.body.dataset.v;
  const qs = new URLSearchParams(location.search);
  const KEY = "market-rebrand-v3-" + V + (qs.has("empty") ? "-empty" : "");

  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const toman = (n) => `${fa(n)}<small>تومان</small>`;

  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    cart: '<path d="M3 4h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
    orders: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    chev: '<path d="m14 6-6 6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9S10 4 7.5 5.5 9 9 12 9zm0 0s2-5 4.5-3.5S15 9 12 9z"/>',
    ret: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
    out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    bank: '<path d="M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',
    cash: '<rect x="3" y="7" width="18" height="11" rx="2"/><circle cx="12" cy="12.5" r="2.5"/>',
    note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4"/>',
    repeat: '<path d="M17 3l3 3-3 3"/><path d="M4 12V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3"/><path d="M20 12v3a3 3 0 0 1-3 3H4"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9v6M12 9v6M16 9v6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
    back: '<path d="m9 6 6 6-6 6"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    sort: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    sack: '<path d="M9 3h6l-1.5 3h-3z"/><path d="M10.5 6C6 8 4 12 4 15.5 4 19 6.5 21 12 21s8-2 8-5.5C20 12 18 8 13.5 6z"/><path class="a" d="M12 11v6M9.8 12.8 12 14.5l2.2-1.7"/>',
    milk: '<path d="M8 3h8v3l2 3v12H6V9l2-3z"/><path d="M6 9h12"/><path class="a" d="M12 12.5c1.4 1.6 2 2.6 2 3.4a2 2 0 0 1-4 0c0-.8.6-1.8 2-3.4z"/>',
    pill: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path class="a" d="m9.5 9.5 5 5"/>',
    tag: '<path d="M3 12V4h8l10 10-7 7z"/><circle class="a" cx="7.5" cy="7.5" r="1.5"/>',
    drink: '<path d="M6 8h12l-1.5 13h-9z"/><path class="a" d="M13 8l2-5h3M7 13h10"/>',
    candy: '<circle cx="12" cy="12" r="4.5"/><path d="M7.6 11 3.5 8.5v7L7.6 13M16.4 11l4.1-2.5v7L16.4 13"/><path class="a" d="M10.5 10.2 13.5 13.8"/>',
    coffee: '<path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path class="a" d="M8 3.5v3M12 3.5v3"/>',
    cutlery: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3"/><path class="a" d="M17 21V3c-2.5 1.5-3.5 4-3.5 7.5H17"/>',
    spark: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path class="a" d="M19 16v4M17 18h4"/>',
    phone: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    receipt: '<path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21z"/><path d="M10 8h4M10 12h4"/>',
  };
  const ic = (n, s = 20, w = 1.9) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

  // Logo mark redrawn from logo.pdf (page 3): cart body with one sharp
  // corner, the lime leaf and two wheels.
  const mark = (s = 34, blue = "#2F6DB3") =>
    `<svg width="${s}" height="${s * 1.23}" viewBox="262 338 455 560"><path fill="#9EC65B" d="M267 343A121 121 0 0 1 388 465 121 121 0 0 1 267 343z"/><path fill="${blue}" d="M388 465h232c56 0 92 30 92 75v163a87 87 0 0 1-87 87H475a87 87 0 0 1-87-87z"/><path fill="#fff" d="M469 546h131a31 31 0 0 1 31 31v103c0 18-14 28-33 28h-96c-19 0-33-10-33-28z"/><path fill="#9EC65B" d="M490 567h101a20 20 0 0 1 20 20v80a20 20 0 0 1-20 20h-81a20 20 0 0 1-20-20z"/><circle fill="${blue}" cx="490" cy="850" r="40"/><circle fill="${blue}" cx="611" cy="850" r="40"/></svg>`;
  const leaf = () =>
    '<svg class="leaf" viewBox="0 0 24 24"><path fill="#9EC65B" d="M2 2a20 20 0 0 1 20 20A20 20 0 0 1 2 2z"/></svg>';

  // Real catalogue from the live market API (src/data.js). Cart and orders
  // need a signed-in customer, so they reuse these products with mock meta.
  const D = window.MARKET_DATA;
  const P = [];
  D.packages.forEach((g) => g.items.forEach((x) => { if (!P.some((y) => y.id === x.id)) P.push(x); }));
  const byId = (id) => P.find((x) => x.id === id);
  const off = (x) => x.off || (x.o ? Math.round((1 - x.p / x.o) * 100) : 0);
  const pimg = (x) => (x.img ? `<img src="${x.img}" loading="lazy" alt="">` : "");
  const isPkg = (t) => D.packages.some((g) => g.title === t);
  const pkg = (t) => D.packages.find((g) => g.title === t) || D.packages[0];
  const ids = (t, ...n) => n.map((i) => pkg(t).items[i % pkg(t).items.length].id);
  const sumOf = (list) => list.reduce((a, id) => a + byId(id).p, 0);

  const ORDERS = [
    { id: "۸۴۲۱۹۰", d: "امروز، ۱۰:۴۲", st: "cur", s: "در حال آماده‌سازی", items: ids("لبنیات با کیفیت", 0, 2, 4, 6, 8), step: 2 },
    { id: "۸۳۹۷۷۲", d: "۱۶ آذر ۱۴۰۵", st: "done", s: "تحویل شده", items: ids("پایه و اساس", 0, 1, 2) },
    { id: "۸۳۵۱۰۸", d: "۹ آذر ۱۴۰۵", st: "done", s: "تحویل شده", items: ids("کافه تنقلات", 0, 1, 2, 3, 4, 5, 6) },
    { id: "۸۳۰۴۴۱", d: "۲ آذر ۱۴۰۵", st: "cancel", s: "لغو شده", items: ids("نوشیدنی های گوارا", 0, 3) },
  ].map((o) => ({ ...o, t: sumOf(o.items) }));
  const DEFAULT_CART = Object.fromEntries(ids("کالاهای پر تخفیف", 0, 1, 2, 3).map((id, i) => [id, i === 0 ? 2 : 1]));

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
  };
  const S = Object.assign(
    { tab: "home", cart: DEFAULT_CART, slot: 1, pay: "wallet", of: "all" },
    load() || {},
  );
  S.cart = Object.fromEntries(Object.entries(S.cart).filter(([id]) => byId(+id)));
  if (qs.get("tab")) S.tab = qs.get("tab");
  if (qs.has("empty")) S.cart = {};
  let LOADING = qs.has("loading"), ERR = qs.has("error");
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  const cartCount = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
  const cartSum = () => Object.entries(S.cart).reduce((a, [id, q]) => a + byId(+id).p * q, 0);
  const cartSave = () => Object.entries(S.cart).reduce((a, [id, q]) => { const x = byId(+id); return a + (x.o ? (x.o - x.p) * q : 0); }, 0);

  // ---------- pieces ----------
  const MOR = (t) => `<span class="mor">${t}</span>`;
  const unitOf = (x) => (x.u === "عدد" ? "۱ عدد" : "هر کیلوگرم");
  const low = (x) => x.u === "عدد" && x.max && x.max <= 3;

  // Pastel tile colour from the panel's category colour (mixed toward white).
  const FALLBACK = ["#DCEBFB", "#E7F3D6", "#FFF1CC", "#FFE3DA", "#EDE6FB", "#D8F3EE"];
  const pastel = (hex, i) => {
    if (!hex) return FALLBACK[i % FALLBACK.length];
    const n = parseInt(hex.slice(1), 16), k = 0.72;
    const ch = (v) => Math.round(v + (255 - v) * k);
    return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
  };

  const counter = (x) => {
    const q = S.cart[x.id] || 0;
    if (!q) return `<button class="add" data-add="${x.id}" aria-label="افزودن">${ic("plus", 18, 2.6)}</button>`;
    return `<div class="ctr"><button data-add="${x.id}">${ic("plus", 15, 2.6)}</button><span>${fa(q)}</span><button data-sub="${x.id}">${ic(q === 1 ? "trash" : "minus", 15, 2.4)}</button></div>`;
  };

  const pcard = (x) => `
    <div class="pc" data-pdp="${x.id}">
      <div class="img">${pimg(x)}${x.off ? `<span class="off">${fa(x.off)}٪</span>` : ""}${counter(x)}</div>
      <div class="nm">${x.n}</div>
      <div class="meta">${low(x) ? `<span class="low">فقط ${fa(x.max)} عدد مانده</span>` : unitOf(x)}</div>
      <div class="pr">${x.o ? `<s>${fa(x.o)}</s>` : ""}<b>${fa(x.p)}<small>تومان</small></b></div>
    </div>`;

  const mini = (x) => `
    <div class="mini" data-pdp="${x.id}">
      <div class="img">${pimg(x)}${x.off ? `<span class="off">${fa(x.off)}٪</span>` : ""}${counter(x)}</div>
      <div class="nm">${x.n}</div>
      <b class="mp">${fa(x.p)}<small>تومان</small></b>
    </div>`;

  const SEC_IC = {
    "پایه و اساس": "sack", "لبنیات با کیفیت": "milk", "مکمل های غذا": "pill", "کالاهای پر تخفیف": "tag",
    "نوشیدنی های گوارا": "drink", "کافه تنقلات": "candy", "خوشمزه های کوچک": "candy", "شروع شیرین روز": "coffee",
    "یکبار مصرف": "cutlery", "دوباره بخر": "repeat", "چیزی جا نمونده؟": "cart",
  };
  // One mark for every title, drawn in CSS: the logo's blue cart body with
  // its lime screen, as a small rounded square.
  const sic = () => `<span class="sic"></span>`;
  const secH = (t, more = "مشاهده همه") =>
    `<div class="sec-h"><h3>${leaf()}${sic(t)}${MOR(t)}</h3>${more ? `<a${isPkg(t) ? ` data-sec="${t}"` : ""}>${more}${ic("chev", 14, 2.4)}</a>` : ""}</div>`;

  const search = () => `
    <div class="search" data-search>
      ${ic("search", 20, 2.2)}
      <span class="ph">جستجو در <b data-ph>«شیر»</b></span>
      <span class="scan">${ic("scan", 18, 2)}</span>
    </div>`;

  const slider = () => `
    <div class="slider">
      <div class="slides">${D.slider.map((u) => `<div class="sl"><img src="${u}" alt=""></div>`).join("")}</div>
      <div class="dots">${D.slider.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
    </div>`;

  const orderStrip = () => `
    <div class="ostrip" data-tab="orders">
      <span class="o-ic">${ic("truck", 22, 2)}</span>
      <div class="grow">
        <b>سفارشت در حال آماده‌سازیه</b>
        <small>#۸۴۲۱۹۰ · رسیدن امروز ۱۲ تا ۱۴</small>
        <div class="o-bar"><i></i></div>
      </div>
      <span class="o-go">${ic("chev", 18, 2.4)}</span>
    </div>`;

  const reorder = () => `
    <section class="sec">
      ${secH("دوباره بخر", "سفارش‌های قبلی")}
      <div class="hs reord">${ORDERS[1].items.concat(ORDERS[2].items).slice(0, 8).map((id) => {
        const x = byId(id);
        return `<div class="ro" data-pdp="${id}"><span class="ro-img">${pimg(x)}</span><b>${fa(x.p)}</b>${S.cart[id] ? `<span class="ro-add on">${fa(S.cart[id])}</span>` : `<button class="ro-add" data-add="${id}">${ic("plus", 14, 2.8)}</button>`}</div>`;
      }).join("")}</div>
    </section>`;

  const club = () => `
    <div class="club">
      <div class="grow">
        <span class="club-k">باشگاه مشتریان مادر</span>
        <h4>${MOR("با حامی کارت بخر،<br>امتیاز جمع کن")}</h4>
        <span class="club-cta">فعال‌سازی رایگان ${ic("chev", 14, 2.4)}</span>
      </div>
      <img src="assets/images/hamicard-front.webp" alt="">
    </div>`;

  const rowBlock = (g) => `
    <section class="sec">
      ${secH(g.title)}
      <div class="hs">${g.items.map(pcard).join("")}</div>
    </section>`;

  const gridBlock = (g) => `
    <section class="sec">
      <div class="gbox">
        ${secH(g.title, "")}
        <div class="g3">${g.items.slice(0, 6).map(mini).join("")}</div>
        <button class="gmore" data-sec="${g.title}">مشاهده هر ${fa(g.items.length)} کالا ${ic("chev", 14, 2.4)}</button>
      </div>
    </section>`;

  // Special packages keep the panel colour, as a gradient with an intro card.
  const specialBlock = (g) => `
    <section class="spc" style="--c:${g.bg || "#2F6DB3"}">
      <i class="spc-orb"></i><i class="spc-orb b"></i>
      <div class="hs">
        <div class="spc-intro" data-sec="${g.title}">
          <h3>${MOR(g.title)}</h3>
          ${g.titleImg ? `<img src="${g.titleImg}" alt="">` : ""}
          <span class="spc-more">مشاهده همه ${ic("chev", 14, 2.4)}</span>
        </div>
        ${g.items.map(pcard).join("")}
      </div>
    </section>`;

  const deal = (g) => `
    <section class="deal">
      <div class="hs">
        <div class="deal-intro">
          <span class="deal-k">${ic("bolt", 15, 2.2)} فقط امروز</span>
          <h3>${MOR("پیشنهادِ<br>امروز")}</h3>
          <div class="timer" data-timer><b>۰۰</b>:<b>۰۰</b>:<b>۰۰</b></div>
          <span class="deal-more" data-sec="${g.title}">همه پیشنهادها ${ic("chev", 14, 2.4)}</span>
        </div>
        ${g.items.map(pcard).join("")}
      </div>
    </section>`;

  // All panel packages in panel order; normal ones alternate row / grid so
  // the page has rhythm. Extras are slotted between them.
  const body = (skip) => {
    let n = 0;
    return D.packages.filter((g) => g !== skip).map((g, i) => {
      let out = g.special ? specialBlock(g) : (n++ % 3 === 1 ? gridBlock(g) : rowBlock(g));
      if (i === 1) out += reorder();
      if (i === 4) out += club();
      return out;
    }).join("");
  };

  const catGrid = (list) => list.map((c, i) => `
    <div class="cat"><span class="ic" style="background:${pastel(c.color, i)}"><img src="${c.img}" loading="lazy" alt=""></span><span class="cn">${c.name}</span></div>`).join("");

  const QUICK = [["🔥", "پرتخفیف‌ها"], ["🍉", "یلدا"], ["🛒", "آخر هفته"], ["🥩", "پروتئین"], ["🥬", "میوه و سبزی"], ["🥛", "لبنیات"]];

  // ---------- home: 3 directions ----------
  const homeA = () => `
    <header class="hA">
      <i class="orb o1"></i><i class="orb o2"></i>
      <svg class="hA-leaf" viewBox="0 0 24 24"><path d="M2 2a20 20 0 0 1 20 20A20 20 0 0 1 2 2z"/></svg>
      <div class="top">
        <span class="logo-tile">${mark(20)}</span>
        <button class="loc"><small>ارسال به</small><b>منزل، خیابان ولیعصر ${ic("down", 14, 2.6)}</b></button>
        <button class="glass">${ic("bell", 20)}<i class="dot"></i></button>
      </div>
      <h1>${MOR("هر چی لازم داری،<br><em>تازه</em> دمِ درِ خونه")}</h1>
      ${search()}
    </header>
    <div class="catcard">
      <div class="cgrid">${catGrid(D.categories.slice(0, 7))}<div class="cat all"><span class="ic">${ic("grid", 26, 2)}</span><span class="cn">همه دسته‌ها</span></div></div>
    </div>
    ${orderStrip()}
    ${slider()}
    ${body()}`;

  const headerB = (quick = true) => `
    <header class="hB">
      <div class="top">
        <span class="brandB">${mark(26)}</span>
        <div class="grow">
          <span class="mor wordB">مادر مارکت</span>
          ${MEXT ? MEXT.header() : `<button class="locB">${ic("pin", 14, 2.2)}منزل، خیابان ولیعصر${ic("down", 13, 2.6)}</button>`}
        </div>
        <button class="round">${ic("bell", 20)}<i class="dot"></i></button>
      </div>
      ${search()}
      ${quick ? `<div class="quick">${QUICK.map(([e, t]) => `<span class="q"><i>${e}</i>${t}</span>`).join("")}</div>` : ""}
    </header>`;

  const homeB = () => `
    ${headerB()}
    ${slider()}
    <section class="sec">
      ${secH("دسته‌بندی‌ها", "همه")}
      <div class="ctiles">${D.categories.map((c, i) => `<div class="ct" style="background:${pastel(c.color, i)}"><span>${c.name}</span><img src="${c.img}" loading="lazy" alt=""></div>`).join("")}</div>
    </section>
    ${orderStrip()}
    ${body()}`;

  const bubbles = () => `
    <div class="bubbles">${D.categories.map((c, i) => `<div class="bb"><span class="ic" style="background:${pastel(c.color, i)}"><img src="${c.img}" loading="lazy" alt=""></span><span>${c.name}</span></div>`).join("")}</div>`;

  const homeC = () => {
    const hot = pkg("کالاهای پر تخفیف");
    return `
    <header class="hC">
      <i class="orb o1"></i>
      <div class="top">
        <button class="loc"><small>${ic("pin", 13, 2.2)} ارسال به</small><b>منزل، خیابان ولیعصر ${ic("down", 14, 2.6)}</b></button>
        <span class="wal">${ic("wallet", 16, 2)}${fa(1250)}<small>هزار ت</small></span>
        <button class="glass">${ic("bell", 20)}<i class="dot"></i></button>
      </div>
      ${search()}
      ${bubbles()}
    </header>
    ${deal(hot)}
    ${orderStrip()}
    ${slider()}
    ${body(hot)}`;
  };

  // D: C's page with B's header; the category bubbles move under it.
  const homeD = () => {
    const hot = pkg("کالاهای پر تخفیف");
    return `
    ${headerB()}
    ${bubbles()}
    ${deal(hot)}
    ${orderStrip()}
    ${slider()}
    ${body(hot)}`;
  };

  // G: D without the quick chips, with the app's current category row.
  const homeG = () => {
    const hot = pkg("کالاهای پر تخفیف");
    return `
    ${headerB(false)}
    ${catsF()}
    ${deal(hot)}
    ${orderStrip()}
    ${slider()}
    ${body(hot)}`;
  };

  // E: quiet. Neutral surfaces; the logo colours only show up as thin
  // accents (links, counters, progress lines, the active tab).
  const secE = (t, more = "همه", extra = "") =>
    `<div class="eh"><h3>${t}</h3>${extra}${more ? `<a>${more}${ic("chev", 14, 2.2)}</a>` : ""}</div>`;

  const catsE = () => `
    <div class="ecats">${D.categories.slice(0, 7).map((c) => `<div class="ecat"><span class="ei" style="--c:${c.color || "#E5E8EB"}"><img src="${c.img}" loading="lazy" alt=""></span><span>${c.name}</span></div>`).join("")}<div class="ecat all"><span class="ei">${ic("grid", 22, 1.8)}</span><span>همه دسته‌ها</span></div></div>`;

  const dealE = (g) => `
    <section class="esec">
      ${secE("پیشنهاد امروز", "همه", `<span class="etimer" data-timer><b>۰۰</b>:<b>۰۰</b>:<b>۰۰</b><i></i></span>`)}
      <div class="hs">${g.items.map(pcard).join("")}</div>
    </section>`;

  const rowE = (g) => `
    <section class="esec">
      ${secE(g.title)}
      <div class="hs">${g.items.map(pcard).join("")}</div>
    </section>`;

  const gridE = (g) => `
    <section class="egrid">
      ${secE(g.title, "")}
      <div class="g3">${g.items.slice(0, 6).map(mini).join("")}</div>
      <button class="egrid-more">مشاهده هر ${fa(g.items.length)} کالا ${ic("chev", 14, 2.2)}</button>
    </section>`;

  // Special packages keep the panel colour, but only as a soft tone. Two
  // shapes alternate: a tinted band with the panel art, or an intro tile.
  const bandE = (g) => `
    <section class="eband" style="--c:${g.bg}">
      ${g.titleImg ? `<img class="eband-art" src="${g.titleImg}" alt="">` : ""}
      <div class="eband-h"><h3>${g.title}</h3><small>${fa(g.items.length)} کالای منتخب</small></div>
      <div class="hs">${g.items.map(pcard).join("")}</div>
      <a class="eband-more">مشاهده همه ${ic("chev", 14, 2.2)}</a>
    </section>`;

  const introE = (g) => `
    <section class="esec" style="--c:${g.bg}">
      <div class="hs">
        <div class="eintro">
          <h3>${g.title}</h3>
          <span>مشاهده همه ${ic("chev", 13, 2.2)}</span>
          ${g.titleImg ? `<img src="${g.titleImg}" alt="">` : ""}
        </div>
        ${g.items.map(pcard).join("")}
      </div>
    </section>`;

  // Normal packages: a compact three-row list that scrolls sideways.
  const listE = (g) => `
    <section class="esec">
      ${secE(g.title)}
      <div class="elist">${g.items.map((x) => `
        <div class="eq">
          <span class="eq-img">${pimg(x)}</span>
          <div class="grow"><div class="nm">${x.n}</div><div class="eq-pr">${x.o ? `<s>${fa(x.o)}</s>` : ""}<b>${fa(x.p)}<small>تومان</small></b></div></div>
          ${counter(x)}
        </div>`).join("")}</div>
    </section>`;

  const clubE = () => `
    <div class="eclub">
      <div class="grow"><b>حامی کارت مادر</b><small>با هر خرید امتیاز جمع کن</small><span class="eclub-go">فعال‌سازی رایگان ${ic("chev", 13, 2.2)}</span></div>
      <img src="assets/images/hamicard-front.webp" alt="">
    </div>`;

  // F: E with the app's current category row (MarketCategorySquircle +
  // homeSectionsComponent/Categories): 60px squircles, the panel colour
  // mixed toward white with a soft centre halo, image on the floor.
  const SQ = 60;
  const squircle = (() => {
    const r = SQ / 4, sl = r * 2, b = (r * Math.SQRT2) / 3, a = b * 2, c = r * (1 - 1 / Math.SQRT2), d = c;
    return [`M ${SQ - sl} 0`, `c ${a} 0 ${a + b} 0 ${a + b + c} ${d}`, `c ${d} ${c} ${d} ${b + c} ${d} ${a + b + c}`, `L ${SQ} ${SQ - sl}`,
      `c 0 ${a} 0 ${a + b} ${-d} ${a + b + c}`, `c ${-c} ${d} ${-(b + c)} ${d} ${-(a + b + c)} ${d}`, `L ${sl} ${SQ}`,
      `c ${-a} 0 ${-(a + b)} 0 ${-(a + b + c)} ${-d}`, `c ${-d} ${-c} ${-d} ${-(b + c)} ${-d} ${-(a + b + c)}`, `L 0 ${sl}`,
      `c 0 ${-a} 0 ${-(a + b)} ${d} ${-(a + b + c)}`, `c ${c} ${-d} ${b + c} ${-d} ${a + b + c} ${-d}`, "Z"].join(" ");
  })();
  const rgbOf = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const toWhite = (x, k) => x.map((v) => v + (255 - v) * k);
  const toBlack = (x, k) => x.map((v) => v * (1 - k));
  const css = (x) => `rgb(${x.map(Math.round).join(",")})`;
  const REF_BG = { "#7bbffa": "#DFEEFC", "#96eafd": "#EAF7FA", "#f78d68": "#F8CAC2" };
  const REF_HALO = { "#f78d68": "#FF8E87" };
  const halo = (color) => {
    const k = color.toLowerCase();
    const bg = REF_BG[k] ? rgbOf(REF_BG[k]) : toWhite(rgbOf(color), 0.795);
    const hl = REF_HALO[k] ? rgbOf(REF_HALO[k]) : toBlack(toWhite(rgbOf(color), 0.3), 0.065);
    const tail = Math.exp(-0.5 * (0.75 / 0.25) ** 2);
    const stops = [];
    for (let i = 0; i <= 12; i++) {
      const r = (0.75 * i) / 12;
      const st = (0.24 * (Math.exp(-0.5 * (r / 0.25) ** 2) - tail)) / (1 - tail);
      const e = Math.max(0, Math.min(1, (r - 0.3) / 0.2)), ew = 0.24 * e * e * (3 - 2 * e);
      stops.push(`${css(bg.map((v, j) => v + (hl[j] - v) * st + (255 - v) * ew))} ${((i / 12) * 100).toFixed(1)}%`);
    }
    return `radial-gradient(ellipse ${SQ * 0.75}px ${SQ * 0.75}px at 50% 50%, ${stops.join(", ")})`;
  };
  const catsF = () => `
    <div class="fcur">${D.categories.map((c) => `
      <div class="fcur-t" data-cat="${c.id}"><span class="fcur-sq" style="clip-path:path('${squircle}');background:${halo(c.color || "#7ED882")}"><img src="${c.img}" loading="lazy" alt=""></span><span class="fcur-n">${c.name}</span></div>`).join("")}</div>`;

  const homeE = (cats = catsE) => {
    const hot = pkg("کالاهای پر تخفیف");
    let n = 0, sp = 0;
    return `
    ${headerB()}
    ${slider()}
    ${cats()}
    ${orderStrip()}
    ${dealE(hot)}
    ${D.packages.filter((g) => g !== hot).map((g, i) => {
      let out = g.special ? (sp++ % 2 ? introE(g) : bandE(g)) : [rowE, gridE, listE][n++ % 3](g);
      if (i === 1) out += reorder();
      if (i === 4) out += clubE();
      return out;
    }).join("")}`;
  };

  const HOMES = { vA: homeA, vB: homeB, vC: homeC, vD: homeD, vE: () => homeE(), vF: () => homeE(catsF), vG: homeG, vH: homeG };
  // ?loading shows the skeletons for a moment, ?error the failed-query card.
  const home = () => MEXT && LOADING ? MEXT.skHome() : MEXT && ERR ? `${headerB(false)}${MEXT.errorCard()}` : HOMES[V]();

  // ---------- other tabs ----------
  const cart = () => {
    const ids = Object.keys(S.cart).map(Number);
    const head = `
      <div class="sub-hdr">
        <div class="row between">
          <div><div class="page-title">سبد خرید</div><div style="font-size:12px;opacity:.75;margin-top:2px">${fa(cartCount())} کالا</div></div>
          ${ids.length ? `<button class="icon-btn" data-clear>${ic("trash", 19)}</button>` : ""}
        </div>
      </div>`;
    if (!ids.length)
      return `${head}
        <div class="empty fade">
          <div class="art">${mark(110)}</div>
          <h4>سبد خریدت خالیه</h4>
          <p>از بین هزاران کالای تازه‌ی مادر<br>هر چی لازم داری اضافه کن.</p>
          <button class="btn" style="padding:0 28px;margin:0 auto" data-tab="home">شروع خرید</button>
        </div>`;
    const sum = cartSum(), save_ = cartSave(), ship = sum > 1000000 ? 0 : 35000;
    const slots = [["امروز", "۱۲ تا ۱۴"], ["امروز", "۱۶ تا ۱۸"], ["فردا", "۱۰ تا ۱۲"], ["فردا", "۱۸ تا ۲۰"]];
    const pays = [
      ["wallet", "wallet", "کیف پول مادر", `موجودی ${fa(1250000)} تومان`],
      ["hami", "card", "حامی کارت", "پرداخت با کارت باشگاه"],
      ["gate", "bank", "درگاه بانکی", "همه کارت‌های عضو شتاب"],
      ["cod", "cash", "پرداخت در محل", "کارت‌خوان هنگام تحویل"],
    ];
    return `${head}
      <div class="fade">
      <div class="card">
        <h5>${ic("pin", 17)}ارسال به منزل</h5>
        <div class="muted" style="font-size:12px;margin-top:6px">خیابان ولیعصر، کوچه ۱۲، پلاک ۸</div>
      </div>
      <div class="card">
        ${ids.map((id) => {
          const x = byId(id);
          return `<div class="ci">
            <div class="img" style="background:var(--bg)">${pimg(x)}</div>
            <div class="grow">
              <div class="nm">${x.n}</div>
              <div class="row between" style="margin-top:8px">
                <div>${x.o ? `<div class="old">${fa(x.o * S.cart[id])}</div>` : ""}<div class="price" style="font-size:13.5px">${toman(x.p * S.cart[id])}</div></div>
                <div class="qty"><button data-add="${id}">${ic("plus", 15, 2.4)}</button><span>${fa(S.cart[id])}</span><button data-sub="${id}">${ic(S.cart[id] === 1 ? "trash" : "minus", 15, 2.2)}</button></div>
              </div>
            </div>
          </div>`;
        }).join("")}
      </div>
      ${ship ? `<div class="note">${ic("truck", 18)}<span>با <b>${fa(1000000 - sum)}</b> تومان خرید بیشتر، ارسال رایگان می‌شه</span></div>` : ""}
      <div class="sec">${secH("چیزی جا نمونده؟", "")}<div class="hs">${P.filter((x) => !S.cart[x.id]).slice(0, 5).map(pcard).join("")}</div></div>
      <div class="card">
        <h5>${ic("clock", 17)}زمان تحویل</h5>
        <div class="slots">${slots.map(([d, t], i) => `<div class="slot ${S.slot === i ? "on" : ""}" data-slot="${i}"><b>${d}</b>${t}</div>`).join("")}</div>
      </div>
      <div class="card">
        <h5>${ic("wallet", 17)}روش پرداخت</h5>
        ${pays.map(([k, i, t, s]) => `<div class="pay ${S.pay === k ? "on" : ""}" data-pay="${k}"><span class="pi">${ic(i, 19)}</span><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div><span class="radio"></span></div>`).join("")}
      </div>
      <div class="card">
        <h5>${ic("note", 17)}برای فروشگاه یادداشتی بنویس</h5>
      </div>
      <div class="card" style="margin-bottom:84px">
        <div class="sum-row"><span>جمع کالاها</span><span>${toman(sum + save_)}</span></div>
        <div class="sum-row" style="color:var(--lime-d)"><span>سود شما از خرید</span><span>${toman(save_)}</span></div>
        <div class="sum-row"><span>هزینه ارسال</span><span>${ship ? toman(ship) : "رایگان"}</span></div>
        <div class="sum-row total"><span>مبلغ قابل پرداخت</span><span class="price">${toman(sum + ship)}</span></div>
      </div>
      </div>
      <div class="checkout">
        <div><div class="muted" style="font-size:11px">قابل پرداخت</div><div class="price" style="font-size:16px">${toman(sum + ship)}</div></div>
        <button class="btn">ادامه و پرداخت</button>
      </div>`;
  };

  const orders = () => {
    const F = [["all", "همه"], ["cur", "جاری"], ["done", "تحویل شده"], ["cancel", "لغو شده"]];
    const list = ORDERS.filter((o) => S.of === "all" || o.st === S.of);
    const stStyle = {
      cur: "background:var(--pri-s);color:var(--pri-d)",
      done: "background:var(--lime-s);color:var(--lime-d)",
      cancel: "background:var(--danger-s);color:var(--danger)",
    };
    const tr = ["ثبت", "آماده‌سازی", "ارسال", "تحویل"];
    return `
      <div class="sub-hdr">
        <div class="page-title">سفارش‌های من</div>
        <div class="chips ord-chips" style="padding:0;margin-top:14px">
          ${F.map(([k, t]) => `<div class="chip ${S.of === k ? "on" : ""}" data-of="${k}">${t}<i>${fa(k === "all" ? ORDERS.length : ORDERS.filter((o) => o.st === k).length)}</i></div>`).join("")}
        </div>
      </div>
      <div class="fade">
      ${list.map((o) => `
        <div class="oc">
          <div class="row between">
            <div><div class="id">سفارش #${o.id}</div><div class="dt">${o.d}</div></div>
            <span class="st" style="${stStyle[o.st]}">${o.s}</span>
          </div>
          ${o.st === "cur" ? `<div class="track">${tr.map((t, i) => `<div class="${i < o.step ? "on" : ""}"><i></i><span>${t}</span></div>`).join("")}</div>` : ""}
          <div class="thumbs">${o.items.slice(0, 4).map((id) => `<span style="background:var(--bg)">${pimg(byId(id))}</span>`).join("")}${o.items.length > 4 ? `<span class="more">+${fa(o.items.length - 4)}</span>` : ""}</div>
          <div class="ft">
            <div><div class="muted" style="font-size:11px">${fa(o.items.length)} کالا</div><div class="price">${toman(o.t)}</div></div>
            <div class="acts">
              ${o.st === "cur" ? `<button style="background:var(--pri-s);color:var(--pri-d)">${"جزئیات"}</button><button class="btn" style="height:auto">پیگیری</button>` : ""}
              ${o.st === "done" ? `<button style="background:var(--bg);color:var(--ink2)">فاکتور</button><button class="btn" style="height:auto">${"سفارش مجدد"}</button>` : ""}
              ${o.st === "cancel" ? `<button style="background:var(--bg);color:var(--ink2)">جزئیات</button>` : ""}
            </div>
          </div>
        </div>`).join("")}
      </div>`;
  };

  const profile = () => `
    <div class="sub-hdr pro-hdr">
      <div class="row" style="gap:12px">
        <div class="ava">س‌م</div>
        <div class="grow"><div style="font-size:17px;font-weight:900">سارا محمدی</div><div style="font-size:12px;opacity:.75;margin-top:3px">۰۹۱۲ ۳۴۵ ۶۷۸۹</div></div>
        <button class="icon-btn">${ic("bell", 19)}<span class="dot"></span></button>
      </div>
    </div>
    <div class="tiles fade">
      <div class="tile t1"><div class="k">${ic("wallet", 16)}کیف پول</div><div class="v">${fa(1250000)}<small>تومان</small></div></div>
      <div class="tile t2"><div class="k">${ic("star", 16)}امتیاز باشگاه</div><div class="v">${fa(2340)}<small>امتیاز</small></div></div>
    </div>
    <div class="menu fade">
      ${[
        ["bell", "اعلان‌ها", "۳ اعلان خوانده‌نشده", "جدید"],
        ["gift", "باشگاه مشتریان", "حامی کارت، تخفیف‌ها و جوایز", ""],
        ["list", "تاریخچه تراکنش‌ها", "", ""],
        ["wallet", "کیف پول و برداشت", "", ""],
        ["ret", "مرجوعی‌های من", "", ""],
        ["pin", "آدرس‌های من", "۲ آدرس", ""],
      ].map(([i, t, s, tag]) => `<div class="mi" ${t === "مرجوعی‌های من" ? 'data-o="returns"' : ""}><span class="mic">${ic(i, 19)}</span><div class="grow"><div class="t">${t}</div>${s ? `<div class="s">${s}</div>` : ""}</div>${tag ? `<span class="tag">${tag}</span>` : ""}<span class="muted">${ic("chev", 16)}</span></div>`).join("")}
    </div>
    <div class="menu">
      <div class="mi"><span class="mic">${ic("help", 19)}</span><div class="grow t">پشتیبانی و تماس</div><span class="muted">${ic("chev", 16)}</span></div>
      <div class="mi danger"><span class="mic">${ic("out", 19)}</span><div class="grow t">خروج از حساب</div></div>
    </div>
    <div class="ver">مادر مارکت · نسخه ۳.۰</div>`;

  // ---------- PLP: category, search, and a home section's "see all" ----------
  // Only pages with the "plp" body class navigate; the views stack lives in
  // memory so a reload always lands on the home tab.
  const PLP = document.body.classList.contains("plp");
  const VIEWS = [];
  const view = () => VIEWS[VIEWS.length - 1];
  let SORT = null, sheet = false, focusSearch = false;
  const SORTS = [["discount", "بیشترین تخفیف"], ["asc", "ارزان‌ترین"], ["desc", "گران‌ترین"]];
  const sorted = (list) => {
    if (SORT === "discount") return [...list].sort((a, b) => off(b) - off(a));
    if (SORT === "asc") return [...list].sort((a, b) => a.p - b.p);
    if (SORT === "desc") return [...list].sort((a, b) => b.p - a.p);
    return list;
  };

  // Categories have no products in the snapshot, so each one borrows the
  // panel packages that match it. Subcategories are mock and filter by name.
  const CAT_PKGS = {
    12: ["پایه و اساس"], 6: ["پروتئین تازه"], 7: ["شروع شیرین روز"], 4: ["میوه و سبزی"],
    17: ["کافه تنقلات", "خوشمزه های کوچک"], 10: ["لبنیات با کیفیت"], 2: ["نوشیدنی های گوارا"],
    1: ["یکبار مصرف"], 141: ["خانه درخشان"], 13: ["خانه سلامت"], 135: ["یلدا نزدیکه"],
  };
  const SUBS = {
    12: ["برنج", "روغن", "رب", "حبوبات", "قند و شکر"], 10: ["شیر", "ماست", "پنیر", "دوغ", "خامه"],
    6: ["مرغ", "گوشت", "ماهی", "تخم مرغ"], 4: ["میوه", "سبزی", "صیفی"], 17: ["تافی", "ویفر", "شکلات", "چیپس"],
    2: ["آب معدنی", "نوشابه", "آبمیوه", "دلستر"], 7: ["مربا", "عسل", "کره", "حلوا"],
  };
  const catOf = (id) => D.categories.find((c) => c.id === +id) || D.categories[0];
  const catItems = (id) => {
    const titles = CAT_PKGS[id] || ["کالاهای پر تخفیف", "مکمل های غذا"];
    return titles.flatMap((t) => pkg(t).items);
  };
  const subItems = (list, sub, i) => {
    const hit = list.filter((x) => x.n.includes(sub));
    return hit.length ? hit : list.filter((_, k) => k % 3 === i % 3);
  };

  const HOT = ["شیر", "برنج", "روغن", "تخمه", "پنیر", "انار", "ماست", "چای"];
  let RECENT = ["پنیر پیتزا", "روغن زیتون", "تافی"];

  const grid = (list) => MEXT && LOADING ? MEXT.skGrid() : MEXT && ERR ? MEXT.errorCard() : list.length
    ? `<div class="pgrid">${list.map(pcard).join("")}</div><div class="pend">${ic("check", 15, 2.4)} همه کالاها رو دیدی</div>`
    : "";
  const toolbar = (n) => `
    <div class="ptool">
      <span>${fa(n)} کالا</span>
      <button class="psort ${SORT ? "on" : ""}" data-sheet>${ic("sort", 16, 2)}${SORT ? SORTS.find(([k]) => k === SORT)[1] : "مرتب‌سازی"}${ic("down", 14, 2.4)}</button>
    </div>`;
  const back = (cls = "") => `<button class="pback ${cls}" data-back aria-label="بازگشت">${ic("back", 20, 2.2)}</button>`;
  const findBtn = (cls = "") => `<button class="pback ${cls}" data-search aria-label="جستجو">${ic("search", 19, 2.2)}</button>`;

  const catPage = (v) => {
    const c = catOf(v.id), subs = SUBS[c.id] || [];
    const all = catItems(c.id), list = sorted(v.sub == null ? all : subItems(all, subs[v.sub], v.sub));
    return `
      <header class="phdr">
        <div class="ptop">${back()}<h1>${c.name}</h1>${findBtn()}</div>
      </header>
      <div class="fcur pcats">${D.categories.map((k) => `
        <div class="fcur-t ${k.id === c.id ? "on" : ""}" data-cat="${k.id}" data-swap><span class="fcur-sq" style="clip-path:path('${squircle}');background:${halo(k.color || "#7ED882")}"><img src="${k.img}" loading="lazy" alt=""></span><span class="fcur-n">${k.name}</span></div>`).join("")}</div>
      ${subs.length ? `<div class="psubs">${["همه", ...subs].map((t, i) => `<button class="psub ${(v.sub == null ? 0 : v.sub + 1) === i ? "on" : ""}" data-sub-cat="${i - 1}">${t}</button>`).join("")}</div>` : ""}
      ${toolbar(list.length)}
      ${grid(list)}`;
  };

  const secPage = (v) => {
    const g = pkg(v.title), list = sorted(g.items);
    const deal = g.title === "کالاهای پر تخفیف";
    const head = deal ? `
      <header class="phero deal-h">
        <div class="ptop">${back("glass")}<span class="grow"></span>${findBtn("glass")}</div>
        <span class="deal-k">${ic("bolt", 15, 2.2)} فقط امروز</span>
        <h1>${MOR("پیشنهادِ امروز")}</h1>
        <div class="timer" data-timer><b>۰۰</b>:<b>۰۰</b>:<b>۰۰</b></div>
      </header>`
      : g.bg ? `
      <header class="phero" style="--c:${g.bg}">
        <i class="spc-orb"></i>
        <div class="ptop">${back("glass")}<span class="grow"></span>${findBtn("glass")}</div>
        <h1>${MOR(g.title)}</h1>
        ${g.titleImg ? `<img src="${g.titleImg}" alt="">` : ""}
      </header>`
      : `
      <header class="phdr">
        <div class="ptop">${back()}<h1>${sic(g.title)}${g.title}</h1>${findBtn()}</div>
      </header>`;
    return `${head}${toolbar(list.length)}${grid(list)}`;
  };

  const chips = (list, icon) => `<div class="pchips">${list.map((t) => `<button class="pchip" data-q="${t}">${ic(icon, 15, 2)}${t}</button>`).join("")}</div>`;
  const results = (q) => {
    const t = q.trim();
    if (!t) return `
      ${RECENT.length ? `<div class="psh"><b>جستجوهای اخیر</b><button data-clear-recent>پاک کردن</button></div>${chips(RECENT, "clock")}` : ""}
      <div class="psh"><b>جستجوهای پرطرفدار</b></div>${chips(HOT, "trend")}
      <div class="psh"><b>دسته‌بندی‌ها</b></div>
      <div class="fcur pcats">${D.categories.map((k) => `
        <div class="fcur-t" data-cat="${k.id}"><span class="fcur-sq" style="clip-path:path('${squircle}');background:${halo(k.color || "#7ED882")}"><img src="${k.img}" loading="lazy" alt=""></span><span class="fcur-n">${k.name}</span></div>`).join("")}</div>`;
    const list = sorted(P.filter((x) => x.n.includes(t)));
    const cats = D.categories.filter((c) => c.name.includes(t) || catItems(c.id).some((x) => x.n.includes(t))).slice(0, 6);
    if (!list.length && !cats.length) return `
      <div class="pnone">
        <span class="pnone-ic">${ic("search", 30, 2)}</span>
        <h4>برای «${t}» چیزی پیدا نکردیم</h4>
        <p>املای کلمه رو چک کن یا یکی از این‌ها رو امتحان کن</p>
        ${chips(HOT.slice(0, 5), "trend")}
      </div>`;
    return `
      ${cats.length ? `<div class="psh"><b>در دسته‌بندی‌ها</b></div><div class="prel">${cats.map((c) => `<button class="prel-c" data-cat="${c.id}" style="--c:${c.color || "#B9C2D0"}"><img src="${c.img}" alt="">${c.name}</button>`).join("")}</div>` : ""}
      ${toolbar(list.length)}
      ${grid(list)}`;
  };
  const searchPage = (v) => `
    <header class="phdr">
      <div class="ptop">${back()}
        <label class="pfield">${ic("search", 19, 2.2)}<input data-input value="${v.q}" placeholder="جستجو در مادر مارکت" enterkeyhint="search">${v.q ? `<button data-q="">${ic("x", 14, 2.6)}</button>` : ""}</label>
      </div>
    </header>
    <div id="sr">${results(v.q)}</div>`;

  const plp = () => {
    const v = view();
    return `<div class="plp fade">${v.t === "cat" ? catPage(v) : v.t === "sec" ? secPage(v) : searchPage(v)}</div>`;
  };
  const sortSheet = () => !sheet ? "" : `
    <div class="pscrim" data-sheet-close></div>
    <div class="psheet">
      <i class="pgrab"></i>
      <h4>مرتب‌سازی بر اساس</h4>
      ${[[null, "پیشنهاد مادر"], ...SORTS].map(([k, t]) => `<button class="popt ${SORT === k ? "on" : ""}" data-sort="${k || ""}">${t}<span class="radio"></span></button>`).join("")}
    </div>`;

  // ?view=cat:10 | search:شیر | sec:پایه و اساس opens a PLP directly.
  if (PLP && qs.get("view")) {
    const [t, ...rest] = qs.get("view").split(":"), a = rest.join(":");
    S.tab = "home";
    VIEWS.push(t === "cat" ? { t, id: +a, sub: null } : t === "sec" ? { t, title: a } : { t: "search", q: a });
  }

  const TABS = [["home", "home", "خانه"], ["cart", "cart", "سبدخرید"], ["orders", "orders", "سفارشات"], ["profile", "user", "پروفایل"]];
  // H brings its own cart and checkout (src/cart-h.js) and orders
  // (src/orders-h.js); both get the same small API.
  const API = {
    S, P, D, byId, ic, fa, pimg, MOR, counter, hamiImg: "assets/images/hamicard-front.webp",
    render: (keep) => render(keep),
    setTab: (t) => { S.tab = t; VIEWS.length = 0; EXTS.forEach((x) => x.onTab && x.onTab(t)); render(false); },
    placed: (...a) => EXTS.forEach((x) => x.placed && x.placed(...a)),
    mark, P,
    addrs: () => (PEXT ? PEXT.addrs() : []),
    getName: () => (PEXT ? PEXT.getName() : ["سارا", "محمدی"]),
    setName: (f, l) => PEXT && PEXT.setName(f, l),
    openCat: (x) => {
      const c = D.categories.find((k) => catItems(k.id).some((y) => y.id === x.id)) || D.categories[0];
      S.tab = "home"; VIEWS.push({ t: "cat", id: c.id, sub: null }); SORT = null; render(false);
    },
    retry: () => { ERR = false; render(false); },
    needName: (done) => (MEXT ? MEXT.needName(done) : false),
  };
  const EXT = PLP && window.MARKET_CART ? window.MARKET_CART(API) : null;
  const OEXT = PLP && window.MARKET_ORDERS ? window.MARKET_ORDERS(API) : null;
  const PEXT = PLP && window.MARKET_PROFILE ? window.MARKET_PROFILE(API) : null;
  const MEXT = PLP && window.MARKET_MORE ? window.MARKET_MORE(API) : null;
  const EXTS = [EXT, OEXT, PEXT, MEXT].filter(Boolean);
  const profileScreen = PEXT ? PEXT.screen : profile;
  const SCREENS = {
    home, cart: EXT ? EXT.screen : cart,
    orders: OEXT ? () => (MEXT && LOADING ? MEXT.skOrders() : OEXT.screen()) : orders, profile: OEXT ? () => OEXT.profile(profileScreen) : profileScreen,
  };

  const app = document.getElementById("app");
  let scrollTop = 0;
  const render = (keepScroll) => {
    const sc = app.querySelector(".scroll");
    scrollTop = keepScroll && sc ? sc.scrollTop : 0;
    const n = cartCount();
    app.innerHTML = `
      <div class="scroll">${S.tab === "home" && VIEWS.length ? plp() : SCREENS[S.tab]()}</div>${sortSheet()}${EXTS.map((x) => x.overlay()).join("")}
      <nav class="tabs" ${EXTS.some((x) => x.noTabs()) ? "hidden" : ""}>${TABS.map(([k, i, t]) => `<div class="tab ${S.tab === k ? "on" : ""}" data-tab="${k}">${ic(i, 22, S.tab === k ? 2.2 : 1.8)}<span class="l">${t}</span>${k === "cart" && n ? `<span class="cnt">${fa(n)}</span>` : ""}</div>`).join("")}</nav>`;
    app.querySelector(".scroll").scrollTop = scrollTop;
    const on = app.querySelector(".pcats .on");
    if (on) on.scrollIntoView({ inline: "center", block: "nearest" });
    EXTS.forEach((x) => x.after && x.after());
    const input = app.querySelector("[data-input]");
    if (input && focusSearch) { focusSearch = false; input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    save();
  };

  EXTS.forEach((x) => x.bind(app));
  app.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab],[data-add],[data-sub],[data-slot],[data-pay],[data-of],[data-clear]" +
      (PLP ? ",[data-cat],[data-sec],[data-search],[data-back],[data-sub-cat],[data-sheet],[data-sheet-close],[data-sort],[data-q],[data-clear-recent]" : ""));
    if (!t) return;
    const d = t.dataset;
    if (d.tab) { S.tab = d.tab; VIEWS.length = 0; EXTS.forEach((x) => x.onTab && x.onTab(d.tab)); return render(false); }
    if (PLP && !d.add && !d.sub) {
      const top = view();
      if (d.cat) {
        const v = { t: "cat", id: +d.cat, sub: null };
        if (top && top.t === "cat" && "swap" in d) VIEWS[VIEWS.length - 1] = v; else VIEWS.push(v);
        SORT = null;
        return render("swap" in d);
      }
      if (d.sec) { VIEWS.push({ t: "sec", title: d.sec }); SORT = null; return render(false); }
      if ("search" in d) { VIEWS.push({ t: "search", q: "" }); SORT = null; focusSearch = true; return render(false); }
      if ("back" in d) { VIEWS.pop(); SORT = null; return render(false); }
      if (d.subCat != null) { top.sub = +d.subCat < 0 ? null : +d.subCat; return render(true); }
      if ("sheet" in d) { sheet = true; return render(true); }
      if ("sheetClose" in d) { sheet = false; return render(true); }
      if (d.sort != null) { SORT = d.sort || null; sheet = false; return render(true); }
      if (d.q != null) {
        top.q = d.q;
        if (d.q) RECENT = [d.q, ...RECENT.filter((r) => r !== d.q)].slice(0, 5);
        focusSearch = !d.q;
        return render(false);
      }
      if ("clearRecent" in d) { RECENT = []; return render(true); }
    }
    if (d.add) S.cart[d.add] = (S.cart[d.add] || 0) + 1;
    if (d.sub) { S.cart[d.sub]--; if (S.cart[d.sub] <= 0) delete S.cart[d.sub]; }
    if (d.slot) S.slot = +d.slot;
    if (d.pay) S.pay = d.pay;
    if (d.of) S.of = d.of;
    if ("clear" in d) S.cart = {};
    render(true);
  });
  app.addEventListener("input", (e) => {
    if (!e.target.matches("[data-input]")) return;
    view().q = e.target.value;
    app.querySelector("#sr").innerHTML = results(view().q);
  });
  app.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.matches("[data-input]") || !e.target.value.trim()) return;
    const q = e.target.value.trim();
    RECENT = [q, ...RECENT.filter((r) => r !== q)].slice(0, 5);
    e.target.blur();
  });
  // Slider dots follow the scroll position.
  app.addEventListener("scroll", (e) => {
    const el = e.target;
    if (!el.classList || !el.classList.contains("slides")) return;
    const i = Math.round(Math.abs(el.scrollLeft) / (el.querySelector(".sl").offsetWidth + 10));
    app.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === i));
  }, true);

  // Live details: countdown to midnight, rotating search hint, slider autoplay.
  const HINTS = ["«شیر»", "«برنج طارم»", "«پنیر پیتزا»", "«انار»", "«روغن»", "«تخمه»"];
  const faDigits = (s) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  let tick = 0;
  const live = () => {
    const t = app.querySelector("[data-timer]");
    if (t) {
      const now = new Date(), end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const r = Math.floor((end - now) / 1000);
      const parts = [Math.floor(r / 3600), Math.floor((r % 3600) / 60), r % 60];
      t.querySelectorAll("b").forEach((b, i) => (b.textContent = faDigits(String(parts[i]).padStart(2, "0"))));
    }
  };
  setInterval(() => {
    tick++;
    live();
    if (tick % 3 === 0) {
      const ph = app.querySelector("[data-ph]");
      if (ph) { ph.classList.remove("in"); void ph.offsetWidth; ph.textContent = HINTS[(tick / 3) % HINTS.length]; ph.classList.add("in"); }
    }
    if (tick % 4 === 0 && !qs.has("still")) {
      const sl = app.querySelector(".slides");
      if (sl) {
        const w = sl.querySelector(".sl").offsetWidth + 10;
        const i = (Math.round(Math.abs(sl.scrollLeft) / w) + 1) % D.slider.length;
        sl.scrollTo({ left: -i * w, behavior: "smooth" });
      }
    }
  }, 1000);

  render(false);
  live();
  if (LOADING) setTimeout(() => { LOADING = false; render(true); app.querySelector(".scroll").classList.add("xreveal"); }, 1600);
})();
