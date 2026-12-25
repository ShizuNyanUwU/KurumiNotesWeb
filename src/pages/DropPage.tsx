import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, History, Loader2, Search, Trash2, X } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { getEquipmentIconUrl } from '../db/constants';
import { getCraftItemName } from '../domain/EquipmentCraft';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

export function DropPage() {
  const { t, w } = useI18n();
  const navigate = useNavigate();

  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const lastEquipmentIds = useSettingsStore((s) => s.lastEquipmentIds);
  const setLastEquipmentIds = useSettingsStore((s) => s.setLastEquipmentIds);

  const equipmentList = useCharaStore((s) => s.equipmentList);
  const equipmentMap = useCharaStore((s) => s.equipmentMap);
  const equipmentPieces = useCharaStore((s) => s.equipmentPieces);
  const loading = useCharaStore((s) => s.loading);

  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<number>(-1);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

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

  if (dbStatus !== 'ready') return <DbSetupView />;
  if (loading && equipmentList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingData}</span>
      </div>
    );
  }

  const toggleId = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSearch = () => {
    if (selectedIds.length === 0) return;
    setLastEquipmentIds(selectedIds);
    navigate(`/drop/quests?ids=${selectedIds.join(',')}`);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">{t('title_quest')}</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">{w.dropTabHint}</p>
      </div>

      {/* Selected Tray */}
      <div className="sticky top-14 md:top-0 z-20 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            {w.selectedCount}: {selectedIds.length}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {lastEquipmentIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([...lastEquipmentIds])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                {w.restoreLastSelection} ({lastEquipmentIds.length})
              </button>
            )}
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {w.clearSelection}
              </button>
            )}
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={handleSearch}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              {w.searchQuestsBtn} ({selectedIds.length})
            </button>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            {selectedIds.map((id) => {
              const name = getCraftItemName(id, equipmentMap, equipmentPieces);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleId(id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 pl-1 pr-2 py-0.5 text-xs font-medium text-indigo-800 hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200 cursor-pointer"
                >
                  <IconImg
                    src={getEquipmentIconUrl(id, imageCdnBase)}
                    alt={name}
                    className="h-6 w-6 rounded"
                  />
                  <span className="max-w-[120px] truncate">{name}</span>
                  <X className="h-3 w-3 opacity-70" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={w.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900"
          />
        </div>
        <select
          aria-label="Rarity filter"
          value={rarityFilter}
          onChange={(e) => setRarityFilter(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-800 dark:bg-slate-900"
        >
          <option value={-1}>{w.rarityAll}</option>
          {rarities.map((r) => (
            <option key={r} value={r}>
              Tier {r}
            </option>
          ))}
        </select>
      </div>

      {/* Multi-select Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
        {filtered.map((eq) => {
          const isSelected = selectedIds.includes(eq.equipmentId);
          return (
            <button
              key={eq.equipmentId}
              type="button"
              onClick={() => toggleId(eq.equipmentId)}
              title={`${eq.equipmentName} (${eq.equipmentId})`}
              className={`relative flex flex-col items-center rounded-xl border p-1.5 text-center transition cursor-pointer ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/40 dark:bg-indigo-500/20'
                  : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              {isSelected && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xs">
                  <Check className="h-3 w-3" />
                </span>
              )}
              <IconImg
                src={getEquipmentIconUrl(eq.equipmentId, imageCdnBase)}
                alt={eq.equipmentName}
                className="h-12 w-12 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
              />
              <span className="mt-1 line-clamp-1 w-full text-[10px] font-medium text-slate-700 dark:text-slate-300">
                {eq.equipmentName}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
