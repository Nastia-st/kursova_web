const STORAGE_KEY = "chronos_html_store_v2";

const defaultData = {
  users: [
    { id: 1, name: "Адміністратор", email: "admin@chronos.ua", password: "admin123", role: "admin" },
    { id: 2, name: "Тестовий Покупець", email: "user@chronos.ua", password: "user123", role: "user" }
  ],
  categories: [
    { id: 1, name: "Класичні" },
    { id: 2, name: "Спортивні" },
    { id: 3, name: "Смарт-годинники" }
  ],
  watches: [
    {
      id: 1,
      name: "Tissot Le Locle Automatic",
      brand: "Tissot",
      categoryId: 1,
      mechanism: "Механічний",
      price: 24500,
      img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80",
      desc: "Класичний швейцарський автоматичний годинник зі скляною задньою кришкою."
    },
    {
      id: 2,
      name: "Orient Bambino V4",
      brand: "Orient",
      categoryId: 1,
      mechanism: "Механічний",
      price: 9800,
      img: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=600&q=80",
      desc: "Елегантна модель із куполоподібним склом та шкіряним ремінцем."
    },
    {
      id: 3,
      name: "Casio G-Shock GA-2100",
      brand: "Casio",
      categoryId: 2,
      mechanism: "Кварцовий",
      price: 5600,
      img: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&q=80",
      desc: "Ударостійкий корпус та водозахист 200 м для активного відпочинку."
    },
    {
      id: 4,
      name: "Seiko Prospex Diver",
      brand: "Seiko",
      categoryId: 2,
      mechanism: "Механічний",
      price: 18900,
      img: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80",
      desc: "Надійний дайверський годинник із люмінесцентними мітками."
    },
    {
      id: 5,
      name: "Apple Watch Series 10",
      brand: "Apple",
      categoryId: 3,
      mechanism: "Смарт-годинник",
      price: 19500,
      img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=600&q=80",
      desc: "Яскравий дисплей, відстеження активності, пульсу та сповіщень."
    },
    {
      id: 6,
      name: "Garmin Fenix 8",
      brand: "Garmin",
      categoryId: 3,
      mechanism: "Смарт-годинник",
      price: 37500,
      img: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80",
      desc: "GPS-годинник для мультиспорту та навігації з тривалою автономністю."
    }
  ],
  cart: [],
  orders: [],
  sessionUserId: null
};

function loadState() {
  localStorage.removeItem("chronos_html_store_v1");
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return structuredClone(defaultData);
  }
  return JSON.parse(raw);
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCurrentUser() {
  return state.users.find(u => u.id === state.sessionUserId) || null;
}

function requireAuth({ adminOnly = false } = {}) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "auth.html";
    return null;
  }
  if (adminOnly && user.role !== "admin") {
    window.location.href = "catalog.html";
    return null;
  }
  return user;
}

function logout() {
  state.sessionUserId = null;
  state.cart = [];
  saveState();
  window.location.href = "index.html";
}

function renderSharedHeader(activePage) {
  const user = getCurrentUser();
  const nav = document.getElementById("navBar");
  if (!nav) return;

  const cartQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  let html = `
    <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Головна</a>
    <a href="about.html" class="${activePage === 'about' ? 'active' : ''}">Про нас</a>
  `;

  if (user) {
    html += `<a href="catalog.html" class="${activePage === 'catalog' ? 'active' : ''}">Каталог</a>`;
    html += `<a href="catalog.html#cart-section" class="${activePage === 'cart' ? 'active' : ''}">Кошик (<span id="headerCartCount">${cartQty}</span>)</a>`;
    if (user.role === "admin") {
      html += `<a href="admin.html" class="${activePage === 'admin' ? 'active' : ''}">Адмін-панель</a>`;
    }
    html += `<span style="font-size:0.88rem; color:#cbd5e1;">${escapeHtml(user.name)}</span>`;
    html += `<button type="button" class="btn-outline" onclick="logout()">Вийти</button>`;
  } else {
    html += `<a href="auth.html" class="btn-gold">Вхід / Реєстрація</a>`;
  }

  nav.innerHTML = html;
}

function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

function setError(fieldId, msg) {
  const el = document.getElementById(fieldId);
  const err = document.getElementById(fieldId + "Err");
  if (el) el.classList.add("invalid");
  if (err) err.textContent = msg;
}

function clearErrors(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    const err = document.getElementById(id + "Err");
    if (el) el.classList.remove("invalid");
    if (err) err.textContent = "";
  });
}

function showAlert(containerId, msg, type) {
  const box = document.getElementById(containerId);
  if (!box) return;
  box.innerHTML = `<div class="alert alert-${type === 'error' ? 'error' : 'success'}">${escapeHtml(msg)}</div>`;
  setTimeout(() => { box.innerHTML = ""; }, 4000);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}