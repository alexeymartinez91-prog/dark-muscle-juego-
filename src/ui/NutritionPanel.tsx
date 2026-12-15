import React, { useState } from 'react';
import { useGame } from '../game/store';
import { MEALS, SUPPLEMENTS } from '../game/data';
import { eatMeal, sleepDay, proteinTarget, kcalTarget, clamp } from '../game/engine';
import { Bar, Card, Modal } from './components';

export default function NutritionPanel() {
  const { state, update, toast } = useGame();
  const [hours, setHours] = useState(8);
  const [report, setReport] = useState<string[] | null>(null);

  const buyMeal = (id: string) => {
    const meal = MEALS.find((m) => m.id === id)!;
    if (state.coins < meal.price) { toast('Monedas insuficientes'); return; }
    update((s) => { s.coins -= meal.price; eatMeal(s, meal); s.log.unshift(`${meal.name}: +${meal.protein}g proteína.`); });
    toast(`Comida registrada: ${meal.name}`);
  };
  const useSupp = (id: string) => {
    if ((state.supplements[id] || 0) <= 0) { toast('Sin stock: compra en la Tienda'); return; }
    if (state.activeSupps.includes(id)) { toast('Ya está activo hoy'); return; }
    update((s) => {
      s.supplements[id] -= 1; s.activeSupps.push(id);
      if (id === 'proteina') { s.proteinToday += 35; s.kcalToday += 130; }
      if (id === 'preentreno') s.energy = clamp(s.energy + 15);
      if (id === 'electrolitos') s.hydration = clamp(s.hydration + 25);
      s.log.unshift(`Suplemento usado: ${SUPPLEMENTS.find((x) => x.id === id)?.name}.`);
    });
    toast('Suplemento activo');
  };
  const drink = () => update((s) => { s.hydration = clamp(s.hydration + 20); });
  const sleep = () => {
    let rep: string[] = [];
    update((s) => { rep = sleepDay(s, hours); });
    setReport(rep);
  };

  return (
    <div className="panel">
      <Card title="Nutrición de hoy">
        <Bar label="Calorías" value={state.kcalToday} max={kcalTarget(state)} color="#d4af37" right={`${state.kcalToday} / ${kcalTarget(state)} kcal`} />
        <Bar label="Proteína" value={state.proteinToday} max={proteinTarget(state)} color="#c8102e" right={`${state.proteinToday} / ${proteinTarget(state)} g`} />
        <Bar label="Energía" value={state.energy} color="#2ecc71" right={Math.round(state.energy) + '%'} />
        <Bar label="Hidratación" value={state.hydration} color="#1e90ff" right={Math.round(state.hydration) + '%'} />
        <p className="hint">Objetivo: {state.goal}. La proteína y el sueño convierten el entrenamiento en músculo al dormir.</p>
        <button className="btn btn-ghost" onClick={drink}>Beber agua (+20 hidratación)</button>
      </Card>

      <Card title="Comidas">
        <div className="ex-list">
          {MEALS.map((m) => (
            <button key={m.id} className="ex-item" onClick={() => buyMeal(m.id)}>
              <div><strong>{m.icon} {m.name}</strong><span>{m.kcal} kcal · P{m.protein} C{m.carbs} G{m.fat}</span></div>
              <div className="ex-meta"><span>{m.price} 🪙</span></div>
            </button>
          ))}
        </div>
      </Card>

      <Card title="Suplementos (stock)">
        <div className="ex-list">
          {SUPPLEMENTS.map((sup) => (
            <div key={sup.id} className="ex-item static">
              <div><strong>{sup.name}</strong><span>{sup.effect} · Stock: {state.supplements[sup.id] || 0}{state.activeSupps.includes(sup.id) ? ' · ACTIVO' : ''}</span></div>
              <button className="btn btn-ghost btn-small" onClick={() => useSupp(sup.id)}>Usar</button>
            </div>
          ))}
        </div>
        <p className="hint">Compra más en la Tienda. Solo suplementación legal y con evidencia: sin sustancias prohibidas.</p>
      </Card>

      <Card title="Descanso y nuevo día">
        <label className="field">Horas de sueño: <strong>{hours}h</strong>
          <input type="range" min={5} max={10} step={0.5} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
        </label>
        <p className="hint">Dormir consolida el crecimiento, reduce la fatiga, ajusta tu grasa según lo comido y avanza al día {state.day + 1}. Cada 7 días: balance semanal. Cada 28: nueva temporada.</p>
        <button className="btn btn-red btn-big" onClick={sleep}>Dormir y avanzar al día {state.day + 1}</button>
      </Card>

      {report && (
        <Modal title="Resumen de la noche" onClose={() => setReport(null)}>
          {report.map((r, i) => <p key={i}>• {r}</p>)}
          <button className="btn btn-red btn-big" onClick={() => setReport(null)}>A por el día {state.day}</button>
        </Modal>
      )}
    </div>
  );
}
