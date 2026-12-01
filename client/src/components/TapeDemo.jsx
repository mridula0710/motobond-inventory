import { useRef, useState } from 'react';

const TOTAL = 100;

export default function TapeDemo() {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const [done, setDone] = useState(null);

  function metres(e) {
    const r = ref.current.getBoundingClientRect();
    const p = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
    return Math.round(p * TOTAL);
  }

  const shown = done !== null ? done : hover;
  const cutM = shown === null ? 0 : shown;
  const left = TOTAL - cutM;

  let note = 'Move your cursor across the tape, then click to cut.';
  if (done !== null) note = 'Logged: cut ' + done + ' m from R-0001. The same roll stays in stock with ' + left + ' m.';
  else if (hover !== null) note = 'Click to cut ' + hover + ' m from this roll.';

  return (
    <div className="demo">
      <div className="demo-head">
        <span>Roll R-0001 · 100 m</span>
        <span>● Live demo</span>
      </div>

      <div
        className="strip"
        ref={ref}
        data-cursor={done === null ? 'Cut' : undefined}
        onPointerMove={(e) => done === null && setHover(metres(e))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          if (done === null) {
            const m = metres(e);
            if (m > 0) setDone(m);
          }
        }}
      >
        <div className="strip-cut" style={{ width: cutM + '%' }} />
        {shown !== null && shown > 0 && <div className="blade" style={{ left: cutM + '%' }} />}
      </div>

      <div className="demo-read">
        <div><small>Cut length</small><b>{cutM} m</b></div>
        <div><small>Remaining on roll</small><b>{left} m</b></div>
      </div>

      <p className="demo-note">{note}</p>
      {done !== null && (
        <button className="demo-reset" onClick={() => { setDone(null); setHover(null); }}>
          Try again
        </button>
      )}
    </div>
  );
}