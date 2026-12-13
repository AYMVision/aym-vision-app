// src/move/profileBackup.ts
// Sicherungsdatei (Version 3) – pro Profil getrennt verschlüsselt.
//
// Grundsätze:
// - Nur Profile mit gekaufter Staffel bzw. eingelöstem Code (= mit 24 Wörtern) können gesichert werden.
// - Jedes Profil wird mit SEINEN 24 Wörtern verschlüsselt. Die Wörter selbst stehen NICHT in der Datei.
// - Im Klartext steht nur die Anzahl der Profile – keine Namen, keine Kennungen.
// - Wiederherstellen schreibt in genau ein Zielprofil. Nichts anderes auf dem Gerät wird verändert.
// - Ältere Sicherungsdateien (Version 1 und 2, ganzes Gerät) werden weiter gelesen: übernommen wird
//   daraus nur das Profil, zu dem die eingegebenen 24 Wörter gehören.

import LZString from 'lz-string';
import { gcm } from '@noble/ciphers/aes.js';
import { randomBytes } from '@noble/ciphers/utils.js';
import { deriveBackupEncryptionKey } from '../identity/keys';
import {
  loadProfilesIndex,
  updateProfileMeta,
  LEGACY_STATIC_KEYS,
  LEGACY_DYNAMIC_PREFIXES,
  type ProfileMeta,
} from '../profile/profileIndex';

export const PROFILE_BACKUP_VERSION = 3;

const IDENTITY_KEY = 'aym_identity';

/** Werden nie gesichert/wiederhergestellt (Sitzungen, gerätegebundene Hashes, ML-Cache) */
const EXCLUDED_PREFIXES = [
  'aym_identity',
  'aym_parent_pass_hash',
  'aym_parent_unlock_until',
  'aym_diary_pin_hash',
  'aym_ml_',
];

function isExcluded(key: string): boolean {
  return EXCLUDED_PREFIXES.some((p) => key.startsWith(p));
}

// ---------------------------------------------------------------------------
// Typen
// ---------------------------------------------------------------------------

type ProfileBackupFileV3 = {
  version: 3;
  kind: 'aym-profile-backup';
  exportedAt: string; // nur Datum
  profiles: { payload: string }[];
};

/** Inhalt eines entschlüsselten Profil-Blocks */
export type BackupContent = {
  meta?: { displayName?: string; avatarBaseId?: string; pinHash?: string };
  /** Profil-Schlüssel ohne Präfix → Rohwert */
  data: Record<string, string>;
};

export type ParsedBackup =
  | { kind: 'v3'; exportedAt: string; blocks: string[] }
  | { kind: 'v2'; exportedAt: string; payload: string }
  | { kind: 'v1'; exportedAt: string; data: Record<string, string> };

export type BackupProfileInfo = { id: string; displayName: string; mnemonic: string };

// ---------------------------------------------------------------------------
// Hilfen
// ---------------------------------------------------------------------------

function toB64Url(bytes: Uint8Array): string {
  let bin = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function fromB64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

function encrypt(text: string, mnemonic: string): string {
  const compressed = LZString.compressToUint8Array(text);
  const iv = randomBytes(12);
  const ct = gcm(deriveBackupEncryptionKey(mnemonic), iv).encrypt(compressed);
  const combined = new Uint8Array(iv.length + ct.length);
  combined.set(iv);
  combined.set(ct, iv.length);
  return toB64Url(combined);
}

/** Wirft, wenn die Wörter nicht passen */
function decrypt(b64url: string, mnemonic: string): string {
  const raw = fromB64Url(b64url);
  const plain = gcm(deriveBackupEncryptionKey(mnemonic), raw.slice(0, 12)).decrypt(raw.slice(12));
  const json = LZString.decompressFromUint8Array(plain);
  if (!json) throw new Error('decompression failed');
  return json;
}

function readMnemonicOf(profileId: string): string | null {
  try {
    const raw = localStorage.getItem(`aym_p_${profileId}__${IDENTITY_KEY}`);
    if (!raw) return null;
    const m = (JSON.parse(raw) as { mnemonic?: unknown }).mnemonic;
    return typeof m === 'string' && m.trim() ? m.trim() : null;
  } catch {
    return null;
  }
}

function readPublicKeyOf(profileId: string): string | null {
  try {
    const raw = localStorage.getItem(`aym_p_${profileId}__${IDENTITY_KEY}`);
    if (!raw) return null;
    const pk = (JSON.parse(raw) as { publicKeyHex?: unknown }).publicKeyHex;
    return typeof pk === 'string' ? pk : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Profile mit 24 Wörtern auf diesem Gerät
// ---------------------------------------------------------------------------

/** Profile, für die es 24 Wörter gibt (gekaufte Staffel oder eingelöster Code) */
export function listBackupProfiles(): BackupProfileInfo[] {
  const out: BackupProfileInfo[] = [];
  for (const p of loadProfilesIndex()) {
    const mnemonic = readMnemonicOf(p.id);
    if (mnemonic) out.push({ id: p.id, displayName: p.displayName, mnemonic });
  }
  return out;
}

export function profileHasWords(profileId: string): boolean {
  return !!readMnemonicOf(profileId);
}

export function publicKeyOfProfile(profileId: string): string | null {
  return readPublicKeyOf(profileId);
}

/** Welches andere Profil auf diesem Gerät gehört schon zu diesen Wörtern? */
export function findProfileWithPublicKey(publicKeyHex: string, exceptId?: string): ProfileMeta | null {
  for (const p of loadProfilesIndex()) {
    if (p.id === exceptId) continue;
    if (readPublicKeyOf(p.id) === publicKeyHex) return p;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Erstellen
// ---------------------------------------------------------------------------

function collectProfileData(profileId: string): Record<string, string> {
  const prefix = `aym_p_${profileId}__`;
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k?.startsWith(prefix)) continue;
    const short = k.slice(prefix.length);
    if (isExcluded(short)) continue;
    const v = localStorage.getItem(k);
    if (v !== null) data[short] = v;
  }
  return data;
}

/** Erstellt den Dateiinhalt für die angegebenen Profile (nur Profile mit 24 Wörtern). */
export function buildProfileBackup(profileIds: string[]): { json: string; count: number } {
  const index = loadProfilesIndex();
  const blocks: { payload: string }[] = [];
  for (const id of profileIds) {
    const mnemonic = readMnemonicOf(id);
    if (!mnemonic) continue;
    const meta = index.find((p) => p.id === id);
    const content: BackupContent = {
      meta: meta ? { displayName: meta.displayName, avatarBaseId: meta.avatarBaseId, pinHash: meta.pinHash } : undefined,
      data: collectProfileData(id),
    };
    blocks.push({ payload: encrypt(JSON.stringify(content), mnemonic) });
  }
  const file: ProfileBackupFileV3 = {
    version: PROFILE_BACKUP_VERSION,
    kind: 'aym-profile-backup',
    exportedAt: new Date().toISOString().slice(0, 10),
    profiles: blocks,
  };
  return { json: JSON.stringify(file, null, 2), count: blocks.length };
}

/** Lädt die Sicherungsdatei herunter bzw. bietet sie zum Teilen an. */
export async function downloadProfileBackup(profileIds: string[]): Promise<number> {
  const { json, count } = buildProfileBackup(profileIds);
  if (count === 0) return 0;
  const date = new Date().toISOString().slice(0, 10);
  const filename = `Amy-Surfwing-Sicherung-${date}.json`;
  const blob = new Blob([json], { type: 'application/json' });

  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  try {
    const file = new File([blob], filename, { type: 'application/json' });
    if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
      await nav.share({ files: [file], title: 'Amy Surfwing – Sicherungsdatei' });
      return count;
    }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return count;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return count;
}

// ---------------------------------------------------------------------------
// Lesen
// ---------------------------------------------------------------------------

export function parseBackupFile(text: string): ParsedBackup | { error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { error: 'Die Datei ist keine Amy-Surfwing-Sicherungsdatei.' };
  }
  if (!parsed || typeof parsed !== 'object') return { error: 'Die Datei ist keine Amy-Surfwing-Sicherungsdatei.' };
  const p = parsed as Record<string, unknown>;
  const exportedAt = typeof p.exportedAt === 'string' ? p.exportedAt.slice(0, 10) : '';

  if (p.version === 3 && Array.isArray(p.profiles)) {
    const blocks = p.profiles
      .map((b) => (b && typeof b === 'object' ? (b as { payload?: unknown }).payload : undefined))
      .filter((x): x is string => typeof x === 'string');
    if (blocks.length === 0) return { error: 'Die Sicherungsdatei enthält keine Profile.' };
    return { kind: 'v3', exportedAt, blocks };
  }
  if (p.version === 2 && typeof p.payload === 'string' && p.payload.startsWith('v2:')) {
    return { kind: 'v2', exportedAt, payload: p.payload.slice(3) };
  }
  if (p.version === 1 && p.data && typeof p.data === 'object') {
    return { kind: 'v1', exportedAt, data: p.data as Record<string, string> };
  }
  return { error: 'Unbekannte Version der Sicherungsdatei.' };
}

export function profileCountOf(backup: ParsedBackup): number {
  return backup.kind === 'v3' ? backup.blocks.length : 1;
}

/** Aus einer alten Gerätesicherung das Profil herauslösen, das zu den Wörtern gehört. */
function extractLegacyProfile(all: Record<string, string>, mnemonic: string): BackupContent {
  const want = mnemonic.trim();
  const idRe = /^aym_p_(.+?)__aym_identity$/;
  let matchId: string | null = null;
  for (const [k, v] of Object.entries(all)) {
    const m = k.match(idRe);
    if (!m) continue;
    try {
      if ((JSON.parse(v) as { mnemonic?: string }).mnemonic?.trim() === want) {
        matchId = m[1];
        break;
      }
    } catch { /* */ }
  }

  const data: Record<string, string> = {};
  let meta: BackupContent['meta'];

  if (matchId) {
    const prefix = `aym_p_${matchId}__`;
    for (const [k, v] of Object.entries(all)) {
      if (!k.startsWith(prefix)) continue;
      const short = k.slice(prefix.length);
      if (!isExcluded(short) && typeof v === 'string') data[short] = v;
    }
    try {
      const idx = JSON.parse(all['aym_profiles_index'] ?? '[]') as ProfileMeta[];
      const m = idx.find((x) => x.id === matchId);
      if (m) meta = { displayName: m.displayName, avatarBaseId: m.avatarBaseId, pinHash: m.pinHash };
    } catch { /* */ }
  } else {
    // Sehr alte Sicherung aus der Zeit vor mehreren Profilen
    for (const [k, v] of Object.entries(all)) {
      if (typeof v !== 'string' || isExcluded(k)) continue;
      if (LEGACY_STATIC_KEYS.includes(k) || LEGACY_DYNAMIC_PREFIXES.some((p) => k.startsWith(p))) data[k] = v;
    }
  }
  return { meta, data };
}

export type OpenResult =
  | { ok: true; blockIndex: number; content: BackupContent }
  | { ok: false; error: string };

/**
 * Öffnet den Teil der Datei, der zu diesen 24 Wörtern gehört.
 * skip: bereits übernommene Blöcke (bei Dateien mit mehreren Profilen).
 */
export function openBackupForWords(backup: ParsedBackup, mnemonic: string, skip: number[] = []): OpenResult {
  const noMatch = {
    ok: false as const,
    error: 'Diese Sicherungsdatei gehört nicht zu den eingegebenen 24 Wörtern.',
  };
  try {
    if (backup.kind === 'v3') {
      for (let i = 0; i < backup.blocks.length; i++) {
        if (skip.includes(i)) continue;
        try {
          const content = JSON.parse(decrypt(backup.blocks[i], mnemonic)) as BackupContent;
          if (!content || typeof content.data !== 'object') continue;
          return { ok: true, blockIndex: i, content };
        } catch { /* andere Wörter – nächster Block */ }
      }
      return noMatch;
    }
    if (backup.kind === 'v2') {
      let all: Record<string, string>;
      try {
        all = JSON.parse(decrypt(backup.payload, mnemonic)) as Record<string, string>;
      } catch {
        return noMatch;
      }
      return { ok: true, blockIndex: 0, content: extractLegacyProfile(all, mnemonic) };
    }
    return { ok: true, blockIndex: 0, content: extractLegacyProfile(backup.data, mnemonic) };
  } catch {
    return { ok: false, error: 'Die Sicherungsdatei konnte nicht gelesen werden.' };
  }
}

/**
 * Schreibt den Inhalt in das Zielprofil. Vorhandene Daten dieses Profils werden ersetzt
 * (die 24 Wörter des Profils bleiben). Andere Profile und Geräteeinstellungen bleiben unberührt.
 */
export function restoreBackupContent(
  content: BackupContent,
  targetProfileId: string,
  opts: { takeName?: boolean } = {},
): number {
  const prefix = `aym_p_${targetProfileId}__`;
  const toRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith(prefix) && !k.slice(prefix.length).startsWith(IDENTITY_KEY)) toRemove.push(k);
  }
  toRemove.forEach((k) => localStorage.removeItem(k));

  let written = 0;
  for (const [k, v] of Object.entries(content.data ?? {})) {
    if (typeof v !== 'string' || isExcluded(k) || k.startsWith('aym_p_')) continue;
    localStorage.setItem(prefix + k, v);
    written++;
  }

  const m = content.meta;
  if (m) {
    updateProfileMeta(targetProfileId, {
      ...(opts.takeName && m.displayName ? { displayName: m.displayName } : {}),
      ...(m.avatarBaseId ? { avatarBaseId: m.avatarBaseId } : {}),
      ...(m.pinHash ? { pinHash: m.pinHash } : {}),
    });
  }
  return written;
}
