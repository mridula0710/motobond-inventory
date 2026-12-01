import { useEffect, useState } from 'react';
import api from '../api';

const empty = { name: '', contactPerson: '', phone: '', email: '', address: '' };

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [selected, setSelected] = useState(null); // vendor whose purchases are shown
  const [purchases, setPurchases] = useState([]);

  async function load() {
    const res = await api.get('/vendors');
    setVendors(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(empty);
    setMessage(null);
  }

  function openEdit(v) {
    setEditingId(v._id);
    setForm({
      name: v.name,
      contactPerson: v.contactPerson || '',
      phone: v.phone || '',
      email: v.email || '',
      address: v.address || '',
    });
    setMessage(null);
  }

  function set(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function save(e) {
    e.preventDefault();
    try {
      if (editingId) await api.put('/vendors/' + editingId, form);
      else await api.post('/vendors', form);
      setForm(null);
      setMessage({ type: 'success', text: editingId ? 'Vendor updated' : 'Vendor added' });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
    }
  }

  async function toggle(v) {
    await api.put('/vendors/' + v._id, { isActive: !v.isActive });
    load();
  }

  async function showPurchases(v) {
    setSelected(v);
    setPurchases([]);
    const res = await api.get('/vendors/' + v._id + '/purchases');
    setPurchases(res.data);
  }

  const field = (label, name, type = 'text', extra = {}) => (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={form[name]} onChange={(e) => set(name, e.target.value)} {...extra} />
    </label>
  );

  // group purchases by product so we can see which products came from this vendor
  const byProduct = {};
  purchases.forEach((r) => {
    const key = r.product?.sku || 'unknown';
    if (!byProduct[key]) byProduct[key] = { name: r.product?.name, sku: key, rolls: 0, metres: 0 };
    byProduct[key].rolls += 1;
    byProduct[key].metres += r.originalLength;
  });

  return (
    <div>
      <div className="toolbar">
        <h2 style={{ margin: 0 }}>Vendors</h2>
        <button className="btn" onClick={openAdd}>+ Add vendor</button>
      </div>

      {message && <div className={'alert ' + message.type}>{message.text}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Vendor</th><th>Contact</th><th>Phone / Email</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v._id}>
                <td>{v.name}<div className="muted">{v.address}</div></td>
                <td>{v.contactPerson}</td>
                <td>{v.phone}<div className="muted">{v.email}</div></td>
                <td><span className={'badge ' + (v.isActive ? 'ok' : 'off')}>{v.isActive ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div className="actions">
                    <button className="btn small ghost" onClick={() => showPurchases(v)}>Purchases</button>
                    <button className="btn small ghost" onClick={() => openEdit(v)}>Edit</button>
                    <button className="btn small danger" onClick={() => toggle(v)}>
                      {v.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="panel" style={{ marginTop: 16 }}>
          <h3>Products purchased from {selected.name}</h3>
          {purchases.length === 0 && <p className="muted">No purchases yet.</p>}
          {Object.values(byProduct).length > 0 && (
            <div className="table-wrap" style={{ marginBottom: 16 }}>
              <table>
                <thead><tr><th>Product</th><th>SKU</th><th>Rolls bought</th><th>Total metres bought</th></tr></thead>
                <tbody>
                  {Object.values(byProduct).map((p) => (
                    <tr key={p.sku}><td>{p.name}</td><td>{p.sku}</td><td>{p.rolls}</td><td>{p.metres}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {purchases.length > 0 && (
            <div className="scroll">
              <table>
                <thead><tr><th>Date</th><th>Roll</th><th>Product</th><th>Length (m)</th><th>Invoice</th></tr></thead>
                <tbody>
                  {purchases.map((r) => (
                    <tr key={r._id}>
                      <td>{new Date(r.purchaseDate).toLocaleDateString()}</td>
                      <td>{r.rollCode}</td>
                      <td>{r.product?.name}</td>
                      <td>{r.originalLength}</td>
                      <td>{r.invoiceNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {form && (
        <div className="modal-bg" onClick={() => setForm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>{editingId ? 'Edit vendor' : 'Add vendor'}</h2>
            {message && message.type === 'error' && <div className="alert error">{message.text}</div>}
            <form onSubmit={save}>
              <div className="form-grid">
                {field('Vendor name', 'name', 'text', { required: true })}
                {field('Contact person', 'contactPerson')}
                {field('Phone', 'phone')}
                {field('Email', 'email', 'email')}
              </div>
              {field('Address', 'address')}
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