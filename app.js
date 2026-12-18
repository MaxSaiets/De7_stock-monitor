'use strict';

// config
const API_URL = 'https://services.odata.org/V4/Northwind/Northwind.svc';
const PRODUCTS_QUERY = '/Products?$expand=Category($select=CategoryName),Supplier($select=CompanyName)';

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

// model
class Product {
  constructor(data) {
    // TODO: map OData fields
  }

  // active and stock <= reorder level
  needsReorder() {
    // TODO
  }

  // price * stock
  get stockValue() {
    // TODO
  }
}

// api: all pages via @odata.nextLink
async function fetchProducts() {
  // TODO
}

// filter: category + search (case-insensitive)
function filterProducts(products) {
  // TODO
}

// sort: price / stock, asc / desc
function sortProducts(products) {
  // TODO
}

// category options
function renderCategories(products) {
  // TODO
}

// table rows
function renderTable(products) {
  // TODO
}

// totals for filtered list
function renderSummary(products) {
  // TODO
}

// filter -> sort -> render
function update() {
  // TODO
}

// ui states
function showLoading() {
  // TODO
}

function showError(message) {
  // TODO
}

function hideStatus() {
  // TODO
}

// events
function bindEvents() {
  // TODO
}

// start
async function init() {
  // TODO
}

init();
