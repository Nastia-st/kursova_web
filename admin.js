requireAuth({ adminOnly: true });
renderSharedHeader("admin");
renderAdmin();

function renderAdmin() {
  const wCat = document.getElementById("wCategory");
  wCat.innerHTML = state.categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");

  const tbody = document.getElementById("adminWatchesBody");
  tbody.innerHTML = state.watches.map(w => {
    const catName = (state.categories.find(c => c.id === w.categoryId) || {}).name || "—";
    return `
      <tr>
        <td>${escapeHtml(w.name)}</td>
        <td>${escapeHtml(w.brand)}</td>
        <td>${escapeHtml(catName)}</td>
        <td>${Number(w.price).toLocaleString("uk-UA")} грн</td>
        <td class="actions">
          <button type="button" class="btn-edit" onclick="editWatch(${w.id})">Змінити</button>
          <button type="button" class="btn-danger" onclick="deleteWatch(${w.id})">Видалити</button>
        </td>
      </tr>
    `;
  }).join("");

  document.getElementById("categoryTags").innerHTML = state.categories.map(c => `
    <span class="badge" style="padding:0.4rem 0.7rem; font-size:0.88rem; display:inline-flex; align-items:center; gap:0.4rem;">
      ${escapeHtml(c.name)}
      <button type="button" onclick="deleteCategory(${c.id})" style="border:none; background:none; color:var(--danger); cursor:pointer; font-weight:bold;">×</button>
    </span>
  `).join("");

  const ordersBody = document.getElementById("adminOrdersBody");
  if (state.orders.length === 0) {
    ordersBody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);">Замовлень ще немає.</td></tr>`;
  } else {
    ordersBody.innerHTML = state.orders.map((o, idx) => `
      <tr>
        <td>${state.orders.length - idx}</td>
        <td>${escapeHtml(o.userName)}</td>
        <td>${escapeHtml(o.items)}</td>
        <td>${Number(o.total).toLocaleString("uk-UA")} грн</td>
        <td>${escapeHtml(o.date)}</td>
      </tr>
    `).join("");
  }
}

document.getElementById("watchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  clearErrors(["wName", "wBrand", "wCategory", "wPrice"]);

  const idVal = document.getElementById("editWatchId").value;
  const name = document.getElementById("wName").value.trim();
  const brand = document.getElementById("wBrand").value.trim();
  const categoryId = Number(document.getElementById("wCategory").value);
  const mechanism = document.getElementById("wMechanism").value;
  const price = Number(document.getElementById("wPrice").value);
  const desc = document.getElementById("wDesc").value.trim();

  let valid = true;
  if (name.length < 2) { setError("wName", "Вкажіть назву моделі."); valid = false; }
  if (brand.length < 2) { setError("wBrand", "Вкажіть виробника."); valid = false; }
  if (!categoryId) { setError("wCategory", "Оберіть категорію."); valid = false; }
  if (!price || price <= 0) { setError("wPrice", "Ціна має бути більшою за 0."); valid = false; }
  if (!valid) return;

  if (idVal) {
    const idx = state.watches.findIndex(w => w.id === Number(idVal));
    if (idx !== -1) {
      state.watches[idx] = { ...state.watches[idx], name, brand, categoryId, mechanism, price, desc };
      showAlert("adminAlert", "Дані годинника оновлено.", "success");
    }
  } else {
    state.watches.unshift({ id: Date.now(), name, brand, categoryId, mechanism, price, desc });
    showAlert("adminAlert", "Новий годинник додано.", "success");
  }

  saveState();
  resetWatchForm();
  renderAdmin();
});

function editWatch(id) {
  const w = state.watches.find(x => x.id === id);
  if (!w) return;
  document.getElementById("editWatchId").value = w.id;
  document.getElementById("wName").value = w.name;
  document.getElementById("wBrand").value = w.brand;
  document.getElementById("wCategory").value = w.categoryId;
  document.getElementById("wMechanism").value = w.mechanism;
  document.getElementById("wPrice").value = w.price;
  document.getElementById("wDesc").value = w.desc || "";
  document.getElementById("watchFormTitle").textContent = "Редагувати годинник";
  document.getElementById("watchSubmitBtn").textContent = "Оновити товар";
}

function resetWatchForm() {
  document.getElementById("watchForm").reset();
  document.getElementById("editWatchId").value = "";
  document.getElementById("watchFormTitle").textContent = "Додати годинник";
  document.getElementById("watchSubmitBtn").textContent = "Зберегти товар";
}

function deleteWatch(id) {
  state.watches = state.watches.filter(w => w.id !== id);
  state.cart = state.cart.filter(i => i.watchId !== id);
  saveState();
  renderAdmin();
  showAlert("adminAlert", "Товар видалено.", "success");
}

document.getElementById("categoryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("catErr").textContent = "";
  const name = document.getElementById("newCatName").value.trim();
  if (name.length < 2) {
    document.getElementById("catErr").textContent = "Назва категорії має містити мінімум 2 символи.";
    return;
  }
  state.categories.push({ id: Date.now(), name });
  document.getElementById("newCatName").value = "";
  saveState();
  renderAdmin();
  showAlert("adminAlert", "Категорію додано.", "success");
});

function deleteCategory(id) {
  if (state.watches.some(w => w.categoryId === id)) {
    showAlert("adminAlert", "Спочатку змініть або видаліть товари цієї категорії.", "error");
    return;
  }
  state.categories = state.categories.filter(c => c.id !== id);
  saveState();
  renderAdmin();
}