import { describe, it, expect, beforeEach } from 'vitest';
import { gcm } from '@noble/ciphers/aes.js';
import LZString from 'lz-string';
import QRCode from 'qrcode';
import { generateIdentity, deriveBackupEncryptionKey } from '../../identity/keys';
import { createProfile, loadProfilesIndex } from '../../profile/profileIndex';
import { setActiveProfileId } from '../../profile/profileStorage';
import { parseWordsInput, encodeWordsQr, isWordsQr } from '../wordsInput';
import {
  buildProfileBackup,
  parseBackupFile,
  openBackupForWords,
  restoreBackupContent,
  listBackupProfiles,
  findProfileWithPublicKey,
} from '../profileBackup';
import { applyWordsToProfile, isProfileEmpty } from '../moveActions';
import {
  buildTransferPayloadForProfile,
  encodeTransferPayloadSilently,
  transferUrlFor,
} from '../../common/transferLink';

async function profileWithWords(name: string, extra: Record<string, string> = {}) {
  const p = createProfile(name);
  const id = await generateIdentity();
  localStorage.setItem(`aym_p_${p.id}__aym_identity`, JSON.stringify({ ...id, backupConfirmedAt: 1, createdAt: 1 }));
  for (const [k, v] of Object.entries(extra)) localStorage.setItem(`aym_p_${p.id}__${k}`, v);
  return { profile: p, mnemonic: id.mnemonic, publicKeyHex: id.publicKeyHex };
}

describe('24 Wörter lesen', () => {
  it('liest getippte, nummerierte und QR-Eingaben', async () => {
    const { mnemonic } = await generateIdentity();
    const words = mnemonic.split(' ');
    expect(parseWordsInput(mnemonic)).toBe(mnemonic);
    expect(parseWordsInput(words.map((w, i) => `${i + 1}. ${w.toUpperCase()}`).join('\n'))).toBe(mnemonic);
    const qr = encodeWordsQr(mnemonic);
    expect(isWordsQr(qr)).toBe(true);
    expect(parseWordsInput(qr)).toBe(mnemonic);
    expect(parseWordsInput(words.slice(0, 23).join(' '))).toBeNull();
  });
});

describe('Sicherungsdatei (Version 3)', () => {
  beforeEach(() => localStorage.clear());

  it('enthält weder die Wörter noch Namen im Klartext', async () => {
    const a = await profileWithWords('Mia', { aym_user_profile: '{"chatName":"Mia"}' });
    const { json, count } = buildProfileBackup([a.profile.id]);
    expect(count).toBe(1);
    expect(json).not.toContain(a.mnemonic.split(' ')[0] + ' ' + a.mnemonic.split(' ')[1]);
    expect(json).not.toContain('Mia');
    expect(json).not.toContain(a.publicKeyHex);
  });

  it('Profil ohne 24 Wörter wird nicht gesichert', () => {
    const p = createProfile('Frei');
    localStorage.setItem(`aym_p_${p.id}__aym_user_profile`, '{}');
    expect(buildProfileBackup([p.id]).count).toBe(0);
    expect(listBackupProfiles()).toHaveLength(0);
  });

  it('jedes Profil öffnet nur mit seinen eigenen Wörtern', async () => {
    const a = await profileWithWords('Mia', { aym_user_profile: '{"wallet":{"coins":11}}' });
    const b = await profileWithWords('Ben', { aym_user_profile: '{"wallet":{"coins":22}}' });
    const { json } = buildProfileBackup([a.profile.id, b.profile.id]);
    const parsed = parseBackupFile(json);
    if ('error' in parsed) throw new Error(parsed.error);

    const openB = openBackupForWords(parsed, b.mnemonic);
    expect(openB.ok).toBe(true);
    if (openB.ok) {
      expect(openB.content.meta?.displayName).toBe('Ben');
      expect(openB.content.data['aym_user_profile']).toContain('22');
      expect(Object.keys(openB.content.data)).not.toContain('aym_identity');
    }
    const other = await generateIdentity();
    expect(openBackupForWords(parsed, other.mnemonic).ok).toBe(false);
  });

  it('Wiederherstellen schreibt nur ins Zielprofil und behält dessen Wörter', async () => {
    const a = await profileWithWords('Mia', { aym_user_profile: '{"wallet":{"coins":11}}', aym_diary_me_v1: '"geheim"' });
    const { json } = buildProfileBackup([a.profile.id]);
    const parsed = parseBackupFile(json);
    if ('error' in parsed) throw new Error(parsed.error);

    localStorage.clear();
    const keep = createProfile('Geschwister');
    localStorage.setItem(`aym_p_${keep.id}__aym_user_profile`, '{"wallet":{"coins":99}}');
    const target = createProfile('Profil');
    localStorage.setItem(`aym_p_${target.id}__aym_identity`, JSON.stringify({ mnemonic: a.mnemonic, publicKeyHex: a.publicKeyHex }));
    localStorage.setItem(`aym_p_${target.id}__alter_key`, 'weg');

    const opened = openBackupForWords(parsed, a.mnemonic);
    if (!opened.ok) throw new Error(opened.error);
    restoreBackupContent(opened.content, target.id, { takeName: true });

    expect(localStorage.getItem(`aym_p_${target.id}__aym_user_profile`)).toContain('11');
    expect(localStorage.getItem(`aym_p_${target.id}__aym_diary_me_v1`)).toBe('"geheim"');
    expect(localStorage.getItem(`aym_p_${target.id}__alter_key`)).toBeNull();
    expect(localStorage.getItem(`aym_p_${target.id}__aym_identity`)).toContain(a.publicKeyHex);
    expect(localStorage.getItem(`aym_p_${keep.id}__aym_user_profile`)).toContain('99');
    expect(loadProfilesIndex().find((p) => p.id === target.id)?.displayName).toBe('Mia');
  });

  it('alte Gerätesicherung (Version 2): nur das Profil zu den Wörtern wird übernommen', async () => {
    const a = await profileWithWords('Mia', { aym_user_profile: '{"wallet":{"coins":11}}' });
    const b = await profileWithWords('Ben', { aym_user_profile: '{"wallet":{"coins":22}}' });
    // altes Format: ganzes Gerät, verschlüsselt mit den Wörtern von Ben
    const all: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      all[k] = localStorage.getItem(k)!;
    }
    const iv = new Uint8Array(12);
    const ct = gcm(deriveBackupEncryptionKey(b.mnemonic), iv).encrypt(LZString.compressToUint8Array(JSON.stringify(all)));
    const comb = new Uint8Array(12 + ct.length);
    comb.set(iv);
    comb.set(ct, 12);
    const b64 = btoa(String.fromCharCode(...comb)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const file = JSON.stringify({ version: 2, exportedAt: '2026-11-01T10:00:00Z', payload: `v2:${b64}` });

    const parsed = parseBackupFile(file);
    if ('error' in parsed) throw new Error(parsed.error);
    expect(openBackupForWords(parsed, a.mnemonic).ok).toBe(false);
    const opened = openBackupForWords(parsed, b.mnemonic);
    if (!opened.ok) throw new Error(opened.error);
    expect(opened.content.data['aym_user_profile']).toContain('22');
    expect(JSON.stringify(opened.content)).not.toContain('"coins":11');
    expect(opened.content.meta?.displayName).toBe('Ben');
  });
});

describe('24 Wörter in ein Profil übernehmen', () => {
  beforeEach(() => localStorage.clear());

  it('übernimmt die Wörter ins Zielprofil', async () => {
    const target = createProfile('Neu');
    const id = await generateIdentity();
    const res = await applyWordsToProfile(id.mnemonic, target.id);
    expect(res.ok).toBe(true);
    expect(findProfileWithPublicKey(id.publicKeyHex)?.id).toBe(target.id);
    expect(isProfileEmpty(target.id)).toBe(false);
  });

  it('erkennt Wörter, die schon zu einem anderen Profil gehören', async () => {
    const a = await profileWithWords('Mia');
    const target = createProfile('Neu');
    const res = await applyWordsToProfile(a.mnemonic, target.id);
    expect(res).toMatchObject({ ok: false, reason: 'duplicate', profileName: 'Mia' });
  });

  it('überschreibt keine anderen Wörter eines Profils', async () => {
    const a = await profileWithWords('Mia');
    const other = await generateIdentity();
    const res = await applyWordsToProfile(other.mnemonic, a.profile.id);
    expect(res).toMatchObject({ ok: false, reason: 'other-words' });
    expect(findProfileWithPublicKey(a.publicKeyHex)?.id).toBe(a.profile.id);
  });

  it('lehnt ungültige Wörter ab', async () => {
    const target = createProfile('Neu');
    const res = await applyWordsToProfile(Array(24).fill('apple').join(' '), target.id);
    expect(res).toMatchObject({ ok: false, reason: 'invalid' });
  });
});

describe('Mitnahme-Blatt: Spielstand-QR', () => {
  beforeEach(() => localStorage.clear());

  it('Spielstand eines anderen Profils passt in einen QR-Code', () => {
    const p = createProfile('Mia');
    const other = createProfile('Ben');
    setActiveProfileId(other.id);
    const chapters: Record<string, true> = {};
    const stickers: Record<string, true> = {};
    for (let e = 1; e <= 12; e++) for (let c = 1; c <= 6; c++) chapters[`sp0e${String(e).padStart(2, '0')}_ch${c}`] = true;
    for (let i = 0; i < 80; i++) stickers[`sticker_${i}_name`] = true;
    localStorage.setItem(`aym_p_${p.id}__aym_user_profile`, JSON.stringify({
      wallet: { coins: 500, totalEarned: 900, totalSpent: 400 },
      progress: { completedChapters: chapters, completedEpisodes: {}, earnedStickers: stickers, earnedBadges: {} },
    }));
    localStorage.setItem(`aym_p_${p.id}__aym_story_v02_challenge_status`, JSON.stringify(
      Array.from({ length: 30 }, (_, i) => ({ challengeId: `ch_${i}`, courseId: 'x', chapterId: 'y', chapterIndex0: 0, seen: true, completed: true, promptText: 'Ein langer Aufgabentext aus der Geschichte' })),
    ));
    const url = transferUrlFor(encodeTransferPayloadSilently(buildTransferPayloadForProfile(p.id, { lean: true })), 'https://amysurfwing.de/');
    expect(url).toContain('#/transfer/');
    // gut scannbar auf Papier: deutlich unter der QR-Grenze
    expect(url.length).toBeLessThan(1600);
    const qr = QRCode.create(url, { errorCorrectionLevel: 'L' });
    expect(qr.version).toBeLessThanOrEqual(30);
  });
});
