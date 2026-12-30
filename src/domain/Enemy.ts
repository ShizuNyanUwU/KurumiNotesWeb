import { getIconUrl, getShadowIconUrl } from '../db/constants';
import type { AttackPattern } from './AttackPattern';
import type { Property } from './Property';
import type { Skill } from './Skill';

export interface EnemyResistEntry {
  ailmentId: number;
  name: string;
  value: number;
}

export interface EnemyPart {
  partIndex: number;
  label: string;
  enemy: Enemy;
}

export interface EnemyPartDefBreakdown {
  partIndex: number;
  label: string;
  def: number;
  magicDef: number;
  physCutPct: number;
  magCutPct: number;
}

export interface EnemyDefSummary {
  isMultiTarget: boolean;
  pDefValues: number[];
  mDefValues: number[];
  pDefText: string;
  mDefText: string;
  partBreakdown: EnemyPartDefBreakdown[];
}

export interface EnemyAtkSummary {
  isMultiTarget: boolean;
  usesParts: boolean;
  atk: number;
  magicStr: number;
  atkText: string;
  magicStrText: string;
}

export interface Enemy {
  enemyId: number;
  unitId: number;
  name: string;
  comment: string;
  level: number;
  prefabId: number;
  atkType: number;
  searchAreaWidth: number;
  normalAtkCastTime: number;
  resistStatusId: number;
  virtualHp: number;
  property: Property;
  isMultiTarget: boolean;
  parts: EnemyPart[];
  attackPatterns: AttackPattern[];
  skills: Skill[];
  resistList: EnemyResistEntry[];
  talentWeakness: [number, number, number, number, number] | null;
  unDebuffableDef: number;
  unDebuffableMagicDef: number;
  summonEnemyIds: number[];
}

export function calcMinDefCutPct(lockedDef: number): number {
  return lockedDef > 0 ? (lockedDef / (lockedDef + 100)) * 100 : 0;
}

export function getEnemyIconUrl(prefabId: number, imageCdnBase: string): string {
  if (prefabId >= 100000 && prefabId <= 199999) {
    return getShadowIconUrl(prefabId + 30, imageCdnBase);
  }
  return getIconUrl(prefabId, imageCdnBase);
}

export function cleanEnemyComment(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\\n\u3000/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/・/g, '\n・')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '')
    .trim();
}

/**
 * Formats arbitrarily large boss HP/stats accurately using IEEE-754 float64
 * (exact integers up to 2^53 - 1, preventing Android's 32-bit int overflow).
 */
export function formatLargeNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return Math.round(value).toLocaleString('en-US');
}

export function formatCompactHp(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')}B`;
  }
  if (abs >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
  }
  if (abs >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `${Math.round(value)}`;
}

export function buildPartLabel(parentName: string, childName: string, partIndex: number): string {
  const trimmed = (childName || '').trim();
  if (trimmed && trimmed !== (parentName || '').trim()) {
    return trimmed;
  }
  return `Part #${partIndex}`;
}

/**
 * Computes accurate P.DEF / M.DEF summary for both single-target and multi-target bosses.
 * For multi-target bosses, Android displayed the parent enemy_parameter dummy values (often 0 / 0);
 * here we read the real per-part DEF values from enemy_m_parts child enemies.
 */
export function getEffectiveDefSummary(enemy: Enemy): EnemyDefSummary {
  if (enemy.parts.length > 0) {
    const partBreakdown: EnemyPartDefBreakdown[] = enemy.parts.map((part) => {
      const def = Math.round(part.enemy.property.def);
      const magicDef = Math.round(part.enemy.property.magicDef);
      return {
        partIndex: part.partIndex,
        label: part.label,
        def,
        magicDef,
        physCutPct: part.enemy.property.getPhysicalDamageCut() * 100,
        magCutPct: part.enemy.property.getMagicalDamageCut() * 100,
      };
    });
    const pDefValues = partBreakdown.map((p) => p.def);
    const mDefValues = partBreakdown.map((p) => p.magicDef);
    return {
      isMultiTarget: true,
      pDefValues,
      mDefValues,
      pDefText: pDefValues.map((v) => formatLargeNumber(v)).join(' / '),
      mDefText: mDefValues.map((v) => formatLargeNumber(v)).join(' / '),
      partBreakdown,
    };
  }

  const def = Math.round(enemy.property.def);
  const magicDef = Math.round(enemy.property.magicDef);
  return {
    isMultiTarget: false,
    pDefValues: [def],
    mDefValues: [magicDef],
    pDefText: formatLargeNumber(def),
    mDefText: formatLargeNumber(magicDef),
    partBreakdown: [],
  };
}

/**
 * For multi-target bosses whose parent atk/magicStr are dummy 0, summarizes child part values.
 */
export function getEffectiveAtkSummary(enemy: Enemy): EnemyAtkSummary {
  const parentAtk = Math.round(enemy.property.atk);
  const parentMag = Math.round(enemy.property.magicStr);

  if (enemy.parts.length > 0 && parentAtk === 0 && parentMag === 0) {
    const atkVals = enemy.parts.map((p) => Math.round(p.enemy.property.atk));
    const magVals = enemy.parts.map((p) => Math.round(p.enemy.property.magicStr));
    const maxAtk = Math.max(0, ...atkVals);
    const maxMag = Math.max(0, ...magVals);
    return {
      isMultiTarget: true,
      usesParts: true,
      atk: maxAtk,
      magicStr: maxMag,
      atkText: atkVals.some((v) => v > 0)
        ? atkVals.map((v) => formatLargeNumber(v)).join(' / ')
        : '0',
      magicStrText: magVals.some((v) => v > 0)
        ? magVals.map((v) => formatLargeNumber(v)).join(' / ')
        : '0',
    };
  }

  return {
    isMultiTarget: enemy.parts.length > 0,
    usesParts: false,
    atk: parentAtk,
    magicStr: parentMag,
    atkText: formatLargeNumber(parentAtk),
    magicStrText: formatLargeNumber(parentMag),
  };
}
