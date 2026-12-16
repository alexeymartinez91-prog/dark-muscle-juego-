import React, { useState } from 'react';
import { useGame } from './game/store';
import { newGame, xpForLevel } from './game/engine';
import { CAREER_STAGES } from './game/types';
import WorldScreen, { Screen } from './ui/WorldScreen';
import TrainPanel from './ui/TrainPanel';
import BodyPanel from './ui/BodyPanel';
import NutritionPanel from './ui/NutritionPanel';
import CareerPanel from './ui/CareerPanel';
import CompetePanel from './ui/CompetePanel';
import ShopPanel from './ui/ShopPanel';
import MissionsPanel from './ui/MissionsPanel';
import CommunityPanel from './ui/CommunityPanel';
import ProfilePanel from './ui/ProfilePanel';
import Creator from './ui/Creator';
import { fmt } from './ui/components';
import { ShareButtons, InstallButton, SocialLinks } from './ui/Launch';

const NAV: { id: Screen; label: string; icon: string }[] = [
  { id: 'mundo', label: 'Mundo', icon: '🌍' },
  { id: 'entrenar', label: 'Entrenar', icon: '🏋️' },
  { id: 'cuerpo', label: 'Cuerpo', icon: '💪' },
  { id: 'nutricion', label: 'Nutrición', icon: '🍗' },
  { id: 'carrera', label: 'Carrera', icon: '📈' },
  { id: 'competir', label: 'Competir', icon: '🏆' },
  { id: 'tienda', label: 'Tienda', icon: '🛒' },
  { id: 'misiones', label: 'Misiones', icon: '🎯' },
  { id: 'comunidad', label: 'Comunidad', icon: '👥' },
  { id: 'perfil', label: 'Perfil', icon: '⚙️' },
];

export default function App() {
  const { state, replace, toasts } = useGame();
  const [screen, setScreen] = useState<Screen>('mundo');
  const [zoneFilter, setZoneFilter] = useState<string | undefined>(undefined);
  const [draftProfile, setDraftProfile] = useState(state.profile);

  const go = (s: Screen, zf?: string) => { setScreen(s); if (zf) setZoneFilter(zf); window.scrollTo(0, 0); };

  if (!state.created) {
    const start = () => replace(newGame(draftProfile));
    const toCreator = () => document.getElementById('creator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return (
      <div className="app">
        <header className="hero">
          <h1>DARK MUSCLE</h1>
          <p className="hero-sub">BODYBUILDING SIMULATOR</p>
          <p className="hero-motto">BUILD YOUR LEGACY</p>
          <p className="hero-hook">De principiante a Leyenda: entrena, come, duerme y compite en un gimnasio 3D. Tu cuerpo cambia con cada decisión.</p>
          <div className="hero-ctas">
            <button className="btn btn-red btn-play" onClick={start}>▶ JUGAR AHORA — GRATIS</button>
            <button className="btn btn-ghost" onClick={toCreator}>Personalizar mi culturista ↓</button>
          </div>
          <div className="feat-row" aria-label="Qué incluye el juego">
            <span className="feat">🌍 Gimnasio 3D explorable</span>
            <span className="feat">🏋️ 44 ejercicios</span>
            <span className="feat">🏆 12 torneos</span>
            <span className="feat">💾 Sin registro · se guarda en tu móvil</span>
          </div>
          <ShareButtons />
          <SocialLinks />
        </header>
        <main className="panel">
          <section className="card" id="creator">
            <h3>Crea tu culturista</h3>
            <p className="hint">Empiezas como principiante en un gimnasio de barrio. Entrena, come, duerme, compite y conviértete en leyenda. Tu cuerpo cambiará con cada decisión.</p>
            <Creator profile={draftProfile} onChange={setDraftProfile} />
            <button className="btn btn-red btn-big" onClick={start}>▶ JUGAR — Empezar mi carrera</button>
          </section>
          <section className="card">
            <h3>Cómo se juega</h3>
            <p><strong>1.</strong> Explora el gimnasio 3D con el joystick y entra en cada zona.</p>
            <p><strong>2.</strong> Entrena: elige ejercicio, carga, series y técnica. Clava el timing para técnica perfecta.</p>
            <p><strong>3.</strong> Come proteína y duerme: el músculo crece durante la noche.</p>
            <p><strong>4.</strong> Practica posing, aplica peak week y compite en las tres categorías.</p>
            <p><strong>5.</strong> Gana reputación, firma patrocinios, compra tu gimnasio y llega a Leyenda.</p>
            <InstallButton />
          </section>
          <section className="card">
            <h3>Reta a tus amigos</h3>
            <p className="hint">Comparte el juego y comparad vuestros físicos con códigos desde la pestaña Comunidad. ¿Quién llega antes a Leyenda?</p>
            <ShareButtons />
          </section>
          <p className="legal-foot">Juego de simulación con fines de entretenimiento. La nutrición y el entrenamiento mostrados son orientativos y no sustituyen el consejo de profesionales sanitarios o deportivos. Solo se representan suplementos legales y prácticas deportivas seguras. · DARK MUSCLE de Alexey (@alexeymbonafau)</p>
        </main>
      </div>
    );
  }

  const xpPct = Math.min(100, (state.xp / xpForLevel(state.level)) * 100);
  const claimable = state.missions.filter((m) => !m.claimed && m.progress >= m.target).length;

  return (
    <div className="app">
      <header className="hud">
        <div className="hud-brand">
          <strong>DARK MUSCLE</strong>
          <span>{state.profile.name} · {CAREER_STAGES[state.careerStage]}</span>
        </div>
        <div className="hud-stats">
          <span title="Monedas">🪙 {fmt(state.coins)}</span>
          <span title="Energía">⚡ {Math.round(state.energy)}%</span>
          <span title="Día">📅 Día {state.day}</span>
          <span title="Reputación">⭐ {Math.round(state.reputation)}</span>
        </div>
        <div className="hud-xp">
          <span>Nv {state.level}</span>
          <div className="bar"><div className="bar-fill" style={{ width: xpPct + '%', background: '#d4af37' }} /></div>
          <span>{state.xp}/{xpForLevel(state.level)}</span>
        </div>
      </header>

      <main className="main">
        {screen === 'mundo' && <WorldScreen go={go} />}
        {screen === 'entrenar' && <TrainPanel zoneFilter={zoneFilter} />}
        {screen === 'cuerpo' && <BodyPanel />}
        {screen === 'nutricion' && <NutritionPanel />}
        {screen === 'carrera' && <CareerPanel />}
        {screen === 'competir' && <CompetePanel />}
        {screen === 'tienda' && <ShopPanel />}
        {screen === 'misiones' && <MissionsPanel />}
        {screen === 'comunidad' && <CommunityPanel />}
        {screen === 'perfil' && <ProfilePanel />}
      </main>

      <nav className="nav">
        {NAV.map((n) => (
          <button key={n.id} className={'nav-btn' + (screen === n.id ? ' nav-on' : '')} onClick={() => go(n.id)}>
            <span className="nav-icon">{n.icon}{n.id === 'misiones' && claimable > 0 ? <em className="badge">{claimable}</em> : null}</span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>

      <div className="toasts">
        {toasts.map((t) => <div key={t.id} className="toast">{t.msg}</div>)}
      </div>
    </div>
  );
}
