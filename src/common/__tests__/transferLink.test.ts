import { describe, it, expect, beforeEach } from 'vitest';
import LZString from 'lz-string';
import {
  buildTransferPayload,
  encodeTransferPayload,
  decodeTransferPayload,
  applyTransferPayload,
} from '../transferLink';
import { createProfile, needsMigration, migrateToMultiProfile } from '../../profile/profileIndex';
import { setActiveProfileId } from '../../profile/profileStorage';
import { loadProfile, saveProfile } from '../../profile/storage';
import { loadChallengeStatuses } from '../../story-v02/runtime/storyResponseStore';

const CHALLENGE_KEY = 'aym_story_v02_challenge_status';

function setupDeviceA(): string {
  localStorage.clear();
  if (needsMigration()) migrateToMultiProfile();
  const p = loadProfile();
  p.wallet.coins = 123;
  p.progress.completedChapters = { c1: true, c2: true };
  p.progress.completedEpisodes = { e1: true };
  p.progress.earnedStickers = { s1: true };
  p.progress.earnedStickersAt = { s1: 1700000000000 };
  p.progress.activity = { totalPlayedDays: 9, lastPlayedDay: '2026-12-01' };
  p.progress.diary = { usedDays: 4, lastUsedDay: '2026-12-01' };
  p.progress.weeklyStreak = {
    lastActiveDay: '2026-12-01', currentStreak: 3, longestStreak: 5, completedWeeks: 1,
    recentPlayDates: ['2026-11-29', '2026-12-01'],
  };
  p.chatName = 'Max';
  saveProfile(p);
  const key = Object.keys(localStorage).find((k) => k.endsWith('aym_user_profile'))!;
  localStorage.setItem(
    key.replace('aym_user_profile', CHALLENGE_KEY),
    JSON.stringify([{
      challengeId: 'ch1', courseId: 'x', chapterId: 'y', chapterIndex0: 0, seen: true,
      timestamp: '2026-12-01T10:00:00Z', decision: 'accepted', completed: true,
      completedAt: '2026-12-02T10:00:00Z', promptText: 'Prüfe ein Passwort',
      linkTo: '/diaries', linkLabel: 'Zum Tagebuch →', linkBonusId: 'b1',
    }]),
  );
  return encodeTransferPayload(buildTransferPayload());
}

function linkJson(link: string): string {
  return LZString.decompressFromEncodedURIComponent(link)!;
}

describe('Spielstand-Link', () => {
  beforeEach(() => localStorage.clear());

  it('Gerät A → Gerät B: Spielstand kommt im aktiven Profil an', () => {
    const link = setupDeviceA();

    localStorage.clear();
    if (needsMigration()) migrateToMultiProfile(); // App-Start auf Gerät B
    const dec = decodeTransferPayload(link);
    expect(dec.ok).toBe(true);
    if (dec.ok) applyTransferPayload(dec.payload);
    if (needsMigration()) migrateToMultiProfile(); // Neustart

    const after = loadProfile();
    expect(after.wallet.coins).toBe(123);
    expect(Object.keys(after.progress.completedChapters)).toEqual(['c1', 'c2']);
    expect(Object.keys(after.progress.earnedStickers)).toEqual(['s1']);
    const ch = loadChallengeStatuses();
    expect(ch).toHaveLength(1);
    expect(ch[0].completed).toBe(true);
    expect(ch[0].linkTo).toBe('/diaries');
    expect(ch[0].linkLabel).toBe('Zum Tagebuch →');
    // nichts landet außerhalb eines Profils
    expect(Object.keys(localStorage).filter((k) => k === 'aym_user_profile' || k === CHALLENGE_KEY)).toEqual([]);
  });

  it('Link enthält keine Nutzungszeiten, Entscheidungen oder Namen', () => {
    const json = linkJson(setupDeviceA());
    for (const forbidden of [
      'activity', 'diary', 'weeklyStreak', 'recentPlayDates', 'earnedStickersAt',
      'decision', 'accepted', 'completedAt', '2026-12-01', 'Max', 'chatName', 'updatedAt',
    ]) {
      expect(json, forbidden).not.toContain(forbidden);
    }
    const parsed = JSON.parse(json);
    expect(parsed.v).toBe(2);
    expect(new Date(parsed.exportedAt).getUTCHours()).toBe(0);
  });

  it('Import landet im richtigen Profil bei mehreren Profilen', () => {
    const link = setupDeviceA();
    localStorage.clear();
    const anna = createProfile('Anna');
    const ben = createProfile('Ben');
    setActiveProfileId(ben.id);
    const dec = decodeTransferPayload(link);
    if (dec.ok) applyTransferPayload(dec.payload);

    expect(loadProfile().wallet.coins).toBe(123);
    setActiveProfileId(anna.id);
    expect(loadProfile().wallet.coins).toBe(0);
  });

  it('fremde Schlüssel im Link werden ignoriert', () => {
    localStorage.clear();
    if (needsMigration()) migrateToMultiProfile();
    const evil = LZString.compressToEncodedURIComponent(JSON.stringify({
      v: 1,
      exportedAt: Date.now(),
      keys: {
        aym_active_profile: 'hacked',
        aym_settings: '{"educationMode":false}',
        aym_story_v02_item_responses: [{ answer: 'geheim' }],
      },
    }));
    const before = localStorage.getItem('aym_active_profile');
    const dec = decodeTransferPayload(evil);
    expect(dec.ok).toBe(true);
    if (dec.ok) {
      expect(dec.payload.keys).toEqual({});
      applyTransferPayload(dec.payload);
    }
    expect(localStorage.getItem('aym_active_profile')).toBe(before);
    expect(Object.keys(localStorage).some((k) => k.includes('aym_settings') || k.includes('item_responses'))).toBe(false);
  });

  it('alte v1-Links funktionieren und werden gefiltert', () => {
    const oldLink = LZString.compressToEncodedURIComponent(JSON.stringify({
      v: 1,
      exportedAt: 1765000000000,
      profile: {
        wallet: { coins: 50, totalEarned: 60, totalSpent: 10 },
        progress: {
          completedChapters: { a: true },
          activity: { totalPlayedDays: 7, lastPlayedDay: '2026-11-01' },
          diary: { usedDays: 2, lastUsedDay: '2026-11-01' },
        },
      },
      keys: {
        [CHALLENGE_KEY]: [{ challengeId: 'c', courseId: 'x', chapterId: 'y', chapterIndex0: 0, seen: true, timestamp: 't', decision: 'deferred' }],
      },
    }));
    localStorage.clear();
    if (needsMigration()) migrateToMultiProfile();
    const dec = decodeTransferPayload(oldLink);
    expect(dec.ok).toBe(true);
    if (!dec.ok) return;
    expect(JSON.stringify(dec.payload)).not.toMatch(/activity|diary|deferred|2026-11-01/);
    applyTransferPayload(dec.payload);
    const after = loadProfile();
    expect(after.wallet.coins).toBe(50);
    expect(after.progress.activity?.totalPlayedDays ?? 0).toBe(0);
    expect(loadChallengeStatuses()[0].decision).toBeUndefined();
  });

  it('unbekannte Version wird abgelehnt', () => {
    const bad = LZString.compressToEncodedURIComponent(JSON.stringify({ v: 99, exportedAt: 0, keys: {} }));
    expect(decodeTransferPayload(bad).ok).toBe(false);
  });
});
