import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Info,
  Layers,
  Loader2,
  Lock,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Users,
  Wand2,
} from 'lucide-react';
import { AttackPatternBar } from '../components/AttackPatternBar';
import { DbSetupView } from '../components/DbSetupView';
import { ElementalWeaknessBadges } from '../components/ElementalWeaknessBadges';
import { IconImg } from '../components/IconImg';
import { SkillCard } from '../components/SkillCard';
import { loadEnemiesByIds } from '../db/queries/pve';
import {
  calcMinDefCutPct,
  formatCompactHp,
  formatLargeNumber,
  getEffectiveAtkSummary,
  getEffectiveDefSummary,
  getEnemyIconUrl,
  type Enemy,
} from '../domain/Enemy';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

function StatTile({
  label,
  value,
  sub,
  tone = 'slate',
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'slate' | 'emerald' | 'sky' | 'violet' | 'amber';
}) {
  const toneClass =
    tone === 'emerald'
      ? 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/30'
      : tone === 'sky'
        ? 'bg-sky-50/70 dark:bg-sky-500/10 border-sky-200/70 dark:border-sky-500/30'
        : tone === 'violet'
          ? 'bg-violet-50/70 dark:bg-violet-500/10 border-violet-200/70 dark:border-violet-500/30'
          : tone === 'amber'
            ? 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-500/30'
            : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/60';
  return (
    <div className={`rounded-xl border px-3 py-2 ${toneClass}`}>
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</div>
      <div className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums dark:text-white break-all">
        {value}
      </div>
      {sub && <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">{sub}</div>}
    </div>
  );
}

export function EnemyPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const expressionStyle = useSettingsStore((s) => s.expressionStyle);
  const setExpressionStyle = useSettingsStore((s) => s.setExpressionStyle);

  const idsParam = searchParams.get('ids') ?? '';
  const titleParam = searchParams.get('title') ?? '';

  const enemyIds = useMemo(() => {
    const raw = id ? [id] : idsParam.split(',');
    return [...new Set(raw.map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0))];
  }, [id, idsParam]);

  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllResists, setShowAllResists] = useState(false);
  const [minions, setMinions] = useState<Enemy[]>([]);
  const [minionsLoading, setMinionsLoading] = useState(false);

  useEffect(() => {
    if (dbStatus !== 'ready' || enemyIds.length === 0) {
      setEnemies([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadEnemiesByIds(enemyIds)
      .then((map) => {
        if (cancelled) return;
        const list = enemyIds.map((eid) => map.get(eid)).filter((e): e is Enemy => Boolean(e));
        setEnemies(list);
        setSelectedIndex(0);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dbStatus, enemyIds]);

  const enemy = enemies[selectedIndex] ?? enemies[0] ?? null;

  useEffect(() => {
    if (dbStatus !== 'ready' || !enemy || enemy.summonEnemyIds.length === 0) {
      setMinions([]);
      return;
    }
    let cancelled = false;
    setMinionsLoading(true);
    loadEnemiesByIds(enemy.summonEnemyIds)
      .then((map) => {
        if (cancelled) return;
        setMinions(
          enemy.summonEnemyIds.map((mid) => map.get(mid)).filter((e): e is Enemy => Boolean(e)),
        );
      })
      .catch(() => {
        if (!cancelled) setMinions([]);
      })
      .finally(() => {
        if (!cancelled) setMinionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dbStatus, enemy]);

  if (dbStatus !== 'ready') return <DbSetupView />;

  const defSummary = enemy ? getEffectiveDefSummary(enemy) : null;
  const atkSummary = enemy ? getEffectiveAtkSummary(enemy) : null;
  const resistsToShow = enemy
    ? showAllResists
      ? enemy.resistList
      : enemy.resistList.filter((r) => r.value > 0)
    : [];

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {w.backToList}
        </button>
        {titleParam && (
          <div className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
            {titleParam}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          <span>{w.loadingPve}</span>
        </div>
      ) : !enemy ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-500 dark:border-slate-700">
          {w.noPveData}
        </div>
      ) : (
        <>
          {/* Multi-Enemy Wave Selector */}
          {enemies.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {enemies.map((item, idx) => (
                <button
                  key={`${item.enemyId}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    idx === selectedIndex
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <IconImg
                    src={getEnemyIconUrl(item.prefabId, imageCdnBase)}
                    alt={item.name}
                    className="h-6 w-6 rounded-md object-cover"
                  />
                  <span className="max-w-[160px] truncate">{item.name}</span>
                  <span className="opacity-75 tabular-nums">Lv.{item.level}</span>
                </button>
              ))}
            </div>
          )}

          {/* Hero Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex flex-wrap items-start gap-4">
              <IconImg
                src={getEnemyIconUrl(enemy.prefabId, imageCdnBase)}
                alt={enemy.name}
                className="h-20 w-20 shrink-0 rounded-2xl border border-slate-200 bg-slate-100 object-cover shadow-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">{enemy.name}</h1>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-200">
                    Lv.{enemy.level}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      enemy.atkType === 2
                        ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
                        : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                    }`}
                  >
                    {enemy.atkType === 2 ? (
                      <>
                        <Wand2 className="h-3 w-3" /> {w.attackMag}
                      </>
                    ) : (
                      <>
                        <Swords className="h-3 w-3" /> {w.attackPhys}
                      </>
                    )}
                  </span>
                  {enemy.isMultiTarget && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                      <Layers className="h-3 w-3" />
                      {w.multiTargetBadge} ({enemy.parts.length} {w.partsCount})
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Enemy ID: {enemy.enemyId}</span>
                  <span>Unit ID: {enemy.unitId}</span>
                  {enemy.normalAtkCastTime > 0 && <span>ATK Cast: {enemy.normalAtkCastTime}s</span>}
                </div>
                {enemy.comment && (
                  <p className="mt-2 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                    {enemy.comment}
                  </p>
                )}
              </div>
            </div>

            {/* Basic Stats Grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              <StatTile
                tone="emerald"
                label={enemy.isMultiTarget ? w.totalBossHp : t('text_hp').trim()}
                value={formatLargeNumber(enemy.property.hp)}
                sub={enemy.property.hp >= 1_000_000 ? formatCompactHp(enemy.property.hp) : undefined}
              />
              {enemy.virtualHp > 0 && (
                <StatTile
                  tone="amber"
                  label={w.virtualHpLabel}
                  value={formatLargeNumber(enemy.virtualHp)}
                  sub={formatCompactHp(enemy.virtualHp)}
                />
              )}
              <StatTile
                label={t('text_search_area_width').trim()}
                value={formatLargeNumber(enemy.searchAreaWidth)}
              />
              <StatTile
                tone="sky"
                label={t('text_physical_def').trim()}
                value={defSummary?.pDefText ?? '0'}
                sub={
                  defSummary && !defSummary.isMultiTarget
                    ? `${w.physDmgCutLabel}: ${(enemy.property.getPhysicalDamageCut() * 100).toFixed(1)}%${
                        enemy.unDebuffableDef > 0
                          ? ` · ${w.unDebuffableDefShort} +${formatLargeNumber(enemy.unDebuffableDef)}`
                          : ''
                      }`
                    : `${enemy.parts.length} ${w.partsCount}${
                        enemy.unDebuffableDef > 0
                          ? ` · ${w.unDebuffableDefShort} +${formatLargeNumber(enemy.unDebuffableDef)}`
                          : ''
                      }`
                }
              />
              <StatTile
                tone="violet"
                label={t('text_magical_def').trim()}
                value={defSummary?.mDefText ?? '0'}
                sub={
                  defSummary && !defSummary.isMultiTarget
                    ? `${w.magDmgCutLabel}: ${(enemy.property.getMagicalDamageCut() * 100).toFixed(1)}%${
                        enemy.unDebuffableMagicDef > 0
                          ? ` · ${w.unDebuffableDefShort} +${formatLargeNumber(enemy.unDebuffableMagicDef)}`
                          : ''
                      }`
                    : `${enemy.parts.length} ${w.partsCount}${
                        enemy.unDebuffableMagicDef > 0
                          ? ` · ${w.unDebuffableDefShort} +${formatLargeNumber(enemy.unDebuffableMagicDef)}`
                          : ''
                      }`
                }
              />
              <StatTile
                label={t('text_physical_atk').trim()}
                value={atkSummary?.atkText ?? '0'}
                sub={atkSummary?.usesParts ? `${enemy.parts.length} ${w.partsCount}` : undefined}
              />
              <StatTile
                label={t('text_magical_atk').trim()}
                value={atkSummary?.magicStrText ?? '0'}
                sub={atkSummary?.usesParts ? `${enemy.parts.length} ${w.partsCount}` : undefined}
              />
              <StatTile label={t('text_accuracy').trim()} value={formatLargeNumber(enemy.property.accuracy)} />
              <StatTile label={t('text_dodge').trim()} value={formatLargeNumber(enemy.property.dodge)} />
              <StatTile
                label={t('text_energy_recovery').trim()}
                value={formatLargeNumber(enemy.property.energyRecoveryRate)}
              />
              <StatTile
                label={t('text_energy_reduce').trim()}
                value={formatLargeNumber(enemy.property.energyReduceRate)}
              />
            </div>

            {(enemy.unDebuffableDef > 0 || enemy.unDebuffableMagicDef > 0) && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-300/80 bg-amber-50/90 px-3.5 py-2.5 text-xs dark:border-amber-500/40 dark:bg-amber-500/10">
                <Lock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="flex flex-wrap items-center gap-2">
                  {enemy.unDebuffableDef > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-2.5 py-1 font-semibold text-amber-900 tabular-nums shadow-2xs dark:bg-slate-900/70 dark:text-amber-200">
                      <span>{w.unDebuffableDefLabel}:</span>
                      <span className="font-bold">+{formatLargeNumber(enemy.unDebuffableDef)}</span>
                      <span className="text-[11px] font-medium text-amber-700/80 dark:text-amber-300/80">
                        ({w.minDmgCutLabel} {calcMinDefCutPct(enemy.unDebuffableDef).toFixed(1)}%)
                      </span>
                    </span>
                  )}
                  {enemy.unDebuffableMagicDef > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-2.5 py-1 font-semibold text-amber-900 tabular-nums shadow-2xs dark:bg-slate-900/70 dark:text-amber-200">
                      <span>{w.unDebuffableMagicDefLabel}:</span>
                      <span className="font-bold">+{formatLargeNumber(enemy.unDebuffableMagicDef)}</span>
                      <span className="text-[11px] font-medium text-amber-700/80 dark:text-amber-300/80">
                        ({w.minDmgCutLabel} {calcMinDefCutPct(enemy.unDebuffableMagicDef).toFixed(1)}%)
                      </span>
                    </span>
                  )}
                </div>
              </div>
            )}

            {enemy.talentWeakness && (
              <ElementalWeaknessBadges weakness={enemy.talentWeakness} />
            )}

            {defSummary?.isMultiTarget &&
              enemy.property.def === 0 &&
              enemy.property.magicDef === 0 && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>{w.parentRawZeroHint}</span>
                </div>
              )}
          </div>

          {/* Multi-Target Parts Breakdown Card */}
          {enemy.isMultiTarget && (
            <section className="rounded-2xl border border-violet-200 bg-violet-50/40 p-5 dark:border-violet-500/30 dark:bg-violet-500/5 space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {w.targetPartsTitle} ({enemy.parts.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {enemy.parts.map((part) => {
                  const pe = part.enemy;
                  const physCut = (pe.property.getPhysicalDamageCut() * 100).toFixed(1);
                  const magCut = (pe.property.getMagicalDamageCut() * 100).toFixed(1);
                  const diffResists =
                    pe.resistStatusId !== enemy.resistStatusId
                      ? pe.resistList.filter((r) => r.value > 0)
                      : [];
                  return (
                    <div
                      key={pe.enemyId}
                      className="rounded-xl border border-violet-200/80 bg-white p-4 shadow-2xs dark:border-violet-500/30 dark:bg-slate-900 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-bold text-sm text-slate-900 dark:text-white">
                          {part.label}
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">
                          ID: {pe.enemyId}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <StatTile
                          tone="emerald"
                          label={w.partBreakHp}
                          value={formatLargeNumber(pe.property.hp)}
                          sub={pe.property.hp >= 1_000_000 ? formatCompactHp(pe.property.hp) : undefined}
                        />
                        <StatTile
                          label={`${t('text_physical_atk').trim()} / ${t('text_magical_atk').trim()}`}
                          value={`${formatLargeNumber(pe.property.atk)} / ${formatLargeNumber(pe.property.magicStr)}`}
                        />
                        <StatTile
                          tone="sky"
                          label={t('text_physical_def').trim()}
                          value={formatLargeNumber(pe.property.def)}
                          sub={`${w.physDmgCutLabel}: ${physCut}%`}
                        />
                        <StatTile
                          tone="violet"
                          label={t('text_magical_def').trim()}
                          value={formatLargeNumber(pe.property.magicDef)}
                          sub={`${w.magDmgCutLabel}: ${magCut}%`}
                        />
                      </div>
                      {diffResists.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2 dark:border-slate-800">
                          {diffResists.map((r) => (
                            <span
                              key={r.ailmentId}
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                                r.value >= 100
                                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                              }`}
                            >
                              {r.name}: {r.value}%
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Attack Pattern */}
          {enemy.attackPatterns.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                {w.attackPatternTitle}
              </h2>
              <div className="space-y-4">
                {enemy.attackPatterns.map((pattern, idx) => (
                  <AttackPatternBar key={pattern.patternId} pattern={pattern} index={idx} />
                ))}
              </div>
            </section>
          )}

          {/* Enemy Skills */}
          {enemy.skills.length > 0 && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <Shield className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  {t('text_skill_action')} ({enemy.skills.length})
                </h2>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                  {(
                    [
                      [0, w.exprValues],
                      [1, w.exprFormulas],
                      [2, w.exprOriginal],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setExpressionStyle(val)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                        expressionStyle === val
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {enemy.skills.map((skill) => (
                  <SkillCard
                    key={`${skill.skillClass}-${skill.skillId}`}
                    skill={skill}
                    level={skill.enemySkillLevel || enemy.level}
                    property={enemy.property}
                    onEnemyMinionClick={() => {
                      document.getElementById('enemy-minions-section')?.scrollIntoView({
                        behavior: 'smooth',
                      });
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Summoned Enemy Minions */}
          {(minionsLoading || minions.length > 0) && (
            <section
              id="enemy-minions-section"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3"
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Users className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                {w.enemyMinionsTitle} ({minions.length})
              </h2>
              {minionsLoading ? (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{w.loadingPve}</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {minions.map((m) => {
                    const mDef = getEffectiveDefSummary(m);
                    return (
                      <div
                        key={m.enemyId}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/40 space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <IconImg
                            src={getEnemyIconUrl(m.prefabId, imageCdnBase)}
                            alt={m.name}
                            className="h-12 w-12 rounded-xl object-cover bg-slate-200 dark:bg-slate-700"
                          />
                          <div>
                            <div className="font-bold text-sm text-slate-900 dark:text-white">
                              {m.name}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              ID: {m.enemyId} · Lv.{m.level} · HP {formatLargeNumber(m.property.hp)} · DEF {mDef.pDefText} / MDEF {mDef.mDefText}
                            </div>
                          </div>
                        </div>
                        {m.attackPatterns.map((p, idx) => (
                          <AttackPatternBar key={p.patternId} pattern={p} index={idx} />
                        ))}
                        {m.skills.map((s) => (
                          <SkillCard
                            key={`${m.enemyId}-${s.skillClass}-${s.skillId}`}
                            skill={s}
                            level={s.enemySkillLevel || m.level}
                            property={m.property}
                          />
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Ailment Resistances */}
          {enemy.resistList.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <ShieldAlert className="h-5 w-5 text-rose-500" />
                  {w.resistancesTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAllResists((v) => !v)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {showAllResists ? w.resistNonZeroOnly : w.resistShowAll} ({enemy.resistList.length})
                </button>
              </div>
              {resistsToShow.length === 0 ? (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  All ailments at 0% resistance.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {resistsToShow.map((r) => (
                    <div
                      key={r.ailmentId}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums ${
                        r.value >= 100
                          ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                          : r.value > 0
                            ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                      }`}
                    >
                      <span>{r.name}</span>
                      <span className="font-bold">
                        {r.value >= 100 ? `${r.value}% (${w.resistImmune})` : `${r.value}%`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
