import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createProfile } from '../../profile/profileIndex';
import { setActiveProfileId } from '../../profile/profileStorage';
import { shouldBypassAll, shouldBypassPaywall } from '../entitlements';
import { profileOwnsSeason } from '../profileLicense';
import {
  formatTeacherUntil,
  isTeacherLicenseActive,
  isTeacherLicenseExpired,
  isTeacherProfile,
  shouldShowTeacherReminder,
  storeTeacherGrant,
  teacherDaysLeft,
} from '../teacherLicense';
import { inactivityTimeoutFor } from '../../profile/useInactivityLogout';
import { getStatsConsent, setStatsConsent } from '../../analytics/statsConsent';
import { saveSettings } from '../../settings/appSettings';
import { isTeacherOnlyDevice } from '../../teacher/teacherSetup';

function owns(profileId: string, content: string[]) {
  localStorage.setItem(`aym_p_${profileId}__aym_owned_content`, JSON.stringify(content));
}

describe('Lehrkraft-Lizenz (s1-teacher)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-15T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('Lehrkraft-Profil: ganze Staffel 1 frei – keine Tages-/Wochensperre, alle Kapitel', () => {
    const t = createProfile('Frau M.');
    owns(t.id, ['s1-teacher']);
    storeTeacherGrant(t.id, '2027-01-10T09:00:00Z');
    setActiveProfileId(t.id);
    expect(isTeacherProfile(t.id)).toBe(true);
    expect(shouldBypassAll('s1e03')).toBe(true);
    expect(shouldBypassPaywall('s1e05')).toBe(true);
    expect(shouldBypassAll()).toBe(true); // Bonus, Tagebuch, Zeitung
  });

  it('gilt nur im Lehrkraft-Profil – Kinderprofile auf demselben Gerät bleiben gesperrt', () => {
    const t = createProfile('Lehrkraft');
    const kid = createProfile('Kind');
    owns(t.id, ['s1-teacher']);
    owns(kid.id, ['s1-educator']);
    storeTeacherGrant(t.id, '2027-01-10T09:00:00Z');
    setActiveProfileId(kid.id);
    expect(shouldBypassAll('s1e03')).toBe(false); // Wochenlimit greift weiter
    expect(shouldBypassPaywall('s1e03')).toBe(true); // eigene Schul-Lizenz
  });

  it('12 Monate ab Einlösedatum vom Server, danach abgelaufen', () => {
    const t = createProfile('Lehrkraft');
    owns(t.id, ['s1-teacher']);
    storeTeacherGrant(t.id, '2026-02-01T09:00:00Z');
    setActiveProfileId(t.id);
    expect(formatTeacherUntil(t.id)).toBe('31.01.2027');
    expect(isTeacherLicenseActive(t.id)).toBe(true);
    expect(teacherDaysLeft(t.id)).toBe(17);
    expect(shouldShowTeacherReminder(t.id)).toBe(true);

    vi.setSystemTime(new Date('2027-02-02T10:00:00Z'));
    expect(isTeacherLicenseExpired(t.id)).toBe(true);
    expect(shouldBypassAll('s1e03')).toBe(false);
    expect(shouldBypassPaywall('s1e03')).toBe(false);
    expect(profileOwnsSeason(t.id, 's1')).toBe(false);
    expect(isTeacherProfile(t.id)).toBe(true); // bleibt Lehrkraft-Profil (Hinweis „abgelaufen“)
  });

  it('keine Erinnerung, solange mehr als 30 Tage übrig sind', () => {
    const t = createProfile('Lehrkraft');
    owns(t.id, ['s1-teacher']);
    storeTeacherGrant(t.id, '2027-01-10T09:00:00Z');
    expect(shouldShowTeacherReminder(t.id)).toBe(false);
  });

  it('Gerätewechsel setzt die Uhr nicht zurück: Datum vom Server gewinnt', () => {
    const t = createProfile('Lehrkraft');
    owns(t.id, ['s1-teacher']);
    storeTeacherGrant(t.id, null); // offline: vorläufig „jetzt“
    storeTeacherGrant(t.id, '2026-03-01T09:00:00Z'); // später vom Server
    expect(formatTeacherUntil(t.id)).toBe('28.02.2027');
    storeTeacherGrant(t.id, null); // erneut ohne Server-Datum → bleibt
    expect(formatTeacherUntil(t.id)).toBe('28.02.2027');
  });

  it('Abmeldung: Lehrkraft nach 45 Minuten, Kinder nach 5 Minuten', () => {
    const t = createProfile('Lehrkraft');
    const kid = createProfile('Kind');
    owns(t.id, ['s1-teacher']);
    expect(inactivityTimeoutFor(t.id)).toBe(45 * 60 * 1000);
    expect(inactivityTimeoutFor(kid.id)).toBe(5 * 60 * 1000);
  });

  it('Statistik im Lehrkraft-Profil immer aus – auch wenn auf dem Gerät „Ja“ gespeichert ist', () => {
    const t = createProfile('Lehrkraft');
    const kid = createProfile('Kind');
    owns(t.id, ['s1-teacher']);
    setStatsConsent(true);
    setActiveProfileId(kid.id);
    expect(getStatsConsent()).toBe('granted');
    setActiveProfileId(t.id);
    expect(getStatsConsent()).toBe('denied');
  });

  it('Lehrkraft-Gerät erkennt nur Geräte ohne Kinderprofile und ohne Schulmodus', () => {
    const t = createProfile('Lehrkraft');
    owns(t.id, ['s1-teacher']);
    expect(isTeacherOnlyDevice()).toBe(true);
    createProfile('Kind');
    expect(isTeacherOnlyDevice()).toBe(false);
    saveSettings({ educationMode: true });
  });
});
