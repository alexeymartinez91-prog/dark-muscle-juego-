import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import GymScene, { InputRef } from '../three/GymScene';
import { useGame } from '../game/store';
import { ZONES } from '../game/data';
import { progressMission } from '../game/engine';

export type Screen = 'mundo' | 'entrenar' | 'cuerpo' | 'nutricion' | 'carrera' | 'competir' | 'tienda' | 'misiones' | 'comunidad' | 'perfil';

const ZONE_ACTION: Record<string, { label: string; screen: Screen; zoneFilter?: string }> = {
  pecho: { label: 'Entrenar pecho', screen: 'entrenar', zoneFilter: 'pecho' },
  espalda: { label: 'Entrenar espalda', screen: 'entrenar', zoneFilter: 'espalda' },
  pierna: { label: 'Entrenar pierna', screen: 'entrenar', zoneFilter: 'pierna' },
  brazos: { label: 'Entrenar brazos y hombro', screen: 'entrenar', zoneFilter: 'brazos' },
  cardio: { label: 'Abdomen y cardio', screen: 'entrenar', zoneFilter: 'cardio' },
  tienda: { label: 'Entrar en la tienda', screen: 'tienda' },
  vestuario: { label: 'Cambiar apariencia', screen: 'perfil' },
  casa: { label: 'Casa: comer y dormir', screen: 'nutricion' },
  escenario: { label: 'Ir a competir', screen: 'competir' },
  recepcion: { label: 'Ver misiones', screen: 'misiones' },
};

export default function WorldScreen({ go }: { go: (s: Screen, zoneFilter?: string) => void }) {
  const { state, update } = useGame();
  const input = useRef<InputRef>({ x: 0, y: 0, yaw: Math.PI });
  const [zone, setZone] = useState<string | null>('recepcion');
  const [cameraMode, setCameraMode] = useState<'tercera' | 'primera'>(state.settings.camera);
  const joyRef = useRef<HTMLDivElement>(null);
  const joyActive = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ id: number; lastX: number } | null>(null);

  const onZone = (z: string | null) => {
    setZone(z);
    if (z) update((s) => progressMission(s, 'zonas', 1));
  };

  const joyMove = (clientX: number, clientY: number) => {
    const el = joyRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (clientX - cx) / (r.width / 2), dy = (clientY - cy) / (r.height / 2);
    const mag = Math.hypot(dx, dy);
    if (mag > 1) { dx /= mag; dy /= mag; }
    input.current.x = dx; input.current.y = dy;
    setKnob({ x: dx * 34, y: dy * 34 });
  };
  const joyEnd = () => { joyActive.current = null; input.current.x = 0; input.current.y = 0; setKnob({ x: 0, y: 0 }); };

  // Teclado (WASD / flechas) para jugar también en ordenador
  useEffect(() => {
    const keys = new Set<string>();
    const apply = () => {
      if (joyActive.current !== null) return;
      input.current.x = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      input.current.y = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    };
    const down = (e: KeyboardEvent) => { keys.add(e.key.toLowerCase()); apply(); };
    const up = (e: KeyboardEvent) => { keys.delete(e.key.toLowerCase()); apply(); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  const zoneInfo = ZONES.find((z) => z.id === zone);
  const action = zone ? ZONE_ACTION[zone] : null;
  const dpr = state.settings.quality === 'alta' ? [1, 2] : state.settings.quality === 'media' ? [1, 1.5] : [0.75, 1];

  return (
    <div className="world">
      <div className="world-canvas"
        onPointerDown={(e) => { dragRef.current = { id: e.pointerId, lastX: e.clientX }; }}
        onPointerMove={(e) => {
          if (dragRef.current && dragRef.current.id === e.pointerId) {
            input.current.yaw -= (e.clientX - dragRef.current.lastX) * 0.008;
            dragRef.current.lastX = e.clientX;
          }
        }}
        onPointerUp={() => { dragRef.current = null; }}
        onPointerCancel={() => { dragRef.current = null; }}
      >
        <Canvas shadows={state.settings.quality !== 'baja'} dpr={dpr as any} camera={{ fov: 58, near: 0.1, far: 120, position: [0, 2.6, 18] }} gl={{ antialias: state.settings.quality !== 'baja', powerPreference: 'high-performance', toneMappingExposure: 1.6 }}>
          <color attach="background" args={['#07070a']} />
          <fog attach="fog" args={['#07070a', 26, 60]} />
          <GymScene state={state} input={input} cameraMode={cameraMode} onZone={onZone} />
        </Canvas>
      </div>

      <div className="world-top">
        <div className="zone-banner">
          <strong>{zoneInfo ? zoneInfo.name : 'Explorando el gimnasio'}</strong>
          <span>{zoneInfo ? zoneInfo.desc : 'Muévete con el joystick. Arrastra para girar la cámara.'}</span>
        </div>
        <button className="btn btn-ghost btn-small" onClick={() => setCameraMode(cameraMode === 'tercera' ? 'primera' : 'tercera')}>
          {cameraMode === 'tercera' ? '1ª persona' : '3ª persona'}
        </button>
      </div>

      <div className="joystick" ref={joyRef}
        onPointerDown={(e) => { joyActive.current = e.pointerId; (e.target as HTMLElement).setPointerCapture(e.pointerId); joyMove(e.clientX, e.clientY); }}
        onPointerMove={(e) => { if (joyActive.current === e.pointerId) joyMove(e.clientX, e.clientY); }}
        onPointerUp={joyEnd} onPointerCancel={joyEnd}
      >
        <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>

      {action && (
        <button className="btn btn-red interact-btn" onClick={() => go(action.screen, action.zoneFilter)}>
          {action.label}
        </button>
      )}

      <div className="world-quick">
        <button className="btn btn-ghost btn-small" onClick={() => go('entrenar')}>Entrenar</button>
        <button className="btn btn-ghost btn-small" onClick={() => go('nutricion')}>Comer / Dormir</button>
        <button className="btn btn-ghost btn-small" onClick={() => go('competir')}>Competir</button>
      </div>
    </div>
  );
}
