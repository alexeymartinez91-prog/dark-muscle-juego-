import React, { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Bodybuilder from './Bodybuilder';
import type { GameState, AnimType } from '../game/types';
import { ZONES, POSES } from '../game/data';

export interface InputRef { x: number; y: number; yaw: number; }

const OBSTACLES: { x: number; z: number; r: number }[] = [
  { x: -12, z: 4, r: 2.2 }, { x: 12, z: 4, r: 2.2 }, { x: -12, z: -8, r: 2.4 }, { x: 12, z: -8, r: 2.2 },
  { x: 0, z: -14, r: 1.8 }, { x: 0, z: -20, r: 3.4 }, { x: 16, z: 12, r: 1.8 }, { x: -16, z: -14, r: 2 },
  { x: -6, z: 10, r: 1.4 }, { x: 6, z: 10, r: 1.4 }, { x: -6, z: -3, r: 1.4 }, { x: 6, z: -3, r: 1.4 },
];

function Bench({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.4, 0.1, 1.5]} /><meshStandardMaterial color="#34343f" roughness={0.8} /></mesh>
      <mesh position={[0, 0.22, 0.5]}><boxGeometry args={[0.35, 0.45, 0.08]} /><meshStandardMaterial color="#5c5c6a" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[0, 0.22, -0.5]}><boxGeometry args={[0.35, 0.45, 0.08]} /><meshStandardMaterial color="#5c5c6a" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[0, 1.0, -0.55]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 2.0, 8]} /><meshStandardMaterial color="#9a9aa5" metalness={0.9} roughness={0.25} /></mesh>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 1.0, -0.55]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.28, 0.28, 0.09, 18]} /><meshStandardMaterial color="#26262e" roughness={0.6} /></mesh>
      ))}
    </group>
  );
}
function Rack({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 1.15, 0]} castShadow><boxGeometry args={[0.1, 2.3, 0.1]} /><meshStandardMaterial color="#4e4e5e" metalness={0.8} roughness={0.35} /></mesh>
      ))}
      <mesh position={[0, 2.25, 0]}><boxGeometry args={[1.5, 0.1, 0.1]} /><meshStandardMaterial color="#4e4e5e" metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 2.1, 8]} /><meshStandardMaterial color="#9a9aa5" metalness={0.9} roughness={0.25} /></mesh>
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.34, 0.34, 0.1, 18]} /><meshStandardMaterial color="#c8102e" roughness={0.5} /></mesh>
      ))}
    </group>
  );
}
function CableTower({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[0.7, 2.2, 0.5]} /><meshStandardMaterial color="#42424f" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[0, 2.05, 0.3]}><boxGeometry args={[0.5, 0.08, 0.08]} /><meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 1.7, 0.3]}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /><meshStandardMaterial color="#888" metalness={0.9} /></mesh>
    </group>
  );
}
function DumbbellRack({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[2.2, 0.08, 0.4]} /><meshStandardMaterial color="#4e4e5e" metalness={0.8} roughness={0.35} /></mesh>
      {[-0.9, -0.45, 0, 0.45, 0.9].map((x, i) => (
        <group key={x} position={[x, 0.62, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.3, 6]} /><meshStandardMaterial color="#9a9aa5" metalness={0.9} /></mesh>
          {[-0.13, 0.13].map((dx) => (
            <mesh key={dx} position={[dx, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07 + i * 0.012, 0.07 + i * 0.012, 0.06, 10]} /><meshStandardMaterial color="#2a2a34" roughness={0.5} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
function Treadmill({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.7, 0.14, 1.7]} /><meshStandardMaterial color="#191920" roughness={0.7} /></mesh>
      <mesh position={[0, 0.75, -0.8]}><boxGeometry args={[0.6, 0.5, 0.06]} /><meshStandardMaterial color="#0d2b3a" emissive="#1e90ff" emissiveIntensity={0.35} /></mesh>
    </group>
  );
}
function LegPress({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.5, 0]} rotation={[0.6, 0, 0]} castShadow><boxGeometry args={[0.8, 1.6, 0.15]} /><meshStandardMaterial color="#23232c" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0.35, 0.6]}><boxGeometry args={[0.55, 0.12, 0.5]} /><meshStandardMaterial color="#34343f" roughness={0.8} /></mesh>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 1.0, -0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.1, 16]} /><meshStandardMaterial color="#111116" /></mesh>
      ))}
    </group>
  );
}

function Environment({ quality }: { quality: string }) {
  const shadows = quality !== 'baja';
  return (
    <group>
      {/* Paneles de luz del techo */}
      {[-14, -7, 0, 7, 14].map((x) => [-12, 0, 12].map((z) => (
        <mesh key={x + '-' + z} position={[x, 4.6, z]}>
          <boxGeometry args={[3.2, 0.08, 1.4]} />
          <meshStandardMaterial color="#f4f6ff" emissive="#dfe8ff" emissiveIntensity={1.6} />
        </mesh>
      )))}
      <CeilingFan position={[-8, 4.3, 0]} />
      <CeilingFan position={[8, 4.3, 0]} />
      <CeilingFan position={[0, 4.3, -8]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3]} receiveShadow>
        <planeGeometry args={[42, 44]} />
        <meshStandardMaterial color="#3d3d50" roughness={0.8} />
      </mesh>
      {/* Líneas rojas del suelo */}
      {[-12, 0, 12].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -3]}>
          <planeGeometry args={[0.18, 40]} /><meshStandardMaterial color="#c8102e" emissive="#c8102e" emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* Paredes */}
      <mesh position={[0, 2.2, 17.5]}><boxGeometry args={[42, 4.4, 0.3]} /><meshStandardMaterial color="#5a5a76" roughness={0.9} /></mesh>
      <mesh position={[0, 2.2, -24]}><boxGeometry args={[42, 4.4, 0.3]} /><meshStandardMaterial color="#5a5a76" roughness={0.9} /></mesh>
      <mesh position={[-20.5, 2.2, -3]}><boxGeometry args={[0.3, 4.4, 42]} /><meshStandardMaterial color="#5a5a76" roughness={0.9} /></mesh>
      <mesh position={[20.5, 2.2, -3]}><boxGeometry args={[0.3, 4.4, 42]} /><meshStandardMaterial color="#5a5a76" roughness={0.9} /></mesh>
      {/* Panel dorado trasero */}
      <mesh position={[0, 3.1, 17.3]}><boxGeometry args={[14, 0.5, 0.05]} /><meshStandardMaterial color="#d4af37" emissive="#d4af37" emissiveIntensity={0.35} metalness={0.8} /></mesh>
      <mesh position={[0, 2.4, 17.3]}><boxGeometry args={[18, 0.18, 0.05]} /><meshStandardMaterial color="#c8102e" emissive="#c8102e" emissiveIntensity={0.6} /></mesh>

      {/* Zona pecho */}
      <Bench position={[-13, 0, 3]} rotation={0.4} /><Bench position={[-11, 0, 5.5]} rotation={-0.3} /><CableTower position={[-14, 0, 6]} />
      {/* Zona espalda */}
      <Rack position={[13, 0, 3]} rotation={-0.4} /><CableTower position={[11, 0, 6]} rotation={Math.PI} />
      <mesh position={[12, 2.2, 1.5]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 1.6, 8]} /><meshStandardMaterial color="#9a9aa5" metalness={0.9} /></mesh>
      {/* Zona pierna */}
      <Rack position={[-13, 0, -9]} rotation={0.3} /><LegPress position={[-11, 0, -6.5]} rotation={-0.5} />
      {/* Zona brazos */}
      <DumbbellRack position={[12, 0, -10]} /><DumbbellRack position={[12, 0, -6]} rotation={Math.PI} /><CableTower position={[14.5, 0, -8]} rotation={-Math.PI / 2} />
      {/* Cardio */}
      <Treadmill position={[-1.5, 0, -14]} /><Treadmill position={[1.5, 0, -14]} />
      {/* Vestuario */}
      {[-17.5, -16.5, -15.5].map((x) => (
        <mesh key={x} position={[x, 1.0, 13.5]}><boxGeometry args={[0.8, 2.0, 0.5]} /><meshStandardMaterial color="#3a3a44" metalness={0.6} roughness={0.4} /></mesh>
      ))}
      {/* Tienda */}
      <mesh position={[16, 0.55, 13]}><boxGeometry args={[3, 1.1, 1]} /><meshStandardMaterial color="#23232c" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[16, 1.6, 14.5]}><boxGeometry args={[3.4, 0.15, 0.1]} /><meshStandardMaterial color="#d4af37" emissive="#d4af37" emissiveIntensity={0.4} /></mesh>
      {/* Casa */}
      <mesh position={[-17, 0.3, -15]}><boxGeometry args={[2.2, 0.5, 1.2]} /><meshStandardMaterial color="#2b2b36" roughness={0.8} /></mesh>
      <mesh position={[-17.8, 0.62, -15]}><boxGeometry args={[0.5, 0.18, 0.8]} /><meshStandardMaterial color="#e8e8ee" roughness={0.9} /></mesh>
      <mesh position={[-14.5, 0.5, -13]}><boxGeometry args={[1.6, 0.9, 0.9]} /><meshStandardMaterial color="#7a0e22" roughness={0.85} /></mesh>
      {/* Escenario */}
      <mesh position={[0, 0.3, -21]} receiveShadow><boxGeometry args={[12, 0.6, 5]} /><meshStandardMaterial color="#1a1a22" roughness={0.5} metalness={0.3} /></mesh>
      <mesh position={[0, 2.6, -23.4]}><boxGeometry args={[12, 4.4, 0.2]} /><meshStandardMaterial color="#0d0d12" emissive="#c8102e" emissiveIntensity={0.12} /></mesh>
      {[-4, 0, 4].map((x) => (
        <mesh key={x} position={[x, 4.4, -21.5]}><sphereGeometry args={[0.12, 8, 8]} /><meshStandardMaterial color="#fff" emissive="#ffe9a8" emissiveIntensity={2} /></mesh>
      ))}
      {/* Recepción */}
      <mesh position={[0, 0.55, 15.5]}><boxGeometry args={[4, 1.1, 1]} /><meshStandardMaterial color="#23232c" metalness={0.5} roughness={0.4} /></mesh>

      <ambientLight intensity={1.7} />
      <hemisphereLight args={["#cfe0ff", "#3a2630", 1.15]} />
      <directionalLight position={[10, 16, 8]} intensity={2.9} castShadow={shadows} shadow-mapSize={[1024, 1024]} />
      <spotLight position={[0, 7, -17]} angle={0.6} penumbra={0.5} intensity={120} color="#ffe9a8" target-position={[0, 1, -21]} />
      <pointLight position={[-12, 3.5, 4]} intensity={48} color="#ff5a6e" distance={22} />
      <pointLight position={[12, 3.5, 4]} intensity={44} color="#ffd9a0" distance={22} />
      <pointLight position={[-12, 3.5, -8]} intensity={48} color="#ff5a6e" distance={22} />
      <pointLight position={[12, 3.5, -8]} intensity={44} color="#ffd9a0" distance={22} />
      <pointLight position={[0, 3.5, -14]} intensity={38} color="#9fd8ff" distance={20} />
      <pointLight position={[-16, 3, -14]} intensity={30} color="#ffb37a" distance={18} />
      <pointLight position={[0, 3.5, 12]} intensity={38} color="#d4af37" distance={18} />
    </group>
  );
}

interface SceneProps {
  state: GameState;
  input: React.MutableRefObject<InputRef>;
  cameraMode: 'tercera' | 'primera';
  onZone: (zoneId: string | null) => void;
}


// ---------- Mundo vivo: NPCs con rutinas propias ----------
const STATIONS: { pos: [number, number]; anim: AnimType; face: number }[] = [
  { pos: [-12, 6.6], anim: 'press', face: Math.PI },
  { pos: [-9.4, 4], anim: 'fly', face: -Math.PI / 2 },
  { pos: [12, 6.6], anim: 'row', face: Math.PI },
  { pos: [9.4, 4], anim: 'pull', face: Math.PI / 2 },
  { pos: [-12, -5.4], anim: 'squat', face: 0 },
  { pos: [12, -5.4], anim: 'deadlift', face: 0 },
  { pos: [-6, 8.4], anim: 'curl', face: Math.PI },
  { pos: [6, 8.4], anim: 'raise', face: Math.PI },
  { pos: [-6, -1.4], anim: 'extension', face: 0 },
  { pos: [6, -1.4], anim: 'crunch', face: 0 },
];
const WAYPOINTS: [number, number][] = [[0, 8], [-8, 0], [8, 0], [0, -6], [-16, 12], [15, 9], [-16, -11], [0, 14], [-4, -11], [4, -11], [-15, 2], [15, -2]];
const POSE_SPOT: [number, number] = [15, 9];
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function makeNameTexture(name: string) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d')!;
  g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center';
  g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(name, 128, 42);
  g.fillStyle = '#ffffff'; g.fillText(name, 128, 42);
  return new THREE.CanvasTexture(c);
}

type NpcKind = 'trainer' | 'wander' | 'runner' | 'poser';
function NpcAgent({ state, kind, start }: { state: GameState; kind: NpcKind; start: [number, number] }) {
  const group = useRef<THREE.Group>(null!);
  const speedRef = useRef(0);
  const pos = useRef(new THREE.Vector3(start[0], kind === 'runner' ? 0.18 : 0, start[1]));
  const target = useRef(new THREE.Vector3(start[0], 0, start[1]));
  const facing = useRef(kind === 'runner' ? Math.PI : rand(0, Math.PI * 2));
  const faceTarget = useRef(facing.current);
  const phase = useRef<'walk' | 'act'>('act');
  const timer = useRef(rand(1, 4));
  const stuck = useRef(0);
  const lastPos = useRef(pos.current.clone());
  const stationIdx = useRef(-1);
  const [mode, setMode] = useState<'idle' | 'walk' | 'exercise' | 'pose'>('idle');
  const [anim, setAnim] = useState<AnimType>('press');
  const [pose, setPose] = useState(POSES[0].joints);
  const nameTex = useMemo(() => makeNameTexture(state.profile.name), [state.profile.name]);

  const goTo = (x: number, z: number) => { target.current.set(x, 0, z); phase.current = 'walk'; setMode('walk'); stuck.current = 0; };
  const startAct = () => {
    phase.current = 'act';
    if (kind === 'trainer') {
      const st = STATIONS[stationIdx.current];
      setAnim(st.anim); setMode('exercise'); faceTarget.current = st.face; timer.current = rand(7, 12);
    } else if (kind === 'poser') {
      setPose(pick(POSES).joints); setMode('pose'); faceTarget.current = Math.PI; timer.current = rand(3.5, 5);
    } else {
      if (Math.random() < 0.45) { setPose(pick(POSES).joints); setMode('pose'); timer.current = rand(3, 5); }
      else { setMode('idle'); timer.current = rand(3, 6); }
      faceTarget.current = rand(0, Math.PI * 2);
    }
  };
  const nextMove = () => {
    if (kind === 'trainer') {
      let i = Math.floor(Math.random() * STATIONS.length);
      if (i === stationIdx.current) i = (i + 1) % STATIONS.length;
      stationIdx.current = i;
      goTo(STATIONS[i].pos[0], STATIONS[i].pos[1]);
    } else if (kind === 'poser') {
      const atSpot = Math.hypot(pos.current.x - POSE_SPOT[0], pos.current.z - POSE_SPOT[1]) < 1;
      if (atSpot && Math.random() < 0.4) goTo(2, 13); else if (!atSpot) goTo(POSE_SPOT[0], POSE_SPOT[1]); else startAct();
    } else {
      const w = pick(WAYPOINTS); goTo(w[0] + rand(-1, 1), w[1] + rand(-1, 1));
    }
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (kind === 'runner') {
      speedRef.current = 1.5;
      if (mode !== 'walk') setMode('walk');
    } else if (phase.current === 'walk') {
      const dx = target.current.x - pos.current.x, dz = target.current.z - pos.current.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.3) { startAct(); }
      else {
        const sp = 1.7;
        pos.current.x += (dx / dist) * sp * dt;
        pos.current.z += (dz / dist) * sp * dt;
        pos.current.x = THREE.MathUtils.clamp(pos.current.x, -19, 19);
        pos.current.z = THREE.MathUtils.clamp(pos.current.z, -18.5, 16.5);
        OBSTACLES.forEach((o) => {
          const ox = pos.current.x - o.x, oz = pos.current.z - o.z;
          const d = Math.hypot(ox, oz);
          if (d < o.r && d > 0.001) { pos.current.x = o.x + (ox / d) * o.r; pos.current.z = o.z + (oz / d) * o.r; }
        });
        faceTarget.current = Math.atan2(dx, dz);
        speedRef.current = 1;
        if (pos.current.distanceTo(lastPos.current) < 0.002) { stuck.current += dt; if (stuck.current > 1.6) nextMove(); }
        else stuck.current = 0;
        lastPos.current.copy(pos.current);
      }
    } else {
      speedRef.current = 0;
      timer.current -= dt;
      if (timer.current <= 0) nextMove();
    }
    let diff = faceTarget.current - facing.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    facing.current += diff * 0.12;
    if (group.current) {
      group.current.position.copy(pos.current);
      group.current.rotation.y = facing.current;
    }
  });

  return (
    <group ref={group}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><circleGeometry args={[0.42, 20]} /><meshBasicMaterial color="#000000" transparent opacity={0.4} /></mesh>
      <Bodybuilder state={state} mode={mode} anim={anim} poseJoints={pose} walkSpeed={speedRef} simple />
      <sprite position={[0, 2.3, 0]} scale={[1.15, 0.29, 1]}>
        <spriteMaterial map={nameTex} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}

function CeilingFan({ position }: { position: [number, number, number] }) {
  const blades = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { if (blades.current) blades.current.rotation.y += dt * 7; });
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.05, 0.05, 0.5, 8]} /><meshStandardMaterial color="#3a3a44" metalness={0.8} /></mesh>
      <group ref={blades}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos(i * 2.09) * 0.75, 0, Math.sin(i * 2.09) * 0.75]} rotation={[0, -i * 2.09, 0.12]}>
            <boxGeometry args={[1.3, 0.03, 0.26]} /><meshStandardMaterial color="#2c2c36" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        <mesh><sphereGeometry args={[0.14, 10, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} /></mesh>
      </group>
    </group>
  );
}

export default function GymScene({ state, input, cameraMode, onZone }: SceneProps) {
  const player = useRef<THREE.Group>(null!);
  const pos = useRef(new THREE.Vector3(0, 0, 12));
  const facing = useRef(Math.PI);
  const speedRef = useRef(0);
  const [moving, setMoving] = useState(false);
  const zoneRef = useRef<string | null>('recepcion');
  const { camera } = useThree();

  const npcs = useMemo(() => {
    const mk = (name: string, skin: string, top: string, size: number, hair: number, hairColor: string): GameState => {
      const s = JSON.parse(JSON.stringify(state)) as GameState;
      s.profile = { ...s.profile, name, skin, topColor: top, hairStyle: hair, hairColor, accessory: 'ninguno' };
      Object.keys(s.muscles).forEach((k) => { (s.muscles as any)[k].size = size; });
      return s;
    };
    return [
      { s: mk('Marcos', '#c98d64', '#15151c', 58, 0, '#222'), kind: 'trainer' as NpcKind, start: [-12, 6.6] as [number, number] },
      { s: mk('Santi', '#e8b08a', '#1e5c3a', 50, 1, '#3a2410'), kind: 'trainer' as NpcKind, start: [-12, -5.4] as [number, number] },
      { s: mk('Elena', '#f0c8a0', '#5c1e3a', 42, 3, '#6b3410'), kind: 'poser' as NpcKind, start: [15, 9] as [number, number] },
      { s: mk('Iker', '#d89a6a', '#2b2b6b', 64, 2, '#111'), kind: 'wander' as NpcKind, start: [-8, 0] as [number, number] },
      { s: mk('Lucía', '#f0c8a0', '#c8102e', 38, 3, '#2a1a08'), kind: 'runner' as NpcKind, start: [-2, -14.2] as [number, number] },
      { s: mk('Nora', '#a06a42', '#d4af37', 45, 1, '#111'), kind: 'wander' as NpcKind, start: [8, 0] as [number, number] },
    ];
  }, [state.profile.name]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const inp = input.current;
    const mag = Math.hypot(inp.x, inp.y);
    const isMoving = mag > 0.12;
    if (isMoving !== moving) setMoving(isMoving);
    speedRef.current = isMoving ? mag : 0;
    if (isMoving) {
      const speed = 4.2 * Math.min(1, mag);
      const sin = Math.sin(inp.yaw), cos = Math.cos(inp.yaw);
      // adelante = -y del joystick en dirección de la cámara
      // Joystick: arriba (y<0) = avanzar hacia donde mira la cámara; derecha (x>0) = derecha de cámara
      const mx = (inp.x * cos + inp.y * sin) * speed * dt;
      const mz = (-inp.x * sin + inp.y * cos) * speed * dt;
      pos.current.x += mx; pos.current.z += mz;
      pos.current.x = THREE.MathUtils.clamp(pos.current.x, -19, 19);
      pos.current.z = THREE.MathUtils.clamp(pos.current.z, -18.5, 16.5);
      OBSTACLES.forEach((o) => {
        const dx = pos.current.x - o.x, dz = pos.current.z - o.z;
        const d = Math.hypot(dx, dz);
        if (d < o.r && d > 0.001) { pos.current.x = o.x + (dx / d) * o.r; pos.current.z = o.z + (dz / d) * o.r; }
      });
      const targetFacing = Math.atan2(mx, mz);
      let diff = targetFacing - facing.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facing.current += diff * 0.25;
    }
    if (player.current) {
      player.current.position.copy(pos.current);
      player.current.rotation.y = facing.current;
    }
    // Zona más cercana
    let best: string | null = null; let bestD = 5.2;
    ZONES.forEach((z) => {
      const d = Math.hypot(pos.current.x - z.x, pos.current.z - z.z);
      if (d < bestD) { bestD = d; best = z.id; }
    });
    if (best !== zoneRef.current) { zoneRef.current = best; onZone(best); }
    // Cámara
    const yaw = inp.yaw;
    if (cameraMode === 'primera') {
      camera.position.set(pos.current.x, 1.62, pos.current.z);
      camera.lookAt(pos.current.x - Math.sin(yaw) * 5, 1.5, pos.current.z - Math.cos(yaw) * 5);
    } else {
      const dist = 5.2;
      const cx = pos.current.x + Math.sin(yaw) * dist;
      const cz = pos.current.z + Math.cos(yaw) * dist;
      camera.position.lerp(new THREE.Vector3(cx, 2.6, cz), 0.12);
      camera.lookAt(pos.current.x, 1.2, pos.current.z);
    }
  });

  return (
    <group>
      <color attach="background" args={['#17171f']} />
      <fog attach="fog" args={['#17171f', 30, 70]} />
      <Environment quality={state.settings.quality} />
      {npcs.map((n, i) => (
        <NpcAgent key={i} state={n.s} kind={n.kind} start={n.start} />
      ))}
      <group ref={player}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><circleGeometry args={[0.42, 20]} /><meshBasicMaterial color="#000000" transparent opacity={0.45} /></mesh>
        {cameraMode === 'tercera' && <Bodybuilder state={state} mode={moving ? 'walk' : 'idle'} walkSpeed={speedRef} />}
      </group>
    </group>
  );
}
