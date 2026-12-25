import { Property } from '../domain/Property';
import { ALL_PROPERTY_KEYS, PropertyKey, propertyKeyDescription } from '../domain/PropertyKey';
import { useI18n } from '../i18n';

export function StatGrid({
  property,
  compareProperty,
  compact = false,
}: {
  property: Property;
  compareProperty?: Property;
  compact?: boolean;
}) {
  const { w } = useI18n();
  const keys = compact
    ? [
        PropertyKey.hp,
        PropertyKey.atk,
        PropertyKey.magicStr,
        PropertyKey.def,
        PropertyKey.magicDef,
        PropertyKey.physicalCritical,
        PropertyKey.magicCritical,
        PropertyKey.energyRecoveryRate,
        PropertyKey.energyReduceRate,
      ]
    : ALL_PROPERTY_KEYS;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {keys.map((key) => {
          const val = property.getRounded(key);
          const diff = compareProperty ? val - compareProperty.getRounded(key) : 0;
          return (
            <div
              key={key}
              className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {propertyKeyDescription(key)}
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {val.toLocaleString()}
                </span>
                {compareProperty && diff !== 0 && (
                  <span
                    className={`text-[11px] font-semibold ${
                      diff > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {diff > 0 ? `+${diff}` : diff}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!compact && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="rounded-lg border border-sky-200/80 bg-sky-50/60 px-3 py-2 dark:border-sky-500/20 dark:bg-sky-500/10">
            <div className="text-[11px] text-sky-700 dark:text-sky-300">{w.ehpPhysLabel}</div>
            <div className="mt-0.5 text-sm font-bold text-sky-900 dark:text-sky-100 tabular-nums">
              {property.getEffectivePhysicalHP().toLocaleString()}
            </div>
          </div>
          <div className="rounded-lg border border-purple-200/80 bg-purple-50/60 px-3 py-2 dark:border-purple-500/20 dark:bg-purple-500/10">
            <div className="text-[11px] text-purple-700 dark:text-purple-300">{w.ehpMagLabel}</div>
            <div className="mt-0.5 text-sm font-bold text-purple-900 dark:text-purple-100 tabular-nums">
              {property.getEffectiveMagicalHP().toLocaleString()}
            </div>
          </div>
          <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 px-3 py-2 dark:border-amber-500/20 dark:bg-amber-500/10">
            <div className="text-[11px] text-amber-700 dark:text-amber-300">{w.tpUpRateLabel}</div>
            <div className="mt-0.5 text-sm font-bold text-amber-900 dark:text-amber-100 tabular-nums">
              {(property.getTpUpRate() * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-3 py-2 dark:border-emerald-500/20 dark:bg-emerald-500/10">
            <div className="text-[11px] text-emerald-700 dark:text-emerald-300">{w.tpRetainLabel}</div>
            <div className="mt-0.5 text-sm font-bold text-emerald-900 dark:text-emerald-100 tabular-nums">
              {property.getTpRemain()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
