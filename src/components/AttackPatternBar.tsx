import { Repeat } from 'lucide-react';
import {
  getAttackPatternIconUrl,
  type AttackPattern,
  type AttackPatternItem,
} from '../domain/AttackPattern';
import { useI18n } from '../i18n';
import { useSettingsStore } from '../store/settingsStore';
import { IconImg } from './IconImg';

function PatternStepCard({
  item,
  inLoop,
  imageCdnBase,
}: {
  item: AttackPatternItem;
  inLoop: boolean;
  imageCdnBase: string;
}) {
  return (
    <div
      className={`flex flex-col items-center rounded-lg border p-1 transition ${
        inLoop
          ? 'border-indigo-300/70 bg-white/90 dark:border-indigo-500/30 dark:bg-slate-900/90'
          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
      }`}
      title={item.skillText}
    >
      <IconImg
        src={getAttackPatternIconUrl(item, imageCdnBase)}
        alt={item.skillText}
        className="h-9 w-9 rounded-md object-cover bg-slate-200 dark:bg-slate-800"
      />
      <span className="mt-0.5 text-[9px] font-semibold text-slate-600 dark:text-slate-300 max-w-[46px] truncate">
        {item.rawPattern === 1 ? 'ATK' : item.skillClass || item.skillText}
      </span>
    </div>
  );
}

export function AttackPatternBar({
  pattern,
  index,
}: {
  pattern: AttackPattern;
  index?: number;
}) {
  const { w } = useI18n();
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  const hasLoop =
    pattern.loopStart > 0 &&
    pattern.loopEnd > 0 &&
    pattern.loopStart <= pattern.items.length;

  const initialItems = hasLoop ? pattern.items.slice(0, pattern.loopStart - 1) : pattern.items;
  const loopItems = hasLoop
    ? pattern.items.slice(pattern.loopStart - 1, pattern.loopEnd)
    : [];

  return (
    <div className="space-y-2.5">
      {index !== undefined && (
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>Pattern {index + 1}</span>
          {hasLoop && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Repeat className="h-3 w-3" />
              {w.attackPatternLoop} ({pattern.loopStart}–{pattern.loopEnd})
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-stretch gap-3">
        {/* Initial Actions Section */}
        {initialItems.length > 0 && (
          <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-950/50">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {w.attackPatternInitial}
              </span>
              {hasLoop && (
                <span className="text-[10px] text-slate-400 tabular-nums">
                  (1–{initialItems.length})
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {initialItems.map((item, idx) => (
                <PatternStepCard
                  key={`${pattern.patternId}-init-${idx}`}
                  item={item}
                  inLoop={false}
                  imageCdnBase={imageCdnBase}
                />
              ))}
            </div>
          </div>
        )}

        {/* Loop Actions Section */}
        {loopItems.length > 0 && (
          <div className="flex flex-col gap-1.5 rounded-xl border border-indigo-300/80 bg-indigo-50/50 p-2.5 dark:border-indigo-500/40 dark:bg-indigo-500/10">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white dark:bg-indigo-500">
                <Repeat className="h-3 w-3" />
                {w.attackPatternLoop}
              </span>
              <span className="text-[10px] text-indigo-700/80 dark:text-indigo-300/80 tabular-nums">
                ({pattern.loopStart}–{pattern.loopEnd})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {loopItems.map((item, idx) => (
                <PatternStepCard
                  key={`${pattern.patternId}-loop-${idx}`}
                  item={item}
                  inLoop
                  imageCdnBase={imageCdnBase}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
