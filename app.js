const STORAGE_KEYS = {
  products: "boutique_products",
  suppliers: "boutique_suppliers",
  sales: "boutique_sales",
};

const state = {
  products: loadData(STORAGE_KEYS.products),
  suppliers: loadData(STORAGE_KEYS.suppliers),
  sales: loadData(STORAGE_KEYS.sales),
};

const elements = {
  tabs: document.querySelectorAll(".tab"),
  sections: document.querySelectorAll(".tab-content"),
  totalProducts: document.getElementById("total-products"),
  totalSuppliers: document.getElementById("total-suppliers"),
  dailySales: document.getElementById("daily-sales"),

  productForm: document.getElementById("product-form"),
  productId: document.getElementById("product-id"),
  productName: document.getElementById("product-name"),
  productCategory: document.getElementById("product-category"),
  productPrice: document.getElementById("product-price"),
  productStock: document.getElementById("product-stock"),
  productCancel: document.getElementById("product-cancel"),
  productsBody: document.getElementById("products-body"),

  supplierForm: document.getElementById("supplier-form"),
  supplierId: document.getElementById("supplier-id"),
  supplierName: document.getElementById("supplier-name"),
  supplierCompany: document.getElementById("supplier-company"),
  supplierPhone: document.getElementById("supplier-phone"),
  supplierEmail: document.getElementById("supplier-email"),
  supplierCancel: document.getElementById("supplier-cancel"),
  suppliersBody: document.getElementById("suppliers-body"),

  saleForm: document.getElementById("sale-form"),
  saleProduct: document.getElementById("sale-product"),
  saleQuantity: document.getElementById("sale-quantity"),
  saleCustomer: document.getElementById("sale-customer"),
  salesBody: document.getElementById("sales-body"),
};

init();

function init() {
  bindTabs();
  bindForms();
  renderAll();
}

function bindTabs() {
  elements.tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      elements.tabs.forEach((item) => item.classList.remove("active"));
      elements.sections.forEach((section) => section.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.add("active");
    });
  });
}

function bindForms() {
  elements.productForm.addEventListener("submit", saveProduct);
  elements.productCancel.addEventListener("click", resetProductForm);

  elements.supplierForm.addEventListener("submit", saveSupplier);
  elements.supplierCancel.addEventListener("click", resetSupplierForm);

  elements.saleForm.addEventListener("submit", saveSale);
}

function saveProduct(event) {
  event.preventDefault();

  const product = {
    id: elements.productId.value || crypto.randomUUID(),
    name: elements.productName.value.trim(),
    category: elements.productCategory.value.trim(),
    price: Number(elements.productPrice.value),
    stock: Number(elements.productStock.value),
  };

  if (product.price <= 0 || product.stock < 0) {
    alert("Precio o stock inválido.");
    return;
  }

  const index = state.products.findIndex((item) => item.id === product.id);
  if (index >= 0) {
    state.products[index] = product;
  } else {
    state.products.push(product);
  }

  persist(STORAGE_KEYS.products, state.products);
  resetProductForm();
  renderAll();
}

function editProduct(id) {
  const product = state.products.find((item) => item.id === id);
  if (!product) return;

  elements.productId.value = product.id;
  elements.productName.value = product.name;
  elements.productCategory.value = product.category;
  elements.productPrice.value = product.price;
  elements.productStock.value = product.stock;
}

function deleteProduct(id) {
  state.products = state.products.filter((item) => item.id !== id);
  persist(STORAGE_KEYS.products, state.products);
  renderAll();
}

function resetProductForm() {
  elements.productForm.reset();
  elements.productId.value = "";
}

function saveSupplier(event) {
  event.preventDefault();

  const supplier = {
    id: elements.supplierId.value || crypto.randomUUID(),
    name: elements.supplierName.value.trim(),
    company: elements.supplierCompany.value.trim(),
    phone: elements.supplierPhone.value.trim(),
    email: elements.supplierEmail.value.trim(),
  };

  const index = state.suppliers.findIndex((item) => item.id === supplier.id);
  if (index >= 0) {
    state.suppliers[index] = supplier;
  } else {
    state.suppliers.push(supplier);
  }

  persist(STORAGE_KEYS.suppliers, state.suppliers);
  resetSupplierForm();
  renderAll();
}

function editSupplier(id) {
  const supplier = state.suppliers.find((item) => item.id === id);
  if (!supplier) return;

  elements.supplierId.value = supplier.id;
  elements.supplierName.value = supplier.name;
  elements.supplierCompany.value = supplier.company;
  elements.supplierPhone.value = supplier.phone;
  elements.supplierEmail.value = supplier.email;
}

function deleteSupplier(id) {
  state.suppliers = state.suppliers.filter((item) => item.id !== id);
  persist(STORAGE_KEYS.suppliers, state.suppliers);
  renderAll();
}

function resetSupplierForm() {
  elements.supplierForm.reset();
  elements.supplierId.value = "";
}

function saveSale(event) {
  event.preventDefault();

  const productId = elements.saleProduct.value;
  const quantity = Number(elements.saleQuantity.value);
  const customer = elements.saleCustomer.value.trim();
  const product = state.products.find((item) => item.id === productId);

  if (!product) {
    alert("Selecciona un producto válido.");
    return;
  }

  if (quantity <= 0 || quantity > product.stock) {
    alert("Cantidad inválida o stock insuficiente.");
    return;
  }

  product.stock -= quantity;

  const sale = {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    productId,
    productName: product.name,
    quantity,
    customer,
    total: quantity * product.price,
  };

  state.sales.unshift(sale);
  persist(STORAGE_KEYS.products, state.products);
  persist(STORAGE_KEYS.sales, state.sales);

  elements.saleForm.reset();
  renderAll();
}

function renderAll() {
  renderProducts();
  renderSuppliers();
  renderSales();
  renderSaleProducts();
  updateSummary();
}

function renderProducts() {
  elements.productsBody.innerHTML = "";
  state.products.forEach((product) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${product.name}</td>
      <td>${product.category}</td>
      <td>${formatCurrency(product.price)}</td>
      <td>${product.stock}</td>
      <td>
        <button class="action" data-action="edit-product" data-id="${product.id}">Editar</button>
        <button class="action delete" data-action="delete-product" data-id="${product.id}">Eliminar</button>
      </td>
    `;
    elements.productsBody.appendChild(row);
  });

  bindTableActions();
}

function renderSuppliers() {
  elements.suppliersBody.innerHTML = "";
  state.suppliers.forEach((supplier) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${supplier.name}</td>
      <td>${supplier.company}</td>
      <td>${supplier.phone}</td>
      <td>${supplier.email}</td>
      <td>
        <button class="action" data-action="edit-supplier" data-id="${supplier.id}">Editar</button>
        <button class="action delete" data-action="delete-supplier" data-id="${supplier.id}">Eliminar</button>
      </td>
    `;
    elements.suppliersBody.appendChild(row);
  });

  bindTableActions();
}

function renderSales() {
  elements.salesBody.innerHTML = "";
  state.sales.forEach((sale) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${new Date(sale.date).toLocaleString("es-ES")}</td>
      <td>${sale.productName}</td>
      <td>${sale.quantity}</td>
      <td>${sale.customer}</td>
      <td>${formatCurrency(sale.total)}</td>
    `;
    elements.salesBody.appendChild(row);
  });
}

function renderSaleProducts() {
  const options = state.products
    .filter((product) => product.stock > 0)
    .map((product) => `<option value="${product.id}">${product.name} (Stock: ${product.stock})</option>`)
    .join("");

  elements.saleProduct.innerHTML =
    `<option value="">Selecciona un producto</option>${options}`;
}

function updateSummary() {
  elements.totalProducts.textContent = String(state.products.length);
  elements.totalSuppliers.textContent = String(state.suppliers.length);

  const today = new Date().toDateString();
  const totalToday = state.sales
    .filter((sale) => new Date(sale.date).toDateString() === today)
    .reduce((sum, sale) => sum + sale.total, 0);

  elements.dailySales.textContent = formatCurrency(totalToday);
}

function bindTableActions() {
  document.querySelectorAll("[data-action='edit-product']").forEach((button) => {
    button.onclick = () => editProduct(button.dataset.id);
  });

  document.querySelectorAll("[data-action='delete-product']").forEach((button) => {
    button.onclick = () => deleteProduct(button.dataset.id);
  });

  document.querySelectorAll("[data-action='edit-supplier']").forEach((button) => {
    button.onclick = () => editSupplier(button.dataset.id);
  });

  document.querySelectorAll("[data-action='delete-supplier']").forEach((button) => {
    button.onclick = () => deleteSupplier(button.dataset.id);
  });
}

function persist(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadData(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function formatCurrency(value) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
