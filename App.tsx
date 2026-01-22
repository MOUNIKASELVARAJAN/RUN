
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, Stars, OrbitControls, Environment, PerspectiveCamera, Text } from '@react-three/drei';
import { GameState, Lane } from './types';
import GameWorld from './components/GameWorld';
import HUD from './components/HUD';
import { getNarratorCommentary, getGameIntro } from './services/geminiService';
import { Trophy, Ghost, Play, RotateCcw } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('temple_highscore');
    return saved ? parseInt(saved) : 0;
  });
  const [narratorText, setNarratorText] = useState("Seek the idols, flee the dark.");
  const [isLoadingNarrator, setIsLoadingNarrator] = useState(false);

  useEffect(() => {
    if (gameState === GameState.START) {
      getGameIntro().then(setNarratorText);
    }
  }, [gameState]);

  const handleGameOver = useCallback(async (finalScore: number, reason: string) => {
    setGameState(GameState.GAMEOVER);
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('temple_highscore', finalScore.toString());
    }
    
    setIsLoadingNarrator(true);
    const commentary = await getNarratorCommentary(finalScore, reason);
    setNarratorText(commentary);
    setIsLoadingNarrator(false);
  }, [highScore]);

  const startGame = () => {
    setGameState(GameState.PLAYING);
    setScore(0);
    setNarratorText("");
  };

  const restartGame = () => {
    setGameState(GameState.START);
    setScore(0);
  };

  return (
    <div className="w-full h-screen relative bg-black select-none">
      {/* Three.js Layer */}
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 4, 10]} fov={50} />
        <Sky sunPosition={[100, 20, 100]} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} castShadow />
        <fog attach="fog" args={['#050505', 10, 50]} />

        {gameState !== GameState.GAMEOVER && (
          <GameWorld 
            gameState={gameState} 
            onGameOver={handleGameOver} 
            onScoreUpdate={setScore} 
          />
        )}
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
        {/* Top Bar */}
        <div className="flex justify-between items-start pointer-events-auto">
          <div className="bg-black/50 backdrop-blur-md border border-yellow-900/50 p-3 rounded-lg flex items-center gap-3">
            <Trophy className="text-yellow-500 w-5 h-5" />
            <div>
              <div className="text-[10px] text-yellow-500 uppercase font-bold tracking-widest">High Score</div>
              <div className="text-xl font-mono text-white">{Math.floor(highScore)}m</div>
            </div>
          </div>
          
          {gameState === GameState.PLAYING && (
            <div className="bg-black/50 backdrop-blur-md border border-white/20 p-3 rounded-lg text-center min-w-[120px]">
              <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Distance</div>
              <div className="text-2xl font-mono text-white tracking-tighter">{Math.floor(score)}m</div>
            </div>
          )}
        </div>

        {/* Narrative / Start Screen */}
        <div className="flex-1 flex flex-col items-center justify-center gap-8 pointer-events-auto">
          {gameState === GameState.START && (
            <div className="text-center max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h1 className="text-7xl font-black text-white tracking-tighter mb-4 flex items-center gap-4">
                TEMPLE <span className="text-yellow-600 drop-shadow-[0_0_15px_rgba(202,138,4,0.5)]">RUN</span>
              </h1>
              <p className="text-yellow-200/60 italic font-serif text-lg mb-8">
                "{narratorText}"
              </p>
              <button 
                onClick={startGame}
                className="group relative bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-4 px-12 rounded-full text-2xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(202,138,4,0.3)]"
              >
                <div className="flex items-center gap-3">
                  <Play fill="black" /> ENTER THE TEMPLE
                </div>
                <div className="absolute -inset-1 rounded-full border border-yellow-400 opacity-20 group-hover:opacity-40 transition-opacity animate-pulse"></div>
              </button>
              
              <div className="mt-12 grid grid-cols-3 gap-6 text-gray-500 text-sm">
                <div>
                  <kbd className="bg-gray-800 px-2 py-1 rounded text-gray-300">A / D</kbd>
                  <div className="mt-2">Switch Lanes</div>
                </div>
                <div>
                  <kbd className="bg-gray-800 px-2 py-1 rounded text-gray-300">Space</kbd>
                  <div className="mt-2">Jump</div>
                </div>
                <div>
                  <kbd className="bg-gray-800 px-2 py-1 rounded text-gray-300">S</kbd>
                  <div className="mt-2">Slide</div>
                </div>
              </div>
            </div>
          )}

          {gameState === GameState.GAMEOVER && (
            <div className="bg-black/80 backdrop-blur-xl border border-yellow-900/50 p-10 rounded-3xl text-center max-w-lg shadow-2xl animate-in zoom-in duration-500">
              <Ghost className="w-16 h-16 text-yellow-600 mx-auto mb-6 animate-bounce" />
              <h2 className="text-4xl font-bold text-white mb-2">YOU PERISHED</h2>
              <div className="text-5xl font-mono text-yellow-500 mb-6">{Math.floor(score)}m</div>
              
              <div className="bg-yellow-900/20 p-6 rounded-2xl mb-8 border border-yellow-700/30">
                <p className="text-yellow-100 font-serif italic text-lg leading-relaxed">
                  {isLoadingNarrator ? "Spirit is judging you..." : `"${narratorText}"`}
                </p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={startGame}
                  className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <Play fill="black" size={20} /> TRY AGAIN
                </button>
                <button 
                  onClick={restartGame}
                  className="px-6 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-all"
                  title="Main Menu"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom instructions */}
        <div className="text-center opacity-30 text-xs tracking-widest text-white uppercase pointer-events-none">
          Cursed Relic Engine v1.0 • Built with Gemini
        </div>
      </div>
    </div>
  );
};

export default App;
