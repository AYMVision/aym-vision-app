import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cleanupEducatorBypass } from '../educatorBypassCleanup';
import { setBypassAll, getEntitlements, shouldBypassAll, shouldBypassPaywall } from '../entitlements';
import { canStartNextNewChapterToday } from '../gateEngine';
import { saveSettings } from '../../settings/appSettings';
import { createProfile } from '../../profile/profileIndex';
import { setActiveProfileId } from '../../profile/profileStorage';

function isoWeekKey(): string {
  const now = new Date();
  const t = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dow = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dow);
  const ys = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const wk = Math.ceil(((t.getTime() - ys.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(wk).padStart(2, '0')}`;
}

describe('Schul-Lizenz „s1-educator“: kein „alles frei“ mehr', () => {
  beforeEach(() => localStorage.clear());

  it('Schulgerät: alter Schalter wird beim Start entfernt, Staffel 1 bleibt, Wochenlimit 5 greift', () => {
    const p = createProfile('Kind');
    setActiveProfileId(p.id);
    localStorage.setItem(`aym_p_${p.id}__aym_owned_content`, JSON.stringify(['s1-educator']));
    saveSettings({ educationMode: true, dailyLockEnabled: false, unlockPerWeek: 5 });
    setBypassAll(true);
    expect(shouldBypassAll('s1e01')).toBe(true);

    expect(cleanupEducatorBypass()).toBe(true);
    expect(getEntitlements().bypassAll).toBe(false);
    expect(shouldBypassAll('s1e01')).toBe(false);
    expect(shouldBypassPaywall('s1e03')).toBe(true); // Staffel 1 weiter vorhanden

    localStorage.setItem(`aym_p_${p.id}__aym-gate-weekly`, JSON.stringify({ weekKey: isoWeekKey(), count: 5 }));
    expect(canStartNextNewChapterToday()).toMatchObject({ allowed: false, reason: 'weekly_limit' });
    localStorage.setItem(`aym_p_${p.id}__aym-gate-weekly`, JSON.stringify({ weekKey: isoWeekKey(), count: 4 }));
    expect(canStartNextNewChapterToday().allowed).toBe(true);
  });

  it('Zu Hause mit Wörtern vom Mitnahme-Blatt: Schalter weg, Tageslimit greift', () => {
    const p = createProfile('Kind');
    setActiveProfileId(p.id);
    localStorage.setItem(`aym_p_${p.id}__aym_owned_content`, JSON.stringify(['s1-educator']));
    setBypassAll(true);
    expect(cleanupEducatorBypass()).toBe(true);
    expect(shouldBypassAll('s1e01')).toBe(false);
  });

  it('Test-Freischaltung ohne Schul-Lizenz bleibt unberührt', () => {
    const p = createProfile('Test');
    setActiveProfileId(p.id);
    localStorage.setItem(`aym_p_${p.id}__aym_owned_content`, JSON.stringify(['s1']));
    setBypassAll(true);
    expect(cleanupEducatorBypass()).toBe(false);
    expect(getEntitlements().bypassAll).toBe(true);
  });
});

describe('Lizenzabruf ordnet „s1-educator“ als Staffel 1 ein', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it('setzt nur Staffel 1, kein „alles frei“', async () => {
    vi.doMock('../../identity/handshake', () => ({
      aymFetch: vi.fn(async () => new Response(JSON.stringify([{ contentId: 's1-educator' }]), { status: 200 })),
    }));
    vi.doMock('../../identity/storage', () => ({
      loadIdentity: () => ({ mnemonic: 'abandon '.repeat(23) + 'art', publicKeyHex: 'x' }),
    }));
    vi.doMock('../../identity/keys', () => ({ deriveBackendProfileId: () => 'backend-id' }));
    const { createProfile: cp } = await import('../../profile/profileIndex');
    const { setActiveProfileId: sa } = await import('../../profile/profileStorage');
    const p = cp('Kind');
    sa(p.id);
    const { refreshOwnership } = await import('../../shop/ownership');
    const ent = await import('../entitlements');
    const owned = await refreshOwnership();
    expect(owned).toEqual(['s1-educator']);
    expect(ent.getEntitlements().bypassAll).not.toBe(true);
    expect(ent.shouldBypassAll('s1e01')).toBe(false);
    expect(ent.shouldBypassPaywall('s1e02')).toBe(true);
  });
});
