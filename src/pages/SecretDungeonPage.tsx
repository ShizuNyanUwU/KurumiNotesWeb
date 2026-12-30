import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { CalendarDays, Layers, Loader2, Lock, Shield, Skull } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { ElementalWeaknessBadges } from '../components/ElementalWeaknessBadges';
import { IconImg } from '../components/IconImg';
import { formatDateShort } from '../domain/CalendarBuilder';
import {
  formatCompactHp,
  getEffectiveDefSummary,
  getEnemyIconUrl,
} from '../domain/Enemy';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { usePveStore } from '../store/pveStore';
import { useSettingsStore } from '../store/settingsStore';

export function SecretDungeonPage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const schedules = usePveStore((s) => s.secretDungeons);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureSecretDungeons = usePveStore((s) => s.ensureSecretDungeons);

  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void ensureSecretDungeons();
    }
  }, [dbStatus, ensureSecretDungeons]);

  useEffect(() => {
    if (schedules && schedules.length > 0 && selectedAreaId === null) {
      setSelectedAreaId(schedules[0].dungeonAreaId);
    }
  }, [schedules, selectedAreaId]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoading = loadingKey === 'secret-dungeons' && !schedules;
  const active =
    schedules?.find((s) => s.dungeonAreaId === selectedAreaId) ?? schedules?.[0] ?? null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <Skull className="h-6 w-6 text-rose-500" />
          {t('title_secret_dungeon')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {schedules ? `${schedules.length} schedules` : w.loadingPve}
        </p>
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
      ) : !schedules || schedules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-500 dark:border-slate-700">
          {w.noPveData}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
          {/* Schedule Selector */}
          <div className="space-y-2 max-h-[72vh] overflow-y-auto pr-1">
            {schedules.map((sched) => {
              const selected = active?.dungeonAreaId === sched.dungeonAreaId;
              return (
                <button
                  key={sched.dungeonAreaId}
                  type="button"
                  onClick={() => setSelectedAreaId(sched.dungeonAreaId)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-500/15'
                      : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      #{sched.dungeonAreaId}
                    </span>
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {sched.floors.length} floors
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <CalendarDays className="h-3 w-3" />
                    <span>
                      {formatDateShort(sched.startTime, sched.startTimeStr)} —{' '}
                      {formatDateShort(sched.endTime, sched.endTimeStr)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Floors List */}
          <div className="space-y-2.5">
            {active && active.floors.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-500 dark:border-slate-700">
                {w.noPveData}
              </div>
            )}
            {active?.floors.map((floor) => {
              const lead = floor.enemies[0];
              const defSummary = getEffectiveDefSummary(lead);
              const waveIds = floor.enemies.map((e) => e.enemyId).join(',');
              const title = `${t('title_secret_dungeon')} #${floor.dungeonAreaId} · ${w.difficultyLabel} ${floor.difficulty} - ${w.floorLabel} ${floor.floorNum}`;
              return (
                <NavLink
                  key={`${floor.questId}-${floor.waveGroupId}`}
                  to={`/enemy?ids=${waveIds}&title=${encodeURIComponent(title)}`}
                  className="group flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
                >
                  <div className="flex items-center gap-2">
                    <IconImg
                      src={getEnemyIconUrl(lead.prefabId, imageCdnBase)}
                      alt={lead.name}
                      className="h-12 w-12 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                        {w.difficultyLabel} {floor.difficulty}
                      </span>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {w.floorLabel} {floor.floorNum}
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
                      {floor.enemies.length > 1 ? ` (+${floor.enemies.length - 1})` : ''}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      Lv.{lead.level} · HP {formatCompactHp(lead.property.hp)}
                    </div>
                    {lead.talentWeakness && (
                      <div className="mt-1">
                        <ElementalWeaknessBadges weakness={lead.talentWeakness} compact />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs tabular-nums">
                    <div className="rounded-lg bg-slate-50 px-2.5 py-1 dark:bg-slate-800/70">
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <Shield className="h-2.5 w-2.5 text-sky-500" />
                        DEF
                      </span>
                      <div className="flex flex-wrap items-baseline gap-1 font-bold text-slate-900 tabular-nums dark:text-white">
                        <span>{defSummary.pDefText}</span>
                        {lead.unDebuffableDef > 0 && (
                          <span
                            className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                            title={`${w.unDebuffableDefLabel}: +${lead.unDebuffableDef.toLocaleString('en-US')}`}
                          >
                            <Lock className="h-2.5 w-2.5" />+{lead.unDebuffableDef.toLocaleString('en-US')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-2.5 py-1 dark:bg-slate-800/70">
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <Shield className="h-2.5 w-2.5 text-violet-500" />
                        MDEF
                      </span>
                      <div className="flex flex-wrap items-baseline gap-1 font-bold text-slate-900 tabular-nums dark:text-white">
                        <span>{defSummary.mDefText}</span>
                        {lead.unDebuffableMagicDef > 0 && (
                          <span
                            className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                            title={`${w.unDebuffableMagicDefLabel}: +${lead.unDebuffableMagicDef.toLocaleString('en-US')}`}
                          >
                            <Lock className="h-2.5 w-2.5" />+{lead.unDebuffableMagicDef.toLocaleString('en-US')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </NavLink>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
