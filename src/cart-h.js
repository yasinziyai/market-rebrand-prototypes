// Cart and checkout for H. Same rules, steps and strings as the real app
// (app/market/(tabs)/cart/index.tsx and checkout.tsx); only the look is new.
// app.js calls window.MARKET_CART(api) on pages with the "plp" body class.
// Prices in the snapshot are already in Toman.
window.MARKET_CART = (api) => {
  const { S, P, D, byId, ic, fa, pimg, MOR, counter } = api;
  const pd = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const en = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
  const tm = (n) => `${fa(n)}<small>تومان</small>`;
  const hm = (h, m = 0) => pd(`${h}:${String(m).padStart(2, "0")}`);
  const app = () => document.getElementById("app");

  // ---------- catalogue rules ----------
  const KG = (x) => x.u !== "عدد";
  const step = (x) => (KG(x) ? 0.5 : 1);
  const maxOf = (x) => x.max || 10;
  const special = (x) => (x.id % 3 === 0 ? Math.round((x.p * 0.95) / 100) * 100 : null);
  const qtyText = (x, q) => (KG(x) ? fa(Number(q.toFixed(1))) : fa(q));

  // ---------- state (memory only, so a reload starts clean) ----------
  const qs = new URLSearchParams(location.search);
  const CT = {
    page: qs.get("tab") === "checkout" ? "checkout" : "cart",
    guest: qs.has("guest"), slot: null, note: "", noteOpen: true, sheet: null, sheetFrom: null,
    gone: [], undo: {}, similar: {},
    timePick: "fast", slotDay: 0, slotPick: null,
    mobile: "", authStep: 1, authCode: "", cdEnd: 0,
    method: null, wallet: false, ration: "", unitDoor: false, recipient: null, recName: "", recPhone: "",
    coupon: null, couponIn: "", checking: false, addr: 0, addrPick: 0,
    otp: "", otpErr: "", verifying: false, loading: false, success: false,
  };
  if (qs.get("tab") === "checkout") S.tab = "cart";
  const warn = qs.has("warn");

  // One low-stock row and one out-of-stock row, so their states can be seen.
  const pk = (t) => D.packages.find((g) => g.title === t);
  const lowX = pk("لبنیات با کیفیت").items.find((x) => !S.cart[x.id]) || P[3];
  const outX = pk("پایه و اساس").items.find((x) => !S.cart[x.id] && x.id !== lowX.id) || P[5];
  CT.gone = [{ id: lowX.id, q: Math.max(maxOf(lowX) + 1, 2), kind: "low" }, { id: outX.id, q: 1, kind: "out" }];
  if (qs.has("empty")) CT.gone = [];
  const similarOf = (x) => pk("پایه و اساس").items.filter((y) => y.id !== x.id && !S.cart[y.id]).slice(0, 4);

  const ADDR = [
    { t: "خانه", l: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، کوچه ۱۲، پلاک ۸، واحد ۳" },
    { t: "محل کار", l: "تهران، میدان ونک، خیابان ملاصدرا، برج نگار، طبقه ۶" },
  ];
  const WALLET = 1250000, SHIP = 35000, THRESH = 1000000, DOOR = 20000;

  // ---------- delivery slots ----------
  const now = new Date();
  const fmt = (o) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", o);
  const DAYS = [0, 1, 2].map((k) => { const d = new Date(now); d.setDate(d.getDate() + k); return d; });
  const HOURS = [[9, 11], [11, 13], [13, 15], [15, 17], [17, 19], [19, 21], [21, 23]];
  const SLOTS = DAYS.map((d, k) => ({
    d, k, slots: HOURS.map(([s, e], i) => ({ id: k * 10 + i + 1, k, s, e, ok: k > 0 || s > now.getHours() })),
  }));
  const rel = (k) => ["امروز", "فردا", ""][k];
  const dayLine = (d) => `${fmt({ weekday: "long" }).format(d)} ${fmt({ day: "numeric" }).format(d)} ${fmt({ month: "long" }).format(d)}`;
  const slotText = (sl) => {
    const d = DAYS[sl.k];
    return `تحویل ${rel(sl.k) ? rel(sl.k) + "، " : ""}${dayLine(d)} ساعت ${hm(sl.s)} تا ${hm(sl.e)}`;
  };
  const firstSlot = () => SLOTS.flatMap((g) => g.slots).find((s) => s.ok) || null;
  if (CT.page === "checkout") CT.slot = firstSlot();
  const fastText = () => {
    const f = firstSlot();
    if (!f) return "تحویل تا ۶۰ دقیقه";
    const end = new Date(DAYS[f.k]); end.setHours(f.e, 0, 0, 0);
    const min = Math.max(60, Math.round((end - Date.now()) / 60000));
    if (min <= 60) return "تحویل تا ۶۰ دقیقه دیگر";
    const h = Math.floor(min / 60), m = min % 60;
    return `تحویل تا ${m ? `${fa(h)} ساعت و ${fa(m)} دقیقه` : `${fa(h)} ساعت`} دیگر`;
  };

  // ---------- totals (available lines only) ----------
  const lines = () => Object.entries(S.cart).map(([id, q]) => [byId(+id), q]).filter(([x]) => x);
  const T = () => {
    let orig = 0, save = 0, retail = 0, hami = 0, n = 0;
    lines().forEach(([x, q]) => {
      orig += (x.o || x.p) * q; save += (x.o ? x.o - x.p : 0) * q; retail += x.p * q;
      hami += (special(x) ?? x.p) * q; n += KG(x) ? 1 : q;
    });
    return { orig, save, retail, hami, n: Math.round(n) };
  };
  const apiMethod = () => (CT.method === "online" ? (CT.wallet ? "WALLET" : "GATEWAY") : CT.method === "hami" ? "HAMI_CARD" : CT.method ? "PAYMENT_ON_SITE" : null);
  const shipFee = () => {
    const t = T(), m = apiMethod(), sub = m === "HAMI_CARD" ? t.hami : t.retail;
    const eligible = m && m !== "PAYMENT_ON_SITE";
    return eligible && sub >= THRESH ? 0 : SHIP;
  };
  const shownShip = () => shipFee() + (CT.unitDoor ? DOOR : 0);
  const finalPay = () => {
    const t = T(), m = apiMethod(), sh = shownShip();
    let v = m === "HAMI_CARD" ? t.hami + sh : m === "WALLET" ? Math.max(0, t.retail + sh - WALLET) : t.retail + sh;
    if (CT.coupon) v = Math.max(0, v - CT.coupon.amount);
    return v;
  };

  // ---------- pieces ----------
  const toggle = (on) => `<span class="ctog ${on ? "on" : ""}"><i></i></span>`;
  const radio = (on) => `<span class="cradio ${on ? "on" : ""}">${on ? ic("check", 12, 3) : ""}</span>`;
  const sheetWrap = (title, body, closeLabel = "بستن") => `
    <div class="cscrim" data-c="close"></div>
    <div class="csheet" role="dialog" aria-label="${title}">
      <i class="cgrab"></i>
      <div class="csheet-h"><h4>${title}</h4><button class="cx" data-c="close" aria-label="${closeLabel}">${ic("x", 16, 2.4)}</button></div>
      ${body}
    </div>`;

  // ---------- cart rows ----------
  const ring = (id) => {
    const left = Math.max(0, CT.undo[id] - Date.now());
    return `<button class="cundo" data-c="undo" data-id="${id}">بازگرداندن<span class="cring"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle class="p" cx="12" cy="12" r="10" style="animation-duration:4000ms;animation-delay:-${4000 - left}ms"/></svg><b data-undo="${id}">${pd(String(Math.ceil(left / 1000)).padStart(2, "0"))}</b></span></button>`;
  };
  const qtyPill = (x, q, { gone } = {}) => {
    const atMin = q - step(x) < step(x) - 1e-9;
    const canInc = !gone && q + step(x) <= maxOf(x) + 1e-9;
    return `<div class="cqty">
      <button data-c="inc" data-id="${x.id}" ${canInc ? "" : "disabled"} aria-label="افزایش">${ic("plus", 16, 2.4)}</button>
      <span><b>${qtyText(x, q)}</b>${KG(x) ? "<small>کیلو گرم</small>" : ""}</span>
      <button data-c="${gone ? "gdec" : "dec"}" data-id="${x.id}" aria-label="کاهش">${ic(atMin ? "trash" : "minus", 15, 2.2)}</button>
    </div>`;
  };
  const row = (x, q) => {
    const sp = special(x);
    return `
    <div class="crow">
      <div class="cimg" data-pdp="${x.id}">${pimg(x)}${x.off ? `<span class="coff">${fa(x.off)}٪</span>` : ""}</div>
      <div class="cbody">
        ${x.id % 7 === 0 ? `<span class="ctag">کالابرگ</span>` : ""}
        <div class="cnm" data-pdp="${x.id}">${x.n}</div>
        <div class="cbot">
          <div class="cpr">${x.o ? `<s>${fa(x.o)}</s>` : ""}<b>${tm(x.p)}</b></div>
          ${CT.undo[x.id] ? ring(x.id) : qtyPill(x, q)}
        </div>
        ${sp ? `<div class="chami"><img src="${api.hamiImg}" alt=""><span>قیمت با حامی کارت</span><b>${tm(sp)}</b></div>` : ""}
      </div>
    </div>`;
  };
  const goneRow = (g) => {
    const x = byId(g.id);
    if (g.kind === "low") return `
      <div class="crow low">
        <p class="cwarn">${ic("info", 14, 2.2)}موجودی کالا از مقدار انتخابی شما کمتر است در صورت تغییر ندادن مقدار انتخاب شده، کالا به صورت خودکار از سبد حذف میشود.</p>
        <div class="cimg">${pimg(x)}</div>
        <div class="cbody">
          <div class="cnm">${x.n}</div>
          <div class="cbot"><div class="cpr"><span class="cleft">فقط ${qtyText(x, maxOf(x))} ${KG(x) ? "کیلو" : "عدد"} موجود است</span></div>${qtyPill(x, g.q, { gone: true })}</div>
        </div>
      </div>`;
    const sims = similarOf(x), open = CT.similar[x.id];
    return `
      <div class="crow out">
        <div class="cimg">${pimg(x)}</div>
        <div class="cbody">
          <div class="cnm">${x.n}</div>
          <div class="cbot">
            <span class="cna">ناموجود</span>
            <div class="cout-acts">
              ${sims.length ? `<button class="csim ${open ? "on" : ""}" data-c="sim" data-id="${x.id}" aria-label="${open ? "بستن کالاهای مشابه" : "نمایش کالاهای مشابه"}">کالاهای مشابه${ic("down", 14, 2.4)}</button>` : ""}
              <button class="cdel" data-c="del" data-id="${x.id}" aria-label="حذف ${x.n} از سبد خرید">${ic("trash", 15, 2.2)}</button>
            </div>
          </div>
        </div>
        ${open ? `<div class="csims">${sims.map((y) => `
          <div class="csim-c"><span class="csim-i">${pimg(y)}</span><div><div class="cnm">${y.n}</div><b>${tm(special(y) && CT.method === "hami" ? special(y) : y.p)}</b></div>
          <button data-c="swap" data-id="${x.id}" data-to="${y.id}" aria-label="جایگزینی با ${y.n}">${ic("plus", 16, 2.6)}</button></div>`).join("")}</div>` : ""}
      </div>`;
  };

  const recs = () => {
    const list = pk("خوشمزه های کوچک").items.filter((x) => !S.cart[x.id]).slice(0, 8);
    if (!list.length) return "";
    return `
      <section class="crec">
        <div class="crec-rail"><span>${ic("bell", 18, 2)}</span><h3>${MOR("یــادت <em>نـــــره !</em>")}</h3></div>
        <div class="crec-list">${list.map((x) => `
          <div class="crec-c">
            <div class="img">${pimg(x)}${x.off ? `<span class="coff">${fa(x.off)}٪</span>` : ""}${counter(x)}</div>
            ${x.o ? `<s>${fa(x.o)}</s>` : "<s></s>"}<b>${tm(x.p)}</b>
          </div>`).join("")}</div>
      </section>`;
  };

  const receipt = (rows) => `
    <section class="crcpt">
      <h3>${MOR("صورتحساب")}</h3>
      ${rows.map(([k, v, cls = ""]) => `<div class="crr ${cls}"><span>${k}</span><b>${v}</b></div>`).join("")}
    </section>`;

  const cartBtn = () => {
    if (CT.guest) return ["ورود / ثبت‌نام", "auth"];
    return ["ادامه", CT.slot ? "go" : "time"];
  };

  const cartPage = () => {
    const ls = lines();
    if (!ls.length && !CT.gone.length) return `
      <div class="cempty">
        <div class="cempty-art">
          <svg viewBox="0 0 160 140" aria-hidden="true">
            <ellipse cx="80" cy="128" rx="54" ry="7" fill="#E3EAF3"/>
            <path d="M26 30h16l14 62a8 8 0 0 0 8 6h54a8 8 0 0 0 8-6l10-44H50" fill="none" stroke="#2F6DB3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="66" cy="114" r="8" fill="#2F6DB3"/><circle cx="114" cy="114" r="8" fill="#2F6DB3"/>
            <path d="M74 62l24 20M98 62 74 82" stroke="#9EC65B" stroke-width="7" stroke-linecap="round"/>
          </svg>
        </div>
        <h4>${MOR("سبد خرید شما خالی است!")}</h4>
      </div>`;
    const t = T();
    return `
      <header class="chdr">
        <h1>سبد خرید <small>( ${pd(ls.length)} کالا )</small></h1>
        <button class="cclear" data-c="sheet" data-s="clear" aria-label="حذف همه محصولات سبد خرید">${ic("trash", 16, 2.1)}حذف همه</button>
      </header>
      ${warn ? `<div class="cnote-warn">${ic("info", 17, 2)}<span>از ساعت ${pd("14:00")} تا ${pd("16:00")} بعضی روش‌های پرداخت موقتاً غیرفعال هستند.</span></div>` : ""}
      <section class="clist">${ls.map(([x, q]) => row(x, q)).join("")}${CT.gone.map(goneRow).join("")}</section>
      <section class="cacc ${CT.noteOpen ? "on" : ""}">
        <button class="cacc-h" data-c="notetoggle"><b>توضیحات سفارش</b>${ic("down", 16, 2.2)}</button>
        ${CT.noteOpen ? `<textarea data-in="note" rows="3" placeholder="برای فروشگاه یادداشتی بنویس">${CT.note}</textarea>` : ""}
      </section>
      ${recs()}
      ${receipt([[`جمع خرید <small>(${pd(ls.length)} کالا)</small>`, tm(t.orig)], ["جمع تخفیف کالاها", tm(t.save), "g"]])}
      <div class="cpad"></div>`;
  };

  // ---------- checkout ----------
  const mapArt = () => `
    <div class="cmap" aria-hidden="true">
      <svg viewBox="0 0 360 110" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="110" fill="#E9F0F7"/>
        <path d="M250 -10c30 30 20 60 60 70s40 40 60 50" fill="none" stroke="#CFE2F6" stroke-width="16"/>
        <ellipse cx="70" cy="24" rx="44" ry="22" fill="#DDEBC8"/>
        <g stroke="#fff" stroke-linecap="round" fill="none">
          <path d="M-10 64h380M150 -10v130" stroke-width="11"/>
          <path d="M-10 18l120 12M230 -10l-20 130M20 120l60-60M260 100h110M300 -10v60" stroke-width="6"/>
        </g>
      </svg>
      <span class="cpin"><b>مقصد</b><i></i></span>
    </div>`;
  const cRow = (title, text, act, edit = true) => `
    <button class="crow2" data-c="${act}">
      <span class="grow"><b>${title}</b><span>${text}</span></span>
      ${edit ? `<span class="cedit">ویرایش</span>` : ""}
    </button>`;
  const methodRow = (k, title, desc, extra = "") => `
    <div class="cpm ${CT.method === k ? "on" : ""}">
      <button class="cpm-h" data-c="method" data-m="${k}">
        <span class="grow"><b>${title}</b>${desc ? `<span>${desc}</span>` : ""}</span>${radio(CT.method === k)}
      </button>
      ${CT.method === k && extra ? `<div class="cpm-x">${extra}</div>` : ""}
    </div>`;

  const checkoutPage = () => {
    const t = T(), a = ADDR[CT.addr], free = `مبلغ بالای ${fa(THRESH)} تومان ارسال رایگان است`;
    const ship = shownShip(), m = CT.method;
    return `
      <header class="chdr ck">
        <button class="pback" data-c="back" aria-label="بازگشت از پرداخت">${ic("back", 20, 2.2)}</button>
        <h1>پرداخت</h1>
      </header>
      <section class="ccard">
        <h3 class="ch3">روش دریافت سفارش</h3>
        ${mapArt()}
        ${cRow(a.t || "آدرس", a.l || "آدرس تحویل انتخاب نشده است", "addr")}
        ${cRow("زمان تحویل", CT.slot ? slotText(CT.slot) : "زمان تحویل انتخاب نشده است", "slot")}
        <button class="crow2" data-c="door"><span class="grow"><b>تحویل درب واحد</b><span>هزینه اضافه: ${DOOR ? `${fa(DOOR)} تومان` : "رایگان"}</span></span>${toggle(CT.unitDoor)}</button>
        <button class="crow2" data-c="rec"><span class="grow"><b>تحویل گیرنده شخص دیگری است؟</b>${CT.recipient ? `<span>مشخصات: ${CT.recipient.name} - ${pd(CT.recipient.phone)}</span>` : ""}</span>${toggle(!!CT.recipient || CT.sheet === "recipient")}</button>
      </section>
      <section class="ccode">
        ${CT.coupon ? `
          <div class="ccode-ok">
            <span class="grow"><b>کد تخفیف ${CT.coupon.code} اعمال شد.</b><span>${fa(CT.coupon.amount)} تومان</span></span>
            <button data-c="uncoupon" aria-label="حذف کد تخفیف">${ic("x", 14, 2.6)}</button>
          </div>` : `
          <label class="ccode-in">${ic("tag", 18, 2)}<input data-in="couponIn" value="${CT.couponIn}" placeholder="کد تخفیف دارید؟" autocomplete="off"></label>
          <button class="ccode-btn" data-c="coupon" ${CT.checking ? "disabled" : ""}>${CT.checking ? "در حال بررسی" : "افزودن کد تخفیف"}</button>`}
      </section>
      <section class="ccard">
        <h3 class="ch3">انتخاب روش پرداخت</h3>
        ${methodRow("online", "پرداخت اینترنتی", free, `
          <button class="cwal" data-c="wallet"><span class="ccheck ${CT.wallet ? "on" : ""}">${CT.wallet ? ic("check", 12, 3) : ""}</span><span class="grow">موجودی کیف پول</span><b>${tm(WALLET)}</b></button>`)}
        ${methodRow("site", "پرداخت در محل", "پرداخت پس از دریافت و بررسی کالا در محل")}
        ${methodRow("hami", "پرداخت با حامی کارت مادر", free)}
        ${methodRow("ration", "پرداخت با کالابرگ (پرداخت در محل)", "پرداخت از طریق اعتبار کالابرگ الکترونیکی", `
          <input class="cration" data-in="ration" inputmode="numeric" value="${pd(CT.ration)}" placeholder="* تعداد نفرات را وارد کنید ">`)}
      </section>
      ${receipt([
        [`جمع خرید ( ${pd(t.n)}کالا )`, tm(t.orig)],
        ["جمع تخفیف کالاها", tm(t.save), "g"],
        ...(CT.coupon ? [["کد تخفیف", tm(CT.coupon.amount)]] : []),
        ["هزینه ارسال", ship ? tm(ship) : "رایگان"],
      ])}
      <div class="cpad ck"></div>`;
  };

  // ---------- sheets and modals ----------
  const slotSheet = () => {
    const g = SLOTS[CT.slotDay];
    return sheetWrap("انتخاب زمان تحویل", `
      <p class="csub">زمان دلخواه خود را برای تحویل سفارش انتخاب کنید.</p>
      <div class="cdays">${SLOTS.map((d) => `
        <button class="cday ${d.k === CT.slotDay ? "on" : ""}" data-c="day" data-k="${d.k}"><small>${rel(d.k) || "&nbsp;"}</small><b>${dayLine(d.d)}</b></button>`).join("")}</div>
      <div class="cslots">${g.slots.map((s) => `
        <button class="cslot ${s.ok ? "" : "na"} ${CT.slotPick && CT.slotPick.id === s.id ? "on" : ""}" data-c="pick" data-id="${s.id}" ${s.ok ? "" : "disabled"}>
          ${radio(CT.slotPick && CT.slotPick.id === s.id)}<span class="t">${hm(s.s)} تا ${hm(s.e)}</span>
        </button>`).join("")}</div>
      <button class="cbtn wide" data-c="slotok" ${CT.slotPick ? "" : "disabled"}>تایید</button>`, "بستن انتخاب زمان تحویل");
  };
  const sheets = {
    clear: () => sheetWrap("حذف همه محصولات", `
      <p class="csub big">آیا مطمئن هستید که می‌خواهید تمام محصولات را از سبد خرید حذف کنید؟</p>
      <div class="cpair"><button class="cbtn danger" data-c="clearok">حذف همه</button><button class="cbtn ghost" data-c="close">انصراف</button></div>`, "بستن حذف همه محصولات"),
    time: () => sheetWrap("انتخاب زمان تحویل", `
      <button class="copt ${CT.timePick === "fast" ? "on" : ""}" data-c="fast">${radio(CT.timePick === "fast")}<span class="grow"><b>ارسال سریع</b><span>${fastText()}</span></span><i class="cbolt">${ic("bolt", 18, 2)}</i></button>
      <button class="copt" data-c="sched">${radio(false)}<span class="grow"><b>انتخاب زمان تحویل</b><span>زمان دلخواه خود را برای تحویل سفارش انتخاب کنید.</span></span>${ic("chev", 16, 2.2)}</button>
      <button class="cbtn wide" data-c="timeok">تایید</button>`, "بستن انتخاب زمان تحویل"),
    slot: slotSheet,
    auth: () => sheetWrap(CT.authStep === 1 ? "ورود یا ثبت نام" : "کد تایید", CT.authStep === 1 ? `
      <div class="cauth-hi"><b>${MOR("سلام!")}</b><span>لطفا شماره موبایل خود را وارد کنید.</span></div>
      <input class="cfield ltr" data-in="mobile" inputmode="numeric" value="${pd(CT.mobile)}" placeholder="مثال ۰۹۱۲۳۴۵۶۷۸۹" autofocus>
      <p class="cterms">ورود شما به معنای پذیرش <a>شرایط و قوانین مادرمارکت</a> است.</p>
      <button class="cbtn wide" data-c="authok" data-ok="mobile" ${/^09\d{9}$/.test(CT.mobile) ? "" : "disabled"}>تایید</button>` : `
      <p class="csub big">کد ارسال‌شده به شماره ${pd(CT.mobile)} را وارد کنید.</p>
      <label class="cotp n5"><input data-in="authCode" inputmode="numeric" maxlength="5" autocomplete="one-time-code" autofocus>${[0, 1, 2, 3, 4].map(() => "<span></span>").join("")}</label>
      <div class="cotp-row"><button data-c="editnum">${ic("note", 15, 2)}ویرایش شماره</button><button data-c="resend" data-cd-btn disabled>دریافت مجدد کد <b data-cd></b></button></div>
      <button class="cbtn wide" data-c="authcode" disabled data-ok="authCode">تایید</button>`),
    addr: () => sheetWrap("انتخاب آدرس", `
      <button class="cadd">${ic("plus", 18, 2.4)}افزودن آدرس جدید</button>
      ${ADDR.map((a, i) => `<button class="caddr ${CT.addrPick === i ? "on" : ""}" data-c="addrpick" data-i="${i}">${radio(CT.addrPick === i)}<span class="grow"><b>${a.t}</b><span>${a.l}</span></span></button>`).join("")}
      <button class="cbtn wide" data-c="addrok">ذخیره</button>`),
    recipient: () => sheetWrap("اطلاعات تحویل گیرنده", `
      <p class="csub">برای تحویل سفارش به شخص دیگر، اطلاعات گیرنده را وارد کنید.</p>
      <label class="clbl">نام و نام خانوادگی<input class="cfield" data-in="recName" value="${CT.recName}"></label>
      <label class="clbl">شماره تماس<input class="cfield ltr" data-in="recPhone" inputmode="numeric" value="${pd(CT.recPhone)}"></label>
      <p class="cerr" data-rec-err></p>
      <button class="cbtn wide" data-c="recok" data-ok="rec">تایید</button>`, "بستن اطلاعات تحویل گیرنده"),
  };
  const modal = (inner, closeAct = "close") => `<div class="cscrim" data-c="${closeAct}"></div><div class="cmodal" role="dialog">${inner}</div>`;
  const modals = {
    confirm: () => modal(`
      <div class="cmodal-h"><h4>تأیید ثبت سفارش</h4><button class="cx" data-c="close" aria-label="بستن تایید ثبت سفارش">${ic("x", 16, 2.4)}</button></div>
      <p>${CT.method === "ration" ? "آیا مطمئن هستید که می‌خواهید این سفارش را با روش کالابرگ ثبت کنید؟" : "آیا مطمئن هستید که می‌خواهید این سفارش را با روش پرداخت در محل ثبت کنید؟"}</p>
      <div class="cpair"><button class="cbtn" data-c="siteok">ثبت سفارش</button><button class="cbtn ghost" data-c="close">انصراف</button></div>`),
    otp: () => modal(`
      <div class="cmodal-h"><h4>تأیید پرداخت حامی کارت</h4><button class="cx" data-c="otpclose" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
      <div class="cotp-card"><img src="${api.hamiImg}" alt=""></div>
      <p>کد 6 رقمی ارسال شده به شماره موبایل شما را وارد کنید</p>
      <label class="cotp n6 ${CT.otpErr ? "err" : ""}"><input data-in="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" autofocus>${[0, 1, 2, 3, 4, 5].map(() => "<span></span>").join("")}</label>
      <p class="cerr" data-otp-err>${CT.otpErr}</p>
      <p class="ctimer"><b data-cd></b> تا دریافت مجدد کد</p>
      <div class="cpair"><button class="cbtn" data-c="otpok" data-ok="otp" disabled>تأیید پرداخت</button><button class="cbtn ghost" data-c="otpclose">انصراف</button></div>`, "noop"),
  };
  const bar = () => {
    if (!lines().length && !CT.gone.length) return "";
    if (CT.page === "checkout" && lines().length) return `
      <div class="cbar ck">
        <div><small>مجموع خرید</small><b>${tm(finalPay())}</b></div>
        <button class="cbtn ${CT.method ? "" : "dim"}" data-c="pay" ${CT.loading ? "disabled" : ""}>${CT.loading ? "در حال ثبت..." : "تایید و پرداخت"}</button>
      </div>`;
    const t = T(), [label] = cartBtn();
    return `
      <div class="cbar">
        <div><small>مجموع خرید</small><b>${tm(CT.method === "hami" ? t.hami : t.retail)}</b></div>
        <button class="cbtn" data-c="cta">${label}</button>
      </div>`;
  };
  const overlay = () => {
    if (S.tab !== "cart") return "";
    let out = bar();
    if (CT.sheet && sheets[CT.sheet]) out += sheets[CT.sheet]();
    if (CT.sheet && modals[CT.sheet]) out += modals[CT.sheet]();
    if (CT.loading) out += `<div class="cload"><div><i></i><b>در حال ثبت سفارش</b></div></div>`;
    if (CT.success) out += `
      <div class="cdone">
        <div class="cdone-art"><span>${ic("check", 46, 3)}</span>${[...Array(14)].map((_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
        <h2>${MOR("سفارش شما با موفقیت ثبت شد !")}</h2>
        <div class="cdone-b"><button class="cbtn light" data-c="doneorders">مشاهده سفارش</button><button class="cbtn ghost w" data-c="donehome">رفتن به صفحه اصلی</button></div>
      </div>`;
    return out;
  };

  // ---------- behaviour ----------
  const render = (keep = true) => api.render(keep);
  let toastTimer;
  const toast = (msg) => setTimeout(() => {
    app().querySelectorAll(".ctoast").forEach((n) => n.remove());
    const el = document.createElement("div");
    el.className = "ctoast"; el.textContent = msg;
    app().appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 3000);
  }, 0);
  const open = (s, from) => { CT.sheet = s; CT.sheetFrom = from || CT.sheetFrom; render(); };
  const close = () => {
    if (CT.sheet === "recipient") {
      const ok = CT.recName.trim() && /^09\d{9}$/.test(CT.recPhone);
      if (!ok) CT.recipient = null;
    }
    CT.sheet = null; render();
  };
  const goCheckout = () => {
    CT.sheet = null;
    if (api.needName && api.needName(goCheckout)) return;
    CT.page = "checkout"; render(false);
  };
  const openSlots = (from) => {
    CT.slotPick = CT.slot; CT.slotDay = CT.slot ? CT.slot.k : (firstSlot() || { k: 0 }).k;
    open("slot", from);
  };
  const success = () => {
    if (api.placed) api.placed(lines(), apiMethod());
    CT.loading = false; CT.success = true; CT.sheet = null;
    S.cart = {}; CT.gone = []; CT.note = ""; CT.recipient = null; CT.unitDoor = false; CT.coupon = null; CT.couponIn = "";
    CT.method = null; CT.wallet = false; CT.slot = null; CT.page = "cart";
    render(false);
  };
  const submit = (after) => { CT.loading = true; render(); setTimeout(after, 1300); };

  const ACT = {
    close, noop: () => {},
    sheet: (d) => open(d.s),
    clearok: () => { S.cart = {}; CT.gone = []; CT.sheet = null; render(false); },
    inc: (d) => {
      const g = CT.gone.find((r) => r.id === +d.id);
      if (g) return;
      const x = byId(+d.id); S.cart[x.id] = Math.min(maxOf(x), (S.cart[x.id] || 0) + step(x)); render();
    },
    dec: (d) => {
      const x = byId(+d.id), q = S.cart[x.id];
      if (q - step(x) < step(x) - 1e-9) { CT.undo[x.id] = Date.now() + 4000; return render(); }
      S.cart[x.id] = Number((q - step(x)).toFixed(1)); render();
    },
    undo: (d) => { delete CT.undo[d.id]; render(); },
    gdec: (d) => {
      const g = CT.gone.find((r) => r.id === +d.id), x = byId(g.id), q = Number((g.q - step(x)).toFixed(1));
      if (q < step(x) - 1e-9) CT.gone = CT.gone.filter((r) => r !== g);
      else if (maxOf(x) >= q) { CT.gone = CT.gone.filter((r) => r !== g); S.cart[x.id] = q; }
      else g.q = q;
      render();
    },
    del: (d) => { CT.gone = CT.gone.filter((r) => r.id !== +d.id); render(); },
    sim: (d) => { CT.similar[d.id] = !CT.similar[d.id]; render(); },
    swap: (d) => { const y = byId(+d.to); S.cart[y.id] = step(y); CT.gone = CT.gone.filter((r) => r.id !== +d.id); render(); },
    cta: () => {
      const [, a] = cartBtn();
      if (a === "auth") { CT.authStep = 1; return open("auth"); }
      if (a === "time") { CT.timePick = "fast"; return open("time"); }
      if (!CT.slot || !CT.slot.ok) return openSlots("cart");
      goCheckout();
    },
    notetoggle: () => { CT.noteOpen = !CT.noteOpen; render(); },
    fast: () => { CT.timePick = "fast"; render(); },
    sched: () => openSlots("cart"),
    timeok: () => {
      const f = firstSlot();
      if (!f) { toast("زمان تحویل فعالی برای ارسال سریع پیدا نشد"); return openSlots("cart"); }
      CT.slot = f; goCheckout();
    },
    day: (d) => { CT.slotDay = +d.k; CT.slotPick = null; render(); },
    pick: (d) => { CT.slotPick = SLOTS.flatMap((g) => g.slots).find((s) => s.id === +d.id); render(); },
    slotok: () => {
      CT.slot = CT.slotPick;
      if (CT.sheetFrom === "checkout") { CT.sheet = null; return render(); }
      goCheckout();
    },
    authok: () => { CT.authStep = 2; CT.authCode = ""; CT.cdEnd = Date.now() + 120000; render(); toast("کد تایید به شماره موبایل شما ارسال شد."); },
    editnum: () => { CT.authStep = 1; render(); },
    resend: () => { CT.cdEnd = Date.now() + 120000; render(); toast("کد تایید به شماره موبایل شما ارسال شد."); },
    authcode: () => { CT.guest = false; CT.sheet = null; render(); toast("ورود شما با موفقیت انجام شد."); },

    back: () => { CT.page = "cart"; render(false); },
    addr: () => { CT.addrPick = CT.addr; open("addr"); },
    addrpick: (d) => { CT.addrPick = +d.i; render(); },
    addrok: () => { const changed = CT.addrPick !== CT.addr; CT.addr = CT.addrPick; CT.sheet = null; render(); if (changed) toast("آدرس با موفقیت تغییر کرد"); },
    slot: () => openSlots("checkout"),
    door: () => { CT.unitDoor = !CT.unitDoor; render(); },
    rec: () => {
      if (CT.recipient) { CT.recipient = null; CT.recName = ""; CT.recPhone = ""; return render(); }
      open("recipient");
    },
    recok: () => { CT.recipient = { name: CT.recName.trim(), phone: CT.recPhone }; CT.sheet = null; render(); },
    coupon: () => {
      const code = CT.couponIn.trim();
      if (!code) return toast("لطفا کد تخفیف را وارد کنید");
      CT.checking = true; render();
      setTimeout(() => {
        CT.checking = false;
        if (/^(madar|yalda)/i.test(code)) CT.coupon = { code: code.toUpperCase(), amount: 50000 };
        else toast("کد تخفیف نامعتبر است");
        render();
      }, 800);
    },
    uncoupon: () => { CT.coupon = null; CT.couponIn = ""; render(); },
    method: (d) => {
      CT.method = CT.method === d.m ? null : d.m;
      if (CT.method !== "online") CT.wallet = false;
      render();
      if (CT.method === "ration") setTimeout(() => { const i = app().querySelector(".cration"); if (i) { i.focus(); i.scrollIntoView({ block: "center", behavior: "smooth" }); } }, 180);
    },
    wallet: () => { CT.wallet = !CT.wallet; render(); },
    pay: () => {
      if (CT.loading) return;
      if (!CT.slot || !CT.slot.ok) return openSlots("checkout");
      if (!CT.method) return toast("لطفا روش پرداخت را انتخاب کنید");
      if (CT.method === "ration" && !(+CT.ration >= 1)) return toast("لطفا تعداد نفرات کالابرگ را وارد کنید");
      if (api.needName && api.needName(ACT.pay)) return;
      if (CT.method === "site" || CT.method === "ration") return open("confirm");
      if (CT.method === "hami") return submit(() => { CT.loading = false; CT.otp = ""; CT.otpErr = ""; CT.cdEnd = Date.now() + 120000; open("otp"); });
      if (apiMethod() === "WALLET" && WALLET >= T().retail + shipFee()) return submit(() => { toast("سفارش شما با موفقیت ثبت شد"); success(); });
      submit(() => { toast("سفارش شما با موفقیت پرداخت شد"); success(); });
    },
    siteok: () => { CT.sheet = null; submit(() => { toast("سفارش شما با موفقیت ثبت شد"); success(); }); },
    otpclose: () => { CT.sheet = null; CT.otp = ""; CT.otpErr = ""; render(); },
    otpok: () => {
      if (CT.otp === "000000") { CT.otpErr = "کد وارد شده اشتباه است."; return render(); }
      CT.verifying = true; success();
    },
    doneorders: () => { CT.success = false; api.setTab("orders"); },
    donehome: () => { CT.success = false; api.setTab("home"); },
  };

  // Inputs update their own state and the few things that depend on them,
  // without a full re-render, so the keyboard stays up.
  const DIGITS = { mobile: 11, authCode: 5, otp: 6, recPhone: 11, ration: 3 };
  const sync = () => {
    const root = app();
    root.querySelectorAll(".cotp").forEach((l) => {
      const v = l.querySelector("input").value;
      l.querySelectorAll("span").forEach((s, i) => { s.textContent = pd(v[i] || ""); s.classList.toggle("f", i === v.length); });
    });
    const ok = {
      mobile: /^09\d{9}$/.test(CT.mobile), authCode: CT.authCode.length === 5, otp: CT.otp.length === 6,
      rec: !!CT.recName.trim() && /^09\d{9}$/.test(CT.recPhone),
    };
    root.querySelectorAll("[data-ok]").forEach((b) => { b.disabled = !ok[b.dataset.ok]; });
    const re = root.querySelector("[data-rec-err]");
    if (re) re.textContent = CT.recPhone.length > 1 && !CT.recPhone.startsWith("09") ? "شماره موبایل وارد شده معتبر نیست" : "";
  };
  const onInput = (e) => {
    const el = e.target, k = el.dataset && el.dataset.in;
    if (!k) return;
    if (k in DIGITS) {
      const v = en(el.value).slice(0, DIGITS[k]);
      CT[k] = v;
      const shown = el.closest(".cotp") ? v : pd(v);
      if (el.value !== shown) el.value = shown;
    } else CT[k] = el.value;
    if (k === "couponIn" && CT.coupon) CT.coupon = null;
    if (k === "otp" && CT.otpErr) { CT.otpErr = ""; el.closest(".cotp").classList.remove("err"); app().querySelector("[data-otp-err]").textContent = ""; }
    sync();
    if (k === "authCode" && CT.authCode.length === 5) setTimeout(ACT.authcode, 250);
    if ((k === "otp" && CT.otp.length === 6) || (k === "authCode" && CT.authCode.length === 5)) el.blur();
  };

  const onClick = (e) => {
    const t = e.target.closest("[data-c]");
    if (!t || !app().contains(t) || t.disabled) return;
    const fn = ACT[t.dataset.c];
    if (fn) { e.stopPropagation(); fn(t.dataset); }
  };

  // Countdowns: undo rings, OTP resend timers.
  setInterval(() => {
    const root = app(); if (!root) return;
    let expired = false;
    Object.entries(CT.undo).forEach(([id, end]) => {
      const left = end - Date.now();
      if (left <= 0) { delete CT.undo[id]; delete S.cart[id]; expired = true; return; }
      const b = root.querySelector(`[data-undo="${id}"]`);
      if (b) b.textContent = pd(String(Math.ceil(left / 1000)).padStart(2, "0"));
    });
    if (expired) render();
    const cd = root.querySelector("[data-cd]");
    if (cd) {
      const left = Math.max(0, Math.ceil((CT.cdEnd - Date.now()) / 1000));
      cd.textContent = pd(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`);
      const rb = root.querySelector("[data-cd-btn]");
      if (rb) rb.disabled = left > 0;
    }
  }, 250);

  return {
    screen: () => (CT.page === "checkout" && lines().length ? checkoutPage() : (CT.page = "cart", cartPage())),
    overlay,
    noTabs: () => S.tab === "cart" && CT.page === "checkout" && lines().length > 0,
    onTab: () => { CT.page = "cart"; CT.sheet = null; CT.success = false; },
    bind: (root) => {
      root.addEventListener("click", onClick, true);
      root.addEventListener("input", onInput);
    },
    after: () => {
      sync();
      const f = app().querySelector(".csheet [autofocus], .cmodal [autofocus]");
      if (f && document.activeElement !== f) f.focus({ preventScroll: true });
    },
  };
};
