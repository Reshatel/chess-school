'use client';

import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Center } from '@react-three/drei';
import type { Group } from 'three';

export type PieceType = 'queen' | 'knight';

const MODEL_PATHS: Record<PieceType, string> = {
  queen: '/models/chess-queen.glb',
  knight: '/models/chess-knight.glb',
};

const MODEL_SCALES: Record<PieceType, number> = {
  queen: 0.25,
  knight: 0.0065,
};

export type PiecePose = {
  rotationY: number;
  rotationX: number;
  positionY: number;
  scale: number;
};

type ChessPieceModelProps = {
  type: PieceType;
  pose: PiecePose;
};

export default function ChessPieceModel({ type, pose }: ChessPieceModelProps) {
  const { scene } = useGLTF(MODEL_PATHS[type]);
  const groupRef = useRef<Group>(null);
  const prevTypeRef = useRef(type);

  // Замість скидання масштабу до нуля (що викликало "виростання"),
  // ми додаємо імпульс до обертання. При зміні фігури вона відкидається 
  // на півоберту назад (-Math.PI), і useFrame плавно-різко докручує її
  // на місце, продовжуючи інерцію крутіння без зміни розміру.
  useEffect(() => {
    if (prevTypeRef.current !== type && groupRef.current) {
      groupRef.current.rotation.y -= Math.PI; 
    }
    prevTypeRef.current = type;
  }, [type]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const bob = Math.sin(state.clock.elapsedTime * 1.1) * 0.09;
    const targetPosY = pose.positionY + bob;

    const ease = Math.min(delta * 1.6, 1);
    const g = groupRef.current;
    g.rotation.y += (pose.rotationY - g.rotation.y) * ease;
    g.rotation.x += (pose.rotationX - g.rotation.x) * ease;
    g.position.y += (targetPosY - g.position.y) * ease;
    g.scale.x += (pose.scale - g.scale.x) * ease;
    g.scale.y += (pose.scale - g.scale.y) * ease;
    g.scale.z += (pose.scale - g.scale.z) * ease;
  });

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={scene} scale={MODEL_SCALES[type]} />
      </Center>
    </group>
  );
}

useGLTF.preload(MODEL_PATHS.queen);
useGLTF.preload(MODEL_PATHS.knight);