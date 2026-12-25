import { useEffect } from 'react';
import { ArrowRight, Download, Loader2, RefreshCw, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { SERVER_CONFIGS } from '../db/constants';

export function UpdatePromptModal() {
  const { w } = useI18n();
  const updatePrompt = useDbStore((s) => s.updatePrompt);
  const dismissUpdatePrompt = useDbStore((s) => s.dismissUpdatePrompt);
  const downloadCurrentServer = useDbStore((s) => s.downloadCurrentServer);
  const status = useDbStore((s) => s.status);
  const progress = useDbStore((s) => s.progress);

  const isUpdating =
    status === 'checking' ||
    status === 'downloading' ||
    status === 'decompressing' ||
    status === 'opening';

  useEffect(() => {
    if (!updatePrompt?.visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissUpdatePrompt();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [updatePrompt, dismissUpdatePrompt]);

  if (updatePrompt?.visible) {
    const serverLabel = w[SERVER_CONFIGS[updatePrompt.server].labelKey];
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        onClick={dismissUpdatePrompt}
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-modal-title"
      >
        <div
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                <RefreshCw className="h-5 w-5" />
              </div>
              <div>
                <h2 id="update-modal-title" className="font-bold text-base text-slate-900 dark:text-white">
                  {w.updateModalTitle}
                </h2>
                <div className="text-xs text-slate-500">{serverLabel}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissUpdatePrompt}
              aria-label={w.close}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400">
            {w.updateModalMessage}
          </p>

          <div className="flex items-center justify-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-mono dark:bg-slate-950/60">
            <span className="text-slate-500 dark:text-slate-400">v{updatePrompt.currentVersion}</span>
            <ArrowRight className="h-4 w-4 text-indigo-500 shrink-0" />
            <span className="font-bold text-indigo-600 dark:text-indigo-400">
              v{updatePrompt.latestVersion}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={dismissUpdatePrompt}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              {w.updateLaterBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                const srv = updatePrompt.server;
                dismissUpdatePrompt();
                void downloadCurrentServer(srv);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {w.updateNowBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Non-intrusive floating progress pill while updating in background
  if (isUpdating && progress) {
    const label =
      progress.phase === 'checking'
        ? w.dbCheckingUpdate
        : progress.phase === 'downloading'
          ? progress.percent !== null
            ? `${w.updatingDbToast} ${progress.percent}%`
            : w.dbPhaseDownloading
          : progress.phase === 'decompressing'
            ? w.dbPhaseDecompressing
            : w.dbPhaseOpening;

    return (
      <div className="fixed bottom-20 md:bottom-5 right-4 z-40 flex items-center gap-2.5 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs font-medium shadow-lg dark:border-indigo-500/30 dark:bg-slate-900">
        <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
        <span>{label}</span>
      </div>
    );
  }

  return null;
}
