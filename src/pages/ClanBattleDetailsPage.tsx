import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Layers, Loader2, Lock, Shield, Swords } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { ElementalWeaknessBadges } from '../components/ElementalWeaknessBadges';
import { IconImg } from '../components/IconImg';
import { formatDateShort } from '../domain/CalendarBuilder';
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

function formatLapBadge(lapFrom: number, lapTo: number, lapLabel: string): string {
  if (lapFrom < 0) return 'Special / Training';
  if (lapTo === -1) return `${lapLabel} ${lapFrom}+`;
  if (lapFrom === lapTo) return `${lapLabel} ${lapFrom}`;
  return `${lapLabel} ${lapFrom}–${lapTo}`;
}

export function ClanBattleDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const clanBattleId = Number(id);
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const periods = usePveStore((s) => s.clanBattlePeriods);
  const phasesById = usePveStore((s) => s.clanBattlePhasesById);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const ensureClanBattlePhases = usePveStore((s) => s.ensureClanBattlePhases);
  const ensureClanBattlePeriods = usePveStore((s) => s.ensureClanBattlePeriods);
  const limitClanBattleNum = useSettingsStore((s) => s.limitClanBattleNum);

  const [activePhase, setActivePhase] = useState<number | null>(null);

  useEffect(() => {
    if (dbStatus !== 'ready' || !Number.isFinite(clanBattleId) || clanBattleId <= 0) return;
    if (!periods) {
      void ensureClanBattlePeriods(limitClanBattleNum);
    }
    void ensureClanBattlePhases(clanBattleId).then((loaded) => {
      if (loaded.length > 0) {
        setActivePhase((prev) =>
          prev !== null && loaded.some((p) => p.phase === prev) ? prev : loaded[0].phase,
        );
      }
    });
  }, [dbStatus, clanBattleId, periods, ensureClanBattlePeriods, ensureClanBattlePhases, limitClanBattleNum]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const period = periods?.find((p) => p.clanBattleId === clanBattleId);
  const phases = phasesById[clanBattleId];
  const isLoading = !phases && loadingKey === `cb-${clanBattleId}`;
  const currentPhase = phases?.find((p) => p.phase === activePhase) ?? phases?.[0] ?? null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <NavLink
            to="/clan-battle"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {w.backToList}
          </NavLink>
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <Swords className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              {t('title_clan_battle')} #{clanBattleId}
            </h1>
            {period && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <CalendarDays className="h-3.5 w-3.5" />
                <span>
                  {formatDateShort(period.startTime, period.startTimeStr)} —{' '}
                  {formatDateShort(period.endTime, period.endTimeStr)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          <span>{w.loadingPve}</span>
        </div>
      ) : !phases || phases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-500 dark:border-slate-700">
          {w.noPveData}
        </div>
      ) : (
        <>
          {/* Phase Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {phases.map((ph) => {
              const selected = currentPhase?.phase === ph.phase;
              return (
                <button
                  key={`${ph.phase}-${ph.lapFrom}`}
                  type="button"
                  onClick={() => setActivePhase(ph.phase)}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <span>
                    {w.phaseLabel} {ph.phase}
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                      selected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {formatLapBadge(ph.lapFrom, ph.lapTo, w.lapRange)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Boss Cards */}
          {currentPhase && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {currentPhase.bosses.map((entry) => {
                const { enemy } = entry;
                const defSummary = getEffectiveDefSummary(enemy);
                const waveIds = entry.allWaveEnemies.map((e) => e.enemyId).join(',');
                const enemyLink = `/enemy?ids=${waveIds}&title=${encodeURIComponent(
                  `${t('title_clan_battle')} #${clanBattleId} · ${w.phaseLabel} ${currentPhase.phase} · ${enemy.name}`,
                )}`;
                const isHighHp = enemy.property.hp > 2_147_483_647;

                return (
                  <NavLink
                    key={`${currentPhase.phase}-${entry.order}-${enemy.enemyId}`}
                    to={enemyLink}
                    className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
                  >
                    {/* Title row */}
                    <div className="flex items-start gap-3">
                      <IconImg
                        src={getEnemyIconUrl(enemy.prefabId, imageCdnBase)}
                        alt={enemy.name}
                        className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-slate-700">
                            {w.bossOrderLabel} {entry.order}
                          </span>
                          <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 tabular-nums dark:bg-amber-500/20 dark:text-amber-300">
                            {w.scoreMultiplier} ×{entry.scoreCoefficient}
                          </span>
                          {defSummary.isMultiTarget && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                              <Layers className="h-3 w-3" />
                              {w.multiTargetBadge} ({enemy.parts.length} {w.partsCount})
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1 truncate text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                          {enemy.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          <span>Lv.{enemy.level}</span>
                          <span className="font-mono text-[10px] opacity-70">ID: {enemy.enemyId}</span>
                        </div>
                      </div>
                    </div>

                    {/* HP Box (64-bit safe!) */}
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50/80 px-3 py-2 dark:bg-emerald-500/10">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        {t('text_hp').trim()}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-emerald-900 tabular-nums dark:text-emerald-100">
                          {formatLargeNumber(enemy.property.hp)}
                        </span>
                        {enemy.property.hp >= 1_000_000 && (
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                              isHighHp
                                ? 'bg-emerald-200/80 text-emerald-900 dark:bg-emerald-500/30 dark:text-emerald-200'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            }`}
                          >
                            {formatCompactHp(enemy.property.hp)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Accurate P.DEF / M.DEF (fixed multi-target parts!) */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/70">
                        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <Shield className="h-3 w-3 text-sky-500" />
                          <span>{t('text_physical_def').trim()}</span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5 text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                          <span>{defSummary.pDefText}</span>
                          {enemy.unDebuffableDef > 0 && (
                            <span
                              className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 py-0.2 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                              title={`${w.unDebuffableDefLabel}: +${formatLargeNumber(enemy.unDebuffableDef)}`}
                            >
                              <Lock className="h-2.5 w-2.5" />+{formatLargeNumber(enemy.unDebuffableDef)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/70">
                        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <Shield className="h-3 w-3 text-violet-500" />
                          <span>{t('text_magical_def').trim()}</span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5 text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                          <span>{defSummary.mDefText}</span>
                          {enemy.unDebuffableMagicDef > 0 && (
                            <span
                              className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 py-0.2 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                              title={`${w.unDebuffableMagicDefLabel}: +${formatLargeNumber(enemy.unDebuffableMagicDef)}`}
                            >
                              <Lock className="h-2.5 w-2.5" />+{formatLargeNumber(enemy.unDebuffableMagicDef)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Elemental Weakness Badges */}
                    <ElementalWeaknessBadges weakness={enemy.talentWeakness} compact />

                    {/* Multi-target per-part sub-pills */}
                    {defSummary.isMultiTarget && (
                      <div className="flex flex-wrap gap-1.5">
                        {defSummary.partBreakdown.map((p) => (
                          <span
                            key={p.partIndex}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50/70 px-2 py-0.5 text-[10px] font-semibold text-violet-800 tabular-nums dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300"
                          >
                            <span>{p.label}:</span>
                            <span>
                              DEF {formatLargeNumber(p.def)} / MDEF {formatLargeNumber(p.magicDef)}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </NavLink>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
