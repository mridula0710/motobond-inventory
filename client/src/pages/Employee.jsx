import { useState } from 'react';
import { Link } from 'react-router-dom';
import Inventory from '../components/Inventory';
import AddStock from '../components/AddStock';
import CutTape from '../components/CutTape';
import History from '../components/History';

const tabs = ['Inventory', 'Add Stock', 'Cut Tape', 'History'];

const intro = {
  Inventory: 'Search every tape, see roll counts and the remaining length on each roll.',
  'Add Stock': 'Record new rolls received from a vendor. Each roll gets its own ID.',
  'Cut Tape': 'Pick a roll, enter the length, and the remaining length updates instantly.',
  History: 'A full log of stock received and tape cut, with date and time.',
};

export default function Employee() {
  const [tab, setTab] = useState('Inventory');

  return (
    <div>
      <header className="topbar">
        <Link to="/" className="brand">Motobond <span>Industries</span></Link>
        <div className="topbar-right">
          <Link to="/" className="pill-btn">Home</Link>
          <Link to="/admin" className="pill-btn">Admin</Link>
          <span className="pill">Employee Portal</span>
        </div>
      </header>

      <section className="page-head">
        <div className="page-head-in">
          <h1>{tab}</h1>
          <p>{intro[tab]}</p>
        </div>
      </section>

      <nav className="tabs">
        {tabs.map((t) => (
          <button key={t} className={t === tab ? 'tab active' : 'tab'} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>

      <main className="content fade" key={tab}>
        {tab === 'Inventory' && <Inventory />}
        {tab === 'Add Stock' && <AddStock />}
        {tab === 'Cut Tape' && <CutTape />}
        {tab === 'History' && <History />}
      </main>
    </div>
  );
}