import { describe, expect, it } from 'vitest';
import { formatAndroidString } from '../formatter';
import enJson from '../locales/en.json';
import jaJson from '../locales/ja.json';
import zhJson from '../locales/zh.json';
import koJson from '../locales/ko.json';

describe('formatAndroidString', () => {
  it('formats positional string and integer placeholders', () => {
    expect(formatAndroidString('Deal %1$s damage to %2$d enemies', '12,345', 3)).toBe(
      'Deal 12,345 damage to 3 enemies',
    );
  });

  it('formats out-of-order positional placeholders', () => {
    expect(formatAndroidString('%2$s before %1$s', 'second', 'first')).toBe('first before second');
  });

  it('formats floats with precision and escaped percent', () => {
    expect(formatAndroidString('Boost by %1$.1f%% for %2$.2f sec', 12.345, 5)).toBe(
      'Boost by 12.3% for 5.00 sec',
    );
  });

  it('formats sequential placeholders', () => {
    expect(formatAndroidString('Lv.%d %s (%.0f%%)', 120, 'Pecorine', 99.6)).toBe(
      'Lv.120 Pecorine (100%)',
    );
  });

  it('does not double-format percent signs inside substituted values', () => {
    expect(formatAndroidString('Value: %1$s, Next: %2$s', '%2$s', 'OK')).toBe(
      'Value: %2$s, Next: OK',
    );
  });

  it('leaves unmatched placeholders intact when args are missing', () => {
    expect(formatAndroidString('Hello %1$s %2$d', 'World')).toBe('Hello World %2$d');
  });

  it('handles %% even with no arguments', () => {
    expect(formatAndroidString('Crit rate +10%%')).toBe('Crit rate +10%');
  });
});

describe('imported Android locale bundles', () => {
  it('contains core keys across all 4 locales', () => {
    for (const bundle of [enJson, jaJson, zhJson, koJson]) {
      expect(bundle.strings.app_name).toBeTruthy();
      expect(bundle.strings.title_chara_list).toBeTruthy();
      expect(Object.keys(bundle.strings).length).toBeGreaterThan(400);
    }
    expect(enJson.arrays.setting_kill_expression_options).toHaveLength(3);
    expect(jaJson.arrays.setting_language_options.length).toBeGreaterThanOrEqual(3);
  });
});
