
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { Heart, Trophy, Diamond, Play, Zap } from 'lucide-react';
import { useStore } from '../../store';
import { GameStatus, GEMINI_COLORS } from '../../types';
import { audio } from '../System/Audio';

const PlayerHUD: React.FC<{ index: 1 | 2, color: string }> = ({ index, color }) => {
    const { p1, p2 } = useStore();
    const player = index === 1 ? p1 : p2;
    const target = ['G', 'E', 'M', 'I', 'N', 'I'];

    return (
        <div className={`flex flex-col ${index === 1 ? 'items-start' : 'items-end'} p-4 md:p-8 space-y-4`}>
            <div className="flex items-center space-x-4">
                {index === 2 && <div className="text-right"><div className="text-xs text-gray-400 font-mono">PLAYER 2</div><div className="text-2xl font-black text-pink-500 font-cyber">{player.score.toLocaleString()}</div></div>}
                <div className={`p-2 rounded-full border-2`} style={{ borderColor: color }}>
                    <div className="flex space-x-1">
                        {[...Array(player.maxLives)].map((_, i) => (
                            <Heart key={i} className={`w-5 h-5 ${i < player.lives ? 'fill-current' : 'text-gray-800'}`} style={{ color: i < player.lives ? color : undefined }} />
                        ))}
                    </div>
                </div>
                {index === 1 && <div className="text-left"><div className="text-xs text-gray-400 font-mono">PLAYER 1</div><div className="text-2xl font-black text-cyan-500 font-cyber">{player.score.toLocaleString()}</div></div>}
            </div>

            <div className="flex space-x-1">
                {target.map((char, idx) => {
                    const isCollected = player.collectedLetters.includes(idx);
                    return (
                        <div key={idx} 
                            style={{ 
                                borderColor: isCollected ? GEMINI_COLORS[idx] : '#1f2937',
                                backgroundColor: isCollected ? GEMINI_COLORS[idx] : 'transparent',
                                color: isCollected ? 'black' : '#374151'
                            }}
                            className="w-6 h-8 md:w-8 md:h-10 border-2 flex items-center justify-center font-bold font-cyber rounded text-sm transition-all"
                        >
                            {char}
                        </div>
                    );
                })}
            </div>
            {player.isImmortalityActive && <div className="text-yellow-400 animate-pulse font-bold text-xs md:text-sm">SHIELD ACTIVE!</div>}
        </div>
    );
};

export const HUD: React.FC = () => {
  const { status, restartGame, startGame, winner, speed } = useStore();

  if (status === GameStatus.MENU) {
      return (
          <div className="absolute inset-0 flex items-center justify-center z-[100] bg-black/90 p-4 pointer-events-auto">
              <div className="max-w-2xl w-full text-center space-y-8">
                <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500 font-cyber tracking-tighter">DUO DUEL</h1>
                <div className="grid grid-cols-2 gap-8 text-white">
                    <div className="p-6 bg-gray-900/50 border border-cyan-500/30 rounded-2xl">
                        <h2 className="text-cyan-400 font-bold mb-4">PLAYER 1</h2>
                        <p className="text-sm text-gray-400 mb-2">MOVE: A / D</p>
                        <p className="text-sm text-gray-400 mb-2">JUMP: W</p>
                        <p className="text-sm text-gray-400">SHIELD: S</p>
                    </div>
                    <div className="p-6 bg-gray-900/50 border border-pink-500/30 rounded-2xl">
                        <h2 className="text-pink-400 font-bold mb-4">PLAYER 2</h2>
                        <p className="text-sm text-gray-400 mb-2">MOVE: ← / →</p>
                        <p className="text-sm text-gray-400 mb-2">JUMP: ↑</p>
                        <p className="text-sm text-gray-400">SHIELD: ENTER</p>
                    </div>
                </div>
                <button 
                  onClick={() => { audio.init(); startGame(); }}
                  className="px-12 py-4 bg-white text-black font-black text-2xl rounded-full hover:scale-110 transition-transform font-cyber"
                >
                    START BATTLE
                </button>
              </div>
          </div>
      );
  }

  if (status === GameStatus.GAME_OVER || status === GameStatus.VICTORY) {
      return (
          <div className="absolute inset-0 bg-black/95 z-[100] flex flex-col items-center justify-center text-white pointer-events-auto font-cyber">
              <Trophy className="w-24 h-24 text-yellow-400 mb-4 animate-bounce" />
              <h1 className="text-6xl font-black mb-2">{winner === 1 ? 'PLAYER 1' : 'PLAYER 2'} WINS!</h1>
              <p className="text-gray-400 mb-8 tracking-widest">THE COSMOS HAS A NEW CHAMPION</p>
              <button 
                onClick={restartGame}
                className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-xl rounded-xl hover:scale-105 transition-all"
              >
                  REMATCH
              </button>
          </div>
      );
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-50 flex flex-col justify-between">
        <div className="flex justify-between w-full">
            <PlayerHUD index={1} color="#00ffff" />
            <div className="flex flex-col items-center pt-8">
                <div className="bg-black/50 px-4 py-1 rounded-full border border-white/10 flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-yellow-400" />
                    <span className="text-white font-mono text-xs">{Math.round(speed)} KM/S</span>
                </div>
            </div>
            <PlayerHUD index={2} color="#ff00ff" />
        </div>
    </div>
  );
};
