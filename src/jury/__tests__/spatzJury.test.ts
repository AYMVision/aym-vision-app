import { describe, it, expect, beforeEach } from 'vitest';
import { activateSpatzJury, isSpatzJuryActive, SPATZ_JURY_UNTIL } from '../spatzJury';
import { extendBypassUntil, getEntitlements, setBypassUntil, shouldBypassAll } from '../../gating/entitlements';
import { getStatsConsent, setStatsConsent, shouldAskForStats } from '../../analytics/statsConsent';

describe('Jury-Zugang GOLDENER SPATZ', () => {
  beforeEach(() => localStorage.clear());

  it('ohne Aktivierung: kein Jury-Zugang', () => {
    expect(isSpatzJuryActive()).toBe(false);
  });

  it('nach Aktivierung: ganze Staffel ohne Wartezeit bis 30.06.2027', () => {
    activateSpatzJury();
    expect(isSpatzJuryActive(new Date('2027-06-30T20:00:00'))).toBe(true);
    expect(getEntitlements().bypassUntil).toBe(SPATZ_JURY_UNTIL);
    expect(shouldBypassAll('s1e03')).toBe(true);
  });

  it('nach dem 30.06.2027 endet der Jury-Zugang von selbst', () => {
    activateSpatzJury();
    expect(isSpatzJuryActive(new Date('2027-07-01T08:00:00'))).toBe(false);
  });

  it('das alte Tommi-Datum überschreibt den Jury-Zeitraum nicht', () => {
    activateSpatzJury();
    extendBypassUntil('2026-10-31'); // passiert beim App-Start für Staffel-Codes
    expect(getEntitlements().bypassUntil).toBe(SPATZ_JURY_UNTIL);
  });

  it('verlängern funktioniert weiterhin, wenn noch kein späteres Datum gesetzt ist', () => {
    setBypassUntil('2026-01-01');
    extendBypassUntil('2026-10-31');
    expect(getEntitlements().bypassUntil).toBe('2026-10-31');
  });

  it('Jury-Gerät: keine Statistik und kein Statistik-Hinweis – auch nach früherem „Ja“', () => {
    setStatsConsent(true);
    activateSpatzJury();
    expect(getStatsConsent()).toBe('denied');
    expect(shouldAskForStats()).toBe(false);
  });
});
