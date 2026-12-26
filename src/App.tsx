import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { UpdatePromptModal } from './components/UpdatePromptModal';
import { AboutPage, LogPage } from './pages/AboutLogPage';
import { AbyssRaidPage } from './pages/AbyssRaidPage';
import { AnalyzePage } from './pages/AnalyzePage';
import { CalendarPage } from './pages/CalendarPage';
import { CharaDetailsPage } from './pages/CharaDetailsPage';
import { CharaListPage } from './pages/CharaListPage';
import { CharaProfilePage } from './pages/CharaProfilePage';
import { ClanBattleDetailsPage } from './pages/ClanBattleDetailsPage';
import { ClanBattlePage } from './pages/ClanBattlePage';
import { DeepQuestPage } from './pages/DeepQuestPage';
import { DropPage } from './pages/DropPage';
import { DropQuestPage } from './pages/DropQuestPage';
import { DungeonPage } from './pages/DungeonPage';
import { EnemyPage } from './pages/EnemyPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { HatsunePage } from './pages/HatsunePage';
import { LabyrinthPage } from './pages/LabyrinthPage';
import { MinionPage } from './pages/MinionPage';
import { RankComparisonPage } from './pages/RankComparisonPage';
import { SecretDungeonPage } from './pages/SecretDungeonPage';
import { SettingsPage } from './pages/SettingsPage';
import { SpEventPage } from './pages/SpEventPage';
import { getIconUrl } from './db/constants';
import { useCharaStore } from './store/charaStore';
import { useDbStore } from './store/dbStore';
import { usePveStore } from './store/pveStore';
import { useQuestStore } from './store/questStore';
import { DEFAULT_APP_ICON_ID, useSettingsStore } from './store/settingsStore';

function ThemeSync() {
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const dark = theme === 'dark' || (theme === 'system' && prefersDark);
      root.classList.toggle('dark', dark);
    };
    apply();

    if (theme === 'system') {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', apply);
      return () => mql.removeEventListener('change', apply);
    }
    return undefined;
  }, [theme]);

  return null;
}

function AppIconSync() {
  const appIconId = useSettingsStore((s) => s.appIconId);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);

  useEffect(() => {
    const href = getIconUrl(appIconId || DEFAULT_APP_ICON_ID, imageCdnBase);
    let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      document.head.appendChild(iconLink);
    }
    iconLink.type = 'image/webp';
    iconLink.href = href;

    let appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (!appleLink) {
      appleLink = document.createElement('link');
      appleLink.rel = 'apple-touch-icon';
      document.head.appendChild(appleLink);
    }
    appleLink.href = href;
  }, [appIconId, imageCdnBase]);

  return null;
}

function CharaLoaderSync() {
  const dbStatus = useDbStore((s) => s.status);
  const dbInfo = useDbStore((s) => s.info);
  const loadForDb = useCharaStore((s) => s.loadForDb);
  const reset = useCharaStore((s) => s.reset);
  const resetQuests = useQuestStore((s) => s.reset);
  const resetPve = usePveStore((s) => s.reset);

  useEffect(() => {
    if (dbStatus === 'ready' && dbInfo) {
      const key = `${dbInfo.server}:${dbInfo.version}:${dbInfo.updatedAt}`;
      resetQuests();
      resetPve();
      void loadForDb(key);
    } else if (dbStatus === 'idle') {
      reset();
      resetQuests();
      resetPve();
    }
  }, [dbStatus, dbInfo, loadForDb, reset, resetQuests, resetPve]);

  return null;
}

export function App() {
  const bootstrap = useDbStore((s) => s.bootstrap);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  return (
    <HashRouter>
      <ThemeSync />
      <AppIconSync />
      <CharaLoaderSync />
      <UpdatePromptModal />
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/characters" replace />} />
          <Route path="/characters" element={<CharaListPage />} />
          <Route path="/characters/:id" element={<CharaDetailsPage />} />
          <Route path="/characters/:id/profile" element={<CharaProfilePage />} />
          <Route path="/characters/:id/analyze" element={<AnalyzePage />} />
          <Route path="/characters/:id/minion" element={<MinionPage />} />
          <Route path="/minion" element={<MinionPage />} />
          <Route path="/equipment" element={<EquipmentPage />} />
          <Route path="/drop" element={<DropPage />} />
          <Route path="/drop/quests" element={<DropQuestPage />} />
          <Route path="/comparison" element={<RankComparisonPage />} />
          <Route path="/clan-battle" element={<ClanBattlePage />} />
          <Route path="/clan-battle/:id" element={<ClanBattleDetailsPage />} />
          <Route path="/dungeon" element={<DungeonPage />} />
          <Route path="/secret-dungeon" element={<SecretDungeonPage />} />
          <Route path="/deep-quest" element={<DeepQuestPage />} />
          <Route path="/abyss-raid" element={<AbyssRaidPage />} />
          <Route path="/labyrinth" element={<LabyrinthPage />} />
          <Route path="/hatsune" element={<HatsunePage />} />
          <Route path="/sp-event" element={<SpEventPage />} />
          <Route path="/enemy" element={<EnemyPage />} />
          <Route path="/enemy/:id" element={<EnemyPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/logs" element={<LogPage />} />
          <Route path="*" element={<Navigate to="/characters" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
export default App;
