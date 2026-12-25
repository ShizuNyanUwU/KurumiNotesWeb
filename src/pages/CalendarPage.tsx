import { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
} from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import {
  EVENT_TYPE_COLORS,
  classifyEvents,
  formatCountdown,
  formatDateTimeFull,
  getEventTypeLabel,
  getEventsForDate,
  getEventsForMonth,
  toDateKey,
  type CalendarEvent,
  type CalendarEventType,
} from '../domain/CalendarBuilder';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { usePveStore } from '../store/pveStore';

const ALL_EVENT_TYPES: CalendarEventType[] = [
  'campaign',
  'hatsune',
  'clan_battle',
  'tower',
  'gacha',
  'secret_dungeon',
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function buildMonthGrid(year: number, monthIndex: number): { date: Date; inMonth: boolean }[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  // Convert Sun=0..Sat=6 -> Mon=0..Sun=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: { date: Date; inMonth: boolean }[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - startOffset + 1;
    const d = new Date(year, monthIndex, dayNum);
    cells.push({ date: d, inMonth: d.getMonth() === monthIndex });
  }
  return cells;
}

export function CalendarPage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);

  const events = usePveStore((s) => s.calendarEvents);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureCalendarEvents = usePveStore((s) => s.ensureCalendarEvents);

  const [now, setNow] = useState(() => new Date());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey(new Date()));
  const [enabledTypes, setEnabledTypes] = useState<Set<CalendarEventType>>(
    () => new Set(ALL_EVENT_TYPES),
  );

  useEffect(() => {
    if (dbStatus === 'ready') {
      void ensureCalendarEvents();
    }
  }, [dbStatus, ensureCalendarEvents]);

  // Real-time 1s tick for countdown timers
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredEvents = useMemo(() => {
    if (!events) return [] as CalendarEvent[];
    return events.filter((e) => enabledTypes.has(e.type));
  }, [events, enabledTypes]);

  const classified = useMemo(() => classifyEvents(filteredEvents, now), [filteredEvents, now]);

  const monthMap = useMemo(
    () => getEventsForMonth(filteredEvents, viewYear, viewMonth),
    [filteredEvents, viewYear, viewMonth],
  );

  const gridCells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const selectedDayEvents = useMemo(
    () => getEventsForDate(filteredEvents, selectedDateKey),
    [filteredEvents, selectedDateKey],
  );

  const todayKey = toDateKey(now);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoading = loadingKey === 'calendar' && !events;

  const toggleType = (type: CalendarEventType) => {
    setEnabledTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const d = new Date();
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDateKey(toDateKey(d));
  };

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
  });

  const selectedDateDisplay = `${selectedDateKey.slice(0, 4)}-${selectedDateKey.slice(4, 6)}-${selectedDateKey.slice(6, 8)}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            <CalendarIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            {t('title_calendar')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {events ? `${events.length} events · 05:00 reset rule` : w.loadingPve}
          </p>
        </div>
      </div>

      {/* Type Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {ALL_EVENT_TYPES.map((type) => {
          const active = enabledTypes.has(type);
          return (
            <button
              key={type}
              type="button"
              onClick={() => toggleType(type)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                active
                  ? 'border-transparent text-white shadow-2xs'
                  : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
              }`}
              style={active ? { backgroundColor: EVENT_TYPE_COLORS[type] } : undefined}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: active ? '#ffffff' : EVENT_TYPE_COLORS[type] }}
              />
              {getEventTypeLabel(type, w.calendarSecretDungeon)}
            </button>
          );
        })}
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
      ) : (
        <>
          {/* Ongoing & Upcoming Countdown Strip */}
          {(classified.ongoing.length > 0 || classified.upcoming.length > 0) && (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {classified.ongoing.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    {w.calendarOngoing} ({classified.ongoing.length})
                  </h2>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {classified.ongoing.slice(0, 12).map((ev) => (
                      <div
                        key={ev.uid}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-1.5 text-xs dark:bg-slate-800/70"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: ev.color }}
                          />
                          <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                            {ev.title}
                          </span>
                        </div>
                        <span className="shrink-0 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                          <Clock className="h-3 w-3" />
                          {formatCountdown(ev.endTime.getTime(), now.getTime())}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {classified.upcoming.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    {w.calendarUpcoming} ({classified.upcoming.length})
                  </h2>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {classified.upcoming.slice(0, 12).map((ev) => (
                      <div
                        key={ev.uid}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-1.5 text-xs dark:bg-slate-800/70"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: ev.color }}
                          />
                          <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                            {ev.title}
                          </span>
                        </div>
                        <span className="shrink-0 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-700 tabular-nums dark:text-amber-300">
                          <Clock className="h-3 w-3" />
                          {formatCountdown(ev.startTime.getTime(), now.getTime())}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* Long-running strip (e.g. permanent Luna Tower) */}
          {classified.longRunning.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-purple-200/70 bg-purple-50/50 px-3 py-2 text-xs dark:border-purple-500/30 dark:bg-purple-500/10">
              <span className="font-bold text-purple-700 dark:text-purple-300">
                {w.calendarLongRunning}:
              </span>
              {classified.longRunning.slice(0, 4).map((ev) => (
                <span
                  key={ev.uid}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ev.color }} />
                  {ev.title}
                </span>
              ))}
            </div>
          )}

          {/* Calendar Grid + Selected Day Panel */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
              {/* Month Toolbar */}
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{monthTitle}</h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrevMonth}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goToday}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {w.calendarToday}
                  </button>
                  <button
                    type="button"
                    onClick={goNextMonth}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {WEEKDAYS.map((wd) => (
                  <div key={wd} className="py-1">
                    {wd}
                  </div>
                ))}
              </div>

              {/* Day Cells */}
              <div className="grid grid-cols-7 gap-1">
                {gridCells.map(({ date, inMonth }) => {
                  const key = toDateKey(date);
                  const isToday = key === todayKey;
                  const isSelected = key === selectedDateKey;
                  const dayEvents = (monthMap.get(key) ?? []).filter((e) => e.isVisibleInGrid);
                  const hiddenCount = (monthMap.get(key)?.length ?? 0) - dayEvents.length;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDateKey(key)}
                      className={`min-h-[68px] sm:min-h-[84px] flex flex-col items-stretch rounded-xl border p-1 text-left transition ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:bg-indigo-500/15'
                          : isToday
                            ? 'border-emerald-400 bg-emerald-50/40 dark:border-emerald-500/60 dark:bg-emerald-500/10'
                            : inMonth
                              ? 'border-slate-100 bg-slate-50/40 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/30 dark:hover:border-slate-700'
                              : 'border-transparent opacity-35'
                      }`}
                    >
                      <div className="flex items-center justify-between px-0.5">
                        <span
                          className={`text-[11px] font-bold tabular-nums ${
                            isToday
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : isSelected
                                ? 'text-indigo-700 dark:text-indigo-300'
                                : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {date.getDate()}
                        </span>
                        {hiddenCount > 0 && (
                          <span className="text-[9px] text-slate-400 tabular-nums">
                            +{hiddenCount}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-col gap-0.5 overflow-hidden">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.uid}
                            className="truncate rounded px-1 py-0.2 text-[9px] font-semibold text-white leading-tight"
                            style={{ backgroundColor: ev.color }}
                            title={ev.title}
                          >
                            {ev.shortTitle}
                          </span>
                        ))}
                        {dayEvents.length > 3 && (
                          <span className="px-1 text-[9px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                            +{dayEvents.length - 3} more
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Day Detail Panel */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3 h-fit">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white tabular-nums">
                  {selectedDateDisplay}
                </h3>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300 tabular-nums">
                  {selectedDayEvents.length}
                </span>
              </div>

              {selectedDayEvents.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  {w.calendarNoEvents}
                </div>
              ) : (
                <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                  {selectedDayEvents.map((ev) => {
                    const activeNow = ev.startTime <= now && now <= ev.endTime;
                    const isFuture = ev.startTime > now;
                    return (
                      <div
                        key={ev.uid}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white"
                            style={{ backgroundColor: ev.color }}
                          >
                            {getEventTypeLabel(ev.type, w.calendarSecretDungeon)}
                          </span>
                          {activeNow && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                              {w.calendarOngoing}
                            </span>
                          )}
                          {isFuture && (
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                              {w.calendarUpcoming}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {ev.title}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatDateTimeFull(ev.startTime, ev.startTimeStr)} —{' '}
                          {formatDateTimeFull(ev.endTime, ev.endTimeStr)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
