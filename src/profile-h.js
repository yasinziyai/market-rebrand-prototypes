// Profile for H: home, edit user info, transaction history, wallet
// withdrawals, notifications, addresses (add / delete) and logout. Content,
// rules and strings follow app/market/(tabs)/profile/* and the components it
// uses. "My returns" lives in orders-h.js.
window.MARKET_PROFILE = (api) => {
  const { S, ic, fa, MOR } = api;
  const pd = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const en = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
  const app = () => document.getElementById("app");
  const render = (keep = true) => api.render(keep);
  const fmt = (o) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", o);
  const two = (n) => String(n).padStart(2, "0");
  const hhmm = (d) => pd(`${two(d.getHours())}:${two(d.getMinutes())}`);
  const finDate = (d) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-u-ca-persian", { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value]));
    return `${pd(`${p.year.replace(/\D/g, "")}/${p.month}/${p.day}`)}  |  ${hhmm(d)}`;
  };
  const longDate = (d) => `${fmt({ day: "numeric" }).format(d)} ${fmt({ month: "long" }).format(d)} ${fmt({ year: "numeric" }).format(d)} ساعت ${hhmm(d)}`;
  const ago = (h) => new Date(Date.now() - h * 3600000);
  const tm = (n) => `${fa(n)}<small>تومان</small>`;

  // ---------- data ----------
  const PS = {
    page: null, sheet: null,
    first: "سارا", last: "محمدی", mobile: "09123456789", ef: "", el: "",
    balance: 1250000, wdVisible: true,
    addrs: [
      { id: 1, t: "خانه", l: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، کوچه ۱۲، پلاک ۸، واحد ۳" },
      { id: 2, t: "محل کار", l: "تهران، میدان ونک، خیابان ملاصدرا، برج نگار، طبقه ۶" },
    ],
    del: null, add: { step: 1, details: "", plate: "", unit: "", title: "", err: "" },
    fin: { tab: "ALL", sort: "NEWEST", status: "ALL", draft: null },
    wd: { card: "", iban: "", amount: "", holder: "", err: "", busy: false, open: null, detail: null, cancelErr: "" },
    notifs: [
      { t: "سفارشت در راهه!", b: "سفارش ۸۴۲۱۹۰ از فروشگاه خارج شد و به‌زودی به دستت می‌رسه.", d: ago(1), read: false },
      { t: "آخر هفته با مادر", b: "تا جمعه روی پنیر، ماست و لبنیات تا ۴۰٪ تخفیف داریم.", d: ago(5), read: false },
      { t: "درخواست مرجوعی تأیید شد", b: "درخواست مرجوعی سفارش ۸۳۹۷۷۲ تأیید شد. همکاران ما برای جمع‌آوری با شما تماس می‌گیرند.", d: ago(70), read: true },
      { t: "بازگشت وجه به کیف پول", b: "مبلغ ۱۱۷٬۰۰۰ تومان بابت مرجوعی به کیف پول شما برگشت.", d: ago(140), read: true },
      { t: "به مادر مارکت خوش آمدید", b: "از این به بعد خبرهای سفارش و تخفیف‌ها رو اینجا می‌بینی.", d: ago(900), read: true },
    ],
  };
  const unread = () => PS.notifs.filter((n) => !n.read).length;

  const BRANCH = "مادر مارکت ولیعصر";
  const TX = [
    { k: "ORDER", ok: true, pays: ["HAMI_CARD"], amt: 4314800, order: 842190, d: ago(1.2) },
    { k: "WALLET", ok: true, op: "REFUND", src: "ORDER_RETURN", dir: "CREDIT", amt: 117000, d: ago(30) },
    { k: "ORDER", ok: false, pays: ["GATEWAY"], amt: 9732500, order: 841955, d: ago(26.2) },
    { k: "ORDER", ok: true, pays: ["WALLET", "GATEWAY"], amt: 9732500, order: 841955, d: ago(26) },
    { k: "WALLET", ok: true, op: "DEBIT", dir: "DEBIT", amt: 500000, d: ago(96) },
    { k: "WALLET", ok: false, op: "DEPOSIT", dir: "CREDIT", amt: 2000000, d: ago(100) },
    { k: "WALLET", ok: true, op: "DEPOSIT", dir: "CREDIT", amt: 1000000, d: ago(170) },
    { k: "ORDER", ok: true, pays: ["PAYMENT_ON_SITE"], amt: 2384000, order: 839772, d: ago(120) },
  ];
  const PAY = { GATEWAY: "پرداخت با کارت بانکی", WALLET: "کیف پول", WALLET_GATEWAY: "کیف پول و پرداخت اینترنتی", PAYMENT_ON_SITE: "پرداخت در محل", HAMI_CARD: "حامی کارت", CASH_COUPON: "کالابرگ", CASH: "پرداخت نقدی", POS: "کارت‌خوان" };
  const txTitle = (t) => {
    if (t.k === "ORDER") return t.pays.length ? [...new Set(t.pays.map((p) => PAY[p] || "پرداخت"))].join(" و ") : "پرداخت سفارش";
    if (t.dir === "DEBIT") return "برداشت از کیف پول";
    if (t.op === "REFUND") return "بازگشت وجه به کیف پول";
    if (t.op === "DEPOSIT") return "واریز به کیف پول";
    return "افزایش موجودی کیف پول";
  };
  const txDesc = (t) => {
    if (t.k === "ORDER") return `${t.ok ? "برداشت به واسطه پرداخت" : "تلاش ناموفق برای پرداخت"} سفارش: ${pd(t.order)} — ${BRANCH}`;
    if (!t.ok) return "تراکنش ناموفق؛ موجودی کیف پول تغییری نکرده است";
    if (t.op === "REFUND") return t.src === "ORDER_RETURN" ? "مرجوعی سفارش" : "بازگشت وجه";
    return t.dir === "CREDIT" ? "واریز به کیف پول" : "برداشت از کیف پول";
  };

  const WD = [
    { id: 31, st: "PAID", amt: 500000, card: "6037991234565678", holder: "سارا محمدی", iban: "120170000000123456789012", d: ago(98), paidAt: ago(96), track: "۸۴۷۲۰۱۹۳", receipt: true },
    { id: 27, st: "REJECTED", amt: 2000000, card: "6219861034567812", holder: "سارا محمدی", iban: "580120000000987654321098", d: ago(300), reason: "شماره شبا با نام صاحب کارت مطابقت ندارد." },
    { id: 22, st: "CANCELLED", amt: 300000, card: "6037991234565678", holder: "سارا محمدی", iban: "120170000000123456789012", d: ago(700) },
  ];
  const WST = {
    PENDING_REVIEW: ["در انتظار بررسی", "warm"], PAYMENT_IN_PROGRESS: ["واریز در جریان", "blue"], PAID: ["واریز شد", "ok"],
    REJECTED: ["رد شد", "bad"], CANCELLED: ["لغو شد", "mute"], FAILED: ["ناموفق", "bad"],
  };
  const wbadge = (st) => `<span class="obadge ${(WST[st] || WST.PENDING_REVIEW)[1]}">${(WST[st] || WST.PENDING_REVIEW)[0]}</span>`;
  const openReq = () => WD.find((w) => ["PENDING_REVIEW", "PAYMENT_IN_PROGRESS"].includes(w.st));
  const mask = (c) => pd(`${c.slice(0, 4)} •••• •••• ${c.slice(-4)}`);

  // ---------- shared bits ----------
  const sub = (title, body, extra = "") => `
    <header class="phdr"><div class="ptop"><button class="pback" data-p="home" aria-label="بازگشت">${ic("back", 20, 2.2)}</button><h1>${title}</h1>${extra}</div></header>
    <div class="fade">${body}</div>`;
  const row = (icon, t, act, right = "") => `
    <button class="prow" data-p="${act}">${ic(icon, 21, 1.8)}<span class="grow">${t}</span>${right}${ic("chev", 17, 2.2)}</button>`;

  // ---------- home ----------
  const home = () => `
    <header class="pme">
      <button class="pme-who" data-p="user" aria-label="ویرایش اطلاعات کاربری">
        <small>اطلاعات کاربری</small>
        <b>${MOR(`${PS.first} ${PS.last}`)}</b>
        <span class="ltr">${pd(PS.mobile)}</span>
      </button>
      <button class="pme-edit" data-p="user" aria-label="ویرایش">${ic("note", 18, 2)}</button>
    </header>
    <div class="fade">
      <${PS.wdVisible ? "button" : "div"} class="pwallet" ${PS.wdVisible ? `data-p="wd" aria-label="کیف پول و برداشت"` : ""}>
        <span class="pwallet-k">کیف پول</span>
        <span class="pwallet-v"><small>موجودی :</small><b>${fa(PS.balance)}</b><small>تومان</small></span>
        ${PS.wdVisible ? `<span class="pwallet-go">برداشت از کیف پول${ic("chev", 15, 2.4)}</span>` : ""}
        <i class="pwallet-chip"></i>
        <svg class="pwallet-mark" viewBox="262 338 455 560" aria-hidden="true"><path fill="currentColor" d="M267 343A121 121 0 0 1 388 465 121 121 0 0 1 267 343z"/><path fill="currentColor" d="M388 465h232c56 0 92 30 92 75v163a87 87 0 0 1-87 87H475a87 87 0 0 1-87-87z"/><circle fill="currentColor" cx="490" cy="850" r="40"/><circle fill="currentColor" cx="611" cy="850" r="40"/></svg>
      </${PS.wdVisible ? "button" : "div"}>
      <nav class="pgroup">
        ${row("receipt", "تاریخچه تراکنش‌ها", "fin")}
        <button class="prow" data-o="returns">${ic("ret", 21, 1.8)}<span class="grow">مرجوعی‌های من</span>${ic("chev", 17, 2.2)}</button>
        ${row("bell", "اعلان‌ها", "notif", unread() ? `<span class="pbadge">${unread() > 99 ? "۹۹+" : `${fa(unread())} پیام`}</span>` : "")}
        ${row("help", "پشتیبانی", "support")}
      </nav>
      <section class="paddrs">
        <div class="paddrs-h"><h3>${ic("pin", 18, 2)} آدرس ها</h3><button data-p="addaddr">${ic("plus", 16, 2.4)}افزودن آدرس جدید</button></div>
        ${PS.addrs.map((a) => `
          <div class="paddr">
            <span class="paddr-map" aria-hidden="true"><i></i></span>
            <div class="grow"><b>${a.t || " آدرس"}</b><span>${a.l}</span></div>
            <button class="cdel" data-p="deladdr" data-id="${a.id}" aria-label="حذف آدرس ${a.t}">${ic("trash", 15, 2.2)}</button>
          </div>`).join("")}
      </section>
      <section class="pstore">
        <svg class="pstore-m" viewBox="262 338 455 560" aria-hidden="true"><path fill="#9EC65B" d="M267 343A121 121 0 0 1 388 465 121 121 0 0 1 267 343z"/><path fill="#2F6DB3" d="M388 465h232c56 0 92 30 92 75v163a87 87 0 0 1-87 87H475a87 87 0 0 1-87-87z"/><path fill="#fff" d="M469 546h131a31 31 0 0 1 31 31v103c0 18-14 28-33 28h-96c-19 0-33-10-33-28z"/><path fill="#9EC65B" d="M490 567h101a20 20 0 0 1 20 20v80a20 20 0 0 1-20 20h-81a20 20 0 0 1-20-20z"/><circle fill="#2F6DB3" cx="490" cy="850" r="40"/><circle fill="#2F6DB3" cx="611" cy="850" r="40"/></svg>
        <p class="pstore-h">بامادر همه روزه از ساعت 9 صبح تا 11 شب در کنار شماست</p>
        <p class="pstore-a">${ic("pin", 15, 2)}بلوار پیام آوران، تقاطع آفرینش شمالی، مجموعه تجاری مادر</p>
        <a class="pstore-l" href="tel:0613833">${ic("phone", 16, 2)}<span class="ltr">${pd("0613833")}</span></a>
        <a class="pstore-l" href="https://instagram.com/madar-hyper" target="_blank" rel="noopener">${ic("insta", 16, 2)}<span>اینستاگرام: @madar-hyper</span></a>
      </section>
      <button class="plogout" data-p="logout">${ic("out", 18, 2)}خروج از حساب کاربری</button>
    </div>`;

  // ---------- edit user ----------
  const userPage = () => sub("", `
    <div class="puser">
      <div class="puser-art" aria-hidden="true"><span class="pid"><i></i><b></b><b></b><b></b></span></div>
      <label class="pfl"><input class="cfield" data-pi="ef" value="${PS.ef}" placeholder=" "><span>نام</span></label>
      <p class="cerr" data-err="ef"></p>
      <label class="pfl"><input class="cfield" data-pi="el" value="${PS.el}" placeholder=" "><span>نام خانوادگی</span></label>
      <p class="cerr" data-err="el"></p>
      <label class="pfl"><input class="cfield ltr" value="${pd(PS.mobile)}" disabled placeholder=" "><span>شماره موبایل</span></label>
      <button class="cbtn wide" data-p="usersave" data-ok="user">ثبت تغییرات</button>
    </div>`);

  // ---------- financial history ----------
  const finList = () => {
    const f = PS.fin;
    let list = TX.filter((t) => (f.tab === "ALL" || t.k === f.tab) && (f.status === "ALL" || (f.status === "SUCCESS") === t.ok));
    list = [...list].sort((a, b) => (f.sort === "NEWEST" ? b.d - a.d : a.d - b.d));
    return list;
  };
  const finPage = () => {
    const f = PS.fin, list = finList(), active = f.status !== "ALL" || f.sort !== "NEWEST";
    const emptyT = f.status === "FAILED" ? "تراکنش ناموفق یافت نشد" : f.status === "SUCCESS" ? "تراکنش موفق یافت نشد"
      : f.tab === "ALL" ? "هنوز تراکنشی ثبت نشده" : f.tab === "ORDER" ? "پرداخت سفارشی ثبت نشده" : "هنوز تراکنش کیف پول ندارید";
    return `
      <header class="phdr"><div class="ptop"><button class="pback" data-p="home" aria-label="بازگشت">${ic("back", 20, 2.2)}</button><h1>تاریخچه تراکنش‌ها</h1></div>
        <div class="pseg">${[["ALL", "همه"], ["WALLET", "کیف پول"], ["ORDER", "سفارش‌ها"]].map(([k, t]) => `<button class="${f.tab === k ? "on" : ""}" data-p="fintab" data-k="${k}">${t}</button>`).join("")}</div>
      </header>
      <div class="ptool"><span></span><button class="psort ${active ? "on" : ""}" data-p="finsheet">${ic("sort", 16, 2)}فیلتر و مرتب سازی${active ? "<i class=\"pdot\"></i>" : ""}</button></div>
      ${list.length ? `<div class="ptx fade">${list.map((t) => `
        <div class="ptx-r">
          <div class="ptx-t"><b>${txTitle(t)}</b><span class="obadge ${t.ok ? "blue" : "bad"}">${t.ok ? "موفق" : "ناموفق"}</span></div>
          <div class="ptx-m"><span>${finDate(t.d)}</span><b class="${t.ok && t.k === "WALLET" && t.dir === "DEBIT" ? "neg" : ""}">${fa(t.amt)} تومان</b></div>
          <p>${txDesc(t)}</p>
        </div>`).join("")}</div>` : `
        <div class="oempty"><span class="ordone-i mute">${ic("receipt", 34, 2)}</span><h4>${emptyT}</h4>
        <p>${active ? "برای دیدن سایر تراکنش‌ها، فیلترها را تغییر دهید." : "تراکنش‌های شما پس از ثبت، اینجا نمایش داده می‌شوند."}</p></div>`}`;
  };
  const finSheet = () => {
    const d = PS.fin.draft;
    return `
      <div class="csheet-h"><h4>فیلتر و مرتب سازی</h4><button class="cx" data-p="close" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
      <h5 class="psh5">مرتب‌سازی</h5>
      ${[["NEWEST", "جدیدترین"], ["OLDEST", "قدیمی ترین"]].map(([k, t]) => `<button class="cslot" data-p="dsort" data-k="${k}"><span class="cradio ${d.sort === k ? "on" : ""}">${d.sort === k ? ic("check", 12, 3) : ""}</span><span class="t">${t}</span></button>`).join("")}
      <h5 class="psh5">نوع تراکنش</h5>
      <div class="pchips">${[["FAILED", "ناموفق"], ["SUCCESS", "موفق"]].map(([k, t]) => `<button class="pchip ${d.status === k ? "on" : ""}" data-p="dstatus" data-k="${k}">${t}</button>`).join("")}</div>
      <div class="cpair"><button class="cbtn" data-p="finapply">اعمال فیلترها</button><button class="cbtn ghost" data-p="finreset">حذف فیلترها</button></div>`;
  };

  // ---------- withdrawals ----------
  const wdDetails = (w) => `
    <dl class="odl wdl">
      <div><dt>مبلغ</dt><dd>${fa(w.amt)} تومان</dd></div>
      ${w.card ? `<div><dt>شماره کارت</dt><dd class="ltr">${mask(w.card)}</dd></div>` : ""}
      <div><dt>نام صاحب کارت</dt><dd>${w.holder}</dd></div>
      <div><dt>شبا</dt><dd class="ltr">${pd("IR" + w.iban)}</dd></div>
      <div><dt>تاریخ ثبت</dt><dd>${longDate(w.d)}</dd></div>
      ${w.st === "PAID" ? `<div><dt>شماره پیگیری</dt><dd>${w.track}</dd></div><div><dt>تاریخ انتقال</dt><dd>${longDate(w.paidAt)}</dd></div>` : ""}
    </dl>
    ${w.st === "PAID" && w.receipt ? `<div class="wrc"><span>رسید واریز</span><button class="wrc-t" aria-label="مشاهده رسید"><i></i><i></i><i></i></button></div>` : ""}
    ${w.st === "PAYMENT_IN_PROGRESS" ? `<p class="onote"><b>واریز در جریان است</b>مبلغ از کیف پول شما کسر شده و واریز بانکی در جریان است. پس از تکمیل انتقال، وضعیت به‌روز می‌شود.</p>` : ""}
    ${w.st === "REJECTED" && w.reason ? `<p class="orej"><b>دلیل رد درخواست</b>${w.reason}</p>` : ""}`;
  const cardPreview = () => {
    const c = PS.wd.card.padEnd(16, "•");
    return `<div class="wcard" aria-hidden="true">
      <i class="wcard-chip"></i>
      <span class="wcard-n" data-wcard>${pd(c.replace(/(.{4})/g, "$1 ").trim())}</span>
      <span class="wcard-h" data-wholder>${PS.wd.holder || "نام صاحب کارت"}</span>
    </div>`;
  };
  const wdOk = () => {
    const w = PS.wd, a = +w.amount;
    return a > 0 && a <= PS.balance && w.card.length === 16 && w.holder.trim() && w.iban.length === 24;
  };
  const wdPage = () => {
    const w = PS.wd, open = openReq();
    const head = open ? `
      <section class="ccard wopen">
        <div class="ohead"><h3 class="ch3" style="margin:0">درخواست برداشت باز</h3>${wbadge(open.st)}</div>
        ${wdDetails(open)}
        ${open.st === "PENDING_REVIEW" ? `<button class="obtn red wide" data-p="wdcancel">لغو درخواست</button>` : ""}
        ${w.cancelErr ? `<p class="cerr">${w.cancelErr}</p>` : ""}
      </section>` : `
      <section class="ccard wform">
        <div class="wbal"><span>موجودی قابل برداشت</span><b>${tm(PS.balance)}</b></div>
        ${cardPreview()}
        <label class="clbl">شماره کارت<input class="cfield ltr" data-pi="card" inputmode="numeric" value="${pd(w.card.replace(/(.{4})/g, "$1 ").trim())}" placeholder="6037 1234 5678 9012"></label>
        <label class="clbl">شماره شبا<span class="wiban"><b>IR</b><input class="cfield ltr" data-pi="iban" inputmode="numeric" value="${pd(w.iban)}" placeholder="120170000000123456789012"></span></label>
        <div class="wtwo">
          <label class="clbl"><span class="wlbl">مبلغ برداشت${PS.balance > 0 ? `<button data-p="wdall">برداشت کل موجودی</button>` : ""}</span><span class="wamt"><input class="cfield ltr" data-pi="amount" inputmode="numeric" value="${w.amount ? fa(+w.amount) : ""}" placeholder="500,000"><i>تومان</i></span></label>
          <label class="clbl">نام صاحب کارت<input class="cfield" data-pi="holder" value="${w.holder}" placeholder="مثلاً علی رضایی"></label>
        </div>
        <p class="werr" data-werr ${w.err ? "" : "hidden"}>${w.err}</p>
        <button class="cbtn wide" data-p="wdsubmit" data-ok="wd" ${wdOk() && !w.busy ? "" : "disabled"}>${w.busy ? "در حال ثبت..." : "ثبت درخواست برداشت"}</button>
      </section>`;
    return sub("برداشت از کیف پول", `
      ${head}
      <h3 class="psec-t">تاریخچه درخواست‌ها</h3>
      ${WD.length ? `<div class="olist">${WD.map((x) => `
        <article class="ocard rr" data-p="wddetail" data-id="${x.id}">
          <div class="ohead"><b class="orr-t">${fa(x.amt)} تومان</b>${wbadge(x.st)}</div>
          <p class="osub">${longDate(x.d)}</p>
          ${x.st === "REJECTED" && x.reason ? `<p class="orej">دلیل رد: ${x.reason}</p>` : ""}
        </article>`).join("")}</div>` : `
        <div class="oempty"><span class="ordone-i mute">${ic("receipt", 34, 2)}</span><h4>هنوز درخواستی ثبت نکرده‌اید</h4><p>بعد از ثبت اولین درخواست برداشت، وضعیت و سابقه آن در این بخش نمایش داده می‌شود.</p></div>`}`);
  };
  const WFLOW = (st) => (st === "REJECTED" || st === "CANCELLED" ? ["PENDING_REVIEW", st] : st === "FAILED" ? ["PENDING_REVIEW", "PAYMENT_IN_PROGRESS", "FAILED"] : ["PENDING_REVIEW", "PAYMENT_IN_PROGRESS", "PAID"]);
  const wdSheet = (w) => {
    const flow = WFLOW(w.st), at = flow.indexOf(w.st);
    return `
      <div class="osheet-h"><span></span><h4>جزئیات درخواست برداشت</h4><button class="cx" data-p="close" aria-label="بستن جزئیات">${ic("x", 16, 2.4)}</button></div>
      <div class="osheet-b">
        <section class="osec">
          <div class="ohead"><h5 style="margin:0">وضعیت درخواست</h5>${wbadge(w.st)}</div>
          <ol class="otl v" style="margin-top:14px">${flow.map((s, i) => `
            <li class="${i <= at ? "d " + WST[s][1] : ""}"><i></i><span>${WST[s][0]}${s === "PENDING_REVIEW" ? ` <small>(${longDate(w.d)})</small>` : s === "PAID" && w.paidAt ? ` <small>(${longDate(w.paidAt)})</small>` : ""}</span></li>`).join("")}</ol>
        </section>
        <section class="osec">${wdDetails(w)}</section>
      </div>`;
  };

  // ---------- notifications ----------
  const notifPage = () => {
    const n = PS.seenUnread;
    return `
      <header class="phdr"><div class="ptop"><button class="pback" data-p="home" aria-label="بازگشت">${ic("back", 20, 2.2)}</button><h1>اعلان‌ها</h1>${n ? `<span class="pnew">${fa(n)} اعلان نخوانده</span>` : ""}</div></header>
      ${PS.notifs.length ? `<div class="olist fade">${PS.notifs.map((x) => `
        <article class="pnotif ${x.wasUnread ? "un" : ""}">
          <div class="pnotif-h">${ic("bell", 18, 2)}<b>${x.t}</b>${x.wasUnread ? `<span class="pnotif-u"><i></i>نخوانده</span>` : ""}</div>
          <p>${x.b}</p>
          <small>${finDate(x.d).replace("|", "•")}</small>
        </article>`).join("")}</div>` : `
        <div class="oempty"><span class="ordone-i mute">${ic("bell", 34, 2)}</span><h4>هنوز اعلانی ندارید</h4><p>پیام‌ها و تازه‌ترین خبرها اینجا نمایش داده می‌شوند.</p></div>`}`;
  };

  // ---------- address add (map, then details) ----------
  const addSheet = () => {
    const a = PS.add;
    if (a.step === 1) return `
      <div class="csheet-h"><h4>انتخاب آدرس روی نقشه</h4><button class="cx" data-p="close" aria-label="بستن انتخاب آدرس روی نقشه">${ic("x", 16, 2.4)}</button></div>
      <label class="ccode-in pa-search">${ic("search", 18, 2)}<input placeholder="... جستجوی محله، خیابان و "></label>
      <div class="pa-map"><svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice"><rect width="360" height="220" fill="#E9F0F7"/><path d="M240 -10c30 60 10 110 70 140s30 60 60 100" fill="none" stroke="#CFE2F6" stroke-width="22"/><ellipse cx="80" cy="60" rx="60" ry="34" fill="#DDEBC8"/><g stroke="#fff" stroke-linecap="round" fill="none"><path d="M-10 120h380M150 -10v240" stroke-width="13"/><path d="M-10 40l140 20M230 -10l-30 240M20 220l80-90M260 190h110M300 -10v90" stroke-width="7"/></g></svg>
        <span class="cpin big"><b>سفارش در این محل تحویل داده می‌شود</b><i></i></span></div>
      <p class="pa-line">${ic("pin", 15, 2)}تهران، خیابان شریعتی، بالاتر از پل سیدخندان</p>
      <button class="cbtn wide" data-p="addnext">ثبت موقعیت</button>`;
    return `
      <div class="csheet-h"><h4>انتخاب آدرس روی نقشه</h4><button class="cx" data-p="close" aria-label="بستن">${ic("x", 16, 2.4)}</button></div>
      <div class="pa-mini"><span>تهران، خیابان شریعتی، بالاتر از پل سیدخندان</span><button data-p="addback">ویرایش موقعیت</button></div>
      <label class="clbl">جزییات آدرس<textarea class="cfield ota" data-pi="details" placeholder="جزئیات بیشتر آدرس را بنویسید...">${a.details}</textarea></label>
      <div class="wtwo three">
        <label class="clbl">پلاک*<input class="cfield" data-pi="plate" inputmode="numeric" value="${a.plate}"></label>
        <label class="clbl">واحد<input class="cfield" data-pi="unit" inputmode="numeric" value="${a.unit}"></label>
        <label class="clbl">عنوان<input class="cfield" data-pi="title" value="${a.title}"></label>
      </div>
      <p class="cerr">${a.err}</p>
      <button class="cbtn wide" data-p="addsave">تایید و ثبت آدرس</button>`;
  };

  // ---------- overlay ----------
  const sheetBox = (inner, cls = "") => `<div class="cscrim" data-p="close"></div><div class="csheet ${cls}" role="dialog">${inner}</div>`;
  const overlay = () => {
    if (S.tab !== "profile") return "";
    const sh = PS.sheet;
    if (sh === "logout") return sheetBox(`<i class="cgrab"></i>
      <div class="csheet-h"><h4>از حساب کاربری خارج می‌شوید؟</h4><button class="cx" data-p="close" aria-label="بستن خروج از حساب">${ic("x", 16, 2.4)}</button></div>
      <p class="csub big">با خروج از حساب کاربری، به سبد خرید فعلی‌تان دسترسی نخواهید داشت. هروقت بخواهید می‌توانید مجددا وارد شوید و خریدتان را ادامه دهید.</p>
      <div class="cpair"><button class="cbtn" data-p="logoutok">خروج از حساب</button><button class="cbtn ghost" data-p="close">انصراف</button></div>`);
    if (sh === "deladdr") return sheetBox(`<i class="cgrab"></i>
      <div class="csheet-h"><h4>حذف آدرس</h4><button class="cx" data-p="close" aria-label="بستن حذف آدرس">${ic("x", 16, 2.4)}</button></div>
      <p class="csub big">آیا از حذف این آدرس مطمئن هستید؟</p>
      <div class="cpair"><button class="cbtn danger" data-p="delok">حذف</button><button class="cbtn ghost" data-p="close">انصراف</button></div>`);
    if (sh === "addaddr") return sheetBox(`<i class="cgrab"></i>${addSheet()}`);
    if (sh === "fin") return sheetBox(`<i class="cgrab"></i>${finSheet()}`);
    if (sh === "wddetail") return sheetBox(wdSheet(WD.find((w) => w.id === PS.wd.detail)), "osheet full");
    if (sh === "wdcancel") return `<div class="cscrim" data-p="close"></div><div class="cmodal">
      <div class="cmodal-h"><h4>لغو درخواست برداشت</h4><button class="cx" data-p="close" aria-label="بستن لغو درخواست">${ic("x", 16, 2.4)}</button></div>
      <p>آیا از لغو این درخواست برداشت مطمئن هستید؟</p>
      <div class="cpair"><button class="cbtn danger" data-p="wdcancelok" ${PS.wd.cancelling ? "disabled" : ""}>${PS.wd.cancelling ? "در حال لغو..." : "لغو درخواست"}</button><button class="cbtn ghost" data-p="close">انصراف</button></div></div>`;
    return "";
  };

  // ---------- behaviour ----------
  let toastTimer;
  const toast = (msg) => setTimeout(() => {
    app().querySelectorAll(".ctoast").forEach((n) => n.remove());
    const el = document.createElement("div");
    el.className = "ctoast"; el.textContent = msg; app().appendChild(el);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 3000);
  }, 0);
  const go = (p) => { PS.page = p; PS.sheet = null; render(false); };
  const ACT = {
    home: () => go(null),
    close: () => { PS.sheet = null; render(); },
    user: () => { PS.ef = PS.first; PS.el = PS.last; go("user"); },
    usersave: () => {
      PS.first = PS.ef.trim(); PS.last = PS.el.trim();
      go(null); toast("تغییرات با موفقیت ثبت شد");
    },
    fin: () => go("fin"),
    fintab: (d) => { PS.fin.tab = d.k; render(false); },
    finsheet: () => { PS.fin.draft = { sort: PS.fin.sort, status: PS.fin.status }; PS.sheet = "fin"; render(); },
    dsort: (d) => { PS.fin.draft.sort = d.k; render(); },
    dstatus: (d) => { PS.fin.draft.status = PS.fin.draft.status === d.k ? "ALL" : d.k; render(); },
    finapply: () => { PS.fin.sort = PS.fin.draft.sort; PS.fin.status = PS.fin.draft.status; PS.sheet = null; render(false); },
    finreset: () => { PS.fin.draft = { sort: "NEWEST", status: "ALL" }; render(); },
    wd: () => go("wd"),
    wdall: () => { PS.wd.amount = String(PS.balance); render(); },
    wdsubmit: () => {
      const w = PS.wd, a = +w.amount;
      const err = !a ? "مبلغ را وارد کنید." : a > PS.balance ? "مبلغ بیشتر از موجودی قابل برداشت است." : w.card.length !== 16 ? "شماره کارت باید ۱۶ رقم باشد."
        : !w.holder.trim() ? "نام صاحب کارت را وارد کنید." : w.iban.length !== 24 ? "شماره شبا باید IR به‌همراه ۲۴ رقم باشد." : "";
      if (err) { w.err = err; return render(); }
      w.busy = true; render();
      setTimeout(() => {
        WD.unshift({ id: 40, st: "PENDING_REVIEW", amt: a, card: w.card, holder: w.holder.trim(), iban: w.iban, d: new Date() });
        Object.assign(w, { card: "", iban: "", amount: "", holder: "", err: "", busy: false });
        render();
      }, 900);
    },
    wdcancel: () => { PS.sheet = "wdcancel"; render(); },
    wdcancelok: () => {
      PS.wd.cancelling = true; render();
      setTimeout(() => { const o = openReq(); if (o) o.st = "CANCELLED"; PS.wd.cancelling = false; PS.sheet = null; render(); }, 800);
    },
    wddetail: (d) => { PS.wd.detail = +d.id; PS.sheet = "wddetail"; render(); },
    notif: () => {
      // Opening the screen marks everything read; the unread look stays for this visit.
      PS.seenUnread = unread();
      PS.notifs.forEach((n) => { n.wasUnread = !n.read; n.read = true; });
      go("notif");
    },
    support: () => window.open("https://www.goftino.com/c/Dz7iBB", "_blank", "noopener"),
    addaddr: () => { PS.add = { step: 1, details: "", plate: "", unit: "", title: "", err: "" }; PS.sheet = "addaddr"; render(); },
    addnext: () => { PS.add.step = 2; render(); },
    addback: () => { PS.add.step = 1; render(); },
    addsave: () => {
      const a = PS.add;
      if (!a.plate.trim()) { a.err = "این فیلد الزامی است"; return render(); }
      const line = `تهران، خیابان شریعتی، بالاتر از پل سیدخندان، ${a.details ? a.details + "، " : ""}پلاک:${pd(a.plate)}، ${a.unit ? `واحد:${pd(a.unit)}،` : ""}`;
      PS.addrs.push({ id: Date.now(), t: a.title.trim(), l: line });
      PS.sheet = null; render(); toast("موقعیت انتخابی شما با موفقیت ثبت شد.");
    },
    deladdr: (d) => { PS.del = +d.id; PS.sheet = "deladdr"; render(); },
    delok: () => { PS.addrs = PS.addrs.filter((a) => a.id !== PS.del); PS.sheet = null; render(); toast("آدرس مورد نظر حذف شد"); },
    logout: () => { PS.sheet = "logout"; render(); },
    logoutok: () => { PS.sheet = null; S.cart = {}; api.setTab("home"); },
  };
  const onClick = (e) => {
    const t = e.target.closest("[data-p]");
    if (!t || !app().contains(t) || t.disabled) return;
    const fn = ACT[t.dataset.p];
    if (fn) { e.stopPropagation(); fn(t.dataset); }
  };

  // Inputs update their state and the few things that depend on them.
  const sync = () => {
    const root = app();
    const ok = { user: PS.ef.trim() && PS.el.trim(), wd: wdOk() && !PS.wd.busy };
    root.querySelectorAll("[data-ok]").forEach((b) => { if (b.dataset.ok in ok) b.disabled = !ok[b.dataset.ok]; });
    const e1 = root.querySelector('[data-err="ef"]'), e2 = root.querySelector('[data-err="el"]');
    if (e1) e1.textContent = PS.ef.trim() ? "" : " نام خود را وارد کنید";
    if (e2) e2.textContent = PS.el.trim() ? "" : " نام خانوادگی خود را وارد کنید";
    const wc = root.querySelector("[data-wcard]"), wh = root.querySelector("[data-wholder]");
    if (wc) wc.textContent = pd(PS.wd.card.padEnd(16, "•").replace(/(.{4})/g, "$1 ").trim());
    if (wh) wh.textContent = PS.wd.holder || "نام صاحب کارت";
    const we = root.querySelector("[data-werr]");
    if (we) {
      const live = +PS.wd.amount > PS.balance ? "مبلغ بیشتر از موجودی قابل برداشت است." : "";
      const msg = live || (PS.wd.err && PS.wd.err !== "مبلغ بیشتر از موجودی قابل برداشت است." ? PS.wd.err : "");
      we.textContent = msg; we.hidden = !msg;
    }
  };
  const onInput = (e) => {
    const el = e.target, k = el.dataset && el.dataset.pi;
    if (!k) return;
    const v = el.value;
    if (k === "ef" || k === "el") PS[k] = v;
    if (k === "card") { PS.wd.card = en(v).slice(0, 16); el.value = pd(PS.wd.card.replace(/(.{4})/g, "$1 ").trim()); }
    if (k === "iban") { PS.wd.iban = en(v).slice(0, 24); el.value = pd(PS.wd.iban); }
    if (k === "amount") { PS.wd.amount = en(v).replace(/^0+/, "").slice(0, 12); el.value = PS.wd.amount ? fa(+PS.wd.amount) : ""; }
    if (k === "holder") PS.wd.holder = v;
    if (["details", "plate", "unit", "title"].includes(k)) { PS.add[k] = k === "plate" || k === "unit" ? en(v) : v; if (k === "plate") PS.add.err = ""; }
    sync();
  };

  return {
    screen: () => {
      const p = PS.page;
      return p === "user" ? userPage() : p === "fin" ? finPage() : p === "wd" ? wdPage() : p === "notif" ? notifPage() : home();
    },
    overlay,
    noTabs: () => false,
    onTab: (t) => { if (t !== "profile") { PS.page = null; PS.sheet = null; } },
    bind: (root) => { root.addEventListener("click", onClick, true); root.addEventListener("input", onInput); },
    after: sync,
  };
};
