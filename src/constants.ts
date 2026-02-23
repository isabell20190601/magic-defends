import { Skin, TowerSkin, LevelBuff } from './types';

export const COLORS = {
  BACKGROUND: '#1E1B4B', // Deep magical indigo
  CITY: '#F472B6', // Pink crystal
  CITY_DESTROYED: '#4B5563',
  BATTERY: '#818CF8', // Magic tower blue
  BATTERY_EMPTY: '#EF4444',
  ROCKET: '#A78BFA', // Dark magic purple
  PLAYER_MISSILE: '#FDE047', // Light magic yellow
  EXPLOSION: 'rgba(253, 224, 71, 0.6)',
  TEXT: '#F8FAFC',
  POP_PINK: '#FF71CE', // Neon magic pink
  POP_CYAN: '#01FEFF', // Neon magic cyan
  POP_YELLOW: '#FFF338', // Neon magic yellow
  POP_PURPLE: '#B967FF', // Neon magic purple
  MAGIC_GLOW: '#05FFA1', // Magical green glow
};

export const TOWER_SKINS: TowerSkin[] = [
  { id: 'default', name: '学徒之塔 (Apprentice)', unlockLevel: 0, color: '#818CF8', glowColor: '#05FFA1' },
  { id: 'crystal', name: '水晶之塔 (Crystal)', unlockLevel: 2, color: '#F472B6', glowColor: '#FF71CE' },
  { id: 'obsidian', name: '黑曜石塔 (Obsidian)', unlockLevel: 4, color: '#1E1B4B', glowColor: '#B967FF' },
  { id: 'golden', name: '黄金之塔 (Golden)', unlockLevel: 6, color: '#FDE047', glowColor: '#FFF338' },
  { id: 'celestial', name: '星辰之塔 (Celestial)', unlockLevel: 8, color: '#01FEFF', glowColor: '#FFFFFF' },
];

export const LEVEL_BUFFS: Record<number, LevelBuff> = {
  1: { id: 1, name: '法力充盈', description: '金币获取速度提升 50%', goldMultiplier: 1.5 },
  2: { id: 2, name: '奥术增幅', description: '初始爆炸范围提升 20%', rangeBonus: 1.2 },
  3: { id: 3, name: '迅捷施法', description: '魔法弹飞行速度提升 30%', speedBonus: 1.3 },
  4: { id: 4, name: '双重法力', description: '金币获取速度提升 100%', goldMultiplier: 2.0 },
  5: { id: 5, name: '全能强化', description: '范围与速度同时提升 15%', rangeBonus: 1.15, speedBonus: 1.15 },
};

export const GAME_CONFIG = {
  POINTS_PER_ROCKET: 20,
  INITIAL_AMMO_SIDE: 20,
  INITIAL_AMMO_MIDDLE: 40,
  EXPLOSION_BASE_RADIUS: 60,
  EXPLOSION_GROWTH_RATE: 2.0,
  ROCKET_SPAWN_RATE_BASE: 0.012,
  ROCKET_SPEED_MIN_BASE: 0.4,
  ROCKET_SPEED_MAX_BASE: 1.2,
  PLAYER_MISSILE_SPEED_BASE: 7,
  TIME_MODE_DURATION: 60,
  ENEMY_BATTERY_COUNT: 4,
  ENEMY_COOLDOWN_BASE: 120,
  LEVEL_1_SPAWN_REDUCTION: 0.5, // 50% fewer enemies in level 1
  LEVEL_1_SPEED_REDUCTION: 0.7, // 30% slower enemies in level 1
  LEVEL_1_DURATION: 60, // 60 seconds for level 1
};

export const SKINS: Skin[] = [
  { id: 'default', name: 'Arcane', cost: 0, color: '#FFFFFF', trailColor: '#FDE047', particleColor: '#01FEFF', effectType: 'arcane' },
  { id: 'fire', name: 'Hellfire', cost: 500, color: '#FF4400', trailColor: '#FFCC00', particleColor: '#FF8800', effectType: 'fire' },
  { id: 'frost', name: 'Frostbite', cost: 800, color: '#00FFFF', trailColor: '#FFFFFF', particleColor: '#AAFFFF', effectType: 'frost' },
  { id: 'void', name: 'Void', cost: 1500, color: '#B967FF', trailColor: '#000000', particleColor: '#FF00FF', effectType: 'lightning' },
  { id: 'emerald', name: 'Emerald', cost: 1200, color: '#05FFA1', trailColor: '#00FF00', particleColor: '#AAFFCC', effectType: 'light' },
  { id: 'solar', name: 'Solar Flare', cost: 2000, color: '#FFD700', trailColor: '#FF4500', particleColor: '#FFFF00', effectType: 'fire' },
  { id: 'lunar', name: 'Lunar Mist', cost: 2500, color: '#E0E0E0', trailColor: '#4B0082', particleColor: '#8A2BE2', effectType: 'frost' },
];

export const UPGRADE_COSTS = {
  range: [100, 250, 500, 1000, 2000],
  speed: [100, 250, 500, 1000, 2000],
  multishot: [1000, 5000],
  startingGold: [300, 800, 1500],
  slowEffect: [500, 1200, 2500],
};

export const UPGRADE_VALUES = {
  range: [0, 10, 25, 45, 70, 100],
  speed: [0, 1, 2.5, 4.5, 7, 10],
  multishot: [1, 2, 3],
  startingGold: [0, 100, 250, 500],
  slowEffect: [1, 0.9, 0.8, 0.7], // Speed multiplier for enemies
};
