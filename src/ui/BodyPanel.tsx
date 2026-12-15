import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGame } from '../game/store';
import { MUSCLES } from '../game/types';
import { POSES } from '../game/data';
import { avgSize, symmetry, bodyWeight, conditionScore, physiqueScore, practicePosing, clamp } from '../game/engine';
import Bodybuilder from '../three/Bodybuilder';
import { Bar, Card, TimingBar, fmt } from './components';

export default function BodyPanel() {
  const { state, update, toast } = useGame();
  const [poseId, setPoseId] = useState(POSES[0].id);
  const [practicing, setPracticing] = useState(false);
  const pose = POSES.find((p) => p.id === poseId)!;
  const weak = [...MUSCLES].sort((a, b) => state.muscles[a.id].size - state.muscles[b.id].size).slice(0, 3);

  const doPractice = (q: number) => {
    let gain = 0;
    update((s) => { gain = practicePosing(s, q); });
    setPracticing(false);
    toast(`Posing +${gain.toFixed(1)} (${q >= 0.85 ? '¡perfecto!' : q >= 0.6 ? 'bien' : 'a practicar'})`);
  };

  const peakWeek = () => {
    if (state.coins < 60) { toast('Necesitas 60 monedas para la peak week (comida específica).'); return; }
    update((s) => {
      s.coins -= 60;
      const base = s.bodyFat < 9 ? 88 : s.bodyFat < 12 ? 65 : s.bodyFat < 15 ? 40 : 18;
      s.peak = clamp(base + rnd10());
      s.energy = clamp(s.energy - 10);
      s.log.unshift(`Peak week aplicada: condición de tarima al ${Math.round(s.peak)}%.`);
    });
    toast('Peak week aplicada: compite en los próximos días');
  };
  const rnd10 = () => Math.random() * 10;

  return (
    <div className="panel">
      <Card title="Tu físico">
        <div className="anim-preview tall">
          <Canvas camera={{ position: [0.6, 0.3, 4.3], fov: 38, near: 0.1, far: 80 }} dpr={[1, 1.5]} gl={{ toneMappingExposure: 1.35 }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
            <color attach="background" args={['#0b0b10']} />
            <ambientLight intensity={0.8} />
            <directionalLight position={[3, 5, 4]} intensity={1.5} />
            <spotLight position={[0, 5, 3]} angle={0.5} intensity={80} color="#ffe9a8" />
            <pointLight position={[-3, 2, 2]} intensity={10} color="#c8102e" />
            <group position={[0, -1.02, 0]}><Bodybuilder state={state} mode="pose" poseJoints={pose.joints} /></group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.02, 0]}><circleGeometry args={[1.7, 24]} /><meshStandardMaterial color="#15151d" /></mesh>
          </Canvas>
        </div>
        <div className="chips">
          {POSES.map((p) => (
            <button key={p.id} className={'chip' + (p.id === poseId ? ' chip-on' : '')} onClick={() => setPoseId(p.id)}>{p.name}</button>
          ))}
        </div>
        <p className="hint">{pose.desc}</p>
        {!practicing
          ? <button className="btn btn-red" onClick={() => setPracticing(true)}>Practicar esta pose</button>
          : <TimingBar label="¡MANTÉN LA POSE!" onHit={doPractice} speed={0.9} />}
        <Bar label="Habilidad de posing" value={state.posing} color="#d4af37" right={Math.round(state.posing) + '/100'} />
      </Card>

      <Card title="Composición corporal">
        <div className="stat-grid">
          <div className="stat"><span>Peso</span><strong>{bodyWeight(state)} kg</strong></div>
          <div className="stat"><span>Grasa</span><strong>{state.bodyFat.toFixed(1)}%</strong></div>
          <div className="stat"><span>Tamaño medio</span><strong>{avgSize(state).toFixed(1)}</strong></div>
          <div className="stat"><span>Simetría</span><strong>{Math.round(symmetry(state))}</strong></div>
          <div className="stat"><span>Condición</span><strong>{Math.round(conditionScore(state))}</strong></div>
          <div className="stat"><span>Peak</span><strong>{Math.round(state.peak)}%</strong></div>
        </div>
        <div className="grid3">
          {(['bodybuilding', 'classic', 'mens'] as const).map((c) => (
            <div key={c} className="stat"><span>{c === 'bodybuilding' ? 'Bodybuilding' : c === 'classic' ? 'Classic' : 'Men’s'}</span><strong>{physiqueScore(state, c)}</strong></div>
          ))}
        </div>
        <label className="field">Objetivo físico
          <select value={state.goal} onChange={(e) => update((s) => { s.goal = e.target.value as any; })}>
            <option value="volumen">Volumen (ganar masa)</option>
            <option value="recomp">Recomposición</option>
            <option value="definicion">Definición (perder grasa)</option>
          </select>
        </label>
        <button className="btn btn-gold" onClick={peakWeek}>Aplicar peak week (60 🪙)</button>
        <p className="hint">La peak week (carga de carbohidratos y ajuste de agua) maximiza tu condición unos días. Funciona mejor con grasa baja. Sin prácticas peligrosas: solo nutrición deportiva estándar.</p>
        {state.strainDays > 0 && <p className="warn">⚠️ Sobrecarga activa: {state.strainDays} días con rendimiento reducido.</p>}
      </Card>

      <Card title="Grupos musculares">
        {MUSCLES.map((m) => {
          const ms = state.muscles[m.id];
          return (
            <div key={m.id} className="muscle-row">
              <Bar label={m.name} value={ms.size} color={ms.fatigue > 75 ? '#7a5cff' : '#c8102e'} right={`${ms.size.toFixed(1)} · F${Math.round(ms.strength)}`} />
              <span className="muscle-fat">Fatiga {Math.round(ms.fatigue)}%{ms.pending > 0.05 ? ` · +${ms.pending.toFixed(2)} en camino` : ''}</span>
            </div>
          );
        })}
        <p className="hint">Puntos débiles: {weak.map((w) => w.name).join(', ')}. La simetría puntúa en competición: no descuides ningún grupo.</p>
      </Card>

      <Card title="Historial">
        <div className="stat-grid">
          <div className="stat"><span>Entrenos</span><strong>{fmt(state.totalWorkouts)}</strong></div>
          <div className="stat"><span>Series</span><strong>{fmt(state.totalSets)}</strong></div>
          <div className="stat"><span>Volumen kg</span><strong>{fmt(state.totalVolume)}</strong></div>
          <div className="stat"><span>Racha</span><strong>{state.streak} días</strong></div>
          <div className="stat"><span>Trofeos</span><strong>{state.trophies.length}</strong></div>
          <div className="stat"><span>Seguidores</span><strong>{fmt(state.followers)}</strong></div>
        </div>
        <div className="log">
          {state.log.slice(0, 8).map((l, i) => <p key={i}>{l}</p>)}
        </div>
      </Card>
    </div>
  );
}
