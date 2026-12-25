import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { CalendarDays, ChevronRight, Loader2, Search, Swords } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { formatDateShort } from '../domain/CalendarBuilder';
import { getEnemyIconUrl } from '../domain/Enemy';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { usePveStore } from '../store/pveStore';
import { useSettingsStore } from '../store/settingsStore';

export function ClanBattlePage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const limitClanBattleNum = useSettingsStore((s) => s.limitClanBattleNum);
  const setLimitClanBattleNum = useSettingsStore((s) => s.setLimitClanBattleNum);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const periods = usePveStore((s) => s.clanBattlePeriods);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureClanBattlePeriods = usePveStore((s) => s.ensureClanBattlePeriods);

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (dbStatus === 'ready') {
      void ensureClanBattlePeriods(limitClanBattleNum);
    }
  }, [dbStatus, limitClanBattleNum, ensureClanBattlePeriods]);

  const filtered = useMemo(() => {
    if (!periods) return [];
    const q = query.trim().toLowerCase();
    if (!q) return periods;
    return periods.filter((p) => {
      if (String(p.clanBattleId).includes(q)) return true;
      if (p.startTimeStr.toLowerCase().includes(q)) return true;
      if (p.previewBosses.some((b) => b.name.toLowerCase().includes(q))) return true;
      return false;
    });
  }, [periods, query]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoading = loadingKey === 'cb-periods' && !periods;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            <Swords className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            {t('title_clan_battle')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {periods ? `${filtered.length} / ${periods.length} seasons` : w.loadingPve}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLimitClanBattleNum(!limitClanBattleNum)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            limitClanBattleNum
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          {limitClanBattleNum ? w.showAllPeriods : w.limitPeriodsBtn}
        </button>
      </div>

      {/* Search */}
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
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filtered.map((period) => {
            const monthLabel = period.startTime
              ? period.startTime.toLocaleDateString(undefined, { year: 'numeric', month: 'short' })
              : period.startTimeStr.slice(0, 7);
            return (
              <NavLink
                key={period.clanBattleId}
                to={`/clan-battle/${period.clanBattleId}`}
                className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700 tabular-nums dark:bg-indigo-500/20 dark:text-indigo-300">
                        #{period.clanBattleId}
                      </span>
                      <span className="text-base font-bold text-slate-900 dark:text-white">
                        {monthLabel}
                      </span>
                      {period.phaseCount > 0 && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {period.phaseCount} {w.phaseLabel}s
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <CalendarDays className="h-3.5 w-3.5" />
                      <span>
                        {formatDateShort(period.startTime, period.startTimeStr)} —{' '}
                        {formatDateShort(period.endTime, period.endTimeStr)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                </div>

                {period.previewBosses.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {period.previewBosses.slice(0, 5).map((b, idx) => (
                      <div key={`${period.clanBattleId}-${b.enemyId}-${idx}`} className="flex flex-col items-center gap-1">
                        <IconImg
                          src={getEnemyIconUrl(b.prefabId, imageCdnBase)}
                          alt={b.name}
                          className="h-11 w-11 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                        />
                        <span className="max-w-full truncate text-[10px] font-medium text-slate-600 dark:text-slate-400">
                          {b.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
