import { describe, it, expect, beforeEach } from 'vitest';
import { needsProfileGate } from '../profileGateRules';

function setProfiles(list: Array<{ id: string; pinHash?: string }>) {
  localStorage.setItem(
    'aym_profiles_index',
    JSON.stringify(list.map((p) => ({ displayName: p.id, avatarBaseId: 'kid_01', createdAt: 1, lastActiveAt: 1, ...p }))),
  );
}

describe('needsProfileGate', () => {
  beforeEach(() => localStorage.clear());

  it('sperrt bei mehreren Profilen ohne angemeldetes Profil', () => {
    setProfiles([{ id: 'a' }, { id: 'b' }]);
    expect(needsProfileGate('/stories')).toBe(true);
    expect(needsProfileGate('/')).toBe(true);
  });

  it('sperrt bei einem Profil mit PIN ohne angemeldetes Profil', () => {
    setProfiles([{ id: 'a', pinHash: 'x' }]);
    expect(needsProfileGate('/profile')).toBe(true);
  });

  it('sperrt nicht bei einem einzelnen Profil ohne PIN', () => {
    setProfiles([{ id: 'a' }]);
    expect(needsProfileGate('/stories')).toBe(false);
  });

  it('sperrt nicht, wenn ein Profil angemeldet ist', () => {
    setProfiles([{ id: 'a' }, { id: 'b' }]);
    localStorage.setItem('aym_active_profile', 'a');
    expect(needsProfileGate('/stories')).toBe(false);
  });

  it('lässt Verwaltung und Rechtliches offen', () => {
    setProfiles([{ id: 'a' }, { id: 'b' }]);
    for (const p of ['/adult-settings', '/voucher-admin', '/schule-einrichten', '/impressum', '/agb', '/datenschutzhinweise']) {
      expect(needsProfileGate(p)).toBe(false);
    }
  });
});
