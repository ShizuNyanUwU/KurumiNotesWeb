export interface CharaSearchOptions {
  unitNameOnly: boolean;
  excludeAltName: boolean;
}

export interface SearchableChara {
  unitName: string;
  unitNameJp?: string;
  actualName: string;
  kana: string;
  unitId: number;
}

/** Strips parenthetical alt/variant suffixes such as `(New Year)` or `（サマー）`. */
export function stripAltName(name: string): string {
  return name.replace(/\s*[（(][^()（）]*[）)]/g, '').trim();
}

export function matchesCharaSearch(
  chara: SearchableChara,
  rawQuery: string,
  options: CharaSearchOptions,
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const unitNameTarget = (
    options.excludeAltName ? stripAltName(chara.unitName) : chara.unitName
  ).toLowerCase();

  const rawJp = chara.unitNameJp ?? '';
  const jpNameTarget = rawJp
    ? (options.excludeAltName ? stripAltName(rawJp) : rawJp).toLowerCase()
    : '';

  if (options.unitNameOnly) {
    return unitNameTarget.includes(q) || (jpNameTarget.length > 0 && jpNameTarget.includes(q));
  }

  const kanaTarget = (
    options.excludeAltName ? stripAltName(chara.kana) : chara.kana
  ).toLowerCase();

  return (
    unitNameTarget.includes(q) ||
    (jpNameTarget.length > 0 && jpNameTarget.includes(q)) ||
    chara.actualName.toLowerCase().includes(q) ||
    kanaTarget.includes(q) ||
    String(chara.unitId).includes(q)
  );
}
