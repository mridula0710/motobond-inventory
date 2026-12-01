import { useEffect, useRef } from 'react';

const words = ['cut.', 'track.', 'deliver.'];

export default function ScrollWords() {
  const sec = useRef(null);
  const rows = useRef([]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    function onScroll() {
      const r = sec.current.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(Math.max(-r.top / total, 0), 1); // 0 to 1 while scrolling through
      rows.current.forEach((el, i) => {
        if (!el) return;
        const dir = i % 2 === 0 ? 1 : -1;
        el.style.transform = 'translateX(' + (0.5 - p) * 36 * dir + 'vw)';
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="kinetic" ref={sec} aria-label="Cut, track, deliver">
      <div className="kinetic-sticky">
        {words.map((w, i) => (
          <div key={w} className={'kword k' + i} ref={(el) => (rows.current[i] = el)}>
            {w}
          </div>
        ))}
        <p className="kcap">One roll at a time. Every metre accounted for.</p>
      </div>
    </section>
  );
}