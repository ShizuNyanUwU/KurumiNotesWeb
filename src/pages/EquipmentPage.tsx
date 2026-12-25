import { useEffect, useMemo, useState } from 'react';
import { NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { GitFork, Loader2, Package, Search, Users } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { StatGrid } from '../components/StatGrid';
import { getEquipmentIconUrl, getIconUrl } from '../db/constants';
import { getCharaIconId } from '../domain/Chara';
import {
  buildCraftTree,
  getLeafMaterials,
  type CraftNode,
} from '../domain/EquipmentCraft';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

function CraftTreeNode({
  node,
  depth,
  imageCdnBase,
  onSelectEquipment,
}: {
  node: CraftNode;
  depth: number;
  imageCdnBase: string;
  onSelectEquipment: (id: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div
        className="flex items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950/50"
        style={{ marginLeft: depth * 20 }}
      >
        <IconImg
          src={getEquipmentIconUrl(node.itemId, imageCdnBase)}
          alt={node.name}
          className="h-8 w-8 rounded-md bg-slate-200 dark:bg-slate-800 shrink-0"
        />
        <div className="min-w-0 flex-1">
          {node.isEquipment && depth > 0 ? (
            <button
              type="button"
              onClick={() => onSelectEquipment(node.itemId)}
              className="truncate font-semibold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer text-left"
            >
              {node.name}
            </button>
          ) : (
            <div className="truncate font-semibold text-slate-800 dark:text-slate-100">
              {node.name}
            </div>
          )}
          <div className="text-[10px] font-mono text-slate-400">{node.itemId}</div>
        </div>
        <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-700 border border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 tabular-nums">
          ×{node.count}
        </span>
      </div>
      {node.children.length > 0 && (
        <div className="space-y-1.5 border-l-2 border-slate-200 dark:border-slate-800 ml-3 pl-1">
          {node.children.map((child, idx) => (
            <CraftTreeNode
              key={`${node.itemId}-${child.itemId}-${idx}`}
              node={child}
              depth={depth + 1}
              imageCdnBase={imageCdnBase}
              onSelectEquipment={onSelectEquipment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function EquipmentPage() {
  const { t, w } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const setLastEquipmentIds = useSettingsStore((s) => s.setLastEquipmentIds);

  const equipmentList = useCharaStore((s) => s.equipmentList);
  const equipmentMap = useCharaStore((s) => s.equipmentMap);
  const equipmentPieces = useCharaStore((s) => s.equipmentPieces);
  const equipmentUsageMap = useCharaStore((s) => s.equipmentUsageMap);
  const loading = useCharaStore((s) => s.loading);

  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<number>(-1);
  const [enhanceLevel, setEnhanceLevel] = useState(0);

  const selectedIdParam = Number(searchParams.get('id') || 0);
  const selectedEquipment =
    (selectedIdParam && equipmentMap[selectedIdParam]) || null;

  useEffect(() => {
    if (selectedEquipment) {
      setEnhanceLevel(selectedEquipment.maxEnhanceLevel);
    }
  }, [selectedEquipment]);

  const rarities = useMemo(() => {
    const s = new Set<number>();
    for (const eq of equipmentList) {
      if (eq.rarity > 0) s.add(Math.floor(eq.rarity / 10));
    }
    return [...s].sort((a, b) => b - a);
  }, [equipmentList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipmentList.filter((eq) => {
      if (rarityFilter !== -1 && Math.floor(eq.rarity / 10) !== rarityFilter) return false;
      if (q) {
        return (
          eq.equipmentName.toLowerCase().includes(q) ||
          String(eq.equipmentId).includes(q)
        );
      }
      return true;
    });
  }, [equipmentList, search, rarityFilter]);

  const craftTree = useMemo(() => {
    if (!selectedEquipment || selectedEquipment.craftFlg !== 1) return null;
    return buildCraftTree(selectedEquipment.equipmentId, equipmentMap, equipmentPieces);
  }, [selectedEquipment, equipmentMap, equipmentPieces]);

  const leafMaterials = useMemo(() => {
    if (!selectedEquipment || selectedEquipment.craftFlg !== 1) return [];
    return getLeafMaterials(selectedEquipment.equipmentId, equipmentMap, equipmentPieces);
  }, [selectedEquipment, equipmentMap, equipmentPieces]);

  const usageEntries = selectedEquipment
    ? equipmentUsageMap[selectedEquipment.equipmentId] ?? []
    : [];

  if (dbStatus !== 'ready') return <DbSetupView />;
  if (loading && equipmentList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingData}</span>
      </div>
    );
  }

  const handleSelect = (id: number) => {
    setSearchParams({ id: String(id) });
  };

  const handleFindDropQuests = (ids: number[]) => {
    const valid = ids.filter((id) => id > 0);
    if (valid.length === 0) return;
    setLastEquipmentIds(valid);
    navigate(`/drop/quests?ids=${valid.join(',')}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">
          {t('title_equipment')}
          <span className="ml-2 text-sm font-medium text-slate-400 tabular-nums">
            ({filtered.length}/{equipmentList.length})
          </span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List / Picker */}
        <div className="lg:col-span-5 space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={w.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <select
              aria-label="Rarity filter"
              value={rarityFilter}
              onChange={(e) => setRarityFilter(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={-1}>{w.rarityAll}</option>
              {rarities.map((r) => (
                <option key={r} value={r}>
                  Tier {r}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-[65vh] overflow-y-auto grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2 pr-1">
            {filtered.map((eq) => {
              const active = selectedEquipment?.equipmentId === eq.equipmentId;
              return (
                <button
                  key={eq.equipmentId}
                  type="button"
                  onClick={() => handleSelect(eq.equipmentId)}
                  title={`${eq.equipmentName} (${eq.equipmentId})`}
                  className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/40 dark:bg-indigo-500/15'
                      : 'border-slate-200/80 bg-slate-50/40 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950/40'
                  }`}
                >
                  <IconImg
                    src={getEquipmentIconUrl(eq.equipmentId, imageCdnBase)}
                    alt={eq.equipmentName}
                    className="h-11 w-11 rounded-lg object-cover bg-slate-200 dark:bg-slate-800"
                  />
                  <span className="mt-1 line-clamp-1 w-full text-[10px] font-medium text-slate-700 dark:text-slate-300">
                    {eq.equipmentName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Inspector */}
        <div className="lg:col-span-7 space-y-4">
          {!selectedEquipment ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              {w.selectEquipmentHint}
            </div>
          ) : (
            <>
              {/* Header & Basic Info */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <IconImg
                      src={getEquipmentIconUrl(selectedEquipment.equipmentId, imageCdnBase)}
                      alt={selectedEquipment.equipmentName}
                      className="h-16 w-16 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {selectedEquipment.equipmentName}
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span className="font-mono">ID: {selectedEquipment.equipmentId}</span>
                        <span>
                          {w.requireLevelLabel}: {selectedEquipment.requireLevel}
                        </span>
                        <span>
                          {w.salePriceLabel}: {selectedEquipment.salePrice.toLocaleString()}
                        </span>
                        {selectedEquipment.craftFlg === 1 && (
                          <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                            {w.craftableBadge}
                          </span>
                        )}
                      </div>
                      {selectedEquipment.description && (
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                          {selectedEquipment.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleFindDropQuests(
                        leafMaterials.length > 0
                          ? leafMaterials.map((m) => m.itemId)
                          : [selectedEquipment.equipmentId],
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shrink-0"
                  >
                    <Package className="h-3.5 w-3.5" />
                    {w.findDropQuestsBtn}
                  </button>
                </div>

                {/* Enhance Slider */}
                {selectedEquipment.maxEnhanceLevel > 0 && (
                  <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 w-24 shrink-0 tabular-nums">
                      {w.enhanceLevelLabel}: +{enhanceLevel}
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={selectedEquipment.maxEnhanceLevel}
                      value={enhanceLevel}
                      onChange={(e) => setEnhanceLevel(Number(e.target.value))}
                      className="flex-1 accent-indigo-600"
                    />
                    <span className="text-xs text-slate-400 tabular-nums">
                      / {selectedEquipment.maxEnhanceLevel}
                    </span>
                  </div>
                )}

                <StatGrid
                  property={selectedEquipment.getEnhancedProperty(enhanceLevel)}
                  compact
                />
              </section>

              {/* Leaf Materials Summary */}
              {leafMaterials.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm">{w.leafMaterialsTitle}</h3>
                    <button
                      type="button"
                      onClick={() => handleFindDropQuests(leafMaterials.map((m) => m.itemId))}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                    >
                      {w.findDropQuestsBtn} →
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {leafMaterials.map((mat) => (
                      <button
                        key={mat.itemId}
                        type="button"
                        onClick={() => handleFindDropQuests([mat.itemId])}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
                        title={w.findDropQuestsBtn}
                      >
                        <IconImg
                          src={getEquipmentIconUrl(mat.itemId, imageCdnBase)}
                          alt={mat.name}
                          className="h-7 w-7 rounded-md"
                        />
                        <span className="font-medium max-w-[140px] truncate">{mat.name}</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                          ×{mat.count}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Craft Tree */}
              {craftTree && craftTree.children.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <div className="flex items-center gap-2">
                    <GitFork className="h-4 w-4 text-indigo-500" />
                    <h3 className="font-bold text-sm">{w.craftTreeTitle}</h3>
                  </div>
                  <CraftTreeNode
                    node={craftTree}
                    depth={0}
                    imageCdnBase={imageCdnBase}
                    onSelectEquipment={handleSelect}
                  />
                </section>
              )}

              {/* Used By Characters */}
              {usageEntries.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-indigo-500" />
                    <h3 className="font-bold text-sm">
                      {w.usedByCharasTitle} ({usageEntries.length})
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {usageEntries.slice(0, 60).map((u) => (
                      <NavLink
                        key={u.chara.unitId}
                        to={`/characters/${u.chara.unitId}`}
                        className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-1 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950/60"
                        title={`${u.chara.unitName} — ×${u.count} (R${u.ranks.join(', R')})`}
                      >
                        <div className="relative">
                          <IconImg
                            src={getIconUrl(getCharaIconId(u.chara), imageCdnBase)}
                            alt={u.chara.unitName}
                            className="h-10 w-10 rounded-md object-cover"
                          />
                          {u.count > 1 && (
                            <span className="absolute -bottom-1 -right-1 rounded bg-slate-900/85 px-1 text-[9px] font-bold text-white tabular-nums">
                              ×{u.count}
                            </span>
                          )}
                        </div>
                      </NavLink>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
