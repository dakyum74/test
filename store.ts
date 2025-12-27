
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { create } from 'zustand';
import { GameStatus, RUN_SPEED_BASE, PlayerState } from './types';

const INITIAL_PLAYER_STATE: PlayerState = {
  score: 0,
  lives: 3,
  maxLives: 3,
  collectedLetters: [],
  isImmortalityActive: false,
  hasDoubleJump: true, // 2인용 대결의 역동성을 위해 기본 제공
  hasImmortality: true, // 기본 제공
  lastDamageTime: 0
};

interface GameState {
  status: GameStatus;
  level: number;
  speed: number;
  laneCount: number;
  distance: number;
  winner: number | null;
  
  // 플레이어별 상태
  p1: PlayerState;
  p2: PlayerState;

  // 액션
  startGame: () => void;
  restartGame: () => void;
  takeDamage: (playerIndex: 1 | 2) => void;
  collectGem: (playerIndex: 1 | 2, value: number) => void;
  collectLetter: (playerIndex: 1 | 2, index: number) => void;
  activateImmortality: (playerIndex: 1 | 2) => void;
}

const GEMINI_TARGET = ['G', 'E', 'M', 'I', 'N', 'I'];

export const useStore = create<GameState>((set, get) => ({
  status: GameStatus.MENU,
  level: 1,
  speed: 0,
  laneCount: 6, // 2인용이므로 더 넓은 레인
  distance: 0,
  winner: null,
  p1: { ...INITIAL_PLAYER_STATE },
  p2: { ...INITIAL_PLAYER_STATE },

  startGame: () => set({ 
    status: GameStatus.PLAYING, 
    level: 1,
    speed: RUN_SPEED_BASE,
    distance: 0,
    winner: null,
    p1: { ...INITIAL_PLAYER_STATE },
    p2: { ...INITIAL_PLAYER_STATE }
  }),

  restartGame: () => set({ 
    status: GameStatus.PLAYING, 
    level: 1,
    speed: RUN_SPEED_BASE,
    distance: 0,
    winner: null,
    p1: { ...INITIAL_PLAYER_STATE },
    p2: { ...INITIAL_PLAYER_STATE }
  }),

  takeDamage: (playerIndex) => {
    const key = playerIndex === 1 ? 'p1' : 'p2';
    const player = get()[key];
    
    if (player.isImmortalityActive) return;

    if (player.lives > 1) {
      set({ [key]: { ...player, lives: player.lives - 1 } });
    } else {
      set({ 
        [key]: { ...player, lives: 0 },
        status: GameStatus.GAME_OVER,
        winner: playerIndex === 1 ? 2 : 1, // 상대방이 승리
        speed: 0 
      });
    }
  },

  collectGem: (playerIndex, value) => {
    const key = playerIndex === 1 ? 'p1' : 'p2';
    const player = get()[key];
    set({ [key]: { ...player, score: player.score + value } });
  },

  collectLetter: (playerIndex, index) => {
    const key = playerIndex === 1 ? 'p1' : 'p2';
    const player = get()[key];
    
    if (!player.collectedLetters.includes(index)) {
      const newLetters = [...player.collectedLetters, index];
      const nextSpeed = get().speed + 0.5;

      set({ 
        [key]: { ...player, collectedLetters: newLetters, score: player.score + 500 },
        speed: nextSpeed
      });

      if (newLetters.length === GEMINI_TARGET.length) {
        set({
          status: GameStatus.VICTORY,
          winner: playerIndex,
          speed: 0
        });
      }
    }
  },

  activateImmortality: (playerIndex) => {
    const key = playerIndex === 1 ? 'p1' : 'p2';
    const player = get()[key];
    if (player.hasImmortality && !player.isImmortalityActive) {
      set({ [key]: { ...player, isImmortalityActive: true } });
      setTimeout(() => {
        set((state) => ({ [key]: { ...state[key], isImmortalityActive: false } }));
      }, 3000);
    }
  }
}));
