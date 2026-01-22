
import React, { forwardRef, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerProps {
  isJumping: boolean;
  isSliding: boolean;
}

const Player = forwardRef<THREE.Group, PlayerProps>(({ isJumping, isSliding }, ref) => {
  const modelRef = useRef<THREE.Group>(null);
  const jumpTime = useRef(0);

  useFrame((state, delta) => {
    if (modelRef.current) {
      // Bobbing animation while running
      if (!isJumping && !isSliding) {
        modelRef.current.position.y = Math.sin(state.clock.elapsedTime * 15) * 0.1;
        modelRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 15) * 0.05;
        modelRef.current.scale.set(1, 1, 1);
      }

      // Jump Logic
      if (isJumping) {
        jumpTime.current += delta * 4;
        const jumpHeight = Math.sin(jumpTime.current * Math.PI) * 2;
        modelRef.current.position.y = Math.max(0, jumpHeight);
        modelRef.current.rotation.x = -jumpTime.current * 0.5;
      } else {
        jumpTime.current = 0;
      }

      // Slide Logic
      if (isSliding) {
        modelRef.current.scale.y = 0.4;
        modelRef.current.position.y = -0.3;
        modelRef.current.rotation.x = 0.2;
      }
    }
  });

  return (
    <group ref={ref}>
      <group ref={modelRef}>
        {/* Head */}
        <mesh position={[0, 1.8, 0]} castShadow>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#ffd700" />
        </mesh>
        {/* Body */}
        <mesh position={[0, 1, 0]} castShadow>
          <boxGeometry args={[0.8, 1.2, 0.6]} />
          <meshStandardMaterial color="#4a4a4a" />
        </mesh>
        {/* Pack */}
        <mesh position={[0, 1, -0.4]} castShadow>
          <boxGeometry args={[0.6, 0.8, 0.3]} />
          <meshStandardMaterial color="#8b4513" />
        </mesh>
        {/* Legs */}
        <mesh position={[-0.25, 0.2, 0]} castShadow>
          <boxGeometry args={[0.3, 0.6, 0.3]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0.25, 0.2, 0]} castShadow>
          <boxGeometry args={[0.3, 0.6, 0.3]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
    </group>
  );
});

Player.displayName = 'Player';
export default Player;
