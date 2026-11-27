const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Local JSON database file so it works immediately without external DB setup
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'store.json');

const defaultData = {
  products: [
    { id: 1, sku: 'BEV-001', name: 'Iced Americano', category: 'Beverages', price: 110, stock: 45, lowStockAlert: 10 },
    { id: 2, sku: 'BEV-002', name: 'Spanish Latte', category: 'Beverages', price: 145, stock: 30, lowStockAlert: 10 },
    { id: 3, sku: 'FD-001', name: 'Chicken Sandwich', category: 'Food', price: 185, stock: 18, lowStockAlert: 5 },
    { id: 4, sku: 'FD-002', name: 'Chocolate Croissant', category: 'Pastries', price: 95, stock: 8, lowStockAlert: 10 },
    { id: 5, sku: 'SUP-001', name: 'Reusable Tumbler', category: 'Merchandise', price: 350, stock: 12, lowStockAlert: 5 }
  ],
  sales: []
};

function readStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  return JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
}

function writeStore(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// --- INVENTORY ROUTES ---

// Get all products
app.get('/api/products', (req, res) => {
  const store = readStore();
  res.json(store.products);
});

// Add a new product
app.post('/api/products', (req, res) => {
  const { sku, name, category, price, stock, lowStockAlert } = req.body;
  if (!name || price === undefined || stock === undefined) {
    return res.status(400).json({ message: 'Name, price, and stock are required.' });
  }

  const store = readStore();
  const newProduct = {
    id: Date.now(),
    sku: sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
    name,
    category: category || 'General',
    price: Number(price),
    stock: Number(stock),
    lowStockAlert: Number(lowStockAlert) || 5
  };

  store.products.push(newProduct);
  writeStore(store);
  res.status(201).json(newProduct);
});

// Update product / restock
app.put('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const store = readStore();
  const index = store.products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  store.products[index] = {
    ...store.products[index],
    ...req.body,
    price: req.body.price !== undefined ? Number(req.body.price) : store.products[index].price,
    stock: req.body.stock !== undefined ? Number(req.body.stock) : store.products[index].stock,
    lowStockAlert:
      req.body.lowStockAlert !== undefined
        ? Number(req.body.lowStockAlert)
        : store.products[index].lowStockAlert
  };

  writeStore(store);
  res.json(store.products[index]);
});

// Delete product
app.delete('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const store = readStore();
  store.products = store.products.filter((p) => p.id !== id);
  writeStore(store);
  res.json({ message: 'Product deleted.' });
});

// --- POS CHECKOUT & SALES ROUTES ---

// Process a POS checkout and deduct inventory stock
app.post('/api/sales', (req, res) => {
  const { items, paymentMethod, amountPaid } = req.body;
  if (!items || !items.length) {
    return res.status(400).json({ message: 'Cart cannot be empty.' });
  }

  const store = readStore();

  // Verify stock availability first
  for (const cartItem of items) {
    const product = store.products.find((p) => p.id === cartItem.id);
    if (!product) {
      return res.status(404).json({ message: `Product ${cartItem.name} not found.` });
    }
    if (product.stock < cartItem.qty) {
      return res.status(400).json({
        message: `Insufficient stock for ${product.name} (Available: ${product.stock}).`
      });
    }
  }

  // Deduct stock
  let subtotal = 0;
  for (const cartItem of items) {
    const product = store.products.find((p) => p.id === cartItem.id);
    product.stock -= cartItem.qty;
    subtotal += product.price * cartItem.qty;
  }

  const tax = Number((subtotal * 0.12).toFixed(2)); // 12% VAT
  const total = Number((subtotal + tax).toFixed(2));
  const paid = Number(amountPaid) || total;

  if (paymentMethod === 'Cash' && paid < total) {
    return res.status(400).json({ message: 'Cash tendered is less than total amount.' });
  }

  const saleRecord = {
    id: `INV-${Date.now().toString().slice(-6)}`,
    date: new Date().toISOString(),
    items,
    subtotal,
    tax,
    total,
    paymentMethod: paymentMethod || 'Cash',
    amountPaid: paid,
    change: paymentMethod === 'Cash' ? Number((paid - total).toFixed(2)) : 0
  };

  store.sales.unshift(saleRecord);
  writeStore(store);

  res.status(201).json(saleRecord);
});

// Get sales history
app.get('/api/sales', (req, res) => {
  const store = readStore();
  res.json(store.sales);
});

app.listen(PORT, () => {
  console.log(`SKT-POS Backend running on http://localhost:${PORT}`);
});