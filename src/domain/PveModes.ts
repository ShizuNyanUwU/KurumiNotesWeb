import type { Enemy } from './Enemy';

export interface ClanBattleBossEntry {
  order: number;
  waveGroupId: number;
  scoreCoefficient: number;
  enemy: Enemy;
  allWaveEnemies: Enemy[];
}

export interface ClanBattlePhase {
  clanBattleId: number;
  phase: number;
  lapFrom: number;
  lapTo: number;
  bosses: ClanBattleBossEntry[];
}

export interface ClanBattlePreviewBoss {
  enemyId: number;
  name: string;
  prefabId: number;
}

export interface ClanBattlePeriod {
  clanBattleId: number;
  startTimeStr: string;
  endTimeStr: string;
  startTime: Date | null;
  endTime: Date | null;
  previewBosses: ClanBattlePreviewBoss[];
  phaseCount: number;
}

export interface DungeonEntry {
  dungeonAreaId: number;
  dungeonName: string;
  description: string;
  mode: number;
  pattern?: number;
  floorNum?: number;
  waveGroupId: number;
  enemies: Enemy[];
}

export interface SecretDungeonFloor {
  questId: number;
  dungeonAreaId: number;
  difficulty: number;
  floorNum: number;
  waveGroupId: number;
  enemies: Enemy[];
}

export interface SecretDungeonSchedule {
  dungeonAreaId: number;
  startTimeStr: string;
  endTimeStr: string;
  startTime: Date | null;
  endTime: Date | null;
  floors: SecretDungeonFloor[];
}

export interface HatsuneBattleWaveRef {
  label: string;
  isSpecial: boolean;
  difficulty?: number;
  mode?: number;
  recommendedLevel?: number;
  waveGroupId: number;
  enemyIds: number[];
}

export interface HatsuneBattleWave {
  label: string;
  isSpecial: boolean;
  difficulty?: number;
  mode?: number;
  recommendedLevel?: number;
  waveGroupId: number;
  enemies: Enemy[];
}

export interface HatsuneEvent {
  eventId: number;
  title: string;
  startTimeStr: string;
  endTimeStr: string;
  startTime: Date | null;
  endTime: Date | null;
  iconPrefabId: number;
  waveRefs: HatsuneBattleWaveRef[];
}

export interface SpEventEntry {
  source: 'sre' | 'legion' | 'kaiser';
  bossId: number;
  name: string;
  waveGroupId: number;
  enemies: Enemy[];
}
