import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Play, Pause, Heart, Coins, Trophy, BookOpen, ShoppingBag, 
  RotateCcw, Zap, Shield, Swords, Star, Target, Info, Sparkles,
  Wind, Flame, Droplet, Mountain, Eye, FastForward, Skull
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LATIN_ENDINGS = [
  ["a", "us", "um", "-", "-", "us", "u", "es"],
  ["ae", "i", "i", "is", "is", "us", "us", "ei"],
  ["ae", "o", "o", "i", "i", "ui", "u", "ei"],
  ["am", "um", "um", "em", "-", "um", "u", "em"],
  ["a", "o", "o", "e", "e", "u", "u", "e"],
  ["ae", "i", "a", "es", "a", "us", "ua", "es"],
  ["arum", "orum", "orum", "um", "um", "uum", "uum", "erum"],
  ["is", "is", "is", "ibus", "ibus", "ibus", "ibus", "ebus"],
  ["as", "os", "a", "es", "a", "us", "ua", "es"],
  ["is", "is", "is", "ibus", "ibus", "ibus", "ibus", "ebus"],
];

const DECLENSION_LABELS = ["1st", "2nd", "2nd n.", "3rd", "3rd n.", "4th", "4th n.", "5th"];
const CASE_LABELS = ["Nom Sg", "Gen Sg", "Dat Sg", "Acc Sg", "Abl Sg", "Nom Pl", "Gen Pl", "Dat Pl", "Acc Pl", "Abl Pl"];

const SKILL_TREE = {
  agility: [
    { id: 'double_jump', name: "Gladiator's Leap", cost: 1, desc: "Unlock double jump" },
    { id: 'triple_jump', name: "Sky Walker", cost: 2, desc: "Triple jump", requires: 'double_jump' },
    { id: 'dash', name: "Mercury's Sprint", cost: 1, desc: "Dash (C key)" },
    { id: 'air_dash', name: "Sky Dash", cost: 2, desc: "Dash in air", requires: 'dash' },
    { id: 'wall_jump', name: "Wall Climber", cost: 2, desc: "Jump off walls" },
    { id: 'wall_cling', name: "Spider Grip", cost: 2, desc: "Cling to walls", requires: 'wall_jump' },
    { id: 'slide', name: "Power Slide", cost: 1, desc: "Slide (Down)" },
    { id: 'glide', name: "Feather Fall", cost: 2, desc: "Hold jump to glide", requires: 'double_jump' },
    { id: 'speed_boost', name: "Fleet Foot", cost: 2, desc: "+30% speed" },
    { id: 'momentum', name: "Unstoppable", cost: 3, desc: "Speed builds up", requires: 'speed_boost' },
    { id: 'jump_height', name: "Spring Legs", cost: 2, desc: "+25% jump" },
    { id: 'double_dash', name: "Chain Dash", cost: 3, desc: "Dash twice", requires: 'air_dash' },
    { id: 'ground_slam', name: "Meteor Strike", cost: 2, desc: "Down+Jump slam" },
    { id: 'quick_recovery', name: "Cat Landing", cost: 1, desc: "Reduced fall stun" },
    { id: 'edge_boost', name: "Ledge Master", cost: 2, desc: "Higher ledge jumps" },
    { id: 'roll_jump', name: "Acrobat", cost: 2, desc: "Jump during roll", requires: 'slide' },
    { id: 'air_control', name: "Air Mastery", cost: 2, desc: "Better air control", requires: 'glide' },
    { id: 'wall_run', name: "Wall Runner", cost: 3, desc: "Run on walls", requires: 'wall_cling' },
    { id: 'long_jump', name: "Long Stride", cost: 2, desc: "Longer jumps", requires: 'momentum' },
    { id: 'perfect_dash', name: "Phase Dash", cost: 3, desc: "Longer invincibility", requires: 'double_dash' }
  ],
  combat: [
    { id: 'power_strike', name: "Power Strike", cost: 1, desc: "+25% damage" },
    { id: 'blade_master', name: "Blade Master", cost: 2, desc: "Faster attacks", requires: 'power_strike' },
    { id: 'berserker', name: "Berserker", cost: 3, desc: "+50% total damage", requires: 'blade_master' },
    { id: 'life_steal', name: "Life Steal", cost: 3, desc: "Heal 1 HP on kill", requires: 'berserker' },
    { id: 'critical_hit', name: "Critical Strike", cost: 2, desc: "20% crit (2x)", requires: 'power_strike' },
    { id: 'execute', name: "Execution", cost: 3, desc: "Instant kill <25% HP", requires: 'critical_hit' },
    { id: 'cleave', name: "Cleaving Blow", cost: 2, desc: "Hit multiple", requires: 'blade_master' },
    { id: 'whirlwind', name: "Whirlwind", cost: 3, desc: "Spin (Hold X)", requires: 'cleave' },
    { id: 'ranged_attack', name: "Throwing Knives", cost: 2, desc: "Ranged (Z key)" },
    { id: 'multi_shot', name: "Knife Barrage", cost: 3, desc: "3 knives", requires: 'ranged_attack' },
    { id: 'combo_master', name: "Combo Artist", cost: 2, desc: "5-hit combo", requires: 'blade_master' },
    { id: 'counter_attack', name: "Riposte", cost: 2, desc: "Counter on dodge" },
    { id: 'backstab', name: "Assassinate", cost: 2, desc: "3x from behind" },
    { id: 'poison_blade', name: "Poison Edge", cost: 2, desc: "DoT damage", requires: 'backstab' },
    { id: 'flame_sword', name: "Burning Blade", cost: 3, desc: "Fire damage", requires: 'berserker' },
    { id: 'stun_strike', name: "Stunning Blow", cost: 2, desc: "Stun enemies", requires: 'power_strike' },
    { id: 'armor_break', name: "Armor Shatter", cost: 2, desc: "Ignore armor", requires: 'cleave' },
    { id: 'fury', name: "Battle Fury", cost: 3, desc: "Speed on kill", requires: 'combo_master' },
    { id: 'bleed', name: "Deep Wounds", cost: 2, desc: "Bleed damage", requires: 'poison_blade' },
    { id: 'war_cry', name: "War Cry", cost: 3, desc: "Stun all (V)", requires: 'stun_strike' }
  ],
  defense: [
    { id: 'extra_health', name: "Titan's Heart", cost: 1, desc: "+1 max HP" },
    { id: 'extra_health_2', name: "Titan's Soul", cost: 2, desc: "+1 max HP", requires: 'extra_health' },
    { id: 'extra_health_3', name: "Immortal", cost: 3, desc: "+1 max HP", requires: 'extra_health_2' },
    { id: 'iron_skin', name: "Iron Skin", cost: 2, desc: "15% dmg reduction", requires: 'extra_health' },
    { id: 'steel_body', name: "Steel Body", cost: 3, desc: "30% reduction", requires: 'iron_skin' },
    { id: 'regeneration', name: "Regeneration", cost: 3, desc: "Heal slowly", requires: 'iron_skin' },
    { id: 'fast_regen', name: "Rapid Heal", cost: 3, desc: "2x heal speed", requires: 'regeneration' },
    { id: 'thorns', name: "Thorns", cost: 2, desc: "Reflect damage", requires: 'iron_skin' },
    { id: 'last_stand', name: "Last Stand", cost: 3, desc: "Survive 1 fatal blow", requires: 'extra_health_3' },
    { id: 'shield_bash', name: "Shield Bash", cost: 2, desc: "Block pushes", requires: 'iron_skin' },
    { id: 'spike_armor', name: "Spike Armor", cost: 3, desc: "Contact damage", requires: 'thorns' },
    { id: 'fortify', name: "Fortification", cost: 2, desc: "+25% armor", requires: 'steel_body' },
    { id: 'parry', name: "Perfect Parry", cost: 2, desc: "Parry attacks" },
    { id: 'deflect', name: "Deflection", cost: 3, desc: "Parry projectiles", requires: 'parry' },
    { id: 'second_wind', name: "Second Wind", cost: 2, desc: "Heal at low HP", requires: 'regeneration' },
    { id: 'guardian', name: "Guardian Angel", cost: 3, desc: "20% dodge", requires: 'fortify' },
    { id: 'berserker_armor', name: "Berserker Armor", cost: 3, desc: "Damage = armor", requires: 'spike_armor' },
    { id: 'life_bond', name: "Life Bond", cost: 2, desc: "Coins heal", requires: 'regeneration' },
    { id: 'damage_cap', name: "Damage Cap", cost: 3, desc: "Max 1 dmg/hit", requires: 'guardian' },
    { id: 'revive', name: "Phoenix", cost: 4, desc: "Auto revive once", requires: 'last_stand' }
  ]
};

const SHOP_ITEMS = {
  weapons: [
    { id: 'sword', name: 'Iron Gladius', cost: 0, damage: 0.5, color: '#94a3b8', desc: 'Balanced starter' },
    { id: 'axe', name: 'Battle Axe', cost: 300, damage: 1, color: '#78716c', desc: 'Heavy damage' },
    { id: 'spear', name: "Neptune's Trident", cost: 500, damage: 0.8, color: '#0891b2', desc: 'Long reach' },
    { id: 'daggers', name: 'Twin Daggers', cost: 400, damage: 0.4, color: '#a855f7', desc: 'Very fast' },
    { id: 'hammer', name: 'War Hammer', cost: 600, damage: 1.5, color: '#ea580c', desc: 'Devastating' },
    { id: 'katana', name: 'Katana', cost: 750, damage: 1, color: '#dc2626', desc: 'Critical master' },
    { id: 'scythe', name: 'Soul Scythe', cost: 900, damage: 1.2, color: '#6b21a8', desc: 'Life steal +' }
  ],
  armor: [
    { id: 'none', name: 'Tunic', cost: 0, defense: 0, desc: 'Basic cloth' },
    { id: 'leather', name: 'Leather Armor', cost: 200, defense: 0.15, desc: 'Light armor' },
    { id: 'bronze', name: 'Bronze Plate', cost: 400, defense: 0.25, desc: 'Medium armor' },
    { id: 'iron', name: 'Iron Armor', cost: 600, defense: 0.35, desc: 'Heavy armor' },
    { id: 'legendary', name: 'Legendary Plate', cost: 1000, defense: 0.5, desc: 'Max protection' },
    { id: 'shadow', name: 'Shadow Weave', cost: 800, defense: 0.3, desc: '+dodge' },
    { id: 'dragon', name: 'Dragon Scale', cost: 1200, defense: 0.6, desc: 'Fire immune' }
  ],
  cosmetics: [
    { id: 'red_cape', name: 'Red Cape', cost: 150, desc: 'Flowing red cape' },
    { id: 'blue_cape', name: 'Blue Cape', cost: 150, desc: 'Royal blue' },
    { id: 'purple_cape', name: 'Shadow Cape', cost: 200, desc: 'Dark purple' },
    { id: 'crown', name: 'Golden Crown', cost: 300, desc: 'Champion crown' },
    { id: 'wings', name: 'Angel Wings', cost: 500, desc: 'Divine wings' },
    { id: 'demon_wings', name: 'Demon Wings', cost: 600, desc: 'Dark wings' },
    { id: 'aura_gold', name: 'Golden Aura', cost: 400, desc: 'Golden glow' },
    { id: 'aura_purple', name: 'Purple Aura', cost: 400, desc: 'Purple glow' },
    { id: 'aura_fire', name: 'Fire Aura', cost: 500, desc: 'Burning aura' },
    { id: 'helmet', name: 'Spartan Helmet', cost: 250, desc: 'Warrior helm' },
    { id: 'horns', name: 'Dragon Horns', cost: 350, desc: 'Fierce horns' },
    { id: 'shadow_cloak', name: 'Shadow Cloak', cost: 350, desc: 'Dark cloak' }
  ],
  consumables: [
    { id: 'skill_point', name: 'Skill Point', cost: 10, desc: '+1 SP instantly' },
    { id: 'health_potion', name: 'Health Potion', cost: 50, desc: 'Restore 2 HP' },
    { id: 'xp_boost', name: 'XP Elixir', cost: 100, desc: '+50 XP boost' }
  ]
};

// Type definitions
interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Spike {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Enemy {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  health: number;
  maxHealth: number;
  patrolLeft: number;
  patrolRight: number;
  type: 'fast' | 'tank' | 'normal';
  attackCooldown: number;
}

interface Collectible {
  x: number;
  y: number;
  w: number;
  h: number;
  collected: boolean;
  id: string;
}

interface XPOrb extends Collectible {
  value: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife?: number;
  color: string;
  size: number;
}

interface SlashEffect {
  x: number;
  y: number;
  rotation: number;
  life: number;
  maxLife: number;
}

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  speed: number;
  jumpPower: number;
  onGround: boolean;
  jumpsLeft: number;
  maxJumps: number;
  facing: number;
  attacking: boolean;
  attackFrame: number;
  invulnerable: number;
  dashCooldown: number;
  animFrame: number;
  slashEffects: SlashEffect[];
}

interface GameState {
  player: Player;
  camera: { x: number; y: number };
  particles: Particle[];
  platforms: Platform[];
  spikes: Spike[];
  enemies: Enemy[];
  coins: Collectible[];
  xpOrbs: XPOrb[];
  checkpoint: Checkpoint | null;
  goal: Goal | null;
  boss: Boss | null;
  isBossLevel: boolean;
  shake: number;
  combo: number;
  comboTimer: number;
}

interface Checkpoint {
  x: number;
  y: number;
  w: number;
  h: number;
  activated: boolean;
}

interface Goal {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Boss {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  attackTimer: number;
  vx: number;
  phase: number;
  attackPattern: number;
}

interface LevelData {
  platforms: Platform[];
  spikes: Spike[];
  enemies: Enemy[];
  coins: Collectible[];
  xpOrbs: XPOrb[];
  checkpoint: Checkpoint | null;
  goal: Goal | null;
  boss: Boss | null;
  isBossLevel: boolean;
}

interface PlayerData {
  coins: number;
  health: number;
  maxHealth: number;
  playerLevel: number;
  latinLevel: number;
  xp: number;
  xpToLevel: number;
  skillPoints: number;
  equippedWeapon: string;
  equippedArmor: string;
  equippedCosmetics: string[];
  studyNotes: StudyNote[];
  unlockedItems: string[];
  unlockedSkills: string[];
  collectedCoins: Record<string, boolean>;
  collectedXP: Record<string, boolean>;
  completedLevels: number[];
  highestLevel: number;
}

interface StudyNote {
  level: number;
  question: string;
  correctAnswer: string;
  yourAnswer: string;
}

interface QuizData {
  question: string;
  options: string[];
  correctAnswer: string;
  declensionIndex: number;
  caseIndex: number;
}

interface ShopItem {
  id: string;
  name: string;
  cost: number;
  desc: string;
  damage?: number;
  defense?: number;
  color?: string;
}

interface Skill {
  id: string;
  name: string;
  cost: number;
  desc: string;
  requires?: string;
}

const generatePresetLevel = (levelNum: number): LevelData => {
  const platforms: Platform[] = [];
  const spikes: Spike[] = [];
  const enemies: Enemy[] = [];
  const coins: Collectible[] = [];
  const xpOrbs: XPOrb[] = [];
  let checkpoint = null;
  let goal = null;

  const isBossLevel = levelNum % 10 === 0;
  
  if (isBossLevel) {
    platforms.push(
      { x: 50, y: 550, w: 150, h: 20 },
      { x: 400, y: 500, w: 300, h: 20 },
      { x: 100, y: 400, w: 150, h: 20 },
      { x: 650, y: 400, w: 150, h: 20 },
      { x: 350, y: 300, w: 200, h: 20 },
      { x: 150, y: 200, w: 120, h: 20 },
      { x: 650, y: 200, w: 120, h: 20 }
    );
    
    const boss = {
      x: 450,
      y: 150,
      width: 70,
      height: 90,
      health: 20 + (levelNum * 2),
      maxHealth: 20 + (levelNum * 2),
      attackTimer: 0,
      vx: 2.5,
      phase: 1,
      attackPattern: 0
    };
    
    return { platforms, spikes, enemies, coins, xpOrbs: [], checkpoint, goal: null, boss, isBossLevel: true };
  }

  const seed = levelNum * 9876;
  const random = (min: number, max: number, offset = 0): number => {
    const x = Math.sin(seed + min + max + offset) * 10000;
    return min + ((x - Math.floor(x)) * (max - min));
  };

  platforms.push({ x: 50, y: 550, w: 150, h: 20 });
  
  let currentX = 250;
  let currentY = 500;
  const difficulty = Math.floor((levelNum - 1) / 10);
  
  for (let i = 0; i < 20 + difficulty * 3; i++) {
    const direction = random(0, 1, i * 10);
    
    if (direction < 0.3) {
      currentY -= 80 + random(30, 80, i * 20);
      currentX += random(-30, 100, i * 30);
    } else if (direction < 0.6) {
      currentY += random(20, 80, i * 40);
      currentX += random(50, 150, i * 50);
    } else if (direction < 0.8) {
      currentX += random(100, 200, i * 60);
      currentY += random(-40, 40, i * 70);
    } else {
      currentX -= random(50, 100, i * 80);
      currentY += random(-60, -20, i * 90);
    }
    
    currentY = Math.max(100, Math.min(currentY, 550));
    currentX = Math.max(100, currentX);
    
    const platformW = 60 + random(40, 100, i * 100);
    const platform = { x: currentX, y: currentY, w: platformW, h: 20 };
    platforms.push(platform);
    
    if (random(0, 1, i * 110) < 0.25 && i > 2) {
      const spikeCount = 1 + Math.floor(random(1, 4, i * 120));
      for (let s = 0; s < spikeCount; s++) {
        spikes.push({
          x: platform.x + (s * 25) + 10,
          y: platform.y - 20,
          w: 20,
          h: 20
        });
      }
    }
    
    const enemyChance = 0.2 + difficulty * 0.1;
    if (random(0, 1, i * 130) < enemyChance && i > 1 && platformW > 100) {
      const enemyType = random(0, 1, i * 140);
      enemies.push({
        x: platform.x + platformW / 2,
        y: platform.y - 40,
        width: 30,
        height: 40,
        vx: (1 + difficulty * 0.3) * (enemyType > 0.5 ? 1 : -1),
        health: 1 + difficulty,
        maxHealth: 1 + difficulty,
        patrolLeft: platform.x,
        patrolRight: platform.x + platformW,
        type: enemyType > 0.7 ? 'fast' : enemyType > 0.4 ? 'tank' : 'normal',
        attackCooldown: 0
      });
    }
    
    if (random(0, 1, i * 150) < 0.6) {
      const coinCount = 1 + Math.floor(random(1, 4, i * 160));
      for (let c = 0; c < coinCount; c++) {
        coins.push({
          x: platform.x + (c * 30) + 20,
          y: platform.y - 60,
          w: 20,
          h: 20,
          collected: false,
          id: `level${levelNum}_coin${i}_${c}`
        });
      }
    }
    
    // XP orbs removed - XP now gained from combat only
    
    if (i === Math.floor((20 + difficulty * 3) / 2)) {
      checkpoint = {
        x: platform.x + platformW / 2 - 15,
        y: platform.y - 60,
        w: 30,
        h: 60,
        activated: false
      };
    }
  }
  
  goal = { 
    x: currentX + 80, 
    y: currentY - 100, 
    w: 40, 
    h: 100 
  };
  
  return { platforms, spikes, enemies, coins, xpOrbs: [], checkpoint, goal, boss: null, isBossLevel: false };
};

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameMode, setGameMode] = useState('menu');
  const [gameState, setGameState] = useState('playing');
  const [showTutorial, setShowTutorial] = useState(true);
  // Load saved data or use defaults
  const loadSavedData = (): PlayerData => {
    try {
      const saved = localStorage.getItem('latinBridgesGameSave');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Failed to load save data:', error);
    }
    return {
      coins: 200,
      health: 3,
      maxHealth: 3,
      playerLevel: 1,
      latinLevel: 1,
      xp: 0,
      xpToLevel: 100,
      skillPoints: 3,
      equippedWeapon: 'sword',
      equippedArmor: 'none',
      equippedCosmetics: [],
      studyNotes: [],
      unlockedItems: ['sword', 'none'],
      unlockedSkills: [],
      collectedCoins: {},
      collectedXP: {},
      completedLevels: [],
      highestLevel: 1
    };
  };

  const [playerData, setPlayerData] = useState<PlayerData>(loadSavedData());
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [shopTab, setShopTab] = useState('weapons');
  const [feedback, setFeedback] = useState('');
  const [showSkillTree, setShowSkillTree] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [levelUpAnimation, setLevelUpAnimation] = useState(false);
  const gameLoopRef = useRef<number | null>(null);
  const gameRef = useRef<GameState | null>(null);
  const regenTimerRef = useRef(0);
  const bgOffsetRef = useRef(0);

  const addXP = useCallback((amount: number) => {
    setPlayerData(prev => {
      let newXP = prev.xp + amount;
      let newSkillPoints = prev.skillPoints;
      let newXpToLevel = prev.xpToLevel;
      let newPlayerLevel = prev.playerLevel;
      
      while (newXP >= newXpToLevel) {
        newXP -= newXpToLevel;
        newPlayerLevel++;
        newSkillPoints++;
        newXpToLevel = Math.floor(newXpToLevel * 1.2);
        
        setLevelUpAnimation(true);
        setTimeout(() => setLevelUpAnimation(false), 1000);
      }
      
      return {
        ...prev,
        xp: newXP,
        playerLevel: newPlayerLevel,
        skillPoints: newSkillPoints,
        xpToLevel: newXpToLevel,
        health: newPlayerLevel > prev.playerLevel ? prev.maxHealth : prev.health
      };
    });
  }, []);

  const showQuiz = useCallback(() => {
    const level = playerData.latinLevel - 1;
    const declensionIndex = Math.floor(level / 10) % 8;
    const caseIndex = level % 10;
    
    const correctAnswer = LATIN_ENDINGS[caseIndex][declensionIndex];
    const options = [correctAnswer];
    
    while (options.length < 4) {
      const randR = Math.floor(Math.random() * 10);
      const randC = Math.floor(Math.random() * 8);
      const randAns = LATIN_ENDINGS[randR][randC];
      if (!options.includes(randAns) && randAns !== correctAnswer && randAns !== '-') {
        options.push(randAns);
      }
    }
    
    setQuizData({
      question: `What is the ${CASE_LABELS[caseIndex]} ending for the ${DECLENSION_LABELS[declensionIndex]} declension?`,
      options: options.sort(() => Math.random() - 0.5),
      correctAnswer,
      declensionIndex,
      caseIndex
    });
    setGameState('quiz');
  }, [playerData.latinLevel]);

  const jumpToLevel = useCallback((targetLevel: number) => {
    setPlayerData(prev => ({
      ...prev,
      latinLevel: targetLevel
    }));
    setShowLevelSelect(false);
    setGameState('playing');
  }, []);

  // Auto-save game progress
  useEffect(() => {
    try {
      localStorage.setItem('latinBridgesGameSave', JSON.stringify(playerData));
    } catch (error) {
      console.error('Failed to save game:', error);
    }
  }, [playerData]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameMode === 'menu') return;

    canvas.width = 800;
    canvas.height = 600;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const keys: Record<string, boolean> = {};

    const levelData = generatePresetLevel(playerData.latinLevel);
    
    const availableCoins = levelData.coins.filter(coin => 
      !playerData.collectedCoins[coin.id]
    );
    
    // XP orbs removed from game
    const availableXP: XPOrb[] = [];

    const game = {
      player: {
        x: 100,
        y: 400,
        width: 30,
        height: 50,
        vx: 0,
        vy: 0,
        speed: 5,
        jumpPower: 15,
        onGround: false,
        jumpsLeft: 1,
        maxJumps: 1,
        facing: 1,
        attacking: false,
        attackFrame: 0,
        invulnerable: 60,
        dashCooldown: 0,
        animFrame: 0,
        slashEffects: []
      },
      camera: { x: 0, y: 0 },
      particles: [],
      platforms: levelData.platforms,
      spikes: levelData.spikes,
      enemies: [...levelData.enemies],
      coins: availableCoins,
      xpOrbs: availableXP,
      checkpoint: levelData.checkpoint,
      goal: levelData.goal,
      boss: levelData.boss,
      isBossLevel: levelData.isBossLevel,
      shake: 0,
      combo: 0,
      comboTimer: 0
    };

    gameRef.current = game;

    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      
      if (['Space', 'KeyW', 'ArrowUp'].includes(e.code)) {
        e.preventDefault();
      }
      
      if (e.code === 'KeyK') {
        setShowSkillTree(prev => !prev);
      }
      
      if (e.code === 'KeyL') {
        setShowLevelSelect(prev => !prev);
      }
      
      if (e.code === 'KeyX' && !game.player.attacking) {
        game.player.attacking = true;
        game.player.attackFrame = 20;
        
        game.player.slashEffects.push({
          x: game.player.x + (game.player.facing > 0 ? game.player.width : -40),
          y: game.player.y + game.player.height / 2 - 30,
          rotation: game.player.facing > 0 ? 0 : Math.PI,
          life: 15,
          maxLife: 15
        });
      }
      
      if (e.code === 'KeyC' && playerData.unlockedSkills.includes('dash') && game.player.dashCooldown === 0) {
        game.player.vx = game.player.facing * 15;
        game.player.dashCooldown = 60;
        game.player.invulnerable = 15;
        
        for (let i = 0; i < 15; i++) {
          game.particles.push({
            x: game.player.x + game.player.width / 2,
            y: game.player.y + game.player.height / 2,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 20,
            color: '#06b6d4',
            size: 4
          });
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const update = () => {
      if (gameState !== 'playing' || gameMode === 'menu') return;
      
      const player = game.player;
      
      if (player.invulnerable > 0) player.invulnerable--;
      if (player.attackFrame > 0) player.attackFrame--;
      if (player.attackFrame === 0) player.attacking = false;
      if (player.dashCooldown > 0) player.dashCooldown--;
      if (game.shake > 0) game.shake--;
      
      // Combo system
      if (game.comboTimer > 0) {
        game.comboTimer--;
      } else if (game.combo > 0) {
        game.combo = 0; // Reset combo if timer expires
      }
      
      player.animFrame = (player.animFrame + 0.2) % 4;
      
      player.slashEffects = player.slashEffects.filter(slash => {
        slash.life--;
        return slash.life > 0;
      });
      
      if (playerData.unlockedSkills.includes('regeneration')) {
        regenTimerRef.current++;
        const regenSpeed = playerData.unlockedSkills.includes('fast_regen') ? 90 : 180;
        if (regenTimerRef.current >= regenSpeed) {
          regenTimerRef.current = 0;
          setPlayerData(prev => ({
            ...prev,
            health: Math.min(prev.health + 1, prev.maxHealth)
          }));
        }
      }
      
      let speedMultiplier = 1;
      if (playerData.unlockedSkills.includes('speed_boost')) speedMultiplier += 0.3;
      if (playerData.unlockedSkills.includes('momentum')) speedMultiplier += 0.2;
      
      if (keys['ArrowLeft'] || keys['KeyA']) {
        player.vx = Math.max(player.vx - 0.5, -player.speed * speedMultiplier);
        player.facing = -1;
      } else if (keys['ArrowRight'] || keys['KeyD']) {
        player.vx = Math.min(player.vx + 0.5, player.speed * speedMultiplier);
        player.facing = 1;
      } else {
        player.vx *= 0.85;
      }
      
      player.maxJumps = 1;
      if (playerData.unlockedSkills.includes('double_jump')) player.maxJumps = 2;
      if (playerData.unlockedSkills.includes('triple_jump')) player.maxJumps = 3;
      
      if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && player.jumpsLeft > 0) {
        if (!keys.jumpPressed) {
          let jumpBoost = 1;
          if (playerData.unlockedSkills.includes('jump_height')) jumpBoost = 1.25;
          player.vy = -player.jumpPower * jumpBoost;
          player.jumpsLeft--;
          keys.jumpPressed = true;
          
          for (let i = 0; i < 10; i++) {
            game.particles.push({
              x: player.x + player.width / 2,
              y: player.y + player.height,
              vx: (Math.random() - 0.5) * 6,
              vy: Math.random() * 3,
              life: 25,
              color: '#3b82f6',
              size: 3
            });
          }
        }
      } else {
        keys.jumpPressed = false;
      }
      
      player.vy += 0.7;
      player.vy = Math.min(player.vy, 20);
      
      player.x += player.vx;
      player.y += player.vy;
      
      player.onGround = false;
      game.platforms.forEach(platform => {
        if (
          player.x + player.width > platform.x &&
          player.x < platform.x + platform.w &&
          player.y + player.height > platform.y &&
          player.y + player.height < platform.y + platform.h + Math.abs(player.vy) + 5 &&
          player.vy >= 0
        ) {
          player.y = platform.y - player.height;
          player.vy = 0;
          player.onGround = true;
          player.jumpsLeft = player.maxJumps;
        }
      });
      
      const weapon = SHOP_ITEMS.weapons.find(w => w.id === playerData.equippedWeapon);
      let weaponDamage = weapon ? weapon.damage : 0.5;
      
      let damageMultiplier = 1;
      if (playerData.unlockedSkills.includes('power_strike')) damageMultiplier += 0.25;
      if (playerData.unlockedSkills.includes('blade_master')) damageMultiplier += 0.25;
      if (playerData.unlockedSkills.includes('berserker')) damageMultiplier += 0.5;
      
      weaponDamage *= damageMultiplier;
      
      if (playerData.unlockedSkills.includes('blade_master')) {
        player.speed = 6;
      }
      
      game.enemies.forEach((enemy, index) => {
        const enemySpeed = enemy.type === 'fast' ? 1.5 : enemy.type === 'tank' ? 0.8 : 1;
        enemy.x += enemy.vx * enemySpeed;
        
        if (enemy.x <= enemy.patrolLeft || enemy.x >= enemy.patrolRight) {
          enemy.vx *= -1;
        }
        
        if (enemy.attackCooldown > 0) enemy.attackCooldown--;
        
        if (player.attacking && player.attackFrame > 15) {
          const attackReach = 50;
          const attackX = player.facing > 0 ? player.x + player.width : player.x - attackReach;
          
          if (
            enemy.x < attackX + attackReach &&
            enemy.x + enemy.width > attackX &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y
          ) {
            const isCrit = playerData.unlockedSkills.includes('critical_hit') && Math.random() < 0.2;
            const finalDamage = weaponDamage * (isCrit ? 2 : 1);
            enemy.health -= finalDamage;
            
            game.shake = 5;
            for (let i = 0; i < 15; i++) {
              game.particles.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height / 2,
                vx: (Math.random() - 0.5) * 8,
                vy: -Math.random() * 8,
                life: 20,
                color: isCrit ? '#fbbf24' : '#ef4444',
                size: isCrit ? 6 : 4
              });
            }
            
            if (enemy.health <= 0) {
              game.enemies.splice(index, 1);
              
              // Combo system
              game.combo++;
              game.comboTimer = 180; // 3 seconds to keep combo
              
              // Combo multiplier for rewards
              const comboMultiplier = 1 + (game.combo * 0.2);
              const xpGain = Math.floor(50 * comboMultiplier);
              const coinGain = Math.floor(15 * comboMultiplier);
              
              addXP(xpGain);
              setPlayerData(prev => ({ ...prev, coins: prev.coins + coinGain }));
              
              if (playerData.unlockedSkills.includes('life_steal')) {
                setPlayerData(prev => ({
                  ...prev,
                  health: Math.min(prev.health + 1, prev.maxHealth)
                }));
              }
            }
          }
        }
        
        if (
          player.invulnerable === 0 &&
          player.x + player.width > enemy.x &&
          player.x < enemy.x + enemy.width &&
          player.y + player.height > enemy.y &&
          player.y < enemy.y + enemy.height &&
          enemy.attackCooldown === 0
        ) {
          const armor = SHOP_ITEMS.armor.find(a => a.id === playerData.equippedArmor);
          let defense = armor ? armor.defense : 0;
          
          if (playerData.unlockedSkills.includes('iron_skin')) defense += 0.15;
          if (playerData.unlockedSkills.includes('steel_body')) defense += 0.15;
          if (playerData.unlockedSkills.includes('fortify')) defense += 0.25;
          
          const damage = Math.random() < defense ? 0 : 1;
          
          setPlayerData(prev => {
            const newHealth = prev.health - damage;
            if (newHealth <= 0) {
              if (playerData.unlockedSkills.includes('last_stand')) {
                setTimeout(() => {
                  if (game.checkpoint && game.checkpoint.activated) {
                    player.x = game.checkpoint.x;
                    player.y = game.checkpoint.y - 100;
                  } else {
                    player.x = 100;
                    player.y = 400;
                  }
                  player.vx = 0;
                  player.vy = 0;
                }, 100);
                return { ...prev, health: 1 };
              }
              setTimeout(() => {
                if (game.checkpoint && game.checkpoint.activated) {
                  player.x = game.checkpoint.x;
                  player.y = game.checkpoint.y - 100;
                } else {
                  player.x = 100;
                  player.y = 400;
                }
                player.vx = 0;
                player.vy = 0;
              }, 100);
              return { ...prev, health: prev.maxHealth };
            }
            return { ...prev, health: newHealth };
          });
          
          player.invulnerable = 90;
          player.vy = -8;
          player.vx = player.facing * -6;
          game.shake = 10;
          enemy.attackCooldown = 60;
        }
      });
      
      if (game.boss) {
        game.boss.attackTimer++;
        game.boss.x += game.boss.vx;
        
        if (game.boss.x < 200 || game.boss.x > 750) {
          game.boss.vx *= -1;
        }
        
        if (game.boss.health < game.boss.maxHealth / 2 && game.boss.phase === 1) {
          game.boss.phase = 2;
          game.boss.vx *= 1.5;
        }
        
        if (game.boss.attackTimer > (game.boss.phase === 1 ? 180 : 120)) {
          game.boss.attackTimer = 0;
          game.boss.attackPattern = (game.boss.attackPattern + 1) % 3;
          
          if (game.boss.attackPattern === 0) {
            game.enemies.push({
              x: game.boss.x + game.boss.width / 2,
              y: game.boss.y + game.boss.height,
              width: 25,
              height: 25,
              vx: (player.x > game.boss.x ? 3 : -3),
              health: 1,
              maxHealth: 1,
              patrolLeft: -1000,
              patrolRight: 2000,
              type: 'fast',
              attackCooldown: 0
            });
          } else if (game.boss.attackPattern === 1) {
            for (let i = 0; i < 3; i++) {
              game.enemies.push({
                x: game.boss.x + (i * 20),
                y: game.boss.y + game.boss.height,
                width: 20,
                height: 20,
                vx: ((i - 1) * 2),
                health: 1,
                maxHealth: 1,
                patrolLeft: -1000,
                patrolRight: 2000,
                type: 'normal',
                attackCooldown: 0
              });
            }
          }
        }
        
        if (player.attacking && player.attackFrame > 15) {
          const attackReach = 50;
          const attackX = player.facing > 0 ? player.x + player.width : player.x - attackReach;
          
          if (
            game.boss.x < attackX + attackReach &&
            game.boss.x + game.boss.width > attackX &&
            game.boss.y < player.y + player.height &&
            game.boss.y + game.boss.height > player.y
          ) {
            game.boss.health -= weaponDamage;
            game.shake = 10;
            
            for (let i = 0; i < 20; i++) {
              game.particles.push({
                x: game.boss.x + game.boss.width / 2,
                y: game.boss.y + game.boss.height / 2,
                vx: (Math.random() - 0.5) * 10,
                vy: -Math.random() * 10,
                life: 30,
                color: '#fbbf24',
                size: 6
              });
            }
            
            if (game.boss.health <= 0) {
              // Massive rewards for defeating boss
              addXP(500);
              setPlayerData(prev => ({ ...prev, coins: prev.coins + 250, skillPoints: prev.skillPoints + 2 }));
              game.boss = null;
              
              // Epic victory particles
              for (let i = 0; i < 100; i++) {
                game.particles.push({
                  x: game.boss.x + game.boss.width / 2,
                  y: game.boss.y + game.boss.height / 2,
                  vx: (Math.random() - 0.5) * 15,
                  vy: -Math.random() * 15,
                  life: 60,
                  color: ['#fbbf24', '#ef4444', '#3b82f6', '#10b981'][Math.floor(Math.random() * 4)],
                  size: Math.random() * 8 + 4
                });
              }
              
              setTimeout(() => showQuiz(), 1500);
            }
          }
        }
      }
      
      game.spikes.forEach(spike => {
        if (
          player.invulnerable === 0 &&
          player.x + player.width > spike.x &&
          player.x < spike.x + spike.w &&
          player.y + player.height > spike.y &&
          player.y < spike.y + spike.h
        ) {
          setPlayerData(prev => ({ ...prev, health: Math.max(0, prev.health - 1) }));
          player.invulnerable = 90;
          player.vy = -10;
          player.vx = player.facing * -6;
          game.shake = 10;
        }
      });
      
      game.coins.forEach((coin) => {
        if (
          !coin.collected &&
          player.x + player.width > coin.x &&
          player.x < coin.x + coin.w &&
          player.y + player.height > coin.y &&
          player.y < coin.y + coin.h
        ) {
          coin.collected = true;
          
          // Coins give both money and a small XP boost
          const coinValue = 10;
          const xpBonus = 5;
          
          setPlayerData(prev => ({ 
            ...prev, 
            coins: prev.coins + coinValue,
            collectedCoins: { ...prev.collectedCoins, [coin.id]: true }
          }));
          
          addXP(xpBonus);
          
          for (let i = 0; i < 8; i++) {
            game.particles.push({
              x: coin.x + coin.w / 2,
              y: coin.y + coin.h / 2,
              vx: (Math.random() - 0.5) * 6,
              vy: -Math.random() * 8,
              life: 25,
              color: '#fbbf24',
              size: 4
            });
          }
        }
      });
      
      // XP orbs removed - XP gained from combat only
      
      if (game.checkpoint && !game.checkpoint.activated) {
        if (
          player.x + player.width > game.checkpoint.x &&
          player.x < game.checkpoint.x + game.checkpoint.w &&
          player.y + player.height > game.checkpoint.y &&
          player.y < game.checkpoint.y + game.checkpoint.h
        ) {
          game.checkpoint.activated = true;
          
          for (let i = 0; i < 25; i++) {
            game.particles.push({
              x: game.checkpoint.x + game.checkpoint.w / 2,
              y: game.checkpoint.y + game.checkpoint.h / 2,
              vx: (Math.random() - 0.5) * 8,
              vy: -Math.random() * 12,
              life: 35,
              color: '#10b981',
              size: 5
            });
          }
        }
      }
      
      if (
        game.goal &&
        player.x + player.width > game.goal.x &&
        player.x < game.goal.x + game.goal.w &&
        player.y + player.height > game.goal.y &&
        player.y < game.goal.y + game.goal.h
      ) {
        showQuiz();
      }
      
      // Only respawn from falling - don't take damage
      if (player.y > 800) {
        if (game.checkpoint && game.checkpoint.activated) {
          player.x = game.checkpoint.x;
          player.y = game.checkpoint.y - 100;
        } else {
          player.x = 100;
          player.y = 400;
        }
        player.vx = 0;
        player.vy = 0;
      }
      
      const targetCameraX = player.x - canvas.width / 2 + player.width / 2;
      const targetCameraY = player.y - canvas.height / 2 + player.height / 2;
      game.camera.x += (targetCameraX - game.camera.x) * 0.1;
      game.camera.y += (targetCameraY - game.camera.y) * 0.1;
      
      game.particles = game.particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.3;
        p.life--;
        return p.life > 0;
      });
    };

    const draw = () => {
      bgOffsetRef.current += 0.5;
      
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      if (game.isBossLevel) {
        gradient.addColorStop(0, '#1e1b4b');
        gradient.addColorStop(1, '#7c2d12');
      } else {
        gradient.addColorStop(0, '#0f172a');
        gradient.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw animated stars in background
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 100; i++) {
        const seed = i * 123.456;
        const x = ((Math.sin(seed) * 10000) % canvas.width + canvas.width) % canvas.width;
        const y = ((Math.cos(seed) * 10000) % canvas.height + canvas.height) % canvas.height;
        const twinkle = Math.sin(Date.now() / 1000 + i) * 0.5 + 0.5;
        const size = ((i % 3) + 1) * twinkle;
        ctx.globalAlpha = twinkle * 0.8 + 0.2;
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
      
      ctx.save();
      
      if (game.shake > 0) {
        ctx.translate(
          (Math.random() - 0.5) * game.shake,
          (Math.random() - 0.5) * game.shake
        );
      }
      
      ctx.translate(-game.camera.x, -game.camera.y);
      
      game.platforms.forEach(platform => {
        ctx.fillStyle = '#475569';
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3;
        ctx.strokeRect(platform.x, platform.y, platform.w, platform.h);
        
        ctx.fillStyle = '#334155';
        ctx.fillRect(platform.x, platform.y, platform.w, 4);
      });
      
      game.spikes.forEach(spike => {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(spike.x, spike.y + spike.h);
        ctx.lineTo(spike.x + spike.w / 2, spike.y);
        ctx.lineTo(spike.x + spike.w, spike.y + spike.h);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(spike.x + 3, spike.y + spike.h);
        ctx.lineTo(spike.x + spike.w / 2, spike.y + 3);
        ctx.lineTo(spike.x + spike.w / 2 - 2, spike.y + 5);
        ctx.closePath();
        ctx.fill();
      });
      
      game.coins.forEach(coin => {
        if (!coin.collected) {
          const pulse = Math.sin(Date.now() / 150) * 0.3 + 0.7;
          ctx.save();
          ctx.globalAlpha = pulse;
          
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#fbbf24';
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(coin.x + coin.w / 2, coin.y + coin.h / 2, 12, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(coin.x + coin.w / 2, coin.y + coin.h / 2, 8, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          ctx.shadowBlur = 0;
          ctx.restore();
        }
      });
      
      // XP orbs removed from rendering
      
      if (game.checkpoint) {
        const color = game.checkpoint.activated ? '#10b981' : '#6b7280';
        ctx.fillStyle = color;
        ctx.fillRect(game.checkpoint.x, game.checkpoint.y, game.checkpoint.w, game.checkpoint.h);
        
        if (game.checkpoint.activated) {
          ctx.shadowBlur = 20;
          ctx.shadowColor = '#10b981';
          ctx.fillStyle = '#34d399';
          ctx.fillRect(
            game.checkpoint.x + 5,
            game.checkpoint.y + 5,
            game.checkpoint.w - 10,
            game.checkpoint.h - 10
          );
          ctx.shadowBlur = 0;
        }
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(game.checkpoint.x + game.checkpoint.w - 5, game.checkpoint.y + 10);
        ctx.lineTo(game.checkpoint.x + game.checkpoint.w + 15, game.checkpoint.y + 15);
        ctx.lineTo(game.checkpoint.x + game.checkpoint.w - 5, game.checkpoint.y + 20);
        ctx.closePath();
        ctx.fill();
      }
      
      if (game.goal) {
        const pulse = Math.sin(Date.now() / 100) * 0.4 + 0.6;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#10b981';
        
        ctx.fillStyle = '#10b981';
        ctx.fillRect(game.goal.x, game.goal.y, game.goal.w, game.goal.h);
        
        ctx.fillStyle = '#34d399';
        ctx.fillRect(
          game.goal.x + 10,
          game.goal.y + 10,
          game.goal.w - 20,
          game.goal.h - 20
        );
        
        for (let i = 0; i < 5; i++) {
          const angle = (Date.now() / 500 + i) * Math.PI * 0.4;
          const radius = 15;
          const cx = game.goal.x + game.goal.w / 2 + Math.cos(angle) * radius;
          const cy = game.goal.y + game.goal.h / 2 + Math.sin(angle) * radius;
          ctx.fillStyle = '#6ee7b7';
          ctx.beginPath();
          ctx.arc(cx, cy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.shadowBlur = 0;
        ctx.restore();
      }
      
      game.enemies.forEach(enemy => {
        const enemyColor = enemy.type === 'fast' ? '#a855f7' : enemy.type === 'tank' ? '#78716c' : '#dc2626';
        
        ctx.fillStyle = enemyColor;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(enemy.x + 5, enemy.y + 5, enemy.width - 10, enemy.height - 10);
        
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(enemy.x + 6, enemy.y + 10, 8, 8);
        ctx.fillRect(enemy.x + enemy.width - 14, enemy.y + 10, 8, 8);
        
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(enemy.x + 8, enemy.y + 12, 4, 4);
        ctx.fillRect(enemy.x + enemy.width - 12, enemy.y + 12, 4, 4);
        
        if (enemy.health < enemy.maxHealth) {
          ctx.fillStyle = '#000';
          ctx.fillRect(enemy.x, enemy.y - 12, enemy.width, 8);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(
            enemy.x,
            enemy.y - 12,
            enemy.width * (enemy.health / enemy.maxHealth),
            8
          );
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1;
          ctx.strokeRect(enemy.x, enemy.y - 12, enemy.width, 8);
        }
      });
      
      if (game.boss) {
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(game.boss.x, game.boss.y, game.boss.width, game.boss.height);
        
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(
          game.boss.x + 12,
          game.boss.y + 18,
          game.boss.width - 24,
          game.boss.height - 36
        );
        
        ctx.fillStyle = '#78716c';
        ctx.fillRect(game.boss.x + 20, game.boss.y + 10, 10, 15);
        ctx.fillRect(game.boss.x + game.boss.width - 30, game.boss.y + 10, 10, 15);
        
        const eyeGlow = Math.sin(Date.now() / 100) * 0.3 + 0.7;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fbbf24';
        ctx.fillStyle = `rgba(251, 191, 36, ${eyeGlow})`;
        ctx.fillRect(game.boss.x + 18, game.boss.y + 28, 12, 12);
        ctx.fillRect(game.boss.x + game.boss.width - 30, game.boss.y + 28, 12, 12);
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = '#000';
        ctx.fillRect(game.boss.x, game.boss.y - 25, game.boss.width, 15);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(
          game.boss.x,
          game.boss.y - 25,
          game.boss.width * (game.boss.health / game.boss.maxHealth),
          15
        );
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(game.boss.x, game.boss.y - 25, game.boss.width, 15);
        
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('BOSS', game.boss.x + game.boss.width / 2, game.boss.y - 30);
        
        if (game.boss.phase === 2) {
          ctx.fillStyle = '#ef4444';
          ctx.fillText('ENRAGED', game.boss.x + game.boss.width / 2, game.boss.y - 45);
        }
      }
      
      game.particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      
      const player = game.player;
      const weapon = SHOP_ITEMS.weapons.find(w => w.id === playerData.equippedWeapon);
      
      if (player.invulnerable % 6 < 3 || player.invulnerable === 0) {
        player.slashEffects.forEach(slash => {
          const alpha = slash.life / slash.maxLife;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(slash.x + 30, slash.y + 30);
          ctx.rotate(slash.rotation);
          
          ctx.strokeStyle = weapon?.color || '#94a3b8';
          ctx.lineWidth = 8;
          ctx.shadowBlur = 15;
          ctx.shadowColor = weapon?.color || '#94a3b8';
          
          ctx.beginPath();
          ctx.arc(0, 0, 35, -Math.PI / 4, Math.PI / 4);
          ctx.stroke();
          
          ctx.shadowBlur = 0;
          ctx.restore();
        });

        playerData.equippedCosmetics.forEach(cosmeticId => {
          if (cosmeticId === 'aura_gold') {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#fbbf24';
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 35, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
          } else if (cosmeticId === 'aura_purple') {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#a855f7';
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 35, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
          } else if (cosmeticId === 'aura_fire') {
            const flicker = Math.sin(Date.now() / 50) * 0.2 + 0.8;
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#ef4444';
            ctx.strokeStyle = `rgba(239, 68, 68, ${flicker})`;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 38, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
        });
        
        ctx.fillStyle = weapon?.color || '#3b82f6';
        
        ctx.fillRect(player.x + 5, player.y + 15, player.width - 10, player.height - 20);
        
        ctx.beginPath();
        ctx.arc(player.x + player.width / 2, player.y + 12, 14, 0, Math.PI * 2);
        ctx.fill();
        
        if (playerData.equippedCosmetics.includes('helmet')) {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(player.x + player.width / 2, player.y + 10, 16, Math.PI, 0);
          ctx.fill();
        }
        
        if (playerData.equippedCosmetics.includes('crown')) {
          ctx.fillStyle = '#fbbf24';
          for (let i = 0; i < 5; i++) {
            ctx.fillRect(player.x + 5 + (i * 5), player.y - 5, 3, 8);
          }
        }

        if (playerData.equippedCosmetics.includes('horns')) {
          ctx.fillStyle = '#78716c';
          ctx.fillRect(player.x + 2, player.y - 2, 5, 12);
          ctx.fillRect(player.x + player.width - 7, player.y - 2, 5, 12);
        }
        
        ctx.fillStyle = '#fff';
        const eyeOffset = player.facing > 0 ? 3 : -3;
        ctx.fillRect(player.x + player.width / 2 - 7 + eyeOffset, player.y + 9, 5, 5);
        ctx.fillRect(player.x + player.width / 2 + 2 + eyeOffset, player.y + 9, 5, 5);
        
        ctx.fillStyle = '#000';
        ctx.fillRect(player.x + player.width / 2 - 5 + eyeOffset, player.y + 11, 2, 2);
        ctx.fillRect(player.x + player.width / 2 + 4 + eyeOffset, player.y + 11, 2, 2);
        
        const armSwing = Math.sin(player.animFrame) * 5;
        ctx.fillStyle = weapon?.color || '#3b82f6';
        ctx.fillRect(player.x + 2, player.y + 20 + armSwing, 6, 15);
        ctx.fillRect(player.x + player.width - 8, player.y + 20 - armSwing, 6, 15);
        
        const legWalk = Math.floor(player.animFrame);
        if (Math.abs(player.vx) > 0.5) {
          ctx.fillRect(player.x + 8, player.y + player.height - 5, 6, 10 + (legWalk % 2) * 3);
          ctx.fillRect(player.x + player.width - 14, player.y + player.height - 5, 6, 10 + ((legWalk + 1) % 2) * 3);
        } else {
          ctx.fillRect(player.x + 8, player.y + player.height - 5, 6, 10);
          ctx.fillRect(player.x + player.width - 14, player.y + player.height - 5, 6, 10);
        }
        
        if (playerData.equippedCosmetics.includes('red_cape')) {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(player.x + player.width / 2 - 2, player.y + 20, 4, 25);
        } else if (playerData.equippedCosmetics.includes('blue_cape')) {
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(player.x + player.width / 2 - 2, player.y + 20, 4, 25);
        } else if (playerData.equippedCosmetics.includes('purple_cape')) {
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(player.x + player.width / 2 - 2, player.y + 20, 4, 25);
        } else if (playerData.equippedCosmetics.includes('shadow_cloak')) {
          ctx.fillStyle = '#1f2937';
          ctx.globalAlpha = 0.7;
          ctx.fillRect(player.x + player.width / 2 - 3, player.y + 20, 6, 28);
          ctx.globalAlpha = 1;
        }
        
        if (playerData.equippedCosmetics.includes('wings')) {
          const wingFlap = Math.sin(Date.now() / 100) * 3;
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(player.x + player.width / 2, player.y + 20);
          ctx.lineTo(player.x - 10, player.y + 25 + wingFlap);
          ctx.lineTo(player.x - 5, player.y + 35);
          ctx.closePath();
          ctx.fill();
          
          ctx.beginPath();
          ctx.moveTo(player.x + player.width / 2, player.y + 20);
          ctx.lineTo(player.x + player.width + 10, player.y + 25 + wingFlap);
          ctx.lineTo(player.x + player.width + 5, player.y + 35);
          ctx.closePath();
          ctx.fill();
        } else if (playerData.equippedCosmetics.includes('demon_wings')) {
          const wingFlap = Math.sin(Date.now() / 80) * 4;
          ctx.fillStyle = '#7c2d12';
          ctx.beginPath();
          ctx.moveTo(player.x + player.width / 2, player.y + 20);
          ctx.lineTo(player.x - 12, player.y + 22 + wingFlap);
          ctx.lineTo(player.x - 8, player.y + 32);
          ctx.lineTo(player.x - 5, player.y + 38);
          ctx.closePath();
          ctx.fill();
          
          ctx.beginPath();
          ctx.moveTo(player.x + player.width / 2, player.y + 20);
          ctx.lineTo(player.x + player.width + 12, player.y + 22 + wingFlap);
          ctx.lineTo(player.x + player.width + 8, player.y + 32);
          ctx.lineTo(player.x + player.width + 5, player.y + 38);
          ctx.closePath();
          ctx.fill();
        }
      }
      
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(player.x - 15, player.y - 22, 60, 6);
      ctx.fillStyle = '#3b82f6';
      const xpWidth = 60 * (playerData.xp / playerData.xpToLevel);
      ctx.fillRect(player.x - 15, player.y - 22, xpWidth, 6);
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1;
      ctx.strokeRect(player.x - 15, player.y - 22, 60, 6);
      
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Lv ${playerData.playerLevel}`, player.x + player.width / 2, player.y - 27);
      
      // Display combo counter
      if (game.combo > 1) {
        ctx.save();
        const comboScale = 1 + (game.combo * 0.05);
        ctx.font = `bold ${Math.floor(16 * comboScale)}px Arial`;
        ctx.fillStyle = '#fbbf24';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fbbf24';
        ctx.fillText(`${game.combo}x COMBO!`, player.x + player.width / 2, player.y - 45);
        ctx.shadowBlur = 0;
        ctx.restore();
      }
      
      ctx.restore();
    };

    const loop = () => {
      update();
      draw();
      gameLoopRef.current = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState, gameMode, playerData, addXP, showQuiz]);

  const handleAnswer = (selected: string) => {
    if (!quizData) return;
    
    if (selected === quizData.correctAnswer) {
      setFeedback('✅ Correct!');
      addXP(100);
      
      setTimeout(() => {
        setFeedback('');
        setPlayerData(prev => ({
          ...prev,
          completedLevels: [...prev.completedLevels, prev.latinLevel]
        }));
        setGameState('shop');
      }, 1500);
    } else {
      setFeedback(`❌ Wrong! Correct: ${quizData.correctAnswer}`);
      
      const note = {
        level: playerData.latinLevel,
        question: quizData.question,
        correctAnswer: quizData.correctAnswer,
        yourAnswer: selected
      };
      
      setPlayerData(prev => ({
        ...prev,
        studyNotes: [...prev.studyNotes, note].slice(-20)
      }));
      
      setTimeout(() => {
        setFeedback('');
        setGameState('playing');
        
        if (gameRef.current) {
          if (gameRef.current.checkpoint && gameRef.current.checkpoint.activated) {
            gameRef.current.player.x = gameRef.current.checkpoint.x;
            gameRef.current.player.y = gameRef.current.checkpoint.y - 100;
          } else {
            gameRef.current.player.x = 100;
            gameRef.current.player.y = 400;
          }
        }
      }, 2000);
    }
  };

  const handleSkipQuestion = () => {
    if (playerData.coins >= 10) {
      setPlayerData(prev => ({
        ...prev,
        coins: prev.coins - 10,
        completedLevels: [...prev.completedLevels, prev.latinLevel]
      }));
      setGameState('shop');
      setFeedback('');
    }
  };

  const handleCloseShop = () => {
    setPlayerData(prev => {
      const newLevel = prev.latinLevel + 1;
      
      let newMaxHealth = prev.maxHealth;
      if (prev.unlockedSkills.includes('extra_health')) newMaxHealth++;
      if (prev.unlockedSkills.includes('extra_health_2')) newMaxHealth++;
      if (prev.unlockedSkills.includes('extra_health_3')) newMaxHealth++;
      
      return {
        ...prev,
        latinLevel: newLevel,
        maxHealth: newMaxHealth,
        health: newMaxHealth,
        highestLevel: Math.max(prev.highestLevel, newLevel)
      };
    });
    
    setGameState('playing');
  };

  const buyItem = (item: ShopItem) => {
    if (item.id === 'skill_point') {
      if (playerData.coins >= item.cost) {
        setPlayerData(prev => ({
          ...prev,
          coins: prev.coins - item.cost,
          skillPoints: prev.skillPoints + 1
        }));
      }
      return;
    }
    
    if (item.id === 'health_potion') {
      if (playerData.coins >= item.cost) {
        setPlayerData(prev => ({
          ...prev,
          coins: prev.coins - item.cost,
          health: Math.min(prev.health + 2, prev.maxHealth)
        }));
      }
      return;
    }
    
    if (item.id === 'xp_boost') {
      if (playerData.coins >= item.cost) {
        setPlayerData(prev => ({
          ...prev,
          coins: prev.coins - item.cost
        }));
        addXP(50);
      }
      return;
    }
    
    if (playerData.coins >= item.cost && !playerData.unlockedItems.includes(item.id)) {
      setPlayerData(prev => {
        const newData = {
          ...prev,
          coins: prev.coins - item.cost,
          unlockedItems: [...prev.unlockedItems, item.id]
        };
        
        if (SHOP_ITEMS.weapons.find(w => w.id === item.id)) {
          newData.equippedWeapon = item.id;
        } else if (SHOP_ITEMS.armor.find(a => a.id === item.id)) {
          newData.equippedArmor = item.id;
        } else if (SHOP_ITEMS.cosmetics.find(c => c.id === item.id)) {
          newData.equippedCosmetics = [...prev.equippedCosmetics, item.id];
        }
        
        return newData;
      });
    }
  };

  const toggleCosmetic = (cosmeticId: string) => {
    setPlayerData(prev => {
      const isEquipped = prev.equippedCosmetics.includes(cosmeticId);
      return {
        ...prev,
        equippedCosmetics: isEquipped 
          ? prev.equippedCosmetics.filter(id => id !== cosmeticId)
          : [...prev.equippedCosmetics, cosmeticId]
      };
    });
  };

  const unlockSkill = (skill: Skill) => {
    if (playerData.skillPoints < skill.cost) return;
    if (playerData.unlockedSkills.includes(skill.id)) return;
    if (skill.requires && !playerData.unlockedSkills.includes(skill.requires)) return;
    
    setPlayerData(prev => ({
      ...prev,
      skillPoints: prev.skillPoints - skill.cost,
      unlockedSkills: [...prev.unlockedSkills, skill.id]
    }));
  };

  if (gameMode === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="bg-black/70 backdrop-blur-md border-purple-500/50 p-10 max-w-lg w-full shadow-2xl">
            <div className="text-center space-y-8">
              <motion.h1 
                className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400"
              >
                The 80 Bridges
              </motion.h1>
              
              <p className="text-purple-200 text-lg">
                Master all 80 Latin declension endings through epic platforming
              </p>
              
              <div className="bg-purple-950/50 p-4 rounded-lg space-y-2 text-sm text-purple-300">
                <p>🎯 <strong>80 Levels</strong> = 8 Declensions × 10 Cases</p>
                <p>⚔️ <strong>Boss Fight</strong> every 10 levels</p>
                <p>📚 <strong>Learn Latin</strong> while gaming</p>
                {playerData.highestLevel > 1 && (
                  <p className="text-yellow-400">
                    🏆 Highest Level: {playerData.highestLevel}
                  </p>
                )}
              </div>
              
              <div className="space-y-4">
                <Button 
                  onClick={() => {
                    setGameMode('story');
                    setGameState('playing');
                  }}
                  className="w-full h-16 text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all"
                >
                  <Trophy className="w-6 h-6 mr-3" />
                  Start Adventure
                </Button>
                
                {playerData.completedLevels.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => setShowLevelSelect(true)}
                    className="w-full bg-purple-950/30 border-purple-500/50 text-purple-300"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Continue / Level Select
                  </Button>
                )}
                
                {playerData.studyNotes.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => { setGameState('study'); setGameMode('story'); }}
                    className="w-full bg-purple-950/30 border-purple-500/50 text-purple-300"
                  >
                    <BookOpen className="w-5 h-5 mr-2" />
                    Review Notes ({playerData.studyNotes.length})
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-2 md:p-4 overflow-hidden">
      <div className="w-full max-w-[1600px] mx-auto space-y-2">
        <Card className="bg-black/50 backdrop-blur-md border-purple-500/30 shadow-xl">
          <div className="p-2 md:p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-400" />
                <span className="text-2xl font-bold text-white">
                  Latin Level {playerData.latinLevel}/80
                </span>
              </div>
              
              <Badge variant="outline" className="text-base bg-purple-500/20 border-purple-500/50 text-purple-200 px-3 py-1">
                <Star className="w-4 h-4 mr-1" />
                Player Lv {playerData.playerLevel}
              </Badge>
              
              <Badge variant="outline" className="text-base bg-purple-500/20 border-purple-500/50 text-purple-200 px-3 py-1">
                <Coins className="w-4 h-4 mr-1" />
                {playerData.coins}
              </Badge>
              
              <div className="flex gap-1">
                {Array.from({ length: playerData.maxHealth }).map((_, i) => (
                  <Heart 
                    key={i} 
                    className={`w-6 h-6 ${
                      i < playerData.health 
                        ? 'fill-red-500 text-red-500' 
                        : 'text-gray-600'
                    }`}
                  />
                ))}
              </div>
              
              <Badge variant="outline" className="text-base bg-blue-500/20 border-blue-500/50 text-blue-200 px-3 py-1">
                <Star className="w-4 h-4 mr-1" />
                SP: {playerData.skillPoints}
              </Badge>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setGameState(gameState === 'paused' ? 'playing' : 'paused')}
                className="bg-purple-600/20 border-purple-500/50 hover:bg-purple-600/40"
              >
                {gameState === 'paused' ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </Button>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowSkillTree(true)}
                className="bg-blue-600/20 border-blue-500/50 hover:bg-blue-600/40"
                title="Skill Tree (K)"
              >
                <Target className="w-5 h-5" />
              </Button>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowLevelSelect(true)}
                className="bg-green-600/20 border-green-500/50 hover:bg-green-600/40"
                title="Level Select (L)"
              >
                <Trophy className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </Card>

        <Card className="bg-black/50 backdrop-blur-md border-purple-500/30 overflow-hidden shadow-2xl">
          <canvas
            ref={canvasRef}
            className="w-full h-auto block"
            style={{ imageRendering: 'crisp-edges', maxHeight: '70vh' }}
          />
        </Card>

        <Card className="bg-black/50 backdrop-blur-md border-purple-500/30">
          <div className="p-2 text-center">
            <div className="flex flex-wrap justify-center items-center gap-2 text-xs md:text-sm text-purple-200">
              <kbd className="px-3 py-1 bg-purple-900/50 rounded border border-purple-500/30">←→ / AD</kbd>
              <span>Move</span>
              <kbd className="px-3 py-1 bg-purple-900/50 rounded border border-purple-500/30">Space / W</kbd>
              <span>Jump</span>
              <kbd className="px-3 py-1 bg-purple-900/50 rounded border border-purple-500/30">X</kbd>
              <span>Attack</span>
              {playerData.unlockedSkills.includes('dash') && (
                <>
                  <kbd className="px-3 py-1 bg-purple-900/50 rounded border border-purple-500/30">C</kbd>
                  <span>Dash</span>
                </>
              )}
              <kbd className="px-3 py-1 bg-purple-900/50 rounded border border-purple-500/30">K</kbd>
              <span>Skills</span>
              <kbd className="px-3 py-1 bg-purple-900/50 rounded border border-purple-500/30">L</kbd>
              <span>Levels</span>
            </div>
          </div>
        </Card>
      </div>

      <AnimatePresence>
        {levelUpAnimation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
          >
            <div className="text-6xl font-bold text-yellow-400 flex items-center gap-4">
              <Sparkles className="w-16 h-16" />
              LEVEL UP!
              <Sparkles className="w-16 h-16" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={showTutorial && gameMode !== 'menu'} onOpenChange={setShowTutorial}>
        <DialogContent className="bg-gradient-to-br from-purple-900 to-blue-900 border-purple-500/50 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
              <Info className="w-6 h-6 text-yellow-400" />
              Welcome!
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-purple-100">
            <p>🎯 <strong>Goal:</strong> Reach the glowing portal</p>
            <p>📚 <strong>Latin:</strong> Answer questions to progress</p>
            <p>⚔️ <strong>Combat:</strong> Press X to attack enemies</p>
            <p>💰 <strong>Coins:</strong> Collect for upgrades</p>
            <p>⚔️ <strong>XP:</strong> Defeat enemies to level up</p>
            <p>🔵 <strong>Checkpoint:</strong> Touch blue pillars to save progress</p>
            <p>⌨️ <strong>Skills:</strong> Press K to unlock abilities</p>
            <Button 
              onClick={() => setShowTutorial(false)} 
              className="w-full mt-4 bg-green-600 hover:bg-green-700"
            >
              Let's Go!
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={gameState === 'quiz'} onOpenChange={() => {}}>
        <DialogContent className="bg-gradient-to-br from-purple-900 to-blue-900 border-purple-500/50 text-white max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
              <BookOpen className="w-8 h-8 text-yellow-400" />
              Bridge {playerData.latinLevel} Challenge
            </DialogTitle>
          </DialogHeader>
          {quizData && (
            <div className="space-y-6">
              <div className="bg-purple-950/50 p-4 rounded-lg">
                <p className="text-xl text-center text-purple-100 font-semibold">
                  {quizData.question}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {quizData.options.map((option, i) => (
                  <Button
                    key={i}
                    onClick={() => handleAnswer(option)}
                    className="h-20 text-2xl font-bold bg-purple-600 hover:bg-purple-700 border-2 border-purple-400 transform hover:scale-105 transition-all"
                  >
                    {option}
                  </Button>
                ))}
              </div>
              
              <Button
                onClick={handleSkipQuestion}
                disabled={playerData.coins < 10}
                variant="outline"
                className="w-full bg-yellow-600/20 border-yellow-500/50 text-yellow-300 hover:bg-yellow-600/40 disabled:opacity-50"
              >
                <FastForward className="w-5 h-5 mr-2" />
                Skip Question (10 coins)
              </Button>
              
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`text-center text-2xl font-bold p-4 rounded-lg ${
                      feedback.includes('✅') 
                        ? 'bg-green-600/30 text-green-300 border-2 border-green-500' 
                        : 'bg-red-600/30 text-red-300 border-2 border-red-500'
                    }`}
                  >
                    {feedback}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={gameState === 'shop'} onOpenChange={() => {}}>
        <DialogContent className="bg-gradient-to-br from-purple-900 to-blue-900 border-purple-500/50 text-white max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
              <ShoppingBag className="w-8 h-8 text-yellow-400" />
              The Armory
            </DialogTitle>
            <p className="text-center text-purple-300 text-lg mt-2">
              💰 Coins: {playerData.coins}
            </p>
          </DialogHeader>
          
          <Tabs value={shopTab} onValueChange={setShopTab}>
            <TabsList className="grid w-full grid-cols-4 bg-purple-950/50">
              <TabsTrigger value="weapons" className="text-base">
                <Swords className="w-4 h-4 mr-2" />
                Weapons
              </TabsTrigger>
              <TabsTrigger value="armor" className="text-base">
                <Shield className="w-4 h-4 mr-2" />
                Armor
              </TabsTrigger>
              <TabsTrigger value="cosmetics" className="text-base">
                <Sparkles className="w-4 h-4 mr-2" />
                Cosmetics
              </TabsTrigger>
              <TabsTrigger value="consumables" className="text-base">
                <Star className="w-4 h-4 mr-2" />
                Items
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {SHOP_ITEMS[shopTab].map(item => {
              const owned = playerData.unlockedItems.includes(item.id);
              const equipped = item.id === playerData.equippedWeapon || item.id === playerData.equippedArmor;
              const cosmeticEquipped = playerData.equippedCosmetics.includes(item.id);
              const canAfford = playerData.coins >= item.cost;
              const isCosmetic = shopTab === 'cosmetics';
              const isConsumable = shopTab === 'consumables';

              if (!isCosmetic && !isConsumable && owned && !equipped) return null;

              return (
                <Card key={item.id} className="bg-purple-950/50 border-purple-500/30 p-5 hover:bg-purple-950/70 transition-all">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-white text-lg">{item.name}</h3>
                        <p className="text-sm text-purple-300 mt-1">{item.desc}</p>
                      </div>
                      {item.damage && (
                        <Badge className="bg-red-600/30 text-red-300 border-red-500">
                          <Swords className="w-3 h-3 mr-1" />
                          {item.damage}x
                        </Badge>
                      )}
                      {item.defense !== undefined && item.defense > 0 && (
                        <Badge className="bg-blue-600/30 text-blue-300 border-blue-500">
                          <Shield className="w-3 h-3 mr-1" />
                          {Math.round(item.defense * 100)}%
                        </Badge>
                      )}
                    </div>
                    
                    {isConsumable ? (
                      <Button
                        onClick={() => buyItem(item)}
                        disabled={!canAfford}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                      >
                        <Coins className="w-5 h-5 mr-2" />
                        {item.cost}
                      </Button>
                    ) : isCosmetic ? (
                      owned ? (
                        <Button
                          onClick={() => toggleCosmetic(item.id)}
                          className={`w-full ${cosmeticEquipped ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'}`}
                        >
                          {cosmeticEquipped ? '✓ Equipped' : 'Equip'}
                        </Button>
                      ) : (
                        <Button
                          onClick={() => buyItem(item)}
                          disabled={!canAfford}
                          className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                        >
                          <Coins className="w-5 h-5 mr-2" />
                          {item.cost}
                        </Button>
                      )
                    ) : equipped ? (
                      <Badge className="w-full justify-center bg-green-600 text-lg py-2">
                        ✓ Equipped
                      </Badge>
                    ) : owned ? (
                      <Button
                        onClick={() => {
                          setPlayerData(prev => ({
                            ...prev,
                            [shopTab === 'weapons' ? 'equippedWeapon' : 'equippedArmor']: item.id
                          }));
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                      >
                        Equip
                      </Button>
                    ) : (
                      <Button
                        onClick={() => buyItem(item)}
                        disabled={!canAfford}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                      >
                        <Coins className="w-5 h-5 mr-2" />
                        {item.cost}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
          
          <Button 
            onClick={handleCloseShop} 
            className="w-full bg-green-600 hover:bg-green-700 text-xl py-6 mt-6 font-bold"
          >
            Continue to Level {playerData.latinLevel + 1} →
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={showSkillTree} onOpenChange={setShowSkillTree}>
        <DialogContent className="bg-gradient-to-br from-purple-900 to-blue-900 border-purple-500/50 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
              <Target className="w-8 h-8 text-yellow-400" />
              Skill Tree - Mind's Labyrinth
            </DialogTitle>
            <p className="text-center text-purple-300 text-lg mt-2">
              ⭐ Skill Points: {playerData.skillPoints}
            </p>
          </DialogHeader>
          
          <div className="space-y-6 mt-4">
            {Object.entries(SKILL_TREE).map(([branch, skills]) => (
              <div key={branch}>
                <h3 className="text-2xl font-bold text-purple-300 mb-4 capitalize flex items-center gap-2">
                  {branch === 'agility' && <Zap className="w-6 h-6" />}
                  {branch === 'combat' && <Swords className="w-6 h-6" />}
                  {branch === 'defense' && <Shield className="w-6 h-6" />}
                  {branch}
                </h3>
                
                <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                  {skills.map((skill) => {
                    const unlocked = playerData.unlockedSkills.includes(skill.id);
                    const canUnlock = 
                      playerData.skillPoints >= skill.cost && 
                      (!skill.requires || playerData.unlockedSkills.includes(skill.requires)) &&
                      !unlocked;
                    
                    return (
                      <Card 
                        key={skill.id} 
                        className={`p-4 ${
                          unlocked 
                            ? 'bg-green-950/50 border-green-500/50' 
                            : canUnlock
                            ? 'bg-purple-950/50 border-purple-500/50 hover:bg-purple-950/70'
                            : 'bg-gray-950/50 border-gray-700/50 opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="font-bold text-white text-base">{skill.name}</h4>
                            <p className="text-xs text-purple-300 mt-1">{skill.desc}</p>
                            {skill.requires && !playerData.unlockedSkills.includes(skill.requires) && (
                              <p className="text-xs text-red-400 mt-2">
                                ⚠️ Requires: {skills.find(s => s.id === skill.requires)?.name}
                              </p>
                            )}
                          </div>
                          
                          {unlocked ? (
                            <Badge className="bg-green-600 shrink-0 text-sm px-3 py-1">
                              ✓
                            </Badge>
                          ) : (
                            <Button
                              onClick={() => unlockSkill(skill)}
                              disabled={!canUnlock}
                              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 text-sm px-2 py-1"
                            >
                              <Star className="w-3 h-3 mr-1" />
                              {skill.cost}
                            </Button>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showLevelSelect} onOpenChange={setShowLevelSelect}>
        <DialogContent className="bg-gradient-to-br from-purple-900 to-blue-900 border-purple-500/50 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">Level Select</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-5 gap-3 mt-4">
            {Array.from({ length: 80 }, (_, i) => i + 1).map(level => {
              const completed = playerData.completedLevels.includes(level);
              const available = level === 1 || completed || playerData.completedLevels.includes(level - 1);
              const isBoss = level % 10 === 0;
              
              return (
                <Button
                  key={level}
                  onClick={() => available && jumpToLevel(level)}
                  disabled={!available}
                  className={`h-16 ${
                    completed 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : available
                      ? isBoss ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-600 hover:bg-purple-700'
                      : 'bg-gray-800 opacity-50'
                  }`}
                >
                  {isBoss && <Skull className="w-4 h-4 mr-1" />}
                  {level}
                </Button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={gameState === 'paused'} onOpenChange={() => setGameState('playing')}>
        <DialogContent className="bg-gradient-to-br from-purple-900 to-blue-900 border-purple-500/50 text-white">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-center">⏸️ Paused</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            <Button 
              onClick={() => setGameState('playing')} 
              className="w-full h-14 text-lg bg-green-600 hover:bg-green-700"
            >
              <Play className="w-5 h-5 mr-2" />
              Resume
            </Button>
            <Button 
              onClick={() => setGameMode('menu')} 
              className="w-full h-14 text-lg bg-red-600 hover:bg-red-700"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Main Menu
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={gameState === 'study'} onOpenChange={() => { setGameState('playing'); setGameMode('menu'); }}>
        <DialogContent className="bg-gradient-to-br from-purple-900 to-blue-900 border-purple-500/50 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
              <BookOpen className="w-6 h-6 text-yellow-400" />
              Study Notes
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {playerData.studyNotes.length === 0 ? (
              <p className="text-center text-purple-300">No notes yet. Keep playing!</p>
            ) : (
              playerData.studyNotes.slice().reverse().map((note, i) => (
                <Card key={i} className="bg-purple-950/50 border-purple-500/30 p-4">
                  <div className="space-y-2">
                    <Badge className="bg-purple-600">Level {note.level}</Badge>
                    <p className="text-purple-200">{note.question}</p>
                    <p className="text-red-300">Your answer: {note.yourAnswer}</p>
                    <p className="text-green-300 font-bold">Correct: {note.correctAnswer}</p>
                  </div>
                </Card>
              ))
            )}
          </div>
          <Button onClick={() => { setGameState('playing'); setGameMode('menu'); }} className="w-full mt-4 bg-purple-600 hover:bg-purple-700">
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}