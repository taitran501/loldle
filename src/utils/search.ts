const CHAMPION_ALIASES: Record<string, string[]> = {
  twistedfate: ['tf'],
  missfortune: ['mf'],
  aurelionsol: ['asol'],
  jarvaniv: ['j4'],
  warwick: ['ww'],
  leblanc: ['lb'],
  gangplank: ['gp'],
  tahmkench: ['tk', 'kench'],
  xinzhao: ['xz'],
  masteryi: ['yi'],
  leesin: ['ls'],
  drmundo: ['mundo'],
  wukong: ['monkeyking'],
  monkeyking: ['wukong'],
  nunuwillump: ['nunu', 'willump'],
  renataglasc: ['renata'],
  chogath: ['cho'],
  khazix: ['kha', 'k6'],
  kogmaw: ['kog'],
  reksai: ['rek'],
  velkoz: ['vel'],
  belveth: ['bel'],
  kaisa: ['kai'],
  ksante: ['ks'],
  blitzcrank: ['blitz'],
  heimerdinger: ['heimer', 'donger'],
  malphite: ['malph'],
  mordekaiser: ['morde'],
  caitlyn: ['cait'],
  ezreal: ['ez'],
  katarina: ['kat'],
  cassiopeia: ['cass'],
  fiddlesticks: ['fiddle'],
  tryndamere: ['trynd'],
  vladimir: ['vlad'],
  volibear: ['voli'],
  sejuani: ['sej'],
  shyvana: ['shyv'],
  tristana: ['trist'],
};

/**
 * Normalize champion names and user input to make punctuation and accents
 * harmless while keeping the search contract predictable.
 */
export function normalizeChampionSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Champion search is intentionally prefix-based. A one-letter query such as
 * "a" should only expose champions whose names begin with A, rather than
 * every champion whose name happens to contain an A. Community aliases apply
 * once at least 2 normalized characters are typed.
 */
export function championNameMatchesQuery(name: string, query: string): boolean {
  const normalizedQuery = normalizeChampionSearch(query);
  if (!normalizedQuery) return false;
  const normalizedName = normalizeChampionSearch(name);
  if (normalizedName.startsWith(normalizedQuery)) return true;
  if (normalizedQuery.length < 2) return false;
  const aliases = CHAMPION_ALIASES[normalizedName] || [];
  return aliases.some(alias => alias.startsWith(normalizedQuery));
}

export function isExactChampionMatchOrAlias(name: string, query: string): boolean {
  const normalizedQuery = normalizeChampionSearch(query);
  if (!normalizedQuery) return false;
  const normalizedName = normalizeChampionSearch(name);
  if (normalizedName === normalizedQuery) return true;
  const aliases = CHAMPION_ALIASES[normalizedName] || [];
  return aliases.includes(normalizedQuery);
}
