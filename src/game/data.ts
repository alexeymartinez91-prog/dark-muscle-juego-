import type { Exercise, Meal, Supplement, Gear, GymUpgrade, Coach, Sponsor, Competition, Rival, PoseDef, Talent, Achievement, StoryChapter, MuscleId, Routine } from './types';

const ex = (id: string, name: string, muscle: MuscleId, secondary: MuscleId[], anim: Exercise['anim'], tier: number, baseLoad: number, zone: string, cue: string): Exercise =>
  ({ id, name, muscle, secondary, anim, tier, baseLoad, zone, cue });

export const EXERCISES: Exercise[] = [
  ex('press-banca', 'Press banca con barra', 'pecho', ['triceps', 'hombros'], 'press', 0, 60, 'pecho', 'Escápulas juntas, barra al esternón y empuja con intención.'),
  ex('press-inclinado', 'Press inclinado con mancuernas', 'pecho', ['hombros', 'triceps'], 'press', 0, 28, 'pecho', 'Inclinación de 30°, recorrido completo y control en la bajada.'),
  ex('aperturas', 'Aperturas en polea', 'pecho', ['hombros'], 'fly', 1, 20, 'pecho', 'Abraza un barril: codos semiflexionados y aprieta al centro.'),
  ex('fondos', 'Fondos en paralelas', 'pecho', ['triceps'], 'press', 0, 0, 'pecho', 'Inclina el torso y baja hasta sentir el estiramiento del pectoral.'),
  ex('dominadas', 'Dominadas', 'espalda', ['biceps', 'antebrazos'], 'pull', 0, 0, 'espalda', 'Pecho a la barra: inicia el tirón con las escápulas.'),
  ex('remo-barra', 'Remo con barra', 'espalda', ['biceps', 'isquios'], 'row', 0, 55, 'espalda', 'Espalda neutra, tira hacia el ombligo y aprieta un segundo.'),
  ex('jalon', 'Jalón al pecho en polea', 'espalda', ['biceps'], 'pull', 1, 50, 'espalda', 'Codos hacia abajo y atrás, sin balanceo.'),
  ex('peso-muerto', 'Peso muerto convencional', 'espalda', ['isquios', 'gluteos', 'antebrazos'], 'deadlift', 0, 100, 'espalda', 'Barra pegada a las piernas y empuja el suelo con los pies.'),
  ex('press-militar', 'Press militar', 'hombros', ['triceps'], 'press', 0, 40, 'brazos', 'Glúteos apretados y barra en línea recta sobre la cabeza.'),
  ex('elev-lat', 'Elevaciones laterales', 'hombros', [], 'raise', 0, 10, 'brazos', 'Sube hasta la altura del hombro guiando con los codos.'),
  ex('pajaros', 'Pájaros en polea', 'hombros', ['espalda'], 'fly', 1, 12, 'brazos', 'Deltoides posterior: abre sin encoger los trapecios.'),
  ex('face-pull', 'Face pull', 'hombros', ['espalda'], 'row', 1, 25, 'brazos', 'Tira hacia la cara con rotación externa al final.'),
  ex('curl-barra', 'Curl con barra', 'biceps', ['antebrazos'], 'curl', 0, 30, 'brazos', 'Codos fijos junto al cuerpo, sin balanceo de cadera.'),
  ex('curl-inclinado', 'Curl inclinado con mancuernas', 'biceps', [], 'curl', 0, 12, 'brazos', 'Estiramiento completo abajo: ahí está el estímulo.'),
  ex('curl-martillo', 'Curl martillo', 'biceps', ['antebrazos'], 'curl', 0, 14, 'brazos', 'Agarre neutro para braquial y antebrazo.'),
  ex('curl-predicador', 'Curl predicador', 'biceps', [], 'curl', 2, 20, 'brazos', 'Controla la excéntrica: 3 segundos bajando.'),
  ex('press-cerrado', 'Press cerrado', 'triceps', ['pecho'], 'press', 0, 50, 'brazos', 'Agarre a la anchura de los hombros, codos pegados.'),
  ex('extension-polea', 'Extensión en polea', 'triceps', [], 'extension', 1, 25, 'brazos', 'Bloquea arriba un segundo en cada repetición.'),
  ex('frances', 'Press francés', 'triceps', [], 'extension', 0, 25, 'brazos', 'Hombros fijos, baja tras la cabeza para estirar la cabeza larga.'),
  ex('fondos-banco', 'Fondos entre bancos', 'triceps', ['pecho'], 'press', 0, 0, 'brazos', 'Cadera cerca del banco y recorrido completo.'),
  ex('curl-muneca', 'Curl de muñeca', 'antebrazos', [], 'curl', 0, 15, 'brazos', 'Solo se mueve la muñeca, recorrido completo.'),
  ex('extension-muneca', 'Extensión de muñeca', 'antebrazos', [], 'extension', 0, 8, 'brazos', 'Extensores: equilibrio para codos sanos.'),
  ex('paseo-granjero', 'Paseo del granjero', 'antebrazos', ['espalda'], 'deadlift', 0, 40, 'brazos', 'Agarre firme y pasos cortos con el core tenso.'),
  ex('agarre-discos', 'Pinza de discos', 'antebrazos', [], 'curl', 0, 10, 'brazos', 'Aprieta dos discos lisos entre los dedos el máximo tiempo.'),
  ex('sentadilla', 'Sentadilla con barra', 'cuadriceps', ['gluteos', 'isquios'], 'squat', 0, 80, 'pierna', 'Rompe el paralelo con el torso firme y rodillas en línea.'),
  ex('prensa', 'Prensa de piernas', 'cuadriceps', ['gluteos'], 'squat', 1, 140, 'pierna', 'Pies altos para más glúteo, bajos para más cuádriceps.'),
  ex('extension-pierna', 'Extensión de pierna', 'cuadriceps', [], 'extension', 1, 45, 'pierna', 'Pausa arriba: la contracción completa manda.'),
  ex('zancadas', 'Zancadas con mancuernas', 'cuadriceps', ['gluteos'], 'squat', 0, 20, 'pierna', 'Paso largo y torso ligeramente inclinado.'),
  ex('rumano', 'Peso muerto rumano', 'isquios', ['gluteos', 'espalda'], 'deadlift', 0, 70, 'pierna', 'Cadera atrás, barra rozando las piernas.'),
  ex('curl-femoral', 'Curl femoral tumbado', 'isquios', ['gemelos'], 'curl', 1, 35, 'pierna', 'Cadera pegada al banco durante todo el recorrido.'),
  ex('nordico', 'Curl nórdico asistido', 'isquios', ['gluteos'], 'curl', 2, 0, 'pierna', 'Excéntrica lenta: el ejercicio más duro para isquios.'),
  ex('buenos-dias', 'Buenos días', 'isquios', ['gluteos', 'espalda'], 'deadlift', 0, 40, 'pierna', 'Bisagra de cadera pura, espalda neutra.'),
  ex('hip-thrust', 'Hip thrust', 'gluteos', ['isquios'], 'squat', 1, 90, 'pierna', 'Mentón abajo y aprieta los glúteos arriba 1 segundo.'),
  ex('puente', 'Puente de glúteo', 'gluteos', ['isquios'], 'squat', 0, 30, 'pierna', 'Empuja con los talones y bloquea la cadera.'),
  ex('patada-polea', 'Patada en polea', 'gluteos', [], 'extension', 1, 15, 'pierna', 'Sin arquear la lumbar: el movimiento es de cadera.'),
  ex('abduccion', 'Abducción en máquina', 'gluteos', [], 'raise', 2, 40, 'pierna', 'Glúteo medio: controla la vuelta, no dejes caer el peso.'),
  ex('gemelo-pie', 'Elevación de gemelos de pie', 'gemelos', [], 'calf', 1, 60, 'pierna', 'Pausa abajo en estiramiento y arriba en contracción.'),
  ex('gemelo-sentado', 'Gemelos sentado', 'gemelos', [], 'calf', 1, 40, 'pierna', 'Sóleo: repeticiones lentas y completas.'),
  ex('gemelo-prensa', 'Gemelos en prensa', 'gemelos', [], 'calf', 1, 100, 'pierna', 'Empuja con la punta del pie, rodillas casi bloqueadas.'),
  ex('gemelo-unilateral', 'Gemelos a una pierna', 'gemelos', [], 'calf', 0, 15, 'pierna', 'Apóyate en la pared y busca el máximo recorrido.'),
  ex('crunch-polea', 'Crunch en polea', 'abdominales', [], 'crunch', 1, 30, 'cardio', 'Flexiona la columna, no la cadera.'),
  ex('elev-piernas', 'Elevación de piernas colgado', 'abdominales', ['antebrazos'], 'crunch', 0, 0, 'cardio', 'Sube la pelvis, no solo las piernas.'),
  ex('rueda', 'Rueda abdominal', 'abdominales', ['espalda'], 'crunch', 0, 0, 'cardio', 'Retroversión pélvica constante: sin arquear la lumbar.'),
  ex('plancha', 'Plancha lastrada', 'abdominales', [], 'crunch', 0, 10, 'cardio', 'Cuerpo en línea recta y glúteos apretados.'),
];

export const MEALS: Meal[] = [
  { id: 'desayuno-pro', name: 'Desayuno proteico', kcal: 650, protein: 45, carbs: 60, fat: 22, price: 18, icon: '🍳' },
  { id: 'pollo-arroz', name: 'Pollo con arroz', kcal: 800, protein: 65, carbs: 90, fat: 18, price: 24, icon: '🍗' },
  { id: 'ternera-patata', name: 'Ternera con patata', kcal: 850, protein: 60, carbs: 70, fat: 32, price: 30, icon: '🥩' },
  { id: 'salmon', name: 'Salmón con verduras', kcal: 620, protein: 48, carbs: 25, fat: 36, price: 34, icon: '🐟' },
  { id: 'batido', name: 'Batido de proteína', kcal: 280, protein: 40, carbs: 20, fat: 4, price: 12, icon: '🥤' },
  { id: 'pasta', name: 'Pasta con atún', kcal: 780, protein: 52, carbs: 105, fat: 16, price: 20, icon: '🍝' },
  { id: 'huevos', name: 'Tortilla de 6 huevos', kcal: 520, protein: 38, carbs: 6, fat: 38, price: 14, icon: '🥚' },
  { id: 'yogur', name: 'Yogur griego con frutos secos', kcal: 420, protein: 30, carbs: 28, fat: 20, price: 15, icon: '🥣' },
  { id: 'burger-fit', name: 'Burger fit de pavo', kcal: 720, protein: 55, carbs: 55, fat: 26, price: 26, icon: '🍔' },
  { id: 'ensalada', name: 'Ensalada de definición', kcal: 350, protein: 35, carbs: 20, fat: 12, price: 16, icon: '🥗' },
  { id: 'avena', name: 'Avena con plátano y miel', kcal: 560, protein: 18, carbs: 95, fat: 10, price: 10, icon: '🍌' },
  { id: 'banquete', name: 'Banquete de volumen', kcal: 1250, protein: 80, carbs: 140, fat: 45, price: 45, icon: '🍖' },
];

export const SUPPLEMENTS: Supplement[] = [
  { id: 'creatina', name: 'Creatina monohidrato', price: 22, desc: 'El suplemento con más evidencia para fuerza y masa.', effect: '+6% fuerza en entrenos' },
  { id: 'proteina', name: 'Proteína whey', price: 35, desc: 'Proteína rápida para cerrar el día.', effect: '+35g proteína al usarla' },
  { id: 'omega3', name: 'Omega 3', price: 18, desc: 'Salud articular y recuperación.', effect: '+8% recuperación' },
  { id: 'magnesio', name: 'Magnesio bisglicinato', price: 16, desc: 'Sueño profundo y relajación muscular.', effect: '+10 sueño' },
  { id: 'vitd', name: 'Vitamina D3', price: 12, desc: 'Soporte hormonal y óseo.', effect: '+3% crecimiento' },
  { id: 'preentreno', name: 'Pre-entreno', price: 28, desc: 'Energía y foco para la sesión.', effect: '+15 energía inmediata' },
  { id: 'zinc', name: 'Zinc', price: 11, desc: 'Soporte inmunológico y hormonal.', effect: '+4% recuperación' },
  { id: 'electrolitos', name: 'Electrolitos', price: 14, desc: 'Hidratación y rendimiento en sesiones largas.', effect: '+25 hidratación' },
];

export const GEAR: Gear[] = [
  { id: 'cinturon', name: 'Cinturón de levantamiento', price: 90, bonus: '+5% fuerza en básicos', kind: 'fuerza', value: 5 },
  { id: 'correas', name: 'Correas de agarre', price: 45, bonus: '+4% en tirones', kind: 'fuerza', value: 4 },
  { id: 'rodilleras', name: 'Rodilleras de neopreno', price: 60, bonus: '-15% riesgo de sobrecarga', kind: 'recuperacion', value: 15 },
  { id: 'zapatillas', name: 'Zapatillas de sentadilla', price: 140, bonus: '+5% en pierna', kind: 'fuerza', value: 5 },
  { id: 'banador', name: 'Bañador de competición', price: 70, bonus: '+3 posing en tarima', kind: 'posing', value: 3 },
  { id: 'tinte', name: 'Tinte profesional', price: 55, bonus: '+4 condición visual', kind: 'posing', value: 4 },
  { id: 'kit-posado', name: 'Kit de posado con espejo', price: 110, bonus: '+20% progreso de posing', kind: 'posing', value: 20 },
  { id: 'camiseta-dm', name: 'Camiseta DARK MUSCLE', price: 40, bonus: '+5% seguidores por publicación', kind: 'estilo', value: 5 },
  { id: 'sudadera-dm', name: 'Sudadera DARK MUSCLE', price: 75, bonus: '+8% seguidores', kind: 'estilo', value: 8 },
  { id: 'reloj', name: 'Reloj deportivo', price: 180, bonus: '+5% recuperación (control de sueño)', kind: 'recuperacion', value: 5 },
  { id: 'pistola', name: 'Pistola de masaje', price: 150, bonus: '+12% recuperación', kind: 'recuperacion', value: 12 },
  { id: 'munequeras', name: 'Muñequeras rígidas', price: 35, bonus: '+3% en empujes', kind: 'fuerza', value: 3 },
];

export const UPGRADES: GymUpgrade[] = [
  { id: 'poleas', name: 'Estación de poleas', price: 400, tier: 1, desc: 'Desbloquea ejercicios de polea (tier 1).' },
  { id: 'maquinas', name: 'Línea de máquinas guiadas', price: 900, tier: 1, desc: 'Prensa, extensiones y curl femoral.' },
  { id: 'racks', name: 'Racks profesionales', price: 1500, tier: 2, desc: '+10% estímulo en ejercicios básicos.' },
  { id: 'zona-posing', name: 'Sala de posing con espejos', price: 1200, tier: 2, desc: '+25% progreso de posing.' },
  { id: 'zona-recuperacion', name: 'Zona de recuperación (sauna)', price: 2500, tier: 2, desc: '+15% recuperación diaria.' },
  { id: 'mancuernas-xl', name: 'Mancuernas hasta 80 kg', price: 2000, tier: 3, desc: 'Desbloquea ejercicios tier 3 y +10% estímulo.' },
  { id: 'sala-escenario', name: 'Escenario de competición propio', price: 4000, tier: 3, desc: 'Simulacros de competición ilimitados con jueces.' },
  { id: 'iluminacion', name: 'Iluminación cinematográfica', price: 1800, tier: 2, desc: '+10% seguidores por contenido.' },
];

export const COACHES: Coach[] = [
  { id: 'coach-base', name: 'Marcos «El Martillo»', weekly: 120, bonus: 8, desc: 'Entrenador de barrio: +8% estímulo y rutinas sólidas.' },
  { id: 'coach-pro', name: 'Elena Vidal (Pro Coach)', weekly: 350, bonus: 16, desc: 'Preparadora de competidores: +16% estímulo y mejor peak.' },
  { id: 'coach-elite', name: 'Dante Romano (Élite IFBB)', weekly: 800, bonus: 26, desc: 'Leyenda viva: +26% estímulo, peak perfecto y contactos.' },
];

export const SPONSORS: Sponsor[] = [
  { id: 'spon-local', name: 'Tienda local IronFood', weekly: 90, minRep: 10, minFollowers: 300, desc: 'Producto gratis semanal y pequeña paga.' },
  { id: 'spon-ropa', name: 'Marca de ropa VULKAN', weekly: 220, minRep: 35, minFollowers: 2500, desc: 'Ropa y paga por contenido.' },
  { id: 'spon-supps', name: 'Suplementos TITAN LABS', weekly: 450, minRep: 60, minFollowers: 10000, desc: 'Contrato completo de suplementación.' },
  { id: 'spon-global', name: 'Apex Nutrition Global', weekly: 1200, minRep: 85, minFollowers: 50000, desc: 'Contrato internacional de élite.' },
];

export const COMPETITIONS: Competition[] = [
  { id: 'local-classic', name: 'Copa Local Classic', category: 'classic', tier: 1, entry: 30, prize: [150, 80, 40], minRep: 0, rivalPower: 22, city: 'Viana' },
  { id: 'local-mens', name: 'Torneo Local Men’s', category: 'mens', tier: 1, entry: 30, prize: [150, 80, 40], minRep: 0, rivalPower: 22, city: 'Viana' },
  { id: 'local-bb', name: 'Open Local Bodybuilding', category: 'bodybuilding', tier: 1, entry: 40, prize: [200, 100, 50], minRep: 0, rivalPower: 26, city: 'Logroño' },
  { id: 'regional-classic', name: 'Campeonato Regional Classic', category: 'classic', tier: 2, entry: 80, prize: [600, 300, 150], minRep: 15, rivalPower: 42, city: 'Bilbao' },
  { id: 'regional-mens', name: 'Regional Men’s Physique', category: 'mens', tier: 2, entry: 80, prize: [600, 300, 150], minRep: 15, rivalPower: 42, city: 'Bilbao' },
  { id: 'regional-bb', name: 'Regional Bodybuilding', category: 'bodybuilding', tier: 2, entry: 100, prize: [800, 400, 200], minRep: 20, rivalPower: 48, city: 'Madrid' },
  { id: 'nacional-classic', name: 'Campeonato Nacional Classic', category: 'classic', tier: 3, entry: 200, prize: [2000, 1000, 500], minRep: 40, rivalPower: 62, city: 'Madrid' },
  { id: 'nacional-mens', name: 'Nacional Men’s Physique', category: 'mens', tier: 3, entry: 200, prize: [2000, 1000, 500], minRep: 40, rivalPower: 62, city: 'Valencia' },
  { id: 'nacional-bb', name: 'Nacional Bodybuilding', category: 'bodybuilding', tier: 3, entry: 250, prize: [3000, 1500, 750], minRep: 45, rivalPower: 68, city: 'Barcelona' },
  { id: 'pro-classic', name: 'Pro Qualifier Classic', category: 'classic', tier: 4, entry: 500, prize: [8000, 4000, 2000], minRep: 65, rivalPower: 80, city: 'Roma' },
  { id: 'pro-bb', name: 'Gran Prix Pro Bodybuilding', category: 'bodybuilding', tier: 4, entry: 600, prize: [12000, 6000, 3000], minRep: 70, rivalPower: 85, city: 'Las Vegas' },
  { id: 'olympia', name: 'DARK MUSCLE WORLD FINAL', category: 'bodybuilding', tier: 5, entry: 1000, prize: [50000, 20000, 10000], minRep: 85, rivalPower: 93, city: 'Las Vegas' },
];

export const RIVALS: Rival[] = [
  { id: 'r1', name: 'Iker «El Toro»', alias: 'EL TORO', power: 25, category: 'bodybuilding', bio: 'Fuerza bruta de gimnasio de barrio. Pierna enorme, posing flojo.', color: '#8a2be2' },
  { id: 'r2', name: 'Santi Roca', alias: 'LA ROCA', power: 34, category: 'classic', bio: 'Líneas clásicas y cintura estrecha. Tu primer gran rival.', color: '#2e8b57' },
  { id: 'r3', name: 'Dani Ferrer', alias: 'FERRER', power: 45, category: 'mens', bio: 'Modelo fitness: condición todo el año y carisma en tarima.', color: '#1e90ff' },
  { id: 'r4', name: 'Marco Silva', alias: 'SILVA', power: 55, category: 'classic', bio: 'Campeón regional. Espalda de cobra y posing milimétrico.', color: '#daa520' },
  { id: 'r5', name: 'Viktor Petrov', alias: 'PETROV', power: 66, category: 'bodybuilding', bio: 'Masa soviética: 118 kg de densidad. Débil en definición.', color: '#b22222' },
  { id: 'r6', name: 'Kai Tanaka', alias: 'TANAKA', power: 74, category: 'mens', bio: 'Perfección estética japonesa. Nunca falla una pose.', color: '#ff69b4' },
  { id: 'r7', name: 'Marcus Reed', alias: 'REED', power: 84, category: 'bodybuilding', bio: 'Pro americano: tamaño, condición y presencia escénica.', color: '#ff8c00' },
  { id: 'r8', name: 'Dorian Kane', alias: 'KANE', power: 94, category: 'bodybuilding', bio: 'La leyenda vigente. El jefe final de tu carrera.', color: '#d4af37' },
];

const J = (o: Record<string, [number, number, number]>) => o;
export const POSES: PoseDef[] = [
  { id: 'doble-biceps', name: 'Doble bíceps frontal', desc: 'Brazos arriba, bíceps apretados y dorsales abiertos.', joints: J({ armL: [0, 0, 2.4], armR: [0, 0, -2.4], foreL: [0, 0, 1.2], foreR: [0, 0, -1.2], legL: [0, 0, 0.15], legR: [0, 0, -0.15] }) },
  { id: 'dorsal-frontal', name: 'Expansión dorsal frontal', desc: 'Manos en la cintura y dorsales desplegados.', joints: J({ armL: [0.4, 0, 0.7], armR: [0.4, 0, -0.7], foreL: [-1.2, 0, 0], foreR: [-1.2, 0, 0] }) },
  { id: 'pecho-lateral', name: 'Pecho de lado', desc: 'Perfil con el pectoral y el brazo presionados.', joints: J({ armL: [-0.8, 0, 0.3], armR: [-1.4, 0, -0.2], foreR: [-1.5, 0, 0], torso: [0, 0.6, 0] }) },
  { id: 'doble-biceps-espalda', name: 'Doble bíceps de espalda', desc: 'Espalda completa: dorsales, trapecio y gemelos.', joints: J({ armL: [0, 0, 2.4], armR: [0, 0, -2.4], foreL: [0, 0, 1.2], foreR: [0, 0, -1.2], torso: [0, 3.14, 0] }) },
  { id: 'triceps-lateral', name: 'Tríceps de lado', desc: 'Brazo extendido atrás mostrando la herradura.', joints: J({ armR: [0.9, 0, -0.3], armL: [-0.5, 0, 0.4], foreL: [-1.8, 0, 0], torso: [0, -0.6, 0] }) },
  { id: 'abdominales-pierna', name: 'Abdominales y pierna', desc: 'Manos tras la cabeza, abdomen marcado y cuádriceps en tensión.', joints: J({ armL: [0, 0, 2.8], armR: [0, 0, -2.8], foreL: [0, 0, 2.2], foreR: [0, 0, -2.2], legR: [-0.5, 0, -0.1] }) },
  { id: 'mas-muscular', name: 'Más muscular', desc: 'La pose de potencia: todo apretado a la vez.', joints: J({ armL: [-0.7, 0, 0.5], armR: [-0.7, 0, -0.5], foreL: [-1.9, 0, 0], foreR: [-1.9, 0, 0], torso: [0.25, 0, 0] }) },
  { id: 'clasica', name: 'Pose clásica de victoria', desc: 'Un brazo al cielo: elegancia de la era dorada.', joints: J({ armR: [0, 0, -3.0], armL: [0.5, 0, 0.9], foreL: [-1.0, 0, 0], torso: [0, 0.4, 0] }) },
];

export const TALENTS: Talent[] = [
  { id: 't-volumen', branch: 'hipertrofia', name: 'Volumen inteligente', desc: '+10% estímulo de hipertrofia', cost: 1 },
  { id: 't-excentrica', branch: 'hipertrofia', name: 'Excéntrica controlada', desc: '+8% estímulo y -10% fatiga', cost: 1, requires: 't-volumen' },
  { id: 't-bombeo', branch: 'hipertrofia', name: 'Bombeo eterno', desc: '+12% estímulo en ejercicios de aislamiento', cost: 2, requires: 't-excentrica' },
  { id: 't-recuperacion', branch: 'hipertrofia', name: 'Recuperación pro', desc: '+15% recuperación diaria', cost: 2, requires: 't-volumen' },
  { id: 't-fuerza', branch: 'fuerza', name: 'Fuerza bruta', desc: '+10% ganancia de fuerza', cost: 1 },
  { id: 't-tecnica', branch: 'fuerza', name: 'Técnica perfecta', desc: '+8% calidad de repetición', cost: 1, requires: 't-fuerza' },
  { id: 't-snc', branch: 'fuerza', name: 'SNC de acero', desc: '-20% fatiga en cargas pesadas', cost: 2, requires: 't-tecnica' },
  { id: 't-record', branch: 'fuerza', name: 'Cazador de récords', desc: '+15% XP en sesiones con récord', cost: 2, requires: 't-fuerza' },
  { id: 't-posing', branch: 'escena', name: 'Posing natural', desc: '+15% progreso de posing', cost: 1 },
  { id: 't-presencia', branch: 'escena', name: 'Presencia escénica', desc: '+4 puntos de jueces en competición', cost: 1, requires: 't-posing' },
  { id: 't-peak', branch: 'escena', name: 'Peak week maestro', desc: 'La condición óptima dura el doble', cost: 2, requires: 't-presencia' },
  { id: 't-carisma', branch: 'escena', name: 'Carisma viral', desc: '+20% seguidores por contenido', cost: 2, requires: 't-posing' },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a-primera', name: 'Primer hierro', desc: 'Completa tu primer entrenamiento', icon: '🏋️' },
  { id: 'a-10', name: 'Constancia', desc: 'Completa 10 entrenamientos', icon: '🔥' },
  { id: 'a-50', name: 'Máquina', desc: 'Completa 50 entrenamientos', icon: '⚙️' },
  { id: 'a-100', name: 'Imparable', desc: 'Completa 100 entrenamientos', icon: '🚀' },
  { id: 'a-series100', name: '100 series', desc: 'Acumula 100 series', icon: '💪' },
  { id: 'a-series1000', name: '1000 series', desc: 'Acumula 1000 series', icon: '🏔️' },
  { id: 'a-debut', name: 'Debut en tarima', desc: 'Compite por primera vez', icon: '🎭' },
  { id: 'a-podio', name: 'Primer podio', desc: 'Termina entre los 3 primeros', icon: '🥉' },
  { id: 'a-campeon', name: 'Campeón', desc: 'Gana una competición', icon: '🥇' },
  { id: 'a-3titulos', name: 'Coleccionista', desc: 'Gana 3 competiciones', icon: '🏆' },
  { id: 'a-pro', name: 'Tarjeta Pro', desc: 'Alcanza la etapa Pro', icon: '💳' },
  { id: 'a-leyenda', name: 'LEYENDA', desc: 'Alcanza la etapa Leyenda', icon: '👑' },
  { id: 'a-nivel10', name: 'Nivel 10', desc: 'Alcanza el nivel 10', icon: '⭐' },
  { id: 'a-nivel25', name: 'Nivel 25', desc: 'Alcanza el nivel 25', icon: '🌟' },
  { id: 'a-rico', name: 'Primeros 5000', desc: 'Acumula 5000 monedas', icon: '💰' },
  { id: 'a-gym', name: 'Mi gimnasio', desc: 'Compra tu propio gimnasio', icon: '🏢' },
  { id: 'a-sponsor', name: 'Patrocinado', desc: 'Firma tu primer patrocinio', icon: '🤝' },
  { id: 'a-seguidores', name: '10K seguidores', desc: 'Alcanza 10000 seguidores', icon: '📱' },
  { id: 'a-simetria', name: 'Simetría perfecta', desc: 'Simetría superior a 90', icon: '⚖️' },
  { id: 'a-condicion', name: 'Condición de tarima', desc: 'Grasa corporal por debajo del 8%', icon: '🔪' },
  { id: 'a-masa', name: 'Monstruo', desc: 'Tamaño medio superior a 75', icon: '🦍' },
  { id: 'a-racha7', name: 'Semana perfecta', desc: 'Racha de 7 días', icon: '📅' },
  { id: 'a-racha30', name: 'Mes de hierro', desc: 'Racha de 30 días', icon: '🗓️' },
  { id: 'a-temporada', name: 'Estrella de temporada', desc: 'Completa una temporada', icon: '🎖️' },
];

export const STORY: StoryChapter[] = [
  { id: 's1', title: 'Capítulo 1: El primer día', text: 'Entras en el gimnasio y un veterano se ríe de tu físico. El entrenador Marcos te observa desde la esquina.', choices: [
    { label: 'Ignorar y entrenar en silencio', result: 'Marcos asiente: «Este chico tiene cabeza». Te ofrece consejos gratis.', rep: 2, coins: 0, morale: 5 },
    { label: 'Responderle en su cara', result: 'El gimnasio entero te mira. Ganas respeto… y un enemigo: Iker «El Toro».', rep: 4, coins: 0, morale: 2 },
    { label: 'Pedirle que te enseñe', result: 'Sorprendido, te corrige la técnica. Aprendes más en un día que en un mes.', rep: 1, coins: 0, morale: 8 } ] },
  { id: 's2', title: 'Capítulo 2: La primera rivalidad', text: 'Santi Roca te reta en redes: «Nos vemos en la Copa Local». Su físico clásico impresiona.', choices: [
    { label: 'Aceptar el reto públicamente', result: 'El reto se viraliza en tu ciudad. La presión sube, pero también tu nombre.', rep: 5, coins: 50, morale: 3 },
    { label: 'Entrenar en secreto y sorprender', result: 'Trabajas en silencio. Santi no sabrá lo que viene.', rep: 2, coins: 0, morale: 6 } ] },
  { id: 's3', title: 'Capítulo 3: La oferta dudosa', text: 'Un desconocido te ofrece «atajos» para crecer el doble de rápido, fuera de las reglas de la federación.', choices: [
    { label: 'Rechazar: limpio y con honor', result: 'Tu reputación de atleta natural crece. Las marcas lo notan.', rep: 8, coins: 0, morale: 10 },
    { label: 'Escuchar la oferta…', result: 'Te alejas con dudas. La tentación queda, pero tu carrera sigue limpia por ahora.', rep: -3, coins: 0, morale: -5 } ] },
  { id: 's4', title: 'Capítulo 4: La lesión', text: 'Un tirón en el hombro te obliga a bajar el ritmo dos semanas. El Regional se acerca.', choices: [
    { label: 'Rehabilitar con paciencia', result: 'Vuelves más fuerte y con mejor técnica. La paciencia paga.', rep: 3, coins: -50, morale: 4 },
    { label: 'Forzar y competir igual', result: 'Compites con dolor. El público valora tu coraje, pero el hombro lo nota.', rep: 6, coins: 100, morale: -4 } ] },
  { id: 's5', title: 'Capítulo 5: El contrato', text: 'VULKAN te ofrece patrocinio si grabas contenido semanal. Exige tiempo fuera del gimnasio.', choices: [
    { label: 'Firmar y crear contenido', result: 'Tu audiencia explota. El dinero llega, el tiempo escasea.', rep: 6, coins: 300, morale: 2 },
    { label: 'Priorizar la tarima', result: 'Rechazas por ahora. Tu físico lo agradece; la oferta volverá.', rep: 4, coins: 0, morale: 6 } ] },
  { id: 's6', title: 'Capítulo 6: La leyenda espera', text: 'Dorian Kane, la leyenda vigente, declara: «El chico de DARK MUSCLE es el futuro… si sobrevive a mi era».', choices: [
    { label: 'Responder: «Tu era termina conmigo»', result: 'La frase da la vuelta al mundo del culturismo. Kane sonríe: por fin un rival.', rep: 12, coins: 500, morale: 8 },
    { label: 'Respeto total al campeón', result: 'Kane te invita a entrenar con él una semana. Una masterclass viviente.', rep: 10, coins: 200, morale: 12 } ] },
];

export const PRESET_ROUTINES: Routine[] = [
  { id: 'ppl', name: 'Push / Pull / Legs', days: [
    { name: 'Empuje', exerciseIds: ['press-banca', 'press-inclinado', 'press-militar', 'elev-lat', 'extension-polea', 'frances'] },
    { name: 'Tirón', exerciseIds: ['dominadas', 'remo-barra', 'jalon', 'face-pull', 'curl-barra', 'curl-martillo'] },
    { name: 'Pierna', exerciseIds: ['sentadilla', 'prensa', 'rumano', 'curl-femoral', 'gemelo-pie', 'crunch-polea'] } ] },
  { id: 'upper-lower', name: 'Torso / Pierna', days: [
    { name: 'Torso', exerciseIds: ['press-banca', 'remo-barra', 'press-militar', 'jalon', 'curl-inclinado', 'press-cerrado'] },
    { name: 'Pierna', exerciseIds: ['sentadilla', 'hip-thrust', 'extension-pierna', 'rumano', 'gemelo-sentado', 'elev-piernas'] } ] },
  { id: 'fullbody', name: 'Full Body 3 días', days: [
    { name: 'Cuerpo completo', exerciseIds: ['sentadilla', 'press-banca', 'remo-barra', 'press-militar', 'curl-barra', 'gemelo-pie'] } ] },
  { id: 'weider', name: 'Weider clásica (5 días)', days: [
    { name: 'Pecho', exerciseIds: ['press-banca', 'press-inclinado', 'aperturas', 'fondos'] },
    { name: 'Espalda', exerciseIds: ['peso-muerto', 'dominadas', 'remo-barra', 'jalon'] },
    { name: 'Pierna', exerciseIds: ['sentadilla', 'prensa', 'rumano', 'curl-femoral', 'gemelo-pie'] },
    { name: 'Hombro', exerciseIds: ['press-militar', 'elev-lat', 'pajaros', 'face-pull'] },
    { name: 'Brazos', exerciseIds: ['curl-barra', 'curl-predicador', 'press-cerrado', 'extension-polea'] } ] },
];

export const TECHNIQUES = [
  { id: 'normal', name: 'Normal', mult: 1, fatigue: 1, desc: 'Series rectas con descanso completo.' },
  { id: 'tempo', name: 'Tempo 3-1-3', mult: 1.12, fatigue: 1.05, desc: 'Excéntrica lenta: más tensión mecánica.' },
  { id: 'dropset', name: 'Drop set', mult: 1.25, fatigue: 1.4, desc: 'Al fallo, baja el peso y sigue sin descanso.' },
  { id: 'restpause', name: 'Rest-pause', mult: 1.2, fatigue: 1.3, desc: 'Mini-descansos de 15s para exprimir repeticiones.' },
  { id: 'superset', name: 'Superserie', mult: 1.15, fatigue: 1.2, desc: 'Dos ejercicios seguidos sin descanso.' },
  { id: 'parciales', name: 'Parciales estiradas', mult: 1.18, fatigue: 1.15, desc: 'Repeticiones parciales en posición de estiramiento.' },
];

export const ZONES = [
  { id: 'recepcion', name: 'Recepción', x: 0, z: 14, desc: 'Tu punto de partida. Revisa misiones y noticias.' },
  { id: 'pecho', name: 'Zona de pecho', x: -12, z: 4, desc: 'Bancos, racks y poleas de pecho.' },
  { id: 'espalda', name: 'Zona de espalda', x: 12, z: 4, desc: 'Dominadas, remos y peso muerto.' },
  { id: 'pierna', name: 'Zona de pierna', x: -12, z: -8, desc: 'Sentadillas, prensa y gemelos.' },
  { id: 'brazos', name: 'Zona de brazos y hombro', x: 12, z: -8, desc: 'Mancuernas, poleas y predicador.' },
  { id: 'cardio', name: 'Cardio y abdomen', x: 0, z: -14, desc: 'Cintas, bicis y zona de core.' },
  { id: 'vestuario', name: 'Vestuario', x: -16, z: 12, desc: 'Cambia tu ropa y accesorios.' },
  { id: 'tienda', name: 'Tienda deportiva', x: 16, z: 12, desc: 'Comida, suplementos y equipamiento.' },
  { id: 'casa', name: 'Tu casa', x: -16, z: -14, desc: 'Duerme, cocina y recupera.' },
  { id: 'escenario', name: 'Escenario de competición', x: 0, z: -20, desc: 'Tarima, jueces y gloria.' },
];
