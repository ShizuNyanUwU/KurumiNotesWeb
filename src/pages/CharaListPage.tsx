import { useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowDown, ArrowUp, Loader2, Search, Sparkles, Swords, Wand2 } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { getIconUrl } from '../db/constants';
import { getCharaIconId, type Chara } from '../domain/Chara';
import { matchesCharaSearch } from '../domain/charaSearch';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

type SortKey =
  | 'release'
  | 'position'
  | 'name'
  | 'atk'
  | 'magicStr'
  | 'hp'
  | 'def'
  | 'magicDef'
  | 'ehpPhys'
  | 'ehpMag'
  | 'physCrit'
  | 'magCrit'
  | 'tpUp'
  | 'tpRetain'
  | 'age'
  | 'height'
  | 'weight';

const ELEMENT_COLORS: Record<number, { bg: string; text: string }> = {
  1: { bg: 'bg-rose-100 dark:bg-rose-500/20', text: 'text-rose-700 dark:text-rose-300' },
  2: { bg: 'bg-sky-100 dark:bg-sky-500/20', text: 'text-sky-700 dark:text-sky-300' },
  3: { bg: 'bg-emerald-100 dark:bg-emerald-500/20', text: 'text-emerald-700 dark:text-emerald-300' },
  4: { bg: 'bg-amber-100 dark:bg-amber-500/20', text: 'text-amber-700 dark:text-amber-300' },
  5: { bg: 'bg-purple-100 dark:bg-purple-500/20', text: 'text-purple-700 dark:text-purple-300' },
};

function parseLeadingNum(s: string): number {
  const m = /(\d+(?:\.\d+)?)/.exec(s || '');
  return m ? Number(m[1]) : 9999;
}

function getSortMetric(c: Chara, key: SortKey): number {
  const p = c.charaProperty;
  switch (key) {
    case 'position':
      return c.searchAreaWidth;
    case 'atk':
      return Math.round(p.atk);
    case 'magicStr':
      return Math.round(p.magicStr);
    case 'hp':
      return Math.round(p.hp);
    case 'def':
      return Math.round(p.def);
    case 'magicDef':
      return Math.round(p.magicDef);
    case 'ehpPhys':
      return p.getEffectivePhysicalHP();
    case 'ehpMag':
      return p.getEffectiveMagicalHP();
    case 'physCrit':
      return Math.round(p.physicalCritical);
    case 'magCrit':
      return Math.round(p.magicCritical);
    case 'tpUp':
      return Math.round(p.energyRecoveryRate);
    case 'tpRetain':
      return p.getTpRemain();
    case 'age':
      return parseLeadingNum(c.age);
    case 'height':
      return parseLeadingNum(c.height);
    case 'weight':
      return parseLeadingNum(c.weight);
    case 'release':
    default:
      return c.startTimeMs || c.unitId;
  }
}

export function CharaListPage() {
  const { t, w } = useI18n();
  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const charas = useCharaStore((s) => s.charas);
  const loading = useCharaStore((s) => s.loading);
  const error = useCharaStore((s) => s.error);
  const hasTalentTable = useCharaStore((s) => s.hasTalentTable);
  const hasRoleTable = useCharaStore((s) => s.hasRoleTable);
  const hasLimitedColumn = useCharaStore((s) => s.hasLimitedColumn);

  const [search, setSearch] = useState('');
  const [unitNameOnly, setUnitNameOnly] = useState(false);
  const [excludeAltName, setExcludeAltName] = useState(false);
  const [positionFilter, setPositionFilter] = useState<0 | 1 | 2 | 3>(0);
  const [atkFilter, setAtkFilter] = useState<0 | 1 | 2>(0);
  const [elementFilter, setElementFilter] = useState<number>(0);
  const [roleFilter, setRoleFilter] = useState<number>(0);
  const [limitedFilter, setLimitedFilter] = useState<'all' | 'limited' | 'permanent'>('all');
  const [onlySixStar, setOnlySixStar] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('release');
  const [sortDesc, setSortDesc] = useState(true);

  const roleLabel = (r: number) => {
    switch (r) {
      case 1:
        return w.roleAttacker;
      case 2:
        return w.roleBreaker;
      case 3:
        return w.roleBuffer;
      case 4:
        return w.roleDebuffer;
      case 5:
        return w.roleBooster;
      case 6:
        return w.roleHealer;
      case 7:
        return w.roleTank;
      case 8:
        return w.roleJammer;
      default:
        return '';
    }
  };

  const elementLabel = (el: number) => {
    switch (el) {
      case 1:
        return w.talentFire;
      case 2:
        return w.talentWater;
      case 3:
        return w.talentWind;
      case 4:
        return w.talentLight;
      case 5:
        return w.talentDark;
      default:
        return '';
    }
  };

  const posLabel = (pos: 1 | 2 | 3) =>
    pos === 1 ? w.positionFront : pos === 2 ? w.positionMid : w.positionBack;

  const filtered = useMemo(() => {
    const searchOptions = { unitNameOnly, excludeAltName };
    const list = charas.filter((c) => {
      if (positionFilter !== 0 && c.position !== positionFilter) return false;
      if (atkFilter !== 0 && c.atkType !== atkFilter) return false;
      if (elementFilter !== 0 && c.element !== elementFilter) return false;
      if (roleFilter !== 0 && c.role !== roleFilter) return false;
      if (limitedFilter === 'limited' && !c.isLimited) return false;
      if (limitedFilter === 'permanent' && c.isLimited) return false;
      if (onlySixStar && c.maxRarity < 6) return false;
      if (!matchesCharaSearch(c, search, searchOptions)) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortKey === 'name') {
        const cmp = a.unitName.localeCompare(b.unitName);
        return sortDesc ? -cmp : cmp;
      }
      const va = getSortMetric(a, sortKey);
      const vb = getSortMetric(b, sortKey);
      const cmp = va - vb || a.unitId - b.unitId;
      return sortDesc ? -cmp : cmp;
    });

    return list;
  }, [
    charas,
    search,
    unitNameOnly,
    excludeAltName,
    positionFilter,
    atkFilter,
    elementFilter,
    roleFilter,
    limitedFilter,
    onlySixStar,
    sortKey,
    sortDesc,
  ]);

  if (dbStatus !== 'ready') {
    return <DbSetupView />;
  }

  if (loading && charas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        <p className="text-sm font-medium">{w.loadingData}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
        {error}
      </div>
    );
  }

  const formatMetric = (c: Chara) => {
    switch (sortKey) {
      case 'release':
        return c.startTime ? c.startTime.slice(0, 10) : `#${c.unitId}`;
      case 'position':
        return `${c.searchAreaWidth}`;
      case 'name':
        return `${c.searchAreaWidth}`;
      case 'age':
        return c.age || '-';
      case 'height':
        return c.height ? `${c.height}cm` : '-';
      case 'weight':
        return c.weight ? `${c.weight}kg` : '-';
      default:
        return getSortMetric(c, sortKey).toLocaleString();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t('title_chara_list')}
          <span className="ml-2 text-sm font-medium text-slate-400 tabular-nums">
            ({filtered.length}/{charas.length})
          </span>
        </h1>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={w.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort by"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="release">{w.sortReleaseDate}</option>
              <option value="position">{w.sortPosition}</option>
              <option value="name">{w.sortName}</option>
              <option value="atk">{t('ATK')}</option>
              <option value="magicStr">{t('Magic_STR')}</option>
              <option value="hp">{t('HP')}</option>
              <option value="def">{t('DEF')}</option>
              <option value="magicDef">{t('Magic_DEF')}</option>
              <option value="ehpPhys">{w.ehpPhysLabel}</option>
              <option value="ehpMag">{w.ehpMagLabel}</option>
              <option value="physCrit">{t('Physical_Critical')}</option>
              <option value="magCrit">{t('Magic_Critical')}</option>
              <option value="tpUp">{t('Energy_Recovery_Rate')}</option>
              <option value="tpRetain">{t('Energy_Reduce_Rate')}</option>
              <option value="age">Age</option>
              <option value="height">Height</option>
              <option value="weight">Weight</option>
            </select>
            <button
              type="button"
              onClick={() => setSortDesc((d) => !d)}
              className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              aria-label="Toggle sort order"
            >
              {sortDesc ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Position pills */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            {([0, 1, 2, 3] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPositionFilter(pos)}
                className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                  positionFilter === pos
                    ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {pos === 0 ? w.allFilter : posLabel(pos)}
              </button>
            ))}
          </div>

          {/* Attack type pills */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            {([0, 1, 2] as const).map((at) => (
              <button
                key={at}
                type="button"
                onClick={() => setAtkFilter(at)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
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

          {/* Element select */}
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

          {/* Role select */}
          {hasRoleTable && (
            <select
              aria-label="Role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={0}>{w.roleAll}</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          )}

          {/* Limited / Permanent select */}
          {hasLimitedColumn && (
            <select
              aria-label="Availability"
              value={limitedFilter}
              onChange={(e) => setLimitedFilter(e.target.value as 'all' | 'limited' | 'permanent')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="all">{w.availabilityAll}</option>
              <option value="limited">{w.limitedBadge}</option>
              <option value="permanent">{w.permanentBadge}</option>
            </select>
          )}

          {/* 6-star toggle */}
          <button
            type="button"
            onClick={() => setOnlySixStar((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-medium transition cursor-pointer ${
              onlySixStar
                ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40'
                : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>{w.onlySixStar}</span>
          </button>

          {/* Search scope toggles */}
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={unitNameOnly}
              onChange={(e) => setUnitNameOnly(e.target.checked)}
              className="accent-indigo-600"
            />
            <span>{w.searchUnitNameOnly}</span>
          </label>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={excludeAltName}
              onChange={(e) => setExcludeAltName(e.target.checked)}
              className="accent-indigo-600"
            />
            <span>{w.searchExcludeAltName}</span>
          </label>
        </div>
      </div>

      {/* Character Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          {w.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((c) => {
            const iconId = getCharaIconId(c);
            const elStyle = ELEMENT_COLORS[c.element];
            return (
              <NavLink
                key={c.unitId}
                to={`/characters/${c.unitId}`}
                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
              >
                <div className="relative shrink-0">
                  <IconImg
                    src={getIconUrl(iconId, imageCdnBase)}
                    alt={c.unitName}
                    className="h-14 w-14 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                  />
                  {c.maxRarity >= 6 && (
                    <span className="absolute -top-1 -right-1 rounded-full bg-amber-500 px-1.5 py-0.2 text-[9px] font-bold text-white shadow-xs">
                      6★
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="truncate font-bold text-sm text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {c.unitName}
                  </div>
                  <div className="space-y-1 text-[10px] font-semibold">
                    {/* Row 1: Position / Attack Type / Element */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 ${
                          c.position === 1
                            ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                            : c.position === 2
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
                        }`}
                      >
                        {posLabel(c.position)} {c.searchAreaWidth}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {c.atkType === 1 ? w.attackPhys : w.attackMag}
                      </span>
                      {c.element > 0 && elStyle && (
                        <span className={`rounded px-1.5 py-0.5 ${elStyle.bg} ${elStyle.text}`}>
                          {elementLabel(c.element)}
                        </span>
                      )}
                    </div>
                    {/* Row 2: Role / Limited (always fixed on row 2 for uniform card rhythm) */}
                    {(hasRoleTable || hasLimitedColumn) && (
                      <div className="flex min-h-[18px] flex-wrap items-center gap-1.5">
                        {c.role > 0 && (
                          <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                            {roleLabel(c.role)}
                          </span>
                        )}
                        {hasLimitedColumn && c.isLimited && (
                          <span className="rounded bg-pink-100 px-1.5 py-0.5 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300">
                            {w.limitedBadge}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="font-mono text-[10px] opacity-70">{c.unitId}</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {formatMetric(c)}
                    </span>
                  </div>
                </div>
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
