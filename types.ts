
export type Lane = -1 | 0 | 1;

export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER'
}

export enum ObstacleType {
  CRATE = 'CRATE',
  BARRIER = 'BARRIER',
  LOG = 'LOG'
}

export interface ObstacleData {
  id: string;
  z: number;
  lane: Lane;
  type: ObstacleType;
}

export interface GameStore {
  gameState: GameState;
  score: number;
  highScore: number;
  lane: Lane;
  distance: number;
  speed: number;
  isJumping: boolean;
  isSliding: boolean;
  setGameState: (state: GameState) => void;
  resetGame: () => void;
  updateScore: (dist: number) => void;
  setLane: (lane: Lane) => void;
  setIsJumping: (val: boolean) => void;
  setIsSliding: (val: boolean) => void;
}
