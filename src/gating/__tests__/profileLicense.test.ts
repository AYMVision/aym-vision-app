import { describe, it, expect, beforeEach } from 'vitest';
import { createProfile } from '../../profile/profileIndex';
import { setActiveProfileId } from '../../profile/profileStorage';
import { shouldBypassPaywall, getEntitlements, setEntitlements } from '../entitlements';
import { migrateDeviceSeasonUnlocks, profileOwnsSeason } from '../profileLicense';

function owns(profileId: string, content: string[]) {
  localStorage.setItem(`aym_p_${profileId}__aym_owned_content`, JSON.stringify(content));
}
function words(profileId: string) {
  localStorage.setItem(`aym_p_${profileId}__aym_identity`, JSON.stringify({ mnemonic: 'x', publicKeyHex: 'pk-' + profileId }));
}

describe('Lizenz pro Profil', () => {
  beforeEach(() => localStorage.clear());

  it('Familie: Staffel 1 für Kind A gilt nicht für Geschwister B', () => {
    const a = createProfile('A');
    const b = createProfile('B');
    words(a.id);
    owns(a.id, ['s1']);
    setActiveProfileId(a.id);
    expect(shouldBypassPaywall('s1e03')).toBe(true);
    setActiveProfileId(b.id);
    expect(shouldBypassPaywall('s1e03')).toBe(false);
  });

  it('Schule: jedes Kind mit eigenem Code hat Staffel 1, ein Profil ohne Code nicht', () => {
    const k1 = createProfile('K1');
    const k2 = createProfile('K2');
    const k3 = createProfile('K3');
    for (const k of [k1, k2]) { words(k.id); owns(k.id, ['s1-educator']); }
    expect(profileOwnsSeason(k1.id, 's1')).toBe(true);
    expect(profileOwnsSeason(k2.id, 's1')).toBe(true);
    expect(profileOwnsSeason(k3.id, 's1')).toBe(false);
  });

  it('Übergang: alter Gerätevermerk gilt nur für Profile mit 24 Wörtern, bis der Server geprüft hat', () => {
    const paid = createProfile('Bezahlt');
    const sibling = createProfile('Geschwister');
    words(paid.id);
    setEntitlements({ paywallOnlyEpisodes: ['s1', 's1e01'] });

    expect(migrateDeviceSeasonUnlocks()).toBe(true);
    expect(getEntitlements().paywallOnlyEpisodes).toEqual(['s1e01']); // Beta-Episode bleibt
    expect(profileOwnsSeason(paid.id, 's1')).toBe(true);     // noch nicht geprüft → nicht aussperren
    expect(profileOwnsSeason(sibling.id, 's1')).toBe(false); // keine Wörter → keine Lizenz

    owns(paid.id, []); // Server sagt: keine Lizenz
    expect(profileOwnsSeason(paid.id, 's1')).toBe(false);
  });

  it('Episoden-Lizenz öffnet nur diese Episode und nur für dieses Profil', () => {
    const a = createProfile('A');
    const b = createProfile('B');
    owns(a.id, ['s1e02']);
    setActiveProfileId(a.id);
    expect(shouldBypassPaywall('s1e02')).toBe(true);
    expect(shouldBypassPaywall('s1e03')).toBe(false);
    setActiveProfileId(b.id);
    expect(shouldBypassPaywall('s1e02')).toBe(false);
  });

  it('Beta-Code für eine Episode gilt weiter fürs Gerät', () => {
    const p = createProfile('P');
    setActiveProfileId(p.id);
    setEntitlements({ paywallOnlyEpisodes: ['s1e01'] });
    migrateDeviceSeasonUnlocks();
    expect(shouldBypassPaywall('s1e01')).toBe(true);
    expect(shouldBypassPaywall('s1e02')).toBe(false);
  });
});
