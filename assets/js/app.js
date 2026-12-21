/* ============================================
   LUMINA STORE — منطق الموقع
   ============================================ */
(function () {
  "use strict";

  /* ---------- إعدادات المتجر (من config.js) ---------- */
  const CFG = window.LUMINA_CONFIG || {};
  const STORE = {
    whatsapp: CFG.WHATSAPP || "201000000000",
    instagram: CFG.INSTAGRAM || "https://instagram.com/lumina.store",
    facebook: CFG.FACEBOOK || "https://facebook.com/lumina.store",
    tiktok: CFG.TIKTOK || "https://tiktok.com/@lumina.store",
    currency: CFG.CURRENCY || "ج.م"
  };

  /* ---------- المنتجات الافتراضية ---------- */
  const DEFAULT_PRODUCTS = [
    { id: "p1",  name: "هودي رمادي بقبعة",         cat: "men",   price: 450, img: "hoodie-grey.jpg",     tag: "الأكثر مبيعًا" },
    { id: "p2",  name: "سويت شيرت أبيض",            cat: "men",   price: 390, img: "sweatshirt-white.jpg", tag: "" },
    { id: "p3",  name: "تيشيرت أبيض أساسي",         cat: "men",   price: 250, img: "tee-white.jpg",        tag: "" },
    { id: "p4",  name: "جاكيت بومبر بني",           cat: "men",   price: 750, img: "bomber-brown.jpg",     tag: "جديد" },
    { id: "p5",  name: "تيشيرت أسود كلاسيك",        cat: "men",   price: 260, img: "tee-black.jpg",        tag: "" },
    { id: "p6",  name: "تيشيرت جرافيك أوفر سايز",   cat: "men",   price: 300, img: "tee-graphic.jpg",      tag: "" },
    { id: "p7",  name: "بنطلون رياضي وردي",         cat: "women", price: 420, img: "pants-pink.jpg",       tag: "" },
    { id: "p8",  name: "طقم رياضي أصفر",            cat: "women", price: 690, img: "tracksuit-yellow.jpg", tag: "الأكثر مبيعًا" },
    { id: "p9",  name: "تيشيرت أبيض بطبعة",         cat: "women", price: 280, img: "tee-women.jpg",        tag: "" },
    { id: "p10", name: "طقم أولادي أزرق",           cat: "kids",  price: 320, img: "kids-blue.jpg",        tag: "" },
    { id: "p11", name: "بذلة بيبي تريكو",           cat: "kids",  price: 300, img: "baby-knit.jpg",        tag: "" },
    { id: "p12", name: "جاكيت مطر للأطفال",         cat: "kids",  price: 350, img: "kids-rain.jpg",        tag: "جديد" }
  ];

  let PRODUCTS = DEFAULT_PRODUCTS.slice();

  const PRODUCTS_URL = "data/products.json";
  const DRAFT_KEY = "lumina-products-v1";
  const CAT_LABEL = { men: "رجالي", women: "حريمي", kids: "أطفال" };
  const IMG = "assets/img/";
  const CART_KEY = "lumina-cart";
  const USER_KEY = "lumina-user";

  function visibleProducts() {
    return PRODUCTS.filter(function (p) { return p.active !== false; });
  }

  function bestIds() {
    const list = visibleProducts();
    const tagged = list.filter((p) => p.tag === "الأكثر مبيعًا").map((p) => p.id);
    return (tagged.length ? tagged : list.map((p) => p.id)).slice(0, 3);
  }

  /* ---------- أدوات مساعدة ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const money = (n) => Number(n || 0).toLocaleString("en-US") + " " + STORE.currency;
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function offOf(p) {
    const d = Number(p && p.discount) || 0;
    return Math.max(0, Math.min(90, Math.round(d)));
  }
  function finalPrice(p) {
    return Math.round((Number(p && p.price) || 0) * (100 - offOf(p)) / 100);
  }
  function imgSrc(p) {
    const v = String((p && p.img) || "");
    if (!v) return IMG + "hoodie-grey.jpg";
    if (/^(https?:|data:|\/)/.test(v) || v.indexOf("/") > -1) return v;
    return IMG + v;
  }

  let toastTimer;
  function toast(msg) {
    if (document.getElementById("cartDrawer").classList.contains("is-open")) return;
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 2200);
  }

  /* ---------- كروت المنتجات ---------- */
  function cardHTML(p) {
    const off = offOf(p);
    return (
      '<article class="product-card">' +
        '<div class="p-media">' +
          (p.tag ? '<span class="p-tag">' + esc(p.tag) + "</span>" : "") +
          (off ? '<span class="p-off">-' + off + "%</span>" : "") +
          '<img src="' + esc(imgSrc(p)) + '" alt="' + esc(p.name) + '" loading="lazy" width="800" height="1000">' +
        "</div>" +
        '<div class="p-body">' +
          '<span class="p-cat">' + (CAT_LABEL[p.cat] || "منتجات") + "</span>" +
          '<h3 class="p-name">' + esc(p.name) + "</h3>" +
          '<div class="p-bottom">' +
            '<span class="p-price">' + money(finalPrice(p)) +
              (off ? '<s class="p-old">' + money(p.price) + "</s>" : "") +
            "</span>" +
            '<button class="add-btn" type="button" data-add="' + esc(p.id) + '">أضف للسلة</button>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderProducts(filter) {
    const grid = $("#productGrid");
    const all = visibleProducts();
    const list = filter === "all" ? all : all.filter((p) => p.cat === filter);
    grid.innerHTML = list.map(cardHTML).join("");
    $("#emptyState").hidden = list.length > 0;
  }

  function renderBest() {
    $("#bestGrid").innerHTML = bestIds().map(byId).filter(Boolean).map(cardHTML).join("");
  }

  /* ---------- السلة ---------- */
  let cart = load(CART_KEY, []);

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function cartCount() { return cart.reduce((n, i) => n + i.qty, 0); }
  function cartTotal() {
    return cart.reduce((sum, i) => {
      const p = byId(i.id);
      return sum + (p ? finalPrice(p) * i.qty : 0);
    }, 0);
  }

  function renderCart() {
    const body = $("#cartBody");
    const count = cartCount();
    $("#cartCount").textContent = count;
    $("#cartCount").style.display = count ? "grid" : "none";

    if (!cart.length) {
      body.innerHTML = '<p class="cart-empty">السلة فاضية — اختار قطعة من المتجر وابدأ التسوق.</p>';
      $("#checkoutBtn").disabled = true;
      $("#checkoutBtn").style.opacity = ".5";
    } else {
      body.innerHTML = cart.map((item) => {
        const p = byId(item.id);
        if (!p) return "";
        return (
          '<div class="cart-item">' +
            '<img src="' + esc(imgSrc(p)) + '" alt="' + esc(p.name) + '">' +
            '<div class="ci-info">' +
              '<div class="ci-name">' + p.name + "</div>" +
              '<div class="ci-price">' + money(finalPrice(p) * item.qty) + "</div>" +
              '<div class="ci-qty">' +
                '<button class="qty-btn" type="button" data-dec="' + p.id + '" aria-label="تقليل">−</button>' +
                "<span>" + item.qty + "</span>" +
                '<button class="qty-btn" type="button" data-inc="' + p.id + '" aria-label="زيادة">+</button>' +
              "</div>" +
            "</div>" +
            '<button class="ci-remove" type="button" data-del="' + p.id + '" aria-label="حذف">' +
              '<svg viewBox="0 0 24 24"><path d="M9 3h6l1 2h4v2H4V5h4l1-2ZM6 9h12l-1 12H7L6 9Z"/></svg>' +
            "</button>" +
          "</div>"
        );
      }).join("");
      $("#checkoutBtn").disabled = false;
      $("#checkoutBtn").style.opacity = "1";
    }
    $("#cartTotal").textContent = money(cartTotal());
  }

  function addToCart(id) {
    const item = cart.find((i) => i.id === id);
    if (item) item.qty += 1;
    else cart.push({ id: id, qty: 1 });
    save(CART_KEY, cart);
    renderCart();
    const p = byId(id);
    toast("اتضاف للسلة: " + (p ? p.name : ""));
  }

  function changeQty(id, delta) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty < 1) cart = cart.filter((i) => i.id !== id);
    save(CART_KEY, cart);
    renderCart();
  }

  function removeItem(id) {
    cart = cart.filter((i) => i.id !== id);
    save(CART_KEY, cart);
    renderCart();
  }

  /* ---------- فتح/غلق السلة ---------- */
  const drawer = $("#cartDrawer");
  const overlay = $("#overlay");

  function openCart() {
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("is-on"));
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.classList.remove("is-on");
    setTimeout(() => { overlay.hidden = true; }, 250);
    document.body.style.overflow = "";
  }

  /* ---------- إتمام الطلب عبر واتساب ---------- */
  function checkout() {
    if (!cart.length) return;
    const lines = cart.map((i) => {
      const p = byId(i.id);
      return p ? "• " + p.name + " × " + i.qty + " = " + money(finalPrice(p) * i.qty) : "";
    }).filter(Boolean);
    const msg =
      "طلب جديد من لومينا ستور\n" +
      "--------------------\n" +
      lines.join("\n") +
      "\n--------------------\n" +
      "الإجمالي: " + money(cartTotal()) + "\n" +
      "من فضلك ابعتلي تأكيد الطلب والعنوان.";
    window.open("https://wa.me/" + STORE.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
    toast("بنجهّز طلبك على واتساب…");
  }

  /* ---------- تسجيل الدخول ---------- */
  const loginModal = $("#loginModal");
  const loginForm = $("#loginForm");
  let user = load(USER_KEY, null);
  let accountView = null;

  function buildAccountView() {
    accountView = document.createElement("div");
    accountView.className = "account-view";
    accountView.hidden = true;
    accountView.innerHTML =
      '<p class="acc-mail" style="text-align:center;color:#93a3ae;font-size:13.5px;margin:6px 0 18px"></p>' +
      '<button class="btn btn-ghost btn-block" type="button" id="logoutBtn">تسجيل الخروج</button>';
    $(".modal-card", loginModal).appendChild(accountView);
    accountView.querySelector("#logoutBtn").addEventListener("click", function () {
      user = null;
      save(USER_KEY, null);
      closeLogin();
      toast("تم تسجيل الخروج");
    });
  }

  function openLogin() {
    if (!accountView) buildAccountView();
    if (user) {
      loginForm.hidden = true;
      accountView.hidden = false;
      accountView.querySelector(".acc-mail").textContent = "مسجّل دخول بـ " + user.email;
      $("#loginTitle").textContent = "حسابي";
      $(".modal-sub", loginModal).textContent = "أهلاً بيك تاني 👋";
    } else {
      loginForm.hidden = false;
      accountView.hidden = true;
      $("#loginTitle").textContent = "تسجيل الدخول";
      $(".modal-sub", loginModal).textContent = "أهلاً بيك تاني، سجّل دخولك تكمّل تسوقك وتحفظ طلباتك.";
    }
    loginModal.classList.add("is-open");
    loginModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLogin() {
    loginModal.classList.remove("is-open");
    loginModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    $("#loginError").hidden = true;
  }

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = $("#loginEmail").value.trim();
    const pass = $("#loginPass").value;
    const err = $("#loginError");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      err.textContent = "اكتب بريد إلكتروني صحيح";
      err.hidden = false;
      return;
    }
    if (pass.length < 4) {
      err.textContent = "كلمة المرور ٤ حروف على الأقل";
      err.hidden = false;
      return;
    }
    err.hidden = true;
    user = { email: email };
    save(USER_KEY, user);
    loginForm.reset();
    closeLogin();
    toast("أهلاً بيك 👋 تم تسجيل الدخول");
  });

  $("#guestBtn").addEventListener("click", function () {
    closeLogin();
    toast("بيكمل كزائر — السلة شغالة عادي");
  });

  /* ---------- الأكورديون ---------- */
  function initAccordion() {
    $$(".acc-item").forEach(function (item) {
      const head = $(".acc-head", item);
      const body = $(".acc-body", item);
      head.addEventListener("click", function () {
        const open = item.classList.contains("is-open");
        $$(".acc-item").forEach(function (other) {
          other.classList.remove("is-open");
          $(".acc-head", other).setAttribute("aria-expanded", "false");
          $(".acc-body", other).style.maxHeight = null;
        });
        if (!open) {
          item.classList.add("is-open");
          head.setAttribute("aria-expanded", "true");
          body.style.maxHeight = body.scrollHeight + "px";
        }
      });
    });
  }

  /* ---------- القائمة على الموبايل ---------- */
  function initMenu() {
    const btn = $("#menuBtn");
    const nav = $("#nav");
    btn.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
    $$(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        $$(".nav-link").forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
      });
    });
  }

  /* ---------- ربط روابط التواصل ---------- */
  function initContacts() {
    const map = {
      whatsapp: "https://wa.me/" + STORE.whatsapp,
      instagram: STORE.instagram,
      facebook: STORE.facebook,
      tiktok: STORE.tiktok
    };
    $$("[data-social]").forEach(function (a) {
      const url = map[a.getAttribute("data-social")];
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    });
    const fab = document.createElement("a");
    fab.className = "fab-wa";
    fab.href = "https://wa.me/" + STORE.whatsapp;
    fab.target = "_blank";
    fab.rel = "noopener";
    fab.setAttribute("aria-label", "تواصل على واتساب");
    fab.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.13h-.01a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.11.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.24 8.21Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.83-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.42.06-.64.31-.22.25-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.17 1.69 2.58 4.1 3.62.57.25 1.02.39 1.37.5.58.18 1.1.16 1.51.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.47-.28Z"/></svg>';
    document.body.appendChild(fab);
  }

  /* ---------- الهيدر عند التمرير ---------- */
  function initHeader() {
    const header = $("#header");
    const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- ربط الأحداث ---------- */
  function init() {
    renderProducts("all");
    renderBest();
    renderCart();
    initAccordion();
    initMenu();
    initContacts();
    initHeader();
    $("#year").textContent = new Date().getFullYear();

    // فلاتر
    $$("#filters .filter").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("#filters .filter").forEach(function (b) {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        renderProducts(btn.getAttribute("data-filter"));
      });
    });

    // أزرار الإضافة (تفويض الأحداث)
    document.addEventListener("click", function (e) {
      const add = e.target.closest("[data-add]");
      if (add) { addToCart(add.getAttribute("data-add")); return; }
      const inc = e.target.closest("[data-inc]");
      if (inc) { changeQty(inc.getAttribute("data-inc"), 1); return; }
      const dec = e.target.closest("[data-dec]");
      if (dec) { changeQty(dec.getAttribute("data-dec"), -1); return; }
      const del = e.target.closest("[data-del]");
      if (del) { removeItem(del.getAttribute("data-del")); return; }
    });

    $("#cartBtn").addEventListener("click", openCart);
    $("#closeCart").addEventListener("click", closeCart);
    $("#checkoutBtn").addEventListener("click", checkout);
    $("#accountBtn").addEventListener("click", openLogin);
    $("#closeLogin").addEventListener("click", closeLogin);
    overlay.addEventListener("click", closeCart);
    loginModal.addEventListener("click", function (e) {
      if (e.target === loginModal) closeLogin();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      closeCart();
      closeLogin();
    });
  }

  /* ---------- بيانات المتجر (اسم / واتساب / عنوان / مواعيد / سوشيال) ---------- */
  const SETTINGS_KEY = "lumina-settings-v1";

  const DEFAULT_SETTINGS = {
    name: "لومينا ستور",
    whatsapp: CFG.WHATSAPP || "201000000000",
    phone: "",
    address: "٢٧ شارع سعد زغلول، الإسكندرية",
    hours: "السبت - الخميس: ١١ ص - ١١ م\nالجمعة: ٢ م - ١١ م",
    instagram: CFG.INSTAGRAM || "https://instagram.com/lumina.store",
    facebook: CFG.FACEBOOK || "https://facebook.com/lumina.store",
    tiktok: CFG.TIKTOK || "https://tiktok.com/@lumina.store"
  };

  let SETTINGS = Object.assign({}, DEFAULT_SETTINGS);

  function pickSettings(row) {
    const out = {};
    ["name", "whatsapp", "phone", "address", "hours", "instagram", "facebook", "tiktok"].forEach(function (k) {
      if (row[k] !== undefined && row[k] !== null) out[k] = String(row[k]);
    });
    return out;
  }

  function handleOf(url, fallback) {
    const clean = String(url || "").replace(/\/+$/, "");
    const last = clean.split("/").pop() || "";
    if (!last) return fallback;
    return last.charAt(0) === "@" ? last : "@" + last;
  }

  function pageNameOf(url, fallback) {
    const clean = String(url || "").replace(/\/+$/, "");
    const last = (clean.split("/").pop() || "").replace(/-/g, " ");
    return last || fallback;
  }

  function prettyPhone(raw) {
    const d = String(raw || "").replace(/[^\d]/g, "");
    if (d.length === 12) return "+" + d.slice(0, 2) + " " + d.slice(2, 5) + " " + d.slice(5, 8) + " " + d.slice(8);
    if (d.length === 11) return "+" + d.slice(0, 2) + " " + d.slice(2, 5) + " " + d.slice(5, 8) + " " + d.slice(8);
    return raw ? String(raw) : "";
  }

  function applySettings() {
    const s = SETTINGS;
    STORE.whatsapp = String(s.whatsapp || STORE.whatsapp).replace(/[^\d]/g, "");
    STORE.instagram = s.instagram || STORE.instagram;
    STORE.facebook = s.facebook || STORE.facebook;
    STORE.tiktok = s.tiktok || STORE.tiktok;

    function put(key, value, html) {
      $$('[data-set="' + key + '"]').forEach(function (el) {
        if (html) el.innerHTML = value;
        else el.textContent = value;
      });
    }

    put("name", s.name || DEFAULT_SETTINGS.name);
    put("wa-display", s.phone || prettyPhone(s.whatsapp));
    put("phone", s.phone || prettyPhone(s.whatsapp));
    put("address", esc(s.address || ""), true);
    put("hours", String(s.hours || "").split("\n").map(esc).join("<br>"), true);
    put("ig", handleOf(s.instagram, "@lumina.store"));
    put("fb", pageNameOf(s.facebook, "Lumina Store"));
    put("tt", handleOf(s.tiktok, "@lumina.store"));

    if (s.name) document.title = s.name + " | ملابس رجالي وحريمي وأطفال";

    const map = {
      whatsapp: "https://wa.me/" + STORE.whatsapp,
      instagram: STORE.instagram,
      facebook: STORE.facebook,
      tiktok: STORE.tiktok
    };
    $$("[data-social]").forEach(function (a) {
      const url = map[a.getAttribute("data-social")];
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    });
    $$(".fab-wa").forEach(function (fab) {
      fab.href = "https://wa.me/" + STORE.whatsapp;
    });
  }

  function loadSettings() {
    const apply = function (data) {
      if (data && typeof data === "object") SETTINGS = Object.assign({}, DEFAULT_SETTINGS, data);
    };

    if (supabaseReady()) {
      const base = String(CFG.SUPABASE_URL).replace(/\/+$/, "");
      return fetch(base + "/rest/v1/settings?select=name,whatsapp,phone,address,hours,instagram,facebook,tiktok&id=eq.1", {
        headers: {
          apikey: CFG.SUPABASE_ANON_KEY,
          Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY
        },
        cache: "no-store"
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rows) {
          if (Array.isArray(rows) && rows.length) apply(pickSettings(rows[0]));
        })
        .catch(function () {});
    }

    apply(load(SETTINGS_KEY, null));
    return Promise.resolve();
  }

  /* ---------- تحميل المنتجات ---------- */
  function supabaseReady() {
    return !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  }

  function mapRow(r) {
    return {
      id: String(r.id),
      name: r.name || "",
      cat: r.category || "men",
      price: Number(r.price) || 0,
      discount: Number(r.discount) || 0,
      img: r.image_url || "",
      tag: r.tag || "",
      active: r.active !== false
    };
  }

  function fetchSupabaseProducts() {
    const base = String(CFG.SUPABASE_URL).replace(/\/+$/, "");
    const table = CFG.TABLE || "products";
    const url = base + "/rest/v1/" + table + "?select=id,name,price,discount,image_url,category,active&active=eq.true&order=id.asc";
    return fetch(url, {
      headers: {
        apikey: CFG.SUPABASE_ANON_KEY,
        Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY
      },
      cache: "no-store"
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (Array.isArray(rows)) PRODUCTS = rows.map(mapRow);
      })
      .catch(function () {});
  }

  function loadProducts() {
    if (supabaseReady()) return fetchSupabaseProducts();
    const draft = load(DRAFT_KEY, null);
    if (Array.isArray(draft)) {
      PRODUCTS = draft;
      return Promise.resolve();
    }
    return fetch(PRODUCTS_URL, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (Array.isArray(data)) PRODUCTS = data;
      })
      .catch(function () {});
  }

  /* لو الأدمن عدّل في تاب تاني: نحدّث على طول */
  window.addEventListener("storage", function (e) {
    if (e.key === SETTINGS_KEY) {
      SETTINGS = Object.assign({}, DEFAULT_SETTINGS, load(SETTINGS_KEY, null) || {});
      applySettings();
    }
    if (e.key === DRAFT_KEY) {
      const draft = load(DRAFT_KEY, null);
      if (Array.isArray(draft)) {
        PRODUCTS = draft;
        renderProducts("all");
        renderBest();
      }
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    Promise.all([loadProducts(), loadSettings()]).then(function () {
      applySettings();
      init();
    });
  });
})();
