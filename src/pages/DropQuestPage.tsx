import { useEffect, useMemo, useState } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { getEquipmentIconUrl } from '../db/constants';
import { solveDropQuests, type SolvedQuestEntry } from '../domain/DropSolver';
import { getCraftItemName } from '../domain/EquipmentCraft';
import { itemMatchesDrop, type QuestType } from '../domain/Quest';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useQuestStore } from '../store/questStore';
import { useSettingsStore } from '../store/settingsStore';

function QuestBadge({ type, label }: { type: QuestType; label: string }) {
  const cls =
    type === 'hard'
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
      : type === 'veryHard'
        ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
        : 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300';
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${cls}`}>{label}</span>;
}

export function DropQuestPage() {
  const { w } = useI18n();
  const [searchParams] = useSearchParams();

  const dbStatus = useDbStore((s) => s.status);
  const dbInfo = useDbStore((s) => s.info);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const lastEquipmentIds = useSettingsStore((s) => s.lastEquipmentIds);

  const equipmentMap = useCharaStore((s) => s.equipmentMap);
  const equipmentPieces = useCharaStore((s) => s.equipmentPieces);

  const quests = useQuestStore((s) => s.quests);
  const questLoading = useQuestStore((s) => s.loading);
  const questError = useQuestStore((s) => s.error);
  const ensureLoaded = useQuestStore((s) => s.ensureLoaded);

  const [enabledTypes, setEnabledTypes] = useState<Set<QuestType>>(
    () => new Set<QuestType>(['normal', 'hard', 'veryHard']),
  );

  useEffect(() => {
    if (dbStatus === 'ready' && dbInfo) {
      const key = `${dbInfo.server}:${dbInfo.version}:${dbInfo.updatedAt}`;
      void ensureLoaded(key);
    }
  }, [dbStatus, dbInfo, ensureLoaded]);

  const selectedIds = useMemo(() => {
    const param = searchParams.get('ids');
    if (param) {
      return param
        .split(',')
        .map((x) => Number(x.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
    }
    return lastEquipmentIds;
  }, [searchParams, lastEquipmentIds]);

  const solved = useMemo(
    () => solveDropQuests(quests, selectedIds, enabledTypes),
    [quests, selectedIds, enabledTypes],
  );

  if (dbStatus !== 'ready') return <DbSetupView />;

  if (questLoading && quests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingQuests}</span>
      </div>
    );
  }

  if (questError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
        {questError}
      </div>
    );
  }

  const toggleType = (qt: QuestType) => {
    setEnabledTypes((prev) => {
      const next = new Set(prev);
      if (next.has(qt)) {
        if (next.size > 1) next.delete(qt);
      } else {
        next.add(qt);
      }
      return next;
    });
  };

  const typeLabel = (qt: QuestType) =>
    qt === 'normal' ? w.questNormal : qt === 'hard' ? w.questHard : w.questVeryHard;

  const renderGroup = (title: string, entries: SolvedQuestEntry[], accent: string) => {
    if (entries.length === 0) return null;
    return (
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <h2 className={`text-sm font-bold ${accent}`}>{title}</h2>
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 tabular-nums">
            {entries.length}
          </span>
        </div>
        <div className="space-y-2">
          {entries.slice(0, 120).map(({ quest, matchedIds, totalOdds }) => (
            <div
              key={quest.questId}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <QuestBadge type={quest.questType} label={typeLabel(quest.questType)} />
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {quest.questName}
                  </span>
                  {quest.stamina > 0 && (
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {w.staminaLabel}: {quest.stamina}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs tabular-nums">
                  {selectedIds.length > 1 && (
                    <span className="text-slate-500">
                      {matchedIds.length}/{selectedIds.length}
                    </span>
                  )}
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-0.5 font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    {w.totalOddsLabel}: {totalOdds}%
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {quest.dropList.map((drop, idx) => {
                  const isMatch = selectedIds.some((id) => itemMatchesDrop(id, drop.rewardId));
                  const name = getCraftItemName(drop.rewardId, equipmentMap, equipmentPieces);
                  return (
                    <div
                      key={`${quest.questId}-${drop.rewardId}-${idx}`}
                      title={`${name} — ${drop.odds}%`}
                      className={`relative flex flex-col items-center rounded-lg border p-1 transition ${
                        isMatch
                          ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-400/50 dark:bg-amber-500/15'
                          : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60 opacity-85'
                      }`}
                    >
                      <IconImg
                        src={getEquipmentIconUrl(drop.rewardId, imageCdnBase)}
                        alt={name}
                        className="h-10 w-10 rounded-md"
                      />
                      <span
                        className={`mt-0.5 text-[10px] font-bold tabular-nums ${
                          isMatch
                            ? 'text-amber-800 dark:text-amber-300'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {drop.odds}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const totalCount =
    solved.andQuests.length + solved.andOrQuests.length + solved.orQuests.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <NavLink
          to="/drop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {w.backToList}
        </NavLink>

        {/* Quest Type Filters */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs dark:border-slate-800 dark:bg-slate-900">
          {(['normal', 'hard', 'veryHard'] as QuestType[]).map((qt) => {
            const active = enabledTypes.has(qt);
            return (
              <button
                key={qt}
                type="button"
                onClick={() => toggleType(qt)}
                className={`rounded-lg px-3 py-1 font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {typeLabel(qt)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Items Header */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          {selectedIds.map((id) => {
            const name = getCraftItemName(id, equipmentMap, equipmentPieces);
            return (
              <div
                key={id}
                className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50/70 px-2 py-1 text-xs font-medium dark:border-amber-500/40 dark:bg-amber-500/10"
              >
                <IconImg
                  src={getEquipmentIconUrl(id, imageCdnBase)}
                  alt={name}
                  className="h-6 w-6 rounded"
                />
                <span className="max-w-[140px] truncate">{name}</span>
              </div>
            );
          })}
        </div>
      )}

      {selectedIds.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          {w.noSelectedItems}
        </div>
      ) : totalCount === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          {w.noDropsFound}
        </div>
      ) : (
        <div className="space-y-6">
          {renderGroup(w.groupAndTitle, solved.andQuests, 'text-emerald-600 dark:text-emerald-400')}
          {renderGroup(w.groupAndOrTitle, solved.andOrQuests, 'text-amber-600 dark:text-amber-400')}
          {renderGroup(w.groupOrTitle, solved.orQuests, 'text-sky-600 dark:text-sky-400')}
        </div>
      )}
    </div>
  );
}
