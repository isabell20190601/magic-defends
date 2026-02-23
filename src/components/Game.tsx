import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Skull, Play, RotateCcw, Languages, ShoppingBag, Star, Zap, Target, Layers, Timer, Infinity as InfinityIcon, ChevronRight, Home } from 'lucide-react';
import { GameStatus, GameMode, Upgrades, Point, Rocket, PlayerMissile, Explosion, Battery, City, EnemyBattery } from '../types';
import { COLORS, GAME_CONFIG, UPGRADE_COSTS, UPGRADE_VALUES, SKINS, TOWER_SKINS, LEVEL_BUFFS } from '../constants';

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

const MagicBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute inset-0 magic-nebula" />
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] magic-circle opacity-20" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] magic-circle opacity-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] magic-circle opacity-5" />
      
      {/* Floating Particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ 
            x: Math.random() * window.innerWidth, 
            y: Math.random() * window.innerHeight,
            opacity: Math.random() * 0.5 + 0.2,
            scale: Math.random() * 0.5 + 0.5
          }}
          animate={{ 
            y: [null, Math.random() * -100 - 50],
            opacity: [null, 0]
          }}
          transition={{ 
            duration: Math.random() * 5 + 5, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute w-1 h-1 bg-cyan-300 rounded-full blur-[1px]"
        />
      ))}
    </div>
  );
};

const Game: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<GameStatus>(GameStatus.START);
  const [mode, setMode] = useState<GameMode>(GameMode.LEVEL);
  const [score, setScore] = useState(0);
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const [magicStones, setMagicStones] = useState(0);
  const [upgrades, setUpgrades] = useState<Upgrades>({ range: 0, speed: 0, multishot: 0, startingGold: 0, slowEffect: 0 });
  const [unlockedSkins, setUnlockedSkins] = useState<string[]>(['default']);
  const [activeSkinId, setActiveSkinId] = useState('default');
  const [activeTowerSkinId, setActiveTowerSkinId] = useState('default');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevels, setUnlockedLevels] = useState<number[]>([1]);
  const [timeLeft, setTimeLeft] = useState(GAME_CONFIG.TIME_MODE_DURATION);
  const [lastRating, setLastRating] = useState<{ rating: string, stones: number } | null>(null);
  
  const [wave, setWave] = useState(1);
  const [shake, setShake] = useState(0);
  
  // Game state refs for the loop
  const gameState = useRef({
    rockets: [] as Rocket[],
    playerMissiles: [] as PlayerMissile[],
    explosions: [] as Explosion[],
    batteries: [] as Battery[],
    enemyBatteries: [] as EnemyBattery[],
    cities: [] as City[],
    particles: [] as Particle[],
    lastTime: 0,
    spawnTimer: 0,
    dimensions: { width: 0, height: 0 },
    waveScore: 0,
    isWaveTransition: false,
    gameStartTime: 0,
  });

  const t = {
    zh: {
      title: '魔法新星防御',
      subtitle: '守护最后的魔法晶石',
      start: '开启魔法',
      win: '奇迹！你守护了魔法世界',
      lose: '魔力枯竭... 晶石已破碎',
      score: '魔力值',
      target: '目标',
      replay: '再次施法',
      ammo: '法力',
      wave: '波次',
      level: '关卡',
      waveComplete: '魔法潮汐结束！',
      bonus: '法力奖励',
      howToPlay: '点击屏幕释放魔法弹，阻止黑暗陨石摧毁魔法晶石！',
      shop: '魔法商店',
      stones: '魔法石',
      upgrade: '升级',
      maxed: '已满级',
      modes: {
        LEVEL: '关卡模式',
        ENDLESS: '无尽模式',
        TIME: '限时模式'
      },
      rating: '评分',
      nextLevel: '下一关',
      backToHome: '返回主页',
      levelSelect: '选择关卡',
      unlockedCount: '已解锁 {count} 关',
      towerSkin: '防御塔皮肤',
      buff: '关卡增益',
      skinShop: '魔法皮肤',
      locked: '未解锁',
      active: '使用中',
      select: '选择',
      buy: '购买',
      pause: '暂停',
      resume: '继续游戏',
      restart: '重新开始',
      hints: {
        fire: '点击屏幕释放魔法弹！',
        upgrade: '在商店升级你的魔法！',
        protect: '保护底部的魔法晶石！'
      },
      upgrades: {
        range: '爆炸范围',
        speed: '飞行速度',
        multishot: '多重施法',
        startingGold: '初始法力',
        slowEffect: '时间减速'
      }
    },
    en: {
      title: 'Magic Nova Defense',
      subtitle: 'Protect the Last Magic Crystals',
      start: 'Cast Magic',
      win: 'Miracle! Magic World is Safe',
      lose: 'Mana Depleted... Crystals Shattered',
      score: 'Mana',
      target: 'Target',
      replay: 'Cast Again',
      ammo: 'Mana',
      wave: 'Wave',
      level: 'Level',
      waveComplete: 'Magic Tide Cleared!',
      bonus: 'Mana Bonus',
      howToPlay: 'Click to release magic orbs and stop dark meteors from hitting crystals!',
      shop: 'Magic Shop',
      stones: 'Magic Stones',
      upgrade: 'Upgrade',
      maxed: 'Maxed',
      modes: {
        LEVEL: 'Level Mode',
        ENDLESS: 'Endless Mode',
        TIME: 'Time Mode'
      },
      rating: 'Rating',
      nextLevel: 'Next Level',
      backToHome: 'Home',
      levelSelect: 'Select Level',
      unlockedCount: 'Unlocked {count} Levels',
      towerSkin: 'Tower Skins',
      buff: 'Level Buff',
      skinShop: 'Magic Skins',
      locked: 'Locked',
      active: 'Active',
      select: 'Select',
      buy: 'Buy',
      pause: 'Pause',
      resume: 'Resume',
      restart: 'Restart',
      hints: {
        fire: 'Click to cast magic orbs!',
        upgrade: 'Upgrade magic in the shop!',
        protect: 'Protect the crystals below!'
      },
      upgrades: {
        range: 'Explosion Range',
        speed: 'Flight Speed',
        multishot: 'Multi-Cast',
        startingGold: 'Starting Mana',
        slowEffect: 'Time Slow'
      }
    }
  }[lang];

  const initGame = useCallback(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    const batteries: Battery[] = [
      { id: 0, x: width * 0.1, y: height - 40, ammo: GAME_CONFIG.INITIAL_AMMO_SIDE, maxAmmo: GAME_CONFIG.INITIAL_AMMO_SIDE, isDestroyed: false },
      { id: 1, x: width * 0.5, y: height - 40, ammo: GAME_CONFIG.INITIAL_AMMO_MIDDLE, maxAmmo: GAME_CONFIG.INITIAL_AMMO_MIDDLE, isDestroyed: false },
      { id: 2, x: width * 0.9, y: height - 40, ammo: GAME_CONFIG.INITIAL_AMMO_SIDE, maxAmmo: GAME_CONFIG.INITIAL_AMMO_SIDE, isDestroyed: false },
    ];

    const cities: City[] = [
      { id: 0, x: width * 0.25, y: height - 30, isDestroyed: false },
      { id: 1, x: width * 0.35, y: height - 30, isDestroyed: false },
      { id: 2, x: width * 0.45, y: height - 30, isDestroyed: false },
      { id: 3, x: width * 0.55, y: height - 30, isDestroyed: false },
      { id: 4, x: width * 0.65, y: height - 30, isDestroyed: false },
      { id: 5, x: width * 0.75, y: height - 30, isDestroyed: false },
    ];

    const enemyBatteries: EnemyBattery[] = [];
    const enemySpacing = width / (GAME_CONFIG.ENEMY_BATTERY_COUNT + 1);
    for (let i = 0; i < GAME_CONFIG.ENEMY_BATTERY_COUNT; i++) {
      enemyBatteries.push({
        id: i,
        x: enemySpacing * (i + 1),
        y: 40,
        cooldown: Math.random() * 100
      });
    }

    gameState.current = {
      rockets: [],
      playerMissiles: [],
      explosions: [],
      batteries,
      enemyBatteries,
      cities,
      particles: [],
      lastTime: performance.now(),
      spawnTimer: 0,
      dimensions: { width, height },
      waveScore: 0,
      isWaveTransition: false,
      gameStartTime: performance.now(),
    };
    
    setScore(UPGRADE_VALUES.startingGold[upgrades.startingGold]);
    setWave(1);
    const duration = currentLevel === 1 ? GAME_CONFIG.LEVEL_1_DURATION : GAME_CONFIG.TIME_MODE_DURATION;
    setTimeLeft(duration);
  }, [currentLevel, upgrades.startingGold]);

  const calculateRating = useCallback((finalScore: number) => {
    const citiesLeft = gameState.current.cities.filter(c => !c.isDestroyed).length;
    const ammoLeft = gameState.current.batteries.reduce((acc, b) => acc + (b.isDestroyed ? 0 : b.ammo), 0);
    
    let rating = 'C';
    if (citiesLeft === 6) rating = 'S';
    else if (citiesLeft >= 4) rating = 'A';
    else if (citiesLeft >= 2) rating = 'B';
    
    const stones = Math.floor(finalScore * 0.1) + (citiesLeft * 50) + (ammoLeft * 2);
    setMagicStones(s => s + stones);
    setLastRating({ rating, stones });
    
    // Unlock next level and tower skins
    if (mode === GameMode.LEVEL) {
      setUnlockedLevels(prev => [...new Set([...prev, currentLevel + 1])]);
      
      // Check for tower skin unlocks
      const skinToUnlock = TOWER_SKINS.find(s => s.unlockLevel === currentLevel);
      if (skinToUnlock) {
        // We can show a notification or just let the user find it in the skin selector
      }
    }
    
    setStatus(GameStatus.LEVEL_END);
  }, [currentLevel, mode]);

  const nextWave = useCallback(() => {
    if (mode === GameMode.LEVEL && wave >= 5) {
      calculateRating(score);
      return;
    }

    gameState.current.isWaveTransition = true;
    
    // Calculate bonus
    let bonus = 0;
    gameState.current.batteries.forEach(b => {
      if (!b.isDestroyed) {
        bonus += b.ammo * 5; // 5 points per remaining missile
        b.ammo = b.maxAmmo; // Refill
      }
    });
    
    setScore(s => s + bonus);
    
    setTimeout(() => {
      gameState.current.isWaveTransition = false;
      gameState.current.waveScore = 0;
      setWave(w => w + 1);
    }, 2000);
  }, [mode, wave, score, calculateRating]);

  const spawnRocket = useCallback(() => {
    if (gameState.current.isWaveTransition) return;

    const { width, height } = gameState.current.dimensions;
    
    // Select an enemy battery that is not on cooldown
    const availableBatteries = gameState.current.enemyBatteries.filter(b => b.cooldown <= 0);
    if (availableBatteries.length === 0) return;

    const battery = availableBatteries[Math.floor(Math.random() * availableBatteries.length)];
    battery.cooldown = GAME_CONFIG.ENEMY_COOLDOWN_BASE / (1 + (currentLevel - 1) * 0.2);

    const targets = [
      ...gameState.current.cities.filter(c => !c.isDestroyed),
      ...gameState.current.batteries.filter(b => !b.isDestroyed)
    ];
    
    if (targets.length === 0) return;
    
    const target = targets[Math.floor(Math.random() * targets.length)];
    
    // Speed increases with wave and level
    let levelMultiplier = 1 + (currentLevel - 1) * 0.15;
    let waveMultiplier = 1 + (wave - 1) * 0.1;
    
    // Level 1 reduction
    if (currentLevel === 1) {
      levelMultiplier *= GAME_CONFIG.LEVEL_1_SPEED_REDUCTION;
    }

    const speedMultiplier = levelMultiplier * waveMultiplier * UPGRADE_VALUES.slowEffect[upgrades.slowEffect];
    
    // Apply level buff: speedBonus
    const buff = mode === GameMode.LEVEL ? LEVEL_BUFFS[currentLevel] : null;
    const finalSpeedMultiplier = speedMultiplier * (buff?.speedBonus || 1);

    const rocket: Rocket = {
      id: Math.random().toString(36).substr(2, 9),
      start: { x: battery.x, y: battery.y },
      current: { x: battery.x, y: battery.y },
      target: { x: target.x, y: target.y },
      speed: (GAME_CONFIG.ROCKET_SPEED_MIN_BASE + Math.random() * (GAME_CONFIG.ROCKET_SPEED_MAX_BASE - GAME_CONFIG.ROCKET_SPEED_MIN_BASE)) * finalSpeedMultiplier,
      color: [COLORS.POP_PINK, COLORS.POP_CYAN, COLORS.POP_YELLOW][Math.floor(Math.random() * 3)]
    };
    
    gameState.current.rockets.push(rocket);
  }, [wave, currentLevel]);

  const handleFire = (x: number, y: number) => {
    if (status !== GameStatus.PLAYING || gameState.current.isWaveTransition) return;

    // Find closest battery with ammo
    let closestBattery: Battery | null = null;
    let minDist = Infinity;

    gameState.current.batteries.forEach(b => {
      if (!b.isDestroyed && b.ammo > 0) {
        const d = Math.sqrt(Math.pow(b.x - x, 2) + Math.pow(b.y - y, 2));
        if (d < minDist) {
          minDist = d;
          closestBattery = b;
        }
      }
    });

    if (closestBattery) {
      const numShots = UPGRADE_VALUES.multishot[upgrades.multishot];
      const actualShots = Math.min(numShots, closestBattery.ammo);
      
      closestBattery.ammo -= actualShots;
      
      const missileSpeed = GAME_CONFIG.PLAYER_MISSILE_SPEED_BASE + UPGRADE_VALUES.speed[upgrades.speed];

      for (let i = 0; i < actualShots; i++) {
        // Offset for multishot
        const offsetX = (i - (actualShots - 1) / 2) * 30;
        
        const missile: PlayerMissile = {
          id: Math.random().toString(36).substr(2, 9),
          start: { x: closestBattery.x, y: closestBattery.y },
          current: { x: closestBattery.x, y: closestBattery.y },
          target: { x: x + offsetX, y },
          speed: missileSpeed
        };
        
        gameState.current.playerMissiles.push(missile);
      }
    }
  };

  const update = useCallback((time: number) => {
    if (status !== GameStatus.PLAYING || status === GameStatus.PAUSED) return;

    const activeSkin = SKINS.find(s => s.id === activeSkinId) || SKINS[0];
    const dt = time - gameState.current.lastTime;
    gameState.current.lastTime = time;

    if (mode === GameMode.TIME || mode === GameMode.LEVEL) {
      const duration = currentLevel === 1 ? GAME_CONFIG.LEVEL_1_DURATION : GAME_CONFIG.TIME_MODE_DURATION;
      const elapsed = (time - gameState.current.gameStartTime) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        calculateRating(score);
        return;
      }
    }

    if (shake > 0) setShake(s => Math.max(0, s - 0.5));

    // Update enemy battery cooldowns
    gameState.current.enemyBatteries.forEach(b => {
      if (b.cooldown > 0) b.cooldown--;
    });

    // Update particles
    gameState.current.particles = gameState.current.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      return p.life > 0;
    });

    // Spawn rockets
    let levelMultiplier = 1 + (currentLevel - 1) * 0.1;
    let waveMultiplier = 1 + (wave - 1) * 0.05;
    let spawnRate = GAME_CONFIG.ROCKET_SPAWN_RATE_BASE * levelMultiplier * waveMultiplier;
    
    // Time Mode Difficulty: Ensure there are always enemies
    if (mode === GameMode.TIME) {
      const activeRockets = gameState.current.rockets.length;
      if (activeRockets < 5) {
        spawnRate *= 2; // Double spawn rate if few enemies
      }
    }

    if (currentLevel === 1) {
      spawnRate *= GAME_CONFIG.LEVEL_1_SPAWN_REDUCTION;
    }

    if (Math.random() < spawnRate && !gameState.current.isWaveTransition) {
      spawnRocket();
    }

    // Update rockets
    gameState.current.rockets = gameState.current.rockets.filter(rocket => {
      const dx = rocket.target.x - rocket.current.x;
      const dy = rocket.target.y - rocket.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 5) {
        // Hit target!
        setShake(10);
        // Explosion particles
        for (let i = 0; i < 20; i++) {
          gameState.current.particles.push({
            id: Math.random().toString(36).substr(2, 9),
            x: rocket.current.x,
            y: rocket.current.y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 1,
            color: rocket.color,
            size: Math.random() * 4 + 2
          });
        }
        const city = gameState.current.cities.find(c => Math.abs(c.x - rocket.target.x) < 5);
        if (city) city.isDestroyed = true;
        
        const battery = gameState.current.batteries.find(b => Math.abs(b.x - rocket.target.x) < 5);
        if (battery) battery.isDestroyed = true;
        
        return false;
      }
      
      const vx = (dx / dist) * rocket.speed;
      const vy = (dy / dist) * rocket.speed;
      
      rocket.current.x += vx;
      rocket.current.y += vy;

      // Dark magic trail particles
      if (Math.random() < 0.3) {
        gameState.current.particles.push({
          id: Math.random().toString(36).substr(2, 9),
          x: rocket.current.x,
          y: rocket.current.y,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 0.5,
          color: rocket.color,
          size: Math.random() * 3
        });
      }
      
      return true;
    });

    // Update player missiles
    gameState.current.playerMissiles = gameState.current.playerMissiles.filter(missile => {
      const dx = missile.target.x - missile.current.x;
      const dy = missile.target.y - missile.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 5) {
        // Create explosion
        const buff = mode === GameMode.LEVEL ? LEVEL_BUFFS[currentLevel] : null;
        const explosionRadius = (GAME_CONFIG.EXPLOSION_BASE_RADIUS + UPGRADE_VALUES.range[upgrades.range]) * (buff?.rangeBonus || 1);
        gameState.current.explosions.push({
          id: Math.random().toString(36).substr(2, 9),
          x: missile.target.x,
          y: missile.target.y,
          radius: 0,
          maxRadius: explosionRadius,
          growthRate: GAME_CONFIG.EXPLOSION_GROWTH_RATE,
          isExpanding: true
        });
        // Magic burst particles
        for (let i = 0; i < 15; i++) {
          gameState.current.particles.push({
            id: Math.random().toString(36).substr(2, 9),
            x: missile.target.x,
            y: missile.target.y,
            vx: (Math.random() - 0.5) * 15,
            vy: (Math.random() - 0.5) * 15,
            life: 0.8,
            color: activeSkin.particleColor,
            size: Math.random() * 5 + 2
          });
        }
        return false;
      }
      
      const vx = (dx / dist) * missile.speed;
      const vy = (dy / dist) * missile.speed;
      
      missile.current.x += vx;
      missile.current.y += vy;

      // Arcane trail particles
      if (Math.random() < 0.5) {
        gameState.current.particles.push({
          id: Math.random().toString(36).substr(2, 9),
          x: missile.current.x,
          y: missile.current.y,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          life: 0.6,
          color: activeSkin.particleColor,
          size: Math.random() * 4
        });
      }
      
      return true;
    });

    // Update explosions
    gameState.current.explosions = gameState.current.explosions.filter(exp => {
      if (exp.isExpanding) {
        exp.radius += exp.growthRate;
        if (exp.radius >= exp.maxRadius) {
          exp.isExpanding = false;
        }
      } else {
        exp.radius -= exp.growthRate * 0.5;
      }
      
      // Check collision with rockets
      gameState.current.rockets = gameState.current.rockets.filter(rocket => {
        const d = Math.sqrt(Math.pow(rocket.current.x - exp.x, 2) + Math.pow(rocket.current.y - exp.y, 2));
        if (d < exp.radius) {
          // Apply level buff: goldMultiplier
          const buff = mode === GameMode.LEVEL ? LEVEL_BUFFS[currentLevel] : null;
          const points = Math.floor(GAME_CONFIG.POINTS_PER_ROCKET * (buff?.goldMultiplier || 1));
          
          setScore(s => s + points);
          gameState.current.waveScore += points;
          // Rocket destruction particles
          for (let i = 0; i < 12; i++) {
            gameState.current.particles.push({
              id: Math.random().toString(36).substr(2, 9),
              x: rocket.current.x,
              y: rocket.current.y,
              vx: (Math.random() - 0.5) * 12,
              vy: (Math.random() - 0.5) * 12,
              life: 0.6,
              color: rocket.color,
              size: Math.random() * 4 + 1
            });
          }
          return false;
        }
        return true;
      });
      
      return exp.radius > 0;
    });

    // Wave transition check
    const waveTarget = 200 + (wave - 1) * 50;
    if (gameState.current.waveScore >= waveTarget && !gameState.current.isWaveTransition) {
      nextWave();
    }

    // Check lose
    const allBatteriesDestroyed = gameState.current.batteries.every(b => b.isDestroyed);
    const allCitiesDestroyed = gameState.current.cities.every(c => c.isDestroyed);
    if (allBatteriesDestroyed || allCitiesDestroyed) {
      setStatus(GameStatus.LOST);
    }
  }, [status, score, wave, mode, currentLevel, upgrades, activeSkinId, spawnRocket, nextWave, shake, calculateRating]);

  const buyUpgrade = (type: keyof Upgrades) => {
    const currentLevel = upgrades[type];
    const costs = UPGRADE_COSTS[type];
    if (currentLevel < costs.length) {
      const cost = costs[currentLevel];
      if (magicStones >= cost) {
        setMagicStones(s => s - cost);
        setUpgrades(u => ({ ...u, [type]: currentLevel + 1 }));
      }
    }
  };

  const buySkin = (skin: typeof SKINS[0]) => {
    if (magicStones >= skin.cost) {
      setMagicStones(s => s - skin.cost);
      setUnlockedSkins(prev => [...prev, skin.id]);
      setActiveSkinId(skin.id);
    }
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = gameState.current.dimensions;
    ctx.save();
    
    // Screen shake
    if (shake > 0) {
      ctx.translate(Math.random() * shake - shake/2, Math.random() * shake - shake/2);
    }

    // Background - Deep Magical Space
    const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width);
    bgGrad.addColorStop(0, '#1e1b4b');
    bgGrad.addColorStop(0.5, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Stars/Magic Dust
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    for (let i = 0; i < 100; i++) {
      const x = (Math.sin(i * 123.45 + Date.now() * 0.0005) * 0.5 + 0.5) * width;
      const y = (Math.cos(i * 678.90 + Date.now() * 0.0002) * 0.5 + 0.5) * height;
      const size = Math.random() * 2;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw particles
    gameState.current.particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Draw interaction effects

    // Draw Enemy Batteries (Dark Towers)
    gameState.current.enemyBatteries.forEach(b => {
      ctx.shadowBlur = 15;
      ctx.shadowColor = COLORS.POP_PURPLE;
      ctx.fillStyle = '#1e1b4b';
      
      // Spiky tower
      ctx.beginPath();
      ctx.moveTo(b.x - 15, b.y + 10);
      ctx.lineTo(b.x, b.y - 30);
      ctx.lineTo(b.x + 15, b.y + 10);
      ctx.closePath();
      ctx.fill();
      
      // Eye/Orb
      ctx.fillStyle = COLORS.POP_PINK;
      ctx.beginPath();
      ctx.arc(b.x, b.y - 10, 5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 0;
    });

    // Draw cities (Magic Crystals)
    gameState.current.cities.forEach(city => {
      ctx.shadowBlur = city.isDestroyed ? 0 : 20;
      ctx.shadowColor = COLORS.CITY;
      ctx.fillStyle = city.isDestroyed ? COLORS.CITY_DESTROYED : COLORS.CITY;
      
      ctx.beginPath();
      ctx.moveTo(city.x, city.y - 25);
      ctx.lineTo(city.x + 18, city.y);
      ctx.lineTo(city.x, city.y + 15);
      ctx.lineTo(city.x - 18, city.y);
      ctx.closePath();
      ctx.fill();
      
      // Crystal shine
      if (!city.isDestroyed) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.moveTo(city.x, city.y - 20);
        ctx.lineTo(city.x + 8, city.y - 8);
        ctx.lineTo(city.x, city.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    });

    // Draw batteries (Magic Towers)
    const towerSkin = TOWER_SKINS.find(s => s.id === activeTowerSkinId) || TOWER_SKINS[0];
    gameState.current.batteries.forEach(battery => {
      ctx.shadowBlur = battery.isDestroyed ? 0 : 25;
      ctx.shadowColor = towerSkin.glowColor;
      ctx.fillStyle = battery.isDestroyed ? COLORS.BATTERY_EMPTY : towerSkin.color;
      
      // Tower base
      ctx.beginPath();
      ctx.roundRect(battery.x - 18, battery.y - 8, 36, 30, 6);
      ctx.fill();
      
      // Tower top (orb)
      if (!battery.isDestroyed) {
        ctx.beginPath();
        ctx.arc(battery.x, battery.y - 20, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Orb glow
        const pulse = Math.sin(Date.now() / 150) * 6 + 12;
        const grad = ctx.createRadialGradient(battery.x, battery.y - 20, 0, battery.x, battery.y - 20, pulse);
        grad.addColorStop(0, 'white');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(battery.x, battery.y - 20, pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      
      // Mana indicator
      if (!battery.isDestroyed) {
        const ammoRatio = battery.ammo / battery.maxAmmo;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(battery.x - 18, battery.y + 30, 36, 6);
        ctx.fillStyle = COLORS.MAGIC_GLOW;
        ctx.fillRect(battery.x - 18, battery.y + 30, 36 * ammoRatio, 6);
      }
    });

    // Draw rockets (Dark Meteors - Aggressive Style)
    gameState.current.rockets.forEach(rocket => {
      ctx.shadowBlur = 20;
      ctx.shadowColor = rocket.color;
      
      // Draw a jagged trail
      ctx.strokeStyle = rocket.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rocket.start.x, rocket.start.y);
      
      const segments = 8;
      for (let i = 1; i <= segments; i++) {
        const t = i / segments;
        const px = rocket.start.x + (rocket.current.x - rocket.start.x) * t;
        const py = rocket.start.y + (rocket.current.y - rocket.start.y) * t;
        const offset = (Math.random() - 0.5) * 10;
        ctx.lineTo(px + offset, py);
      }
      ctx.stroke();
      
      // Meteor head - spiky star
      ctx.fillStyle = rocket.color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI * 2) / 8 + Date.now() * 0.02;
        const r = i % 2 === 0 ? 12 : 6;
        const x = rocket.current.x + Math.cos(angle) * r;
        const y = rocket.current.y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      
      // Inner dark core
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(rocket.current.x, rocket.current.y, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 0;
    });

    const activeSkin = SKINS.find(s => s.id === activeSkinId) || SKINS[0];
    gameState.current.playerMissiles.forEach(missile => {
      ctx.shadowBlur = 25;
      ctx.shadowColor = activeSkin.particleColor;
      
      // Effect specific drawing
      if (activeSkin.effectType === 'fire') {
        ctx.strokeStyle = '#FF4400';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(missile.start.x, missile.start.y);
        ctx.lineTo(missile.current.x, missile.current.y);
        ctx.stroke();
        
        ctx.fillStyle = '#FFCC00';
        ctx.beginPath();
        ctx.arc(missile.current.x, missile.current.y, 10, 0, Math.PI * 2);
        ctx.fill();
      } else if (activeSkin.effectType === 'frost') {
        ctx.strokeStyle = '#00FFFF';
        ctx.lineWidth = 4;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(missile.start.x, missile.start.y);
        ctx.lineTo(missile.current.x, missile.current.y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(missile.current.x, missile.current.y, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (activeSkin.effectType === 'lightning') {
        ctx.strokeStyle = '#B967FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(missile.start.x, missile.start.y);
        for (let i = 1; i <= 5; i++) {
          const t = i / 5;
          const px = missile.start.x + (missile.current.x - missile.start.x) * t + (Math.random() - 0.5) * 20;
          const py = missile.start.y + (missile.current.y - missile.start.y) * t + (Math.random() - 0.5) * 20;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else {
        // Default Arcane/Light
        ctx.strokeStyle = activeSkin.trailColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(missile.start.x, missile.start.y);
        ctx.lineTo(missile.current.x, missile.current.y);
        ctx.stroke();
        
        ctx.fillStyle = activeSkin.color;
        ctx.beginPath();
        ctx.arc(missile.current.x, missile.current.y, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Inner glow
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(missile.current.x, missile.current.y, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Target marker
      ctx.strokeStyle = activeSkin.particleColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(missile.target.x, missile.target.y, 15, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.shadowBlur = 0;
    });

    // Draw explosions (Magic Bursts - Arcane Nova)
    gameState.current.explosions.forEach(exp => {
      const gradient = ctx.createRadialGradient(exp.x, exp.y, 0, exp.x, exp.y, exp.radius);
      gradient.addColorStop(0, 'white');
      gradient.addColorStop(0.2, COLORS.POP_CYAN);
      gradient.addColorStop(0.5, COLORS.POP_PURPLE);
      gradient.addColorStop(0.8, 'rgba(185, 103, 255, 0.2)');
      gradient.addColorStop(1, 'transparent');
      
      ctx.shadowBlur = 30;
      ctx.shadowColor = COLORS.POP_PURPLE;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
      ctx.fill();
      
      // Add some "rays" to the explosion
      if (exp.isExpanding) {
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI * 2) / 8 + Date.now() * 0.005;
          ctx.beginPath();
          ctx.moveTo(exp.x, exp.y);
          ctx.lineTo(exp.x + Math.cos(angle) * exp.radius, exp.y + Math.sin(angle) * exp.radius);
          ctx.stroke();
        }
      }
      
      ctx.shadowBlur = 0;
    });

    ctx.restore();
  }, [shake]);

  useEffect(() => {
    let frameId: number;
    const loop = (time: number) => {
      update(time);
      draw();
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [update, draw]);

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        gameState.current.dimensions = { width: window.innerWidth, height: window.innerHeight };
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const startGame = () => {
    initGame();
    setStatus(GameStatus.PLAYING);
  };

  return (
    <div className="relative w-full h-screen bg-slate-950 overflow-hidden font-sans">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
        onClick={(e) => handleFire(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          handleFire(touch.clientX, touch.clientY);
        }}
      />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-1">
          <motion.div 
            key={score}
            initial={{ scale: 1.3, color: '#facc15' }}
            animate={{ scale: 1, color: '#22d3ee' }}
            className="text-5xl font-display text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]"
          >
            {score}
          </motion.div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm">
            <Star size={14} className="text-yellow-400 fill-current" />
            <span className="text-lg font-display text-white">{magicStones}</span>
          </div>
          {mode === GameMode.TIME && (
            <div className="text-2xl font-display text-yellow-400 flex items-center gap-2">
              <Timer size={24} />
              {Math.ceil(timeLeft)}s
            </div>
          )}
          {currentLevel === 1 && status === GameStatus.PLAYING && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 bg-indigo-600/40 backdrop-blur-md rounded-xl border border-indigo-400/30 text-white text-sm font-display flex items-center gap-2"
            >
              <Zap size={16} className="text-yellow-400" />
              {t.hints.fire}
            </motion.div>
          )}
        </div>

        <div className="flex flex-col gap-1 items-end">
          <div className="text-2xl font-display text-cyan-400 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            {mode === GameMode.LEVEL ? `${t.level} ${currentLevel} - ${t.wave} ${wave}` : t.modes[mode]}
          </div>
          <div className="flex gap-4 pointer-events-auto">
            <button 
              onClick={() => setLang(l => l === 'zh' ? 'en' : 'zh')}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors backdrop-blur-sm border border-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
            >
              <Languages size={20} />
            </button>
            {status === GameStatus.PLAYING && (
              <>
                <button 
                  onClick={() => setStatus(GameStatus.PAUSED)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors backdrop-blur-sm border border-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                >
                  <Timer size={20} />
                </button>
                <button 
                  onClick={() => setStatus(GameStatus.START)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors backdrop-blur-sm border border-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                >
                  <Home size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Wave Transition Overlay */}
      <AnimatePresence>
        {gameState.current.isWaveTransition && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
          >
            <div className="text-center">
              <h2 className="text-6xl md:text-8xl font-display text-yellow-400 drop-shadow-[0_4px_0_rgb(157,23,77)]">
                {t.waveComplete}
              </h2>
              <p className="text-2xl font-display text-white mt-4">
                {t.bonus} +{gameState.current.batteries.reduce((acc, b) => acc + (b.isDestroyed ? 0 : b.ammo * 5), 0)}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game States */}
      <AnimatePresence>
        {status === GameStatus.START && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-md z-50 p-6 overflow-y-auto"
          >
            <MagicBackground />
            <div className="max-w-4xl w-full space-y-12 py-12 relative z-10">
              <div className="text-center space-y-4">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className="animate-[float_6s_ease-in-out_infinite]"
                >
                  <h1 className="text-7xl md:text-9xl font-display text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 via-pink-400 to-yellow-200 leading-tight drop-shadow-[0_0_30px_rgba(255,255,255,0.4)] rune-text">
                    {t.title}
                  </h1>
                  <p className="text-2xl font-display text-pink-300 tracking-widest uppercase opacity-80">
                    {t.subtitle}
                  </p>
                </motion.div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { id: GameMode.LEVEL, icon: Layers, color: 'from-indigo-600/80 to-indigo-900/80', glow: 'shadow-indigo-500/40' },
                  { id: GameMode.ENDLESS, icon: InfinityIcon, color: 'from-pink-600/80 to-pink-900/80', glow: 'shadow-pink-500/40' },
                  { id: GameMode.TIME, icon: Timer, color: 'from-cyan-600/80 to-cyan-900/80', glow: 'shadow-cyan-500/40' },
                ].map((m) => (
                  <motion.button
                    key={m.id}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setMode(m.id);
                      if (m.id === GameMode.LEVEL) {
                        setStatus(GameStatus.LEVEL_SELECT);
                      } else {
                        startGame();
                      }
                    }}
                    className={`crystal-btn p-8 rounded-3xl border border-white/20 shadow-xl flex flex-col items-center gap-4 transition-all group bg-gradient-to-br ${m.color} ${m.glow}`}
                  >
                    <m.icon size={48} className="text-white group-hover:scale-110 transition-transform drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                    <span className="text-2xl font-display text-white rune-text">{t.modes[m.id]}</span>
                  </motion.button>
                ))}
              </div>

              <div className="flex justify-center gap-6">
                <button
                  onClick={() => setStatus(GameStatus.SHOP)}
                  className="crystal-btn flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-yellow-500/80 to-orange-600/80 text-white font-display text-xl rounded-2xl transition-all shadow-lg shadow-yellow-500/20"
                >
                  <ShoppingBag size={24} />
                  {t.shop}
                </button>
                <button
                  onClick={() => setStatus(GameStatus.SKIN_SHOP)}
                  className="crystal-btn flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600/80 to-indigo-700/80 text-white font-display text-xl rounded-2xl transition-all shadow-lg shadow-purple-500/20"
                >
                  <Zap size={24} />
                  {t.skinShop}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {status === GameStatus.LEVEL_SELECT && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-xl z-50 p-6"
          >
            <MagicBackground />
            <div className="max-w-4xl w-full space-y-8 relative z-10">
              <div className="text-center space-y-2">
                <h2 className="text-6xl font-display text-white rune-text">{t.levelSelect}</h2>
                <p className="text-cyan-400 font-display text-xl">
                  {t.unlockedCount.replace('{count}', unlockedLevels.length.toString())}
                </p>
                
                {/* Progress Bar */}
                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden mt-4 border border-white/10 backdrop-blur-sm">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(unlockedLevels.length / 10) * 100}%` }}
                    className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 shadow-[0_0_20px_rgba(34,211,238,0.6)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Array.from({ length: 10 }).map((_, i) => {
                  const levelNum = i + 1;
                  const isUnlocked = unlockedLevels.includes(levelNum);
                  const buff = LEVEL_BUFFS[levelNum];
                  
                  return (
                    <motion.button
                      key={i}
                      whileHover={isUnlocked ? { scale: 1.05, rotate: 2 } : {}}
                      whileTap={isUnlocked ? { scale: 0.95 } : {}}
                      onClick={() => {
                        if (isUnlocked) {
                          setCurrentLevel(levelNum);
                          startGame();
                        }
                      }}
                      className={`relative aspect-square border rounded-3xl flex flex-col items-center justify-center gap-2 transition-all group crystal-btn ${
                        isUnlocked 
                          ? 'border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.2)]' 
                          : 'opacity-40 cursor-not-allowed grayscale'
                      }`}
                    >
                      {isUnlocked ? (
                        <>
                          <span className="text-4xl font-display text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 to-indigo-400 group-hover:from-white group-hover:to-cyan-200 transition-all rune-text">
                            {levelNum}
                          </span>
                          <div className="flex gap-1">
                            <Star size={12} className="text-yellow-400 fill-current drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" />
                            <Star size={12} className="text-yellow-400 fill-current drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" />
                            <Star size={12} className="text-yellow-400 fill-current drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" />
                          </div>
                          {buff && (
                            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-pink-500 to-purple-600 text-[10px] px-2 py-1 rounded-full text-white font-display shadow-lg border border-white/20">
                              BUFF
                            </div>
                          )}
                        </>
                      ) : (
                        <Skull size={32} className="text-slate-500" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {LEVEL_BUFFS[currentLevel] && (
                <div className="bg-indigo-900/40 backdrop-blur-md p-6 rounded-3xl border border-indigo-500/30 text-center shadow-inner">
                  <h4 className="text-pink-300 font-display text-xl mb-1 rune-text">
                    {t.buff}: {LEVEL_BUFFS[currentLevel].name}
                  </h4>
                  <p className="text-slate-300 text-sm italic">
                    {LEVEL_BUFFS[currentLevel].description}
                  </p>
                </div>
              )}

              <button
                onClick={() => setStatus(GameStatus.START)}
                className="crystal-btn w-full py-4 text-white font-display text-xl rounded-2xl transition-all"
              >
                {t.backToHome}
              </button>
            </div>
          </motion.div>
        )}

        {status === GameStatus.SKIN_SHOP && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-xl z-50 p-6 overflow-y-auto"
          >
            <MagicBackground />
            <div className="max-w-4xl w-full space-y-8 py-12 relative z-10">
              <div className="flex justify-between items-center">
                <h2 className="text-5xl font-display text-white rune-text">{t.skinShop}</h2>
                <div className="flex items-center gap-2 px-6 py-3 bg-white/10 rounded-full border border-white/20 backdrop-blur-md">
                  <Star size={24} className="text-yellow-400 fill-current" />
                  <span className="text-3xl font-display text-white">{magicStones}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-2xl font-display text-cyan-300 border-b border-cyan-900 pb-2 rune-text">魔法弹皮肤 (Missile Skins)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SKINS.map((skin) => {
                    const isUnlocked = unlockedSkins.includes(skin.id);
                    const isActive = activeSkinId === skin.id;
                    const canAfford = magicStones >= skin.cost;

                    return (
                      <div key={skin.id} className={`crystal-btn p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                        isActive ? 'bg-indigo-600/20 border-indigo-500' : 'bg-white/5 border-white/10'
                      }`}>
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-12 h-12 rounded-xl shadow-lg flex items-center justify-center"
                            style={{ backgroundColor: skin.color, boxShadow: `0 0 15px ${skin.particleColor}` }}
                          >
                            <Zap size={24} style={{ color: skin.trailColor }} />
                          </div>
                          <div>
                            <h3 className="text-xl font-display text-white rune-text">{skin.name}</h3>
                            <p className="text-slate-400 font-mono text-xs uppercase">
                              {isUnlocked ? (isActive ? t.active : t.locked) : `${skin.cost} 💎`}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (isUnlocked) setActiveSkinId(skin.id);
                            else buySkin(skin);
                          }}
                          disabled={!isUnlocked && !canAfford}
                          className={`px-4 py-2 rounded-lg font-display text-sm transition-all ${
                            isActive ? 'bg-indigo-500 text-white cursor-default' :
                            isUnlocked ? 'bg-white/10 hover:bg-white/20 text-white' :
                            canAfford ? 'bg-yellow-500 hover:bg-yellow-400 text-slate-900' :
                            'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isActive ? t.active : isUnlocked ? t.select : t.buy}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-2xl font-display text-pink-300 border-b border-pink-900 pb-2 rune-text">{t.towerSkin} (Collection)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {TOWER_SKINS.map((skin) => {
                    const isUnlocked = unlockedLevels.length > skin.unlockLevel;
                    const isActive = activeTowerSkinId === skin.id;

                    return (
                      <div key={skin.id} className={`crystal-btn p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                        isActive ? 'bg-pink-600/20 border-pink-500' : 'bg-white/5 border-white/10'
                      } ${!isUnlocked ? 'opacity-50' : ''}`}>
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-12 h-12 rounded-xl shadow-lg flex items-center justify-center"
                            style={{ backgroundColor: skin.color, boxShadow: `0 0 15px ${skin.glowColor}` }}
                          >
                            <Target size={24} className="text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-display text-white rune-text">{skin.name}</h3>
                            <p className="text-slate-400 font-mono text-xs uppercase">
                              {isUnlocked ? (isActive ? t.active : t.select) : `Unlock at Level ${skin.unlockLevel + 1}`}
                            </p>
                          </div>
                        </div>

                        {isUnlocked && (
                          <button
                            onClick={() => setActiveTowerSkinId(skin.id)}
                            className={`px-4 py-2 rounded-lg font-display text-sm transition-all ${
                              isActive ? 'bg-pink-500 text-white cursor-default' : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {isActive ? t.active : t.select}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => setStatus(GameStatus.START)}
                className="crystal-btn w-full py-4 text-white font-display text-xl rounded-2xl transition-all"
              >
                {t.backToHome}
              </button>
            </div>
          </motion.div>
        )}

        {status === GameStatus.SHOP && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-xl z-50 p-6"
          >
            <MagicBackground />
            <div className="max-w-2xl w-full space-y-8 relative z-10">
              <div className="flex justify-between items-center">
                <h2 className="text-5xl font-display text-white rune-text">{t.shop}</h2>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full border border-white/20 backdrop-blur-md">
                  <Star size={20} className="text-yellow-400 fill-current" />
                  <span className="text-2xl font-display text-white">{magicStones}</span>
                </div>
              </div>

              <div className="space-y-4">
                {(['range', 'speed', 'multishot', 'startingGold', 'slowEffect'] as const).map((key) => {
                  const level = upgrades[key];
                  const costs = UPGRADE_COSTS[key];
                  const isMaxed = level >= costs.length;
                  const cost = isMaxed ? 0 : costs[level];
                  const canAfford = magicStones >= cost;

                  return (
                    <div key={key} className="crystal-btn p-6 rounded-3xl border border-white/10 flex items-center justify-between gap-6 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="p-4 bg-indigo-500/20 rounded-2xl text-indigo-400 group-hover:scale-110 transition-transform shadow-inner">
                          {key === 'range' && <Target size={32} />}
                          {key === 'speed' && <Zap size={32} />}
                          {key === 'multishot' && <Layers size={32} />}
                          {key === 'startingGold' && <Star size={32} />}
                          {key === 'slowEffect' && <Timer size={32} />}
                        </div>
                        <div>
                          <h3 className="text-xl font-display text-white rune-text">{t.upgrades[key]}</h3>
                          <div className="flex gap-1 mt-2">
                            {Array.from({ length: costs.length + 1 }).map((_, i) => (
                              <div key={i} className={`h-2 w-6 rounded-full ${i <= level ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'bg-white/10'}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <button
                        disabled={isMaxed || !canAfford}
                        onClick={() => {
                          buyUpgrade(key);
                          setShake(5); // Feedback on upgrade
                        }}
                        className={`px-6 py-3 rounded-xl font-display text-lg transition-all ${
                          isMaxed ? 'bg-slate-800 text-slate-500 cursor-not-allowed' :
                          canAfford ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' :
                          'bg-slate-700 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {isMaxed ? t.maxed : `${cost} 💎`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => setStatus(GameStatus.START)}
                className="crystal-btn w-full py-4 text-white font-display text-xl rounded-2xl transition-all"
              >
                {t.backToHome}
              </button>
            </div>
          </motion.div>
        )}

        {status === GameStatus.PAUSED && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-md z-[60] p-6"
            onClick={() => setStatus(GameStatus.PLAYING)}
          >
            <MagicBackground />
            <div className="max-w-md w-full text-center space-y-8 relative z-10" onClick={e => e.stopPropagation()}>
              <h2 className="text-6xl font-display text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.5)] rune-text">
                {t.pause}
              </h2>
              
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => setStatus(GameStatus.PLAYING)}
                  className="crystal-btn w-full py-5 bg-gradient-to-r from-cyan-600/80 to-indigo-700/80 text-white font-display text-2xl rounded-2xl shadow-lg shadow-cyan-500/20 transition-all"
                >
                  {t.resume}
                </button>
                <button
                  onClick={startGame}
                  className="crystal-btn w-full py-4 text-white font-display text-xl rounded-2xl transition-all"
                >
                  {t.restart}
                </button>
                <button
                  onClick={() => setStatus(GameStatus.START)}
                  className="crystal-btn w-full py-4 text-white font-display text-xl rounded-2xl transition-all"
                >
                  {t.backToHome}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {status === GameStatus.LEVEL_END && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-xl z-50 p-6"
            onClick={() => setStatus(GameStatus.START)}
          >
            <MagicBackground />
            <div className="max-w-md w-full text-center space-y-8 relative z-10" onClick={e => e.stopPropagation()}>
              <h2 className="text-4xl font-display text-white rune-text">{t.rating}</h2>
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 10 }}
                className="text-9xl font-display text-yellow-400 drop-shadow-[0_0_40px_rgba(250,204,21,0.6)] rune-text"
              >
                {lastRating?.rating}
              </motion.div>
              
              <div className="crystal-btn p-6 rounded-3xl border border-white/20 space-y-2">
                <div className="text-slate-400 uppercase tracking-widest text-sm">{t.stones}</div>
                <div className="text-4xl font-display text-cyan-400 flex items-center justify-center gap-2 rune-text">
                  <Star className="fill-current" />
                  +{lastRating?.stones}
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button
                  onClick={() => {
                    setCurrentLevel(l => l + 1);
                    startGame();
                  }}
                  className="crystal-btn w-full py-5 bg-gradient-to-r from-pink-600/80 to-purple-700/80 text-white font-display text-2xl rounded-2xl shadow-lg shadow-pink-500/20 transition-all flex items-center justify-center gap-3"
                >
                  {t.nextLevel}
                  <ChevronRight size={32} />
                </button>
                <button
                  onClick={() => setStatus(GameStatus.SHOP)}
                  className="crystal-btn w-full py-4 text-white font-display text-xl rounded-2xl transition-all"
                >
                  {t.shop}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {status === GameStatus.LOST && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-xl z-50 p-6"
            onClick={() => setStatus(GameStatus.START)}
          >
            <MagicBackground />
            <div className="max-w-md w-full text-center space-y-8 relative z-10" onClick={e => e.stopPropagation()}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12 }}
                className="flex justify-center"
              >
                <div className="p-8 bg-gradient-to-br from-pink-600 to-purple-800 rounded-full shadow-[0_0_50px_rgba(219,39,119,0.5)] border-2 border-white/20">
                  <Skull size={80} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                </div>
              </motion.div>

              <div className="space-y-2">
                <h2 className="text-5xl font-display text-white rune-text">{t.lose}</h2>
                <p className="text-slate-400 font-display text-xl">{t.score}: {score}</p>
              </div>

              <div className="flex flex-col gap-4">
                <button
                  onClick={startGame}
                  className="crystal-btn w-full py-5 bg-gradient-to-r from-indigo-600/80 to-purple-700/80 text-white font-display text-2xl rounded-2xl shadow-lg shadow-indigo-500/20 transition-all"
                >
                  <RotateCcw className="mr-3 inline" />
                  {t.replay}
                </button>
                <button
                  onClick={() => setStatus(GameStatus.START)}
                  className="crystal-btn w-full py-4 text-white font-display text-xl rounded-2xl transition-all"
                >
                  {t.backToHome}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Controls Hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-slate-500 text-[10px] uppercase tracking-[0.2em] font-mono pointer-events-none">
        &copy; 2026 Tina Nova Defense
      </div>
    </div>
  );
};

export default Game;
