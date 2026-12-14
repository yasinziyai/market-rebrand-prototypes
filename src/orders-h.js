// Orders for H: list, details sheet, cancel, reorder, returns (form, success,
// "my returns" list and detail) and order feedback. Rules, steps and strings
// follow the app (components/orders/*, components/returns/*,
// app/market/(tabs)/orders/*, profile/return-requests). The one addition is
// order tracking, which the app doesn't have yet: a step line on current
// order cards and a timeline at the top of the details sheet.
window.MARKET_ORDERS = (api) => {
  const { S, P, byId, ic, fa, pimg, MOR } = api;
  const pd = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const tm = (n) => `${fa(n)}<small>تومان</small>`;
  const app = () => document.getElementById("app");
  const render = (keep = true) => api.render(keep);
  const KG = (x) => x.u !== "عدد";

  // ---------- dates ----------
  const fmt = (o) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", o);
  const hhmm = (d) => pd(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
  const dateLine = (d) => `${fmt({ day: "numeric" }).format(d)} ${fmt({ month: "long" }).format(d)} ${fmt({ year: "numeric" }).format(d)} ساعت ${hhmm(d)}`;
  const dateFull = (d) => `${fmt({ weekday: "long" }).format(d)} ${fmt({ day: "numeric" }).format(d)} ${fmt({ month: "long" }).format(d)} ${fmt({ year: "numeric" }).format(d)} ، ${hhmm(d)}`;
  const ago = (h) => new Date(Date.now() - h * 3600000);

  // ---------- statuses ----------
  const ST = {
    DRAFT: ["درانتظار پرداخت ", "warm"], PAID: ["درانتظار تائید ", "warm"], PROCESSED: [" اماده سازی", "warm"],
    READY_TO_SEND: ["درحال ارسال", "warm"], SENT: ["درحال ارسال", "warm"], COMPLETED: ["تحویل داده شد", "ok"],
    CANCELLED: ["لغو شده", "bad"],
  };
  const badge = (st) => { const [t, c] = ST[st] || ["پرداخت نشده", "bad"]; return `<span class="obadge ${c}">${t.trim()}</span>`; };
  const CURRENT = ["DRAFT", "PAID", "PARTIALLY_PAID", "PROCESSED", "SENT"];
  const FILTERS = [["ALL", "همه"], ["CURRENT", "جاری"], ["DELIVERED", "تحویل شده"], ["CANCELLED", "لغو شده"]];
  const inFilter = (o, f) => f === "ALL" || (f === "CURRENT" ? CURRENT.includes(o.st) : f === "DELIVERED" ? o.st === "COMPLETED" : o.st === "CANCELLED");

  // Tracking (new): where the order is on its way.
  const STEPS = ["ثبت سفارش", "تأیید", "آماده‌سازی", "ارسال", "تحویل"];
  const stepOf = (st) => ({ DRAFT: 0, PAID: 1, PARTIALLY_PAID: 1, PROCESSED: 2, READY_TO_SEND: 3, SENT: 3, COMPLETED: 4 })[st] ?? -1;

  const METHOD = { PAYMENT_ON_SITE: "درب محل", CASH_COUPON: "کالابرگ نقدی", HAMI_CARD: "حامی کارت", WALLET: "کیف پول", WALLET_GATEWAY: "کیف پول", BNPL: "پرداخت اعتباری", GATEWAY: "پرداخت اینترنتی" };

  // ---------- mock orders built from the real catalogue ----------
  const pick = (from, n) => P.slice(from, from + n);
  const mk = (id, h, st, from, n, extra = {}) => ({
    id, d: ago(h), st, ship: 35000, method: "GATEWAY",
    addr: { t: "خانه", l: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، کوچه ۱۲، پلاک ۸، واحد ۳" },
    items: pick(from, n).map((x, i) => ({ id: x.id, q: KG(x) ? 1.5 : (i % 3) + 1, ret: null })),
    can_cancel: false, can_return: false, return_pending: false, feedback: null, can_submit_feedback: true, ...extra,
  });
  const ORD = [
    mk(842190, 1.2, "SENT", 0, 6, { method: "HAMI_CARD", rec: { name: "مریم احمدی", phone: "۰۹۱۲۳۴۵۶۷۸۹" } }),
    mk(842207, 0.4, "PAID", 8, 3, { can_cancel: true, method: "PAYMENT_ON_SITE" }),
    mk(841955, 26, "COMPLETED", 14, 7, { can_return: true, ship: 0, method: "WALLET" }),
    mk(839772, 120, "COMPLETED", 24, 4, { feedback: { score: 4, reasons: ["s1", "s3"], opinion: "پیک خیلی مؤدب بود." } }),
    mk(838120, 150, "COMPLETED", 30, 3, { return_pending: true, can_submit_feedback: false }),
    mk(835108, 230, "CANCELLED", 36, 5),
  ];
  ORD[3].items[1].ret = { status: "APPROVED", req: 1203 };

  const RR = [
    { id: 1203, order: 839772, st: "APPROVED", d: ago(90), items: [{ id: ORD[3].items[1].id, q: 1, note: "تاریخ انقضای کالا نزدیک بود." }], desc: "", photos: 2, hist: { PENDING_REVIEW: ago(90), APPROVED: ago(70) } },
    { id: 1188, order: 838120, st: "PENDING_REVIEW", d: ago(140), items: [{ id: ORD[4].items[0].id, q: 1, note: "بسته‌بندی آسیب دیده بود." }], desc: "", photos: 1, hist: { PENDING_REVIEW: ago(140) } },
    { id: 1101, order: 830441, st: "REJECTED", d: ago(600), items: [{ id: P[40].id, q: 2, note: "کالا با تصویر سایت فرق داشت." }], desc: "", photos: 2, reason: "عکس‌های ارسالی مشکل کالا را نشان نمی‌دهند.", hist: { PENDING_REVIEW: ago(600), REJECTED: ago(580) } },
  ];
  const RST = {
    PENDING_REVIEW: ["در انتظار بررسی", "warm"], APPROVED: ["تأیید شده", "ok"], PICKUP_ASSIGNED: ["در انتظار جمع‌آوری", "blue"],
    COLLECTED: ["جمع‌آوری شد", "blue"], COMPLETED: ["تکمیل شد", "ok"], REJECTED: ["رد شد", "bad"], CANCELLED: ["لغو شد", "mute"],
  };
  const rbadge = (st) => `<span class="obadge ${RST[st][1]}">${RST[st][0]}</span>`;

  const REASONS = {
    bad: [["d1", "تأخیر در ارسال"], ["d2", "کیفیت پایین کالا"], ["d3", "کالای آسیب‌دیده"], ["d4", "کسری در سفارش"], ["d5", "برخورد نامناسب پیک"], ["d6", "بسته‌بندی نامناسب"]],
    good: [["s1", "ارسال به موقع"], ["s2", "کیفیت عالی کالا"], ["s3", "برخورد خوب پیک"], ["s4", "بسته‌بندی مرتب"], ["s5", "قیمت مناسب"], ["s6", "تنوع کالا"]],
  };
  const CANCEL_REASONS = [
    { id: 1, t: "زمان تحویل برایم مناسب نیست" }, { id: 2, t: "می‌خواهم سفارش را ویرایش کنم" },
    { id: 3, t: "از خرید منصرف شدم" }, { id: 4, t: "سایر موارد", comment: true },
  ];

  // ---------- money ----------
  const sums = (o) => {
    let list = 0, paid = 0;
    o.items.forEach((it) => { const x = byId(it.id); list += (x.o || x.p) * it.q; paid += x.p * it.q; });
    return { list, disc: list - paid, paid: paid + o.ship };
  };
  const qtyLabel = (x, q) => (KG(x) ? `${fa(q)} kg` : fa(q));
  const qtyFull = (x, q) => (KG(x) ? `${fa(Number.isInteger(q) ? q : Number(q.toFixed(1)))} کیلوگرم` : `${fa(q)} عدد`);

  // ---------- state ----------
  const qs = new URLSearchParams(location.search);
  const OS = {
    f: "ALL", page: "list", sheet: null, view: "details", oid: null,
    cancel: { reason: null, comment: "", busy: false, err: "" },
    fb: { score: 0, reasons: [], opinion: "", thanks: false },
    rf: null, rr: null, prof: qs.has("returns") ? "returns" : null,
  };
  const order = (id) => ORD.find((o) => o.id === +id);

  // ---------- list ----------
  const thumbs = (o, max = 5) => {
    const shown = o.items.slice(0, max), more = o.items.length - shown.length;
    return `<div class="othumbs">${shown.map((it) => { const x = byId(it.id); return `
      <span class="oth">${pimg(x)}<i>${qtyLabel(x, it.q)}</i>${it.ret ? `<b class="oret" data-o="rrfrom" data-id="${it.ret.req}">مرجوع</b>` : ""}</span>`; }).join("")}
      ${more > 0 ? `<button class="omore" data-o="details" data-id="${o.id}">+${fa(more)}</button>` : ""}</div>`;
  };
  const track = (o) => {
    const k = stepOf(o.st);
    if (k < 0 || k > 3) return "";
    return `<div class="otrack" data-o="details" data-id="${o.id}">
      <div class="otrack-l">${STEPS.map((_, i) => `<i class="${i < k ? "d" : i === k ? "c" : ""}"></i>`).join("")}</div>
      <span><b>${STEPS[k]}</b>${k === 3 ? " · پیک در راه است" : k === 0 ? " · منتظر پرداخت" : ""}</span>
    </div>`;
  };
  const fbRow = (o) => {
    if (o.st !== "COMPLETED") return "";
    if (o.feedback) return `<button class="ofb done" data-o="fb" data-id="${o.id}"><span>امتیاز شما به این سفارش</span><span class="ostars">${[1, 2, 3, 4, 5].map((i) => ic("star", 15, 2).replace("<svg", `<svg class="${i <= o.feedback.score ? "on" : ""}"`)).join("")}</span></button>`;
    if (o.can_submit_feedback === false) return "";
    return `<button class="ofb" data-o="fb" data-id="${o.id}"><span>${ic("star", 16, 2)}تجربه‌تون از این سفارش چطور بود؟</span>${ic("chev", 16, 2.2)}</button>`;
  };
  const returnBtn = (o, cls = "") => {
    if (!o.can_return && !o.return_pending) return "";
    return o.return_pending
      ? `<button class="obtn line ${cls}" disabled>مرجوعی در حال بررسی</button>`
      : `<button class="obtn line ${cls}" data-o="return" data-id="${o.id}">مرجوع کردن</button>`;
  };
  const actions = (o) => {
    const done = ["COMPLETED", "DELIVERED", "CANCELLED"].includes(o.st);
    if (!o.can_cancel && done) {
      const first = o.can_return || o.return_pending ? returnBtn(o) : `<button class="obtn dark" data-o="reorder" data-id="${o.id}">سفارش دوباره</button>`;
      return `<div class="oacts">${first}<button class="obtn line" data-o="details" data-id="${o.id}">مشاهده جزئیات</button></div>`;
    }
    return `<div class="oacts">${o.can_cancel ? `<button class="obtn red" data-o="cancel" data-id="${o.id}">لغو سفارش</button>` : ""}<button class="obtn line" data-o="details" data-id="${o.id}">مشاهده جزئیات</button></div>`;
  };
  const card = (o) => `
    <article class="ocard ${o.st === "CANCELLED" ? "x" : ""}">
      <div class="ohead"><span class="odate">${ic("clock", 15, 2)}${dateLine(o.d)}</span>${badge(o.st)}</div>
      ${track(o)}
      <div class="oaddr">${ic("pin", 15, 2)}<span>${o.addr.l}</span></div>
      ${thumbs(o)}
      <div class="ototal"><span>${ic("receipt", 15, 2)}جمع فاکتور :</span><b>${tm(sums(o).paid)}</b></div>
      ${fbRow(o)}
      ${actions(o)}
    </article>`;

  const listPage = () => {
    const list = ORD.filter((o) => inFilter(o, OS.f));
    return `
      <header class="ohdr">
        <h1>سفارشات</h1>
        <div class="ochips">${FILTERS.map(([k, t]) => `<button class="ochip ${OS.f === k ? "on" : ""}" data-o="filter" data-f="${k}">${t}</button>`).join("")}</div>
      </header>
      ${list.length ? `<div class="olist fade">${list.map(card).join("")}</div>` : `
        <div class="oempty">
          <svg viewBox="0 0 120 110" aria-hidden="true"><rect x="22" y="14" width="76" height="86" rx="14" fill="#fff" stroke="#2F6DB3" stroke-width="5"/><path d="M40 40h40M40 56h40M40 72h24" stroke="#9EC65B" stroke-width="6" stroke-linecap="round"/></svg>
          <h4>${MOR("هنوز سفارشی ثبت نکرده اید!")}</h4>
        </div>`}`;
  };

  // ---------- details sheet ----------
  const timeline = (o) => {
    if (o.st === "CANCELLED") return "";
    const k = stepOf(o.st);
    return `
      <section class="osec">
        <h5>پیگیری سفارش</h5>
        <ol class="otl">${STEPS.map((t, i) => `
          <li class="${i < k || (i === k && k === 4) ? "d" : i === k ? "c" : ""}"><i></i><span>${t}</span></li>`).join("")}</ol>
        ${k === 3 ? `<p class="otl-n">${ic("truck", 16, 2)}سفارشت از فروشگاه خارج شده و پیک در راه است.</p>` : ""}
      </section>`;
  };
  const detailsSheet = (o) => {
    const s = sums(o);
    if (OS.view === "products") return `
      <div class="osheet-h"><button class="cx" data-o="view" data-v="details" aria-label="بازگشت">${ic("back", 16, 2.4)}</button><h4>لیست محصولات</h4><span></span></div>
      <div class="oprods">${o.items.map((it) => { const x = byId(it.id); const gone = it.q <= 0; return `
        <div class="oprod">
          <span class="oprod-i">${pimg(x)}${it.ret ? `<b class="oret" data-o="rrfrom" data-id="${it.ret.req}">مرجوع</b>` : ""}</span>
          <div class="grow"><div class="cnm">${x.n}</div>
            ${gone ? `<span class="ogone">از سفارش حذف شد</span>` : `<div class="oprod-p">${x.o && x.o > x.p ? `<s>${fa(x.o)}</s>` : ""}<b>${tm(x.p)}</b></div>`}
          </div>
          ${gone ? "" : `<span class="oqty">${qtyFull(x, it.q)}</span>`}
        </div>`; }).join("")}</div>`;
    return `
      <div class="osheet-h"><span></span><h4>جزئیات سفارش</h4><button class="cx" data-o="close" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
      <div class="osheet-b">
        ${timeline(o)}
        <section class="osec rc">
          <h5>صورتحساب</h5>
          <div class="crr"><span>مجموع خرید <small>(${pd(o.items.length)} کالا)</small></span><b>${tm(s.list)}</b></div>
          <div class="crr g"><span>جمع تخفیف کالاها</span><b>${tm(s.disc)}</b></div>
          <div class="crr"><span>هزینه ارسال</span><b>${o.ship ? tm(o.ship) : "رایگان"}</b></div>
          <div class="crr t"><span>مبلغ پرداختی</span><b>${tm(s.paid)}</b></div>
        </section>
        <section class="osec">
          <div class="osec-h"><h5>لیست محصولات</h5><button data-o="view" data-v="products">نمایش همه${ic("chev", 14, 2.4)}</button></div>
          <div class="othumbs left">${o.items.map((it) => `<span class="oth sm">${pimg(byId(it.id))}${it.ret ? `<b class="oret" data-o="rrfrom" data-id="${it.ret.req}">مرجوع</b>` : ""}</span>`).join("")}</div>
        </section>
        <section class="osec">
          <h5>توضیحات</h5>
          <dl class="odl">
            <div><dt>آدرس:</dt><dd>${o.addr.l}</dd></div>
            ${o.rec ? `<div><dt>تحویل گیرنده:</dt><dd>${o.rec.name}، ${o.rec.phone}</dd></div>` : ""}
            <div><dt>زمان ثبت سفارش:</dt><dd>${dateFull(o.d)}</dd></div>
            <div><dt>روش پرداخت:</dt><dd>${METHOD[o.method] || o.method || "-"}</dd></div>
          </dl>
        </section>
        ${o.can_return || o.return_pending ? `<div class="oacts sheet"><button class="obtn dark" data-o="reorder" data-id="${o.id}">سفارش دوباره</button>${returnBtn(o)}</div>` : ""}
      </div>`;
  };

  // ---------- cancel, reorder ----------
  const cancelSheet = () => {
    const c = OS.cancel, r = CANCEL_REASONS.find((x) => x.id === c.reason);
    return `
      <div class="csheet-h"><h4>تأیید لغو سفارش</h4><button class="cx" data-o="close" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
      <p class="csub">لطفاً دلیل لغو سفارش را انتخاب کنید.</p>
      <div class="oreasons">${CANCEL_REASONS.map((x) => `<button class="caddr ${c.reason === x.id ? "on" : ""}" data-o="creason" data-r="${x.id}"><span class="cradio ${c.reason === x.id ? "on" : ""}">${c.reason === x.id ? ic("check", 12, 3) : ""}</span><span class="grow"><b>${x.t}</b></span></button>`).join("")}</div>
      ${r && r.comment ? `<label class="clbl">توضیحات (اختیاری)<textarea class="cfield ota" data-oi="comment" maxlength="500" placeholder="توضیح خود را بنویسید...">${c.comment}</textarea></label><p class="ocount" data-count>${pd(c.comment.length)} / ${pd(500)}</p>` : ""}
      ${c.err ? `<p class="cerr">${c.err}</p>` : ""}
      <div class="cpair"><button class="cbtn danger" data-o="cancelok" ${c.reason && !c.busy ? "" : "disabled"}>${c.busy ? "در حال لغو..." : "لغو سفارش"}</button><button class="cbtn ghost" data-o="close">انصراف</button></div>`;
  };
  const reorderModal = () => `
    <div class="cmodal-h"><span></span><button class="cx" data-o="close" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
    <div class="ostack">${ORD.find((o) => o.id === OS.oid).items.slice(0, 3).map((it) => `<span>${pimg(byId(it.id))}</span>`).join("")}</div>
    <p>محصولات به سبد خرید اضافه شدند. می‌توانید جزییات را در سبد خرید مشاهده کنید.</p>
    <button class="cbtn wide" data-o="reorderok">افزودن به سبد</button>`;

  // ---------- feedback ----------
  const fbSheet = (o) => {
    const ro = !!o.feedback, f = ro ? { score: o.feedback.score, reasons: o.feedback.reasons, opinion: o.feedback.opinion } : OS.fb;
    const kind = f.score >= 4 ? "good" : "bad";
    return `
      <div class="osheet-h"><span></span><h4>امتیاز سفارش</h4><button class="cx" data-o="close" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
      <div class="osheet-b">
        <div class="ofbc">
          <div class="ofbc-art">${o.items.slice(0, 3).map((it) => `<span>${pimg(byId(it.id))}</span>`).join("")}</div>
          <h3>${MOR(ro ? "امتیاز شما به این سفارش" : "تجربتون از این سفارش چطور بود؟")}</h3>
          <p>${o.addr.t} · ${dateLine(o.d).replace(" ساعت", "، ساعت")}</p>
          <div class="ofbs ${ro ? "ro" : ""}">${[1, 2, 3, 4, 5].map((i) => `<button data-o="star" data-s="${i}" ${ro ? "disabled" : ""} aria-label="${fa(i)} ستاره" class="${i <= f.score ? "on" : ""}">${ic("star", 34, 1.6)}</button>`).join("")}</div>
          ${!ro && f.score ? `<button class="ofb-clear" data-o="star" data-s="0">پاک کردن امتیاز</button>` : ""}
        </div>
        ${f.score ? `
          <h5 class="ofb-q">چه چیزهایی باعث <em class="${kind}">${kind === "good" ? "رضایت" : "نارضایتی"}</em> شما شد؟</h5>
          <div class="ofb-chips">${REASONS[kind].map(([id, t]) => `<button class="ofb-chip ${kind} ${f.reasons.includes(id) ? "on" : ""}" data-o="reason" data-id="${id}" ${ro ? "disabled" : ""}>${t}</button>`).join("")}</div>
          <textarea class="cfield ota" data-oi="opinion" placeholder="نظرتان را اینجا بنویسید..." ${ro ? "disabled" : ""}>${f.opinion || ""}</textarea>` : ""}
      </div>
      ${!ro && f.score ? `<div class="ofb-bar"><button class="cbtn wide dark" data-o="fbok" ${f.reasons.length ? "" : "disabled"}>ثبت</button></div>` : ""}`;
  };

  // ---------- return form ----------
  const stepQ = (x) => (KG(x) ? 0.5 : 1);
  const returnPage = () => {
    const rf = OS.rf, o = order(rf.oid);
    if (rf.done) return `
      <div class="ordone">
        <span class="ordone-i">${ic("check", 40, 3)}</span>
        <h2>${MOR("درخواست مرجوعی ثبت شد")}</h2>
        <p>درخواست شما در انتظار بررسی است. وضعیت آن را از بخش «مرجوعی‌های من» پیگیری کنید.</p>
        <button class="cbtn wide" data-o="rrsee">مشاهده درخواست</button>
        <button class="cbtn wide ghost" data-o="backorders">بازگشت به سفارش‌ها</button>
      </div>`;
    const sel = o.items.filter((it) => (rf.q[it.id] || 0) > 0), n = sel.length, min = Math.max(n, 1);
    const uploaded = rf.photos.filter((p) => p.prog >= 100).length;
    return `
      <header class="phdr"><div class="ptop"><button class="pback" data-o="backorders" aria-label="بازگشت">${ic("back", 20, 2.2)}</button><h1>ثبت مرجوعی</h1></div></header>
      <p class="orhint">کالاهایی را که می‌خواهید مرجوع کنید انتخاب و تعداد آن‌ها را مشخص کنید.</p>
      <div class="oritems">${o.items.map((it) => {
        const x = byId(it.id), q = rf.q[it.id] || 0, max = it.q, st = stepQ(x);
        return `
        <div class="orit ${q > 0 ? "on" : ""}">
          <div class="orit-r">
            <span class="oprod-i sm">${pimg(x)}</span>
            <div class="grow"><div class="cnm">${x.n}</div><small>قابل مرجوعی: ${fa(max)} ${KG(x) ? "کیلوگرم" : "عدد"}</small></div>
            <div class="cqty">
              <button data-o="rq" data-id="${it.id}" data-d="1" ${q + st > max + 1e-9 ? "disabled" : ""} aria-label="افزایش">${ic("plus", 15, 2.4)}</button>
              <span><b>${fa(q)}</b>${q > 0 && KG(x) ? "<small>کیلوگرم</small>" : ""}</span>
              <button data-o="rq" data-id="${it.id}" data-d="-1" ${q <= 0 ? "disabled" : ""} aria-label="کاهش">${ic(q > 0 && q <= st ? "trash" : "minus", 14, 2.2)}</button>
            </div>
          </div>
          ${q > 0 ? `<textarea class="cfield ota sm" data-oi="note" data-id="${it.id}" maxlength="1000" placeholder="توضیح برای این کالا (اجباری)">${rf.notes[it.id] || ""}</textarea><p class="ohelp">حداکثر ۱۰۰۰ کاراکتر</p>` : ""}
        </div>`;
      }).join("")}</div>
      <section class="orfoot">
        <h5>توضیحات کلی (اختیاری)</h5>
        <textarea class="cfield ota" data-oi="desc" maxlength="1000" placeholder="دلیل مرجوعی را بنویسید...">${rf.desc}</textarea>
        <p class="ohelp">حداکثر ۱۰۰۰ کاراکتر</p>
        <div class="osec-h"><h5>عکس کالا</h5><span class="ophc ${uploaded >= min ? "ok" : ""}">${pd(uploaded)} از حداقل ${pd(min)}</span></div>
        <p class="ohelp">به تعداد کالاهای انتخاب‌شده عکس لازم است (حداقل ${pd(min)} عکس). فرمت JPEG، PNG یا WebP</p>
        <div class="ophotos">
          ${rf.photos.map((p, i) => `<span class="oph">${pimg(byId(p.id))}${p.prog < 100 ? `<b data-ph="${i}">${pd(p.prog)}٪</b>` : ""}<button data-o="rmph" data-i="${i}" aria-label="حذف عکس">${ic("x", 12, 3)}</button></span>`).join("")}
          ${rf.photos.length < 50 ? `<button class="ophadd" data-o="addph">${ic("plus", 20, 2.4)}افزودن عکس</button>` : ""}
        </div>
        ${rf.err ? `<p class="cerr">${rf.err}</p>` : ""}
      </section>
      <div class="cpad"></div>`;
  };
  const returnBar = () => {
    const rf = OS.rf; if (!rf || rf.done) return "";
    const o = order(rf.oid), n = o.items.filter((it) => (rf.q[it.id] || 0) > 0).length;
    const uploaded = rf.photos.filter((p) => p.prog >= 100).length, uploading = rf.photos.some((p) => p.prog < 100);
    const label = uploading ? "در حال آپلود عکس..." : n ? `ثبت مرجوعی (${pd(n)} کالا)` : "ثبت مرجوعی";
    const off = rf.busy || uploading || !n || uploaded < n;
    return `<div class="cbar ck"><button class="cbtn wide flat" data-o="rsubmit" ${off ? "disabled" : ""}>${rf.busy ? "در حال ثبت..." : label}</button></div>`;
  };

  // ---------- my returns (profile) ----------
  const rrCard = (r) => `
    <article class="ocard rr" data-o="rr" data-id="${r.id}">
      <div class="ohead"><b class="orr-t">سفارش ${pd(r.order)}</b>${rbadge(r.st)}</div>
      <div class="ohead sub"><span class="odate">${ic("clock", 15, 2)}${dateLine(r.d)}</span><span>${pd(r.items.length)} کالا</span></div>
      <div class="othumbs left">${r.items.slice(0, 4).map((it) => `<span class="oth sm">${pimg(byId(it.id))}</span>`).join("")}${r.items.length > 4 ? `<span class="omore">+${fa(r.items.length - 4)}</span>` : ""}<span class="grow"></span>${ic("chev", 18, 2.2)}</div>
      ${r.st === "REJECTED" && r.reason ? `<p class="orej"><b>دلیل رد درخواست</b>${r.reason}</p>` : ""}
    </article>`;
  const returnsPage = () => `
    <header class="phdr"><div class="ptop"><button class="pback" data-o="profback" aria-label="بازگشت">${ic("back", 20, 2.2)}</button><h1>مرجوعی‌های من</h1></div></header>
    ${RR.length ? `<div class="olist fade">${RR.map(rrCard).join("")}</div>` : `
      <div class="oempty"><span class="ordone-i mute">${ic("receipt", 34, 2)}</span><h4>هنوز مرجوعی ثبت نکرده‌اید</h4><p>اگر از سفارشی راضی نبودید، از بخش سفارش‌ها می‌توانید درخواست مرجوعی ثبت کنید.</p><button class="cbtn" data-o="toorders">مشاهده سفارش‌ها</button></div>`}`;
  const RFLOW = ["PENDING_REVIEW", "APPROVED", "PICKUP_ASSIGNED", "COLLECTED", "COMPLETED"];
  const rrSheet = (r) => {
    const flow = ["REJECTED", "CANCELLED"].includes(r.st) ? ["PENDING_REVIEW", r.st] : RFLOW;
    const reached = (s) => !!r.hist[s];
    return `
      <div class="osheet-h"><span></span><h4>جزئیات مرجوعی</h4><button class="cx" data-o="close" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
      <div class="osheet-b">
        <section class="osec">
          <div class="ohead"><b class="orr-t">سفارش ${pd(r.order)}</b>${rbadge(r.st)}</div>
          <p class="osub">ثبت شده در ${dateLine(r.d)}</p>
          ${r.reason ? `<p class="orej"><b>دلیل رد درخواست</b>${r.reason}</p>` : ""}
        </section>
        <section class="osec">
          <h5>وضعیت درخواست</h5>
          <ol class="otl v">${flow.map((s, i) => `
            <li class="${reached(s) ? "d " + RST[s][1] : ""}"><i></i><span>${RST[s][0]}${reached(s) ? ` <small>(${dateLine(r.hist[s])})</small>` : ""}</span></li>`).join("")}</ol>
        </section>
        <section class="osec">
          <h5>کالاهای مرجوعی</h5>
          ${r.items.map((it) => { const x = byId(it.id); return `
            <div class="oprod"><span class="oprod-i sm">${pimg(x)}</span><div class="grow"><div class="cnm">${x.n}</div><small class="osub">${KG(x) ? `مقدار: ${fa(it.q)} کیلوگرم` : `تعداد: ${fa(it.q)}`}</small>
            ${it.note ? `<p class="onote"><b>توضیح شما</b>${it.note}</p>` : ""}</div></div>`; }).join("")}
        </section>
        ${r.desc ? `<section class="osec"><h5>توضیحات</h5><p class="osub">${r.desc}</p></section>` : ""}
        <section class="osec"><h5>عکس‌ها</h5><div class="ophotos">${r.items.concat(r.items).slice(0, r.photos).map((it) => `<span class="oph">${pimg(byId(it.id))}</span>`).join("")}</div></section>
      </div>`;
  };

  // ---------- overlay ----------
  const sheetBox = (inner, cls = "") => `<div class="cscrim" data-o="close"></div><div class="csheet osheet ${cls}" role="dialog">${inner}</div>`;
  const overlay = () => {
    let out = "";
    if (S.tab === "orders" && OS.page === "return") out += returnBar();
    const sh = OS.sheet;
    if (sh === "details") out += sheetBox(detailsSheet(order(OS.oid)), OS.view === "products" ? "mid" : "");
    if (sh === "cancel") out += sheetBox(`<i class="cgrab"></i>${cancelSheet()}`);
    if (sh === "reorder") out += `<div class="cscrim" data-o="close"></div><div class="cmodal">${reorderModal()}</div>`;
    if (sh === "fb") out += sheetBox(fbSheet(order(OS.oid)), "full");
    if (sh === "rr") out += sheetBox(rrSheet(RR.find((r) => r.id === OS.rr)), "full");
    if (OS.fb.thanks) out += `<div class="cscrim" data-o="thanks"></div><div class="cmodal othanks" data-o="thanks"><span class="ordone-i">${ic("star", 34, 2)}</span><p>از همراهی شما سپاسگزاریم</p></div>`;
    if (OS.loading) out += `<div class="cload"><div><i></i><b>${OS.loading}</b></div></div>`;
    return out;
  };

  // ---------- behaviour ----------
  let toastTimer;
  const toast = (msg) => setTimeout(() => {
    app().querySelectorAll(".ctoast").forEach((n) => n.remove());
    const el = document.createElement("div");
    el.className = "ctoast"; el.textContent = msg; app().appendChild(el);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 3000);
  }, 0);
  const openSheet = (s, id) => { OS.sheet = s; if (id) OS.oid = +id; render(); };
  const closeSheet = () => { if (OS.sheet === "cancel" && OS.cancel.busy) return; OS.sheet = null; OS.view = "details"; render(); };
  const ACT = {
    close: closeSheet,
    filter: (d) => { OS.f = d.f; render(false); },
    details: (d) => { OS.view = "details"; openSheet("details", d.id); },
    view: (d) => { OS.view = d.v; render(); },
    cancel: (d) => { OS.cancel = { reason: null, comment: "", busy: false, err: "" }; openSheet("cancel", d.id); },
    creason: (d) => { OS.cancel.reason = +d.r; OS.cancel.comment = ""; render(); },
    cancelok: () => {
      OS.cancel.busy = true; render();
      setTimeout(() => {
        const o = order(OS.oid); o.st = "CANCELLED"; o.can_cancel = false;
        OS.cancel.busy = false; OS.sheet = null; render(); toast("سفارش با موفقیت لغو شد");
      }, 900);
    },
    reorder: (d) => { OS.sheet = "reorder"; OS.oid = +d.id; render(); },
    reorderok: () => {
      const o = order(OS.oid);
      OS.loading = "در حال افزودن"; OS.sheet = null; render();
      setTimeout(() => {
        o.items.forEach((it) => { if (it.q > 0) S.cart[it.id] = (S.cart[it.id] || 0) + it.q; });
        OS.loading = null; toast(`${o.items.length} محصول به سبد خرید اضافه شد`); api.setTab("cart");
      }, 900);
    },
    fb: (d) => { OS.fb = { score: 0, reasons: [], opinion: "", thanks: false }; openSheet("fb", d.id); },
    star: (d) => {
      const s = +d.s;
      if (s === 0 || (s === OS.fb.score && OS.fb.score > 3)) OS.fb.score = 0; else OS.fb.score = s;
      OS.fb.reasons = []; render();
    },
    reason: (d) => { const r = OS.fb.reasons; OS.fb.reasons = r.includes(d.id) ? r.filter((x) => x !== d.id) : [...r, d.id]; render(); },
    fbok: () => {
      const o = order(OS.oid);
      o.feedback = { score: OS.fb.score, reasons: OS.fb.reasons, opinion: OS.fb.opinion };
      OS.sheet = null; render();
      setTimeout(() => { OS.fb.thanks = true; render(); setTimeout(() => { if (OS.fb.thanks) { OS.fb.thanks = false; render(); } }, 3000); }, 220);
    },
    thanks: () => { OS.fb.thanks = false; render(); },
    return: (d) => { OS.sheet = null; OS.page = "return"; OS.rf = { oid: +d.id, q: {}, notes: {}, desc: "", photos: [], err: "", busy: false, done: null }; render(false); },
    backorders: () => { OS.page = "list"; OS.rf = null; render(false); },
    rq: (d) => {
      const o = order(OS.rf.oid), it = o.items.find((i) => i.id === +d.id), x = byId(it.id), st = stepQ(x);
      const q = Math.min(it.q, Math.max(0, Number(((OS.rf.q[it.id] || 0) + st * +d.d).toFixed(3))));
      OS.rf.q[it.id] = q; if (!q) delete OS.rf.notes[it.id]; OS.rf.err = ""; render();
    },
    addph: () => {
      const rf = OS.rf, o = order(rf.oid), p = { id: o.items[rf.photos.length % o.items.length].id, prog: 0 };
      rf.photos.push(p); render();
      const t = setInterval(() => {
        p.prog = Math.min(100, p.prog + 9);
        const i = rf.photos.indexOf(p), el = app().querySelector(`[data-ph="${i}"]`);
        if (p.prog >= 100 || i < 0) { clearInterval(t); return render(); }
        if (el) el.textContent = `${pd(p.prog)}٪`;
      }, 120);
    },
    rmph: (d) => { OS.rf.photos.splice(+d.i, 1); render(); },
    rsubmit: () => {
      const rf = OS.rf, o = order(rf.oid), sel = o.items.filter((it) => (rf.q[it.id] || 0) > 0);
      if (!sel.length) { rf.err = "حداقل یک کالا را برای مرجوعی انتخاب کنید."; return render(); }
      if (sel.some((it) => !(rf.notes[it.id] || "").trim())) { rf.err = "توضیح مرجوعی را برای هر کالای انتخاب‌شده وارد کنید."; return render(); }
      rf.busy = true; render();
      setTimeout(() => {
        const id = Math.max(...RR.map((r) => r.id)) + 1;
        RR.unshift({ id, order: o.id, st: "PENDING_REVIEW", d: new Date(), items: sel.map((it) => ({ id: it.id, q: rf.q[it.id], note: rf.notes[it.id] })), desc: rf.desc, photos: rf.photos.length, hist: { PENDING_REVIEW: new Date() } });
        o.can_return = false; o.return_pending = true;
        rf.busy = false; rf.done = id; render(false);
      }, 1000);
    },
    rrsee: () => { const id = OS.rf.done; OS.page = "list"; OS.rf = null; OS.prof = "returns"; OS.rr = id; OS.sheet = "rr"; api.setTab("profile"); },
    rrfrom: (d) => { OS.prof = "returns"; OS.rr = +d.id; OS.sheet = "rr"; api.setTab("profile"); },
    returns: () => { OS.prof = "returns"; render(false); },
    rr: (d) => { OS.rr = +d.id; OS.sheet = "rr"; render(); },
    profback: () => { OS.prof = null; render(false); },
    toorders: () => { OS.prof = null; api.setTab("orders"); },
  };
  const onClick = (e) => {
    const t = e.target.closest("[data-o]");
    if (!t || !app().contains(t) || t.disabled) return;
    const fn = ACT[t.dataset.o];
    if (fn) { e.stopPropagation(); fn(t.dataset); }
  };
  const onInput = (e) => {
    const k = e.target.dataset && e.target.dataset.oi;
    if (!k) return;
    const v = e.target.value;
    if (k === "comment") { OS.cancel.comment = v; const c = app().querySelector("[data-count]"); if (c) c.textContent = `${pd(v.length)} / ${pd(500)}`; }
    if (k === "opinion") OS.fb.opinion = v;
    if (k === "note") { OS.rf.notes[e.target.dataset.id] = v; }
    if (k === "desc") OS.rf.desc = v;
  };

  return {
    screen: () => (OS.page === "return" && OS.rf ? returnPage() : listPage()),
    profile: (base) => (OS.prof === "returns" ? returnsPage() : base()),
    overlay,
    noTabs: () => S.tab === "orders" && OS.page === "return" && OS.rf && !OS.rf.done,
    onTab: (t) => { if (OS.sheet !== "rr") OS.sheet = null; if (t !== "profile") OS.prof = null; if (t === "orders") { OS.page = "list"; OS.rf = null; } },
    bind: (root) => { root.addEventListener("click", onClick, true); root.addEventListener("input", onInput); },
    // A new order placed in the cart shows up at the top of the list.
    placed: (items, method) => {
      ORD.unshift({ id: 842300 + ORD.length, d: new Date(), st: "PAID", ship: 35000, method,
        addr: ORD[0].addr, items: items.map(([x, q]) => ({ id: x.id, q, ret: null })),
        can_cancel: true, can_return: false, return_pending: false, feedback: null, can_submit_feedback: true });
    },
  };
};
