import type { GameState } from './types';
import { createInitialState } from './entities';
import { update } from './gameLoop';
import { render } from './renderer';
import * as C from './constants';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: GameState;
  private keys: Set<string> = new Set();
  private scoreEl: HTMLElement;
  private livesEl: HTMLElement;
  private levelEl: HTMLElement;
  private startScreen: HTMLElement;
  private gameOverScreen: HTMLElement;
  private finalScoreEl: HTMLElement;
  
  constructor() {
    this.canvas = document.getElementById('game') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.canvas.width = C.CANVAS_WIDTH;
    this.canvas.height = C.CANVAS_HEIGHT;
    
    this.scoreEl = document.getElementById('score')!;
    this.livesEl = document.getElementById('lives')!;
    this.levelEl = document.getElementById('level')!;
    this.startScreen = document.getElementById('start-screen')!;
    this.gameOverScreen = document.getElementById('game-over')!;
    this.finalScoreEl = document.getElementById('final-score')!;
    
    this.state = createInitialState();
    
    this.setupEventListeners();
    this.gameLoop();
  }
  
  private setupEventListeners(): void {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      
      if (e.code === 'Space') {
        e.preventDefault();
        
        if (!this.state.gameStarted) {
          this.startGame();
        } else if (this.state.gameOver) {
          this.restartGame();
        }
      }
    });
    
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }
  
  private startGame(): void {
    this.state.gameStarted = true;
    this.startScreen.classList.add('hidden');
  }
  
  private restartGame(): void {
    this.state = createInitialState();
    this.state.gameStarted = true;
    this.gameOverScreen.classList.add('hidden');
  }
  
  private updateHUD(): void {
    this.scoreEl.textContent = this.state.score.toString();
    this.livesEl.textContent = this.state.player.lives.toString();
    this.levelEl.textContent = this.state.level.toString();
  }
  
  private showGameOver(): void {
    this.finalScoreEl.textContent = this.state.score.toString();
    this.gameOverScreen.classList.remove('hidden');
  }
  
  private gameLoop = (): void => {
    update(this.state, this.keys);
    render(this.ctx, this.state);
    this.updateHUD();
    
    if (this.state.gameOver && this.state.gameStarted) {
      this.showGameOver();
    }
    
    requestAnimationFrame(this.gameLoop);
  };
}
