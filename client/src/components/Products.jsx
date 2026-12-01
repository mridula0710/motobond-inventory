import { useEffect, useState } from 'react';
import api from '../api';

const empty = {
  name: '', sku: '', category: '', brand: '', width: '', thickness: '',
  standardRollLength: '', purchasePrice: '', sellingPrice: '', minStock: '',
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = modal closed
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);

  async function load() {
    const res = await api.get('/products', { params: { search } });
    setProducts(res.data);
  }

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search]);

  function openAdd() {
    setEditingId(null);
    setForm(empty);
    setMessage(null);
  }

  function openEdit(p) {
    setEditingId(p._id);
    setForm({
      name: p.name, sku: p.sku, category: p.category, brand: p.brand || '',
      width: p.width ?? '', thickness: p.thickness ?? '',
      standardRollLength: p.standardRollLength, purchasePrice: p.purchasePrice,
      sellingPrice: p.sellingPrice, minStock: p.minStock,
    });
    setMessage(null);
  }

  function set(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function save(e) {
    e.preventDefault();
    try {
      if (editingId) await api.put('/products/' + editingId, form);
      else await api.post('/products', form);
      setForm(null);
      setMessage({ type: 'success', text: editingId ? 'Product updated' : 'Product added' });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
    }
  }

  async function toggle(p) {
    await api.patch('/products/' + p._id + '/toggle');
    load();
  }

  const field = (label, name, type = 'text', extra = {}) => (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={form[name]} onChange={(e) => set(name, e.target.value)} {...extra} />
    </label>
  );

  return (
    <div>
      <div className="toolbar">
        <input className="search" placeholder="Search by name or SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn" onClick={openAdd}>+ Add product</button>
      </div>

      {message && <div className={'alert ' + message.type}>{message.text}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th><th>SKU</th><th>Category</th><th>Size</th>
              <th>Buy / Sell (₹/m)</th><th>Min (m)</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.name}<div className="muted">{p.brand}</div></td>
                <td>{p.sku}</td>
                <td>{p.category}</td>
                <td>{p.width} mm × {p.thickness} mm</td>
                <td>{p.purchasePrice} / {p.sellingPrice}</td>
                <td>{p.minStock}</td>
                <td><span className={'badge ' + (p.isActive ? 'ok' : 'off')}>{p.isActive ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div className="actions">
                    <button className="btn small ghost" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn small danger" onClick={() => toggle(p)}>
                      {p.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="modal-bg" onClick={() => setForm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>{editingId ? 'Edit product' : 'Add product'}</h2>
            {message && message.type === 'error' && <div className="alert error">{message.text}</div>}
            <form onSubmit={save}>
              <div className="form-grid">
                {field('Product name', 'name', 'text', { required: true })}
                {field('SKU', 'sku', 'text', { required: true })}
                {field('Category / type', 'category', 'text', { required: true })}
                {field('Brand / manufacturer', 'brand')}
                {field('Width (mm)', 'width', 'number', { min: 0, step: '0.01' })}
                {field('Thickness (mm)', 'thickness', 'number', { min: 0, step: '0.01' })}
                {field('Standard roll length (m)', 'standardRollLength', 'number', { required: true, min: 1 })}
                {field('Minimum stock (m)', 'minStock', 'number', { min: 0 })}
                {field('Purchase price (₹/m)', 'purchasePrice', 'number', { required: true, min: 0, step: '0.01' })}
                {field('Selling price (₹/m)', 'sellingPrice', 'number', { required: true, min: 0, step: '0.01' })}
              </div>
              <div className="actions">
                <button className="btn">Save</button>
                <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}