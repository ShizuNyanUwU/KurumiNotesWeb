import { useMemo, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, Loader2, Sparkles, User, Users } from 'lucide-react';
import { AttackPatternBar } from '../components/AttackPatternBar';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { SkillCard } from '../components/SkillCard';
import { StatGrid } from '../components/StatGrid';
import { getCardUrl, getIconUrl } from '../db/constants';
import { computeCharaProperty, getCharaIconId } from '../domain/Chara';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

export function CharaDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const unitId = Number(id);
  const { t, tArray, w } = useI18n();

  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const expressionStyle = useSettingsStore((s) => s.expressionStyle);
  const setExpressionStyle = useSettingsStore((s) => s.setExpressionStyle);

  const chara = useCharaStore((s) => s.charaMap[unitId]);
  const loading = useCharaStore((s) => s.loading);
  const hasLimitedColumn = useCharaStore((s) => s.hasLimitedColumn);

  const [useSixStarArt, setUseSixStarArt] = useState(true);
  const [skillLevel, setSkillLevel] = useState<number | null>(null);

  const effectiveRarity = chara
    ? chara.maxRarity >= 6 && !useSixStarArt
      ? 3
      : chara.maxRarity
    : 5;

  const effectiveLevel = skillLevel ?? chara?.maxCharaLevel ?? 100;

  const computedProp = useMemo(() => {
    if (!chara) return null;
    return computeCharaProperty(chara, {
      level: effectiveLevel,
      rarity: effectiveRarity,
      rank: chara.maxCharaRank,
    });
  }, [chara, effectiveLevel, effectiveRarity]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  if (loading && !chara) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingData}</span>
      </div>
    );
  }

  if (!chara || !computedProp) {
    return (
      <div className="space-y-4 py-10 text-center">
        <p className="text-sm text-slate-500">{w.noResults}</p>
        <NavLink to="/characters" className="text-sm font-medium text-indigo-600 hover:underline">
          ← {w.backToList}
        </NavLink>
      </div>
    );
  }

  const artId = getCharaIconId(chara, effectiveRarity);
  const exprOptions = tArray('setting_kill_expression_options');
  const fallbackExpr = ['Values', 'Formulas', 'Original'];
  const posLabel =
    chara.position === 1 ? w.positionFront : chara.position === 2 ? w.positionMid : w.positionBack;
  const roleLabel = (() => {
    switch (chara.role) {
      case 1: return w.roleAttacker;
      case 2: return w.roleBreaker;
      case 3: return w.roleBuffer;
      case 4: return w.roleDebuffer;
      case 5: return w.roleBooster;
      case 6: return w.roleHealer;
      case 7: return w.roleTank;
      case 8: return w.roleJammer;
      default: return '';
    }
  })();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <NavLink
          to="/characters"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('title_chara_list')}
        </NavLink>
      </div>

      {/* Hero Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="relative w-full bg-slate-950 overflow-hidden">
          <IconImg
            src={getCardUrl(artId, imageCdnBase)}
            alt={chara.unitName}
            className="block w-full h-auto"
          />
          <div className="absolute inset-x-0 bottom-0 h-32 sm:h-40 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
          {chara.maxRarity >= 6 && (
            <button
              type="button"
              onClick={() => setUseSixStarArt((v) => !v)}
              className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur px-3 py-1 text-xs font-semibold text-amber-300 border border-amber-400/40 hover:bg-black/80 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {useSixStarArt ? '6★ Art' : '3★ Art'}
            </button>
          )}
          <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3">
            <IconImg
              src={getIconUrl(artId, imageCdnBase)}
              alt={chara.unitName}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl border-2 border-white/80 object-cover shadow-lg bg-slate-800 shrink-0"
            />
            <div className="min-w-0 flex-1 text-white pb-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold truncate">{chara.unitName}</h1>
                <span className="rounded-md bg-white/20 backdrop-blur px-2 py-0.5 text-[11px] font-semibold">
                  {posLabel} ({chara.searchAreaWidth})
                </span>
                <span className="rounded-md bg-white/20 backdrop-blur px-2 py-0.5 text-[11px] font-semibold">
                  {chara.atkType === 1 ? w.attackPhys : w.attackMag}
                </span>
                {roleLabel && (
                  <span className="rounded-md bg-indigo-500/80 backdrop-blur px-2 py-0.5 text-[11px] font-semibold text-white">
                    {roleLabel}
                  </span>
                )}
                {hasLimitedColumn && (
                  <span
                    className={`rounded-md backdrop-blur px-2 py-0.5 text-[11px] font-semibold text-white ${
                      chara.isLimited ? 'bg-pink-500/85' : 'bg-emerald-500/75'
                    }`}
                  >
                    {chara.isLimited ? w.limitedBadge : w.permanentBadge}
                  </span>
                )}
              </div>
              {chara.unitNameJp && chara.unitNameJp !== chara.unitName && (
                <p className="text-xs text-white/75 truncate">{chara.unitNameJp}</p>
              )}
              <p className="text-xs text-white/80 truncate mt-0.5">
                {chara.guild} • {chara.actualName} • CV: {chara.voice}
              </p>
            </div>
          </div>
        </div>

        {/* Action Links Bar */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
          <NavLink
            to={`/characters/${chara.unitId}/profile`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800"
          >
            <User className="h-3.5 w-3.5" />
            {w.profileBtn}
          </NavLink>
          <NavLink
            to={`/characters/${chara.unitId}/analyze`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Calculator className="h-3.5 w-3.5" />
            {w.analyzeBtn}
          </NavLink>
          {chara.minionIds.length > 0 && (
            <NavLink
              to={`/characters/${chara.unitId}/minion`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Users className="h-3.5 w-3.5" />
              {w.minionBtn} ({chara.minionIds.length})
            </NavLink>
          )}
        </div>
      </div>

      {/* Stats Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold text-sm text-slate-900 dark:text-white">
            Lv.{effectiveLevel} • R{chara.maxCharaRank} • {effectiveRarity}★
          </span>
          <span className="tabular-nums">
            {w.castTimeLabel}: {chara.normalAtkCastTime}s
          </span>
        </div>
        <StatGrid property={computedProp} compact />
      </section>

      {/* Attack Patterns */}
      {chara.attackPatterns.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            {w.attackPatternTitle}
          </h2>
          {chara.attackPatterns.map((pat, idx) => (
            <AttackPatternBar
              key={pat.patternId}
              pattern={pat}
              index={chara.attackPatterns.length > 1 ? idx : undefined}
            />
          ))}
        </section>
      )}

      {/* Skills Section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {w.skillLevelLabel}: {effectiveLevel}
            </label>
            <input
              type="range"
              min={1}
              max={chara.maxCharaLevel}
              value={effectiveLevel}
              onChange={(e) => setSkillLevel(Number(e.target.value))}
              className="w-32 sm:w-48 accent-indigo-600"
            />
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
            {([0, 1, 2] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setExpressionStyle(mode)}
                className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                  expressionStyle === mode
                    ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {exprOptions[mode] ?? fallbackExpr[mode]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {chara.skills.map((skill) => (
            <SkillCard
              key={`${skill.skillClass}-${skill.skillId}`}
              skill={skill}
              level={effectiveLevel}
              property={computedProp}
              ownerUnitId={chara.unitId}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
