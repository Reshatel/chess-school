'use client';

import { Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows } from '@react-three/drei';
import ChessPieceModel from './ChessPieceModel';
import type { PieceType, PiecePose } from './ChessPieceModel';

function CameraRig({ targetZ }: { targetZ: number }) {
  const { camera, pointer } = useThree();

  useFrame((_, delta) => {
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (1.3 - pointer.y * 0.6 - camera.position.y) * 0.04;
    camera.position.z +=
      (targetZ - camera.position.z) * Math.min(delta * 1.5, 1);
    camera.lookAt(0, 0.15, 0);
  });

  return null;
}

type WhyChessSceneProps = {
  pieceType: PieceType;
  pose: PiecePose;
  cameraZ: number;
  isVisible: boolean;
};

export default function WhyChessScene({
  pieceType,
  pose,
  cameraZ,
  isVisible,
}: WhyChessSceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      frameloop={isVisible ? 'always' : 'never'}
      camera={{ position: [0, 1.3, 7], fov: 38 }}
    >
      <ambientLight intensity={0.4} />
      <spotLight
        position={[4, 6, 4]}
        angle={0.35}
        penumbra={0.6}
        intensity={2.2}
        color="#f6f3ea"
        castShadow
      />
      <spotLight
        position={[-4, 2, -3]}
        angle={0.5}
        penumbra={0.8}
        intensity={1.1}
        color="#a8823d"
      />

      <Suspense fallback={null}>
        <ChessPieceModel type={pieceType} pose={pose} />
        <Environment preset="studio" />
      </Suspense>

      <ContactShadows
        position={[0, -1.05, 0]}
        opacity={0.45}
        scale={8}
        blur={2.4}
        far={2}
        color="#1c1b18"
      />

      <CameraRig targetZ={cameraZ} />
    </Canvas>
  );
}