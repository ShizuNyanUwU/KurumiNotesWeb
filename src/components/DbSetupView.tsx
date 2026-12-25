import { NavLink } from 'react-router-dom';
import { Download, Info, Loader2, Settings } from 'lucide-react';
import { SERVER_CONFIGS, getIconUrl } from '../db/constants';
import { IconImg } from './IconImg';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DbSetupView({ compact = false }: { compact?: boolean }) {
  const { w } = useI18n();
  const server = useSettingsStore((s) => s.server);
  const setServer = useSettingsStore((s) => s.setServer);
  const corsProxyUrl = useSettingsStore((s) => s.corsProxyUrl);
  const appIconId = useSettingsStore((s) => s.appIconId);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const status = useDbStore((s) => s.status);
  const progress = useDbStore((s) => s.progress);
  const error = useDbStore((s) => s.error);
  const bootstrap = useDbStore((s) => s.bootstrap);
  const downloadCurrentServer = useDbStore((s) => s.downloadCurrentServer);

  const cfg = SERVER_CONFIGS[server];
  const isBusy =
    status === 'initializing' ||
    status === 'checking' ||
    status === 'downloading' ||
    status === 'decompressing' ||
    status === 'opening';

  const canDirectDownload = cfg.supportsDirectCors || corsProxyUrl.trim().length > 0;

  const handleSwitchToNinon = () => {
    if (isBusy) return;
    setServer('jp_ninon');
    void bootstrap('jp_ninon');
  };

  const phaseText =
    progress?.phase === 'checking'
      ? w.dbCheckingUpdate
      : progress?.phase === 'downloading'
        ? w.dbPhaseDownloading
        : progress?.phase === 'decompressing'
          ? w.dbPhaseDecompressing
          : progress?.phase === 'opening'
            ? w.dbPhaseOpening
            : w.dbCheckingUpdate;

  const steps: { id: 'downloading' | 'decompressing' | 'opening'; label: string }[] = [
    { id: 'downloading', label: '1. Download' },
    { id: 'decompressing', label: '2. Decompress' },
    { id: 'opening', label: '3. Open' },
  ];

  const activeStepIndex =
    progress?.phase === 'downloading'
      ? 0
      : progress?.phase === 'decompressing'
        ? 1
        : progress?.phase === 'opening'
          ? 2
          : -1;

  return (
    <div className={compact ? '' : 'max-w-lg mx-auto py-8 md:py-16'}>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6">
        {!compact && (
          <div className="text-center space-y-3">
            <IconImg
              src={getIconUrl(appIconId, imageCdnBase)}
              alt="KurumiNote"
              className="mx-auto h-14 w-14 rounded-2xl object-cover shadow-md bg-slate-100 dark:bg-slate-800"
            />
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {w.dbSetupTitle}
              </h1>
            </div>
          </div>
        )}

        {/* Active non-Ninon server notice */}
        {server !== 'jp_ninon' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
            <div className="flex items-start gap-2 text-amber-900 dark:text-amber-200">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="font-semibold">{w[cfg.labelKey]}</div>
                <p className="opacity-85 mt-0.5">
                  {canDirectDownload ? w.dbDownloadBtn : w.proxyRequiredHint}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleSwitchToNinon}
                className="rounded-lg bg-white border border-amber-300 px-2.5 py-1.5 font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-50 dark:bg-slate-900 dark:border-amber-500/40 dark:text-amber-200 cursor-pointer"
              >
                {w.dbSwitchToNinon}
              </button>
            </div>
          </div>
        )}

        {/* Primary Download Button */}
        {canDirectDownload ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void downloadCurrentServer(server)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-md transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isBusy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{phaseText}</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>{w.dbDownloadBtn}</span>
              </>
            )}
          </button>
        ) : (
          <div className="flex justify-center">
            <NavLink
              to="/settings"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <Settings className="h-4 w-4" />
              <span>{w.openSettings}</span>
            </NavLink>
          </div>
        )}

        {/* Live Progress Box */}
        {isBusy && progress && (
          <div className="space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {phaseText}
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {progress.loadedBytes > 0
                  ? progress.totalBytes > 0 && progress.phase === 'downloading'
                    ? `${formatBytes(progress.loadedBytes)} / ${formatBytes(progress.totalBytes)}`
                    : formatBytes(progress.loadedBytes)
                  : ''}
                {progress.percent !== null ? ` (${progress.percent}%)` : ''}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full bg-indigo-600 transition-all duration-150 ${
                  progress.percent === null ? 'w-2/5 animate-pulse' : ''
                }`}
                style={progress.percent !== null ? { width: `${progress.percent}%` } : undefined}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[10px] font-medium pt-0.5">
              {steps.map((step, idx) => (
                <span
                  key={step.id}
                  className={
                    idx < activeStepIndex
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : idx === activeStepIndex
                        ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-400 dark:text-slate-500'
                  }
                >
                  {step.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Error Box */}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 break-words">
            {error}
          </div>
        )}

        {/* Subtle footer link to Settings */}
        <div className="text-center pt-1">
          <NavLink
            to="/settings"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>{w.dbOtherServersLink}</span>
          </NavLink>
        </div>
      </div>
    </div>
  );
}
