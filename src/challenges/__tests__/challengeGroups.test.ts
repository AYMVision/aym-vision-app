import { describe, it, expect } from 'vitest';
import { challengeState, countChallenges, defaultTab, groupForTab } from '../challengeGroups';
import type { StoredChallengeStatus } from '../../story-v02/runtime/storyResponseStore';

function ch(id: string, courseId: string, extra: Partial<StoredChallengeStatus> = {}): StoredChallengeStatus {
  return { challengeId: id, courseId, chapterId: 'c', chapterIndex0: 0, seen: true, timestamp: '', ...extra };
}

describe('Challenges ordnen', () => {
  const list = [
    ch('a', 's1e01', { completed: true }),
    ch('b', 's1e01', { decision: 'accepted' }),
    ch('c', 's1e02', { decision: 'deferred' }),
    ch('d', 's1e02'),
    ch('e', 's1e03', { decision: 'accepted', chapterIndex0: 3 }),
    ch('f', 's1e03', { decision: 'accepted', chapterIndex0: 1 }),
    ch('g', 's1e03', { seen: false }),
  ];

  it('ordnet Zustände zu', () => {
    expect(challengeState(list[0])).toBe('done');
    expect(challengeState(list[1])).toBe('active');
    expect(challengeState(list[2])).toBe('open');
    expect(challengeState(list[3])).toBe('open');
  });

  it('zählt nur gesehene Challenges', () => {
    expect(countChallenges(list)).toEqual({ active: 3, open: 2, done: 1, total: 6 });
  });

  it('öffnet „Angenommen“, sonst „Offen“, sonst „Gemeistert“', () => {
    expect(defaultTab({ active: 1, open: 2, done: 0, total: 3 })).toBe('active');
    expect(defaultTab({ active: 0, open: 2, done: 1, total: 3 })).toBe('open');
    expect(defaultTab({ active: 0, open: 0, done: 4, total: 4 })).toBe('done');
  });

  it('gruppiert nach Episode, neueste zuerst, innerhalb nach Kapitel', () => {
    const groups = groupForTab(list, 'active');
    expect(groups.map((g) => g.courseId)).toEqual(['s1e03', 's1e01']);
    expect(groups[0].items.map((c) => c.challengeId)).toEqual(['f', 'e']);
    expect(groupForTab(list, 'open').map((g) => g.courseId)).toEqual(['s1e02']);
  });
});
