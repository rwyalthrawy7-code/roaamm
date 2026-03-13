// ============================================================
// TRANSLATIONS — العربية / English
// ============================================================
const translations = {
  ar: {
    siteTitle:       "Dog comfort hotel",
    siteSubtitle:    "فندق متخصص في رعاية الكلاب والحيوانات الأليفة",
    darkBtn:         " الوضع الليلي",
    lightBtn:        " الوضع النهاري",
    translateBtn:    " English",
    navHome:         "الرئيسية",
    navFood:         "الطعام",
    navHealth:       "الصحة والجمال",
    navCats:         "رعاية القطط",
    navOffers:       "العروض",
    navAbout:        "من نحن",
    navReviews:      "التقييم",
    navBooking:      "احجز الآن",
    navCart:         " السلة",
    searchPlaceholder: "ابحث...",
    addToCartBtn:    "إضافة إلى السلة",
    addedToCart:     "تمت الإضافة إلى السلة ✓",
    cartEmpty:       "السلة فارغة",
    totalPrice:      "السعر الكلي:",
    clearCart:       "تفريغ السلة",
    bookBtn:         "إرسال الحجز",
    bookSuccess:     "تم إرسال الحجز بنجاح ✔ شكراً لك,",
    bookNameError:   "الرجاء إدخال الاسم",
    ratingMsg:       "شكراً لتقييمك",
    stars:           "نجوم",
    footer:          "© Dog comfort hotel — جميع الحقوق محفوظة",
  },
  en: {
    siteTitle:       "Dog Comfort Hotel",
    siteSubtitle:    "A hotel specialized in caring for dogs & pets",
    darkBtn:         " Dark Mode",
    lightBtn:        "Light Mode",
    translateBtn:    "عربي",
    navHome:         "Home",
    navFood:         "Food",
    navHealth:       "Health & Beauty",
    navCats:         "Cat Care",
    navOffers:       "Offers",
    navAbout:        "About",
    navReviews:      "Reviews",
    navBooking:      "Book Now",
    navCart:         "🛒 Cart",
    searchPlaceholder: "Search...",
    addToCartBtn:    "Add to Cart",
    addedToCart:     "Added to cart ✓",
    cartEmpty:       "Cart is empty",
    totalPrice:      "Total price:",
    clearCart:       "Clear Cart",
    bookBtn:         "Submit Booking",
    bookSuccess:     "Booking sent successfully ✔ Thank you,",
    bookNameError:   "Please enter your name",
    ratingMsg:       "Thank you for rating us",
    stars:           "stars",
    footer:          "© Dog Comfort Hotel — All rights reserved",
  }
};

// ============================================================
// STATE
// ============================================================
let currentLang = localStorage.getItem("lang") || "ar";
let isDark       = localStorage.getItem("dark") === "true";
let cart         = JSON.parse(localStorage.getItem("cart")) || [];

// Site pages for search
const sitePages = [
  { key: "navHome",    file: "index.html" },
  { key: "navFood",    file: "food.html" },
  { key: "navHealth",  file: "health.html" },
  { key: "navCats",    file: "cats.html" },
  { key: "navOffers",  file: "offers.html" },
  { key: "navAbout",   file: "about.html" },
  { key: "navReviews", file: "reviews.html" },
  { key: "navBooking", file: "booking.html" },
  { key: "navCart",    file: "cart.html" },
];

// ============================================================
// INIT
// ============================================================
window.addEventListener("DOMContentLoaded", () => {
  applyDark(isDark);
  applyLang(currentLang);
  showCart();
  setupSearch();
  updateCartBadge();
});

// ============================================================
// DARK MODE
// ============================================================
function darkMode() {
  isDark = !isDark;
  localStorage.setItem("dark", isDark);
  applyDark(isDark);
}

function applyDark(on) {
  document.body.classList.toggle("dark", on);
  const btn = document.getElementById("darkBtn");
  if (btn) {
    btn.textContent = on
      ? translations[currentLang].lightBtn
      : translations[currentLang].darkBtn;
  }
}

// ============================================================
// TRANSLATION
// ============================================================
function translatePage() {
  currentLang = currentLang === "ar" ? "en" : "ar";
  localStorage.setItem("lang", currentLang);
  applyLang(currentLang);
}

function applyLang(lang) {
  const t = translations[lang];
  document.documentElement.lang = lang;
  document.body.dir = lang === "ar" ? "rtl" : "ltr";

  // Header
  const h1 = document.querySelector("header h1");
  if (h1) h1.textContent = t.siteTitle;
  const sub = document.querySelector("header p");
  if (sub) sub.textContent = t.siteSubtitle;

  // Buttons
  const darkBtn = document.getElementById("darkBtn");
  if (darkBtn) darkBtn.textContent = isDark ? t.lightBtn : t.darkBtn;
  const transBtn = document.getElementById("transBtn");
  if (transBtn) transBtn.textContent = t.translateBtn;

  // Nav links (by data-key)
  document.querySelectorAll("nav a[data-key]").forEach(a => {
    a.textContent = t[a.dataset.key] || a.textContent;
  });

  // Search placeholder
  const searchInput = document.getElementById("search");
  if (searchInput) searchInput.placeholder = t.searchPlaceholder;

  // Add-to-cart buttons
  document.querySelectorAll(".add").forEach(btn => {
    btn.textContent = t.addToCartBtn;
  });

  // Cart page
  const totalEl = document.getElementById("total");
  if (totalEl) showCart();

  // Clear cart button
  const clearBtn = document.querySelector("button[onclick='clearCart()']");
  if (clearBtn) clearBtn.textContent = t.clearCart;

  // Book button
  const bookBtn = document.querySelector("button[onclick='book()']");
  if (bookBtn) bookBtn.textContent = t.bookBtn;

  // Footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = t.footer;

  // Update page title in nav (active link highlight)
  highlightActiveNav();
}

function t(key) {
  return (translations[currentLang] || translations["ar"])[key] || key;
}

// ============================================================
// NAVIGATION — active link highlight
// ============================================================
function highlightActiveNav() {
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach(a => {
    const href = a.getAttribute("href");
    a.classList.toggle("active", href === page);
  });
}

// ============================================================
// SEARCH
// ============================================================
function setupSearch() {
  const input = document.getElementById("search");
  const resultsBox = document.getElementById("searchResults");
  if (!input || !resultsBox) return;

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    if (!query) { resultsBox.style.display = "none"; return; }

    // 1. Filter cards on same page
    filterCards(query);

    // 2. Show page suggestions
    const langT = translations[currentLang];
    const matches = sitePages.filter(p =>
      langT[p.key].toLowerCase().includes(query)
    );

    resultsBox.innerHTML = "";
    matches.forEach(p => {
      const a = document.createElement("a");
      a.href = p.file;
      a.textContent = "📄 " + langT[p.key];
      resultsBox.appendChild(a);
    });
    resultsBox.style.display = matches.length ? "block" : "none";
  });

  // Close on outside click
  document.addEventListener("click", e => {
    if (!input.contains(e.target) && !resultsBox.contains(e.target)) {
      resultsBox.style.display = "none";
    }
  });
}

function filterCards(query) {
  const cards = document.querySelectorAll(".card");
  cards.forEach(card => {
    const text = card.innerText.toLowerCase();
    card.style.display = text.includes(query) ? "" : "none";
  });
}

// legacy alias (used in onkeyup in older HTML, kept for compatibility)
function searchSite() {
  const input = document.getElementById("search");
  if (!input) return;
  filterCards(input.value.trim().toLowerCase());
}

// ============================================================
// CART
// ============================================================
function addToCart(name, price) {
  cart.push({ name, price });
  localStorage.setItem("cart", JSON.stringify(cart));
  showToast(t("addedToCart") + " " + name);
  showCart();
  updateCartBadge();
}

function showCart() {
  const container = document.getElementById("cartItems");
  if (!container) return;

  container.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    container.innerHTML = `<p style="text-align:center;color:var(--text-muted)">${t("cartEmpty")}</p>`;
  }

  cart.forEach((item, i) => {
    const p = document.createElement("p");
    p.innerHTML = `
      <span>${item.name}</span>
      <span style="display:flex;align-items:center;gap:8px">
        <b>${item.price}$</b>
        <button onclick="removeFromCart(${i})" style="background:#e74c3c;color:white;border:none;border-radius:50%;width:24px;height:24px;cursor:pointer;font-size:14px;line-height:1">×</button>
      </span>`;
    container.appendChild(p);
    total += item.price;
  });

  const totalEl = document.getElementById("total");
  if (totalEl) totalEl.textContent = `${t("totalPrice")} ${total}$`;
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  showCart();
  updateCartBadge();
}

function clearCart() {
  cart = [];
  localStorage.setItem("cart", JSON.stringify(cart));
  showCart();
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;
  badge.textContent = cart.length;
  badge.style.display = cart.length > 0 ? "inline-block" : "none";
}

// ============================================================
// TOAST
// ============================================================
function showToast(msg) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

// ============================================================
// RATING
// ============================================================
function rate(num) {
  const msg = document.getElementById("ratingMsg");
  if (msg) msg.textContent = `${t("ratingMsg")} ⭐ ${num} ${t("stars")}`;

  // Visual highlight stars
  document.querySelectorAll(".stars span").forEach((s, i) => {
    s.classList.toggle("active", i < num);
  });
}

// ============================================================
// BOOKING
// ============================================================
function book() {
  const nameInput = document.getElementById("name");
  const msgEl     = document.getElementById("msg");
  if (!nameInput || !msgEl) return;

  const name = nameInput.value.trim();
  if (!name) { showToast(t("bookNameError")); return; }

  msgEl.textContent = `${t("bookSuccess")} ${name}`;
  msgEl.style.display = "block";
}
