
import React from 'react';

interface HUDProps {
  score: number;
}

const HUD: React.FC<HUDProps> = ({ score }) => {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-sm px-6 py-2 rounded-full border border-white/10">
      <div className="text-white font-mono text-2xl tracking-tighter">
        {Math.floor(score)}<span className="text-xs ml-1 text-gray-400">m</span>
      </div>
    </div>
  );
};

export default HUD;
