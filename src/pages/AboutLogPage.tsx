import { Fragment, useState, type ReactNode } from 'react';
import { Copy, Check, Trash2, Search } from 'lucide-react';
import { getIconUrl } from '../db/constants';
import { IconImg } from '../components/IconImg';
import { useI18n } from '../i18n';
import { useSettingsStore } from '../store/settingsStore';

function renderInlineLinks(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const tokenRe = /<a\s+href="(https?:\/\/[^"]+)"[^>]*>([^<]+)<\/a>|(https?:\/\/[^\s<]+)/gi;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const href = match[1] ?? match[3];
    const label = match[2] ?? match[3];
    parts.push(
      <a
        key={key++}
        href={href}
        target="_blank"
        rel="noreferrer"
        className="text-indigo-600 hover:underline dark:text-indigo-400 break-all"
      >
        {label}
      </a>,
    );
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts;
}

function renderSimpleHtmlLinks(raw: string): ReactNode {
  const lines = raw.split(/<br\s*\/?>|\n/i);
  return lines.map((line, idx) => (
    <Fragment key={idx}>
      {idx > 0 && <br />}
      {renderInlineLinks(line)}
    </Fragment>
  ));
}

export function AboutPage() {
  const { t } = useI18n();
  const appIconId = useSettingsStore((s) => s.appIconId);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-8 sm:px-8 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col items-center text-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <IconImg
            src={getIconUrl(appIconId, imageCdnBase)}
            alt={t('app_full_name')}
            className="h-28 w-28 rounded-2xl object-cover shadow-md bg-slate-100 dark:bg-slate-800"
          />
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {t('app_full_name')}
            </h1>
            <p className="mt-1 text-lg font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              {t('about_version', '0.1.0')}
            </p>
          </div>
        </div>

        <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {renderSimpleHtmlLinks(
            t('about_hp').replace(
              'https://github.com/ShizuNyanUwU/KurumiNotes',
              'https://github.com/ShizuNyanUwU/KurumiNotesWeb',
            ),
          )}
        </div>

        <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {renderSimpleHtmlLinks(t('about_translator'))}
        </div>

        <div className="w-full border-t border-slate-200 pt-5 space-y-3 text-left text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>{renderSimpleHtmlLinks(t('about_license'))}</p>
          <p>{t('about_disclaimer')}</p>
        </div>
      </div>
    </div>
  );
}

export function LogPage() {
  const { t, w } = useI18n();
  const logs = useSettingsStore((s) => s.logs);
  const clearLogs = useSettingsStore((s) => s.clearLogs);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const filtered = search.trim()
    ? logs.filter(
        (l) =>
          l.message.toLowerCase().includes(search.toLowerCase()) ||
          l.tag.toLowerCase().includes(search.toLowerCase()),
      )
    : logs;

  const handleCopy = async () => {
    const text = filtered
      .map((l) => `[${l.time}] [${l.level}] [${l.tag}] ${l.message}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{t('title_log')}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? w.logsCopied : w.copyLogs}
          </button>
          <button
            type="button"
            onClick={clearLogs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {w.clearLogs}
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={w.searchPlaceholder}
          className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{w.noLogs}</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
            {filtered.map((entry) => (
              <div key={entry.id} className="px-4 py-2.5 flex items-start gap-3">
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    entry.level === 'E'
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : entry.level === 'W'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                        : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                  }`}
                >
                  {entry.level}
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{new Date(entry.time).toLocaleTimeString()}</span>
                    <span className="font-semibold text-indigo-500">[{entry.tag}]</span>
                  </div>
                  <div className="break-words text-slate-800 dark:text-slate-200">{entry.message}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
