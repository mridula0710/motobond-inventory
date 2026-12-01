import { useState } from 'react';
import { Link } from 'react-router-dom';
import Dashboard from '../components/Dashboard';
import Products from '../components/Products';
import Vendors from '../components/Vendors';
import Inventory from '../components/Inventory';
import AddStock from '../components/AddStock';
import CutTape from '../components/CutTape';
import History from '../components/History';

const tabs = ['Dashboard', 'Products', 'Vendors', 'Inventory', 'Add Stock', 'Cut Tape', 'History'];

const intro = {
  Dashboard: 'Totals, inventory value, low-stock alerts and the latest stock movements.',
  Products: 'Add, edit and deactivate tape products, prices and minimum stock levels.',
  Vendors: 'Manage suppliers and see what has been purchased from each one.',
  Inventory: 'Search every tape, see roll counts and the remaining length on each roll.',
  'Add Stock': 'Record new rolls received from a vendor. Each roll gets its own ID.',
  'Cut Tape': 'Pick a roll, enter the length, and the remaining length updates instantly.',
  History: 'A full log of stock received and tape cut, with date and time.',
};

export default function Admin() {
  const [tab, setTab] = useState('Dashboard');

  return (
    <div>
      <header className="topbar">
        <Link to="/" className="brand">Motobond <span>Industries</span></Link>
        <div className="topbar-right">
          <Link to="/" className="pill-btn">Home</Link>
          <Link to="/employee" className="pill-btn">Employee</Link>
          <span className="pill">Admin Portal</span>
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
        {tab === 'Dashboard' && <Dashboard />}
        {tab === 'Products' && <Products />}
        {tab === 'Vendors' && <Vendors />}
        {tab === 'Inventory' && <Inventory />}
        {tab === 'Add Stock' && <AddStock />}
        {tab === 'Cut Tape' && <CutTape />}
        {tab === 'History' && <History />}
      </main>
    </div>
  );
}