/* ===========================================================
   ONLINE BOOKSTORE MANAGEMENT SYSTEM — GLOBAL SCRIPT
   =========================================================== */

// ---------- Dark mode ----------
function initDarkMode() {
  const toggleBtn = document.getElementById("darkModeToggle");
  const stored = localStorage.getItem("bookstore-theme");

  if (stored === "dark") document.body.classList.add("dark");

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      const isDark = document.body.classList.contains("dark");
      localStorage.setItem("bookstore-theme", isDark ? "dark" : "light");
      toggleBtn.textContent = isDark ? "☀️" : "🌙";
    });
    toggleBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  }
}

// ---------- Mobile nav ----------
function initMobileNav() {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));
  }
}

// ---------- Toast ----------
function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// ---------- Cart (localStorage based) ----------
function getCart() {
  return JSON.parse(localStorage.getItem("bookstore-cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("bookstore-cart", JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(title, price) {
  const cart = getCart();
  cart.push({ title, price });
  saveCart(cart);
  showToast(`"${title}" added to cart`);
}

function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (badge) badge.textContent = getCart().length;
}

// ---------- Book grid rendering (buyer page) ----------
const CATALOG = [
  { title: "The Silent Orbit", author: "R. Menon", price: 349, genre: "Sci-Fi", rating: 4.5, stock: 12 },
  { title: "Whispers of Deccan", author: "A. Rao", price: 299, genre: "Fiction", rating: 4.2, stock: 3 },
  { title: "Data Structures Simplified", author: "K. Iyer", price: 499, genre: "Education", rating: 4.8, stock: 20 },
  { title: "The Last Ledger", author: "P. Shah", price: 399, genre: "Business", rating: 4.0, stock: 0 },
  { title: "Monsoon Diaries", author: "S. Nair", price: 275, genre: "Fiction", rating: 4.6, stock: 8 },
  { title: "Machine Minds", author: "V. Krishnan", price: 549, genre: "Education", rating: 4.7, stock: 15 },
  { title: "Startup Sutra", author: "N. Bhat", price: 349, genre: "Business", rating: 4.3, stock: 6 },
  { title: "The Glass Bazaar", author: "R. Menon", price: 320, genre: "Fiction", rating: 4.1, stock: 2 },
];

function renderBooks(filterGenre = "all", searchTerm = "", sort = "default") {
  const grid = document.getElementById("bookGrid");
  if (!grid) return;

  let books = [...CATALOG];

  if (filterGenre !== "all") books = books.filter(b => b.genre === filterGenre);
  if (searchTerm) {
    books = books.filter(b =>
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
  if (sort === "price-low") books.sort((a, b) => a.price - b.price);
  if (sort === "price-high") books.sort((a, b) => b.price - a.price);
  if (sort === "rating") books.sort((a, b) => b.rating - a.rating);

  grid.innerHTML = books.map(b => `
    <div class="book-card fade-in">
      <div class="book-cover">📖</div>
      <div class="book-info">
        ${b.stock === 0
          ? '<span class="badge low-stock">Out of stock</span>'
          : b.stock < 5
            ? '<span class="badge low-stock">Only ' + b.stock + ' left</span>'
            : '<span class="badge">In stock</span>'
        }
        <h3>${b.title}</h3>
        <p class="author">by ${b.author}</p>
        <p class="rating">★ ${b.rating}</p>
        <p class="price">₹${b.price}</p>
        <button class="btn btn-primary btn-small" ${b.stock === 0 ? "disabled" : ""}
          onclick="addToCart('${b.title.replace(/'/g, "\\'")}', ${b.price})">
          ${b.stock === 0 ? "Notify Me" : "Add to Cart"}
        </button>
      </div>
    </div>
  `).join("");
}

function initBuyerPage() {
  const grid = document.getElementById("bookGrid");
  if (!grid) return;

  renderBooks();

  const search = document.getElementById("searchInput");
  const genre = document.getElementById("genreFilter");
  const sort = document.getElementById("sortFilter");

  function refresh() {
    renderBooks(genre.value, search.value, sort.value);
  }

  if (search) search.addEventListener("input", refresh);
  if (genre) genre.addEventListener("change", refresh);
  if (sort) sort.addEventListener("change", refresh);
}

// ---------- Form validation (registration pages) ----------
function validateField(input, condition, groupSelector) {
  const group = input.closest(groupSelector || ".form-group");
  if (condition) {
    group.classList.remove("invalid");
    return true;
  } else {
    group.classList.add("invalid");
    return false;
  }
}

function initRegistrationForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  const nameInput = form.querySelector("#name");
  const emailInput = form.querySelector("#email");
  const passwordInput = form.querySelector("#password");
  const confirmInput = form.querySelector("#confirmPassword");
  const phoneInput = form.querySelector("#phone");
  const strengthBar = form.querySelector(".password-strength-bar");

  if (passwordInput && strengthBar) {
    passwordInput.addEventListener("input", () => {
      const val = passwordInput.value;
      let score = 0;
      if (val.length >= 6) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      const colors = ["#d64545", "#f2a154", "#f2c94c", "#3fa66d"];
      const widths = ["25%", "50%", "75%", "100%"];
      const idx = Math.max(score - 1, 0);
      strengthBar.style.width = val ? widths[idx] : "0%";
      strengthBar.style.background = colors[idx];
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    if (nameInput) valid = validateField(nameInput, nameInput.value.trim().length >= 3) && valid;
    if (emailInput) valid = validateField(emailInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value)) && valid;
    if (phoneInput) valid = validateField(phoneInput, /^[0-9]{10}$/.test(phoneInput.value)) && valid;
    if (passwordInput) valid = validateField(passwordInput, passwordInput.value.length >= 6) && valid;
    if (confirmInput) valid = validateField(confirmInput, confirmInput.value === passwordInput.value && confirmInput.value !== "") && valid;

    if (valid) {
      showToast("Registration successful! Redirecting...");
      form.reset();
      if (strengthBar) strengthBar.style.width = "0%";
      setTimeout(() => {
        window.location.href = "home.html";
      }, 1500);
    } else {
      showToast("Please fix the highlighted fields");
    }
  });
}

// ---------- Init on every page ----------
document.addEventListener("DOMContentLoaded", () => {
  initDarkMode();
  initMobileNav();
  updateCartBadge();
  initBuyerPage();
  initRegistrationForm("buyerRegForm");
  initRegistrationForm("sellerRegForm");
});
