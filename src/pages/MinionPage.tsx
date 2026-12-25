import { useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AttackPatternBar } from '../components/AttackPatternBar';
import { DbSetupView } from '../components/DbSetupView';
import { IconImg } from '../components/IconImg';
import { SkillCard } from '../components/SkillCard';
import { StatGrid } from '../components/StatGrid';
import { getIconUrl } from '../db/constants';
import { computeMinionProperty } from '../domain/Chara';
import { useI18n } from '../i18n';
import { useCharaStore } from '../store/charaStore';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';

export function MinionPage() {
  const { id } = useParams<{ id: string }>();
  const unitId = id ? Number(id) : 0;
  const { t, w } = useI18n();

  const dbStatus = useDbStore((s) => s.status);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const chara = useCharaStore((s) => (unitId ? s.charaMap[unitId] : undefined));
  const minionMap = useCharaStore((s) => s.minionMap);
  const maxCharaLevel = useCharaStore((s) => s.maxCharaLevel);
  const maxCharaRank = useCharaStore((s) => s.maxCharaRank);
  const loading = useCharaStore((s) => s.loading);

  const [level, setLevel] = useState(maxCharaLevel);
  const [rank, setRank] = useState(maxCharaRank);
  const [rarity, setRarity] = useState(5);

  if (dbStatus !== 'ready') return <DbSetupView />;
  if (loading && Object.keys(minionMap).length === 0) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        <span className="text-sm">{w.loadingData}</span>
      </div>
    );
  }

  const minions = chara
    ? chara.minionIds.map((mid) => minionMap[mid]).filter(Boolean)
    : Object.values(minionMap).slice(0, 30);

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-2">
        <NavLink
          to={chara ? `/characters/${chara.unitId}` : '/characters'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {chara ? chara.unitName : t('title_chara_list')}
        </NavLink>
      </div>

      <h1 className="text-2xl font-bold tracking-tight">
        {t('title_minion')} {chara ? `— ${chara.unitName}` : ''}
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 text-xs">
        <div className="space-y-1">
          <label className="font-semibold flex justify-between">
            <span>Level</span>
            <span className="tabular-nums">{level}</span>
          </label>
          <input
            type="range"
            min={1}
            max={maxCharaLevel}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </div>
        <div className="space-y-1">
          <label className="font-semibold flex justify-between">
            <span>Rank</span>
            <span className="tabular-nums">R{rank}</span>
          </label>
          <input
            type="range"
            min={1}
            max={maxCharaRank}
            value={rank}
            onChange={(e) => setRank(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </div>
        <div className="space-y-1">
          <label className="font-semibold">Rarity</label>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRarity(r)}
                className={`rounded-md px-2 py-1 border font-semibold cursor-pointer ${
                  rarity === r
                    ? 'border-amber-500 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                {r}★
              </button>
            ))}
          </div>
        </div>
      </div>

      {minions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          {w.noResults}
        </div>
      ) : (
        <div className="space-y-6">
          {minions.map((m) => {
            const prop = computeMinionProperty(m, level, rank, rarity);
            return (
              <section
                key={m.unitId}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <IconImg
                    src={getIconUrl(m.prefabId, imageCdnBase)}
                    alt={m.unitName}
                    className="h-14 w-14 rounded-xl bg-slate-100 dark:bg-slate-800 object-cover"
                  />
                  <div>
                    <h2 className="text-lg font-bold">{m.unitName}</h2>
                    <div className="text-xs text-slate-500 flex gap-3">
                      <span className="font-mono">ID: {m.unitId}</span>
                      <span>
                        {w.sortPosition}: {m.searchAreaWidth}
                      </span>
                      <span>{m.atkType === 1 ? w.attackPhys : w.attackMag}</span>
                    </div>
                  </div>
                </div>

                <StatGrid property={prop} compact />

                {m.attackPatterns.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {w.attackPatternTitle}
                    </h3>
                    {m.attackPatterns.map((pat) => (
                      <AttackPatternBar key={pat.patternId} pattern={pat} />
                    ))}
                  </div>
                )}

                {m.skills.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {m.skills.map((skill) => (
                      <SkillCard
                        key={`${m.unitId}-${skill.skillClass}-${skill.skillId}`}
                        skill={skill}
                        level={level}
                        property={prop}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
