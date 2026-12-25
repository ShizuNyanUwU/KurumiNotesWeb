import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  FileUp,
  Image,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { IconImg } from '../components/IconImg';
import { dbClient } from '../db/client';
import { SERVER_CONFIGS, SERVER_ORDER, getIconUrl, type ServerKey } from '../db/constants';
import { getCharaIconId } from '../domain/Chara';
import { matchesCharaSearch } from '../domain/charaSearch';
import { SUPPORTED_LOCALES, useI18n, type Locale } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { DEFAULT_APP_ICON_ID, useSettingsStore, type ThemeMode } from '../store/settingsStore';

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SettingsPage() {
  const { t, tArray, w, locale, setLocale } = useI18n();
  const server = useSettingsStore((s) => s.server);
  const setServer = useSettingsStore((s) => s.setServer);
  const expressionStyle = useSettingsStore((s) => s.expressionStyle);
  const setExpressionStyle = useSettingsStore((s) => s.setExpressionStyle);
  const limitClanBattleNum = useSettingsStore((s) => s.limitClanBattleNum);
  const setLimitClanBattleNum = useSettingsStore((s) => s.setLimitClanBattleNum);
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const corsProxyUrl = useSettingsStore((s) => s.corsProxyUrl);
  const setCorsProxyUrl = useSettingsStore((s) => s.setCorsProxyUrl);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const setImageCdnBase = useSettingsStore((s) => s.setImageCdnBase);
  const appIconId = useSettingsStore((s) => s.appIconId);
  const setAppIconId = useSettingsStore((s) => s.setAppIconId);

  const charas = useCharaStore((s) => s.charas);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [iconSearch, setIconSearch] = useState('');

  const matchedIconChara = useMemo(
    () =>
      charas.find(
        (c) =>
          getCharaIconId(c, c.maxRarity) === appIconId ||
          getCharaIconId(c, 3) === appIconId ||
          c.prefabId + 10 === appIconId,
      ) ?? null,
    [charas, appIconId],
  );

  const filteredIconCharas = useMemo(() => {
    const q = iconSearch.trim();
    if (!q) return charas;
    return charas.filter((c) =>
      matchesCharaSearch(c, q, { unitNameOnly: false, excludeAltName: false }),
    );
  }, [charas, iconSearch]);

  const dbStatus = useDbStore((s) => s.status);
  const dbInfo = useDbStore((s) => s.info);
  const dbError = useDbStore((s) => s.error);
  const cachedMeta = useDbStore((s) => s.cachedMeta);
  const updateInfo = useDbStore((s) => s.updateInfo);
  const bootstrap = useDbStore((s) => s.bootstrap);
  const downloadCurrentServer = useDbStore((s) => s.downloadCurrentServer);
  const importFile = useDbStore((s) => s.importFile);
  const checkUpdate = useDbStore((s) => s.checkUpdate);
  const clearServerCache = useDbStore((s) => s.clearServerCache);

  const [diagOpen, setDiagOpen] = useState(false);
  const [tables, setTables] = useState<string[]>([]);
  const [tableFilter, setTableFilter] = useState('');

  useEffect(() => {
    if (!dbInfo?.ready) {
      setTables([]);
      return;
    }
    void dbClient
      .listTables()
      .then(setTables)
      .catch(() => setTables([]));
  }, [dbInfo]);

  const filteredTables = useMemo(() => {
    const q = tableFilter.trim().toLowerCase();
    return q ? tables.filter((tb) => tb.toLowerCase().includes(q)) : tables;
  }, [tables, tableFilter]);

  const fileRef = useRef<HTMLInputElement>(null);
  const isBusy =
    dbStatus === 'initializing' ||
    dbStatus === 'checking' ||
    dbStatus === 'downloading' ||
    dbStatus === 'decompressing' ||
    dbStatus === 'opening';

  const expressionOptions = tArray('setting_kill_expression_options');
  const fallbackExpr = ['Values', 'Formulas', 'Original'];

  const handleServerChange = (next: ServerKey) => {
    setServer(next);
    void bootstrap(next);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t('title_setting')}
        </h1>
      </div>

      {/* Database Management Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-indigo-500" />
            <h2 className="font-semibold text-base">{w.dbManagerTitle}</h2>
          </div>
          {dbStatus === 'ready' && dbInfo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {w.dbCachedBadge}
            </span>
          )}
        </div>

        {/* Active DB Stats */}
        {dbInfo && dbInfo.ready ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-950/60">
            <div>
              <div className="text-slate-500">{w.dbStatsVersion}</div>
              <div className="mt-0.5 font-semibold text-sm tabular-nums">
                {dbInfo.version > 0 ? dbInfo.version : 'Local'}
              </div>
            </div>
            <div>
              <div className="text-slate-500">{w.dbStatsSize}</div>
              <div className="mt-0.5 font-semibold text-sm tabular-nums">
                {formatBytes(dbInfo.sizeBytes)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">{w.dbStatsTables}</div>
              <div className="mt-0.5 font-semibold text-sm tabular-nums">{dbInfo.tableCount}</div>
            </div>
            <div>
              <div className="text-slate-500">{w.dbStatsUnits}</div>
              <div className="mt-0.5 font-semibold text-sm tabular-nums">{dbInfo.unitCount}</div>
            </div>
            <div className="col-span-2">
              <div className="text-slate-500">{w.dbStatsSource}</div>
              <div className="mt-0.5 font-medium truncate">{dbInfo.source}</div>
            </div>
            <div className="col-span-2">
              <div className="text-slate-500">{w.dbStatsUpdated}</div>
              <div className="mt-0.5 font-medium tabular-nums">
                {new Date(dbInfo.updatedAt).toLocaleString()}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
            {w.dbNotLoaded}
          </div>
        )}

        {updateInfo.hasUpdate !== null && !updateInfo.checking && (
          <div
            className={`rounded-lg px-3 py-2 text-xs font-medium ${
              updateInfo.hasUpdate
                ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
            }`}
          >
            {updateInfo.hasUpdate
              ? `${w.dbUpdateAvailable}: ${updateInfo.latestVersion}`
              : `${w.dbUpToDate} (${updateInfo.latestVersion})`}
          </div>
        )}

        {(dbError || updateInfo.error) && (
          <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {dbError || updateInfo.error}
          </div>
        )}

        {!SERVER_CONFIGS[server].supportsDirectCors && !corsProxyUrl.trim() && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
            <div className="flex items-start gap-2.5 text-xs">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="space-y-2 min-w-0 flex-1">
                <div>
                  <div className="font-semibold text-amber-900 dark:text-amber-200">
                    {w.dbCorsNoticeTitle}
                  </div>
                  <p className="mt-0.5 text-amber-800 dark:text-amber-300/90">
                    {w.dbCorsNoticeBody}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={SERVER_CONFIGS[server].dbDownloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-slate-900 dark:text-amber-200"
                  >
                    <ExternalLink className="h-3 w-3" />
                    {new URL(SERVER_CONFIGS[server].dbDownloadUrl).hostname} (.db.br)
                  </a>
                  {SERVER_CONFIGS[server].backupDbDownloadUrl && (
                    <a
                      href={SERVER_CONFIGS[server].backupDbDownloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-slate-900 dark:text-amber-200"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {new URL(SERVER_CONFIGS[server].backupDbDownloadUrl!).hostname} (.db.br)
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isBusy || updateInfo.checking}
            onClick={() => void checkUpdate()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${updateInfo.checking ? 'animate-spin' : ''}`} />
            {w.dbCheckUpdateBtn}
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => void downloadCurrentServer(server)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
          >
            {isBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {dbInfo ? w.dbRedownloadBtn : w.dbDownloadBtn}
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".db,.br,.sqlite,.sqlite3"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importFile(file, server);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            disabled={isBusy}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
          >
            <FileUp className="h-3.5 w-3.5" />
            {w.dbSelectFileBtn}
          </button>

          {cachedMeta.some((m) => m.server === server) && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void clearServerCache(server)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {w.dbClearCache}
            </button>
          )}
        </div>
      </section>

      {/* Database Diagnostics (Collapsible) */}
      {dbInfo?.ready && (
        <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          <button
            type="button"
            onClick={() => setDiagOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Database className="h-4 w-4 text-indigo-500 shrink-0" />
              <span className="font-semibold text-sm">{w.dbDiagnosticsTitle}</span>
              <span className="text-xs text-slate-400 tabular-nums">({tables.length})</span>
            </div>
            {diagOpen ? (
              <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            )}
          </button>

          {diagOpen && (
            <div className="border-t border-slate-100 px-5 py-4 space-y-3 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  {w.sampleTablesLabel} ({filteredTables.length}/{tables.length})
                </span>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={tableFilter}
                    onChange={(e) => setTableFilter(e.target.value)}
                    placeholder={w.searchPlaceholder}
                    className="rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex flex-wrap gap-1.5">
                  {filteredTables.map((tb) => (
                    <span
                      key={tb}
                      className="rounded-md bg-white px-2 py-0.5 text-[11px] font-mono text-slate-700 border border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800"
                    >
                      {tb}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* General Settings Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {/* Server */}
        <div className="py-3 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-sm font-medium">{t('setting_server')}</div>
            <div className="text-xs text-slate-500">
              {SERVER_CONFIGS[server].supportsDirectCors
                ? w.serverJpNinonHint
                : w.proxyRequiredHint}
            </div>
          </div>
          <select
            value={server}
            onChange={(e) => handleServerChange(e.target.value as ServerKey)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {SERVER_ORDER.map((key) => (
              <option key={key} value={key}>
                {w[SERVER_CONFIGS[key].labelKey]}
              </option>
            ))}
          </select>
        </div>

        {/* Language */}
        <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-sm font-medium">{t('setting_language_dialog_title')}</div>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {SUPPORTED_LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel}
              </option>
            ))}
          </select>
        </div>

        {/* Skill Formulas */}
        <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-sm font-medium">{t('setting_kill_expression_title')}</div>
            <div className="text-xs text-slate-500">{t('setting_kill_expression_summary')}</div>
          </div>
          <select
            value={expressionStyle}
            onChange={(e) => setExpressionStyle(Number(e.target.value) as 0 | 1 | 2)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {[0, 1, 2].map((idx) => (
              <option key={idx} value={idx}>
                {expressionOptions[idx] ?? fallbackExpr[idx]}
              </option>
            ))}
          </select>
        </div>

        {/* Limit Clan Battle */}
        <div className="py-3 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">{t('setting_limit_clan_battle_num')}</div>
            <div className="text-xs text-slate-500">
              {t('setting_limit_clan_battle_num_description')}
            </div>
          </div>
          <input
            type="checkbox"
            checked={limitClanBattleNum}
            onChange={(e) => setLimitClanBattleNum(e.target.checked)}
            className="h-4 w-4 accent-indigo-600 rounded cursor-pointer"
          />
        </div>

        {/* App Icon */}
        <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <IconImg
              src={getIconUrl(appIconId, imageCdnBase)}
              alt="App Icon"
              className="h-10 w-10 shrink-0 rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
            />
            <div className="min-w-0">
              <div className="text-sm font-medium">{w.appIconLabel}</div>
              <div className="text-xs text-slate-500 truncate">
                {matchedIconChara?.unitName ??
                  (appIconId === DEFAULT_APP_ICON_ID ? w.appIconDefaultName : `#${appIconId}`)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIconSearch('');
                setIconPickerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Image className="h-3.5 w-3.5" />
              {w.appIconChangeBtn}
            </button>
            {appIconId !== DEFAULT_APP_ICON_ID && (
              <button
                type="button"
                onClick={() => setAppIconId(DEFAULT_APP_ICON_ID)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {w.appIconResetBtn}
              </button>
            )}
          </div>
        </div>

        {/* Theme */}
        <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-sm font-medium">{w.themeLabel}</div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
            {(['system', 'light', 'dark'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  theme === mode
                    ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {mode === 'system' ? w.themeSystem : mode === 'light' ? w.themeLight : w.themeDark}
              </button>
            ))}
          </div>
        </div>

        {/* CORS Proxy */}
        <div className="py-3 space-y-1.5">
          <label className="block text-sm font-medium">{w.dbProxyLabel}</label>
          <input
            type="url"
            value={corsProxyUrl}
            onChange={(e) => setCorsProxyUrl(e.target.value)}
            placeholder={w.dbProxyPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
          />
          <p className="text-xs text-slate-500">{w.dbProxyHint}</p>
        </div>

        {/* Image CDN */}
        <div className="py-3 last:pb-0 space-y-1.5">
          <label className="block text-sm font-medium">{w.dbImageCdnLabel}</label>
          <input
            type="url"
            value={imageCdnBase}
            onChange={(e) => setImageCdnBase(e.target.value)}
            placeholder="https://redive.estertion.win"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
          />
          <p className="text-xs text-slate-500">{w.dbImageCdnHint}</p>
        </div>
      </section>

      {/* Links to About & Logs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NavLink
          to="/about"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
        >
          <Info className="h-5 w-5 text-indigo-500" />
          <span>{t('setting_about')}</span>
        </NavLink>
        <NavLink
          to="/logs"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
        >
          <ScrollText className="h-5 w-5 text-indigo-500" />
          <span>{t('title_log')}</span>
        </NavLink>
      </div>

      {/* App Icon Picker Modal */}
      {iconPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setIconPickerOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="font-semibold text-base">{w.appIconPickerTitle}</h3>
              <button
                type="button"
                onClick={() => setIconPickerOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label={w.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {charas.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                {w.appIconNeedDbHint}
              </div>
            ) : (
              <>
                <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={iconSearch}
                      onChange={(e) => setIconSearch(e.target.value)}
                      placeholder={w.searchPlaceholder}
                      autoFocus
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  {filteredIconCharas.length === 0 ? (
                    <div className="py-8 text-center text-sm text-slate-500">{w.noResults}</div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
                      {filteredIconCharas.map((c) => {
                        const iconId = getCharaIconId(c);
                        const active = iconId === appIconId;
                        return (
                          <button
                            key={c.unitId}
                            type="button"
                            onClick={() => {
                              setAppIconId(iconId);
                              setIconPickerOpen(false);
                            }}
                            className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition cursor-pointer ${
                              active
                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15'
                                : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900/80'
                            }`}
                          >
                            <IconImg
                              src={getIconUrl(iconId, imageCdnBase)}
                              alt={c.unitName}
                              className="h-12 w-12 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                            />
                            <span className="line-clamp-2 text-[11px] font-medium leading-tight text-slate-700 dark:text-slate-200">
                              {c.unitName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
