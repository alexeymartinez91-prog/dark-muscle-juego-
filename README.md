# DARK MUSCLE: BODYBUILDING SIMULATOR

**BUILD YOUR LEGACY**

Videojuego completo de simulación de culturismo en 3D, jugable en el navegador del móvil y el ordenador, instalable como PWA.

## Qué incluye

- **Mundo 3D explorable** (Three.js / React Three Fiber): gimnasio completo con zonas de pecho, espalda, pierna, brazos, cardio, vestuario, tienda, casa y escenario de competición. Joystick táctil, cámara en primera y tercera persona, NPCs.
- **Culturista personalizable**: rostro/pelo, altura, estructura corporal, ropa y accesorios. El cuerpo 3D cambia con tu progreso real: cada grupo muscular crece, la grasa se ve, la simetría importa.
- **Entrenamiento profundo**: 44 ejercicios en 11 grupos musculares con animaciones 3D, selección de carga/series/repeticiones, descansos, técnicas avanzadas (drop set, rest-pause, superserie, tempo, parciales) y mini-juego de técnica. Rutinas predefinidas (PPL, Torso/Pierna, Full Body, Weider) y creador de rutinas.
- **Simulación corporal interconectada**: hipertrofia por grupo, fuerza, fatiga, recuperación, nutrición (calorías y proteína), hidratación, sueño, grasa corporal, condición y peak week. El crecimiento se consolida al dormir.
- **Modo carrera**: de Principiante a Leyenda, con 6 capítulos de historia con decisiones, 8 rivales, reputación, seguidores y contenido.
- **Competiciones**: Classic Physique, Men's Physique y Bodybuilding en 12 torneos, poses obligatorias con mini-juego, 3 jueces, clasificaciones, premios y trofeos.
- **Economía**: monedas, premios, tienda de suplementos y equipamiento, mejoras del gimnasio que desbloquean ejercicios, entrenadores, patrocinadores y gimnasio propio con ingresos.
- **Retención sin pagos**: misiones diarias y semanales, temporadas de 28 días con recompensas gratuitas, 24 logros, árbol de talentos, colecciones y retos comunitarios.
- **Comunidad**: clasificación de físicos, códigos para comparar físicos con amigos sin servidor, y arquitectura online documentada para conectar backend.
- **PWA**: instalable, funciona sin conexión tras la primera carga, guardado persistente en el dispositivo con exportar/importar.

## Tecnología

React + TypeScript + Vite + Three.js (React Three Fiber). Sin backend: todo el estado vive en el navegador (localStorage).

## Desarrollo

```bash
npm install
npm run dev
```

## Publicación (GitHub Pages)

```bash
npm run build   # genera la carpeta docs/
```

GitHub Pages sirve la rama `main`, carpeta `/docs`.

## Documentación

- `docs-src/ARCHITECTURE.md` — arquitectura y sistemas.
- `docs-src/ONLINE.md` — diseño del multijugador online real y dependencias externas.

## Nota

Juego de simulación con fines de entretenimiento. La nutrición y el entrenamiento mostrados son orientativos y no sustituyen el consejo de profesionales sanitarios o deportivos. Solo se representan suplementos legales y prácticas deportivas seguras.
