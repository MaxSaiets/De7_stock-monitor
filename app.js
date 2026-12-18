'use strict';

// config
const API_URL = 'https://services.odata.org/V4/Northwind/Northwind.svc';
// outer $select required, else $expand returns full Category (with Picture)
const PRODUCTS_QUERY = '/Products'
  + '?$select=ProductID,ProductName,UnitPrice,UnitsInStock,ReorderLevel,Discontinued'
  + '&$expand=Category($select=CategoryName),Supplier($select=CompanyName)';

// state
const state = {
  products: [],
  category: '',
  search: '',
  sort: '',
};

// dom
const dom = {
  category: document.getElementById('category'),
  search: document.getElementById('search'),
  sort: document.getElementById('sort'),
  status: document.getElementById('status'),
  tableBody: document.getElementById('table-body'),
  summaryTotal: document.getElementById('summary-total'),
  summaryReorder: document.getElementById('summary-reorder'),
  summaryValue: document.getElementById('summary-value'),
};

// table columns (labels = <th>, used by mobile cards)
const COLUMNS = {
  name: 'Name',
  category: 'Category',
  supplier: 'Supplier',
  price: 'Price',
  stock: 'Stock',
  status: 'Status',
};

// model
class Product {
  constructor(data) {
    this.id = data.ProductID;
    this.name = data.ProductName;
    this.category = data.Category?.CategoryName ?? '—';
    this.supplier = data.Supplier?.CompanyName ?? '—';
    this.price = Number(data.UnitPrice) || 0;
    this.stock = Number(data.UnitsInStock) || 0;
    this.reorderLevel = Number(data.ReorderLevel) || 0;
    this.discontinued = Boolean(data.Discontinued);
  }

  // active and stock <= reorder level
  needsReorder() {
    return !this.discontinued && this.stock <= this.reorderLevel;
  }

  // price * stock
  get stockValue() {
    return this.price * this.stock;
  }
}

// api: all pages via @odata.nextLink
async function fetchProducts() {
  const base = `${API_URL}/`;
  let url = API_URL + PRODUCTS_QUERY;
  const items = [];

  // server page size = 20 -> loop
  while (url) {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });

    if (!response.ok) {
      // OData error: { error: { message } }
      const body = await response.json().catch(() => null);
      throw new Error(body?.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    items.push(...data.value);

    // nextLink is relative
    const next = data['@odata.nextLink'];
    url = next ? new URL(next, base).href : null;
  }

  return items.map((item) => new Product(item));
}

// filter: category + search (case-insensitive)
function filterProducts(products) {
  const query = state.search.trim().toLowerCase();

  return products.filter((product) => {
    // '' = all categories
    const byCategory = !state.category || product.category === state.category;
    const byName = !query || product.name.toLowerCase().includes(query);
    return byCategory && byName;
  });
}

function sortProducts(products) {
  // '' = default order
  if (!state.sort) return products;

  // 'price-desc' -> field 'price', direction 'desc'
  const [field, direction] = state.sort.split("-");
  const sign = direction === "desc" ? -1 : 1;

  // copy, sort changes the array
  return [...products].sort((a, b) => (a[field] - b[field]) * sign);
}

// category options
// from loaded products -> no extra request
function renderCategories(products) {
  const names = [...new Set(products.map((product) => product.category))]
    .sort((a, b) => a.localeCompare(b, 'en'));

  const options = names.map((name) => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    return option;
  });

  // keep first "All categories" option
  dom.category.append(...options);
}

// table rows
// status: discontinued > reorder > ok
function getStatus(product) {
  if (product.discontinued) return { text: 'Discontinued', modifier: 'discontinued' };
  if (product.needsReorder()) return { text: 'Reorder', modifier: 'reorder' };
  return { text: 'OK', modifier: 'ok' };
}

// td with mobile label
function createCell(label, content, isNum = false) {
  const cell = document.createElement('td');
  cell.className = isNum ? 'table__cell table__cell--num' : 'table__cell';
  cell.dataset.label = label;

  if (typeof content === 'string') cell.textContent = content;
  else cell.append(content);

  return cell;
}

function createRow(product) {
  const row = document.createElement('tr');
  row.className = product.needsReorder() ? 'table__row table__row--reorder' : 'table__row';

  const status = getStatus(product);
  const badge = document.createElement('span');
  badge.className = `badge badge--${status.modifier}`;
  badge.textContent = status.text;

  row.append(
    createCell(COLUMNS.name, product.name),
    createCell(COLUMNS.category, product.category),
    createCell(COLUMNS.supplier, product.supplier),
    createCell(COLUMNS.price, product.price.toFixed(2), true),
    createCell(COLUMNS.stock, String(product.stock), true),
    createCell(COLUMNS.status, badge),
  );

  return row;
}

function renderTable(products) {
  if (!products.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.className = 'table__cell table__empty';
    cell.colSpan = Object.keys(COLUMNS).length;
    cell.textContent = 'No products found';
    row.append(cell);
    dom.tableBody.replaceChildren(row);
    return;
  }

  // one DOM update
  dom.tableBody.replaceChildren(...products.map(createRow));
}

// totals for filtered list
function renderSummary(products) {
  const reorderCount = products.filter((product) =>
    product.needsReorder(),
  ).length;
  const totalValue = products.reduce(
    (sum, product) => sum + product.stockValue,
    0,
  );

  dom.summaryTotal.textContent = String(products.length);
  dom.summaryReorder.textContent = String(reorderCount);
  // sum first, round at the end
  dom.summaryValue.textContent = totalValue.toFixed(2);
}

// filter -> sort -> render
function update() {
  const filtered = filterProducts(state.products);

  renderTable(sortProducts(filtered));
  // totals by filtered list (order irrelevant)
  renderSummary(filtered);
}

// ui states
// textContent -> no html injection
function showLoading() {
  dom.status.className = 'status status--loading';
  dom.status.textContent = 'Loading products…';
  dom.status.hidden = false;
}

function showError(message) {
  dom.status.className = 'status status--error';
  dom.status.textContent = `Failed to load products: ${message}`;
  dom.status.hidden = false;
}

function hideStatus() {
  dom.status.hidden = true;
  dom.status.className = 'status';
  dom.status.textContent = '';
}

// events
// controls -> state (browser may restore form values on reload)
function readControls() {
  state.category = dom.category.value;
  state.search = dom.search.value;
  state.sort = dom.sort.value;
}

function handleChange() {
  readControls();
  update();
}

function bindEvents() {
  dom.category.addEventListener("change", handleChange);
  dom.search.addEventListener("input", handleChange);
  dom.sort.addEventListener("change", handleChange);
}

// start
async function init() {
  showLoading();

  try {
    state.products = await fetchProducts();
  } catch (error) {
    showError(error.message);
    return;
  }

  hideStatus();
  renderCategories(state.products);
  readControls();
  // events after load -> no render on empty list
  bindEvents();
  update();
}

init();
