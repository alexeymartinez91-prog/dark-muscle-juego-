import React, { useEffect, useState } from 'react';

// Enlaces oficiales de lanzamiento (DARK MUSCLE)
export const GAME_URL = 'https://alexeymartinez91-prog.github.io/dark-muscle-juego-/';
export const IG_URL = 'https://www.instagram.com/alexeymbonafau/';
export const EI_URL = 'https://alexeymartinez91-prog.github.io/dark-muscle-intelligence-/';

export const SHARE_TEXT =
  '🏋️ DARK MUSCLE: BODYBUILDING SIMULATOR — juego 3D de culturismo GRATIS en el móvil. Crea tu culturista, entrena, compite y conviértete en leyenda. ¿Me superas?';

async function shareNative(text: string): Promise<boolean> {
  const nav = navigator as any;
  if (nav.share) {
    try {
      await nav.share({ title: 'DARK MUSCLE: BODYBUILDING SIMULATOR', text, url: GAME_URL });
      return true;
    } catch {
      return false; // cancelado por el usuario
    }
  }
  return false;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Botones de compartir: nativo (móvil), WhatsApp y copiar enlace. */
export function ShareButtons({ text = SHARE_TEXT, compact = false }: { text?: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const full = `${text} ${GAME_URL}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(full)}`;

  const onShare = async () => {
    const ok = await shareNative(text);
    if (!ok) {
      const c = await copyText(full);
      if (c) { setCopied(true); setTimeout(() => setCopied(false), 2500); }
    }
  };
  const onCopy = async () => {
    const c = await copyText(GAME_URL);
    if (c) { setCopied(true); setTimeout(() => setCopied(false), 2500); }
  };

  return (
    <div className="share-row" role="group" aria-label="Compartir DARK MUSCLE">
      <button className="btn btn-red" onClick={onShare}>↗ Compartir</button>
      <a className="btn btn-wa" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      {!compact && (
        <button className="btn btn-ghost" onClick={onCopy}>{copied ? '¡Enlace copiado! ✓' : 'Copiar enlace'}</button>
      )}
      {compact && copied && <span className="ok">¡Copiado! ✓</span>}
    </div>
  );
}

/** Botón de instalación PWA con instrucciones según dispositivo. */
export function InstallButton() {
  const [evt, setEvt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (navigator as any).standalone === true;
    if (standalone) setInstalled(true);
    const h = (e: any) => { e.preventDefault(); setEvt(e); };
    const done = () => { setInstalled(true); setEvt(null); };
    window.addEventListener('beforeinstallprompt', h);
    window.addEventListener('appinstalled', done);
    return () => {
      window.removeEventListener('beforeinstallprompt', h);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  const install = async () => {
    if (!evt) return;
    evt.prompt();
    await evt.userChoice;
    setEvt(null);
  };

  if (installed) return <p className="ok">✓ App instalada: juegas a pantalla completa y sin conexión.</p>;

  return (
    <div>
      {evt ? (
        <button className="btn btn-gold btn-big" onClick={install}>📲 Instalar la app (gratis)</button>
      ) : (
        <p className="hint" style={{ margin: '4px 0' }}>
          📲 <strong>Instálalo como app:</strong> en iPhone, Compartir → «Añadir a pantalla de inicio»;
          en Android, menú ⋮ → «Instalar aplicación». Jugarás a pantalla completa y sin conexión.
        </p>
      )}
    </div>
  );
}

/** CTA a Instagram de Alexey y enlace cruzado a Exercise Intelligence. */
export function SocialLinks() {
  return (
    <div className="share-row" role="group" aria-label="DARK MUSCLE en redes">
      <a className="btn btn-ig" href={IG_URL} target="_blank" rel="noopener noreferrer">Instagram @alexeymbonafau</a>
      <a className="btn btn-ghost" href={EI_URL} target="_blank" rel="noopener noreferrer">Exercise Intelligence →</a>
    </div>
  );
}
