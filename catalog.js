requireAuth();
renderSharedHeader("catalog");
renderCatalog();
renderCart();

function renderCatalog() {
  const catSelect = document.getElementById("categorySelect");
  const prevCat = catSelect.value;
  catSelect.innerHTML = `<option value="">Усі категорії</option>` +
    state.categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
  catSelect.value = prevCat;

  const brandSelect = document.getElementById("brandSelect");
  const prevBrand = brandSelect.value;
  const brands = [...new Set(state.watches.map(w => w.brand))].sort();
  brandSelect.innerHTML = `<option value="">Усі виробники</option>` +
    brands.map(b => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("");
  brandSelect.value = prevBrand;

  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const catId = catSelect.value;
  const brand = brandSelect.value;

  const filtered = state.watches.filter(w => {
    const matchName = !query || w.name.toLowerCase().includes(query);
    const matchCat = !catId || String(w.categoryId) === String(catId);
    const matchBrand = !brand || w.brand === brand;
    return matchName && matchCat && matchBrand;
  });

  const grid = document.getElementById("catalogGrid");
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card"><p>Товарів за заданими параметрами не знайдено.</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map(w => {
    const catName = (state.categories.find(c => c.id === w.categoryId) || {}).name || "Без категорії";
    const imgSrc = w.img || "img/watch1.jpg";
    return `
      <article class="watch-card">
        <div>
          <div class="watch-img">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(w.name)}" style="width:100%; height:100%; object-fit:cover; border-radius:8px;" />
          </div>
          <span class="badge">${escapeHtml(catName)}</span>
          <div class="watch-title">${escapeHtml(w.name)}</div>
          <div class="watch-meta">Виробник: <strong>${escapeHtml(w.brand)}</strong> · ${escapeHtml(w.mechanism)}</div>
          <p class="watch-desc">${escapeHtml(w.desc || "")}</p>
        </div>
        <div class="watch-bottom">
          <span class="price">${Number(w.price).toLocaleString("uk-UA")} грн</span>
          <button type="button" class="btn-gold" onclick="addToCart(${w.id})">У кошик</button>
        </div>
      </article>
    `;
  }).join("");
}

function resetFilters() {
  document.getElementById("searchInput").value = "";
  document.getElementById("categorySelect").value = "";
  document.getElementById("brandSelect").value = "";
  renderCatalog();
}

function addToCart(watchId) {
  const existing = state.cart.find(i => i.watchId === watchId);
  if (existing) existing.qty += 1;
  else state.cart.push({ watchId, qty: 1 });
  saveState();
  updateCartCounter();
  renderCart();
}

function changeQty(watchId, delta) {
  const item = state.cart.find(i => i.watchId === watchId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter(i => i.watchId !== watchId);
  }
  saveState();
  updateCartCounter();
  renderCart();
}

function updateCartCounter() {
  const counter = document.getElementById("headerCartCount");
  if (counter) {
    counter.textContent = state.cart.reduce((s, item) => s + item.qty, 0);
  }
}

function renderCart() {
  const list = document.getElementById("cartList");
  const footer = document.getElementById("cartFooter");

  if (state.cart.length === 0) {
    list.innerHTML = `<p style="color:var(--muted);">Кошик порожній.</p>`;
    footer.innerHTML = "";
    return;
  }

  let total = 0;
  list.innerHTML = state.cart.map(item => {
    const w = state.watches.find(x => x.id === item.watchId);
    if (!w) return "";
    const sum = w.price * item.qty;
    total += sum;
    return `
      <div class="cart-item">
        <div>
          <strong>${escapeHtml(w.name)}</strong>
          <div style="font-size:0.85rem; color:var(--muted);">${escapeHtml(w.brand)} · ${Number(w.price).toLocaleString("uk-UA")} грн</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" onclick="changeQty(${w.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" onclick="changeQty(${w.id}, 1)">+</button>
          <strong style="margin-left:0.5rem;">${sum.toLocaleString("uk-UA")} грн</strong>
        </div>
      </div>
    `;
  }).join("");

  footer.innerHTML = `
    <div class="cart-summary">
      <span>Разом:</span>
      <span>${total.toLocaleString("uk-UA")} грн</span>
    </div>
    <button type="button" class="btn-gold" style="margin-top:1rem; padding:0.7rem 1.4rem;" onclick="checkout()">Оформити замовлення</button>
  `;
}

function checkout() {
  const user = getCurrentUser();
  if (!user || state.cart.length === 0) return;

  const itemsSummary = [];
  let total = 0;
  for (const item of state.cart) {
    const w = state.watches.find(x => x.id === item.watchId);
    if (w) {
      total += w.price * item.qty;
      itemsSummary.push(`${w.name} ×${item.qty}`);
    }
  }

  state.orders.unshift({
    id: Date.now(),
    userName: user.name,
    items: itemsSummary.join(", "),
    total,
    date: new Date().toLocaleString("uk-UA")
  });
  state.cart = [];
  saveState();
  updateCartCounter();
  renderCart();
  showAlert("cartAlert", "Замовлення успішно оформлено!", "success");
}