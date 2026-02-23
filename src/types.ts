export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  WON = 'WON',
  LOST = 'LOST',
  SHOP = 'SHOP',
  LEVEL_END = 'LEVEL_END',
  LEVEL_SELECT = 'LEVEL_SELECT',
  SKIN_SHOP = 'SKIN_SHOP',
}

export interface Skin {
  id: string;
  name: string;
  cost: number;
  color: string;
  trailColor: string;
  particleColor: string;
  effectType: 'arcane' | 'fire' | 'frost' | 'lightning' | 'light';
}

export interface EnemyBattery {
  id: number;
  x: number;
  y: number;
  cooldown: number;
}

export enum GameMode {
  LEVEL = 'LEVEL',
  ENDLESS = 'ENDLESS',
  TIME = 'TIME',
}

export interface TowerSkin {
  id: string;
  name: string;
  unlockLevel: number;
  color: string;
  glowColor: string;
}

export interface LevelBuff {
  id: number;
  name: string;
  description: string;
  goldMultiplier?: number;
  rangeBonus?: number;
  speedBonus?: number;
}

export interface Upgrades {
  range: number;
  speed: number;
  multishot: number;
  startingGold: number;
  slowEffect: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Rocket {
  id: string;
  start: Point;
  current: Point;
  target: Point;
  speed: number;
  color: string;
}

export interface PlayerMissile {
  id: string;
  start: Point;
  current: Point;
  target: Point;
  speed: number;
}

export interface Explosion {
  id: string;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  growthRate: number;
  isExpanding: boolean;
}

export interface Battery {
  id: number;
  x: number;
  y: number;
  ammo: number;
  maxAmmo: number;
  isDestroyed: boolean;
}

export interface City {
  id: number;
  x: number;
  y: number;
  isDestroyed: boolean;
}
