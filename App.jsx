import { useState } from 'react';
import './App.css';

const MODULES = [
  { id: 'dashboard', label: 'Dashboard Management', icon: '📊' },
  { id: 'pos', label: 'POS / Sales Management', icon: '🛒' },
  { id: 'products', label: 'Product Management', icon: '📦' },
  { id: 'inventory', label: 'Inventory Management', icon: '🏭' },
  { id: 'suppliers', label: 'Supplier Management', icon: '🚚' },
  { id: 'reports', label: 'Reports Management', icon: '📈' },
  { id: 'users', label: 'User Management', icon: '👥' },
];

const INITIAL_PRODUCTS = [
  { id: 1, sku: 'PRD-001', name: 'Wireless Barcode Scanner', category: 'Hardware', price: 2450, stock: 18, supplier: 'TechSource PH' },
  { id: 2, sku: 'PRD-002', name: 'Thermal Receipt Paper (80mm)', category: 'Supplies', price: 85, stock: 140, supplier: 'PaperWorks Co.' },
  { id: 3, sku: 'PRD-003', name: 'USB Cash Drawer', category: 'Hardware', price: 3200, stock: 6, supplier: 'TechSource PH' },
  { id: 4, sku: 'PRD-004', name: 'POS Touch Terminal 15"', category: 'Hardware', price: 18500, stock: 4, supplier: 'OmniPOS Supply' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [sales, setSales] = useState([
    { id: 'TXN-1001', date: '2026-11-27 10:15 AM', items: 3, total: 2620, cashier: 'Admin', method: 'Cash' },
    { id: 'TXN-1002', date: '2026-11-27 01:42 PM', items: 1, total: 18500, cashier: 'Cashier 1', method: 'GCash' },
  ]);
  const [suppliers, setSuppliers] = useState([
    { id: 1, name: 'TechSource PH', contact: 'Marco Reyes', phone: '0917-555-0101', email: 'sales@techsource.ph', status: 'Active' },
    { id: 2, name: 'PaperWorks Co.', contact: 'Elena Cruz', phone: '0918-555-0144', email: 'orders@paperworks.com', status: 'Active' },
    { id: 3, name: 'OmniPOS Supply', contact: 'David Lim', phone: '0920-555-0199', email: 'support@omnipos.ph', status: 'Active' },
  ]);
  const [users, setUsers] = useState([
    { id: 1, name: 'Juan Dela Cruz', email: 'admin@sktpos.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Maria Santos', email: 'maria@sktpos.com', role: 'Cashier', status: 'Active' },
    { id: 3, name: 'Carlo Mendoza', email: 'carlo@sktpos.com', role: 'Inventory Clerk', status: 'Inactive' },
  ]);

  // POS Cart Handlers
  const addToCart = (product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: Math.min(item.qty + 1, product.stock) } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const completeCheckout = (paymentMethod = 'Cash') => {
    if (cart.length === 0) return;
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

    // Deduct stock
    setProducts((prev) =>
      prev.map((p) => {
        const sold = cart.find((c) => c.id === p.id);
        return sold ? { ...p, stock: p.stock - sold.qty } : p;
      })
    );

    // Record transaction
    const newSale = {
      id: `TXN-${1000 + sales.length + 1}`,
      date: new Date().toLocaleString(),
      items: totalItems,
      total,
      cashier: 'Admin',
      method: paymentMethod,
    };
    setSales([newSale, ...sales]);
    setCart([]);
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <h2>SKT-POS</h2>
          <span>Management System</span>
        </div>
        <nav className="nav-menu">
          {MODULES.map((mod) => (
            <button
              key={mod.id}
              className={`nav-item ${activeTab === mod.id ? 'active' : ''}`}
              onClick={() => setActiveTab(mod.id)}
            >
              <span className="nav-icon">{mod.icon}</span>
              <span>{mod.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <h1>{MODULES.find((m) => m.id === activeTab)?.label}</h1>
          <div className="user-badge">Logged in as: <strong>Admin</strong></div>
        </header>

        <div className="content-area">
          {activeTab === 'dashboard' && (
            <DashboardModule products={products} sales={sales} suppliers={suppliers} users={users} />
          )}
          {activeTab === 'pos' && (
            <POSModule products={products} cart={cart} setCart={setCart} addToCart={addToCart} completeCheckout={completeCheckout} />
          )}
          {activeTab === 'products' && (
            <ProductModule products={products} setProducts={setProducts} suppliers={suppliers} />
          )}
          {activeTab === 'inventory' && (
            <InventoryModule products={products} setProducts={setProducts} />
          )}
          {activeTab === 'suppliers' && (
            <SupplierModule suppliers={suppliers} setSuppliers={setSuppliers} />
          )}
          {activeTab === 'reports' && (
            <ReportsModule sales={sales} products={products} />
          )}
          {activeTab === 'users' && (
            <UserModule users={users} setUsers={setUsers} />
          )}
        </div>
      </main>
    </div>
  );
}

/* ==================== 1. DASHBOARD MANAGEMENT ==================== */
function DashboardModule({ products, sales, suppliers, users }) {
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  return (
    <div>
      <div className="kpi-grid">
        <div className="card kpi">
          <span>Total Revenue</span>
          <h3>₱{totalRevenue.toLocaleString()}</h3>
        </div>
        <div className="card kpi">
          <span>Total Transactions</span>
          <h3>{sales.length}</h3>
        </div>
        <div className="card kpi">
          <span>Low Stock Alerts</span>
          <h3 className={lowStockCount > 0 ? 'text-danger' : ''}>{lowStockCount} Items</h3>
        </div>
        <div className="card kpi">
          <span>Active Users / Suppliers</span>
          <h3>{users.length} / {suppliers.length}</h3>
        </div>
      </div>

      <div className="card">
        <h3>Recent POS Transactions</h3>
        <table>
          <thead>
            <tr><th>Transaction ID</th><th>Date & Time</th><th>Items</th><th>Payment</th><th>Total</th></tr>
          </thead>
          <tbody>
            {sales.slice(0, 5).map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td><td>{s.date}</td><td>{s.items}</td><td>{s.method}</td><td>₱{s.total.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== 2. POS / SALES MANAGEMENT ==================== */
function POSModule({ products, cart, setCart, addToCart, completeCheckout }) {
  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="pos-grid">
      <div className="card">
        <input
          type="text"
          className="search-input"
          placeholder="Search product by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="product-grid">
          {filtered.map((p) => (
            <div key={p.id} className={`product-tile ${p.stock === 0 ? 'out-of-stock' : ''}`} onClick={() => addToCart(p)}>
              <small>{p.sku}</small>
              <h4>{p.name}</h4>
              <p className="price">₱{p.price.toLocaleString()}</p>
              <span className="stock-tag">Stock: {p.stock}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card cart-panel">
        <h3>Current Order</h3>
        {cart.length === 0 ? (
          <p className="muted">Click products on the left to add to order.</p>
        ) : (
          <div className="cart-list">
            {cart.map((item) => (
              <div key={item.id} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <small>₱{item.price.toLocaleString()} x {item.qty}</small>
                </div>
                <button className="btn-danger-sm" onClick={() => setCart(cart.filter((c) => c.id !== item.id))}>✕</button>
              </div>
            ))}
          </div>
        )}
        <div className="cart-footer">
          <div className="total-row">
            <span>Total:</span>
            <strong>₱{subtotal.toLocaleString()}</strong>
          </div>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="Cash">Cash</option>
            <option value="GCash">GCash</option>
            <option value="Card">Credit / Debit Card</option>
          </select>
          <button className="btn-primary full-width" onClick={() => completeCheckout(paymentMethod)}>
            Complete Sale
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. PRODUCT MANAGEMENT ==================== */
function ProductModule({ products, setProducts, suppliers }) {
  const [form, setForm] = useState({ sku: '', name: '', category: 'Hardware', price: '', stock: '', supplier: suppliers[0]?.name || '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.sku || !form.name) return;
    setProducts([...products, { ...form, id: Date.now(), price: Number(form.price), stock: Number(form.stock) }]);
    setForm({ sku: '', name: '', category: 'Hardware', price: '', stock: '', supplier: suppliers[0]?.name || '' });
  };

  return (
    <div>
      <form className="card form-inline" onSubmit={handleAdd}>
        <input placeholder="SKU (e.g. PRD-005)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
        <input placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <input type="number" placeholder="Initial Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
        <select value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })}>
          {suppliers.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
        <button type="submit" className="btn-primary">+ Add Product</button>
      </form>

      <div className="card">
        <table>
          <thead>
            <tr><th>SKU</th><th>Name</th><th>Category</th><th>Price</th><th>Supplier</th><th>Action</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td><td>{p.name}</td><td>{p.category}</td><td>₱{p.price.toLocaleString()}</td><td>{p.supplier}</td>
                <td><button className="btn-danger-sm" onClick={() => setProducts(products.filter((item) => item.id !== p.id))}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== 4. INVENTORY MANAGEMENT ==================== */
function InventoryModule({ products, setProducts }) {
  const adjustStock = (id, amount) => {
    setProducts(products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + amount) } : p)));
  };

  return (
    <div className="card">
      <table>
        <thead>
          <tr><th>SKU</th><th>Product</th><th>Current Stock</th><th>Status</th><th>Quick Restock / Adjust</th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.sku}</td>
              <td>{p.name}</td>
              <td><strong>{p.stock}</strong></td>
              <td>
                <span className={`badge ${p.stock <= 10 ? 'badge-warn' : 'badge-ok'}`}>
                  {p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock'}
                </span>
              </td>
              <td className="action-group">
                <button className="btn-sm" onClick={() => adjustStock(p.id, -1)}>-1</button>
                <button className="btn-sm" onClick={() => adjustStock(p.id, 1)}>+1</button>
                <button className="btn-primary-sm" onClick={() => adjustStock(p.id, 10)}>+10 Restock</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ==================== 5. SUPPLIER MANAGEMENT ==================== */
function SupplierModule({ suppliers, setSuppliers }) {
  const [form, setForm] = useState({ name: '', contact: '', phone: '', email: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name) return;
    setSuppliers([...suppliers, { ...form, id: Date.now(), status: 'Active' }]);
    setForm({ name: '', contact: '', phone: '', email: '' });
  };

  return (
    <div>
      <form className="card form-inline" onSubmit={handleAdd}>
        <input placeholder="Supplier Company" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Contact Person" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required />
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <button type="submit" className="btn-primary">+ Add Supplier</button>
      </form>

      <div className="card">
        <table>
          <thead>
            <tr><th>Company</th><th>Contact Person</th><th>Phone</th><th>Email</th><th>Status</th></tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td><td>{s.contact}</td><td>{s.phone}</td><td>{s.email}</td><td><span className="badge badge-ok">{s.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== 6. REPORTS MANAGEMENT ==================== */
function ReportsModule({ sales, products }) {
  const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
  const inventoryValuation = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  const exportCSV = () => {
    const csv = ['Transaction ID,Date,Items,Method,Total', ...sales.map((s) => `${s.id},"${s.date}",${s.items},${s.method},${s.total}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skt-pos-sales-report.csv';
    a.click();
  };

  return (
    <div>
      <div className="kpi-grid">
        <div className="card kpi"><span>Gross Sales</span><h3>₱{totalSales.toLocaleString()}</h3></div>
        <div className="card kpi"><span>Total Inventory Asset Value</span><h3>₱{inventoryValuation.toLocaleString()}</h3></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Sales Ledger</h3>
          <button className="btn-primary" onClick={exportCSV}>⬇ Export CSV Report</button>
        </div>
        <table>
          <thead>
            <tr><th>ID</th><th>Timestamp</th><th>Cashier</th><th>Items Sold</th><th>Payment Method</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td><td>{s.date}</td><td>{s.cashier}</td><td>{s.items}</td><td>{s.method}</td><td>₱{s.total.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== 7. USER MANAGEMENT ==================== */
function UserModule({ users, setUsers }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'Cashier' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    setUsers([...users, { ...form, id: Date.now(), status: 'Active' }]);
    setForm({ name: '', email: '', role: 'Cashier' });
  };

  const toggleStatus = (id) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u)));
  };

  return (
    <div>
      <form className="card form-inline" onSubmit={handleAdd}>
        <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="Admin">Admin</option>
          <option value="Cashier">Cashier</option>
          <option value="Inventory Clerk">Inventory Clerk</option>
        </select>
        <button type="submit" className="btn-primary">+ Add User</button>
      </form>

      <div className="card">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                <td><span className={`badge ${u.status === 'Active' ? 'badge-ok' : 'badge-warn'}`}>{u.status}</span></td>
                <td><button className="btn-sm" onClick={() => toggleStatus(u.id)}>Toggle Status</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}