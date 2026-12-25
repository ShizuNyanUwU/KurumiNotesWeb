import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { CalendarDays, Layers, Loader2, Search, Shield, Sparkles } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { loadEnemiesByIds } from '../db/queries/pve';
import { formatDateShort } from '../domain/CalendarBuilder';
import {
  formatCompactHp,
  getEffectiveDefSummary,
  getEnemyIconUrl,
  type Enemy,
} from '../domain/Enemy';
import type { HatsuneBattleWave } from '../domain/PveModes';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { usePveStore } from '../store/pveStore';
import { useSettingsStore } from '../store/settingsStore';

export function HatsunePage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const events = usePveStore((s) => s.hatsuneEvents);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureHatsuneEvents = usePveStore((s) => s.ensureHatsuneEvents);

  const [query, setQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [loadedWaves, setLoadedWaves] = useState<Record<number, HatsuneBattleWave[]>>({});
  const [loadingEventId, setLoadingEventId] = useState<number | null>(null);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void ensureHatsuneEvents();
    }
  }, [dbStatus, ensureHatsuneEvents]);

  const filtered = useMemo(() => {
    if (!events) return [];
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) => ev.title.toLowerCase().includes(q) || String(ev.eventId).includes(q),
    );
  }, [events, query]);

  const selectedEvent = useMemo(() => {
    if (!events) return null;
    if (selectedEventId !== null) {
      return events.find((e) => e.eventId === selectedEventId) ?? null;
    }
    return filtered[0] ?? null;
  }, [events, selectedEventId, filtered]);

  // Lazy-load full boss wave details for the selected Hatsune event
  useEffect(() => {
    if (dbStatus !== 'ready' || !selectedEvent) return;
    const evId = selectedEvent.eventId;
    if (loadedWaves[evId]) return;
    if (selectedEvent.waveRefs.length === 0) {
      setLoadedWaves((prev) => ({ ...prev, [evId]: [] }));
      return;
    }

    let cancelled = false;
    setLoadingEventId(evId);
    const enemyIds = selectedEvent.waveRefs.flatMap((r) => r.enemyIds);
    loadEnemiesByIds(enemyIds)
      .then((map) => {
        if (cancelled) return;
        const waves: HatsuneBattleWave[] = selectedEvent.waveRefs
          .map((ref) => ({
            label: ref.label,
            isSpecial: ref.isSpecial,
            difficulty: ref.difficulty,
            mode: ref.mode,
            recommendedLevel: ref.recommendedLevel,
            waveGroupId: ref.waveGroupId,
            enemies: ref.enemyIds
              .map((id) => map.get(id))
              .filter((e): e is Enemy => Boolean(e)),
          }))
          .filter((wv) => wv.enemies.length > 0);
        setLoadedWaves((prev) => ({ ...prev, [evId]: waves }));
      })
      .finally(() => {
        if (!cancelled) setLoadingEventId((cur) => (cur === evId ? null : cur));
      });

    return () => {
      cancelled = true;
    };
  }, [dbStatus, selectedEvent, loadedWaves]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoading = loadingKey === 'hatsune' && !events;
  const activeWaves = selectedEvent ? loadedWaves[selectedEvent.eventId] : undefined;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <Sparkles className="h-6 w-6 text-amber-500" />
          {t('title_hatsune_stage')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {events ? `${filtered.length} / ${events.length} events` : w.loadingPve}
        </p>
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
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
          {/* Event List */}
          <div className="space-y-2 max-h-[72vh] overflow-y-auto pr-1">
            {filtered.map((ev) => {
              const selected = selectedEvent?.eventId === ev.eventId;
              return (
                <button
                  key={ev.eventId}
                  type="button"
                  onClick={() => setSelectedEventId(ev.eventId)}
                  className={`w-full flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-500/15'
                      : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <IconImg
                    src={ev.iconPrefabId > 0 ? getEnemyIconUrl(ev.iconPrefabId, imageCdnBase) : ''}
                    alt={ev.title}
                    className="h-11 w-11 shrink-0 rounded-lg bg-slate-100 object-cover dark:bg-slate-800"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {ev.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono text-[10px]">#{ev.eventId}</span>
                      <span>·</span>
                      <span>{formatDateShort(ev.startTime, ev.startTimeStr)}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Event Boss Waves */}
          <div className="space-y-3">
            {selectedEvent && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedEvent.title}
                </h2>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>
                    {formatDateShort(selectedEvent.startTime, selectedEvent.startTimeStr)} —{' '}
                    {formatDateShort(selectedEvent.endTime, selectedEvent.endTimeStr)}
                  </span>
                </div>
              </div>
            )}

            {loadingEventId === selectedEvent?.eventId || !activeWaves ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
                <span>{w.loadingPve}</span>
              </div>
            ) : activeWaves.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
                {w.noPveData}
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeWaves.map((wv) => {
                  const lead = wv.enemies[0];
                  const defSummary = getEffectiveDefSummary(lead);
                  const waveIds = wv.enemies.map((e) => e.enemyId).join(',');
                  const title = `${selectedEvent?.title ?? ''} · ${wv.label}`;
                  return (
                    <NavLink
                      key={`${wv.waveGroupId}-${wv.label}`}
                      to={`/enemy?ids=${waveIds}&title=${encodeURIComponent(title)}`}
                      className="group flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
                    >
                      <IconImg
                        src={getEnemyIconUrl(lead.prefabId, imageCdnBase)}
                        alt={lead.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                              wv.isSpecial
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                            }`}
                          >
                            {wv.label}
                          </span>
                          {defSummary.isMultiTarget && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                              <Layers className="h-3 w-3" />
                              {lead.parts.length} {w.partsCount}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                          {lead.name}
                          {wv.enemies.length > 1 ? ` (+${wv.enemies.length - 1})` : ''}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          Lv.{lead.level} · HP {formatCompactHp(lead.property.hp)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs tabular-nums">
                        <div className="rounded-lg bg-slate-50 px-2.5 py-1 dark:bg-slate-800/70">
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                            <Shield className="h-2.5 w-2.5 text-sky-500" />
                            DEF
                          </span>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {defSummary.pDefText}
                          </div>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-2.5 py-1 dark:bg-slate-800/70">
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                            <Shield className="h-2.5 w-2.5 text-violet-500" />
                            MDEF
                          </span>
                          <div className="font-bold text-slate-900 dark:text-white">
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
        </div>
      )}
    </div>
  );
}
