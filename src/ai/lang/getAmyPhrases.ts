// src/ai/lang/getAmyPhrases.ts
import { AMY_PHRASES_DE } from './de/amyPhrases.de';
import { AMY_PHRASES_EN } from './en/amyPhrases.en';
import { AMY_PHRASES_IT } from './it/amyPhrases.it';

export type AmyPhrases = typeof AMY_PHRASES_DE;

export type AmyLang = 'de' | 'en' | 'it';

function normalizeLang(lang: unknown): AmyLang {
  const l = String(lang ?? 'de').toLowerCase();
  if (l.startsWith('en')) return 'en';
  if (l.startsWith('it')) return 'it';
  return 'de';
}

export function getAmyPhrases(lang: AmyLang | string): AmyPhrases {
  const l = normalizeLang(lang);

  if (l === 'en') return AMY_PHRASES_EN as unknown as AmyPhrases;
  if (l === 'it') return AMY_PHRASES_IT as unknown as AmyPhrases;
  return AMY_PHRASES_DE;
}
