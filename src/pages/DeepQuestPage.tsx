import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown, ChevronUp, Clock, Layers, Loader2, Lock, Search, Shield } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { ElementalWeaknessBadges } from '../components/ElementalWeaknessBadges';
import { IconImg } from '../components/IconImg';
import {
  formatCompactHp,
  getEffectiveDefSummary,
  getEnemyIconUrl,
} from '../domain/Enemy';
import { translateBattleEffectDesc, translateBattleEffectName } from '../i18n/battleEffectTranslator';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { usePveStore } from '../store/pveStore';
import { useSettingsStore } from '../store/settingsStore';

const TALENT_TAB_STYLES: Record<number, { active: string; idle: string }> = {
  1: {
    active: 'border-rose-500 bg-rose-600 text-white shadow-sm',
    idle: 'border-slate-200 bg-white text-rose-700 hover:border-rose-300 dark:border-slate-800 dark:bg-slate-900 dark:text-rose-300',
  },
  2: {
    active: 'border-sky-500 bg-sky-600 text-white shadow-sm',
    idle: 'border-slate-200 bg-white text-sky-700 hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:text-sky-300',
  },
  3: {
    active: 'border-emerald-500 bg-emerald-600 text-white shadow-sm',
    idle: 'border-slate-200 bg-white text-emerald-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-300',
  },
  4: {
    active: 'border-amber-500 bg-amber-500 text-white shadow-sm',
    idle: 'border-slate-200 bg-white text-amber-700 hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900 dark:text-amber-300',
  },
  5: {
    active: 'border-purple-500 bg-purple-600 text-white shadow-sm',
    idle: 'border-slate-200 bg-white text-purple-700 hover:border-purple-300 dark:border-slate-800 dark:bg-slate-900 dark:text-purple-300',
  },
};

export function DeepQuestPage() {
  const { w, locale } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const areas = usePveStore((s) => s.deepQuestAreas);
  const questsByArea = usePveStore((s) => s.deepQuestsByArea);
  const loadingKey = usePveStore((s) => s.loadingKey);
  const error = usePveStore((s) => s.error);
  const ensureAreas = usePveStore((s) => s.ensureDeepQuestAreas);
  const ensureQuestsByArea = usePveStore((s) => s.ensureDeepQuestsByArea);

  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [expandedEffects, setExpandedEffects] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (dbStatus !== 'ready') return;
    void ensureAreas().then((loaded) => {
      if (loaded.length > 0) {
        setSelectedAreaId((prev) =>
          prev !== null && loaded.some((a) => a.areaId === prev) ? prev : loaded[0].areaId,
        );
      }
    });
  }, [dbStatus, ensureAreas]);

  useEffect(() => {
    if (dbStatus === 'ready' && selectedAreaId !== null) {
      void ensureQuestsByArea(selectedAreaId);
    }
  }, [dbStatus, selectedAreaId, ensureQuestsByArea]);

  const elementLabel = (tid: number) => {
    switch (tid) {
      case 1: return w.talentFire;
      case 2: return w.talentWater;
      case 3: return w.talentWind;
      case 4: return w.talentLight;
      case 5: return w.talentDark;
      default: return '';
    }
  };

  const activeArea = areas?.find((a) => a.areaId === selectedAreaId) ?? areas?.[0] ?? null;
  const quests = activeArea ? questsByArea[activeArea.areaId] : undefined;

  const filtered = useMemo(() => {
    if (!quests) return [];
    const q = query.trim().toLowerCase();
    if (!q) return quests;
    return quests.filter(
      (entry) =>
        entry.questName.toLowerCase().includes(q) ||
        String(entry.questId).includes(q) ||
        entry.enemies.some((e) => e.name.toLowerCase().includes(q)) ||
        entry.effects.some(
          (ef) =>
            ef.name.toLowerCase().includes(q) ||
            ef.description.toLowerCase().includes(q) ||
            translateBattleEffectName(ef.name, locale).toLowerCase().includes(q) ||
            translateBattleEffectDesc(ef.description, locale).toLowerCase().includes(q),
        ),
    );
  }, [quests, query, locale]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const isLoadingAreas = loadingKey === 'deep-areas' && !areas;
  const isLoadingQuests = activeArea !== null && !quests && loadingKey === `deep-${activeArea.areaId}`;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <Layers className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          {w.navDeepQuest}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {quests ? `${filtered.length} / ${quests.length}` : w.loadingPve}
        </p>
      </div>

      {/* 5 Elemental Area Tabs */}
      {areas && areas.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {areas.map((area) => {
            const selected = activeArea?.areaId === area.areaId;
            const style = TALENT_TAB_STYLES[area.talentId] ?? TALENT_TAB_STYLES[1];
            return (
              <button
                key={area.areaId}
                type="button"
                onClick={() => setSelectedAreaId(area.areaId)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  selected ? style.active : style.idle
                }`}
              >
                <span>{elementLabel(area.talentId) || area.areaName}</span>
                <span className="text-[11px] opacity-80 hidden sm:inline">{area.areaName}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                    selected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {area.questCount}
                </span>
              </button>
            );
          })}
        </div>
      )}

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

      {isLoadingAreas || isLoadingQuests ? (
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
            const isExpanded = Boolean(expandedEffects[entry.questId]);

            return (
              <div
                key={entry.questId}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-indigo-400/70 dark:border-slate-800 dark:bg-slate-900"
              >
                <NavLink
                  to={`/enemy?ids=${enemyIdsParam}&title=${encodeURIComponent(entry.questName)}`}
                  className="group flex flex-col gap-3"
                >
                  <div className="flex items-start gap-3">
                    <IconImg
                      src={getEnemyIconUrl(lead.prefabId, imageCdnBase)}
                      alt={lead.name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 tabular-nums dark:bg-indigo-500/20 dark:text-indigo-300">
                          {w.knightRankLabel} {entry.recommendedKnightRank}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                          <Clock className="h-2.5 w-2.5" />
                          {entry.limitTime}s
                        </span>
                        {defSummary.isMultiTarget && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                            <Layers className="h-2.5 w-2.5" />
                            {lead.parts.length} {w.partsCount}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                        {entry.questName}
                      </h2>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {lead.name} · Lv.{lead.level}
                        {entry.enemies.length > 1 ? ` (+${entry.enemies.length - 1})` : ''}
                      </div>
                    </div>
                  </div>

                  {/* Enemy Roster Strip */}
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
                      <div className="flex flex-wrap items-baseline gap-1 font-bold text-slate-900 tabular-nums dark:text-white" title={defSummary.pDefText}>
                        <span className="truncate">{defSummary.pDefText}</span>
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
                            title={`${w.unDebuffableMagicDefLabel}: +${lead.unDebuffableMagicDef.toLocaleString('en-US')}`}
                          >
                            <Lock className="h-2.5 w-2.5" />+{lead.unDebuffableMagicDef.toLocaleString('en-US')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <ElementalWeaknessBadges weakness={lead.talentWeakness} compact />
                </NavLink>

                {/* Expandable Battle Effects */}
                {entry.effects.length > 0 && (
                  <div className="border-t border-slate-100 pt-2 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEffects((prev) => ({
                          ...prev,
                          [entry.questId]: !prev[entry.questId],
                        }))
                      }
                      className="flex w-full items-center justify-between text-[11px] font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
                    >
                      <span>
                        {w.battleEffectsLabel} ({entry.effects.length})
                      </span>
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                    {isExpanded ? (
                      <ul className="mt-2 space-y-1.5">
                        {entry.effects.map((ef) => (
                          <li
                            key={ef.id}
                            className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] dark:bg-slate-800/70"
                          >
                            <div className="font-semibold text-slate-800 dark:text-slate-200">
                              {translateBattleEffectName(ef.name, locale)}
                            </div>
                            <div className="text-slate-600 dark:text-slate-400 whitespace-pre-line">
                              {translateBattleEffectDesc(ef.description, locale)}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {entry.effects.map((ef) => (
                          <span
                            key={ef.id}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {translateBattleEffectName(ef.name, locale)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
