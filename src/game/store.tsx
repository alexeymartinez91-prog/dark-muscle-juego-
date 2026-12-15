import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { GameState } from './types';
import { newGame, defaultProfile, checkAchievements } from './engine';

const KEY = 'dark-muscle-simulator-save-v1';
const clone = (s: GameState): GameState => JSON.parse(JSON.stringify(s));

export function loadSave(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !s.profile) return null;
    return s as GameState;
  } catch { return null; }
}
export function persist(s: GameState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* almacenamiento lleno: se ignora */ }
}
export function exportSave(s: GameState) { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))); }
export function importSave(code: string): GameState | null {
  try {
    const s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    return s && s.v === 1 && s.profile ? (s as GameState) : null;
  } catch { return null; }
}

interface Ctx {
  state: GameState;
  update: (fn: (s: GameState) => void) => void;
  replace: (s: GameState) => void;
  reset: () => void;
  toast: (msg: string) => void;
  toasts: { id: number; msg: string }[];
}
const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(() => {
    const saved = loadSave();
    if (saved) return saved;
    const fresh = newGame(defaultProfile());
    fresh.created = false;
    return fresh;
  });
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const idRef = useRef(0);

  useEffect(() => { persist(state); }, [state]);

  const toast = (msg: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t.slice(-3), { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  };
  const update = (fn: (s: GameState) => void) => {
    setState((prev) => { const next = clone(prev); fn(next); checkAchievements(next); return next; });
  };
  const replace = (s: GameState) => setState(clone(s));
  const reset = () => { const s = newGame(defaultProfile()); s.created = false; setState(s); };

  return <GameCtx.Provider value={{ state, update, replace, reset, toast, toasts }}>{children}</GameCtx.Provider>;
}

export function useGame() {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error('useGame fuera de GameProvider');
  return ctx;
}
