# Arquitectura — DARK MUSCLE: BODYBUILDING SIMULATOR

## Capas

```
src/
  game/    Motor del juego (sin UI): tipos, datos, simulación, guardado
    types.ts    Tipos del estado y entidades
    data.ts     Contenido: 44 ejercicios, comidas, suplementos, equipo,
                mejoras, entrenadores, patrocinadores, 12 competiciones,
                8 rivales, 8 poses, 12 talentos, 24 logros, historia, rutinas
    engine.ts   Simulación: entrenamiento, sueño/día, competición,
                misiones, logros, economía, clasificaciones
    store.tsx   Estado global React + persistencia localStorage
  three/   Escena 3D (React Three Fiber)
    Bodybuilder.tsx  Personaje procedural: escala por grupo muscular,
                     animaciones de ejercicio, poses y caminar
    GymScene.tsx     Mundo: zonas, equipamiento, NPCs, movimiento,
                     colisiones, cámaras 1ª/3ª persona, detección de zona
  ui/      Pantallas del juego
    WorldScreen, TrainPanel, BodyPanel, NutritionPanel, CareerPanel,
    CompetePanel, ShopPanel, MissionsPanel, CommunityPanel,
    ProfilePanel, Creator, components (barras, mini-juego de timing)
```

## Bucle de juego

1. **Entrenar** genera estímulo por grupo muscular (volumen × intensidad × técnica × fatiga × energía × talentos/equipo/entrenador) y fatiga.
2. **Comer** aporta calorías y proteína; los suplementos modifican fuerza/recuperación.
3. **Dormir** consolida el crecimiento según recuperación (sueño + proteína + suplementos), ajusta la grasa por balance calórico, renueva misiones y aplica el balance semanal (patrocinios − entrenador + gimnasio propio).
4. **Competir** puntúa tamaño, simetría, condición y posing con pesos por categoría; los jueces añaden varianza; el mini-juego de poses aporta hasta ±4 puntos.
5. **Progresar**: XP → niveles → talentos; reputación y victorias → etapas de carrera y torneos mayores; monedas → equipo, mejoras, entrenadores, patrocinios y gimnasio propio.

## Rendimiento móvil

- Geometría procedural ligera (primitivas), sin texturas externas.
- Calidad configurable: resolución (DPR), sombras y antialias.
- Iluminación cinematográfica con pocos focos; niebla para recortar distancia.
- Objetivo 30-60 FPS en móviles medios.

## Guardado

- Automático en `localStorage` tras cada cambio.
- Exportar/importar partida con código Base64 (copia de seguridad y cambio de dispositivo).
- Códigos de físico para comparar con amigos sin servidor.

## Ampliación

- Nuevos ejercicios, torneos o rivales: añadir entradas en `data.ts` (el motor los recoge sin cambios).
- Nuevas zonas 3D: añadir a `ZONES` y equipamiento en `GymScene`.
- Online real: ver `ONLINE.md`.
