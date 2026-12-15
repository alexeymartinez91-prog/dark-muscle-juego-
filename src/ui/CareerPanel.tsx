import React, { useState } from 'react';
import { useGame } from '../game/store';
import { STORY, RIVALS, SPONSORS, COACHES } from '../game/data';
import { CAREER_STAGES } from '../game/types';
import { physiqueScore, clamp, addXp } from '../game/engine';
import { Bar, Card, Modal, fmt } from './components';

export default function CareerPanel() {
  const { state, update, toast } = useGame();
  const [storyResult, setStoryResult] = useState<string | null>(null);
  const chapter = STORY[state.storyIdx];
  const stage = state.careerStage;

  const chooseStory = (idx: number) => {
    const c = chapter.choices[idx];
    update((s) => {
      s.reputation = clamp(s.reputation + c.rep); s.coins += c.coins; s.morale = clamp(s.morale + c.morale);
      s.storyDone.push(chapter.id); s.storyIdx += 1; addXp(s, 35);
      s.log.unshift(`${chapter.title}: ${c.label}.`);
    });
    setStoryResult(c.result);
  };

  const publishContent = () => {
    if (state.energy < 10) { toast('Energía insuficiente para grabar contenido'); return; }
    let gain = 0;
    update((s) => {
      s.energy = clamp(s.energy - 10);
      gain = Math.round((30 + Math.random() * 90) * (1 + s.reputation / 50) * (s.talents.includes('t-carisma') ? 1.2 : 1) * (s.gear.includes('sudadera-dm') ? 1.08 : 1) * (s.upgrades.includes('iluminacion') ? 1.1 : 1));
      s.followers += gain;
      if (Math.random() < 0.3) { s.coins += 25; s.log.unshift('Un seguidor compró tu merch: +25 monedas.'); }
      addXp(s, 12);
    });
    toast(`Contenido publicado: +${gain} seguidores`);
  };

  const signSponsor = (id: string) => {
    update((s) => { s.sponsors.push(id); s.log.unshift(`Patrocinio firmado: ${SPONSORS.find((x) => x.id === id)?.name}.`); });
    toast('Patrocinio firmado');
  };
  const hireCoach = (id: string | null) => {
    update((s) => { s.coachId = id; s.log.unshift(id ? `Entrenador contratado: ${COACHES.find((c) => c.id === id)?.name}.` : 'Entrenador despedido.'); });
    toast(id ? 'Entrenador contratado' : 'Sin entrenador');
  };
  const buyGym = () => {
    if (state.coins < 5000) { toast('Necesitas 5000 monedas'); return; }
    update((s) => { s.coins -= 5000; s.ownGym = true; s.gymLevel = 1; s.log.unshift('¡Has comprado tu propio gimnasio DARK MUSCLE!'); });
    toast('Gimnasio propio desbloqueado');
  };
  const upgradeGym = () => {
    const cost = 2000 * state.gymLevel;
    if (state.coins < cost) { toast(`Necesitas ${cost} monedas`); return; }
    update((s) => { s.coins -= cost; s.gymLevel += 1; });
    toast('Gimnasio mejorado');
  };

  return (
    <div className="panel">
      <Card title="Carrera deportiva">
        <div className="stage-track">
          {CAREER_STAGES.map((st, i) => (
            <div key={st} className={'stage' + (i === stage ? ' stage-on' : i < stage ? ' stage-done' : '')}>{st}</div>
          ))}
        </div>
        <Bar label="Reputación" value={state.reputation} color="#d4af37" right={Math.round(state.reputation) + '/100'} />
        <Bar label="Moral" value={state.morale} color="#2ecc71" right={Math.round(state.morale) + '/100'} />
        <div className="stat-grid">
          <div className="stat"><span>Puntuación físico</span><strong>{physiqueScore(state)}</strong></div>
          <div className="stat"><span>Seguidores</span><strong>{fmt(state.followers)}</strong></div>
          <div className="stat"><span>Victorias</span><strong>{state.trophies.filter((t) => t.place === 1).length}</strong></div>
          <div className="stat"><span>Podios</span><strong>{state.trophies.length}</strong></div>
        </div>
        <button className="btn btn-gold" onClick={publishContent}>Publicar contenido (10 energía)</button>
        <p className="hint">Sube de etapa ganando competiciones y mejorando tu puntuación de físico. La reputación desbloquea torneos y patrocinios.</p>
      </Card>

      <Card title="Modo historia">
        {chapter ? (
          <div>
            <h4>{chapter.title}</h4>
            <p>{chapter.text}</p>
            {chapter.choices.map((c, i) => (
              <button key={i} className="btn btn-ghost btn-block" onClick={() => chooseStory(i)}>{c.label}</button>
            ))}
          </div>
        ) : <p>Has completado la historia principal. La leyenda continúa en cada competición.</p>}
        <p className="hint">Capítulos completados: {state.storyDone.length}/{STORY.length}</p>
      </Card>

      <Card title="Rivales">
        <div className="ex-list">
          {RIVALS.map((r) => {
            const diff = physiqueScore(state, r.category) - r.power;
            return (
              <div key={r.id} className="ex-item static">
                <div><strong style={{ color: r.color }}>{r.name}</strong><span>{r.bio}</span></div>
                <div className="ex-meta"><span>Poder {r.power}</span><span>{diff >= 0 ? `Le superas +${diff.toFixed(0)}` : `Te supera ${Math.abs(diff).toFixed(0)}`}</span></div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Patrocinadores">
        <div className="ex-list">
          {SPONSORS.map((sp) => {
            const signed = state.sponsors.includes(sp.id);
            const ok = state.reputation >= sp.minRep && state.followers >= sp.minFollowers;
            return (
              <div key={sp.id} className="ex-item static">
                <div><strong>{sp.name}</strong><span>{sp.desc} · {sp.weekly} 🪙/semana · Requiere rep {sp.minRep} y {fmt(sp.minFollowers)} seguidores</span></div>
                {signed ? <span className="ok">ACTIVO</span> : <button className="btn btn-ghost btn-small" disabled={!ok} onClick={() => signSponsor(sp.id)}>{ok ? 'Firmar' : 'Bloqueado'}</button>}
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Entrenadores">
        <div className="ex-list">
          {COACHES.map((c) => (
            <div key={c.id} className="ex-item static">
              <div><strong>{c.name}</strong><span>{c.desc} · {c.weekly} 🪙/semana</span></div>
              {state.coachId === c.id
                ? <button className="btn btn-ghost btn-small" onClick={() => hireCoach(null)}>Despedir</button>
                : <button className="btn btn-ghost btn-small" onClick={() => hireCoach(c.id)}>Contratar</button>}
            </div>
          ))}
        </div>
        <p className="hint">El coste semanal se descuenta cada 7 días junto a los ingresos de patrocinios.</p>
      </Card>

      <Card title="Tu gimnasio">
        {!state.ownGym ? (
          <div>
            <p>Compra tu propio gimnasio DARK MUSCLE por 5000 🪙: ingresos semanales pasivos y tu nombre en la puerta.</p>
            <button className="btn btn-red" onClick={buyGym}>Comprar gimnasio (5000 🪙)</button>
          </div>
        ) : (
          <div>
            <p>Gimnasio nivel {state.gymLevel}: genera {150 + state.gymLevel * 220} 🪙/semana.</p>
            <button className="btn btn-gold" onClick={upgradeGym}>Mejorar gimnasio ({2000 * state.gymLevel} 🪙)</button>
          </div>
        )}
      </Card>

      {storyResult && (
        <Modal title="Consecuencia" onClose={() => setStoryResult(null)}>
          <p>{storyResult}</p>
          <button className="btn btn-red btn-big" onClick={() => setStoryResult(null)}>Continuar</button>
        </Modal>
      )}
    </div>
  );
}
