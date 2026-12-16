import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGame } from '../game/store';
import { POSES } from '../game/data';
import type { Competition } from '../game/types';
import { availableCompetitions, runCompetition, physiqueScore, conditionScore, symmetry, avgSize } from '../game/engine';
import Bodybuilder from '../three/Bodybuilder';
import { Bar, Card, TimingBar, Modal } from './components';
import { ShareButtons } from './Launch';

const CAT_NAME = { classic: 'Classic Physique', mens: 'Men’s Physique', bodybuilding: 'Bodybuilding' } as const;
const MANDATORY = ['doble-biceps', 'dorsal-frontal', 'pecho-lateral', 'doble-biceps-espalda', 'triceps-lateral', 'abdominales-pierna'];

export default function CompetePanel() {
  const { state, update, toast } = useGame();
  const [catFilter, setCatFilter] = useState<string>('todas');
  const [active, setActive] = useState<Competition | null>(null);
  const [poseIdx, setPoseIdx] = useState(0);
  const [qualities, setQualities] = useState<number[]>([]);
  const [result, setResult] = useState<any>(null);

  const comps = availableCompetitions(state).filter((c) => catFilter === 'todas' || c.category === catFilter);
  const currentPose = POSES.find((p) => p.id === MANDATORY[poseIdx]) || POSES[0];

  const enter = (c: Competition) => {
    if (state.coins < c.entry) { toast('Monedas insuficientes para la inscripción'); return; }
    if (state.energy < 20) { toast('Energía insuficiente: descansa antes de competir'); return; }
    update((s) => { s.coins -= c.entry; });
    setActive(c); setPoseIdx(0); setQualities([]); setResult(null);
  };

  const hitPose = (q: number) => {
    const qs = [...qualities, q];
    setQualities(qs);
    if (poseIdx + 1 >= MANDATORY.length) {
      const avg = qs.reduce((a, b) => a + b, 0) / qs.length;
      let res: any = null;
      update((s) => { res = runCompetition(s, active!, avg); });
      setResult(res);
    } else {
      setPoseIdx(poseIdx + 1);
    }
  };

  return (
    <div className="panel">
      <Card title="Tu estado de competición">
        <div className="stat-grid">
          <div className="stat"><span>Tamaño</span><strong>{avgSize(state).toFixed(1)}</strong></div>
          <div className="stat"><span>Simetría</span><strong>{Math.round(symmetry(state))}</strong></div>
          <div className="stat"><span>Condición</span><strong>{Math.round(conditionScore(state))}</strong></div>
          <div className="stat"><span>Posing</span><strong>{Math.round(state.posing)}</strong></div>
        </div>
        <div className="grid3">
          {(['bodybuilding', 'classic', 'mens'] as const).map((c) => (
            <div key={c} className="stat"><span>{CAT_NAME[c]}</span><strong>{physiqueScore(state, c)}</strong></div>
          ))}
        </div>
        <p className="hint">Los jueces puntúan tamaño, simetría, condición y posing según la categoría. Classic premia la línea; Men’s, el abdomen y la condición; Bodybuilding, la masa total. Aplica peak week (Cuerpo) antes de competir.</p>
      </Card>

      <Card title="Competiciones">
        <div className="row wrap">
          {['todas', 'classic', 'mens', 'bodybuilding'].map((c) => (
            <button key={c} className={'chip' + (catFilter === c ? ' chip-on' : '')} onClick={() => setCatFilter(c)}>
              {c === 'todas' ? 'Todas' : CAT_NAME[c as keyof typeof CAT_NAME]}
            </button>
          ))}
        </div>
        <div className="ex-list">
          {comps.map((c) => {
            const best = state.compHistory.filter((h) => h.compId === c.id).sort((a, b) => a.place - b.place)[0];
            return (
              <div key={c.id} className="ex-item static">
                <div>
                  <strong>{c.name}</strong>
                  <span>{CAT_NAME[c.category]} · {c.city} · Nivel rival {c.rivalPower} · Inscripción {c.entry} 🪙 · Premios {c.prize.join('/')}</span>
                  {best && <span>Tu mejor puesto: {best.place}º ({best.score} pts)</span>}
                </div>
                <button className="btn btn-red btn-small" disabled={c.locked} onClick={() => enter(c)}>
                  {c.locked ? `Rep ${c.minRep} 🔒` : 'Competir'}
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Trofeos y palmarés">
        {state.trophies.length === 0 ? <p className="hint">Aún sin trofeos. Tu primera tarima te espera.</p> : (
          <div className="ex-list">
            {[...state.trophies].reverse().map((t, i) => (
              <div key={i} className="ex-item static">
                <div><strong>{t.place === 1 ? '🥇' : t.place === 2 ? '🥈' : '🥉'} {t.name}</strong><span>{CAT_NAME[t.category]} · Día {t.day}</span></div>
                <span className="ok">{t.place}º</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {active && !result && (
        <Modal title={`${active.name} — Presentación`} onClose={() => {}}>
          <div className="anim-preview tall">
            <Canvas camera={{ position: [0.6, 0.3, 4.3], fov: 38, near: 0.1, far: 80 }} dpr={[1, 1.5]} gl={{ toneMappingExposure: 1.35 }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
              <color attach="background" args={['#0b0b10']} />
              <ambientLight intensity={0.7} />
              <spotLight position={[0, 5, 3]} angle={0.5} intensity={120} color="#ffe9a8" />
              <pointLight position={[-3, 2, 2]} intensity={12} color="#c8102e" />
              <group position={[0, -1.02, 0]}><Bodybuilder state={state} mode="pose" poseJoints={currentPose.joints} /></group>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.02, 0]}><circleGeometry args={[1.8, 24]} /><meshStandardMaterial color="#1a1a22" /></mesh>
            </Canvas>
          </div>
          <h4>Pose obligatoria {poseIdx + 1}/{MANDATORY.length}: {currentPose.name}</h4>
          <p className="hint">{currentPose.desc} Los jueces observan: clava la pose en la zona dorada.</p>
          <TimingBar label="¡POSE!" onHit={hitPose} speed={1 + active.tier * 0.08} />
          <div className="row">
            {qualities.map((q, i) => <span key={i} className="chip chip-on">{Math.round(q * 100)}</span>)}
          </div>
        </Modal>
      )}

      {active && result && (
        <Modal title="Veredicto de los jueces" onClose={() => { setActive(null); setResult(null); }}>
          <div className="result-place">{result.place === 1 ? '🏆 ¡CAMPEÓN!' : `Puesto ${result.place}`}</div>
          <p>Tu puntuación: <strong>{result.score}</strong> · Jueces: {result.judgeScores.join(' · ')}</p>
          <Bar label="Premio" value={result.prize} max={Math.max(1, active.prize[0])} color="#d4af37" right={`+${result.prize} 🪙`} />
          <p>+{result.repGain} reputación · +{result.followersGain} seguidores</p>
          <h4>Clasificación</h4>
          <div className="ex-list">
            {result.standings.map((st: any, i: number) => (
              <div key={i} className={'ex-item static' + (st.isPlayer ? ' standing-you' : '')}>
                <div><strong>{i + 1}. {st.name}</strong></div>
                <span>{st.score} pts</span>
              </div>
            ))}
          </div>
          <p className="hint" style={{ textAlign: 'center' }}>Presume de resultado: reta a tus amigos a superarte.</p>
          <ShareButtons compact text={result.place === 1
            ? `🏆 ¡CAMPEÓN en DARK MUSCLE: BODYBUILDING SIMULATOR! He ganado ${active.name} con ${result.score} pts. ¿Puedes superarme? Juega gratis:`
            : `🏋️ Puesto ${result.place} en ${active.name} (DARK MUSCLE: BODYBUILDING SIMULATOR) con ${result.score} pts. ¿Puedes superarme? Juega gratis:`} />
          <button className="btn btn-red btn-big" onClick={() => { setActive(null); setResult(null); }}>Volver al gimnasio</button>
        </Modal>
      )}
    </div>
  );
}
