import { useEffect, useMemo, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { StatGrid } from '../components/StatGrid';
import { getEquipmentIconUrl, getIconUrl } from '../db/constants';
import { computeCharaProperty, getCharaIconId } from '../domain/Chara';
import {
  calcAccuracyRate,
  calcCriticalRate,
  calcDodgeRate,
  calcHpAbsorbRate,
  calcTpPerAction,
} from '../domain/Property';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

export function AnalyzePage() {
  const { id } = useParams<{ id: string }>();
  const unitId = Number(id);
  const { w } = useI18n();

  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const chara = useCharaStore((s) => s.charaMap[unitId]);
  const loading = useCharaStore((s) => s.loading);

  const [level, setLevel] = useState(1);
  const [rarity, setRarity] = useState(5);
  const [rank, setRank] = useState(1);
  const [equipStars, setEquipStars] = useState<(number | null)[]>([0, 0, 0, 0, 0, 0]);
  const [ue1Level, setUe1Level] = useState(0);
  const [ue2Level, setUe2Level] = useState(0);
  const [includeStory, setIncludeStory] = useState(true);
  const [includeExSkill, setIncludeExSkill] = useState(true);
  const [enemyLevel, setEnemyLevel] = useState(1);
  const [enemyAccuracy, setEnemyAccuracy] = useState(50);
  const [enemyDodge, setEnemyDodge] = useState(0);

  useEffect(() => {
    if (!chara) return;
    setLevel(chara.maxCharaLevel);
    setRarity(chara.maxRarity);
    setRank(chara.maxCharaRank);
    setEnemyLevel(chara.maxCharaLevel);
    setUe1Level(chara.uniqueEquipment1?.maxEnhanceLevel ?? 0);
    setUe2Level(chara.uniqueEquipment2?.maxEnhanceLevel ?? 0);
    const equips = chara.rankEquipments[chara.maxCharaRank] ?? [];
    setEquipStars(equips.map((eq) => (eq.equipmentId === 999999 ? null : eq.maxEnhanceLevel)));
  }, [chara]);

  const currentRankEquips = chara?.rankEquipments[rank] ?? [];

  const handleRankChange = (nextRank: number) => {
    setRank(nextRank);
    const equips = chara?.rankEquipments[nextRank] ?? [];
    setEquipStars(equips.map((eq) => (eq.equipmentId === 999999 ? null : eq.maxEnhanceLevel)));
  };

  const prop = useMemo(() => {
    if (!chara) return null;
    return computeCharaProperty(chara, {
      level,
      rarity,
      rank,
      equipEnhanceLevels: equipStars,
      ue1Level,
      ue2Level,
      includeStory,
      includeExSkill,
    });
  }, [chara, level, rarity, rank, equipStars, ue1Level, ue2Level, includeStory, includeExSkill]);

  if (dbStatus !== 'ready') return <DbSetupView />;
  if (loading && !chara) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingData}</span>
      </div>
    );
  }
  if (!chara || !prop) {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-sm text-slate-500">{w.noResults}</p>
        <NavLink to="/characters" className="text-sm text-indigo-600 hover:underline">
          ← {w.backToList}
        </NavLink>
      </div>
    );
  }

  const critStat = chara.atkType === 1 ? prop.physicalCritical : prop.magicCritical;
  const critRate = calcCriticalRate(Math.round(critStat), level, enemyLevel) * 100;
  const absorbRate = calcHpAbsorbRate(Math.round(prop.lifeSteal), enemyLevel) * 100;
  const accuracyRate =
    chara.atkType === 2 ? 100 : calcAccuracyRate(Math.round(prop.accuracy), enemyDodge) * 100;
  const dodgeRate = calcDodgeRate(enemyAccuracy, Math.round(prop.dodge)) * 100;
  const physCut = prop.getPhysicalDamageCut() * 100;
  const magCut = prop.getMagicalDamageCut() * 100;
  const tpPerAct = calcTpPerAction(prop.getTpUpRate());

  const rarityOptions = Object.keys(chara.rarityProperty)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <NavLink
          to={`/characters/${chara.unitId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {chara.unitName}
        </NavLink>
      </div>

      {/* Header */}
      <div className="flex items-center gap-3">
        <IconImg
          src={getIconUrl(getCharaIconId(chara, rarity), imageCdnBase)}
          alt={chara.unitName}
          className="h-14 w-14 rounded-xl object-cover bg-slate-100 dark:bg-slate-800"
        />
        <div>
          <h1 className="text-xl font-bold">{w.analyzeBtn} — {chara.unitName}</h1>
          <p className="text-xs text-slate-500">
            Lv.{level} • {rarity}★ • R{rank}
          </p>
        </div>
      </div>

      {/* Interactive Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold flex justify-between">
              <span>Level</span>
              <span className="tabular-nums">{level}</span>
            </label>
            <input
              type="range"
              min={1}
              max={chara.maxCharaLevel}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Rarity</label>
            <div className="flex flex-wrap gap-1.5">
              {rarityOptions.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRarity(r)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                    rarity === r
                      ? 'border-amber-500 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {r}★
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold flex justify-between">
              <span>Rank</span>
              <span className="tabular-nums">R{rank}</span>
            </label>
            <input
              type="range"
              min={1}
              max={chara.maxCharaRank}
              value={rank}
              onChange={(e) => handleRankChange(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>

        {/* Equipment Slots */}
        <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">{w.rankEquipTitle} (R{rank})</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setEquipStars(
                    currentRankEquips.map((eq) =>
                      eq.equipmentId === 999999 ? null : eq.maxEnhanceLevel,
                    ),
                  )
                }
                className="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 cursor-pointer"
              >
                {w.equipAllMax}
              </button>
              <button
                type="button"
                onClick={() => setEquipStars(currentRankEquips.map(() => null))}
                className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              >
                {w.equipAllEmpty}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {currentRankEquips.map((eq, idx) => {
              const equipped = equipStars[idx] !== null && eq.equipmentId !== 999999;
              const val = equipStars[idx] ?? 0;
              return (
                <div
                  key={`${rank}-${idx}-${eq.equipmentId}`}
                  className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 dark:border-slate-800"
                >
                  <button
                    type="button"
                    disabled={eq.equipmentId === 999999}
                    onClick={() =>
                      setEquipStars((prev) =>
                        prev.map((v, i) =>
                          i === idx ? (v === null ? eq.maxEnhanceLevel : null) : v,
                        ),
                      )
                    }
                    className={`cursor-pointer transition ${equipped ? 'opacity-100' : 'opacity-30 grayscale'}`}
                    title={eq.equipmentName}
                  >
                    <IconImg
                      src={getEquipmentIconUrl(eq.equipmentId, imageCdnBase)}
                      alt={eq.equipmentName}
                      className="h-11 w-11 rounded-lg"
                    />
                  </button>
                  {eq.equipmentId !== 999999 && eq.maxEnhanceLevel > 0 ? (
                    <select
                      aria-label={`Slot ${idx + 1} enhance`}
                      value={val}
                      disabled={!equipped}
                      onChange={(e) =>
                        setEquipStars((prev) =>
                          prev.map((v, i) => (i === idx ? Number(e.target.value) : v)),
                        )
                      }
                      className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-800 disabled:opacity-40"
                    >
                      {Array.from({ length: eq.maxEnhanceLevel + 1 }, (_, s) => (
                        <option key={s} value={s}>
                          +{s}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-[10px] text-slate-400">{equipped ? 'On' : 'Off'}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* UE & toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-100 pt-3 dark:border-slate-800 text-xs">
          {chara.uniqueEquipment1 && (
            <div className="space-y-1">
              <label className="font-semibold flex justify-between">
                <span>{w.uniqueEquip1Title}</span>
                <span className="tabular-nums">Lv.{ue1Level}</span>
              </label>
              <input
                type="range"
                min={0}
                max={chara.uniqueEquipment1.maxEnhanceLevel}
                value={ue1Level}
                onChange={(e) => setUe1Level(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          )}
          {chara.uniqueEquipment2 && (
            <div className="space-y-1">
              <label className="font-semibold flex justify-between">
                <span>{w.uniqueEquip2Title}</span>
                <span className="tabular-nums">Lv.{ue2Level}</span>
              </label>
              <input
                type="range"
                min={0}
                max={chara.uniqueEquipment2.maxEnhanceLevel}
                value={ue2Level}
                onChange={(e) => setUe2Level(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          )}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeStory}
              onChange={(e) => setIncludeStory(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            <span className="font-medium">{w.loveLevelLabel} Bonus</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeExSkill}
              onChange={(e) => setIncludeExSkill(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            <span className="font-medium">{w.includeExSkill}</span>
          </label>
        </div>

        {/* Target Enemy params */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-3 dark:border-slate-800 text-xs">
          <div className="space-y-1">
            <label className="font-semibold flex justify-between">
              <span>{w.targetEnemyLevel}</span>
              <span className="tabular-nums">{enemyLevel}</span>
            </label>
            <input
              type="number"
              min={1}
              max={999}
              value={enemyLevel}
              onChange={(e) => setEnemyLevel(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">Enemy Accuracy</label>
            <input
              type="number"
              min={0}
              max={9999}
              value={enemyAccuracy}
              onChange={(e) => setEnemyAccuracy(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">Enemy Dodge</label>
            <input
              type="number"
              min={0}
              max={9999}
              value={enemyDodge}
              onChange={(e) => setEnemyDodge(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
      </section>

      {/* Derived Battle Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="text-[11px] text-amber-700 dark:text-amber-300">{w.critRateLabel}</div>
          <div className="text-lg font-bold text-amber-900 dark:text-amber-100 tabular-nums">
            {critRate.toFixed(1)}%
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-500/30 dark:bg-rose-500/10">
          <div className="text-[11px] text-rose-700 dark:text-rose-300">{w.hpAbsorbLabel}</div>
          <div className="text-lg font-bold text-rose-900 dark:text-rose-100 tabular-nums">
            {absorbRate.toFixed(1)}%
          </div>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 dark:border-sky-500/30 dark:bg-sky-500/10">
          <div className="text-[11px] text-sky-700 dark:text-sky-300">{w.physDmgCutLabel}</div>
          <div className="text-lg font-bold text-sky-900 dark:text-sky-100 tabular-nums">
            {physCut.toFixed(1)}%
          </div>
        </div>
        <div className="rounded-xl border border-purple-200 bg-purple-50/70 p-3 dark:border-purple-500/30 dark:bg-purple-500/10">
          <div className="text-[11px] text-purple-700 dark:text-purple-300">{w.magDmgCutLabel}</div>
          <div className="text-lg font-bold text-purple-900 dark:text-purple-100 tabular-nums">
            {magCut.toFixed(1)}%
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="text-[11px] text-emerald-700 dark:text-emerald-300">{w.hpRecoveryLabel}</div>
          <div className="text-lg font-bold text-emerald-900 dark:text-emerald-100 tabular-nums">
            {(prop.getHpRecovery() * 100).toFixed(1)}%
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
          <div className="text-[11px] text-indigo-700 dark:text-indigo-300">TP / Action</div>
          <div className="text-lg font-bold text-indigo-900 dark:text-indigo-100 tabular-nums">
            {tpPerAct}
          </div>
        </div>
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 dark:border-teal-500/30 dark:bg-teal-500/10">
          <div className="text-[11px] text-teal-700 dark:text-teal-300">Accuracy Rate</div>
          <div className="text-lg font-bold text-teal-900 dark:text-teal-100 tabular-nums">
            {accuracyRate.toFixed(1)}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-100/70 p-3 dark:border-slate-700 dark:bg-slate-800/70">
          <div className="text-[11px] text-slate-600 dark:text-slate-300">Dodge Rate</div>
          <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
            {dodgeRate.toFixed(1)}%
          </div>
        </div>
      </section>

      {/* Full 17 Stats */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <StatGrid property={prop} compareProperty={chara.charaProperty} />
      </section>
    </div>
  );
}
