import { useEffect, useState } from 'react';
import api from '../api';

const filters = [
  { label: 'All', value: '' },
  { label: 'Received', value: 'received' },
  { label: 'Cut', value: 'cut' },
  { label: 'Adjustments', value: 'adjustment' },
  { label: 'Damaged', value: 'damaged' },
];

export default function History() {
  const [type, setType] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await api.get('/inventory/history', { params: { type, limit: 100 } });
        setRows(res.data);
        setError('');
      } catch (e) {
        setError('Could not load history. Is the server running?');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [type]);

  return (
    <div>
      <div className="filters">
        {filters.map((f) => (
          <button
            key={f.label}
            className={type === f.value ? 'tab active' : 'tab'}
            onClick={() => setType(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date &amp; time</th>
              <th>Type</th>
              <th>Product</th>
              <th>Roll</th>
              <th>Length (m)</th>
              <th>Before → After</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t._id}>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
                <td><span className={'badge ' + t.type}>{t.type}</span></td>
                <td>{t.product?.name} <span className="muted">({t.product?.sku})</span></td>
                <td>{t.roll?.rollCode}</td>
                <td>{t.length}</td>
                <td>{t.lengthBefore} → {t.lengthAfter}</td>
                <td>{t.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && rows.length === 0 && <p className="muted">No transactions found.</p>}
    </div>
  );
}