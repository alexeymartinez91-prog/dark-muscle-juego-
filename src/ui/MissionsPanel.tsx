import React from 'react';
import { useGame } from '../game/store';
import { ACHIEVEMENTS, TALENTS } from '../game/data';
import { addXp, xpForLevel } from '../game/engine';
import { Bar, Card, fmt } from './components';

const SEASON_REWARDS = [
  { points: 50, coins: 100, label: 'Pack de energía' },
  { points: 150, coins: 250, label: 'Fondo de tarima' },
  { points: 300, coins: 500, label: 'Kit de competición' },
  { points: 500, coins: 1000, label: 'Trofeo de temporada' },
  { points: 800, coins: 2000, label: 'Corona DARK MUSCLE' },
];

export default function MissionsPanel() {
  const { state, update, toast } = useGame();

  const claim = (id: string) => {
    update((s) => {
      const m = s.missions.find((x) => x.id === id);
      if (m && !m.claimed && m.progress >= m.target) {
        m.claimed = true; s.coins += m.rewardCoins; addXp(s, m.rewardXp); s.seasonPoints += m.kind === 'weekly' ? 25 : 10;
      }
    });
    toast('Recompensa reclamada');
  };
  const unlockTalent = (id: string, cost: number) => {
    update((s) => { s.talentPoints -= cost; s.talents.push(id); s.log.unshift(`Talento desbloqueado: ${TALENTS.find((t) => t.id === id)?.name}.`); });
    toast('Talento desbloqueado');
  };
  const claimSeason = (idx: number) => {
    const r = SEASON_REWARDS[idx];
    update((s) => { s.seasonRewardsClaimed.push(idx); s.coins += r.coins; addXp(s, 40); });
    toast(`Recompensa de temporada: ${r.label} +${r.coins} 🪙`);
  };

  const renderMissions = (kind: 'daily' | 'weekly') => (
    <div className="ex-list">
      {state.missions.filter((m) => m.kind === kind).map((m) => (
        <div key={m.id} className="mission">
          <Bar label={m.label} value={m.progress} max={m.target} color={m.claimed ? '#2ecc71' : '#c8102e'} right={`${Math.min(m.progress, m.target)}/${m.target}`} />
          <div className="row between">
            <span className="hint">+{m.rewardCoins} 🪙 · +{m.rewardXp} XP</span>
            {m.claimed ? <span className="ok">RECLAMADA</span> : <button className="btn btn-gold btn-small" disabled={m.progress < m.target} onClick={() => claim(m.id)}>Reclamar</button>}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="panel">
      <Card title="Progreso">
        <Bar label={`Nivel ${state.level}`} value={state.xp} max={xpForLevel(state.level)} color="#d4af37" right={`${state.xp}/${xpForLevel(state.level)} XP`} />
        <div className="stat-grid">
          <div className="stat"><span>Puntos de talento</span><strong>{state.talentPoints}</strong></div>
          <div className="stat"><span>Racha</span><strong>{state.streak} días</strong></div>
          <div className="stat"><span>Temporada</span><strong>{state.season} · día {state.seasonDay}/28</strong></div>
          <div className="stat"><span>Puntos temp.</span><strong>{state.seasonPoints}</strong></div>
        </div>
      </Card>

      <Card title="Misiones diarias">{renderMissions('daily')}</Card>
      <Card title="Misiones semanales">{renderMissions('weekly')}</Card>

      <Card title={`Temporada ${state.season} — recompensas gratuitas`}>
        <Bar label="Puntos de temporada" value={state.seasonPoints} max={800} color="#7a5cff" right={String(state.seasonPoints)} />
        <div className="ex-list">
          {SEASON_REWARDS.map((r, i) => {
            const claimed = state.seasonRewardsClaimed.includes(i);
            const ok = state.seasonPoints >= r.points;
            return (
              <div key={i} className="ex-item static">
                <div><strong>{r.label}</strong><span>{r.points} puntos · +{r.coins} 🪙</span></div>
                {claimed ? <span className="ok">RECLAMADA</span> : <button className="btn btn-gold btn-small" disabled={!ok} onClick={() => claimSeason(i)}>Reclamar</button>}
              </div>
            );
          })}
        </div>
        <p className="hint">Sin pases de pago: todo se gana jugando. Los puntos llegan de misiones y competiciones.</p>
      </Card>

      <Card title="Árbol de progresión">
        {(['hipertrofia', 'fuerza', 'escena'] as const).map((branch) => (
          <div key={branch}>
            <h4>{branch === 'hipertrofia' ? 'Hipertrofia' : branch === 'fuerza' ? 'Fuerza' : 'Escena'}</h4>
            <div className="ex-list">
              {TALENTS.filter((t) => t.branch === branch).map((t) => {
                const owned = state.talents.includes(t.id);
                const reqOk = !t.requires || state.talents.includes(t.requires);
                const can = !owned && reqOk && state.talentPoints >= t.cost;
                return (
                  <div key={t.id} className="ex-item static">
                    <div><strong>{t.name}</strong><span>{t.desc}{t.requires && !reqOk ? ` · Requiere ${TALENTS.find((x) => x.id === t.requires)?.name}` : ''}</span></div>
                    {owned ? <span className="ok">ACTIVO</span> : <button className="btn btn-ghost btn-small" disabled={!can} onClick={() => unlockTalent(t.id, t.cost)}>{t.cost} pts</button>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </Card>

      <Card title={`Logros (${state.achievements.length}/${ACHIEVEMENTS.length})`}>
        <div className="ach-grid">
          {ACHIEVEMENTS.map((a) => {
            const got = state.achievements.includes(a.id);
            return (
              <div key={a.id} className={'ach' + (got ? ' ach-on' : '')}>
                <span className="ach-icon">{got ? a.icon : '🔒'}</span>
                <strong>{a.name}</strong>
                <span>{a.desc}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Colecciones">
        <p>Trofeos: {state.trophies.length} · Equipamiento: {state.gear.length}/12 · Logros: {state.achievements.length}/{ACHIEVEMENTS.length} · Monedas acumuladas en cartera: {fmt(state.coins)} 🪙</p>
      </Card>
    </div>
  );
}
