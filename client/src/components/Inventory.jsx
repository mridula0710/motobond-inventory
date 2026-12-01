import { Fragment, useEffect, useState } from 'react';
import api from '../api';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [rolls, setRolls] = useState([]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await api.get('/inventory', { params: { search } });
        setProducts(res.data);
        setError('');
      } catch (e) {
        setError('Could not load inventory. Is the server running?');
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  async function toggle(id) {
    if (openId === id) return setOpenId(null);
    setOpenId(id);
    setRolls([]);
    const res = await api.get('/inventory/products/' + id + '/rolls');
    setRolls(res.data);
  }

  return (
    <div>
      <input
        className="search"
        placeholder="Search by name or SKU..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Rolls</th>
              <th>Total (m)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <Fragment key={p._id}>
                <tr className="row" onClick={() => toggle(p._id)}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>{p.rollCount}</td>
                  <td>{p.totalLength}</td>
                  <td>
                    <span className={'badge ' + (p.isLowStock ? 'low' : 'ok')}>
                      {p.isLowStock ? 'Low stock' : 'In stock'}
                    </span>
                  </td>
                </tr>
                {openId === p._id && (
                  <tr>
                    <td colSpan="5" className="rolls">
                      {rolls.length === 0 && <span className="muted">No available rolls.</span>}
                      {rolls.map((r) => (
                        <div className="roll" key={r._id}>
                          <span className="code">{r.rollCode}</span>
                          <span>{r.remainingLength} m of {r.originalLength} m</span>
                          <div className="bar">
                            <div style={{ width: (r.remainingLength / r.originalLength) * 100 + '%' }} />
                          </div>
                          <span className="muted">{r.vendor?.name}</span>
                        </div>
                      ))}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && products.length === 0 && <p className="muted">No products found.</p>}
    </div>
  );
}