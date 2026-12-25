import { describe, expect, it } from 'vitest';
import { matchesCharaSearch, stripAltName } from '../charaSearch';

describe('charaSearch', () => {
  const yuiNy = {
    unitId: 108801,
    unitName: 'Yui (New Year)',
    actualName: 'Kusano Yui',
    kana: 'ユイ（ニューイヤー）',
  };

  it('strips ASCII and full-width parenthetical alt names', () => {
    expect(stripAltName('Yui (New Year)')).toBe('Yui');
    expect(stripAltName('ユイ（ニューイヤー）')).toBe('ユイ');
    expect(stripAltName('Pecorine (Overload) (Test)')).toBe('Pecorine');
    expect(stripAltName('Kyaru')).toBe('Kyaru');
  });

  it('matches actualName and kana when unitNameOnly is false', () => {
    expect(matchesCharaSearch(yuiNy, 'kusano', { unitNameOnly: false, excludeAltName: false })).toBe(true);
    expect(matchesCharaSearch(yuiNy, 'ニューイヤー', { unitNameOnly: false, excludeAltName: false })).toBe(true);
    expect(matchesCharaSearch(yuiNy, '108801', { unitNameOnly: false, excludeAltName: false })).toBe(true);
  });

  it('restricts to unitName when unitNameOnly is true', () => {
    expect(matchesCharaSearch(yuiNy, 'yui', { unitNameOnly: true, excludeAltName: false })).toBe(true);
    expect(matchesCharaSearch(yuiNy, 'new year', { unitNameOnly: true, excludeAltName: false })).toBe(true);
    expect(matchesCharaSearch(yuiNy, 'kusano', { unitNameOnly: true, excludeAltName: false })).toBe(false);
    expect(matchesCharaSearch(yuiNy, 'ユイ', { unitNameOnly: true, excludeAltName: false })).toBe(false);
    expect(matchesCharaSearch(yuiNy, '108801', { unitNameOnly: true, excludeAltName: false })).toBe(false);
  });

  it('excludes alt name suffixes when excludeAltName is true', () => {
    expect(matchesCharaSearch(yuiNy, 'new year', { unitNameOnly: false, excludeAltName: true })).toBe(false);
    expect(matchesCharaSearch(yuiNy, 'ニューイヤー', { unitNameOnly: false, excludeAltName: true })).toBe(false);
    expect(matchesCharaSearch(yuiNy, 'yui', { unitNameOnly: true, excludeAltName: true })).toBe(true);
    expect(matchesCharaSearch(yuiNy, 'ユイ', { unitNameOnly: false, excludeAltName: true })).toBe(true);
  });
});
