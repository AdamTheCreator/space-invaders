import type { GameState } from './types';
import * as C from './constants';

export function render(ctx: CanvasRenderingContext2D, state: GameState): void {
  // Clear canvas
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);
  
  // Draw stars background
  drawStars(ctx);
  
  // Draw player
  drawPlayer(ctx, state);
  
  // Draw invaders
  drawInvaders(ctx, state);
  
  // Draw bullets
  drawBullets(ctx, state);
  
  // Draw power-ups
  drawPowerUps(ctx, state);
  
  // Draw active power-up indicators
  drawPowerUpIndicators(ctx, state);
}

function drawStars(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 50; i++) {
    const x = (i * 17 + Date.now() / 100) % C.CANVAS_WIDTH;
    const y = (i * 23) % C.CANVAS_HEIGHT;
    ctx.fillRect(x, y, 1, 1);
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { player } = state;
  const now = Date.now();
  
  // Flashing when invincible
  if (player.invincible && Math.floor(now / 100) % 2 === 0) {
    ctx.fillStyle = C.COLORS.playerShield;
  } else {
    ctx.fillStyle = C.COLORS.player;
  }
  
  // Draw ship body
  ctx.beginPath();
  ctx.moveTo(player.x + player.width / 2, player.y);
  ctx.lineTo(player.x + player.width, player.y + player.height);
  ctx.lineTo(player.x, player.y + player.height);
  ctx.closePath();
  ctx.fill();
  
  // Draw cockpit
  ctx.fillStyle = '#00aa00';
  ctx.fillRect(
    player.x + player.width / 2 - 5,
    player.y + 10,
    10,
    10
  );
}

function drawInvaders(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const invader of state.invaders) {
    if (!invader.alive) continue;
    
    const colors = [C.COLORS.invader0, C.COLORS.invader1, C.COLORS.invader2];
    ctx.fillStyle = colors[invader.type];
    
    // Draw invader body
    ctx.fillRect(invader.x + 5, invader.y, invader.width - 10, invader.height - 5);
    ctx.fillRect(invader.x, invader.y + 5, invader.width, invader.height - 10);
    
    // Draw eyes
    ctx.fillStyle = '#000000';
    ctx.fillRect(invader.x + 10, invader.y + 8, 6, 6);
    ctx.fillRect(invader.x + invader.width - 16, invader.y + 8, 6, 6);
    
    // Animate legs
    const legOffset = Math.floor(Date.now() / 200) % 2 === 0 ? 0 : 3;
    ctx.fillStyle = colors[invader.type];
    ctx.fillRect(invader.x + 5, invader.y + invader.height - 5 + legOffset, 8, 5);
    ctx.fillRect(invader.x + invader.width - 13, invader.y + invader.height - 5 - legOffset, 8, 5);
  }
}

function drawBullets(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const bullet of state.bullets) {
    ctx.fillStyle = bullet.isEnemy ? C.COLORS.enemyBullet : C.COLORS.bullet;
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    
    // Glow effect
    ctx.shadowColor = bullet.isEnemy ? '#ff0000' : '#00ff00';
    ctx.shadowBlur = 10;
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    ctx.shadowBlur = 0;
  }
}

function drawPowerUps(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const powerUp of state.powerUps) {
    const colors: Record<string, string> = {
      extraLife: C.COLORS.powerUpExtraLife,
      rapidFire: C.COLORS.powerUpRapidFire,
      shield: C.COLORS.powerUpShield,
      tripleShot: C.COLORS.powerUpTripleShot,
    };
    
    ctx.fillStyle = colors[powerUp.type];
    ctx.beginPath();
    ctx.arc(
      powerUp.x + powerUp.width / 2,
      powerUp.y + powerUp.height / 2,
      powerUp.width / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    
    // Draw symbol
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const symbols: Record<string, string> = {
      extraLife: '♥',
      rapidFire: '»',
      shield: '●',
      tripleShot: '⋮',
    };
    ctx.fillText(
      symbols[powerUp.type],
      powerUp.x + powerUp.width / 2,
      powerUp.y + powerUp.height / 2
    );
  }
}

function drawPowerUpIndicators(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { player } = state;
  const now = Date.now();
  let y = C.CANVAS_HEIGHT - 50;
  
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  
  if (player.rapidFire && player.rapidFireUntil > now) {
    const remaining = Math.ceil((player.rapidFireUntil - now) / 1000);
    ctx.fillStyle = C.COLORS.powerUpRapidFire;
    ctx.fillText(`RAPID FIRE: ${remaining}s`, 10, y);
    y -= 15;
  }
  
  if (player.invincible && player.invincibleUntil > now) {
    const remaining = Math.ceil((player.invincibleUntil - now) / 1000);
    ctx.fillStyle = C.COLORS.powerUpShield;
    ctx.fillText(`SHIELD: ${remaining}s`, 10, y);
    y -= 15;
  }
  
  if (player.tripleShot && player.tripleShotUntil > now) {
    const remaining = Math.ceil((player.tripleShotUntil - now) / 1000);
    ctx.fillStyle = C.COLORS.powerUpTripleShot;
    ctx.fillText(`TRIPLE SHOT: ${remaining}s`, 10, y);
  }
}
