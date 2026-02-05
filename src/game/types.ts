export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  dx: number;
  dy: number;
}

export interface Bullet extends Position {
  width: number;
  height: number;
  speed: number;
  isEnemy: boolean;
}

export interface Player extends Position {
  width: number;
  height: number;
  speed: number;
  lives: number;
  invincible: boolean;
  invincibleUntil: number;
  rapidFire: boolean;
  rapidFireUntil: number;
  tripleShot: boolean;
  tripleShotUntil: number;
}

export interface Invader extends Position {
  width: number;
  height: number;
  type: number; // 0, 1, 2 for different point values
  alive: boolean;
}

export type PowerUpType = 'extraLife' | 'rapidFire' | 'shield' | 'tripleShot';

export interface PowerUp extends Position {
  width: number;
  height: number;
  type: PowerUpType;
  speed: number;
}

export interface GameState {
  player: Player;
  invaders: Invader[];
  bullets: Bullet[];
  powerUps: PowerUp[];
  score: number;
  level: number;
  gameOver: boolean;
  gameStarted: boolean;
  invaderDirection: number;
  invaderSpeed: number;
  lastInvaderShot: number;
  lastPlayerShot: number;
}
