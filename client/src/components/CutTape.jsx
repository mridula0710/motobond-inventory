import { useEffect, useState } from 'react';
import api from '../api';

export default function CutTape() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState('');
  const [rolls, setRolls] = useState([]);
  const [rollId, setRollId] = useState('');
  const [length, setLength] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState(null); // {type, text}
  const [busy, setBusy] = useState(false);

  // load products (only those matching the search box)
  useEffect(() => {
    const t = setTimeout(async () => {
      const res = await api.get('/inventory', { params: { search } });
      setProducts(res.data.filter((p) => p.isActive && p.rollCount > 0));
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  // load rolls when a product is chosen
  async function loadRolls(id) {
    setProductId(id);
    setRollId('');
    setRolls([]);
    if (!id) return;
    const res = await api.get('/inventory/products/' + id + '/rolls');
    setRolls(res.data);
  }

  const selectedRoll = rolls.find((r) => r._id === rollId);
  const cutValue = Number(length);
  const tooMuch = selectedRoll && cutValue > selectedRoll.remainingLength;
  const remainingAfter =
    selectedRoll && cutValue > 0 && !tooMuch
      ? Math.round((selectedRoll.remainingLength - cutValue) * 100) / 100
      : null;

  async function submit(e) {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const res = await api.post('/inventory/cut', { rollId, length: cutValue, note });
      setMessage({ type: 'success', text: res.data.message + '. Remaining: ' + res.data.remainingLength + ' m' });
      setLength('');
      setNote('');
      await loadRolls(productId); // refresh roll list
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Cut Tape</h2>
      {message && <div className={'alert ' + message.type}>{message.text}</div>}

      <form onSubmit={submit}>
        <label className="field">
          <span>Search product (name or SKU)</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. 3M or MB-1003" />
        </label>

        <label className="field">
          <span>Product</span>
          <select value={productId} onChange={(e) => loadRolls(e.target.value)} required>
            <option value="">Select a product...</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.sku} - {p.name} ({p.totalLength} m)
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Roll</span>
          <select value={rollId} onChange={(e) => setRollId(e.target.value)} required disabled={!productId}>
            <option value="">Select a roll...</option>
            {rolls.map((r) => (
              <option key={r._id} value={r._id}>
                {r.rollCode} - {r.remainingLength} m left of {r.originalLength} m
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Length to cut (metres)</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={length}
            onChange={(e) => setLength(e.target.value)}
            required
            disabled={!rollId}
          />
        </label>

        {tooMuch && (
          <div className="alert error">
            Not enough tape. Only {selectedRoll.remainingLength} m left on {selectedRoll.rollCode}.
          </div>
        )}
        {remainingAfter !== null && (
          <div className="remaining">
            Remaining after cut: <strong>{remainingAfter} m</strong>
          </div>
        )}

        <label className="field">
          <span>Note (optional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Order #123" />
        </label>

        <button className="btn" disabled={busy || !rollId || !(cutValue > 0) || tooMuch}>
          {busy ? 'Cutting...' : 'Cut tape'}
        </button>
      </form>
    </div>
  );
}