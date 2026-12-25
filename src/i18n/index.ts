import enJson from './locales/en.json';
import jaJson from './locales/ja.json';
import zhJson from './locales/zh.json';
import koJson from './locales/ko.json';
import type { ArrayKey, StringKey } from './keys';
import { formatAndroidString } from './formatter';
import { WEB_STRINGS, type Locale, type WebStringTable } from './webStrings';
import { useSettingsStore } from '../store/settingsStore';

export type { Locale, StringKey, ArrayKey, WebStringTable };
export { SUPPORTED_LOCALES } from './webStrings';
export { formatAndroidString } from './formatter';

interface LocaleBundle {
  strings: Record<string, string>;
  arrays: Record<string, string[]>;
}

const LOCALE_BUNDLES: Record<Locale, LocaleBundle> = {
  en: enJson as LocaleBundle,
  ja: jaJson as LocaleBundle,
  zh: zhJson as LocaleBundle,
  ko: koJson as LocaleBundle,
};

function resolveString(locale: Locale, key: string): string {
  return (
    LOCALE_BUNDLES[locale]?.strings[key] ??
    LOCALE_BUNDLES.en.strings[key] ??
    LOCALE_BUNDLES.ja.strings[key] ??
    key
  );
}

function resolveArray(locale: Locale, key: string): string[] {
  return (
    LOCALE_BUNDLES[locale]?.arrays[key] ??
    LOCALE_BUNDLES.en.arrays[key] ??
    LOCALE_BUNDLES.ja.arrays[key] ??
    []
  );
}

export function getStringForLocale(
  locale: Locale,
  key: StringKey | string,
  ...args: unknown[]
): string {
  const template = resolveString(locale, key);
  return formatAndroidString(template, ...args);
}

export function getString(key: StringKey | string, ...args: unknown[]): string {
  const locale = useSettingsStore.getState().language;
  return getStringForLocale(locale, key, ...args);
}

export function getWebString(key: keyof WebStringTable, ...args: unknown[]): string {
  const locale = useSettingsStore.getState().language;
  const template = WEB_STRINGS[locale]?.[key] ?? WEB_STRINGS.en[key];
  return formatAndroidString(template, ...args);
}

export function getStringArray(key: ArrayKey | string): string[] {
  const locale = useSettingsStore.getState().language;
  return resolveArray(locale, key);
}

export function useI18n() {
  const locale = useSettingsStore((s) => s.language);
  const setLocale = useSettingsStore((s) => s.setLanguage);

  const t = (key: StringKey | string, ...args: unknown[]): string =>
    getStringForLocale(locale, key, ...args);

  const tArray = (key: ArrayKey | string): string[] => resolveArray(locale, key);

  const w: WebStringTable = WEB_STRINGS[locale] ?? WEB_STRINGS.en;

  return { t, tArray, w, locale, setLocale };
}
