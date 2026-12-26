import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Clock, Compass, Layers, Loader2, Search, Shield } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { ElementalWeaknessBadges } from '../components/ElementalWeaknessBadges';
import { IconImg } from '../components/IconImg';
import {
  formatCompactHp,
  getEffectiveDefSummary,
  getEnemyIconUrl,
} from '../domain/Enemy';
import type { LabyrinthQuestType } from '../domain/PveModes';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { usePveStore } from '../store/pveStore';
import { useSettingsStore } from '../store/settingsStore';

export function LabyrinthPage() {
  const { w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const labyrinthByType = usePveStore((s) => s.labyrinthByType);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureLabyrinthByType = usePveStore((s) => s.ensureLabyrinthByType);

  const [questType, setQuestType] = useState<LabyrinthQuestType>(3); // Default: Boss
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (dbStatus === 'ready') {
      void ensureLabyrinthByType(questType);
    }
  }, [dbStatus, questType, ensureLabyrinthByType]);

  const waves = labyrinthByType[questType];

  const filtered = useMemo(() => {
    if (!waves) return [];
    const q = query.trim().toLowerCase();
    if (!q) return waves;
    return waves.filter(
      (entry) =>
        entry.questName.toLowerCase().includes(q) ||
        String(entry.waveGroupId).includes(q) ||
        entry.enemies.some((e) => e.name.toLowerCase().includes(q)),
    );
  }, [waves, query]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoading = !waves && loadingKey === `lab-${questType}`;

  const tabs: { type: LabyrinthQuestType; label: string }[] = [
    { type: 3, label: w.labyrinthBoss },
    { type: 4, label: w.labyrinthHell },
    { type: 2, label: w.labyrinthExtreme },
    { type: 1, label: w.labyrinthNormal },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <Compass className="h-6 w-6 text-emerald-500" />
          {w.navLabyrinth}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {waves ? `${filtered.length} / ${waves.length}` : w.loadingPve}
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.type}
            type="button"
            onClick={() => setQuestType(tab.type)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              questType === tab.type
                ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={w.searchPlaceholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          <span>{w.loadingPve}</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-500 dark:border-slate-700">
          {w.noPveData}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((entry) => {
            const lead = entry.enemies[0];
            if (!lead) return null;
            const defSummary = getEffectiveDefSummary(lead);
            const enemyIdsParam = entry.enemies.map((e) => e.enemyId).join(',');

            return (
              <NavLink
                key={`${entry.questType}-${entry.waveGroupId}`}
                to={`/enemy?ids=${enemyIdsParam}&title=${encodeURIComponent(`${w.navLabyrinth} · ${lead.name}`)}`}
                className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
              >
                <div className="flex items-start gap-3">
                  <IconImg
                    src={getEnemyIconUrl(lead.prefabId, imageCdnBase)}
                    alt={lead.name}
                    className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        #{entry.waveGroupId}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                        <Clock className="h-2.5 w-2.5" />
                        {entry.limitTime}s
                      </span>
                      {entry.questCount > 1 && (
                        <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 tabular-nums dark:bg-emerald-500/20 dark:text-emerald-300">
                          {w.waveRepeatsLabel.replace('{n}', String(entry.questCount))}
                        </span>
                      )}
                      {defSummary.isMultiTarget && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                          <Layers className="h-2.5 w-2.5" />
                          {lead.parts.length} {w.partsCount}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                      {lead.name}
                      {entry.enemies.length > 1 ? ` (+${entry.enemies.length - 1})` : ''}
                    </h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Lv.{lead.level} · {entry.questName}
                    </div>
                  </div>
                </div>

                {entry.enemies.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {entry.enemies.map((e, i) => (
                      <IconImg
                        key={`${e.enemyId}-${i}`}
                        src={getEnemyIconUrl(e.prefabId, imageCdnBase)}
                        alt={e.name}
                        className="h-8 w-8 rounded-lg border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                      />
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-emerald-50/80 px-2.5 py-1.5 dark:bg-emerald-500/10">
                    <div className="text-[10px] text-emerald-700 dark:text-emerald-300">HP</div>
                    <div className="font-bold text-emerald-900 tabular-nums dark:text-emerald-100">
                      {formatCompactHp(lead.property.hp)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/70">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <Shield className="h-2.5 w-2.5 text-sky-500" />
                      DEF
                    </div>
                    <div className="truncate font-bold text-slate-900 tabular-nums dark:text-white" title={defSummary.pDefText}>
                      {defSummary.pDefText}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/70">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <Shield className="h-2.5 w-2.5 text-violet-500" />
                      MDEF
                    </div>
                    <div className="truncate font-bold text-slate-900 tabular-nums dark:text-white" title={defSummary.mDefText}>
                      {defSummary.mDefText}
                    </div>
                  </div>
                </div>

                <ElementalWeaknessBadges weakness={lead.talentWeakness} compact />
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
