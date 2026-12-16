import React, { useState } from 'react';
import { useGame } from '../game/store';
import { leaderboard, exportProfileCode, importProfileCode, physiqueScore, clamp, addXp } from '../game/engine';
import { Bar, Card } from './components';
import { GAME_URL } from './Launch';

export default function CommunityPanel() {
  const { state, update, toast } = useGame();
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const board = leaderboard(state);
  const myCode = exportProfileCode(state);
  const challengeTarget = 500;
  const challengePct = Math.min(100, (state.communityProgress / challengeTarget) * 100);

  const doImport = () => {
    const p = importProfileCode(code);
    if (!p) { toast('Código no válido'); return; }
    update((s) => { s.importedProfiles.push(p); s.log.unshift(`Perfil importado: ${p.name} (${p.score} pts).`); });
    setCode(''); toast(`Perfil de ${p.name} añadido a la clasificación`);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(myCode); setCopied(true); toast('Código copiado'); }
    catch { toast('Copia el código manualmente'); }
  };
  const challengeText = `💪 Te reto en DARK MUSCLE: BODYBUILDING SIMULATOR. Mi físico vale ${physiqueScore(state)} pts. Juega gratis, importa mi código en Comunidad y supérame: ${GAME_URL}\nMi código: ${myCode}`;
  const challengeWa = `https://wa.me/?text=${encodeURIComponent(challengeText)}`;
  const challengeShare = async () => {
    const nav = navigator as any;
    if (nav.share) {
      try { await nav.share({ title: 'DARK MUSCLE: BODYBUILDING SIMULATOR', text: challengeText, url: GAME_URL }); return; }
      catch { /* cancelado: se ofrece copiar */ }
    }
    try { await navigator.clipboard.writeText(challengeText); toast('Reto copiado: pégalo donde quieras'); }
    catch { toast('Copia el código manualmente'); }
  };
  const contribute = () => {
    update((s) => { s.communityProgress += 25; addXp(s, 10); });
    toast('Aporte registrado al reto comunitario');
  };
  const claimChallenge = () => {
    update((s) => { s.communityProgress = 0; s.coins += 300; s.followers += 150; });
    toast('Reto comunitario completado: +300 🪙 y +150 seguidores');
  };

  return (
    <div className="panel">
      <Card title="Clasificación de físicos">
        <div className="ex-list">
          {board.map((r, i) => (
            <div key={i} className={'ex-item static' + (r.isPlayer ? ' standing-you' : '')}>
              <div><strong>{i + 1}. {r.name}</strong></div>
              <span>{r.score} pts</span>
            </div>
          ))}
        </div>
        <p className="hint">Liga local con rivales de la IA e perfiles importados. Tu puntuación actual: {physiqueScore(state)}.</p>
      </Card>

      <Card title="Comparar físicos con amigos">
        <p className="hint">Comparte tu código de físico: quien lo importe verá tu puntuación en su clasificación. Sin servidores: el código viaja contigo.</p>
        <textarea className="input code" readOnly value={myCode} rows={3} />
        <div className="share-row">
          <button className="btn btn-gold" onClick={copy}>{copied ? 'Copiado ✓' : 'Copiar mi código'}</button>
          <a className="btn btn-wa" href={challengeWa} target="_blank" rel="noopener noreferrer">Retar por WhatsApp</a>
          <button className="btn btn-red" onClick={challengeShare}>↗ Compartir reto</button>
        </div>
        <textarea className="input code" placeholder="Pega aquí el código de un amigo…" value={code} onChange={(e) => setCode(e.target.value)} rows={3} />
        <button className="btn btn-red" onClick={doImport}>Importar perfil</button>
        {state.importedProfiles.length > 0 && (
          <div className="ex-list">
            {state.importedProfiles.map((p, i) => (
              <div key={i} className="ex-item static">
                <div><strong>{p.name}</strong><span>Tamaño {p.size} · Grasa {p.bf}%</span></div>
                <span>{p.score} pts {p.score > physiqueScore(state) ? '(te supera)' : '(le superas)'}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Reto comunitario semanal">
        <p>La comunidad DARK MUSCLE suma <strong>500 puntos de entrenamiento</strong> esta semana. Tus entrenos y aportes hacen avanzar el marcador junto a la IA de la liga.</p>
        <Bar label="Progreso comunitario" value={state.communityProgress} max={challengeTarget} color="#7a5cff" right={`${Math.round(state.communityProgress)}/${challengeTarget}`} />
        {challengePct >= 100
          ? <button className="btn btn-gold btn-big" onClick={claimChallenge}>Reclamar recompensa comunitaria</button>
          : <button className="btn btn-ghost" onClick={contribute}>Aportar sesión al reto (+25)</button>}
      </Card>

      <Card title="Online real: arquitectura preparada">
        <p>Este juego funciona completo sin servidor: liga local, códigos de físico y retos simulados con IA. El multijugador online real (cuentas, clasificaciones globales en vivo, visitas a gimnasios de otros jugadores y competiciones online) requiere un backend.</p>
        <p>La arquitectura está diseñada y documentada en el repositorio (<strong>docs-src/ONLINE.md</strong>): esquema de base de datos (perfiles, físicos, clasificaciones, retos), API y flujo de sincronización listos para conectar Supabase o un servidor propio sin reescribir el juego.</p>
        <p className="hint">Dependencia externa: proyecto Supabase (gratuito) o servidor Node con PostgreSQL. Hasta conectarlo, ninguna función online promete datos de jugadores reales.</p>
      </Card>
    </div>
  );
}
