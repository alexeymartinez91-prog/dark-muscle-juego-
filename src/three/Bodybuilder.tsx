import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GameState, AnimType } from '../game/types';

interface Props {
  state: GameState;
  mode: 'idle' | 'walk' | 'pose' | 'exercise';
  anim?: AnimType;
  poseJoints?: Record<string, [number, number, number]>;
  walkSpeed?: React.MutableRefObject<number>;
  simple?: boolean;
  tint?: string;
}

const s3 = (size: number, base = 0.55) => base + (size / 100) * 0.85;

export default function Bodybuilder({ state, mode, anim = 'press', poseJoints, walkSpeed, simple, tint }: Props) {
  const root = useRef<THREE.Group>(null!);
  const torso = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!); const armR = useRef<THREE.Group>(null!);
  const foreL = useRef<THREE.Group>(null!); const foreR = useRef<THREE.Group>(null!);
  const legL = useRef<THREE.Group>(null!); const legR = useRef<THREE.Group>(null!);
  const shinL = useRef<THREE.Group>(null!); const shinR = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);

  const M = state.muscles;
  const p = state.profile;
  const hScale = p.heightCm / 178;
  const bf = state.bodyFat;
  const belly = 1 + Math.max(0, (bf - 12)) * 0.012;
  const skin = tint || p.skin;
  const def = 1 - Math.min(0.25, Math.max(0, (bf - 8)) * 0.01); // definición visual

  const set = (g: THREE.Group, x: number, y: number, z: number, k = 0.18) => {
    g.rotation.x += (x - g.rotation.x) * k;
    g.rotation.y += (y - g.rotation.y) * k;
    g.rotation.z += (z - g.rotation.z) * k;
  };

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!root.current) return;
    let tx = 0, ty = 0;
    let aL: [number, number, number] = [0, 0, 0.12], aR: [number, number, number] = [0, 0, -0.12];
    let fL: [number, number, number] = [-0.15, 0, 0], fR: [number, number, number] = [-0.15, 0, 0];
    let lL: [number, number, number] = [0, 0, 0.06], lR: [number, number, number] = [0, 0, -0.06];
    let sL: [number, number, number] = [0.05, 0, 0], sR: [number, number, number] = [0.05, 0, 0];
    let rootY = 0;

    if (mode === 'idle') {
      const b = Math.sin(t * 1.6) * 0.03;
      aL[0] = b; aR[0] = -b;
      rootY = Math.sin(t * 1.6) * 0.01;
    } else if (mode === 'walk') {
      const sp = walkSpeed ? Math.min(1, Math.abs(walkSpeed.current)) : 0.6;
      const w = Math.sin(t * 9) * 0.55 * sp;
      lL[0] = w; lR[0] = -w; aL[0] = -w * 0.7; aR[0] = w * 0.7;
      sL[0] = Math.max(0, -w) * 0.6; sR[0] = Math.max(0, w) * 0.6;
      rootY = Math.abs(Math.sin(t * 9)) * 0.04 * sp;
    } else if (mode === 'pose' && poseJoints) {
      const j = poseJoints;
      if (j.armL) aL = j.armL; if (j.armR) aR = j.armR;
      if (j.foreL) fL = j.foreL; if (j.foreR) fR = j.foreR;
      if (j.legL) lL = j.legL; if (j.legR) lR = j.legR;
      if (j.torso) { tx = j.torso[0]; ty = j.torso[1]; }
      rootY = Math.sin(t * 2.2) * 0.008;
    } else if (mode === 'exercise') {
      const ph = (Math.sin(t * 2.4) + 1) / 2; // 0..1
      switch (anim) {
        case 'press': aL = [-0.5 - ph * 1.0, 0, 0.25]; aR = [-0.5 - ph * 1.0, 0, -0.25]; fL = [-1.3 + ph * 1.1, 0, 0]; fR = [-1.3 + ph * 1.1, 0, 0]; break;
        case 'curl': fL = [-0.2 - ph * 2.1, 0, 0]; fR = [-0.2 - ph * 2.1, 0, 0]; break;
        case 'squat': { const d = ph * 0.55; lL = [-d * 1.6, 0, 0.08]; lR = [-d * 1.6, 0, -0.08]; sL = [d * 1.4, 0, 0]; sR = [d * 1.4, 0, 0]; tx = d * 0.5; rootY = -d * 0.5; aL = [-0.4, 0, 0.3]; aR = [-0.4, 0, -0.3]; break; }
        case 'row': tx = 0.55; aL = [0.5 - ph * 1.1, 0, 0.15]; aR = [0.5 - ph * 1.1, 0, -0.15]; fL = [-0.3 - ph * 1.4, 0, 0]; fR = [-0.3 - ph * 1.4, 0, 0]; break;
        case 'pull': aL = [-2.6 + ph * 1.3, 0, 0.5]; aR = [-2.6 + ph * 1.3, 0, -0.5]; fL = [-0.2 - ph * 1.8, 0, 0]; fR = [-0.2 - ph * 1.8, 0, 0]; rootY = ph * 0.18; break;
        case 'deadlift': { const d = 1 - ph; tx = d * 0.85; lL = [-d * 0.5, 0, 0.06]; lR = [-d * 0.5, 0, -0.06]; rootY = -d * 0.22; aL = [d * 0.7, 0, 0.1]; aR = [d * 0.7, 0, -0.1]; break; }
        case 'raise': aL = [0, 0, 0.15 + ph * 1.25]; aR = [0, 0, -0.15 - ph * 1.25]; break;
        case 'extension': aL = [-2.4, 0, 0.2]; aR = [-2.4, 0, -0.2]; fL = [-2.2 + ph * 2.0, 0, 0]; fR = [-2.2 + ph * 2.0, 0, 0]; break;
        case 'fly': aL = [-0.9, 0, 0.9 - ph * 0.75]; aR = [-0.9, 0, -0.9 + ph * 0.75]; fL = [-0.4, 0, 0]; fR = [-0.4, 0, 0]; break;
        case 'crunch': tx = ph * 0.65; aL = [-2.6, 0, 0.5]; aR = [-2.6, 0, -0.5]; fL = [-2.0, 0, 0]; fR = [-2.0, 0, 0]; rootY = -ph * 0.06; break;
        case 'calf': rootY = ph * 0.09; break;
      }
    }
    set(torso.current, tx, ty, 0);
    set(armL.current, ...aL); set(armR.current, ...aR);
    set(foreL.current, ...fL); set(foreR.current, ...fR);
    set(legL.current, ...lL); set(legR.current, ...lR);
    set(shinL.current, ...sL); set(shinR.current, ...sR);
    root.current.position.y += (rootY - root.current.position.y) * 0.3;
  });

  const chestW = 0.52 * s3(M.pecho.size, 0.8) * belly;
  const backW = 0.5 * s3(M.espalda.size, 0.8);
  const armRr = 0.085 * s3((M.biceps.size + M.triceps.size) / 2, 0.7) * def;
  const foreRr = 0.07 * s3(M.antebrazos.size, 0.65);
  const thighR = 0.13 * s3(M.cuadriceps.size, 0.7);
  const calfR = 0.09 * s3(M.gemelos.size, 0.65);
  const deltR = 0.11 * s3(M.hombros.size, 0.7);
  const gluteS = s3(M.gluteos.size, 0.75);
  const absS = s3(M.abdominales.size, 0.7);

  return (
    <group ref={root} scale={[hScale, hScale, hScale]}>
      {/* Piernas */}
      {(['L', 'R'] as const).map((side) => {
        const x = side === 'L' ? -0.14 : 0.14;
        return (
          <group key={side} ref={side === 'L' ? legL : legR} position={[x, 0.98, 0]}>
            <mesh position={[0, -0.24, 0]} castShadow={!simple}>
              <capsuleGeometry args={[thighR, 0.34, 4, 10]} />
              <meshStandardMaterial color={skin} roughness={0.65} />
            </mesh>
            <group ref={side === 'L' ? shinL : shinR} position={[0, -0.48, 0]}>
              <mesh position={[0, -0.2, -0.01]} castShadow={!simple}>
                <capsuleGeometry args={[calfR, 0.3, 4, 10]} />
                <meshStandardMaterial color={skin} roughness={0.65} />
              </mesh>
              <mesh position={[0, -0.46, 0.05]}>
                <boxGeometry args={[0.11, 0.07, 0.26]} />
                <meshStandardMaterial color={p.bottomColor} roughness={0.5} />
              </mesh>
            </group>
          </group>
        );
      })}
      {/* Cadera / glúteos */}
      <mesh position={[0, 1.02, -0.02]} castShadow={!simple}>
        <boxGeometry args={[0.36 * gluteS, 0.2, 0.24 * gluteS]} />
        <meshStandardMaterial color={p.bottomColor} roughness={0.7} />
      </mesh>
      {/* Torso */}
      <group ref={torso} position={[0, 1.1, 0]}>
        <mesh position={[0, 0.16, 0.01]} castShadow={!simple}>
          <boxGeometry args={[0.34 * absS * belly, 0.3, 0.2 * belly]} />
          <meshStandardMaterial color={skin} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow={!simple}>
          <boxGeometry args={[chestW, 0.34, 0.26 * s3(M.pecho.size, 0.8)]} />
          <meshStandardMaterial color={skin} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.42, -0.1]} castShadow={!simple}>
          <boxGeometry args={[backW, 0.36, 0.1]} />
          <meshStandardMaterial color={skin} roughness={0.6} />
        </mesh>
        {/* Camiseta / top */}
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[chestW + 0.02, 0.2, 0.28 * s3(M.pecho.size, 0.8)]} />
          <meshStandardMaterial color={p.topColor} roughness={0.8} />
        </mesh>
        {/* Brazos */}
        {(['L', 'R'] as const).map((side) => {
          const x = side === 'L' ? -(chestW / 2 + 0.06) : chestW / 2 + 0.06;
          return (
            <group key={side} ref={side === 'L' ? armL : armR} position={[x, 0.54, 0]}>
              <mesh castShadow={!simple}>
                <sphereGeometry args={[deltR, 12, 10]} />
                <meshStandardMaterial color={skin} roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.17, 0]} castShadow={!simple}>
                <capsuleGeometry args={[armRr, 0.2, 4, 10]} />
                <meshStandardMaterial color={skin} roughness={0.55} />
              </mesh>
              <group ref={side === 'L' ? foreL : foreR} position={[0, -0.34, 0]}>
                <mesh position={[0, -0.13, 0]} castShadow={!simple}>
                  <capsuleGeometry args={[foreRr, 0.18, 4, 10]} />
                  <meshStandardMaterial color={skin} roughness={0.6} />
                </mesh>
                <mesh position={[0, -0.3, 0]}>
                  <sphereGeometry args={[0.055, 8, 8]} />
                  <meshStandardMaterial color={skin} roughness={0.6} />
                </mesh>
              </group>
            </group>
          );
        })}
        {/* Cabeza */}
        <group ref={head} position={[0, 0.72, 0]}>
          <mesh castShadow={!simple}>
            <sphereGeometry args={[0.13, 16, 14]} />
            <meshStandardMaterial color={skin} roughness={0.55} />
          </mesh>
          {p.hairStyle === 1 && (
            <mesh position={[0, 0.045, -0.015]} scale={[1.02, 0.72, 1.02]}>
              <sphereGeometry args={[0.135, 16, 12]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.85} />
            </mesh>
          )}
          {p.hairStyle === 2 && (
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[0.07, 0.12, 0.24]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.85} />
            </mesh>
          )}
          {p.hairStyle === 3 && (
            <mesh position={[0, 0.02, -0.09]}>
              <boxGeometry args={[0.24, 0.34, 0.08]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.85} />
            </mesh>
          )}
          {p.accessory === 'gorra' && (
            <group position={[0, 0.09, 0]}>
              <mesh><cylinderGeometry args={[0.14, 0.15, 0.07, 14]} /><meshStandardMaterial color="#c8102e" roughness={0.7} /></mesh>
              <mesh position={[0, -0.02, 0.16]}><boxGeometry args={[0.16, 0.02, 0.12]} /><meshStandardMaterial color="#c8102e" roughness={0.7} /></mesh>
            </group>
          )}
          {p.accessory === 'gafas' && (
            <mesh position={[0, 0.02, 0.115]}><boxGeometry args={[0.2, 0.045, 0.03]} /><meshStandardMaterial color="#111" roughness={0.2} metalness={0.6} /></mesh>
          )}
        </group>
        {p.accessory === 'cadena' && (
          <mesh position={[0, 0.6, 0.1]} rotation={[0.5, 0, 0]}>
            <torusGeometry args={[0.11, 0.015, 8, 20]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} />
          </mesh>
        )}
      </group>
    </group>
  );
}
