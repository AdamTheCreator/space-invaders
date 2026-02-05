import type { GameState, Player, Invader, Bullet, PowerUp, PowerUpType } from './types';
import * as C from './constants';

export function createInitialState(level: number = 1): GameState {
  return {
    player: createPlayer(),
    invaders: createInvaders(level),
    bullets: [],
    powerUps: [],
    score: 0,
    level,
    gameOver: false,
    gameStarted: false,
    invaderDirection: 1,
    invaderSpeed: C.INVADER_BASE_SPEED + (level - 1) * 0.5,
    lastInvaderShot: 0,
    lastPlayerShot: 0,
  };
}

export function createPlayer(): Player {
  return {
    x: C.CANVAS_WIDTH / 2 - C.PLAYER_WIDTH / 2,
    y: C.CANVAS_HEIGHT - C.PLAYER_HEIGHT - 20,
    width: C.PLAYER_WIDTH,
    height: C.PLAYER_HEIGHT,
    speed: C.PLAYER_SPEED,
    lives: C.PLAYER_START_LIVES,
    invincible: false,
    invincibleUntil: 0,
    rapidFire: false,
    rapidFireUntil: 0,
    tripleShot: false,
    tripleShotUntil: 0,
  };
}

export function createInvaders(level: number): Invader[] {
  const invaders: Invader[] = [];
  const rows = Math.min(C.INVADER_ROWS + Math.floor(level / 3), 7);
  const cols = Math.min(C.INVADER_COLS + Math.floor(level / 2), 13);
  
  const totalWidth = cols * (C.INVADER_WIDTH + C.INVADER_PADDING) - C.INVADER_PADDING;
  const startX = (C.CANVAS_WIDTH - totalWidth) / 2;
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      invaders.push({
        x: startX + col * (C.INVADER_WIDTH + C.INVADER_PADDING),
        y: 60 + row * (C.INVADER_HEIGHT + C.INVADER_PADDING),
        width: C.INVADER_WIDTH,
        height: C.INVADER_HEIGHT,
        type: row < 2 ? 2 : row < 4 ? 1 : 0,
        alive: true,
      });
    }
  }
  return invaders;
}

export function createBullet(x: number, y: number, isEnemy: boolean): Bullet {
  return {
    x: x - C.BULLET_WIDTH / 2,
    y,
    width: C.BULLET_WIDTH,
    height: C.BULLET_HEIGHT,
    speed: isEnemy ? C.ENEMY_BULLET_SPEED : C.PLAYER_BULLET_SPEED,
    isEnemy,
  };
}

export function createPowerUp(x: number, y: number): PowerUp {
  const types: PowerUpType[] = ['extraLife', 'rapidFire', 'shield', 'tripleShot'];
  const type = types[Math.floor(Math.random() * types.length)];
  return {
    x,
    y,
    width: C.POWERUP_WIDTH,
    height: C.POWERUP_HEIGHT,
    type,
    speed: C.POWERUP_SPEED,
  };
}

export function checkCollision(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
