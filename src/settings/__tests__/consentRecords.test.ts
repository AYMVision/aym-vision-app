import { describe, it, expect, beforeEach } from 'vitest';
import {
  getConsentRecord,
  migrateLegacyConsents,
  recordConsent,
  CURRENT_CONSENT_VERSION,
  LEGACY_CONSENT_VERSION,
  consentText,
  CONSENT_IDS,
} from '../consentRecords';
import { setSafetyConsent, setLearningTraceVisible, revokeAllConsents } from '../safetyConsent';
import { setConsent } from '../../analytics/consent';
import { setStatsConsent } from '../../analytics/statsConsent';
import { buildExportPayload } from '../../analytics/analyticsExport';

describe('Nachweis der Einwilligungen (Datum + Fassung)', () => {
  beforeEach(() => localStorage.clear());

  it('für jede Einwilligung liegt der Wortlaut der aktuellen Fassung vor', () => {
    for (const id of CONSENT_IDS) {
      expect(consentText(id, CURRENT_CONSENT_VERSION)).toBeTruthy();
    }
  });

  it('Erteilen speichert Datum und Fassung – bei allen vier Schaltern', () => {
    setSafetyConsent(true);
    setLearningTraceVisible(true);
    setConsent(true);
    setStatsConsent(true);
    for (const id of CONSENT_IDS) {
      const rec = getConsentRecord(id);
      expect(rec?.status).toBe('granted');
      expect(rec?.version).toBe(CURRENT_CONSENT_VERSION);
      expect(rec?.at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
  });

  it('Widerruf speichert das Datum – Erteilung bleibt sichtbar', () => {
    recordConsent('qualitaetssicherung', true, new Date('2026-12-15T10:00:00Z'));
    setConsent(false);
    const rec = getConsentRecord('qualitaetssicherung');
    expect(rec?.status).toBe('denied');
    expect(rec?.at).toBe('2026-12-15T10:00:00.000Z');
    expect(rec?.revokedAt).toBeTruthy();
  });

  it('erneutes „Ja“ ändert das ursprüngliche Datum nicht', () => {
    recordConsent('belastungsschutz', true, new Date('2026-12-15T10:00:00Z'));
    recordConsent('belastungsschutz', true, new Date('2027-01-20T10:00:00Z'));
    expect(getConsentRecord('belastungsschutz')?.at).toBe('2026-12-15T10:00:00.000Z');
  });

  it('Widerruf aller Einwilligungen wird beim Belastungsschutz festgehalten', () => {
    setSafetyConsent(true);
    revokeAllConsents();
    expect(getConsentRecord('belastungsschutz')?.revokedAt).toBeTruthy();
  });

  it('alte Geräte: bestehende Einwilligungen werden übernommen, ohne Datum zu erfinden', () => {
    localStorage.setItem('aym_safety_consent_v1', 'true');
    localStorage.setItem('aym_safety_consent_date_v1', '2026-11-02T08:00:00.000Z');
    localStorage.setItem('aym_learning_trace_visible_v1', 'true');
    localStorage.setItem('aym_analytics_consent_v1', 'granted');
    migrateLegacyConsents();
    expect(getConsentRecord('belastungsschutz')).toEqual({
      status: 'granted', at: '2026-11-02T08:00:00.000Z', version: LEGACY_CONSENT_VERSION,
    });
    expect(getConsentRecord('entwicklungsbereiche')?.at).toBeNull();
    expect(getConsentRecord('qualitaetssicherung')?.version).toBe(LEGACY_CONSENT_VERSION);
    expect(getConsentRecord('nutzungsstatistik')).toBeNull();
  });

  it('Übernahme überschreibt keinen vorhandenen Nachweis', () => {
    recordConsent('entwicklungsbereiche', true, new Date('2026-12-20T10:00:00Z'));
    localStorage.setItem('aym_learning_trace_visible_v1', 'true');
    migrateLegacyConsents();
    expect(getConsentRecord('entwicklungsbereiche')?.version).toBe(CURRENT_CONSENT_VERSION);
  });

  it('die Datei mit den Nutzungsdaten enthält die Einwilligungen', () => {
    setConsent(true);
    const payload = buildExportPayload({ chaptersCompleted: [], themePoints: {} });
    expect(payload.schemaVersion).toBe(2);
    expect(payload.consents.qualitaetssicherung?.status).toBe('granted');
    expect(payload.consents.belastungsschutz).toBeNull();
  });
});
