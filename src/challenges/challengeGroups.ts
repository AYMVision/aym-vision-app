// src/challenges/challengeGroups.ts
// Ordnet die Challenges eines Profils für die Übersichtsseite:
//   angenommen = angenommen, noch nicht gemeistert
//   offen      = gesehen, noch nicht angenommen (oder „vielleicht später“)
//   gemeistert = erledigt
// Innerhalb eines Reiters nach Episode gruppiert, neueste Episode zuerst.

import type { StoredChallengeStatus } from '../story-v02/runtime/storyResponseStore';
import { CONTENT_INDEX, SPECIALS_INDEX } from '../content/contentIndex';

export type ChallengeTab = 'active' | 'open' | 'done';

export function challengeState(c: StoredChallengeStatus): ChallengeTab {
  if (c.completed) return 'done';
  if (c.decision === 'accepted') return 'active';
  return 'open';
}

export type ChallengeCounts = Record<ChallengeTab, number> & { total: number };

export function countChallenges(list: StoredChallengeStatus[]): ChallengeCounts {
  const counts: ChallengeCounts = { active: 0, open: 0, done: 0, total: 0 };
  for (const c of list) {
    if (!c.seen) continue;
    counts[challengeState(c)]++;
    counts.total++;
  }
  return counts;
}

/** Reiter, der beim Öffnen gezeigt wird */
export function defaultTab(counts: ChallengeCounts): ChallengeTab {
  if (counts.active > 0) return 'active';
  if (counts.open > 0) return 'open';
  return 'done';
}

/** Reihenfolge der Episoden laut Inhaltsverzeichnis (Staffeln, dann Specials) */
function episodeRank(courseId: string): number {
  const all = [...CONTENT_INDEX, ...SPECIALS_INDEX].flatMap((s) => s.episodes);
  const idx = all.findIndex((e) => e.courseId === courseId || e.episodeId === courseId);
  return idx === -1 ? -1 : idx;
}

export type ChallengeGroup = { courseId: string; items: StoredChallengeStatus[] };

export function groupForTab(list: StoredChallengeStatus[], tab: ChallengeTab): ChallengeGroup[] {
  const byCourse = new Map<string, StoredChallengeStatus[]>();
  for (const c of list) {
    if (!c.seen || challengeState(c) !== tab) continue;
    const arr = byCourse.get(c.courseId) ?? [];
    arr.push(c);
    byCourse.set(c.courseId, arr);
  }
  return [...byCourse.entries()]
    .map(([courseId, items]) => ({
      courseId,
      items: [...items].sort((a, b) => (a.chapterIndex0 ?? 0) - (b.chapterIndex0 ?? 0)),
    }))
    .sort((a, b) => episodeRank(b.courseId) - episodeRank(a.courseId));
}
