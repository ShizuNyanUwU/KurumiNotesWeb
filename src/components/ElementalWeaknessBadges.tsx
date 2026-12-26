import { useI18n } from '../i18n';

const ELEMENT_STYLES: {
  weak: string;
  neutral: string;
  resist: string;
}[] = [
  {
    weak: 'border-rose-400 bg-rose-100 text-rose-800 dark:border-rose-500/60 dark:bg-rose-500/25 dark:text-rose-200 font-bold',
    neutral: 'border-rose-200/70 bg-rose-50/50 text-rose-700/80 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300/80',
    resist: 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
  },
  {
    weak: 'border-sky-400 bg-sky-100 text-sky-800 dark:border-sky-500/60 dark:bg-sky-500/25 dark:text-sky-200 font-bold',
    neutral: 'border-sky-200/70 bg-sky-50/50 text-sky-700/80 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300/80',
    resist: 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
  },
  {
    weak: 'border-emerald-400 bg-emerald-100 text-emerald-800 dark:border-emerald-500/60 dark:bg-emerald-500/25 dark:text-emerald-200 font-bold',
    neutral: 'border-emerald-200/70 bg-emerald-50/50 text-emerald-700/80 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300/80',
    resist: 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
  },
  {
    weak: 'border-amber-400 bg-amber-100 text-amber-800 dark:border-amber-500/60 dark:bg-amber-500/25 dark:text-amber-200 font-bold',
    neutral: 'border-amber-200/70 bg-amber-50/50 text-amber-700/80 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300/80',
    resist: 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
  },
  {
    weak: 'border-purple-400 bg-purple-100 text-purple-800 dark:border-purple-500/60 dark:bg-purple-500/25 dark:text-purple-200 font-bold',
    neutral: 'border-purple-200/70 bg-purple-50/50 text-purple-700/80 dark:border-purple-500/20 dark:bg-purple-500/10 dark:text-purple-300/80',
    resist: 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
  },
];

export function ElementalWeaknessBadges({
  weakness,
  compact = false,
}: {
  weakness: [number, number, number, number, number] | null | undefined;
  compact?: boolean;
}) {
  const { w } = useI18n();
  if (!weakness) return null;

  const labels = [
    w.talentFire,
    w.talentWater,
    w.talentWind,
    w.talentLight,
    w.talentDark,
  ];

  const entries = weakness
    .map((val, idx) => ({ val, idx, label: labels[idx] }))
    .filter((item) => (!compact ? true : item.val !== 100));

  if (entries.length === 0) return null;

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-1">
        {entries.map(({ val, idx, label }) => {
          const style = val > 100 ? ELEMENT_STYLES[idx].weak : ELEMENT_STYLES[idx].resist;
          return (
            <span
              key={idx}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] tabular-nums ${style}`}
            >
              <span>{label}</span>
              <span>{val}%</span>
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700/70 dark:bg-slate-800/50 space-y-2">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {w.elementalWeaknessLabel}
      </div>
      <div className="flex flex-wrap gap-2">
        {entries.map(({ val, idx, label }) => {
          const style =
            val > 100
              ? ELEMENT_STYLES[idx].weak
              : val < 100
                ? ELEMENT_STYLES[idx].resist
                : ELEMENT_STYLES[idx].neutral;
          return (
            <div
              key={idx}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs tabular-nums ${style}`}
            >
              <span>{label}</span>
              <span>{val}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
