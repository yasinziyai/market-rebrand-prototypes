// Three toast directions shown over H. Messages are the app's own
// showToast() strings; behaviour follows context/ToastContext.tsx
// (one at a time, 3s auto-hide, tap to hide).
(() => {
  const qs = new URLSearchParams(location.search);
  const STILL = qs.has("still");
  if (STILL) document.body.classList.add("still");

  const MSG = {
    ok: ["آدرس مورد نظر حذف شد", "ok"],
    err: ["موقعیت انتخاب‌شده خارج از محدوده سرویس‌دهی شعبه است", "err"],
    info: ["محصول ناموجود است", "info"],
    long: ["برای ثبت سفارش، وارد کردن نام و نام خانوادگی الزامی است", "err"],
  };

  const ic = {
    ok: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    err: '<path d="M12 7v6.5M12 17.2v.1"/>',
    info: '<path d="M12 11v6M12 7.2v.1"/>',
  };
  const svg = (p, w = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ring = (t) => svg(`<circle cx="12" cy="12" r="9.2"/>${ic[t].replace(/M5 12.5l4.2 4.2L19 7/, "M8 12.4l2.8 2.8L16.2 9.6")}`, 1.9);

  const DIRS = [
    {
      k: 1, name: "نخ", tag: "نزدیک‌ترین به الان",
      about: "همون قرص تیره‌ی فعلی، ولی به اندازه‌ی متن و با یه نخ کوتاه رنگی سمت راست، مثل نخ لیمویی تب‌بار. رنگ فقط نوع پیام رو می‌گه.",
      html: (m, t) => `<div class="t1 ${t}" role="alert"><i></i><span>${m}</span></div>`,
    },
    {
      k: 2, name: "برگه‌ی سفید", tag: "آروم",
      about: "کارت سفید با سایه‌ی آبی‌خاکستری، یه علامت ساده به رنگ نوع پیام و دکمه‌ی بستن. یه خط نازک پایینش ۳ ثانیه رو نشون می‌ده.",
      html: (m, t) => `<div class="t2 ${t}" role="alert">${ring(t)}<span class="tx">${m}</span><span class="x" aria-label="بستن">${svg('<path d="M6 6l12 12M18 6L6 18"/>', 2.2)}</span><span class="run"></span></div>`,
    },
    {
      k: 3, name: "روی تب‌بار", tag: "جای جدید",
      about: "پایین صفحه، از دل تب‌بار بالا میاد و هم‌عرض اون می‌شینه. شستِ کاربر همون‌جاست. جایی که تب‌بار نیست (پرداخت) می‌ره لبه‌ی پایین.",
      html: (m, t, bare) => `<div class="t3 ${t}" role="alert" style="${bare ? "bottom:24px" : ""}"><b>${svg(ic[t], 2.6)}</b><span>${m}</span></div>`,
    },
  ];

  const grid = document.getElementById("grid");
  grid.innerHTML = DIRS.map((d) => `
    <section class="t-col" data-k="${d.k}">
      <h2>${d.k}. ${d.name}<span>· ${d.tag}</span></h2>
      <p>${d.about}</p>
      <div class="t-phone">
        <iframe src="h-tidy.html?still" title="H"></iframe>
        <div class="tl"></div>
      </div>
      <div class="t-btns">
        <button data-t="ok">موفق</button>
        <button data-t="err">خطا</button>
        <button data-t="info">اطلاع</button>
        <button data-t="long">متن بلند</button>
        ${d.k === 3 ? '<button data-bare>در صفحه‌ی پرداخت</button>' : ""}
      </div>
    </section>`).join("");

  const timers = new Map();
  const show = (col, key) => {
    const d = DIRS[col.dataset.k - 1];
    const layer = col.querySelector(".tl");
    const [m, t] = MSG[key];
    clearTimeout(timers.get(col));
    layer.innerHTML = d.html(m, t, col.dataset.bare === "1");
    const el = layer.firstElementChild;
    const hide = () => { el.classList.add("out"); setTimeout(() => el.remove(), 180); };
    el.addEventListener("click", hide);
    if (!STILL) timers.set(col, setTimeout(hide, 3000));
  };

  grid.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const col = b.closest(".t-col");
    if (b.hasAttribute("data-bare")) {
      const on = col.dataset.bare !== "1";
      col.dataset.bare = on ? "1" : "";
      col.querySelector("iframe").src = on ? "h-tidy.html?still&tab=checkout" : "h-tidy.html?still";
      b.textContent = on ? "برگشت به خانه" : "در صفحه‌ی پرداخت";
      setTimeout(() => show(col, "err"), 400);
      return;
    }
    show(col, b.dataset.t);
  });

  const first = (qs.get("t") || "ok").split(",");
  grid.querySelectorAll(".t-col").forEach((c, i) => setTimeout(() => show(c, first[i] || first[0]), 700));
})();
