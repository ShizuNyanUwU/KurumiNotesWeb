import { Clock, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { getSkillIconUrl } from '../db/constants';
import type { Property } from '../domain/Property';
import {
  SkillClass,
  getSkillActionDescriptions,
  resolveSkillForLevel,
  skillClassDescription,
  skillClassShortBadge,
  type Skill,
} from '../domain/Skill';
import { useI18n } from '../i18n';
import { useSettingsStore } from '../store/settingsStore';
import { IconImg } from './IconImg';

function renderHighlightedText(text: string) {
  // Highlight ##VALUE_TAG## tokens in Original expression mode
  const parts = text.split(/(##[^#]+##)/g);
  return parts.map((part, i) => {
    const m = /^##([^#]+)##$/.exec(part);
    if (m) {
      return (
        <span
          key={i}
          className="inline-block rounded bg-indigo-100 px-1.5 py-0.2 mr-1 font-mono text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
        >
          {m[1]}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function getBadgeStyle(sc: SkillClass): string {
  if (sc === SkillClass.UB || sc === SkillClass.UB_EVO || sc === SkillClass.SP_UB) {
    return 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
  }
  if (sc.startsWith('E')) {
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300';
  }
  if (sc.startsWith('S')) {
    return 'bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-300';
  }
  return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300';
}

export function SkillCard({
  skill,
  level,
  property,
  ownerUnitId,
  onEnemyMinionClick,
}: {
  skill: Skill;
  level: number;
  property: Property;
  ownerUnitId?: number;
  onEnemyMinionClick?: (minionIds: number[]) => void;
}) {
  const { w } = useI18n();
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  // Subscribe to locale + expressionStyle so text updates immediately when toggled
  useSettingsStore((s) => s.expressionStyle);
  useSettingsStore((s) => s.language);

  const { activeSkill, rfMinLv } = resolveSkillForLevel(skill, level);
  const actions = getSkillActionDescriptions(activeSkill, level, property);
  const nextRfMinLv =
    rfMinLv === null && skill.rfVariants && skill.rfVariants.length > 0
      ? Math.min(...skill.rfVariants.map((v) => v.minLv))
      : null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
      <div className="flex items-start gap-3">
        <IconImg
          src={getSkillIconUrl(activeSkill.iconType, imageCdnBase)}
          alt={activeSkill.skillName}
          className="h-12 w-12 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${getBadgeStyle(activeSkill.skillClass)}`}
            >
              {skillClassShortBadge(activeSkill.skillClass)}
            </span>
            {rfMinLv !== null && (
              <span className="rounded-md bg-fuchsia-100 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-800 tabular-nums dark:bg-fuchsia-500/20 dark:text-fuchsia-300">
                {w.rfBadgeActive.replace('{lv}', String(rfMinLv))}
              </span>
            )}
            {nextRfMinLv !== null && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                {w.rfBadgeHint.replace('{lv}', String(nextRfMinLv))}
              </span>
            )}
            <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
              {activeSkill.skillName}
            </h3>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              {skillClassDescription(activeSkill.skillClass)}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            {activeSkill.skillCastTime > 0 && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3 w-3" />
                {w.castTimeLabel}: {activeSkill.skillCastTime}s
              </span>
            )}
            {activeSkill.bossUbCoolTime > 0 && (
              <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 tabular-nums dark:bg-amber-500/20 dark:text-amber-300">
                {w.ubCoolTimeLabel}: {activeSkill.bossUbCoolTime}s
              </span>
            )}
            <span className="font-mono text-[10px] opacity-70">ID: {activeSkill.skillId}</span>
            {ownerUnitId && activeSkill.summonMinionIds.length > 0 && (
              <NavLink
                to={`/characters/${ownerUnitId}/minion`}
                className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-2 py-0.5 font-medium text-violet-700 hover:bg-violet-200 dark:bg-violet-500/20 dark:text-violet-300"
              >
                <Users className="h-3 w-3" />
                {w.minionBtn} ({activeSkill.summonMinionIds.join(', ')})
              </NavLink>
            )}
            {!ownerUnitId && onEnemyMinionClick && activeSkill.summonMinionIds.length > 0 && (
              <button
                type="button"
                onClick={() => onEnemyMinionClick(activeSkill.summonMinionIds)}
                className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-2 py-0.5 font-medium text-violet-700 hover:bg-violet-200 dark:bg-violet-500/20 dark:text-violet-300"
              >
                <Users className="h-3 w-3" />
                {w.enemyMinionsTitle} ({activeSkill.summonMinionIds.join(', ')})
              </button>
            )}
          </div>
        </div>
      </div>

      {activeSkill.description && (
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 whitespace-pre-line">
          {activeSkill.description}
        </p>
      )}

      {actions.length > 0 && (
        <div className="space-y-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          {actions.map((act) => (
            <div key={act.actionId} className="flex items-start gap-2 text-xs leading-relaxed">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 bg-slate-50 text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 tabular-nums">
                {act.index}
              </span>
              <div className="min-w-0 flex-1 text-slate-800 dark:text-slate-200 break-words">
                {renderHighlightedText(act.text)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
