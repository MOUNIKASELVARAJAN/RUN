
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Track: React.FC<{ speed: number }> = ({ speed }) => {
  const trackRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (trackRef.current) {
      trackRef.current.position.z += speed;
      // Loop the track segments
      if (trackRef.current.position.z > 20) {
        trackRef.current.position.z = 0;
      }
    }
  });

  return (
    <group ref={trackRef}>
      {/* Three main segments to ensure constant coverage */}
      {[0, -20, -40, -60, -80].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {/* Main Road */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
            <planeGeometry args={[10, 20]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          
          {/* Lane Dividers (Ancient gold lines) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.25, 0, 0]}>
            <planeGeometry args={[0.1, 20]} />
            <meshStandardMaterial color="#c0c0c0" opacity={0.1} transparent />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.25, 0, 0]}>
            <planeGeometry args={[0.1, 20]} />
            <meshStandardMaterial color="#c0c0c0" opacity={0.1} transparent />
          </mesh>

          {/* Dirt/Moss details */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
            <planeGeometry args={[8, 20]} />
            <meshStandardMaterial 
              color="#0f1f0f" 
              transparent 
              opacity={0.2} 
              alphaTest={0.5} 
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export default Track;
