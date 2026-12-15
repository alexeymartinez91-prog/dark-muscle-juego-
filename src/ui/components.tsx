import React, { useEffect, useRef, useState } from 'react';

export function Bar({ value, max = 100, color = '#c8102e', label, right }: { value: number; max?: number; color?: string; label?: string; right?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="bar-wrap">
      {(label || right) && <div className="bar-head"><span>{label}</span><span>{right}</span></div>}
      <div className="bar"><div className="bar-fill" style={{ width: pct + '%', background: color }} /></div>
    </div>
  );
}

export function Card({ title, children, action }: { title?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="card">
      {title && <div className="card-head"><h3>{title}</h3>{action}</div>}
      {children}
    </section>
  );
}

/** Mini-juego de timing: pulsa cuando el marcador esté en la zona dorada. Devuelve calidad 0..1 */
export function TimingBar({ onHit, label = '¡PULSA!', speed = 1 }: { onHit: (q: number) => void; label?: string; speed?: number }) {
  const [pos, setPos] = useState(0);
  const dir = useRef(1);
  const posRef = useRef(0);
  const raf = useRef(0);
  useEffect(() => {
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      posRef.current += dir.current * dt * 0.85 * speed;
      if (posRef.current > 1) { posRef.current = 1; dir.current = -1; }
      if (posRef.current < 0) { posRef.current = 0; dir.current = 1; }
      setPos(posRef.current);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [speed]);
  const hit = () => {
    const d = Math.abs(posRef.current - 0.5);
    const q = d < 0.05 ? 1 : d < 0.12 ? 0.85 : d < 0.22 ? 0.65 : d < 0.35 ? 0.4 : 0.15;
    onHit(q);
  };
  return (
    <div className="timing">
      <div className="timing-track">
        <div className="timing-good" />
        <div className="timing-perfect" />
        <div className="timing-marker" style={{ left: `calc(${pos * 100}% - 3px)` }} />
      </div>
      <button className="btn btn-gold btn-big" onClick={hit}>{label}</button>
      <p className="hint">Zona dorada = técnica perfecta. La técnica multiplica tu progreso.</p>
    </div>
  );
}

export function Countdown({ seconds, onDone, label }: { seconds: number; onDone: () => void; label: string }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    setLeft(seconds);
    const iv = setInterval(() => setLeft((v) => {
      if (v <= 1) { clearInterval(iv); onDone(); return 0; }
      return v - 1;
    }), 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);
  return (
    <div className="countdown">
      <div className="countdown-num">{left}s</div>
      <p>{label}</p>
      <Bar value={seconds - left} max={seconds} color="#d4af37" />
      <button className="btn btn-ghost" onClick={onDone}>Saltar descanso</button>
    </div>
  );
}

export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="card-head"><h3>{title}</h3><button className="btn btn-ghost btn-small" onClick={onClose}>Cerrar</button></div>
        {children}
      </div>
    </div>
  );
}

export const fmt = (n: number) => n.toLocaleString('es-ES');
