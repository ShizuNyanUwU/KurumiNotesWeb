import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Flame, Layers, Loader2, Search, Shield } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import {
  formatCompactHp,
  formatLargeNumber,
  getEffectiveDefSummary,
  getEnemyIconUrl,
} from '../domain/Enemy';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { usePveStore } from '../store/pveStore';
import { useSettingsStore } from '../store/settingsStore';

type SpSourceFilter = 'all' | 'sre' | 'legion' | 'kaiser';

export function SpEventPage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const entries = usePveStore((s) => s.spEvents);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureSpEvents = usePveStore((s) => s.ensureSpEvents);

  const [sourceFilter, setSourceFilter] = useState<SpSourceFilter>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (dbStatus === 'ready') {
      void ensureSpEvents();
    }
  }, [dbStatus, ensureSpEvents]);

  const availableSources = useMemo(() => {
    if (!entries) return [] as ('sre' | 'legion' | 'kaiser')[];
    const set = new Set<'sre' | 'legion' | 'kaiser'>();
    for (const e of entries) set.add(e.source);
    return (['sre', 'legion', 'kaiser'] as const).filter((s) => set.has(s));
  }, [entries]);

  const filtered = useMemo(() => {
    if (!entries) return [];
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (sourceFilter !== 'all' && e.source !== sourceFilter) return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q) || e.enemies.some((en) => en.name.toLowerCase().includes(q));
    });
  }, [entries, sourceFilter, query]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoading = loadingKey === 'sp-events' && !entries;

  const sourceLabel = (s: 'sre' | 'legion' | 'kaiser') =>
    s === 'sre' ? w.spEventSre : s === 'legion' ? w.spEventLegion : w.spEventKaiser;

  const sourceBadge = (s: 'sre' | 'legion' | 'kaiser') =>
    s === 'sre'
      ? 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300'
      : s === 'legion'
        ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
        : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300';

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <Flame className="h-6 w-6 text-orange-500" />
          {t('title_sp_event')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {entries ? `${filtered.length} / ${entries.length}` : w.loadingPve}
        </p>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {availableSources.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                sourceFilter === 'all'
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {w.allFilter}
            </button>
            {availableSources.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  sourceFilter === src
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {sourceLabel(src)}
              </button>
            ))}
          </div>
        )}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={w.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900"
          />
        </div>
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
          {filtered.map((entry, idx) => {
            const lead = entry.enemies[0];
            const defSummary = getEffectiveDefSummary(lead);
            const waveIds = entry.enemies.map((e) => e.enemyId).join(',');
            return (
              <NavLink
                key={`${entry.source}-${entry.waveGroupId}-${idx}`}
                to={`/enemy?ids=${waveIds}&title=${encodeURIComponent(entry.name)}`}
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
                      <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${sourceBadge(entry.source)}`}>
                        {sourceLabel(entry.source)}
                      </span>
                      {defSummary.isMultiTarget && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                          <Layers className="h-3 w-3" />
                          {lead.parts.length} {w.partsCount}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                      {entry.name}
                    </h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {lead.name} · Lv.{lead.level}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-emerald-50/80 px-2.5 py-1.5 dark:bg-emerald-500/10">
                    <div className="text-[10px] text-emerald-700 dark:text-emerald-300">HP</div>
                    <div
                      className="font-bold text-emerald-900 tabular-nums dark:text-emerald-100"
                      title={formatLargeNumber(lead.property.hp)}
                    >
                      {formatCompactHp(lead.property.hp)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/70">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <Shield className="h-2.5 w-2.5 text-sky-500" />
                      DEF
                    </div>
                    <div className="truncate font-bold text-slate-900 tabular-nums dark:text-white">
                      {defSummary.pDefText}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/70">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <Shield className="h-2.5 w-2.5 text-violet-500" />
                      MDEF
                    </div>
                    <div className="truncate font-bold text-slate-900 tabular-nums dark:text-white">
                      {defSummary.mDefText}
                    </div>
                  </div>
                </div>
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
