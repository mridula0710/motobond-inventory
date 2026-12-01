import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import TapeDemo from '../components/TapeDemo';
import ScrollWords from '../components/ScrollWords';
import '../landing.css';

const categories = [
  ['DS', 'Double-Sided Foam Tape', 'Strong, conformable bonding for emblems, trims and mouldings.'],
  ['AF', 'Acrylic Foam Tape', 'Durable bonding that holds under heat, vibration and weather.'],
  ['VH', 'VHB Bonding Tape', 'High-strength structural bonding that replaces rivets and welds.'],
  ['MK', 'Masking & Paint Masking', 'Clean paint lines and heat-resistant masking for finishing.'],
  ['RF', 'Reflective Tape', 'High-visibility graphics and safety marking for vehicles.'],
  ['NP', 'Nameplate & Transfer Tape', 'Precise, thin adhesives for badges, labels and decals.'],
  ['PF', 'Protective Surface Film', 'Scratch protection during assembly, handling and transport.'],
  ['PE', 'PE Foam Tape', 'Cushioning and sealing for interior and exterior parts.'],
];

const steps = [
  ['01', 'Source', 'We buy 200+ tape types in bulk from trusted vendors, so the right tape is always on the shelf.', '200+', 'tape types'],
  ['02', 'Receive', 'Every roll that arrives gets its own unique ID, vendor and purchase record.', 'R-0001', 'unique roll ID'],
  ['03', 'Cut', 'We cut the exact length you need. The rest of the roll goes straight back to stock.', '100 → 65 m', 'after a 35 m cut'],
  ['04', 'Track', 'Remaining length is tracked per roll, with low-stock alerts before anything runs out.', 'Live', 'stock levels'],
];

const industries = [
  ['T1', 'Tier 1 Automotive Suppliers', 'Direct supply to the companies that deliver systems to vehicle makers.'],
  ['T2', 'Tier 2 Automotive Suppliers', 'Components and materials for the wider automotive supply chain.'],
  ['BR', 'Vehicle Branding', 'Emblems, badges, stripes and graphics applied with the right adhesive.'],
  ['ST', 'Stickering & Decals', 'Reliable adhesives for stickering applications across vehicle types.'],
];

const capabilities = [
  'Wide range of 200+ adhesive tape types from leading brands',
  'Custom cut lengths from large rolls, matched to your requirement',
  'Roll-level stock tracking, so remaining length is always known',
  'Multiple vendor sources for dependable availability',
  'Consistent quality checks on every incoming roll',
];

const audience = {
  'Tier 1': 'Reliable tapes, cut to length, for the suppliers who deliver complete systems to vehicle makers.',
  'Tier 2': 'Flexible quantities and custom lengths for component makers across the automotive supply chain.',
};

export default function Landing() {
  const empty = { name: '', company: '', email: '', phone: '', message: '' };
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [who, setWho] = useState('Tier 1');

  const set = (k, v) => setForm({ ...form, [k]: v });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await api.post('/enquiries', form);
      setMsg({ type: 'success', text: res.data.message });
      setForm(empty);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Could not send. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  const left = categories.filter((_, i) => i % 2 === 0);
  const right = categories.filter((_, i) => i % 2 === 1);
  const card = ([ic, title, text], n) => (
    <article className={'ccard c' + n} key={title}>
      <h3>{title}</h3>
      <div className="big">{ic}</div>
      <p>{text}</p>
    </article>
  );

  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="wrap">
          <a href="#top" className="brand">Motobond <span>Industries</span></a>
          <nav className="lp-links" aria-label="Main navigation">
            <a href="#how" className="nl">How it works</a>
            <a href="#products" className="nl">Products</a>
            <a href="#industries" className="nl">Industries</a>
            <a href="#capabilities" className="nl">Capabilities</a>
          </nav>
          <div className="lp-right">
            <Link to="/employee" className="pill-btn">Employee</Link>
            <Link to="/admin" className="pill-btn">Admin</Link>
            <a href="#contact" className="cta">Contact us</a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ---------- hero ---------- */}
        <section className="hero2">
          <div className="wrap center">
            <div className="toggle" role="tablist" aria-label="Audience">
              {Object.keys(audience).map((k) => (
                <button key={k} className={who === k ? 'on' : ''} onClick={() => setWho(k)}>
                  For {k}
                </button>
              ))}
            </div>
            <h1>Every roll. Every metre. <span className="grad">Accounted for.</span></h1>
            <p className="sub">{audience[who]}</p>
            <a href="#contact" className="btn-dark">Request a quote</a>
          </div>
          <div className="wrap">
            <div className="banner">
              <TapeDemo />
            </div>
          </div>
        </section>

        {/* ---------- stacking cards ---------- */}
        <section className="sec" id="how">
          <div className="wrap">
            <div className="center reveal">
              <div className="eyebrow">How it works</div>
              <h2>From bulk roll to exact length</h2>
            </div>
            <div className="stack">
              {steps.map(([no, title, text, big, small], i) => (
                <article className={'scard s' + i} style={{ '--i': i }} key={no}>
                  <div className="sleft">
                    <span className="sno">{no}</span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                  <div className="sright">
                    <b>{big}</b>
                    <small>{small}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- giant moving words ---------- */}
        <ScrollWords />

        {/* ---------- category columns with centre stat ---------- */}
        <section className="sec" id="products">
          <div className="wrap">
            <div className="center reveal">
              <div className="eyebrow">Products</div>
              <h2>Tape for every part of the vehicle</h2>
            </div>
            <div className="cols">
              <div className="col">{left.map((c, i) => card(c, i))}</div>
              <div className="mid">
                <div className="mid-in">
                  <b>200+</b>
                  <span>tape types</span>
                  <p>From structural bonding to paint masking, every tape is chosen for automotive use.</p>
                </div>
              </div>
              <div className="col lower">{right.map((c, i) => card(c, i + 1))}</div>
            </div>
          </div>
        </section>

        <section className="sec alt" id="industries">
          <div className="wrap">
            <div className="reveal">
              <div className="eyebrow">Industries served</div>
              <h2>Who we work with</h2>
              <p className="lead">We support the automotive supply chain, from component makers to branding specialists.</p>
            </div>
            <div className="cards reveal">
              {industries.map(([ic, title, text], i) => (
                <article className={'lcard c' + i} key={title}>
                  <div className="ic">{ic}</div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" id="capabilities">
          <div className="wrap split reveal">
            <div>
              <div className="eyebrow">Capabilities</div>
              <h2>Why customers choose Motobond</h2>
              <p className="lead" style={{ marginBottom: 0 }}>
                Our inventory system records every roll and every cut, so we always know what we have.
              </p>
            </div>
            <ul className="checks">
              {capabilities.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        </section>

        <section className="sec alt" id="contact">
          <div className="wrap split reveal">
            <div className="contact-info">
              <div className="eyebrow">Contact</div>
              <h2>Let's talk about your requirement</h2>
              <p>
                <strong>Motobond Industries</strong><br />
                Chennai, Tamil Nadu, India<br />
                Email: sales@motobond.example<br />
                Phone: +91 98765 00000
              </p>
              <p>Tell us the tape type, quantity and length you need, and we will get back to you.</p>
            </div>
            <form className="contact-box" onSubmit={submit}>
              {msg && <div className={'alert ' + msg.type}>{msg.text}</div>}
              <label className="field"><span>Name *</span>
                <input value={form.name} onChange={(e) => set('name', e.target.value)} required /></label>
              <label className="field"><span>Company</span>
                <input value={form.company} onChange={(e) => set('company', e.target.value)} /></label>
              <label className="field"><span>Email *</span>
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required /></label>
              <label className="field"><span>Phone</span>
                <input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></label>
              <label className="field"><span>Message *</span>
                <textarea rows="4" value={form.message} onChange={(e) => set('message', e.target.value)} required /></label>
              <button className="btn" disabled={busy}>{busy ? 'Sending...' : 'Send enquiry'}</button>
            </form>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <h4>Motobond Industries</h4>
              <p>Adhesive tape solutions for automotive branding and stickering.</p>
            </div>
            <div>
              <h4>Explore</h4>
              <a href="#how">How it works</a>
              <a href="#products">Products</a>
              <a href="#industries">Industries</a>
              <a href="#contact">Contact</a>
            </div>
            <div>
              <h4>Portals</h4>
              <Link to="/employee">Employee Portal</Link>
              <Link to="/admin">Admin Portal</Link>
            </div>
          </div>
          <div className="copy">© {new Date().getFullYear()} Motobond Industries. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}