
import React from 'react';
import { ObstacleData, ObstacleType } from '../types';

interface ObstacleProps {
  data: ObstacleData;
}

const Obstacle: React.FC<ObstacleProps> = ({ data }) => {
  const x = data.lane * 2.5;

  return (
    <group position={[x, 0, data.z]}>
      {data.type === ObstacleType.CRATE && (
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 1, 1.5]} />
          <meshStandardMaterial color="#5d4037" />
          {/* Metal bands */}
          <mesh position={[0, 0, 0]} scale={[1.05, 0.2, 1.05]}>
            <boxGeometry args={[1.5, 1, 1.5]} />
            <meshStandardMaterial color="#3e2723" />
          </mesh>
        </mesh>
      )}

      {data.type === ObstacleType.BARRIER && (
        <group position={[0, 2.5, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3, 0.5, 0.5]} />
            <meshStandardMaterial color="#8b0000" emissive="#330000" />
          </mesh>
          <pointLight color="#ff0000" intensity={0.5} distance={5} />
        </group>
      )}

      {data.type === ObstacleType.LOG && (
        <mesh position={[0, 0.25, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.3, 0.3, 2, 8]} />
          <meshStandardMaterial color="#3e2723" roughness={1} />
        </mesh>
      )}
    </group>
  );
};

export default Obstacle;
