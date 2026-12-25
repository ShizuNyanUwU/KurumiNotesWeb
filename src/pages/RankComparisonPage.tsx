import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowDown, ArrowLeftRight, ArrowUp, Loader2, Search, Swords, Wand2 } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { getIconUrl } from '../db/constants';
import { computeCharaProperty, getCharaIconId, type Chara } from '../domain/Chara';
import type { Property } from '../domain/Property';
import { PropertyKey, propertyKeyDescription } from '../domain/PropertyKey';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

const DELTA_DISPLAY_KEYS: PropertyKey[] = [
  PropertyKey.hp,
  PropertyKey.atk,
  PropertyKey.magicStr,
  PropertyKey.def,
  PropertyKey.magicDef,
  PropertyKey.physicalCritical,
  PropertyKey.magicCritical,
  PropertyKey.energyRecoveryRate,
  PropertyKey.energyReduceRate,
  PropertyKey.dodge,
  PropertyKey.lifeSteal,
  PropertyKey.hpRecoveryRate,
  PropertyKey.accuracy,
];

const SORT_OPTIONS: { key: PropertyKey; labelKey?: string }[] = [
  { key: PropertyKey.energyRecoveryRate },
  { key: PropertyKey.energyReduceRate },
  { key: PropertyKey.atk },
  { key: PropertyKey.magicStr },
  { key: PropertyKey.def },
  { key: PropertyKey.magicDef },
  { key: PropertyKey.physicalCritical },
  { key: PropertyKey.magicCritical },
  { key: PropertyKey.hp },
];

interface ComparisonRow {
  chara: Chara;
  delta: Property;
}

export function RankComparisonPage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const charas = useCharaStore((s) => s.charas);
  const maxCharaRank = useCharaStore((s) => s.maxCharaRank);
  const hasTalentTable = useCharaStore((s) => s.hasTalentTable);
  const loading = useCharaStore((s) => s.loading);

  const [rankFrom, setRankFrom] = useState(Math.max(1, maxCharaRank - 1));
  const [rankTo, setRankTo] = useState(Math.max(2, maxCharaRank));
  const [search, setSearch] = useState('');
  const [positionFilter, setPositionFilter] = useState<0 | 1 | 2 | 3>(0);
  const [atkFilter, setAtkFilter] = useState<0 | 1 | 2>(0);
  const [elementFilter, setElementFilter] = useState(0);
  const [sortKey, setSortKey] = useState<PropertyKey>(PropertyKey.energyRecoveryRate);
  const [sortDesc, setSortDesc] = useState(true);

  useEffect(() => {
    if (maxCharaRank >= 2) {
      setRankFrom(maxCharaRank - 1);
      setRankTo(maxCharaRank);
    }
  }, [maxCharaRank]);

  const rankOptions = useMemo(() => {
    const arr: number[] = [];
    for (let r = maxCharaRank; r >= 2; r--) arr.push(r);
    return arr;
  }, [maxCharaRank]);

  const rows = useMemo<ComparisonRow[]>(() => {
    const q = search.trim().toLowerCase();
    const list: ComparisonRow[] = [];

    for (const chara of charas) {
      if (positionFilter !== 0 && chara.position !== positionFilter) continue;
      if (atkFilter !== 0 && chara.atkType !== atkFilter) continue;
      if (elementFilter !== 0 && chara.element !== elementFilter) continue;
      if (
        q &&
        !chara.unitName.toLowerCase().includes(q) &&
        !chara.kana.toLowerCase().includes(q) &&
        !String(chara.unitId).includes(q)
      ) {
        continue;
      }

      const propFrom = computeCharaProperty(chara, { rank: rankFrom });
      const propTo = computeCharaProperty(chara, { rank: rankTo });
      list.push({
        chara,
        delta: propTo.roundThenSubtract(propFrom),
      });
    }

    list.sort((a, b) => {
      const va = a.delta.getRounded(sortKey);
      const vb = b.delta.getRounded(sortKey);
      const cmp = va - vb || a.chara.unitId - b.chara.unitId;
      return sortDesc ? -cmp : cmp;
    });

    return list;
  }, [charas, rankFrom, rankTo, search, positionFilter, atkFilter, elementFilter, sortKey, sortDesc]);

  if (dbStatus !== 'ready') return <DbSetupView />;
  if (loading && charas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingData}</span>
      </div>
    );
  }

  const elementLabel = (el: number) =>
    el === 1 ? w.talentFire : el === 2 ? w.talentWater : el === 3 ? w.talentWind : el === 4 ? w.talentLight : w.talentDark;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">
          {t('title_rank_comparison')}
          <span className="ml-2 text-sm font-medium text-slate-400 tabular-nums">
            (R{rankFrom} → R{rankTo})
          </span>
        </h1>
      </div>

      {/* Controls Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-slate-500">
              {w.rankFromLabel}
            </label>
            <select
              value={rankFrom}
              onChange={(e) => setRankFrom(Number(e.target.value))}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              {rankOptions.map((r) => (
                <option key={r} value={r}>
                  Rank {r}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setRankFrom(rankTo);
              setRankTo(rankFrom);
            }}
            title={w.swapRanks}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-slate-500">
              {w.rankToLabel}
            </label>
            <select
              value={rankTo}
              onChange={(e) => setRankTo(Number(e.target.value))}
              className="rounded-xl border border-indigo-400 bg-indigo-50/70 px-3 py-2 text-sm font-semibold text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              {rankOptions.map((r) => (
                <option key={r} value={r}>
                  Rank {r}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={w.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Sort delta by"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as PropertyKey)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {propertyKeyDescription(opt.key)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSortDesc((d) => !d)}
              className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              aria-label="Toggle sort order"
            >
              {sortDesc ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            {([0, 1, 2, 3] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPositionFilter(pos)}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                  positionFilter === pos
                    ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {pos === 0 ? w.allFilter : pos === 1 ? w.positionFront : pos === 2 ? w.positionMid : w.positionBack}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            {([0, 1, 2] as const).map((at) => (
              <button
                key={at}
                type="button"
                onClick={() => setAtkFilter(at)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                  atkFilter === at
                    ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {at === 1 && <Swords className="h-3 w-3" />}
                {at === 2 && <Wand2 className="h-3 w-3" />}
                <span>{at === 0 ? w.allFilter : at === 1 ? w.attackPhys : w.attackMag}</span>
              </button>
            ))}
          </div>
          {hasTalentTable && (
            <select
              aria-label="Element"
              value={elementFilter}
              onChange={(e) => setElementFilter(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={0}>{w.talentAll}</option>
              {[1, 2, 3, 4, 5].map((el) => (
                <option key={el} value={el}>
                  {elementLabel(el)}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Comparison Results */}
      <div className="space-y-2">
        {rows.map(({ chara, delta }) => (
          <div
            key={chara.unitId}
            className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row md:items-center gap-3"
          >
            <NavLink
              to={`/characters/${chara.unitId}/analyze`}
              className="flex items-center gap-2.5 w-full md:w-48 shrink-0 group"
            >
              <IconImg
                src={getIconUrl(getCharaIconId(chara), imageCdnBase)}
                alt={chara.unitName}
                className="h-11 w-11 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
              />
              <div className="min-w-0">
                <div className="truncate font-bold text-sm text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {chara.unitName}
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  {chara.unitId} • {chara.searchAreaWidth}
                </div>
              </div>
            </NavLink>

            <div className="flex-1 flex flex-wrap gap-1.5">
              {DELTA_DISPLAY_KEYS.map((key) => {
                const val = delta.getRounded(key);
                if (val === 0 && key !== sortKey) return null;
                const isHighlight = key === sortKey;
                return (
                  <div
                    key={key}
                    className={`rounded-lg border px-2 py-1 text-[11px] tabular-nums ${
                      isHighlight
                        ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-500/50 dark:bg-indigo-500/15'
                        : 'border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40'
                    }`}
                  >
                    <span className="text-slate-500 dark:text-slate-400 mr-1.5">
                      {propertyKeyDescription(key)}
                    </span>
                    <span
                      className={`font-bold ${
                        val > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : val < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500'
                      }`}
                    >
                      {val > 0 ? `+${val.toLocaleString()}` : val.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
