import { useEffect, useState } from 'react';
import api from '../api';

export default function AddStock() {
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    productId: '',
    vendorId: '',
    rolls: '',
    lengthPerRoll: '',
    purchasePrice: '',
    invoiceNumber: '',
  });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      const res = await api.get('/products', { params: { search } });
      setProducts(res.data.filter((p) => p.isActive));
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    api.get('/vendors').then((res) => setVendors(res.data.filter((v) => v.isActive)));
  }, []);

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  // when a product is picked, pre-fill its standard roll length and price
  function pickProduct(id) {
    const p = products.find((x) => x._id === id);
    setForm({
      ...form,
      productId: id,
      lengthPerRoll: p ? p.standardRollLength : '',
      purchasePrice: p ? p.purchasePrice : '',
    });
  }

  const totalMetres = Number(form.rolls) * Number(form.lengthPerRoll);

  async function submit(e) {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const res = await api.post('/inventory/stock-in', form);
      setMessage({ type: 'success', text: res.data.message });
      setForm({ ...form, rolls: '', invoiceNumber: '' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Add New Stock</h2>
      {message && <div className={'alert ' + message.type}>{message.text}</div>}

      <form onSubmit={submit}>
        <label className="field">
          <span>Search product (name or SKU)</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. tesa or MB-1010" />
        </label>

        <label className="field">
          <span>Product</span>
          <select value={form.productId} onChange={(e) => pickProduct(e.target.value)} required>
            <option value="">Select a product...</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>{p.sku} - {p.name}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Vendor</span>
          <select value={form.vendorId} onChange={(e) => update('vendorId', e.target.value)} required>
            <option value="">Select a vendor...</option>
            {vendors.map((v) => (
              <option key={v._id} value={v._id}>{v.name}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Number of rolls received</span>
          <input type="number" min="1" step="1" value={form.rolls} onChange={(e) => update('rolls', e.target.value)} required />
        </label>

        <label className="field">
          <span>Length per roll (metres)</span>
          <input type="number" min="0.01" step="0.01" value={form.lengthPerRoll} onChange={(e) => update('lengthPerRoll', e.target.value)} required />
        </label>

        <label className="field">
          <span>Purchase price per metre</span>
          <input type="number" min="0" step="0.01" value={form.purchasePrice} onChange={(e) => update('purchasePrice', e.target.value)} />
        </label>

        <label className="field">
          <span>Invoice number (optional)</span>
          <input value={form.invoiceNumber} onChange={(e) => update('invoiceNumber', e.target.value)} placeholder="e.g. INV-2045" />
        </label>

        {totalMetres > 0 && (
          <div className="remaining">
            Total being added: <strong>{totalMetres} m</strong>
          </div>
        )}

        <button className="btn" disabled={busy || !form.productId || !form.vendorId}>
          {busy ? 'Saving...' : 'Add stock'}
        </button>
      </form>
    </div>
  );
}