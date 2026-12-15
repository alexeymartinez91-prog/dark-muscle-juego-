import React, { useState } from 'react';
import { useGame } from '../game/store';
import { SUPPLEMENTS, GEAR, UPGRADES } from '../game/data';
import { gymTier } from '../game/engine';
import { Card } from './components';

export default function ShopPanel() {
  const { state, update, toast } = useGame();
  const [tab, setTab] = useState<'supps' | 'gear' | 'upgrades'>('supps');

  const buySupp = (id: string, price: number) => {
    if (state.coins < price) { toast('Monedas insuficientes'); return; }
    update((s) => { s.coins -= price; s.supplements[id] = (s.supplements[id] || 0) + 1; });
    toast('Suplemento comprado');
  };
  const buyGear = (id: string, price: number) => {
    if (state.gear.includes(id)) return;
    if (state.coins < price) { toast('Monedas insuficientes'); return; }
    update((s) => { s.coins -= price; s.gear.push(id); s.log.unshift(`Equipamiento adquirido: ${GEAR.find((g) => g.id === id)?.name}.`); });
    toast('Equipamiento equipado');
  };
  const buyUpgrade = (id: string, price: number) => {
    if (state.upgrades.includes(id)) return;
    if (state.coins < price) { toast('Monedas insuficientes'); return; }
    update((s) => { s.coins -= price; s.upgrades.push(id); s.log.unshift(`Mejora instalada: ${UPGRADES.find((u) => u.id === id)?.name}.`); });
    toast('Mejora instalada en tu gimnasio');
  };

  return (
    <div className="panel">
      <Card title="Tienda deportiva">
        <div className="row wrap">
          <button className={'chip' + (tab === 'supps' ? ' chip-on' : '')} onClick={() => setTab('supps')}>Suplementos</button>
          <button className={'chip' + (tab === 'gear' ? ' chip-on' : '')} onClick={() => setTab('gear')}>Equipamiento</button>
          <button className={'chip' + (tab === 'upgrades' ? ' chip-on' : '')} onClick={() => setTab('upgrades')}>Mejoras del gimnasio</button>
        </div>
        <p className="hint">Saldo: {state.coins} 🪙 · Nivel de gimnasio: {gymTier(state)} · Todo el dinero es del juego: sin compras reales.</p>
      </Card>

      {tab === 'supps' && (
        <Card title="Suplementos">
          <div className="ex-list">
            {SUPPLEMENTS.map((s) => (
              <div key={s.id} className="ex-item static">
                <div><strong>{s.name}</strong><span>{s.desc} {s.effect} · Stock {state.supplements[s.id] || 0}</span></div>
                <button className="btn btn-ghost btn-small" onClick={() => buySupp(s.id, s.price)}>{s.price} 🪙</button>
              </div>
            ))}
          </div>
        </Card>
      )}
      {tab === 'gear' && (
        <Card title="Equipamiento y colección">
          <div className="ex-list">
            {GEAR.map((g) => {
              const owned = state.gear.includes(g.id);
              return (
                <div key={g.id} className="ex-item static">
                  <div><strong>{g.name}</strong><span>{g.bonus}</span></div>
                  {owned ? <span className="ok">EN TU COLECCIÓN</span> : <button className="btn btn-ghost btn-small" onClick={() => buyGear(g.id, g.price)}>{g.price} 🪙</button>}
                </div>
              );
            })}
          </div>
          <p className="hint">Colección: {state.gear.length}/{GEAR.length} piezas.</p>
        </Card>
      )}
      {tab === 'upgrades' && (
        <Card title="Mejoras del gimnasio">
          <div className="ex-list">
            {UPGRADES.map((u) => {
              const owned = state.upgrades.includes(u.id);
              return (
                <div key={u.id} className="ex-item static">
                  <div><strong>{u.name}</strong><span>{u.desc}</span></div>
                  {owned ? <span className="ok">INSTALADA</span> : <button className="btn btn-ghost btn-small" onClick={() => buyUpgrade(u.id, u.price)}>{u.price} 🪙</button>}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
