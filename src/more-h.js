// The rest of the market for H: product details (PdpModal), the address
// picker opened from the home header (SelectAddressModal + MarketAddressModal),
// the login page (app/market/auth with LoginCom / OtpCom) and the small
// global modals and states. Rules and strings follow the app.
window.MARKET_MORE = (api) => {
  const { S, ic, fa, MOR, byId, pimg } = api;
  const qs = new URLSearchParams(location.search);
  const pd = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const en = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
  const app = () => document.getElementById("app");
  const render = (keep = true) => api.render(keep);
  const tm = (n) => `${fa(n)}<small>تومان</small>`;

  // ---------- catalogue rules (CartItemsContext) ----------
  const KG = (x) => x.u !== "عدد";
  const step = (x) => (KG(x) ? 0.5 : 1);
  const maxOf = (x) => Math.floor((x.max || 0) / step(x)) * step(x);
  const ration = (x) => x.id % 7 === 0;
  // Brand isn't in the snapshot; the last word of the name usually is it.
  const brandOf = (x) => {
    const w = x.n.replace(/\(.*?\)/g, "").trim().split(/\s+/).pop();
    return w && !/\d|%/.test(w) && w.length > 1 ? w : "سایر";
  };

  // ---------- state ----------
  const M = {
    pdp: null, zoom: false,
    sheet: null, pick: null, del: null, deleting: false, changing: false,
    guest: qs.has("guest"), active: qs.has("noaddr") ? null : 1, local: null,
    map: { step: 1, q: "", searching: false, results: null, city: "تهران", cityOpen: false, details: "", plate: "", unit: "", title: "", err: false, saving: false, where: "تهران، خیابان شریعتی، بالاتر از پل سیدخندان" },
    auth: qs.has("auth") ? { step: 1, mobile: "", code: "", busy: false, end: 0, back: null } : null,
    offline: qs.has("offline"), name: null, retrying: false,
    // UpdateModal (store update, ?update=force or ?update) and EasUpdateModal (?ota).
    update: qs.has("update") ? (qs.get("update") === "force" ? "force" : "soft") : qs.has("ota") ? "ota" : null,
  };
  if (qs.has("noaddr")) api.addrs().length = 0;
  const BRANCH = { 1: "ولیعصر", 2: "ونک" };
  const addrOf = () => (M.guest ? M.local : api.addrs().find((a) => a.id === M.active) || api.addrs()[0] || null);

  // ---------- product details ----------
  const qtyBox = (x) => {
    const q = S.cart[x.id] || 0, mx = maxOf(x);
    if (mx <= 0) return `<button class="xbuy" disabled>افزودن به سبد</button>`;
    if (!q) return `<button class="xbuy" data-m="buy">افزودن به سبد</button>`;
    const atMin = q - step(x) < step(x) - 1e-9;
    return `
      <div class="xqty">
        <button data-m="inc" aria-label="افزودن تعداد محصول" ${q + step(x) > mx + 1e-9 ? "disabled" : ""}>${ic("plus", 20, 2.4)}</button>
        <span><b>${KG(x) ? fa(Number(q.toFixed(1))) : fa(q)}</b>${KG(x) ? "<small>کیلو گرم</small>" : ""}</span>
        <button data-m="dec" aria-label="${atMin ? "حذف محصول از سبد خرید" : "کم کردن تعداد محصول"}">${ic(atMin ? "trash" : "minus", 20, 2.2)}</button>
      </div>`;
  };
  const pdp = () => {
    const x = byId(M.pdp), oos = maxOf(x) <= 0;
    return `<div class="cscrim" data-m="close"></div>
      <div class="xsheet" role="dialog" aria-label="${x.n}">
        <div class="xtop"><button class="cx" data-m="close" aria-label="بستن جزئیات محصول">${ic("x", 18, 2.4)}</button></div>
        <div class="xbody">
          <button class="ximg ${oos ? "oos" : ""}" data-m="zoom" ${x.img ? "" : "disabled"}>${pimg(x)}${ration(x) ? `<span class="ctag xration">کالابرگ</span>` : ""}</button>
          <div class="xinfo">
            <h2>${x.n}</h2>
            ${x.dec ? `<p>${x.dec}</p>` : ""}
            <dl class="xmeta">
              <div><dt>برنــد کالا</dt><dd>${brandOf(x)}</dd></div>
              <div data-m="cat" role="button"><dt>دسته‌بندی</dt><dd>${x.cat || "سایر"}${ic("chev", 14, 2.4)}</dd></div>
            </dl>
          </div>
        </div>
        <div class="xbar">
          <div class="xpr">${oos ? `<span class="xoos">ناموجود</span>` : `
            ${x.off ? `<span class="xold"><s>${fa(x.o)}</s><i>٪${fa(x.off)}</i></span>` : ""}
            <b>${tm(x.p)}</b>`}
          </div>
          ${qtyBox(x)}
        </div>
      </div>
      ${M.zoom ? `<div class="xzoom" data-m="unzoom"><div>${pimg(x)}</div></div>` : ""}`;
  };

  // ---------- address picker ----------
  const header = () => {
    const a = addrOf();
    if (!a) return `<button class="locB xask" data-m="addr">${ic("pin", 14, 2.2)}آدرس خود را انتخاب کنید<b>انتخاب آدرس</b></button>`;
    return `<button class="locB" data-m="addr">${ic("pin", 14, 2.2)}<span class="xloc">${a.l}</span>${ic("down", 13, 2.6)}</button>`;
  };
  const selectSheet = () => {
    const list = api.addrs(), busy = M.changing;
    return `
      <div class="csheet-h xsh-h"><h4>${ic("pin", 19, 2)}انتخاب آدرس</h4><button class="cx" data-m="close" aria-label="بستن انتخاب آدرس">${ic("x", 16, 2.4)}</button></div>
      <button class="xadd" data-m="mapopen">${ic("plus", 16, 2.4)}افزودن آدرس جدید</button>
      <div class="xlist ${busy ? "busy" : ""}">${list.length ? list.map((a) => `
        <div class="xaddr ${M.pick === a.id ? "on" : ""}" data-m="pick" data-id="${a.id}" role="radio" aria-checked="${M.pick === a.id}">
          <i class="xradio"></i>
          <div class="grow"><b>${a.t || " آدرس"}</b><span>${a.l}</span></div>
          <button class="xdel" data-m="del" data-id="${a.id}" aria-label="حذف آدرس ${a.t}">${ic("trash", 16, 2)}</button>
        </div>`).join("") : `<p class="xnone">آدرسی ثبت نشده</p>`}
      </div>
      <div class="xfoot"><button class="cbtn wide" data-m="save" ${busy ? "disabled" : ""}>${M.guest ? "ورود / ثبت نام" : " ذخیره"}</button></div>`;
  };
  const MAP = `<svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice"><rect width="360" height="300" fill="#E9F0F7"/><path d="M250 -10c30 70 10 130 70 160s30 80 60 140" fill="none" stroke="#CFE2F6" stroke-width="24"/><ellipse cx="80" cy="80" rx="64" ry="36" fill="#DDEBC8"/><ellipse cx="300" cy="260" rx="50" ry="26" fill="#DDEBC8"/><g stroke="#fff" stroke-linecap="round" fill="none"><path d="M-10 170h380M150 -10v320" stroke-width="13"/><path d="M-10 60l140 20M230 -10l-30 320M20 300l80-110M260 240h110M300 -10v110" stroke-width="7"/></g></svg>`;
  const RESULTS = (q) => [
    [`${q}`, `${M.map.city}، منطقه ۳، ${q}`],
    [`میدان ${q}`, `${M.map.city}، منطقه ۶، میدان ${q}`],
    [`کوچه ${q}`, `${M.map.city}، منطقه ۲، خیابان ولیعصر، کوچه ${q}`],
  ];
  const mapSheet = () => {
    const m = M.map;
    if (m.step === 1) return `
      <div class="csheet-h"><h4>انتخاب آدرس روی نقشه</h4><button class="cx" data-m="close" aria-label="بستن انتخاب آدرس روی نقشه">${ic("x", 16, 2.4)}</button></div>
      <div class="xmap">${MAP}
        <div class="xfind">
          <label>${ic("search", 18, 2)}<input data-mi="q" value="${m.q}" placeholder="... جستجوی محله، خیابان و "></label>
          <button class="xcity ${m.cityOpen ? "open" : ""}" data-m="city">${m.city || "شهر"}${ic("down", 13, 2.6)}</button>
        </div>
        ${m.cityOpen ? `<div class="xdrop">${["تهران", "کرج", "اصفهان"].map((c) => `<button data-m="setcity" data-c="${c}">${c}</button>`).join("")}</div>`
          : m.searching ? `<div class="xdrop"><p>در حال جستجو...</p></div>`
          : m.results ? `<div class="xdrop">${m.results.map(([t, l], i) => `<button data-m="res" data-i="${i}">${ic("pin", 15, 2)}<span><b>${t}</b><small>${l}</small></span></button>`).join("")}</div>` : ""}
        <span class="cpin big"><b>سفارش در این محل تحویل داده می‌شود</b><i></i></span>
      </div>
      <p class="pa-line">${ic("pin", 15, 2)}${m.where || "آدرس انتخاب نشده است"}</p>
      <div class="cpair">
        ${M.guest && S.tab !== "profile" ? `<button class="cbtn ghost" data-m="login">ورود و ثبت نام</button>` : ""}
        <button class="cbtn" data-m="mapnext">ثبت موقعیت</button>
      </div>`;
    return `
      <div class="csheet-h"><h4>انتخاب آدرس روی نقشه</h4></div>
      <div class="xprev">${MAP}<button data-m="mapback">ویرایش موقعیت</button></div>
      <label class="clbl">جزییات آدرس<div class="xlock"><span>${m.where}، </span><textarea data-mi="details" placeholder="جزئیات بیشتر آدرس را بنویسید...">${m.details}</textarea></div></label>
      <div class="wtwo">
        <label class="clbl ${m.err ? "bad" : ""}" data-plate><span class="xreq">پلاک<i>*</i><em>${m.err ? "این فیلد الزامی است" : ""}</em></span><input class="cfield" data-mi="plate" inputmode="numeric" value="${pd(m.plate)}"></label>
        <label class="clbl">واحد<input class="cfield" data-mi="unit" inputmode="numeric" value="${pd(m.unit)}"></label>
      </div>
      <label class="clbl">عنوان<input class="cfield" data-mi="title" value="${m.title}"></label>
      <div class="xfoot"><button class="cbtn wide ${m.err ? "dim" : ""}" data-m="mapsave" ${m.saving ? "disabled" : ""}>${m.saving ? "در حال ثبت..." : "تایید و ثبت آدرس"}</button></div>`;
  };

  // ---------- login page ----------
  const authPage = () => {
    const a = M.auth;
    const top = (t) => `<div class="xa-top"><h2>${t}</h2><button data-m="asguest">ورود کاربر مهمان</button></div>`;
    const body = a.step === 1 ? `
      ${top("ورود یا ثبت‌نام")}
      <p class="xa-hi"><b>${MOR("سلام!")}</b>لطفا شماره موبایل خود را وارد کنید.</p>
      <input class="cfield" data-mi="mobile" inputmode="numeric" maxlength="11" value="${pd(a.mobile)}" placeholder="مثال  ۰۹۱۱۲۳۴۴۶۷۳۹" autofocus>
      <p class="cerr" data-merr>${a.mobile.length > 1 && !a.mobile.startsWith("09") ? "شماره موبایل وارد شده معتبر نیست" : ""}</p>
      <p class="xa-terms">ورود شما به معنای پذیرش <a>شرایط و قوانین مادرمارکت </a>است .</p>
      <button class="cbtn wide" data-m="send" data-ok="mobile" ${a.mobile.length === 11 && !a.busy ? "" : "disabled"}>${a.busy ? `<i class="xspin"></i>` : " ادامه "}</button>` : `
      ${top("کد تایید")}
      <p class="xa-hi">کد ارسال‌شده به شماره ${pd(a.mobile)} را وارد کنید</p>
      <label class="cotp n5"><input data-mi="code" inputmode="numeric" maxlength="5" autocomplete="one-time-code" autofocus>${[0, 1, 2, 3, 4].map(() => "<span></span>").join("")}</label>
      <div class="cotp-row"><button data-m="editnum">${ic("note", 15, 2)}ویرایش شماره موبایل</button><button data-m="resend" data-xcd-btn> دریافت مجدد کد <b data-xcd></b></button></div>
      <button class="cbtn wide" data-m="verify" ${a.busy ? "disabled" : ""}>${a.busy ? `<i class="xspin"></i>` : " ادامه "}</button>`;
    return `<div class="xauth">
      <div class="xa-logo">${api.mark(64)}<span class="mor">مادر مارکت</span></div>
      <div class="xa-card">${body}</div>
    </div>`;
  };

  // ---------- small global modals ----------
  // NameRequiredModal: asked once, right before an order goes in.
  const nameSheet = () => {
    const n = M.name;
    const fl = (k, label, err) => `
      <label class="pfl"><input class="cfield ${n.tried && !n[k].trim() ? "bad" : ""}" data-mi="${k}" value="${n[k]}" placeholder=" "><span>${label}</span></label>
      <p class="cerr" data-nerr="${k}">${n.tried && !n[k].trim() ? err : ""}</p>`;
    return `<div class="cscrim" data-m="namex"></div><div class="csheet xname" role="dialog">
      <h4 class="xname-t">قبل از ثبت سفارش</h4>
      <p class="csub">لطفاً نام و نام خانوادگی خود را وارد کنید.</p>
      ${fl("f", "نام", "نام را وارد کنید")}
      ${fl("l", "نام خانوادگی", "نام خانوادگی را وارد کنید")}
      <button class="cbtn wide" data-m="namesave" data-ok="name" ${n.f.trim() && n.l.trim() && !n.busy ? "" : "disabled"}>${n.busy ? "در حال ذخیره..." : "ثبت تغییرات"}</button>
    </div>`;
  };

  // QueryErrorState, with the screen's own title when it has one.
  const errorCard = (t = "خطا در دریافت اطلاعات", b = "اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.", retry = true) => `
    <div class="xerr fade">
      <span class="xerr-i">!</span>
      <h4>${t}</h4>
      <p>${b}</p>
      ${retry ? `<button class="cbtn" data-m="retry" ${M.retrying ? "disabled" : ""}>${M.retrying ? `<i class="xspin"></i>` : "تلاش دوباره"}</button>` : ""}
    </div>`;

  // Skeletons: one quiet shimmer over the whole screen (MarketSkeletonProvider).
  const sk = (w, h, r = 8, x = "") => `<i class="xsk" style="width:${w};height:${h ? `${h}px` : "auto"};border-radius:${r}px;${x}"></i>`;
  const skCard = () => `<div class="xsk-pc">${sk("100%", 0, 15, "aspect-ratio:1")}${sk("90%", 11, 6, "margin-top:10px")}${sk("64%", 11, 6, "margin-top:7px")}${sk("46%", 14, 6, "margin-top:12px")}</div>`;
  const skGrid = (n = 6) => `<div class="xskel"><div class="pgrid">${Array.from({ length: n }, skCard).join("")}</div></div>`;
  const skHome = () => `<div class="xskel">
      <div class="xsk-h">${sk("44px", 44, 15)}<div class="grow">${sk("40%", 14)}${sk("62%", 11, 6, "margin-top:8px")}</div>${sk("44px", 44, 15)}</div>
      ${sk("calc(100% - 32px)", 50, 16, "margin:14px 16px 0")}
      <div class="xsk-cats">${Array.from({ length: 5 }, () => `<div>${sk("64px", 64, 20)}${sk("48px", 10, 5, "margin-top:8px")}</div>`).join("")}</div>
      ${sk("calc(100% - 32px)", 150, 22, "margin:22px 16px 0")}
      <div class="xsk-t">${sk("120px", 16)}${sk("60px", 12)}</div>
      <div class="xsk-row">${Array.from({ length: 3 }, skCard).join("")}</div>
      <div class="xsk-t">${sk("96px", 16)}${sk("60px", 12)}</div>
      <div class="xsk-row">${Array.from({ length: 3 }, skCard).join("")}</div>
    </div>`;
  const skOrders = () => `<header class="ohdr"><h1>سفارشات</h1><div class="ochips">${[70, 64, 84].map((w) => sk(`${w}px`, 34, 12)).join("")}</div></header>
    <div class="xskel olist">${Array.from({ length: 4 }, () => `<div class="ocard">
      <div class="ohead">${sk("55%", 14)}${sk("60px", 20, 10)}</div>${sk("70%", 12, 6, "margin-top:12px")}${sk("45%", 12, 6, "margin-top:8px")}
      <div class="xsk-th">${Array.from({ length: 4 }, () => sk("52px", 52, 14)).join("")}</div>${sk("100%", 40, 13, "margin-top:12px")}</div>`).join("")}</div>`;

  // ---------- overlay ----------
  const overlay = () => {
    let out = "";
    if (M.offline) out += `<div class="xnet" role="alert" aria-live="polite"><i></i>اتصال اینترنت برقرار نیست</div>`;
    if (M.auth) return out + authPage();
    if (M.sheet === "select") out += `<div class="cscrim" data-m="close"></div><div class="csheet xsel">${selectSheet()}</div>`;
    if (M.sheet === "map") out += `<div class="cscrim" ${M.map.step === 1 ? "" : 'data-m="close"'}></div><div class="csheet xmapsheet">${mapSheet()}</div>`;
    if (M.del) out += `<div class="cscrim" data-m="delno"></div><div class="cmodal">
      <div class="cmodal-h"><h4>حذف آدرس</h4><button class="cx" data-m="delno" aria-label="بستن" ${M.deleting ? "disabled" : ""}>${ic("x", 16, 2.4)}</button></div>
      <p>آیا از حذف این آدرس مطمئن هستید؟</p>
      <div class="cpair"><button class="cbtn danger" data-m="delok" ${M.deleting ? "disabled" : ""}>${M.deleting ? `<i class="xspin"></i>در حال حذف...` : "حذف"}</button><button class="cbtn ghost" data-m="delno" ${M.deleting ? "disabled" : ""}>انصراف</button></div></div>`;
    if (M.changing) out += `<div class="cload"><div><i></i><b>در حال تغییر آدرس...</b></div></div>`;
    if (M.pdp) out += pdp();
    if (M.name) out += nameSheet();
    if (M.update === "ota") out += `<div class="cscrim" data-m="later"></div><div class="csheet xupd">
      <div class="xupd-art">${api.mark(34)}</div>
      <p>نسخه جدید آماده نصب است. برای اعمال بروزرسانی، روی «بروزرسانی کن» بزنید.</p>
      <div class="cpair"><button class="cbtn" data-m="reload">بروزرسانی کن</button><button class="cbtn ghost" data-m="later">بعدا</button></div></div>`;
    else if (M.update) out += `<div class="cscrim" ${M.update === "force" ? "" : 'data-m="later"'}></div><div class="cmodal xupd">
      <div class="cmodal-h"><h4>بروزرسانی</h4></div>
      <div class="xupd-art">${api.mark(34)}</div>
      <p>نسخه جدید اپلیکیشن آماده دانلود است. برای استفاده از آخرین امکانات و تجربه بهتر، لطفا برنامه را به‌روزرسانی کنید.</p>
      <div class="cpair ${M.update === "force" ? "one" : ""}"><button class="cbtn" data-m="store">به‌روزرسانی</button>${M.update === "force" ? "" : `<button class="cbtn ghost" data-m="later">بعدا</button>`}</div></div>`;
    return out;
  };

  // ---------- behaviour ----------
  let toastTimer, searchTimer, cdTimer;
  const toast = (msg) => setTimeout(() => {
    app().querySelectorAll(".ctoast").forEach((n) => n.remove());
    const el = document.createElement("div");
    el.className = "ctoast"; el.textContent = msg; app().appendChild(el);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 3000);
  }, 0);
  const openMap = () => { Object.assign(M.map, { step: 1, q: "", results: null, searching: false, cityOpen: false, details: "", plate: "", unit: "", title: "", err: false, saving: false }); M.sheet = "map"; render(); };
  const openAuth = () => { M.sheet = null; M.pdp = null; M.auth = { step: 1, mobile: "", code: "", busy: false, end: 0, back: S.tab }; render(false); };
  const startCd = () => { M.auth.end = Date.now() + 120000; };
  const ACT = {
    close: () => { M.sheet = null; M.pdp = null; M.zoom = false; M.name = null; render(); },
    // product
    zoom: () => { M.zoom = true; render(); },
    unzoom: () => { M.zoom = false; render(); },
    buy: () => {
      const x = byId(M.pdp);
      if (!addrOf()) { M.pdp = null; return openMap(); }
      S.cart[x.id] = step(x); render();
    },
    inc: () => { const x = byId(M.pdp); if (maxOf(x) <= 0) return toast("محصول ناموجود است"); S.cart[x.id] = Number(((S.cart[x.id] || 0) + step(x)).toFixed(1)); render(); },
    dec: () => {
      const x = byId(M.pdp), q = Number(((S.cart[x.id] || 0) - step(x)).toFixed(1));
      if (q < step(x) - 1e-9) delete S.cart[x.id]; else S.cart[x.id] = q;
      render();
    },
    cat: () => { const x = byId(M.pdp); M.pdp = null; M.zoom = false; api.openCat(x); },
    // address
    addr: () => {
      if (M.guest) return openMap();
      M.pick = (addrOf() || {}).id || null; M.sheet = "select"; render();
    },
    pick: (d) => { if (!M.changing) { M.pick = +d.id; render(); } },
    mapopen: openMap,
    save: () => {
      if (M.guest) {
        if (!M.local) return toast("لطفاً یک آدرس انتخاب کنید");
        M.sheet = null; return openAuth();
      }
      if (!M.pick) return toast("لطفاً یک آدرس انتخاب کنید");
      if (M.pick === M.active) { M.sheet = null; return render(); }
      M.changing = true; render();
      setTimeout(() => {
        const moved = BRANCH[M.pick] !== BRANCH[M.active];
        M.active = M.pick; M.changing = false; M.sheet = null;
        if (moved) S.cart = {};
        render(); toast(moved ? "آدرس با موفقیت تغییر کرد و سبد خرید خالی شد" : "آدرس با موفقیت تغییر کرد");
      }, 900);
    },
    del: (d) => { M.del = +d.id; render(); },
    delno: () => { if (!M.deleting) { M.del = null; render(); } },
    delok: () => {
      M.deleting = true; render();
      setTimeout(() => {
        const list = api.addrs(), i = list.findIndex((a) => a.id === M.del);
        if (i >= 0) list.splice(i, 1);
        if (M.pick === M.del) M.pick = null;
        if (M.active === M.del) M.active = list[0] ? list[0].id : null;
        M.del = null; M.deleting = false; render(); toast("آدرس مورد نظر حذف شد");
      }, 700);
    },
    city: () => { M.map.cityOpen = !M.map.cityOpen; M.map.results = null; render(); },
    setcity: (d) => { Object.assign(M.map, { city: d.c, cityOpen: false, q: "", results: null, where: `${d.c}، میدان مرکزی شهر` }); render(); },
    res: (d) => { const [, l] = M.map.results[+d.i]; Object.assign(M.map, { where: l, results: null, q: "" }); render(); },
    login: () => { M.sheet = null; openAuth(); },
    mapnext: () => {
      if (M.guest) {
        M.local = { id: 0, t: "", l: M.map.where };
        M.sheet = null; render(); return toast("آدرس انتخاب شد");
      }
      M.map.step = 2; render();
    },
    mapback: () => { M.map.step = 1; render(); },
    mapsave: () => {
      const m = M.map;
      if (!m.plate) { m.err = true; return render(); }
      m.saving = true; render();
      setTimeout(() => {
        const l = `${m.where}${m.details ? "، " + m.details : ""}${m.plate && m.unit ? `، پلاک:${pd(m.plate)}، واحد:${pd(m.unit)}،` : `، پلاک:${pd(m.plate)}،`}`;
        const a = { id: Date.now(), t: m.title.trim(), l };
        api.addrs().push(a); M.active = a.id; m.saving = false; M.sheet = null;
        render(); toast("موقعیت انتخابی شما با موفقیت ثبت شد.");
      }, 800);
    },
    // login
    asguest: () => { M.auth = null; api.setTab("home"); },
    send: () => {
      const a = M.auth;
      if (a.mobile.length !== 11) return toast("لطفا شماره موبایل ۱۱ رقمی معتبر وارد کنید.");
      a.busy = true; render();
      setTimeout(() => { a.busy = false; a.step = 2; a.code = ""; startCd(); render(); toast("کد تایید به شماره موبایل شما ارسال شد."); }, 700);
    },
    editnum: () => { M.auth.step = 1; M.auth.code = ""; render(); },
    resend: () => {
      if (M.auth.end > Date.now()) return;
      M.auth.code = ""; startCd(); render(); toast("کد تایید مجدد ارسال شد.");
    },
    verify: () => {
      const a = M.auth;
      if (a.code.length < 4) return toast("لطفا کد تایید دریافت شده را وارد کنید.");
      a.busy = true; render();
      setTimeout(() => {
        if (a.code === "00000") { a.busy = false; render(); return toast("کد تایید نامعتبر است."); }
        const pending = M.guest && M.local;
        M.guest = false;
        if (pending) { const n = { id: Date.now(), t: "", l: M.local.l }; api.addrs().push(n); M.active = n.id; M.local = null; }
        const back = a.back; M.auth = null;
        if (back) api.setTab(back); else render(false);
        if (pending) { toast("موقعیت انتخابی شما با موفقیت ثبت شد."); setTimeout(() => toast("ورود شما با موفقیت انجام شد."), 1600); } else toast("ورود شما با موفقیت انجام شد.");
      }, 700);
    },
    namex: () => { M.name = null; render(); toast("برای ثبت سفارش، وارد کردن نام و نام خانوادگی الزامی است"); },
    namesave: () => {
      const n = M.name;
      n.tried = true;
      if (!n.f.trim() || !n.l.trim()) return render();
      n.busy = true; render();
      setTimeout(() => {
        api.setName(n.f.trim(), n.l.trim());
        const done = n.done; M.name = null; render(); toast("اطلاعات کاربری ذخیره شد");
        setTimeout(done, 350);
      }, 700);
    },
    later: () => { M.update = null; render(); },
    reload: () => location.reload(),
    store: () => window.open("https://cafebazaar.ir", "_blank", "noopener"),
    retry: () => {
      M.retrying = true; render();
      setTimeout(() => { M.retrying = false; api.retry(); }, 900);
    },
  };
  const onClick = (e) => {
    const t = e.target.closest("[data-m]");
    if (t && app().contains(t) && !t.disabled) {
      const fn = ACT[t.dataset.m];
      if (fn) { e.stopPropagation(); return fn(t.dataset); }
    }
    // Product cards open the details sheet from the image or name; the
    // counter is its own control.
    if (e.target.closest("[data-add],[data-sub],[data-c],[data-o],[data-p],.ctr,.cqty,button")) return;
    const card = e.target.closest("[data-pdp]");
    if (card) { e.stopPropagation(); M.pdp = +card.dataset.pdp; M.zoom = false; render(); }
  };

  const sync = () => {
    const root = app();
    const cd = root.querySelector("[data-xcd]");
    clearInterval(cdTimer);
    if (cd && M.auth) {
      const tick = () => {
        const r = Math.max(0, Math.ceil((M.auth.end - Date.now()) / 1000));
        cd.textContent = pd(`${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`);
        root.querySelector("[data-xcd-btn]").classList.toggle("ready", !r);
        if (!r) clearInterval(cdTimer);
      };
      tick(); cdTimer = setInterval(tick, 1000);
    }
    root.querySelectorAll(".cotp").forEach((l) => {
      const v = M.auth ? M.auth.code : "";
      l.querySelectorAll("span").forEach((s, i) => { s.textContent = v[i] ? pd(v[i]) : ""; s.classList.toggle("f", i === Math.min(v.length, 4)); });
    });
  };
  const onInput = (e) => {
    const el = e.target, k = el.dataset && el.dataset.mi;
    if (!k) return;
    const m = M.map;
    if (k === "q") {
      m.q = el.value; clearTimeout(searchTimer);
      if (m.q.trim().length < 3) { if (m.results || m.searching) { m.results = null; m.searching = false; render(); refocus(k); } return; }
      searchTimer = setTimeout(() => {
        m.searching = true; render(); refocus(k);
        setTimeout(() => { m.searching = false; m.results = RESULTS(m.q.trim()); render(); refocus(k); }, 600);
      }, 500);
    }
    if (k === "details" || k === "title") m[k] = el.value;
    if (k === "plate" || k === "unit") {
      m[k] = en(el.value); el.value = pd(m[k]);
      if (k === "plate" && m.err !== !m.plate) { m.err = !m.plate; const l = app().querySelector("[data-plate]"); l.classList.toggle("bad", m.err); l.querySelector("em").textContent = m.err ? "این فیلد الزامی است" : ""; app().querySelector('[data-m="mapsave"]').classList.toggle("dim", m.err); }
    }
    if (k === "f" || k === "l") {
      M.name[k] = el.value;
      const ok = M.name.f.trim() && M.name.l.trim();
      app().querySelector('[data-ok="name"]').disabled = !ok;
      if (el.value.trim()) { el.classList.remove("bad"); app().querySelector(`[data-nerr="${k}"]`).textContent = ""; }
    }
    if (k === "mobile") {
      M.auth.mobile = en(el.value).slice(0, 11); el.value = pd(M.auth.mobile);
      const v = M.auth.mobile;
      app().querySelector("[data-merr]").textContent = v.length > 1 && !v.startsWith("09") ? "شماره موبایل وارد شده معتبر نیست" : "";
      app().querySelector('[data-ok="mobile"]').disabled = v.length !== 11;
    }
    if (k === "code") {
      M.auth.code = en(el.value).slice(0, 5); el.value = M.auth.code; sync();
      if (M.auth.code.length === 5) { el.blur(); setTimeout(() => M.auth && M.auth.code.length === 5 && !M.auth.busy && ACT.verify(), 300); }
    }
  };
  const refocus = (k) => {
    const i = app().querySelector(`[data-mi="${k}"]`);
    if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  };
  const onKey = (e) => { if (e.key === "Enter" && e.target.dataset && e.target.dataset.mi === "mobile" && M.auth.mobile.length === 11) ACT.send(); };

  if (qs.has("pdp")) M.pdp = +qs.get("pdp") || api.P[0].id;
  if (qs.has("addr")) setTimeout(() => ACT.addr(), 0);

  return {
    screen: null,
    overlay,
    noTabs: () => !!M.auth,
    onTab: () => { M.sheet = null; M.pdp = null; },
    bind: (root) => { root.addEventListener("click", onClick, true); root.addEventListener("input", onInput); root.addEventListener("keydown", onKey); },
    after: sync,
    header,
    login: openAuth,
    // Returns true when it stepped in; `done` runs once the name is saved.
    needName: (done) => {
      const [f, l] = api.getName();
      if (f.trim() && l.trim()) return false;
      M.name = { f, l, tried: false, busy: false, done }; render(); return true;
    },
    errorCard, skGrid, skHome, skOrders,
  };
};
