import { useEffect, useState } from 'react';
import api from '../api';

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => setD(res.data))
      .catch(() => setError('Could not load dashboard. Is the server running?'));
  }, []);

  if (error) return <p style={{ color: 'var(--danger)' }}>{error}</p>;
  if (!d) return <p className="muted">Loading...</p>;

  const money = '₹' + Math.round(d.totalValue).toLocaleString('en-IN');

  return (
    <div>
      <div className="stats">
        <div className="stat"><div className="label">Total products</div><div className="value">{d.totalProducts}</div></div>
        <div className="stat"><div className="label">Available rolls</div><div className="value">{d.totalRolls}</div></div>
        <div className="stat"><div className="label">Inventory (metres)</div><div className="value">{d.totalLength.toLocaleString('en-IN')}</div></div>
        <div className="stat"><div className="label">Inventory value</div><div className="value">{money}</div></div>
        <div className="stat warn"><div className="label">Low-stock products</div><div className="value">{d.lowStockCount}</div></div>
      </div>

      <div className="grid2">
        <div className="panel">
          <h3>Low-stock alerts</h3>
          <div className="scroll">
            <table>
              <thead>
                <tr><th>Product</th><th>Have (m)</th><th>Min (m)</th></tr>
              </thead>
              <tbody>
                {d.lowStock.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}<div className="muted">{p.sku}</div></td>
                    <td><span className="badge low">{p.totalLength}</span></td>
                    <td>{p.minStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {d.lowStock.length === 0 && <p className="muted">All products are above minimum.</p>}
          </div>
        </div>

        <div className="panel">
          <h3>Recent stock movements</h3>
          <div className="scroll">
            <table>
              <thead>
                <tr><th>When</th><th>Type</th><th>Product</th><th>m</th></tr>
              </thead>
              <tbody>
                {d.recentMovements.map((t) => (
                  <tr key={t._id}>
                    <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                    <td><span className={'badge ' + t.type}>{t.type}</span></td>
                    <td>{t.product?.name}<div className="muted">{t.roll?.rollCode}</div></td>
                    <td>{t.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}