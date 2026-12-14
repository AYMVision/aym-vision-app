import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../identity/handshake', () => ({ aymFetch: vi.fn() }));
vi.mock('../../identity/storage', () => ({
  loadIdentity: () => ({ mnemonic: 'm', publicKeyHex: 'pk' }),
}));
vi.mock('../../identity/keys', () => ({ deriveBackendProfileId: () => 'backend-id' }));

import { aymFetch } from '../../identity/handshake';
import { fetchCompletionCertificate, certificateKey } from '../completionCertificate';
import { setActiveProfileId } from '../../profile/profileStorage';

describe('Abschluss-Urkunde vom Server', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    setActiveProfileId('p1');
  });

  it('speichert die berechnete Urkunde mit Abschlussdatum', async () => {
    vi.mocked(aymFetch).mockResolvedValueOnce(new Response(JSON.stringify({
      completionCertificate: { hash: 'a'.repeat(64), verifyUrl: '', completedAt: '2026-12-01T10:00:00Z' },
    }), { status: 200 }));
    expect(await fetchCompletionCertificate()).toBe(true);
    const saved = JSON.parse(localStorage.getItem(certificateKey('p1'))!);
    expect(saved.hash).toBe('a'.repeat(64));
    expect(saved.completionDate).toBe('2026-12-01T10:00:00Z');
    expect(vi.mocked(aymFetch).mock.calls[0][0]).toContain('/certificate?profileId=backend-id');
  });

  it('Staffel noch nicht fertig (204) oder Server ohne Funktion (404): nichts gespeichert', async () => {
    vi.mocked(aymFetch).mockResolvedValueOnce(new Response(null, { status: 204 }));
    expect(await fetchCompletionCertificate()).toBe(false);
    vi.mocked(aymFetch).mockResolvedValueOnce(new Response(null, { status: 404 }));
    expect(await fetchCompletionCertificate()).toBe(false);
    expect(localStorage.getItem(certificateKey('p1'))).toBeNull();
  });

  it('vorhandene Urkunde wird nicht neu geholt', async () => {
    localStorage.setItem(certificateKey('p1'), '{"hash":"x"}');
    expect(await fetchCompletionCertificate()).toBe(true);
    expect(aymFetch).not.toHaveBeenCalled();
  });
});
