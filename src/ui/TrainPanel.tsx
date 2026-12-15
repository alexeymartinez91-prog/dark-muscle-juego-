import React, { useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../game/store';
import { EXERCISES, TECHNIQUES, PRESET_ROUTINES } from '../game/data';
import { MUSCLES } from '../game/types';
import type { Exercise } from '../game/types';
import { trainExercise, gymTier, addXp, clamp } from '../game/engine';
import Bodybuilder from '../three/Bodybuilder';
import { Bar, Card, TimingBar, Countdown, Modal } from './components';

type Phase = 'config' | 'set' | 'rest' | 'done';

function PressBar() {
  const ref = React.useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    const ph = (Math.sin(clock.getElapsedTime() * 2.4) + 1) / 2;
    if (ref.current) ref.current.position.y = 0.55 + 0.33 * Math.sin(0.9 + ph * 0.8) + 0.27 * Math.sin(2.46 - ph * 1.01);
  });
  return (
    <group ref={ref} position={[0, 1.16, -0.95]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 2.0, 8]} /><meshStandardMaterial color="#c8c8d4" metalness={0.9} roughness={0.25} /></mesh>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.28, 0.28, 0.09, 18]} /><meshStandardMaterial color="#c8102e" roughness={0.5} /></mesh>
      ))}
    </group>
  );
}

export default function TrainPanel({ zoneFilter }: { zoneFilter?: string }) {
  const { state, update, toast } = useGame();
  const [muscleFilter, setMuscleFilter] = useState<string>('todos');
  const [zone, setZone] = useState<string>(zoneFilter || 'todas');
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [load, setLoad] = useState(40);
  const [sets, setSets] = useState(4);
  const [reps, setReps] = useState(10);
  const [technique, setTechnique] = useState('normal');
  const [restSec, setRestSec] = useState(60);
  const [phase, setPhase] = useState<Phase>('config');
  const [currentSet, setCurrentSet] = useState(1);
  const [qualities, setQualities] = useState<number[]>([]);
  const [result, setResult] = useState<any>(null);
  const [doneToday, setDoneToday] = useState<string[]>(() => {
    try { const d = JSON.parse(localStorage.getItem('dm-done') || '{}'); return d.day === state.day ? d.ids : []; } catch { return []; }
  });
  const [newRoutineName, setNewRoutineName] = useState('');
  const [builderIds, setBuilderIds] = useState<string[]>([]);

  const tier = gymTier(state);
  const list = useMemo(() => EXERCISES.filter((e) =>
    (muscleFilter === 'todos' || e.muscle === muscleFilter) && (zone === 'todas' || e.zone === zone)
  ), [muscleFilter, zone]);

  const activeRoutine = [...PRESET_ROUTINES, ...state.routines].find((r) => r.id === state.activeRoutine);
  const routineDay = activeRoutine ? activeRoutine.days[state.routineDayIdx % activeRoutine.days.length] : null;

  const openExercise = (e: Exercise) => {
    setSelected(e);
    const m = state.muscles[e.muscle];
    setLoad(e.baseLoad === 0 ? 0 : Math.max(5, Math.round(e.baseLoad * (m.strength / 55) / 2.5) * 2.5));
    setPhase('config'); setCurrentSet(1); setQualities([]);
  };

  const finishSet = (q: number) => {
    const qs = [...qualities, q];
    setQualities(qs);
    if (currentSet >= sets) {
      const avgQ = qs.reduce((a, b) => a + b, 0) / qs.length;
      let res: any = null;
      update((s) => {
        res = trainExercise(s, selected!, load, sets, reps, technique, avgQ);
        s.totalWorkouts += doneToday.length === 0 ? 1 : 0;
        s.log.unshift(`${selected!.name}: ${sets}×${reps} con ${load} kg. ${res.qualityLabel}.`);
      });
      const nd = [...doneToday, selected!.id];
      setDoneToday(nd);
      localStorage.setItem('dm-done', JSON.stringify({ day: state.day, ids: nd }));
      if (routineDay && routineDay.exerciseIds.every((id) => nd.includes(id))) {
        update((s) => { s.routineDayIdx += 1; addXp(s, 40); s.log.unshift(`Día de rutina completado: ${routineDay.name}. +40 XP.`); });
        toast('Día de rutina completado +40 XP');
      }
      setResult(res); setPhase('done');
    } else {
      setPhase('rest');
    }
  };

  const cardio = () => {
    if (state.energy < 15) { toast('Energía insuficiente. Come o duerme.'); return; }
    update((s) => {
      s.energy = clamp(s.energy - 15); s.hydration = clamp(s.hydration - 12);
      s.bodyFat = clamp(s.bodyFat - 0.12, 4, 32);
      s.muscles.gemelos.pending += 0.2; s.muscles.abdominales.pending += 0.25;
      addXp(s, 18); s.totalWorkouts += doneToday.length === 0 ? 1 : 0;
      s.log.unshift('Cardio 20 min: -0.12% grasa, core y gemelos estimulados.');
    });
    toast('Cardio completado: -0.12% grasa');
  };

  return (
    <div className="panel">
      <Card title="Rutina activa">
        <div className="row wrap">
          <select value={state.activeRoutine || ''} onChange={(e) => update((s) => { s.activeRoutine = e.target.value || null; s.routineDayIdx = 0; })}>
            <option value="">Sin rutina (libre)</option>
            {PRESET_ROUTINES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            {state.routines.map((r) => <option key={r.id} value={r.id}>{r.name} (tuya)</option>)}
          </select>
        </div>
        {routineDay && (
          <div>
            <p className="hint">Hoy toca: <strong>{routineDay.name}</strong></p>
            <div className="chips">
              {routineDay.exerciseIds.map((id) => {
                const e = EXERCISES.find((x) => x.id === id)!;
                const done = doneToday.includes(id);
                return <button key={id} className={'chip' + (done ? ' chip-done' : '')} onClick={() => openExercise(e)}>{done ? '✓ ' : ''}{e.name}</button>;
              })}
            </div>
          </div>
        )}
        <details>
          <summary>Crear rutina personalizada</summary>
          <input className="input" placeholder="Nombre de tu rutina" value={newRoutineName} onChange={(e) => setNewRoutineName(e.target.value)} />
          <div className="chips">
            {EXERCISES.map((e) => (
              <button key={e.id} className={'chip' + (builderIds.includes(e.id) ? ' chip-on' : '')}
                onClick={() => setBuilderIds(builderIds.includes(e.id) ? builderIds.filter((x) => x !== e.id) : [...builderIds, e.id])}>
                {e.name}
              </button>
            ))}
          </div>
          <button className="btn btn-red" disabled={!newRoutineName || builderIds.length < 2} onClick={() => {
            update((s) => { s.routines.push({ id: 'r' + Date.now(), name: newRoutineName, days: [{ name: 'Día único', exerciseIds: builderIds }] }); s.activeRoutine = 'r' + Date.now(); });
            setNewRoutineName(''); setBuilderIds([]); toast('Rutina guardada y activada');
          }}>Guardar rutina ({builderIds.length} ejercicios)</button>
        </details>
      </Card>

      <Card title="Cardio y condición">
        <p className="hint">20 minutos de cardio: quema grasa, estimula core y gemelos. Cuesta energía e hidratación.</p>
        <button className="btn btn-ghost" onClick={cardio}>Hacer cardio 20 min</button>
      </Card>

      <Card title={`Ejercicios (${list.length}) · Nivel de gimnasio ${tier}`}>
        <div className="row wrap">
          <select value={muscleFilter} onChange={(e) => setMuscleFilter(e.target.value)}>
            <option value="todos">Todos los músculos</option>
            {MUSCLES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select value={zone} onChange={(e) => setZone(e.target.value)}>
            <option value="todas">Todas las zonas</option>
            <option value="pecho">Pecho</option><option value="espalda">Espalda</option><option value="pierna">Pierna</option>
            <option value="brazos">Brazos/Hombro</option><option value="cardio">Cardio/Core</option>
          </select>
        </div>
        <div className="ex-list">
          {list.map((e) => {
            const locked = e.tier > tier;
            const m = state.muscles[e.muscle];
            return (
              <button key={e.id} className="ex-item" disabled={locked} onClick={() => openExercise(e)}>
                <div>
                  <strong>{e.name}</strong>
                  <span>{MUSCLES.find((x) => x.id === e.muscle)?.name}{e.secondary.length ? ' · +' + e.secondary.map((s) => MUSCLES.find((x) => x.id === s)?.name).join(', ') : ''}</span>
                </div>
                <div className="ex-meta">
                  {locked ? <span className="lock">Tier {e.tier} 🔒</span> : <span>Fatiga {Math.round(m.fatigue)}%</span>}
                  <span>Fuerza {Math.round(m.strength)}</span>
                </div>
              </button>
            );
          })}
        </div>
        {tier < 3 && <p className="hint">Los ejercicios con candado requieren mejoras del gimnasio (Tienda → Mejoras).</p>}
      </Card>

      {selected && phase !== 'done' && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <div className="anim-preview">
            <Canvas camera={{ position: [0.6, 0.3, 4.3], fov: 38, near: 0.1, far: 80 }} dpr={[1, 1.5]} gl={{ toneMappingExposure: 1.35 }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
              <color attach="background" args={['#0b0b10']} />
              <ambientLight intensity={0.8} />
              <directionalLight position={[3, 5, 4]} intensity={1.4} />
              <pointLight position={[-3, 2, 2]} intensity={10} color="#c8102e" />
              <group position={[0, -1.02, 0]}>
                {selected.anim === 'press' ? (
                  <group rotation={[0, Math.PI / 2 - 1.35, 0]} scale={[1.32, 1.32, 1.32]} position={[0, -0.1, 0]}>
                    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.62, 0.73]}>
                      <Bodybuilder state={state} mode="exercise" anim={selected.anim} lying />
                    </group>
                    <PressBar />
                  </group>
                ) : (
                  <Bodybuilder state={state} mode={phase === 'set' ? 'exercise' : 'idle'} anim={selected.anim} />
                )}
                {/* Banco y rack para el press banca tumbado */}
                {selected.anim === 'press' && (
                  <group rotation={[0, Math.PI / 2 - 1.35, 0]} scale={[1.32, 1.32, 1.32]} position={[0, -0.1, 0]}>
                    <mesh position={[0, 0.45, -0.45]}><boxGeometry args={[0.42, 0.1, 1.7]} /><meshStandardMaterial color="#8a2432" roughness={0.7} /></mesh>
                    <mesh position={[0, 0.2, 0.05]}><boxGeometry args={[0.36, 0.4, 0.08]} /><meshStandardMaterial color="#9a9aa8" metalness={0.7} roughness={0.4} /></mesh>
                    <mesh position={[0, 0.2, -1.15]}><boxGeometry args={[0.36, 0.4, 0.08]} /><meshStandardMaterial color="#9a9aa8" metalness={0.7} roughness={0.4} /></mesh>
                    {[-0.55, 0.55].map((x) => (
                      <mesh key={x} position={[x, 0.75, -1.28]}><boxGeometry args={[0.09, 1.5, 0.09]} /><meshStandardMaterial color="#b8b8c8" metalness={0.85} roughness={0.3} /></mesh>
                    ))}
                  </group>
                )}

              </group>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.02, 0]}><circleGeometry args={[1.6, 24]} /><meshStandardMaterial color="#15151d" /></mesh>
            </Canvas>
          </div>
          <p className="cue">«{selected.cue}»</p>
          {phase === 'config' && (
            <div>
              <label className="field">Carga: <strong>{load} kg</strong>{selected.baseLoad === 0 ? ' (peso corporal)' : ''}
                <input type="range" min={0} max={Math.max(60, selected.baseLoad * 2.2)} step={2.5} value={load} onChange={(e) => setLoad(Number(e.target.value))} />
              </label>
              <div className="grid2">
                <label className="field">Series
                  <input type="number" min={1} max={8} value={sets} onChange={(e) => setSets(Math.max(1, Math.min(8, Number(e.target.value))))} />
                </label>
                <label className="field">Repeticiones
                  <input type="number" min={3} max={30} value={reps} onChange={(e) => setReps(Math.max(3, Math.min(30, Number(e.target.value))))} />
                </label>
              </div>
              <label className="field">Técnica avanzada
                <select value={technique} onChange={(e) => setTechnique(e.target.value)}>
                  {TECHNIQUES.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.desc}</option>)}
                </select>
              </label>
              <label className="field">Descanso entre series
                <select value={restSec} onChange={(e) => setRestSec(Number(e.target.value))}>
                  <option value={30}>30s (denso)</option><option value={60}>60s</option><option value={90}>90s</option><option value={120}>120s (fuerza)</option>
                </select>
              </label>
              {state.muscles[selected.muscle].fatigue > 80 && <p className="warn">⚠️ Fatiga alta en este músculo: riesgo de sobrecarga. Considera descansar o bajar la carga.</p>}
              {state.energy < 20 && <p className="warn">⚠️ Energía baja: el estímulo se reduce. Come algo antes.</p>}
              <button className="btn btn-red btn-big" onClick={() => { setPhase('set'); setCurrentSet(1); }}>Empezar serie 1 de {sets}</button>
            </div>
          )}
          {phase === 'set' && (
            <div>
              <h4>Serie {currentSet} de {sets} · {reps} reps con {load} kg</h4>
              <TimingBar label="¡REPETICIÓN!" onHit={finishSet} speed={1 + currentSet * 0.06} />
              <p className="hint">Cada serie se puntúa por tu técnica. Al final se aplica el estímulo completo.</p>
            </div>
          )}
          {phase === 'rest' && (
            <Countdown seconds={Math.round(restSec / 6)} label={`Descanso (simulado ${restSec}s). Serie ${currentSet + 1} en camino…`}
              onDone={() => { setCurrentSet(currentSet + 1); setPhase('set'); }} />
          )}
        </Modal>
      )}

      {selected && phase === 'done' && result && (
        <Modal title="Entrenamiento completado" onClose={() => { setSelected(null); setPhase('config'); }}>
          <p><strong>{selected.name}</strong> · {sets}×{reps} · {load} kg</p>
          <Bar label="Estímulo de hipertrofia" value={result.stimulus} max={6} color="#c8102e" right={String(result.stimulus)} />
          <Bar label="Ganancia de fuerza" value={result.strengthGain} max={4} color="#d4af37" right={'+' + result.strengthGain} />
          <Bar label="Fatiga generada" value={result.fatigueGain} max={80} color="#7a5cff" right={'+' + result.fatigueGain + '%'} />
          <p>{result.qualityLabel} · +{result.xp} XP{result.record ? ' · ¡RÉCORD PERSONAL! 🏆' : ''}</p>
          {result.injury && <p className="warn">⚠️ Sobrecarga muscular: 3 días de rendimiento reducido. Prioriza sueño y proteína.</p>}
          <p className="hint">El crecimiento se consolida al dormir: proteína y descanso convierten el estímulo en músculo.</p>
          <button className="btn btn-red btn-big" onClick={() => { setSelected(null); setPhase('config'); }}>Seguir entrenando</button>
        </Modal>
      )}
    </div>
  );
}
