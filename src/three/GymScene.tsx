import React, { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Bodybuilder from './Bodybuilder';
import type { GameState } from '../game/types';
import { ZONES } from '../game/data';

export interface InputRef { x: number; y: number; yaw: number; }

const OBSTACLES: { x: number; z: number; r: number }[] = [
  { x: -12, z: 4, r: 2.2 }, { x: 12, z: 4, r: 2.2 }, { x: -12, z: -8, r: 2.4 }, { x: 12, z: -8, r: 2.2 },
  { x: 0, z: -14, r: 1.8 }, { x: 0, z: -20, r: 3.4 }, { x: 16, z: 12, r: 1.8 }, { x: -16, z: -14, r: 2 },
  { x: -6, z: 10, r: 1.4 }, { x: 6, z: 10, r: 1.4 }, { x: -6, z: -3, r: 1.4 }, { x: 6, z: -3, r: 1.4 },
];

function Bench({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.4, 0.1, 1.5]} /><meshStandardMaterial color="#1c1c24" roughness={0.8} /></mesh>
      <mesh position={[0, 0.22, 0.5]}><boxGeometry args={[0.35, 0.45, 0.08]} /><meshStandardMaterial color="#3a3a44" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[0, 0.22, -0.5]}><boxGeometry args={[0.35, 0.45, 0.08]} /><meshStandardMaterial color="#3a3a44" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[0, 1.0, -0.55]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 2.0, 8]} /><meshStandardMaterial color="#9a9aa5" metalness={0.9} roughness={0.25} /></mesh>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 1.0, -0.55]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.28, 0.28, 0.09, 18]} /><meshStandardMaterial color="#111116" roughness={0.6} /></mesh>
      ))}
    </group>
  );
}
function Rack({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 1.15, 0]} castShadow><boxGeometry args={[0.1, 2.3, 0.1]} /><meshStandardMaterial color="#2a2a33" metalness={0.8} roughness={0.35} /></mesh>
      ))}
      <mesh position={[0, 2.25, 0]}><boxGeometry args={[1.5, 0.1, 0.1]} /><meshStandardMaterial color="#2a2a33" metalness={0.8} roughness={0.35} /></mesh>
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
      <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[0.7, 2.2, 0.5]} /><meshStandardMaterial color="#23232c" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[0, 2.05, 0.3]}><boxGeometry args={[0.5, 0.08, 0.08]} /><meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 1.7, 0.3]}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /><meshStandardMaterial color="#888" metalness={0.9} /></mesh>
    </group>
  );
}
function DumbbellRack({ position, rotation = 0 }: any) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[2.2, 0.08, 0.4]} /><meshStandardMaterial color="#2a2a33" metalness={0.8} roughness={0.35} /></mesh>
      {[-0.9, -0.45, 0, 0.45, 0.9].map((x, i) => (
        <group key={x} position={[x, 0.62, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.3, 6]} /><meshStandardMaterial color="#9a9aa5" metalness={0.9} /></mesh>
          {[-0.13, 0.13].map((dx) => (
            <mesh key={dx} position={[dx, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07 + i * 0.012, 0.07 + i * 0.012, 0.06, 10]} /><meshStandardMaterial color="#14141a" roughness={0.5} /></mesh>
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
      <mesh position={[0, 0.35, 0.6]}><boxGeometry args={[0.55, 0.12, 0.5]} /><meshStandardMaterial color="#1c1c24" roughness={0.8} /></mesh>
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3]} receiveShadow>
        <planeGeometry args={[42, 44]} />
        <meshStandardMaterial color="#1b1b24" roughness={0.85} />
      </mesh>
      {/* Líneas rojas del suelo */}
      {[-12, 0, 12].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -3]}>
          <planeGeometry args={[0.18, 40]} /><meshStandardMaterial color="#c8102e" emissive="#c8102e" emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* Paredes */}
      <mesh position={[0, 2.2, 17.5]}><boxGeometry args={[42, 4.4, 0.3]} /><meshStandardMaterial color="#262633" roughness={0.9} /></mesh>
      <mesh position={[0, 2.2, -24]}><boxGeometry args={[42, 4.4, 0.3]} /><meshStandardMaterial color="#262633" roughness={0.9} /></mesh>
      <mesh position={[-20.5, 2.2, -3]}><boxGeometry args={[0.3, 4.4, 42]} /><meshStandardMaterial color="#262633" roughness={0.9} /></mesh>
      <mesh position={[20.5, 2.2, -3]}><boxGeometry args={[0.3, 4.4, 42]} /><meshStandardMaterial color="#262633" roughness={0.9} /></mesh>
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

      <ambientLight intensity={0.95} />
      <hemisphereLight args={["#9db4d8", "#2a1618", 0.55]} />
      <directionalLight position={[10, 16, 8]} intensity={1.7} castShadow={shadows} shadow-mapSize={[1024, 1024]} />
      <spotLight position={[0, 7, -17]} angle={0.6} penumbra={0.5} intensity={120} color="#ffe9a8" target-position={[0, 1, -21]} />
      <pointLight position={[-12, 3.5, 4]} intensity={34} color="#ff5a6e" distance={16} />
      <pointLight position={[12, 3.5, 4]} intensity={30} color="#ffd9a0" distance={16} />
      <pointLight position={[-12, 3.5, -8]} intensity={34} color="#ff5a6e" distance={16} />
      <pointLight position={[12, 3.5, -8]} intensity={30} color="#ffd9a0" distance={16} />
      <pointLight position={[0, 3.5, -14]} intensity={26} color="#9fd8ff" distance={15} />
      <pointLight position={[-16, 3, -14]} intensity={20} color="#ffb37a" distance={13} />
      <pointLight position={[0, 3.5, 12]} intensity={26} color="#d4af37" distance={18} />
    </group>
  );
}

interface SceneProps {
  state: GameState;
  input: React.MutableRefObject<InputRef>;
  cameraMode: 'tercera' | 'primera';
  onZone: (zoneId: string | null) => void;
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
      { s: mk('Marcos', '#c98d64', '#15151c', 55, 0, '#222'), pos: [-9, 0, 7] as const, rot: 2.4 },
      { s: mk('Santi', '#e8b08a', '#1e5c3a', 48, 1, '#3a2410'), pos: [9, 0, 7] as const, rot: -2.2 },
      { s: mk('Elena', '#f0c8a0', '#5c1e3a', 40, 3, '#6b3410'), pos: [14, 0, 10] as const, rot: Math.PI },
      { s: mk('Iker', '#d89a6a', '#2b2b6b', 62, 2, '#111'), pos: [-9, 0, -5] as const, rot: 1.2 },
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
      <Environment quality={state.settings.quality} />
      {npcs.map((n, i) => (
        <group key={i} position={[n.pos[0], n.pos[1], n.pos[2]]} rotation={[0, n.rot, 0]}>
          <Bodybuilder state={n.s} mode="idle" simple />
        </group>
      ))}
      <group ref={player}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><circleGeometry args={[0.42, 20]} /><meshBasicMaterial color="#000000" transparent opacity={0.45} /></mesh>
        {cameraMode === 'tercera' && <Bodybuilder state={state} mode={moving ? 'walk' : 'idle'} walkSpeed={speedRef} />}
      </group>
    </group>
  );
}
