
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export enum GameStatus {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY'
}

export enum ObjectType {
  OBSTACLE = 'OBSTACLE',
  GEM = 'GEM',
  LETTER = 'LETTER',
  ALIEN = 'ALIEN',
  MISSILE = 'MISSILE'
}

export interface PlayerState {
  score: number;
  lives: number;
  maxLives: number;
  collectedLetters: number[];
  isImmortalityActive: boolean;
  hasDoubleJump: boolean;
  hasImmortality: boolean;
  lastDamageTime: number;
}

export interface GameObject {
  id: string;
  type: ObjectType;
  position: [number, number, number]; // x, y, z
  active: boolean;
  value?: string; // For letters (G, E, M...)
  color?: string;
  targetIndex?: number; // Index in the GEMINI target word
  points?: number; // Score value for gems
  hasFired?: boolean; // For Aliens
}

export const LANE_WIDTH = 2.4;
export const RUN_SPEED_BASE = 25.0;
export const SPAWN_DISTANCE = 130;
export const REMOVE_DISTANCE = 20;

export const GEMINI_COLORS = [
    '#2979ff', // G - Blue
    '#ff1744', // E - Red
    '#ffea00', // M - Yellow
    '#2979ff', // I - Blue
    '#00e676', // N - Green
    '#ff1744', // I - Red
];

export interface ShopItem {
    id: string;
    name: string;
    description: string;
    cost: number;
    icon: any;
    oneTime?: boolean;
}
