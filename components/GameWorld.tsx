
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GameState, Lane, ObstacleData, ObstacleType } from '../types';
import Player from './Player';
import Obstacle from './Obstacle';
import Track from './Track';

interface GameWorldProps {
  gameState: GameState;
  onGameOver: (score: number, reason: string) => void;
  onScoreUpdate: (score: number) => void;
}

const GameWorld: React.FC<GameWorldProps> = ({ gameState, onGameOver, onScoreUpdate }) => {
  const [lane, setLane] = useState<Lane>(0);
  const [isJumping, setIsJumping] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [obstacles, setObstacles] = useState<ObstacleData[]>([]);
  
  const gameRef = useRef({
    distance: 0,
    speed: 0.15,
    lastObstacleZ: 0,
    spawnCounter: 0,
  });

  const playerRef = useRef<THREE.Group>(null);
  const laneTarget = useRef(0);

  // Handle Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== GameState.PLAYING) return;
      
      if ((e.key === 'a' || e.key === 'ArrowLeft') && lane > -1) {
        setLane(prev => (prev - 1) as Lane);
      } else if ((e.key === 'd' || e.key === 'ArrowRight') && lane < 1) {
        setLane(prev => (prev + 1) as Lane);
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') {
        if (!isJumping && !isSliding) {
          setIsJumping(true);
          setTimeout(() => setIsJumping(false), 800);
        }
      } else if (e.key === 's' || e.key === 'ArrowDown') {
        if (!isSliding && !isJumping) {
          setIsSliding(true);
          setTimeout(() => setIsSliding(false), 800);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lane, gameState, isJumping, isSliding]);

  useFrame((state, delta) => {
    if (gameState !== GameState.PLAYING) return;

    const game = gameRef.current;
    
    // Increase difficulty
    game.speed = 0.15 + (game.distance / 10000);
    game.distance += game.speed;
    onScoreUpdate(game.distance);

    // Lane Movement smoothing
    laneTarget.current = lane * 2.5;
    if (playerRef.current) {
      playerRef.current.position.x = THREE.MathUtils.lerp(
        playerRef.current.position.x, 
        laneTarget.current, 
        0.15
      );
    }

    // Spawn Obstacles
    game.spawnCounter += game.speed;
    if (game.spawnCounter > 5) {
      const newObstacle: ObstacleData = {
        id: Math.random().toString(),
        z: -50,
        lane: (Math.floor(Math.random() * 3) - 1) as Lane,
        type: Math.random() > 0.7 ? ObstacleType.BARRIER : (Math.random() > 0.5 ? ObstacleType.LOG : ObstacleType.CRATE)
      };
      setObstacles(prev => [...prev.filter(o => o.z < 10), newObstacle]);
      game.spawnCounter = 0;
    }

    // Collision Logic & Obstacle movement
    setObstacles(prev => prev.map(o => ({ ...o, z: o.z + game.speed })));

    // Real Collision Detection
    const pX = playerRef.current?.position.x || 0;
    const pY = playerRef.current?.position.y || 0;
    
    obstacles.forEach(obs => {
      // Check if player is near obstacle on Z axis
      if (Math.abs(obs.z - 0) < 0.5) {
        const obsX = obs.lane * 2.5;
        
        // Horizontal check
        if (Math.abs(pX - obsX) < 1.0) {
          // Vertical checks based on obstacle type
          if (obs.type === ObstacleType.CRATE) {
            // High block: must slide? No, crates are usually middle. Let's say jump over.
            if (!isJumping) {
              onGameOver(game.distance, "Smashed into a heavy ancient crate.");
            }
          } else if (obs.type === ObstacleType.BARRIER) {
            // Floating barrier: must slide under
            if (!isSliding) {
              onGameOver(game.distance, "The ancient overhead barrier was too low for your pride.");
            }
          } else if (obs.type === ObstacleType.LOG) {
            // Low log: must jump over
            if (pY < 1.0) {
              onGameOver(game.distance, "Tripped over a petrified log from the era of kings.");
            }
          }
        }
      }
    });
  });

  return (
    <group>
      <Player ref={playerRef} isJumping={isJumping} isSliding={isSliding} />
      
      {obstacles.map(obs => (
        <Obstacle key={obs.id} data={obs} />
      ))}
      
      <Track speed={gameState === GameState.PLAYING ? gameRef.current.speed : 0} />
      
      {/* Decorative side pillars */}
      <Pillars speed={gameState === GameState.PLAYING ? gameRef.current.speed : 0} />
    </group>
  );
};

const Pillars: React.FC<{ speed: number }> = ({ speed }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.z += speed;
      if (groupRef.current.position.z > 20) {
        groupRef.current.position.z = 0;
      }
    }
  });

  const pillarIndices = useMemo(() => Array.from({ length: 10 }), []);

  return (
    <group ref={groupRef}>
      {pillarIndices.map((_, i) => (
        <group key={i} position={[0, 0, -i * 10]}>
          <mesh position={[-5, 2, 0]} castShadow>
            <boxGeometry args={[1, 5, 1]} />
            <meshStandardMaterial color="#2d2a21" />
          </mesh>
          <mesh position={[5, 2, 0]} castShadow>
            <boxGeometry args={[1, 5, 1]} />
            <meshStandardMaterial color="#2d2a21" />
          </mesh>
          {/* Glowing torches */}
          <pointLight position={[-4, 4, 0]} color="#ffaa00" intensity={0.5} distance={10} />
          <pointLight position={[4, 4, 0]} color="#ffaa00" intensity={0.5} distance={10} />
        </group>
      ))}
    </group>
  );
};

export default GameWorld;
