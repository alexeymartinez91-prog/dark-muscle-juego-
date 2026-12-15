import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import type { Profile } from '../game/types';
import { newGame } from '../game/engine';
import Bodybuilder from '../three/Bodybuilder';
import { POSES } from '../game/data';

const SKINS = ['#f5d7b5', '#e8b08a', '#c98d64', '#9a6544', '#6b4226'];
const HAIR_COLORS = ['#e8d27a', '#3a2410', '#111111', '#8a4b1f', '#b0b0b0', '#c8102e'];
const TOPS = ['#c8102e', '#15151c', '#d4af37', '#1e5c3a', '#1e3a6b', '#e8e8ee'];
const BOTTOMS = ['#15151c', '#2b2b36', '#5c1e1e', '#1e3a6b', '#3a3a3a'];

export default function Creator({ profile, onChange }: { profile: Profile; onChange: (p: Profile) => void }) {
  const previewState = useMemo(() => newGame(profile), [profile]);
  const set = (patch: Partial<Profile>) => onChange({ ...profile, ...patch });
  const swatches = (colors: string[], value: string, fn: (c: string) => void) => (
    <div className="swatches">
      {colors.map((c) => (
        <button key={c} className={'swatch' + (c === value ? ' swatch-on' : '')} style={{ background: c }} onClick={() => fn(c)} aria-label={c} />
      ))}
    </div>
  );
  return (
    <div>
      <div className="anim-preview tall">
        <Canvas camera={{ position: [0.6, 0.3, 4.3], fov: 38, near: 0.1, far: 80 }} dpr={[1, 1.5]} gl={{ toneMappingExposure: 1.35 }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
          <color attach="background" args={['#0b0b10']} />
          <ambientLight intensity={0.85} />
          <directionalLight position={[3, 5, 4]} intensity={1.5} />
          <pointLight position={[-3, 2, 2]} intensity={10} color="#c8102e" />
          <group position={[0, -1.02, 0]}><Bodybuilder state={previewState} mode="idle" /></group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.02, 0]}><circleGeometry args={[1.7, 24]} /><meshStandardMaterial color="#15151d" /></mesh>
        </Canvas>
      </div>
      <label className="field">Nombre del culturista
        <input className="input" value={profile.name} maxLength={20} onChange={(e) => set({ name: e.target.value })} />
      </label>
      <div className="field"><span>Tono de piel</span>{swatches(SKINS, profile.skin, (c) => set({ skin: c }))}</div>
      <label className="field">Peinado
        <select value={profile.hairStyle} onChange={(e) => set({ hairStyle: Number(e.target.value) })}>
          <option value={0}>Rapado</option><option value={1}>Corto</option><option value={2}>Cresta</option><option value={3}>Largo</option>
        </select>
      </label>
      <div className="field"><span>Color de pelo</span>{swatches(HAIR_COLORS, profile.hairColor, (c) => set({ hairColor: c }))}</div>
      <label className="field">Altura: <strong>{profile.heightCm} cm</strong>
        <input type="range" min={160} max={200} value={profile.heightCm} onChange={(e) => set({ heightCm: Number(e.target.value) })} />
      </label>
      <label className="field">Estructura corporal inicial
        <select value={profile.frame} onChange={(e) => set({ frame: Number(e.target.value) })}>
          <option value={0}>Ectomorfo (delgado, gana grasa difícil)</option>
          <option value={1}>Mesomorfo (equilibrado)</option>
          <option value={2}>Endomorfo (más masa inicial, más grasa)</option>
        </select>
      </label>
      <div className="field"><span>Camiseta</span>{swatches(TOPS, profile.topColor, (c) => set({ topColor: c }))}</div>
      <div className="field"><span>Pantalón</span>{swatches(BOTTOMS, profile.bottomColor, (c) => set({ bottomColor: c }))}</div>
      <label className="field">Accesorio
        <select value={profile.accessory} onChange={(e) => set({ accessory: e.target.value })}>
          <option value="ninguno">Ninguno</option><option value="gorra">Gorra DARK MUSCLE</option>
          <option value="gafas">Gafas de sol</option><option value="cadena">Cadena dorada</option>
        </select>
      </label>
    </div>
  );
}
