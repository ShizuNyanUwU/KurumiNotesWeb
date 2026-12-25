import { NavLink, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Shield } from 'lucide-react';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { StatGrid } from '../components/StatGrid';
import { getEquipmentIconUrl, getIconUrl } from '../db/constants';
import { getCharaIconId } from '../domain/Chara';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

export function CharaProfilePage() {
  const { id } = useParams<{ id: string }>();
  const unitId = Number(id);
  const { w } = useI18n();

  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const chara = useCharaStore((s) => s.charaMap[unitId]);
  const loading = useCharaStore((s) => s.loading);

  if (dbStatus !== 'ready') return <DbSetupView />;
  if (loading && !chara) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingData}</span>
      </div>
    );
  }
  if (!chara) {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-sm text-slate-500">{w.noResults}</p>
        <NavLink to="/characters" className="text-sm text-indigo-600 hover:underline">
          ← {w.backToList}
        </NavLink>
      </div>
    );
  }

  const ranks = Object.keys(chara.rankEquipments)
    .map(Number)
    .sort((a, b) => b - a);

  const infoFields = [
    { label: 'Actual Name', value: chara.actualName },
    { label: 'Guild', value: chara.guild },
    { label: 'CV', value: chara.voice },
    { label: 'Race', value: chara.race },
    { label: 'Age', value: chara.age },
    { label: 'Birthday', value: chara.birthMonth && chara.birthDay ? `${chara.birthMonth}/${chara.birthDay}` : '' },
    { label: 'Height', value: chara.height ? `${chara.height} cm` : '' },
    { label: 'Weight', value: chara.weight ? `${chara.weight} kg` : '' },
    { label: 'Blood Type', value: chara.bloodType },
    { label: 'Favorite', value: chara.favorite },
  ];

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-2">
        <NavLink
          to={`/characters/${chara.unitId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {chara.unitName}
        </NavLink>
      </div>

      {/* Biography */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-4">
          <IconImg
            src={getIconUrl(getCharaIconId(chara), imageCdnBase)}
            alt={chara.unitName}
            className="h-16 w-16 rounded-xl object-cover bg-slate-100 dark:bg-slate-800"
          />
          <div>
            <h1 className="text-xl font-bold">{chara.unitName}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{chara.kana}</p>
            {chara.catchCopy && (
              <p className="text-xs italic text-indigo-600 dark:text-indigo-400 mt-1">
                "{chara.catchCopy}"
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 text-xs">
          {infoFields.map((f) => (
            <div key={f.label} className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/60">
              <div className="text-[10px] text-slate-500 uppercase tracking-wide">{f.label}</div>
              <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200 break-words">
                {f.value || '-'}
              </div>
            </div>
          ))}
        </div>

        {chara.selfText && (
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 whitespace-pre-line border-t border-slate-100 pt-3 dark:border-slate-800">
            {chara.selfText}
          </p>
        )}
      </section>

      {/* Unique Equipments */}
      {(chara.uniqueEquipment1 || chara.uniqueEquipment2) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[
            { eq: chara.uniqueEquipment1, title: w.uniqueEquip1Title },
            { eq: chara.uniqueEquipment2, title: w.uniqueEquip2Title },
          ]
            .filter((x) => x.eq !== null)
            .map(({ eq, title }) => {
              if (!eq) return null;
              return (
                <div
                  key={eq.equipmentId}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <IconImg
                      src={getEquipmentIconUrl(eq.equipmentId, imageCdnBase)}
                      alt={eq.equipmentName}
                      className="h-14 w-14 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                        {title} (Max Lv.{eq.maxEnhanceLevel})
                      </div>
                      <div className="font-bold text-sm">{eq.equipmentName}</div>
                      <p className="text-xs text-slate-500 mt-0.5">{eq.description}</p>
                    </div>
                  </div>
                  <StatGrid property={eq.getCeiledProperty()} compact />
                </div>
              );
            })}
        </section>
      )}

      {/* Rank Equipment Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-indigo-500" />
          <h2 className="font-bold text-base">{w.rankEquipTitle}</h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {ranks.map((rank) => {
            const slots = chara.rankEquipments[rank] ?? [];
            return (
              <div key={rank} className="py-2.5 flex items-center gap-4">
                <div className="w-12 shrink-0 font-bold text-sm text-indigo-600 dark:text-indigo-400 tabular-nums">
                  R{rank}
                </div>
                <div className="grid grid-cols-6 gap-2 flex-1 max-w-md">
                  {slots.map((eq, idx) => (
                    <NavLink
                      key={`${rank}-${idx}-${eq.equipmentId}`}
                      to={eq.equipmentId !== 999999 ? `/equipment?id=${eq.equipmentId}` : '#'}
                      title={eq.equipmentName}
                      className="flex flex-col items-center hover:scale-105 transition"
                    >
                      <IconImg
                        src={getEquipmentIconUrl(eq.equipmentId, imageCdnBase)}
                        alt={eq.equipmentName}
                        className="h-10 w-10 sm:h-11 sm:w-11 rounded-lg bg-slate-100 dark:bg-slate-800 object-cover border border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                      />
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
