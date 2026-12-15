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
  lying?: boolean;
  simple?: boolean;
  tint?: string;
}

// Personaje 3D estilizado estilo juego de culturismo móvil: proporciones heroicas,
// V-taper, músculos con volumen propio (pectorales, dorsales, deltoides, bíceps,
// cuádriceps, gemelos) que escalan con el progreso real de cada grupo muscular.
const s3 = (size: number, base = 0.55) => base + (size / 100) * 1.05;

export default function Bodybuilder({ state, mode, anim = 'press', poseJoints, walkSpeed, lying, simple, tint }: Props) {
  const root = useRef<THREE.Group>(null!);
  const torso = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!); const armR = useRef<THREE.Group>(null!);
  const foreL = useRef<THREE.Group>(null!); const foreR = useRef<THREE.Group>(null!);
  const legL = useRef<THREE.Group>(null!); const legR = useRef<THREE.Group>(null!);
  const shinL = useRef<THREE.Group>(null!); const shinR = useRef<THREE.Group>(null!);
  const shoeL = useRef<THREE.Group>(null!); const shoeR = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);

  const M = state.muscles;
  const p = state.profile;
  const hScale = (p.heightCm / 178) * 1.02;
  const bf = state.bodyFat;
  const belly = 1 + Math.max(0, (bf - 11)) * 0.016;
  const skin = tint || p.skin;
  // Definición: cuánto se marcan abdominales y separaciones según la grasa
  const def = Math.max(0.3, Math.min(1, 1.3 - bf / 12.5));

  const set = (g: THREE.Group, x: number, y: number, z: number, k = 0.18) => {
    g.rotation.x += (x - g.rotation.x) * k;
    g.rotation.y += (y - g.rotation.y) * k;
    g.rotation.z += (z - g.rotation.z) * k;
  };

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!root.current) return;
    let tx = 0, ty = 0;
    let aL: [number, number, number] = [0, 0, 0.16], aR: [number, number, number] = [0, 0, -0.16];
    let fL: [number, number, number] = [-0.18, 0, 0], fR: [number, number, number] = [-0.18, 0, 0];
    let lL: [number, number, number] = [0, 0, 0.07], lR: [number, number, number] = [0, 0, -0.07];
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
      const ph = (Math.sin(t * 2.4) + 1) / 2;
      switch (anim) {
        case 'press': if (lying) { aL = [-(0.75 + ph * 1.0), 0, 0.25]; aR = [-(0.75 + ph * 1.0), 0, -0.25]; fL = [-1.85 + ph * 2.2, 0, 0]; fR = [-1.85 + ph * 2.2, 0, 0]; lL = [0.45, 0, 0.65]; lR = [0.45, 0, -0.65]; sL = [1.12, 0, 0]; sR = [1.12, 0, 0]; } else { aL = [-0.55 - ph * 1.15, 0, 0.25]; aR = [-0.55 - ph * 1.15, 0, -0.25]; fL = [-1.5 + ph * 1.3, 0, 0]; fR = [-1.5 + ph * 1.3, 0, 0]; } break;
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
    if (head.current) { head.current.rotation.x = lying ? -0.5 : 0; head.current.rotation.y = lying ? 1.2 : 0; head.current.scale.setScalar(lying ? 1.12 : 1); }
    if (lying) {
      const q = new THREE.Quaternion();
      if (shoeL.current && shinL.current) { shinL.current.getWorldQuaternion(q); shoeL.current.quaternion.copy(q.invert()); }
      if (shoeR.current && shinR.current) { shinR.current.getWorldQuaternion(q); shoeR.current.quaternion.copy(q.invert()); }
    }
    const kk = lying ? 1 : 0.18;
    set(armL.current, ...aL, kk); set(armR.current, ...aR, kk);
    set(foreL.current, ...fL, kk); set(foreR.current, ...fR, kk);
    set(legL.current, ...lL, kk); set(legR.current, ...lR, kk);
    set(shinL.current, ...sL, kk); set(shinR.current, ...sR, kk);
    root.current.position.y += (rootY - root.current.position.y) * 0.3;
  });

  // Medidas heroicas según progreso
  const chestS = s3(M.pecho.size, 0.72);
  const chestW = 0.6 * chestS * belly;
  const waistW = 0.33 * belly * (1 - (M.abdominales.size / 100) * 0.14);
  const latS = s3(M.espalda.size, 0.7);
  const deltR = 0.125 * s3(M.hombros.size, 0.62);
  const armRad = 0.092 * s3((M.biceps.size + M.triceps.size) / 2, 0.58);
  const bicepS = s3(M.biceps.size, 0.55);
  const tricepS = s3(M.triceps.size, 0.55);
  const foreRad = 0.072 * s3(M.antebrazos.size, 0.6);
  const thighR = 0.14 * s3(M.cuadriceps.size, 0.62);
  const quadS = s3(M.cuadriceps.size, 0.6);
  const hamS = s3(M.isquios.size, 0.6);
  const calfR = 0.092 * s3(M.gemelos.size, 0.58);
  const gluteS = s3(M.gluteos.size, 0.7);
  const absS = s3(M.abdominales.size, 0.65);
  const skinMat = { color: skin, roughness: 0.42 };
  const seg = simple ? 10 : 18;

  return (
    <group ref={root} scale={[hScale, hScale, hScale]}>
      {/* Piernas con cuádriceps, isquios y gemelos con volumen */}
      {(['L', 'R'] as const).map((side) => {
        const x = side === 'L' ? -0.15 : 0.15;
        const sgn = side === 'L' ? -1 : 1;
        return (
          <group key={side} ref={side === 'L' ? legL : legR} position={[x, 0.98, 0]}>
            <mesh position={[0, -0.23, 0]} castShadow={!simple}>
              <capsuleGeometry args={[thighR, 0.32, 6, seg]} />
              <meshStandardMaterial {...skinMat} />
            </mesh>
            {/* Cuádriceps (lágrima frontal) */}
            <mesh position={[sgn * 0.02, -0.3, 0.07]} scale={[0.75, 1.25, 0.7]} castShadow={!simple}>
              <sphereGeometry args={[thighR * 0.82 * quadS, seg, seg]} />
              <meshStandardMaterial {...skinMat} />
            </mesh>
            {/* Isquiosurales */}
            <mesh position={[0, -0.26, -0.07]} scale={[0.8, 1.2, 0.65]} castShadow={!simple}>
              <sphereGeometry args={[thighR * 0.78 * hamS, seg, seg]} />
              <meshStandardMaterial {...skinMat} />
            </mesh>
            {/* Pantalón corto */}
            <mesh position={[0, -0.1, 0]}>
              <cylinderGeometry args={[thighR + 0.035, thighR + 0.045, 0.24, seg]} />
              <meshStandardMaterial color={p.bottomColor} roughness={0.75} />
            </mesh>
            <group ref={side === 'L' ? shinL : shinR} position={[0, -0.48, 0]}>
              <mesh position={[0, -0.2, -0.01]} castShadow={!simple}>
                <capsuleGeometry args={[calfR, 0.28, 6, seg]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              {/* Gemelo (diamante) */}
              <mesh position={[0, -0.13, -0.045]} scale={[0.85, 1.3, 0.8]} castShadow={!simple}>
                <sphereGeometry args={[calfR * 0.95, seg, seg]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              {/* Zapatilla */}
              <group ref={side === 'L' ? shoeL : shoeR} position={[0, -0.4, 0.03]}>
                <mesh>
                  <boxGeometry args={[0.14, 0.09, 0.34]} />
                  <meshStandardMaterial color="#f2f2f8" roughness={0.45} />
                </mesh>
                <mesh position={[0, -0.01, 0.16]}>
                  <sphereGeometry args={[0.045, 10, 8]} />
                  <meshStandardMaterial color="#c8102e" roughness={0.5} />
                </mesh>
              </group>
            </group>
          </group>
        );
      })}

      {/* Cadera y glúteos */}
      <mesh position={[0, 1.04, 0]} castShadow={!simple}>
        <boxGeometry args={[0.37 * gluteS, 0.2, 0.25 * gluteS]} />
        <meshStandardMaterial color={p.bottomColor} roughness={0.75} />
      </mesh>
      {[-1, 1].map((sgn) => (
        <mesh key={sgn} position={[sgn * 0.1, 1.02, -0.11]} scale={[1, 0.9, 0.8]} castShadow={!simple}>
          <sphereGeometry args={[0.095 * gluteS, seg, seg]} />
          <meshStandardMaterial color={p.bottomColor} roughness={0.75} />
        </mesh>
      ))}

      {/* Torso: cintura estrecha, pectorales, dorsales, trapecios y abdominales */}
      <group ref={torso} position={[0, 1.12, 0]}>
        {/* Abdomen / cintura */}
        <mesh position={[0, 0.14, 0.01]} castShadow={!simple}>
          <boxGeometry args={[waistW, 0.3, 0.2 * belly]} />
          <meshStandardMaterial {...skinMat} />
        </mesh>
        {/* Tableta de abdominales (se marca con la definición) */}
        {[-1, 1].map((sx) => [0, 1, 2].map((row) => (
          <mesh key={sx + '-' + row} position={[sx * 0.055 * absS, 0.24 - row * 0.085, 0.115 * belly]} scale={[1, 1, 0.3 + def * 0.8]}>
            <sphereGeometry args={[0.042 * absS, 10, 8]} />
            <meshStandardMaterial {...skinMat} />
          </mesh>
        )))}
        {/* Pecho base */}
        <mesh position={[0, 0.42, 0]} castShadow={!simple}>
          <boxGeometry args={[chestW, 0.34, 0.27 * chestS]} />
          <meshStandardMaterial {...skinMat} />
        </mesh>
        {/* Pectorales */}
        {[-1, 1].map((sgn) => (
          <mesh key={sgn} position={[sgn * chestW * 0.25, 0.44, 0.1 * chestS]} scale={[1.15, 0.85, 0.42]} castShadow={!simple}>
            <sphereGeometry args={[0.13 * chestS, seg, seg]} />
            <meshStandardMaterial {...skinMat} />
          </mesh>
        ))}
        {/* Dorsales (alas) */}
        {[-1, 1].map((sgn) => (
          <mesh key={sgn} position={[sgn * chestW * 0.44, 0.36, -0.09]} rotation={[0, 0, sgn * -0.45]} scale={[0.55, 1.35, 0.5]} castShadow={!simple}>
            <sphereGeometry args={[0.17 * latS, seg, seg]} />
            <meshStandardMaterial {...skinMat} />
          </mesh>
        ))}
        {/* Trapecios */}
        {[-1, 1].map((sgn) => (
          <mesh key={sgn} position={[sgn * 0.13, 0.6, -0.03]} rotation={[0.2, 0, sgn * -0.5]} castShadow={!simple}>
            <boxGeometry args={[0.2 * latS, 0.07, 0.16]} />
            <meshStandardMaterial {...skinMat} />
          </mesh>
        ))}
        {/* Camiseta de tirantes */}
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[chestW + 0.03, 0.2, 0.33 * chestS]} />
          <meshStandardMaterial color={p.topColor} roughness={0.8} />
        </mesh>
        {/* Volumen de pectorales bajo la camiseta */}
        {[-1, 1].map((sgn) => (
          <mesh key={sgn} position={[sgn * chestW * 0.25, 0.44, 0.145 * chestS]} scale={[1.2, 0.85, 0.3]}>
            <sphereGeometry args={[0.13 * chestS, seg, seg]} />
            <meshStandardMaterial color={p.topColor} roughness={0.8} />
          </mesh>
        ))}
        {[-1, 1].map((sgn) => (
          <mesh key={sgn} position={[sgn * chestW * 0.32, 0.6, 0]}>
            <boxGeometry args={[0.09, 0.1, 0.26 * chestS]} />
            <meshStandardMaterial color={p.topColor} roughness={0.8} />
          </mesh>
        ))}
        {/* Cuello */}
        <mesh position={[0, 0.64, 0]}>
          <cylinderGeometry args={[0.062, 0.075, 0.12, seg]} />
          <meshStandardMaterial {...skinMat} />
        </mesh>

        {/* Brazos: deltoides, bíceps, tríceps y antebrazos */}
        {(['L', 'R'] as const).map((side) => {
          const sgn = side === 'L' ? -1 : 1;
          const x = sgn * (chestW / 2 + 0.07);
          return (
            <group key={side} ref={side === 'L' ? armL : armR} position={[x, 0.55, 0]}>
              <mesh castShadow={!simple}>
                <sphereGeometry args={[deltR, seg, seg]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              <mesh position={[sgn * deltR * 0.55, -0.03, 0]} castShadow={!simple}>
                <sphereGeometry args={[deltR * 0.8, seg, seg]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              <mesh position={[0, -0.18, 0]} castShadow={!simple}>
                <capsuleGeometry args={[armRad, 0.18, 6, seg]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              {/* Bíceps */}
              <mesh position={[0, -0.13, 0.045]} scale={[0.85, 1.25, 0.8]} castShadow={!simple}>
                <sphereGeometry args={[armRad * 0.9 * bicepS, seg, seg]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              {/* Tríceps */}
              <mesh position={[0, -0.16, -0.045]} scale={[0.85, 1.2, 0.8]} castShadow={!simple}>
                <sphereGeometry args={[armRad * 0.88 * tricepS, seg, seg]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
              <group ref={side === 'L' ? foreL : foreR} position={[0, -0.36, 0]}>
                <mesh position={[0, -0.12, 0]} castShadow={!simple}>
                  <capsuleGeometry args={[foreRad, 0.16, 6, seg]} />
                  <meshStandardMaterial {...skinMat} />
                </mesh>
                <mesh position={[0, -0.08, 0.02]} scale={[0.9, 1.2, 0.85]} castShadow={!simple}>
                  <sphereGeometry args={[foreRad * 0.95, seg, seg]} />
                  <meshStandardMaterial {...skinMat} />
                </mesh>
                <mesh position={[0, -0.3, 0]}>
                  <sphereGeometry args={[0.06, 12, 10]} />
                  <meshStandardMaterial {...skinMat} />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* Cabeza con rasgos */}
        <group ref={head} position={[0, 0.76, 0]}>
          <mesh scale={[0.95, 1.08, 0.98]} castShadow={!simple}>
            <sphereGeometry args={[0.128, seg, seg]} />
            <meshStandardMaterial {...skinMat} />
          </mesh>
          {/* Mandíbula */}
          <mesh position={[0, -0.075, 0.03]}>
            <boxGeometry args={[0.13, 0.07, 0.11]} />
            <meshStandardMaterial {...skinMat} />
          </mesh>
          {/* Nariz */}
          <mesh position={[0, -0.01, 0.125]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.02, 0.045, 8]} />
            <meshStandardMaterial {...skinMat} />
          </mesh>
          {/* Ojos y cejas */}
          {[-1, 1].map((sgn) => (
            <group key={sgn}>
              <mesh position={[sgn * 0.046, 0.015, 0.112]}>
                <sphereGeometry args={[0.015, 8, 8]} />
                <meshStandardMaterial color="#1a1208" roughness={0.3} />
              </mesh>
              <mesh position={[sgn * 0.046, 0.045, 0.115]} rotation={[0, 0, sgn * -0.15]}>
                <boxGeometry args={[0.045, 0.012, 0.012]} />
                <meshStandardMaterial color={p.hairColor} roughness={0.9} />
              </mesh>
              <mesh position={[sgn * 0.12, 0, 0]}>
                <sphereGeometry args={[0.028, 8, 8]} />
                <meshStandardMaterial {...skinMat} />
              </mesh>
            </group>
          ))}
          {p.hairStyle === 1 && (
            <mesh position={[0, 0.05, -0.018]} scale={[1.03, 0.75, 1.03]}>
              <sphereGeometry args={[0.133, seg, seg]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.85} />
            </mesh>
          )}
          {p.hairStyle === 2 && (
            <mesh position={[0, 0.15, 0]}>
              <boxGeometry args={[0.07, 0.13, 0.24]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.85} />
            </mesh>
          )}
          {p.hairStyle === 3 && (
            <mesh position={[0, 0.02, -0.09]}>
              <boxGeometry args={[0.24, 0.36, 0.08]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.85} />
            </mesh>
          )}
          {p.accessory === 'gorra' && (
            <group position={[0, 0.095, 0]}>
              <mesh><cylinderGeometry args={[0.14, 0.15, 0.07, 14]} /><meshStandardMaterial color="#c8102e" roughness={0.7} /></mesh>
              <mesh position={[0, -0.02, 0.16]}><boxGeometry args={[0.16, 0.02, 0.12]} /><meshStandardMaterial color="#c8102e" roughness={0.7} /></mesh>
            </group>
          )}
          {p.accessory === 'gafas' && (
            <mesh position={[0, 0.02, 0.118]}><boxGeometry args={[0.2, 0.045, 0.03]} /><meshStandardMaterial color="#111" roughness={0.2} metalness={0.6} /></mesh>
          )}
        </group>
        {p.accessory === 'cadena' && (
          <mesh position={[0, 0.62, 0.1]} rotation={[0.5, 0, 0]}>
            <torusGeometry args={[0.11, 0.015, 8, 20]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} />
          </mesh>
        )}
      </group>
    </group>
  );
}
