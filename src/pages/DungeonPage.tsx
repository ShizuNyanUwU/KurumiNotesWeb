import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Castle, Layers, Loader2, Lock, Search, Shield } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { ElementalWeaknessBadges } from '../components/ElementalWeaknessBadges';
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

export function DungeonPage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const dungeons = usePveStore((s) => s.dungeons);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureDungeons = usePveStore((s) => s.ensureDungeons);

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (dbStatus === 'ready') {
      void ensureDungeons();
    }
  }, [dbStatus, ensureDungeons]);

  const filtered = useMemo(() => {
    if (!dungeons) return [];
    const q = query.trim().toLowerCase();
    if (!q) return dungeons;
    return dungeons.filter(
      (d) =>
        d.dungeonName.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.enemies.some((e) => e.name.toLowerCase().includes(q)),
    );
  }, [dungeons, query]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoading = loadingKey === 'dungeons' && !dungeons;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <Castle className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          {t('title_dungeon')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {dungeons ? `${filtered.length} / ${dungeons.length}` : w.loadingPve}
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
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((entry, idx) => {
            const lead = entry.enemies[0];
            const defSummary = getEffectiveDefSummary(lead);
            const waveIds = entry.enemies.map((e) => e.enemyId).join(',');
            const labelParts = [entry.dungeonName];
            if (entry.pattern && entry.pattern > 0) {
              labelParts.push(`${w.patternLabel} ${entry.pattern}`);
            } else if (entry.mode > 0) {
              labelParts.push(`${w.modeLabel} ${entry.mode}`);
            } else if (entry.floorNum && entry.floorNum > 0) {
              labelParts.push(`${w.floorLabel} ${entry.floorNum}`);
            }
            const label = labelParts.join(' · ');
            return (
              <NavLink
                key={`${entry.dungeonAreaId}-${entry.waveGroupId}-${entry.mode}-${entry.pattern ?? 0}-${idx}`}
                to={`/enemy?ids=${waveIds}&title=${encodeURIComponent(label)}`}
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
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                        #{entry.dungeonAreaId}
                      </span>
                      {entry.pattern && entry.pattern > 0 ? (
                        <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                          {w.patternLabel} {entry.pattern}
                        </span>
                      ) : entry.mode > 0 ? (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          {w.modeLabel} {entry.mode}
                        </span>
                      ) : entry.floorNum && entry.floorNum > 0 ? (
                        <span className="rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                          {w.floorLabel} {entry.floorNum}
                        </span>
                      ) : null}
                      {defSummary.isMultiTarget && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                          <Layers className="h-3 w-3" />
                          {entry.enemies[0].parts.length} {w.partsCount}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                      {entry.dungeonName}
                    </h2>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {lead.name} · Lv.{lead.level}
                      {entry.enemies.length > 1 ? ` (+${entry.enemies.length - 1})` : ''}
                    </div>
                  </div>
                </div>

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
                    <div className="flex flex-wrap items-baseline gap-1 font-bold text-slate-900 tabular-nums dark:text-white" title={defSummary.pDefText}>
                      <span className="truncate">{defSummary.pDefText}</span>
                      {lead.unDebuffableDef > 0 && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                          title={`${w.unDebuffableDefLabel}: +${formatLargeNumber(lead.unDebuffableDef)}`}
                        >
                          <Lock className="h-2.5 w-2.5" />+{formatLargeNumber(lead.unDebuffableDef)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/70">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <Shield className="h-2.5 w-2.5 text-violet-500" />
                      MDEF
                    </div>
                    <div className="flex flex-wrap items-baseline gap-1 font-bold text-slate-900 tabular-nums dark:text-white" title={defSummary.mDefText}>
                      <span className="truncate">{defSummary.mDefText}</span>
                      {lead.unDebuffableMagicDef > 0 && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                          title={`${w.unDebuffableMagicDefLabel}: +${formatLargeNumber(lead.unDebuffableMagicDef)}`}
                        >
                          <Lock className="h-2.5 w-2.5" />+{formatLargeNumber(lead.unDebuffableMagicDef)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <ElementalWeaknessBadges weakness={lead.talentWeakness} compact />

                <div className="sr-only">{formatLargeNumber(lead.property.hp)}</div>
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
