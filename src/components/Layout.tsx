import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Calendar,
  Castle,
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  Flame,
  GitCompare,
  Info,
  Layers,
  Menu,
  Moon,
  Package,
  ScrollText,
  Settings,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { SUPPORTED_LOCALES, useI18n, type Locale } from '../i18n';
import { useDbStore } from '../store/dbStore';
import { useSettingsStore } from '../store/settingsStore';
import { SERVER_CONFIGS, getIconUrl } from '../db/constants';
import { IconImg } from './IconImg';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Users;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export function Layout({ children }: { children: ReactNode }) {
  const { t, w, locale, setLocale } = useI18n();
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const server = useSettingsStore((s) => s.server);
  const appIconId = useSettingsStore((s) => s.appIconId);
  const imageCdnBase = useSettingsStore((s) => s.imageCdnBase);
  const dbStatus = useDbStore((s) => s.status);
  const dbInfo = useDbStore((s) => s.info);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navGroups: NavGroup[] = [
    {
      title: w.navGroupCharacters,
      items: [
        { to: '/characters', label: t('title_chara_list'), icon: Users },
        { to: '/comparison', label: t('title_rank_comparison'), icon: GitCompare },
      ],
    },
    {
      title: w.navGroupEquipment,
      items: [
        { to: '/equipment', label: t('title_equipment'), icon: Shield },
        { to: '/drop', label: t('title_quest'), icon: Package },
      ],
    },
    {
      title: w.navGroupPve,
      items: [
        { to: '/clan-battle', label: t('title_clan_battle'), icon: Swords },
        { to: '/dungeon', label: t('title_dungeon'), icon: Castle },
        { to: '/secret-dungeon', label: t('title_secret_dungeon'), icon: Skull },
        { to: '/deep-quest', label: w.navDeepQuest, icon: Layers },
        { to: '/abyss-raid', label: w.navAbyssRaid, icon: Zap },
        { to: '/labyrinth', label: w.navLabyrinth, icon: Compass },
        { to: '/hatsune', label: t('title_hatsune_stage'), icon: Sparkles },
        { to: '/sp-event', label: t('title_sp_event'), icon: Flame },
        { to: '/calendar', label: t('title_calendar'), icon: Calendar },
      ],
    },
    {
      title: w.navGroupSystem,
      items: [
        { to: '/settings', label: t('title_setting'), icon: Settings },
        { to: '/logs', label: t('title_log'), icon: ScrollText },
        { to: '/about', label: t('setting_about'), icon: Info },
      ],
    },
  ];

  const bottomItems: NavItem[] = [
    { to: '/characters', label: t('title_chara_list'), icon: Users },
    { to: '/drop', label: t('title_quest'), icon: Package },
    { to: '/clan-battle', label: t('title_clan_battle'), icon: Swords },
    { to: '/calendar', label: t('title_calendar'), icon: Calendar },
  ];

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  const serverLabel = w[SERVER_CONFIGS[server].labelKey];

  const dbBadge = (
    <NavLink
      to="/settings"
      onClick={() => setMobileMenuOpen(false)}
      className={`flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-2 text-xs transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900/80 ${
        collapsed ? 'justify-center' : ''
      }`}
      title={w.dbManagerTitle}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${
          dbStatus === 'ready'
            ? 'bg-emerald-500'
            : dbStatus === 'error'
              ? 'bg-rose-500'
              : dbStatus === 'downloading' ||
                  dbStatus === 'decompressing' ||
                  dbStatus === 'opening' ||
                  dbStatus === 'initializing'
                ? 'bg-amber-500 animate-pulse'
                : 'bg-slate-400'
        }`}
      />
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium text-slate-800 dark:text-slate-100">
            {serverLabel}
          </div>
          <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {dbStatus === 'ready' && dbInfo
              ? dbInfo.version > 0
                ? `v${dbInfo.version}`
                : `${(dbInfo.sizeBytes / (1024 * 1024)).toFixed(1)} MB`
              : w.dbNotLoaded}
          </div>
        </div>
      )}
    </NavLink>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r border-slate-200 bg-white dark:border-slate-800/80 dark:bg-slate-900/60 transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`flex border-b border-slate-200 dark:border-slate-800/80 ${
            collapsed
              ? 'flex-col items-center justify-center gap-2 px-2 py-3'
              : 'items-center justify-between gap-2 px-3 py-3'
          }`}
        >
          <NavLink
            to="/characters"
            className={`flex items-center min-w-0 ${collapsed ? 'justify-center' : 'gap-2.5'}`}
          >
            <IconImg
              src={getIconUrl(appIconId, imageCdnBase)}
              alt="KurumiNote"
              className="h-8 w-8 shrink-0 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
            />
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate font-bold text-sm tracking-tight text-slate-900 dark:text-white">
                  {t('app_name')}
                </div>
              </div>
            )}
          </NavLink>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* DB Status Badge */}
        <div className="p-2.5">{dbBadge}</div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-2 pb-4 space-y-4">
          {navGroups.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                        } ${collapsed ? 'justify-center' : ''}`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer quick controls */}
        <div
          className={`border-t border-slate-200 dark:border-slate-800/80 p-2.5 flex items-center gap-2 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          {!collapsed && (
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {SUPPORTED_LOCALES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={w.themeLabel}
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-3 py-2.5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-2 min-w-0">
            <IconImg
              src={getIconUrl(appIconId, imageCdnBase)}
              alt="KurumiNote"
              className="h-7 w-7 rounded-md object-cover bg-slate-100 dark:bg-slate-800"
            />
            <span className="truncate font-bold text-sm">{t('app_name')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <NavLink
              to="/settings"
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2 py-1 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              <Database className="h-3 w-3 text-indigo-500" />
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dbStatus === 'ready' ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
            </NavLink>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={w.themeLabel}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <div className="grid grid-cols-5 h-16">
            {bottomItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`
                  }
                >
                  <Icon className="h-5 w-5" />
                  <span className="truncate max-w-[68px]">{item.label}</span>
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium ${
                mobileMenuOpen || location.pathname === '/settings'
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Menu className="h-5 w-5" />
              <span>{w.navMore}</span>
            </button>
          </div>
        </nav>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative ml-auto flex h-full w-80 max-w-[85vw] flex-col bg-white dark:bg-slate-900 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <span className="font-bold text-sm">{w.navMore}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label={w.close}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-3">{dbBadge}</div>
              <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
                {navGroups.map((group) => (
                  <div key={group.title}>
                    <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {group.title}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setMobileMenuOpen(false)}
                            className={({ isActive }) =>
                              `flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium ${
                                isActive
                                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                              }`
                            }
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                <select
                  aria-label="Language"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as Locale)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {SUPPORTED_LOCALES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
