import React, { useEffect, useState } from 'react';
import { useGame, exportSave, importSave } from '../game/store';
import { Card } from './components';
import Creator from './Creator';
import { ShareButtons, SocialLinks } from './Launch';

export default function ProfilePanel() {
  const { state, update, replace, reset, toast } = useGame();
  const [saveCode, setSaveCode] = useState('');
  const [installEvt, setInstallEvt] = useState<any>(null);

  useEffect(() => {
    const h = (e: any) => { e.preventDefault(); setInstallEvt(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  const install = async () => {
    if (!installEvt) { toast('Usa el menú del navegador: «Añadir a pantalla de inicio»'); return; }
    installEvt.prompt();
    await installEvt.userChoice;
    setInstallEvt(null);
  };
  const doImportSave = () => {
    const s = importSave(saveCode);
    if (!s) { toast('Código de guardado no válido'); return; }
    replace(s); setSaveCode(''); toast('Partida importada');
  };
  const copySave = async () => {
    try { await navigator.clipboard.writeText(exportSave(state)); toast('Guardado copiado'); } catch { toast('No se pudo copiar'); }
  };

  return (
    <div className="panel">
      <Card title="Tu culturista">
        <Creator profile={state.profile} onChange={(p) => update((s) => { s.profile = p; })} />
        <p className="hint">Los cambios de ropa y aspecto se aplican al instante. La altura y la estructura solo afectan a partidas nuevas en su efecto inicial; tu progreso se mantiene.</p>
      </Card>

      <Card title="Ajustes">
        <label className="field">Calidad gráfica
          <select value={state.settings.quality} onChange={(e) => update((s) => { s.settings.quality = e.target.value as any; })}>
            <option value="baja">Baja (máximo rendimiento)</option>
            <option value="media">Media (recomendada)</option>
            <option value="alta">Alta (sombras y nitidez)</option>
          </select>
        </label>
        <label className="field">Cámara por defecto
          <select value={state.settings.camera} onChange={(e) => update((s) => { s.settings.camera = e.target.value as any; })}>
            <option value="tercera">Tercera persona</option>
            <option value="primera">Primera persona</option>
          </select>
        </label>
        <p className="hint">Objetivo: 30-60 FPS según dispositivo. Si notas tirones, baja la calidad gráfica.</p>
      </Card>

      <Card title="Instalar la app (PWA)">
        <p>Instala DARK MUSCLE en tu móvil para jugar a pantalla completa y sin conexión.</p>
        <button className="btn btn-gold" onClick={install}>Instalar aplicación</button>
        <p className="hint">En iPhone: botón Compartir → «Añadir a pantalla de inicio». En Android: menú ⋮ → «Instalar aplicación».</p>
      </Card>

      <Card title="Comparte y sigue DARK MUSCLE">
        <p className="hint">Reta a tus amigos a superarte y sigue el proyecto en Instagram. Para entrenar con ciencia, visita Exercise Intelligence.</p>
        <ShareButtons />
        <SocialLinks />
      </Card>

      <Card title="Guardado">
        <p className="hint">Tu partida se guarda automáticamente en este dispositivo. Exporta el código para llevarla a otro móvil o hacer copia de seguridad.</p>
        <button className="btn btn-ghost" onClick={copySave}>Copiar código de guardado</button>
        <textarea className="input code" placeholder="Pega un código de guardado para importarlo…" value={saveCode} onChange={(e) => setSaveCode(e.target.value)} rows={3} />
        <button className="btn btn-ghost" onClick={doImportSave}>Importar partida</button>
        <button className="btn btn-danger" onClick={() => { if (confirm('¿Borrar tu partida y empezar de cero?')) reset(); }}>Nueva partida (borra el progreso)</button>
      </Card>

      <Card title="Cómo jugar">
        <p><strong>1.</strong> Explora el gimnasio 3D con el joystick y entra en cada zona.</p>
        <p><strong>2.</strong> Entrena: elige ejercicio, carga, series y técnica. Clava el timing para técnica perfecta.</p>
        <p><strong>3.</strong> Come proteína y duerme: el músculo crece durante la noche.</p>
        <p><strong>4.</strong> Practica posing, aplica peak week y compite en las tres categorías.</p>
        <p><strong>5.</strong> Gana reputación, firma patrocinios, compra tu gimnasio y llega a Leyenda.</p>
        <p className="hint">DARK MUSCLE: BODYBUILDING SIMULATOR · BUILD YOUR LEGACY. Juego de simulación: la nutrición y el entrenamiento mostrados son orientativos y no sustituyen el consejo de profesionales.</p>
      </Card>
    </div>
  );
}
