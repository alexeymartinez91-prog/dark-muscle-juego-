import type { GameState, MuscleId, Exercise, Competition, MissionState, Profile, Category } from './types';
import { MUSCLES } from './types';
import { EXERCISES, RIVALS, ACHIEVEMENTS, TECHNIQUES, COMPETITIONS } from './data';

export const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export function defaultProfile(): Profile {
  return { name: 'Alexey', skin: '#e8b08a', hairStyle: 1, hairColor: '#e8d27a', heightCm: 178, frame: 1, topColor: '#c8102e', bottomColor: '#15151c', accessory: 'ninguno' };
}

export function newGame(profile: Profile): GameState {
  const muscles = {} as GameState['muscles'];
  const base = profile.frame === 0 ? 14 : profile.frame === 2 ? 22 : 18;
  MUSCLES.forEach((m) => { muscles[m.id] = { size: base + rnd(-2, 2), strength: 30 + rnd(0, 15), fatigue: 0, pending: 0 }; });
  const s: GameState = {
    v: 1, created: true, profile,
    day: 1, seasonDay: 1, season: 1,
    coins: 250, xp: 0, level: 1, talentPoints: 0,
    reputation: 2, followers: 120, morale: 60,
    muscles, bodyFat: profile.frame === 2 ? 20 : profile.frame === 0 ? 13 : 16,
    energy: 90, hydration: 80, sleepScore: 75,
    kcalToday: 0, proteinToday: 0, carbsToday: 0, fatToday: 0,
    goal: 'volumen', posing: 12, peak: 0, strainDays: 0,
    supplements: { creatina: 1 }, activeSupps: [],
    gear: [], upgrades: [], coachId: null, sponsors: [], talents: [],
    missions: [], achievements: [], trophies: [], compHistory: [],
    routines: [], activeRoutine: null, routineDayIdx: 0,
    storyIdx: 0, storyDone: [],
    totalSets: 0, totalWorkouts: 0, totalVolume: 0, bestStreak: 0, streak: 0,
    lastRealDate: new Date().toISOString().slice(0, 10),
    ownGym: false, gymLevel: 0,
    seasonPoints: 0, seasonRewardsClaimed: [],
    importedProfiles: [], communityProgress: 0,
    log: ['Bienvenido a DARK MUSCLE. Tu leyenda empieza hoy.'],
    settings: { quality: 'media', camera: 'tercera', sound: true },
    careerStage: 0,
  };
  s.missions = [...genMissions(s, 'daily'), ...genMissions(s, 'weekly')];
  return s;
}

export const avgSize = (s: GameState) => MUSCLES.reduce((a, m) => a + s.muscles[m.id].size, 0) / MUSCLES.length;
export const avgFatigue = (s: GameState) => MUSCLES.reduce((a, m) => a + s.muscles[m.id].fatigue, 0) / MUSCLES.length;
export function symmetry(s: GameState) {
  const sizes = MUSCLES.map((m) => s.muscles[m.id].size);
  const mean = sizes.reduce((a, b) => a + b, 0) / sizes.length;
  const sd = Math.sqrt(sizes.reduce((a, b) => a + (b - mean) ** 2, 0) / sizes.length);
  return clamp(100 - sd * 2.2);
}
export function bodyWeight(s: GameState) {
  const h = s.profile.heightCm / 100;
  const leanBase = 21 * h * h; // masa magra de referencia
  const muscleKg = (avgSize(s) / 100) * 28;
  const lean = leanBase + muscleKg;
  return Math.round((lean / (1 - s.bodyFat / 100)) * 10) / 10;
}
export function conditionScore(s: GameState) {
  const ideal = 7;
  const bfScore = clamp(100 - Math.abs(s.bodyFat - ideal) * 7);
  return clamp(bfScore * 0.7 + s.peak * 0.3);
}
export function physiqueScore(s: GameState, category: Category = 'bodybuilding') {
  const size = avgSize(s);
  const sym = symmetry(s);
  const cond = conditionScore(s);
  const w = { bodybuilding: [0.42, 0.2, 0.23, 0.15], classic: [0.3, 0.3, 0.22, 0.18], mens: [0.22, 0.26, 0.3, 0.22] }[category];
  let score = size * w[0] + sym * w[1] + cond * w[2] + s.posing * w[3];
  // Puerta de tamaño: la simetría y la condición solo impresionan sobre una base muscular real.
  score *= clamp(0.35 + size / 90, 0.35, 1);
  if (category === 'classic' && s.bodyFat > 12) score -= (s.bodyFat - 12) * 0.8;
  if (category === 'mens') score += clamp((s.muscles.abdominales.size - 20) * 0.15, 0, 6);
  return Math.round(clamp(score) * 10) / 10;
}
export function careerStageFor(s: GameState) {
  const wins = s.trophies.filter((t) => t.place === 1).length;
  const score = physiqueScore(s);
  if (wins >= 6 && score >= 85 && s.reputation >= 85) return 5;
  if (wins >= 4 && score >= 75) return 4;
  if (wins >= 2 && score >= 62) return 3;
  if (wins >= 1 && score >= 45) return 2;
  if (s.compHistory.length >= 1 || score >= 30) return 1;
  return 0;
}
export function xpForLevel(level: number) { return Math.round(120 * Math.pow(level, 1.55)); }
export function gymTier(s: GameState) {
  let t = 0;
  if (s.upgrades.includes('poleas') || s.upgrades.includes('maquinas')) t = Math.max(t, 1);
  if (s.upgrades.includes('racks') || s.upgrades.includes('zona-posing')) t = Math.max(t, 2);
  if (s.upgrades.includes('mancuernas-xl')) t = Math.max(t, 3);
  return t;
}
export function proteinTarget(s: GameState) { return Math.round(bodyWeight(s) * 2.1); }
export function kcalTarget(s: GameState) {
  const base = bodyWeight(s) * 34;
  return Math.round(s.goal === 'volumen' ? base + 350 : s.goal === 'definicion' ? base - 450 : base);
}

export interface TrainResult { stimulus: number; strengthGain: number; fatigueGain: number; injury: boolean; xp: number; qualityLabel: string; record: boolean; }

export function trainExercise(s: GameState, ex: Exercise, loadKg: number, sets: number, reps: number, techniqueId: string, quality: number): TrainResult {
  const tech = TECHNIQUES.find((t) => t.id === techniqueId) || TECHNIQUES[0];
  const m = s.muscles[ex.muscle];
  const capacity = m.strength * (1 + ex.baseLoad / 200);
  const intensity = ex.baseLoad === 0 ? 0.75 : clamp(loadKg / Math.max(10, capacity * 1.6), 0.3, 1.15);
  const intensityFactor = intensity < 0.5 ? 0.55 : intensity < 0.7 ? 0.85 : intensity < 0.9 ? 1.1 : 1.25;
  let mult = tech.mult * intensityFactor * (0.55 + quality * 0.7);
  if (s.talents.includes('t-volumen')) mult *= 1.1;
  if (s.talents.includes('t-excentrica')) mult *= 1.08;
  if (s.talents.includes('t-bombeo') && ex.secondary.length === 0) mult *= 1.12;
  if (s.talents.includes('t-tecnica')) mult *= 1.08;
  if (s.activeSupps.includes('creatina')) mult *= 1.06;
  if (s.activeSupps.includes('vitd')) mult *= 1.03;
  if (s.upgrades.includes('racks') && ex.tier === 0) mult *= 1.1;
  if (s.upgrades.includes('mancuernas-xl')) mult *= 1.1;
  if (s.coachId) mult *= 1 + ({ 'coach-base': 0.08, 'coach-pro': 0.16, 'coach-elite': 0.26 }[s.coachId] || 0);
  if (s.gear.includes('cinturon') && ['squat', 'deadlift', 'press'].includes(ex.anim)) mult *= 1.05;
  if (s.gear.includes('zapatillas') && ex.zone === 'pierna') mult *= 1.05;
  if (s.gear.includes('correas') && ['row', 'pull', 'deadlift'].includes(ex.anim)) mult *= 1.04;
  if (s.gear.includes('munequeras') && ex.anim === 'press') mult *= 1.03;
  const fatiguePenalty = 1 - m.fatigue / 220;
  const energyPenalty = s.energy < 25 ? 0.6 : s.energy < 50 ? 0.85 : 1;
  const strainPenalty = s.strainDays > 0 ? 0.5 : 1;
  const volume = sets * reps;
  const stimulus = volume * 0.024 * mult * fatiguePenalty * energyPenalty * strainPenalty;
  const diminishing = 1 - m.size / 115;
  m.pending += stimulus * diminishing;
  ex.secondary.forEach((sec) => { s.muscles[sec].pending += stimulus * 0.32 * (1 - s.muscles[sec].size / 115); s.muscles[sec].fatigue = clamp(s.muscles[sec].fatigue + sets * 2.2 * tech.fatigue); });
  const strengthGain = volume * 0.014 * intensityFactor * (s.talents.includes('t-fuerza') ? 1.1 : 1) * diminishing;
  m.strength = clamp(m.strength + strengthGain, 0, 220);
  let fatigueGain = sets * (4 + intensity * 5) * tech.fatigue;
  if (s.talents.includes('t-excentrica')) fatigueGain *= 0.9;
  if (s.talents.includes('t-snc') && intensity > 0.85) fatigueGain *= 0.8;
  m.fatigue = clamp(m.fatigue + fatigueGain);
  s.energy = clamp(s.energy - sets * 2.4);
  s.hydration = clamp(s.hydration - sets * 1.6);
  s.totalSets += sets; s.totalVolume += Math.round(volume * Math.max(1, loadKg));
  const injuryChance = m.fatigue > 88 && intensity > 0.9 ? 0.22 : m.fatigue > 95 ? 0.12 : 0;
  const injury = Math.random() < injuryChance * (s.gear.includes('rodilleras') ? 0.85 : 1);
  if (injury) { s.strainDays = Math.max(s.strainDays, 3); }
  const record = loadKg > capacity * 1.55 && ex.baseLoad > 0;
  let xp = Math.round(volume * 0.5 * mult + (record ? 25 : 0));
  if (record && s.talents.includes('t-record')) xp = Math.round(xp * 1.15);
  addXp(s, xp);
  progressMission(s, 'series', sets);
  progressMission(s, 'volumen', Math.round(volume * Math.max(1, loadKg) / 100));
  if (ex.muscle === 'cuadriceps' || ex.muscle === 'isquios' || ex.muscle === 'gluteos') progressMission(s, 'pierna', sets);
  const qualityLabel = quality > 0.85 ? 'Técnica perfecta' : quality > 0.6 ? 'Buena técnica' : quality > 0.35 ? 'Técnica aceptable' : 'Técnica pobre';
  return { stimulus: Math.round(stimulus * 100) / 100, strengthGain: Math.round(strengthGain * 100) / 100, fatigueGain: Math.round(fatigueGain), injury, xp, qualityLabel, record };
}

export function addXp(s: GameState, xp: number) {
  s.xp += xp;
  while (s.xp >= xpForLevel(s.level)) { s.xp -= xpForLevel(s.level); s.level += 1; s.talentPoints += 1; s.log.unshift(`¡Nivel ${s.level}! +1 punto de talento.`); }
}

export function practicePosing(s: GameState, quality: number) {
  let gain = 1.2 + quality * 2.2;
  if (s.talents.includes('t-posing')) gain *= 1.15;
  if (s.gear.includes('kit-posado')) gain *= 1.2;
  if (s.upgrades.includes('zona-posing')) gain *= 1.25;
  s.posing = clamp(s.posing + gain * (1 - s.posing / 130));
  s.energy = clamp(s.energy - 4);
  progressMission(s, 'posing', 1);
  addXp(s, Math.round(6 + quality * 10));
  return gain;
}

export function eatMeal(s: GameState, meal: { kcal: number; protein: number; carbs: number; fat: number }) {
  s.kcalToday += meal.kcal; s.proteinToday += meal.protein; s.carbsToday += meal.carbs; s.fatToday += meal.fat;
  s.energy = clamp(s.energy + meal.kcal / 60);
  progressMission(s, 'proteina', meal.protein);
}

export function sleepDay(s: GameState, hours: number) {
  const report: string[] = [];
  const proteinRatio = clamp(s.proteinToday / proteinTarget(s), 0, 1.3);
  const kcalDiff = s.kcalToday - kcalTarget(s);
  let recovery = 0.45 + hours / 40 + proteinRatio * 0.18;
  if (s.activeSupps.includes('omega3')) recovery += 0.08;
  if (s.activeSupps.includes('zinc')) recovery += 0.04;
  if (s.gear.includes('pistola')) recovery += 0.12;
  if (s.gear.includes('reloj')) recovery += 0.05;
  if (s.upgrades.includes('zona-recuperacion')) recovery += 0.15;
  if (s.talents.includes('t-recuperacion')) recovery += 0.15;
  if (s.activeSupps.includes('magnesio')) s.sleepScore = clamp(60 + hours * 4 + 10); else s.sleepScore = clamp(55 + hours * 4.5);
  recovery *= 0.7 + s.sleepScore / 200;
  let grew = 0;
  MUSCLES.forEach((m) => {
    const ms = s.muscles[m.id];
    const realized = ms.pending * clamp(recovery, 0.3, 1.15) * (proteinRatio > 0.7 ? 1 : 0.55) * (kcalDiff < -600 ? 0.6 : 1);
    ms.size = clamp(ms.size + realized, 0, 100);
    grew += realized;
    ms.pending = 0;
    ms.fatigue = clamp(ms.fatigue * (1 - clamp(recovery, 0.2, 0.85)));
  });
  if (grew > 0.15) report.push(`Crecimiento muscular: +${(Math.round(grew * 100) / 100)} de tamaño total.`);
  const bfChange = kcalDiff / 9000;
  s.bodyFat = clamp(s.bodyFat + bfChange, 4, 32);
  if (Math.abs(bfChange) > 0.05) report.push(bfChange > 0 ? `Grasa corporal +${bfChange.toFixed(2)}% (superávit).` : `Grasa corporal ${bfChange.toFixed(2)}% (déficit).`);
  s.peak = s.talents.includes('t-peak') ? clamp(s.peak - 4) : clamp(s.peak - 8);
  if (s.strainDays > 0) { s.strainDays -= 1; report.push(s.strainDays > 0 ? `Sobrecarga: quedan ${s.strainDays} días de cuidado.` : 'Sobrecarga superada. A darle.'); }
  s.energy = clamp(45 + hours * 6);
  s.hydration = clamp(s.hydration + 25);
  s.kcalToday = 0; s.proteinToday = 0; s.carbsToday = 0; s.fatToday = 0;
  s.activeSupps = s.activeSupps.filter((x) => x === 'creatina' || x === 'vitd' || x === 'omega3' || x === 'zinc');
  s.day += 1; s.seasonDay += 1;
  if (s.seasonDay > 28) {
    s.seasonDay = 1; s.season += 1; s.seasonPoints = 0; s.seasonRewardsClaimed = [];
    report.push(`¡Nueva temporada ${s.season}! Recompensas renovadas.`);
    unlockAchievement(s, 'a-temporada');
  }
  s.streak += 1; s.bestStreak = Math.max(s.bestStreak, s.streak);
  if (s.day % 7 === 0) {
    let weekly = 0;
    s.sponsors.forEach((id) => { weekly += ({ 'spon-local': 90, 'spon-ropa': 220, 'spon-supps': 450, 'spon-global': 1200 }[id] || 0); });
    if (s.coachId) weekly -= ({ 'coach-base': 120, 'coach-pro': 350, 'coach-elite': 800 }[s.coachId] || 0);
    if (s.ownGym) weekly += 150 + s.gymLevel * 220;
    s.coins += weekly;
    report.push(`Balance semanal: ${weekly >= 0 ? '+' : ''}${weekly} monedas (patrocinios, entrenador y gimnasio).`);
    s.missions = s.missions.filter((m) => m.kind === 'daily').concat(genMissions(s, 'weekly'));
  }
  s.missions = s.missions.filter((m) => m.kind === 'weekly').concat(genMissions(s, 'daily'));
  const contentGain = Math.round(rnd(4, 18) * (1 + s.reputation / 60) * (s.talents.includes('t-carisma') ? 1.2 : 1) * (s.upgrades.includes('iluminacion') ? 1.1 : 1));
  s.followers += contentGain;
  s.communityProgress += rnd(2, 6);
  s.careerStage = careerStageFor(s);
  checkAchievements(s);
  report.push(`Día ${s.day}. +${contentGain} seguidores por tu contenido.`);
  s.log = [...report.reverse(), ...s.log].slice(0, 30);
  return report;
}

const MISSION_TEMPLATES: Record<string, { label: (t: number) => string; targets: number[] }> = {
  series: { label: (t) => `Completa ${t} series`, targets: [12, 20, 30] },
  pierna: { label: (t) => `Haz ${t} series de pierna`, targets: [8, 14, 20] },
  proteina: { label: (t) => `Consume ${t}g de proteína`, targets: [120, 160, 200] },
  posing: { label: (t) => `Practica posing ${t} veces`, targets: [2, 4, 6] },
  volumen: { label: (t) => `Acumula ${t * 100} kg de volumen`, targets: [40, 80, 140] },
  zonas: { label: (t) => `Visita ${t} zonas del gimnasio`, targets: [3, 5, 7] },
};

export function genMissions(s: GameState, kind: 'daily' | 'weekly'): MissionState[] {
  const keys = Object.keys(MISSION_TEMPLATES);
  const shuffled = [...keys].sort(() => Math.random() - 0.5).slice(0, 3);
  return shuffled.map((k, i) => {
    const t = MISSION_TEMPLATES[k];
    const target = kind === 'weekly' ? t.targets[2] * 3 : pick(t.targets);
    return {
      id: `${kind}-${s.day}-${k}-${i}`, kind, template: k, label: t.label(target), target, progress: 0,
      rewardCoins: kind === 'weekly' ? 180 : 60, rewardXp: kind === 'weekly' ? 90 : 30, claimed: false,
    };
  });
}

export function progressMission(s: GameState, template: string, amount: number) {
  s.missions.forEach((m) => { if (m.template === template && !m.claimed) m.progress = Math.min(m.target, m.progress + amount); });
}

export interface CompResult { place: number; score: number; judgeScores: number[]; standings: { name: string; score: number; isPlayer: boolean }[]; prize: number; repGain: number; followersGain: number; }

export function runCompetition(s: GameState, comp: Competition, poseQuality: number): CompResult {
  const base = physiqueScore(s, comp.category);
  const poseBonus = (poseQuality - 0.5) * 8;
  const gearBonus = (s.gear.includes('banador') ? 1.5 : 0) + (s.gear.includes('tinte') ? 2 : 0) + (s.talents.includes('t-presencia') ? 4 : 0);
  const peakBonus = s.peak * 0.05;
  const playerScore = Math.round(clamp(base + poseBonus + gearBonus + peakBonus + rnd(-1.5, 1.5)) * 10) / 10;
  const judgeScores = [0, 1, 2].map(() => Math.round(clamp(playerScore + rnd(-2.5, 2.5)) * 10) / 10);
  const rivals = RIVALS.filter((r) => r.category === comp.category || comp.tier >= 4).slice(0, 7);
  const standings = rivals.map((r) => ({
    name: r.name, isPlayer: false,
    score: Math.round(clamp(comp.rivalPower + (r.power - comp.rivalPower) * 0.35 + rnd(-6, 6)) * 10) / 10,
  }));
  standings.push({ name: s.profile.name + ' (tú)', score: playerScore, isPlayer: true });
  standings.sort((a, b) => b.score - a.score);
  const place = standings.findIndex((x) => x.isPlayer) + 1;
  const prize = place <= 3 ? comp.prize[place - 1] : place <= 5 ? Math.round(comp.prize[2] * 0.4) : 0;
  const repGain = Math.round((place === 1 ? 14 : place === 2 ? 9 : place === 3 ? 6 : place <= 5 ? 3 : 1) * (0.6 + comp.tier * 0.25));
  const followersGain = Math.round((place === 1 ? 900 : place <= 3 ? 350 : 80) * comp.tier * (s.talents.includes('t-carisma') ? 1.2 : 1) * (s.gear.includes('camiseta-dm') ? 1.05 : 1) * (s.gear.includes('sudadera-dm') ? 1.08 : 1));
  s.coins += prize; s.reputation = clamp(s.reputation + repGain); s.followers += followersGain;
  s.compHistory.push({ compId: comp.id, place, score: playerScore, day: s.day });
  if (place <= 3) s.trophies.push({ compId: comp.id, name: comp.name, place, day: s.day, category: comp.category });
  s.seasonPoints += place === 1 ? 100 : place <= 3 ? 60 : place <= 5 ? 30 : 10;
  s.energy = clamp(s.energy - 35);
  addXp(s, 40 + comp.tier * 25 + (place === 1 ? 60 : 0));
  s.careerStage = careerStageFor(s);
  checkAchievements(s);
  s.log.unshift(`${comp.name}: puesto ${place} con ${playerScore} puntos. +${prize} monedas, +${repGain} reputación.`);
  return { place, score: playerScore, judgeScores, standings, prize, repGain, followersGain };
}

export function unlockAchievement(s: GameState, id: string) {
  if (!s.achievements.includes(id)) {
    s.achievements.push(id);
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (a) { s.log.unshift(`Logro desbloqueado: ${a.icon} ${a.name}`); addXp(s, 30); s.coins += 40; }
  }
}

export function checkAchievements(s: GameState) {
  if (s.totalWorkouts >= 1) unlockAchievement(s, 'a-primera');
  if (s.totalWorkouts >= 10) unlockAchievement(s, 'a-10');
  if (s.totalWorkouts >= 50) unlockAchievement(s, 'a-50');
  if (s.totalWorkouts >= 100) unlockAchievement(s, 'a-100');
  if (s.totalSets >= 100) unlockAchievement(s, 'a-series100');
  if (s.totalSets >= 1000) unlockAchievement(s, 'a-series1000');
  if (s.compHistory.length >= 1) unlockAchievement(s, 'a-debut');
  if (s.trophies.length >= 1) unlockAchievement(s, 'a-podio');
  if (s.trophies.some((t) => t.place === 1)) unlockAchievement(s, 'a-campeon');
  if (s.trophies.filter((t) => t.place === 1).length >= 3) unlockAchievement(s, 'a-3titulos');
  if (s.careerStage >= 3) unlockAchievement(s, 'a-pro');
  if (s.careerStage >= 5) unlockAchievement(s, 'a-leyenda');
  if (s.level >= 10) unlockAchievement(s, 'a-nivel10');
  if (s.level >= 25) unlockAchievement(s, 'a-nivel25');
  if (s.coins >= 5000) unlockAchievement(s, 'a-rico');
  if (s.ownGym) unlockAchievement(s, 'a-gym');
  if (s.sponsors.length >= 1) unlockAchievement(s, 'a-sponsor');
  if (s.followers >= 10000) unlockAchievement(s, 'a-seguidores');
  if (symmetry(s) > 90 && avgSize(s) >= 35) unlockAchievement(s, 'a-simetria');
  if (s.bodyFat < 8) unlockAchievement(s, 'a-condicion');
  if (avgSize(s) > 75) unlockAchievement(s, 'a-masa');
  if (s.bestStreak >= 7) unlockAchievement(s, 'a-racha7');
  if (s.bestStreak >= 30) unlockAchievement(s, 'a-racha30');
}

export function exportProfileCode(s: GameState) {
  const data = { n: s.profile.name, sc: physiqueScore(s), sz: Math.round(avgSize(s) * 10) / 10, bf: s.bodyFat, lv: s.level, rp: s.reputation };
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
export function importProfileCode(code: string) {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (typeof d.n !== 'string' || typeof d.sc !== 'number') return null;
    return { name: d.n.slice(0, 24), score: clamp(d.sc), size: clamp(d.sz || 0), bf: clamp(d.bf || 15, 4, 32) };
  } catch { return null; }
}

export function leaderboard(s: GameState) {
  const rows = RIVALS.map((r) => ({ name: r.name, score: Math.round(clamp(r.power + Math.sin(s.day / 5 + r.power) * 2) * 10) / 10, isPlayer: false }));
  s.importedProfiles.forEach((p) => rows.push({ name: p.name + ' (importado)', score: p.score, isPlayer: false }));
  rows.push({ name: s.profile.name + ' (tú)', score: physiqueScore(s), isPlayer: true });
  return rows.sort((a, b) => b.score - a.score);
}

export function exercisesForZone(zone: string) { return EXERCISES.filter((e) => e.zone === zone); }
export function availableCompetitions(s: GameState) { return COMPETITIONS.map((c) => ({ ...c, locked: s.reputation < c.minRep })); }
