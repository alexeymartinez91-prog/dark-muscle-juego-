# Multijugador online — arquitectura y dependencias

## Estado actual (sin servidor)

El juego es completo y jugable sin backend:

- **Liga local**: clasificación con 8 rivales de IA cuya puntuación evoluciona por días.
- **Comparación de físicos sin servidor**: código de físico (Base64 con nombre, puntuación, tamaño y grasa) que se comparte por cualquier canal y se importa en otro dispositivo.
- **Reto comunitario semanal**: marcador compartido simulado con la IA de la liga.
- **Competiciones**: contra rivales de IA con jueces simulados.

Ninguna pantalla promete jugadores reales conectados: la interfaz lo indica.

## Dependencia externa para online real

Para clasificaciones globales en vivo, visitas a gimnasios de otros jugadores y competiciones online reales se necesita un backend. Opciones:

1. **Supabase** (recomendado, nivel gratuito): PostgreSQL + Auth + Realtime.
2. Servidor propio Node.js + PostgreSQL.

## Esquema de base de datos propuesto

```sql
create table profiles (
  id uuid primary key,
  username text unique not null,
  physique_score numeric not null,
  avg_size numeric not null,
  body_fat numeric not null,
  level int not null,
  reputation int not null,
  gym_level int not null default 0,
  updated_at timestamptz default now()
);

create table competition_entries (
  id uuid primary key,
  profile_id uuid references profiles(id),
  competition_id text not null,
  score numeric not null,
  pose_quality numeric not null,
  created_at timestamptz default now()
);

create table community_challenges (
  id uuid primary key,
  week_start date not null,
  target int not null,
  progress int not null default 0
);

create table challenge_contributions (
  id uuid primary key,
  challenge_id uuid references community_challenges(id),
  profile_id uuid references profiles(id),
  points int not null,
  created_at timestamptz default now()
);
```

## API / flujo de sincronización

- Al abrir el juego con sesión: `GET /profiles/me` y fusión con el guardado local (el local manda en progreso; el servidor guarda la foto pública del físico).
- Tras cada competición o al dormir: `POST /profiles/me/physique` con la puntuación calculada por el mismo motor (`physiqueScore` en `src/game/engine.ts`, reutilizable en servidor para anti-trampas básico).
- Clasificación global: `GET /leaderboard?category=bodybuilding` ordenado por `physique_score`.
- Competición online asíncrona: cada jugador envía su puntuación y calidad de posing en una ventana de 48 h; el servidor ordena y reparte premios al cerrar la ventana (misma lógica de `runCompetition`).
- Visitas a gimnasios: el estado público incluye `gym_level` y mejoras; el cliente renderiza el gimnasio del visitante con la misma escena 3D parametrizada.
- Retos comunitarios: contribuciones atómicas con `increment` en servidor; Realtime de Supabase para el marcador en vivo.

## Anti-trampas (mínimo viable)

- El servidor recalcula la puntuación desde los datos del físico enviados, no acepta la puntuación declarada.
- Límites de ritmo: máximo una competición puntuada por torneo y ventana.
- El progreso local sigue siendo la fuente de verdad del modo carrera; el online solo publica fotos del físico y resultados.

## Pasos para activarlo

1. Crear proyecto Supabase y ejecutar el esquema SQL.
2. Activar Auth por correo o anónimo.
3. Añadir `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` al build.
4. Sustituir las funciones de `CommunityPanel` (liga local) por las llamadas anteriores manteniendo la misma interfaz.
