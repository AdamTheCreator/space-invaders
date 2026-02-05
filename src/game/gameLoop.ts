import type { GameState } from './types';
import { createBullet, createPowerUp, checkCollision, createInvaders, createPlayer } from './entities';
import * as C from './constants';

export function update(state: GameState, keys: Set<string>): void {
  if (!state.gameStarted || state.gameOver) return;
  
  const now = Date.now();
  
  // Update power-up timers
  updatePowerUpTimers(state, now);
  
  // Update player
  updatePlayer(state, keys, now);
  
  // Update invaders
  updateInvaders(state, now);
  
  // Update bullets
  updateBullets(state);
  
  // Update power-ups
  updatePowerUps(state);
  
  // Check collisions
  checkCollisions(state);
  
  // Check win condition
  checkWinCondition(state);
}

function updatePowerUpTimers(state: GameState, now: number): void {
  const { player } = state;
  
  if (player.invincible && now > player.invincibleUntil) {
    player.invincible = false;
  }
  if (player.rapidFire && now > player.rapidFireUntil) {
    player.rapidFire = false;
  }
  if (player.tripleShot && now > player.tripleShotUntil) {
    player.tripleShot = false;
  }
}

function updatePlayer(state: GameState, keys: Set<string>, now: number): void {
  const { player } = state;
  
  // Movement
  if ((keys.has('ArrowLeft') || keys.has('KeyA')) && player.x > 0) {
    player.x -= player.speed;
  }
  if ((keys.has('ArrowRight') || keys.has('KeyD')) && player.x < C.CANVAS_WIDTH - player.width) {
    player.x += player.speed;
  }
  
  // Shooting
  const shootCooldown = player.rapidFire ? C.RAPID_FIRE_COOLDOWN : C.PLAYER_SHOOT_COOLDOWN;
  if (keys.has('Space') && now - state.lastPlayerShot > shootCooldown) {
    if (player.tripleShot) {
      state.bullets.push(createBullet(player.x + player.width / 2, player.y, false));
      state.bullets.push(createBullet(player.x + 10, player.y + 5, false));
      state.bullets.push(createBullet(player.x + player.width - 10, player.y + 5, false));
    } else {
      state.bullets.push(createBullet(player.x + player.width / 2, player.y, false));
    }
    state.lastPlayerShot = now;
  }
}

function updateInvaders(state: GameState, now: number): void {
  const aliveInvaders = state.invaders.filter(i => i.alive);
  if (aliveInvaders.length === 0) return;
  
  // Find boundaries
  let leftMost = C.CANVAS_WIDTH;
  let rightMost = 0;
  
  for (const invader of aliveInvaders) {
    leftMost = Math.min(leftMost, invader.x);
    rightMost = Math.max(rightMost, invader.x + invader.width);
  }
  
  // Check if need to change direction
  let shouldDrop = false;
  if (rightMost >= C.CANVAS_WIDTH - 10 && state.invaderDirection > 0) {
    state.invaderDirection = -1;
    shouldDrop = true;
  } else if (leftMost <= 10 && state.invaderDirection < 0) {
    state.invaderDirection = 1;
    shouldDrop = true;
  }
  
  // Move invaders
  for (const invader of aliveInvaders) {
    invader.x += state.invaderSpeed * state.invaderDirection;
    if (shouldDrop) {
      invader.y += C.INVADER_DROP_DISTANCE;
    }
    
    // Check if invaders reached player
    if (invader.y + invader.height >= state.player.y) {
      state.gameOver = true;
    }
  }
  
  // Invader shooting
  const shootInterval = Math.max(500, C.INVADER_SHOOT_INTERVAL - state.level * 100);
  if (now - state.lastInvaderShot > shootInterval) {
    const shooters = aliveInvaders.filter(() => Math.random() < 0.3);
    if (shooters.length > 0) {
      const shooter = shooters[Math.floor(Math.random() * shooters.length)];
      state.bullets.push(createBullet(
        shooter.x + shooter.width / 2,
        shooter.y + shooter.height,
        true
      ));
      state.lastInvaderShot = now;
    }
  }
}

function updateBullets(state: GameState): void {
  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const bullet = state.bullets[i];
    bullet.y += bullet.isEnemy ? bullet.speed : -bullet.speed;
    
    // Remove off-screen bullets
    if (bullet.y < 0 || bullet.y > C.CANVAS_HEIGHT) {
      state.bullets.splice(i, 1);
    }
  }
}

function updatePowerUps(state: GameState): void {
  for (let i = state.powerUps.length - 1; i >= 0; i--) {
    const powerUp = state.powerUps[i];
    powerUp.y += powerUp.speed;
    
    // Remove off-screen power-ups
    if (powerUp.y > C.CANVAS_HEIGHT) {
      state.powerUps.splice(i, 1);
    }
  }
}

function checkCollisions(state: GameState): void {
  const now = Date.now();
  
  // Player bullets vs invaders
  for (let bi = state.bullets.length - 1; bi >= 0; bi--) {
    const bullet = state.bullets[bi];
    if (bullet.isEnemy) continue;
    
    for (const invader of state.invaders) {
      if (!invader.alive) continue;
      
      if (checkCollision(bullet, invader)) {
        invader.alive = false;
        state.bullets.splice(bi, 1);
        state.score += C.INVADER_POINTS[invader.type];
        
        // Chance to spawn power-up
        if (Math.random() < C.POWERUP_DROP_CHANCE) {
          state.powerUps.push(createPowerUp(invader.x + invader.width / 2, invader.y));
        }
        
        // Increase speed as invaders die
        const remaining = state.invaders.filter(i => i.alive).length;
        const total = state.invaders.length;
        state.invaderSpeed = C.INVADER_BASE_SPEED + (state.level - 1) * 0.5 + (1 - remaining / total) * 2;
        
        break;
      }
    }
  }
  
  // Enemy bullets vs player
  if (!state.player.invincible) {
    for (let bi = state.bullets.length - 1; bi >= 0; bi--) {
      const bullet = state.bullets[bi];
      if (!bullet.isEnemy) continue;
      
      if (checkCollision(bullet, state.player)) {
        state.bullets.splice(bi, 1);
        state.player.lives--;
        
        if (state.player.lives <= 0) {
          state.gameOver = true;
        } else {
          // Brief invincibility after hit
          state.player.invincible = true;
          state.player.invincibleUntil = now + 2000;
        }
        break;
      }
    }
  }
  
  // Power-ups vs player
  for (let pi = state.powerUps.length - 1; pi >= 0; pi--) {
    const powerUp = state.powerUps[pi];
    
    if (checkCollision(powerUp, state.player)) {
      applyPowerUp(state, powerUp.type, now);
      state.powerUps.splice(pi, 1);
    }
  }
}

function applyPowerUp(state: GameState, type: string, now: number): void {
  const { player } = state;
  
  switch (type) {
    case 'extraLife':
      player.lives++;
      break;
    case 'rapidFire':
      player.rapidFire = true;
      player.rapidFireUntil = now + C.POWERUP_DURATION;
      break;
    case 'shield':
      player.invincible = true;
      player.invincibleUntil = now + C.POWERUP_DURATION;
      break;
    case 'tripleShot':
      player.tripleShot = true;
      player.tripleShotUntil = now + C.POWERUP_DURATION;
      break;
  }
}

function checkWinCondition(state: GameState): void {
  const aliveInvaders = state.invaders.filter(i => i.alive);
  
  if (aliveInvaders.length === 0) {
    // Next level
    state.level++;
    state.invaders = createInvaders(state.level);
    state.bullets = [];
    state.powerUps = [];
    state.invaderDirection = 1;
    state.invaderSpeed = C.INVADER_BASE_SPEED + (state.level - 1) * 0.5;
    
    // Reset player position but keep power-ups and lives
    const oldPlayer = state.player;
    state.player = {
      ...createPlayer(),
      lives: oldPlayer.lives,
      invincible: oldPlayer.invincible,
      invincibleUntil: oldPlayer.invincibleUntil,
      rapidFire: oldPlayer.rapidFire,
      rapidFireUntil: oldPlayer.rapidFireUntil,
      tripleShot: oldPlayer.tripleShot,
      tripleShotUntil: oldPlayer.tripleShotUntil,
    };
  }
}
