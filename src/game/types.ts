export type MuscleId =
  | 'pecho' | 'espalda' | 'hombros' | 'biceps' | 'triceps' | 'antebrazos'
  | 'cuadriceps' | 'isquios' | 'gluteos' | 'gemelos' | 'abdominales';

export interface MuscleState { size: number; strength: number; fatigue: number; pending: number; }
export type AnimType = 'press' | 'curl' | 'squat' | 'row' | 'pull' | 'deadlift' | 'raise' | 'extension' | 'fly' | 'crunch' | 'calf';

export interface Exercise {
  id: string; name: string; muscle: MuscleId; secondary: MuscleId[];
  anim: AnimType; tier: number; baseLoad: number; zone: string; cue: string;
}

export interface Meal { id: string; name: string; kcal: number; protein: number; carbs: number; fat: number; price: number; icon: string; }
export interface Supplement { id: string; name: string; price: number; desc: string; effect: string; }
export interface Gear { id: string; name: string; price: number; bonus: string; kind: 'fuerza' | 'recuperacion' | 'posing' | 'estilo'; value: number; }
export interface GymUpgrade { id: string; name: string; price: number; tier: number; desc: string; }
export interface Coach { id: string; name: string; weekly: number; bonus: number; desc: string; }
export interface Sponsor { id: string; name: string; weekly: number; minRep: number; minFollowers: number; desc: string; }

export type Category = 'classic' | 'mens' | 'bodybuilding';
export interface Competition {
  id: string; name: string; category: Category; tier: number; entry: number;
  prize: number[]; minRep: number; rivalPower: number; city: string;
}
export interface Rival { id: string; name: string; alias: string; power: number; category: Category; bio: string; color: string; }

export interface PoseDef { id: string; name: string; desc: string; joints: Record<string, [number, number, number]>; }
export interface Talent { id: string; branch: 'hipertrofia' | 'fuerza' | 'escena'; name: string; desc: string; cost: number; requires?: string; }
export interface Achievement { id: string; name: string; desc: string; icon: string; }
export interface StoryChapter { id: string; title: string; text: string; choices: { label: string; result: string; rep: number; coins: number; morale: number }[]; }

export interface MissionState { id: string; kind: 'daily' | 'weekly'; template: string; label: string; target: number; progress: number; rewardCoins: number; rewardXp: number; claimed: boolean; }
export interface Trophy { compId: string; name: string; place: number; day: number; category: Category; }
export interface Routine { id: string; name: string; days: { name: string; exerciseIds: string[] }[]; }

export interface Profile {
  name: string; skin: string; hairStyle: number; hairColor: string;
  heightCm: number; frame: number; // 0 ectomorfo 1 mesomorfo 2 endomorfo
  topColor: string; bottomColor: string; accessory: string;
}

export interface GameState {
  v: number;
  created: boolean;
  profile: Profile;
  day: number; seasonDay: number; season: number;
  coins: number; xp: number; level: number; talentPoints: number;
  reputation: number; followers: number; morale: number;
  muscles: Record<MuscleId, MuscleState>;
  bodyFat: number; energy: number; hydration: number; sleepScore: number;
  kcalToday: number; proteinToday: number; carbsToday: number; fatToday: number;
  goal: 'volumen' | 'recomp' | 'definicion';
  posing: number; peak: number; strainDays: number;
  supplements: Record<string, number>; activeSupps: string[];
  gear: string[]; upgrades: string[]; coachId: string | null; sponsors: string[];
  talents: string[];
  missions: MissionState[]; achievements: string[];
  trophies: Trophy[]; compHistory: { compId: string; place: number; score: number; day: number }[];
  routines: Routine[]; activeRoutine: string | null; routineDayIdx: number;
  storyIdx: number; storyDone: string[];
  totalSets: number; totalWorkouts: number; totalVolume: number; bestStreak: number; streak: number;
  lastRealDate: string;
  ownGym: boolean; gymLevel: number;
  seasonPoints: number; seasonRewardsClaimed: number[];
  importedProfiles: { name: string; score: number; size: number; bf: number }[];
  communityProgress: number;
  log: string[];
  settings: { quality: 'baja' | 'media' | 'alta'; camera: 'tercera' | 'primera'; sound: boolean };
  careerStage: number; // 0 principiante ... 5 leyenda
}

export const MUSCLES: { id: MuscleId; name: string }[] = [
  { id: 'pecho', name: 'Pecho' }, { id: 'espalda', name: 'Espalda' }, { id: 'hombros', name: 'Hombros' },
  { id: 'biceps', name: 'Bíceps' }, { id: 'triceps', name: 'Tríceps' }, { id: 'antebrazos', name: 'Antebrazos' },
  { id: 'cuadriceps', name: 'Cuádriceps' }, { id: 'isquios', name: 'Isquiosurales' }, { id: 'gluteos', name: 'Glúteos' },
  { id: 'gemelos', name: 'Gemelos' }, { id: 'abdominales', name: 'Abdominales' },
];

export const CAREER_STAGES = ['Principiante', 'Amateur', 'Competidor Nacional', 'Pro', 'Élite', 'Leyenda'];
