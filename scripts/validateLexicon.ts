import { LEXICON_EN, LEXICON_ID, getLexicon } from '../src/data/lexicon';
import { WordEntry, WordTier } from '../src/types/game';

const FORBIDDEN_ID = new Set([
  'OVERCLOCK',
  'KEYBOARD',
  'SPEAKER',
  'PRINTER',
  'PERINT',
  'SAKLAR',
  'KORSLET',
  'BENGKELAN',
  'BERHENTIAN',
  'EFEKTIVITA',
  'SUMBERDAYA',
]);
const FORBIDDEN_EN = new Set(['CLICKY', 'KEYCAP', 'THOCK', 'HOTSWAPS', 'OPTICALS']);

const TIER_LENGTH_BOUNDS: Record<WordTier, [number, number]> = {
  short: [3, 4],
  standard: [5, 6],
  complex: [7, 8],
  giant: [9, 10],
  palindrome: [4, 6],
};

function validateLanguage(label: 'ID' | 'EN', entries: WordEntry[]): string[] {
  const errors: string[] = [];
  if (entries.length < 450) {
    errors.push(`[${label}] Expected >= 450 words, found ${entries.length}`);
  }

  const seen = new Set<string>();
  const tierStartingLetters: Record<WordTier, Map<string, number>> = {
    short: new Map(),
    standard: new Map(),
    complex: new Map(),
    giant: new Map(),
    palindrome: new Map(),
  };

  for (const entry of entries) {
    const w = entry.word;
    if (!/^[A-Z]{3,10}$/.test(w)) {
      errors.push(`[${label}] Non-ASCII or out-of-range word "${w}"`);
    }
    if (seen.has(w)) {
      errors.push(`[${label}] Duplicate word "${w}"`);
    }
    seen.add(w);

    const [minLen, maxLen] = TIER_LENGTH_BOUNDS[entry.tier];
    if (w.length < minLen || w.length > maxLen) {
      errors.push(
        `[${label}] Word "${w}" (${w.length} chars) violates tier '${entry.tier}' bounds [${minLen}..${maxLen}]`
      );
    }

    if (entry.tier === 'palindrome') {
      const rev = w.split('').reverse().join('');
      if (w !== rev) {
        errors.push(`[${label}] Word "${w}" in 'palindrome' tier is not a real palindrome`);
      }
    }

    if (label === 'ID' && FORBIDDEN_ID.has(w)) {
      errors.push(`[${label}] Forbidden loanword/non-KBBI word "${w}" found in LEXICON_ID`);
    }
    if (label === 'EN' && FORBIDDEN_EN.has(w)) {
      errors.push(`[${label}] Forbidden slang/non-dictionary word "${w}" found in LEXICON_EN`);
    }
    if (label === 'ID' && w === 'SEKRING' && entry.tier !== 'complex') {
      errors.push(`[${label}] Word "SEKRING" must be in 'complex' tier, got '${entry.tier}'`);
    }

    const first = w[0];
    const m = tierStartingLetters[entry.tier];
    m.set(first, (m.get(first) || 0) + 1);
  }

  for (const tier of ['short', 'standard', 'complex', 'giant'] as WordTier[]) {
    const map = tierStartingLetters[tier];
    const distinctLetters = map.size;
    const qualifiedLetters = Array.from(map.values()).filter((c) => c >= 3).length;
    if (distinctLetters < 14) {
      errors.push(
        `[${label}] Tier '${tier}' has only ${distinctLetters} distinct starting letters (need >= 14)`
      );
    }
    if (qualifiedLetters < 14) {
      errors.push(
        `[${label}] Tier '${tier}' has only ${qualifiedLetters} starting letters with >=3 words (need >= 14)`
      );
    }
  }

  return errors;
}

function validateLeagueBounds(): string[] {
  const errors: string[] = [];
  for (const lang of ['id', 'en'] as const) {
    const beg = getLexicon(lang, 'beginner');
    if (beg.some((e) => e.word.length < 3 || e.word.length > 5)) {
      errors.push(`[${lang}] Beginner league contains word outside 3-5 length bounds`);
    }
    const std = getLexicon(lang, 'standard');
    if (std.some((e) => e.word.length < 4 || e.word.length > 7)) {
      errors.push(`[${lang}] Standard league contains word outside 4-7 length bounds`);
    }
  }
  return errors;
}

const allErrors = [
  ...validateLanguage('ID', LEXICON_ID),
  ...validateLanguage('EN', LEXICON_EN),
  ...validateLeagueBounds(),
];

if (allErrors.length > 0) {
  console.error('Lexicon validation FAILED:\n' + allErrors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  `Lexicon check PASSED! ID: ${LEXICON_ID.length} words | EN: ${LEXICON_EN.length} words`
);
