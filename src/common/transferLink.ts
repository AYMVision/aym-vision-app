// src/common/transferLink.ts
// Spielstand-Link: überträgt den Spielfortschritt eines Profils auf ein anderes Gerät.
//
// Datenminimierung: Der Link enthält nur, was für den Spielstand nötig ist —
// keine Namen, keine Texte/Antworten des Kindes, keine Nutzungszeiten
// (Spieltage, Tagebuch-Nutzung, Wochen-Serie, Zeitstempel, Entscheidungen).
//
// Sicherheit: Beim Import werden nur bekannte Felder übernommen (Erlaubnisliste),
// und zwar in das aktuell aktive Profil. Fremde Schlüssel im Link werden ignoriert.

import LZString from 'lz-string';
import { pStorage } from '../profile/profileStorage';

export const TRANSFER_SCHEMA_VERSION = 2;
/** Ältere Links (v1) werden weiter angenommen, aber beim Import gefiltert. */
const ACCEPTED_VERSIONS = [1, 2];

const PROFILE_KEY = 'aym_user_profile';
const CHALLENGE_KEY = 'aym_story_v02_challenge_status';
const TOPIC_KEY = 'aym_story_v02_topic_seen';
const SEEN_STICKERS_KEY = 'aym_seen_stickers_v1';

// ---------------------------------------------------------------------------
// Bereinigung (wird beim Export UND beim Import angewendet)
// ---------------------------------------------------------------------------

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function str(v: unknown): string | undefined {
  return typeof v === 'string' ? v : undefined;
}

function num(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}

/** Record<string, true> – z. B. abgeschlossene Kapitel, Sticker, Abzeichen */
function trueMap(v: unknown): Record<string, true> | undefined {
  if (!isObj(v)) return undefined;
  const out: Record<string, true> = {};
  for (const [k, val] of Object.entries(v)) if (val === true) out[k] = true;
  return out;
}

/** Record<string, number> – z. B. Münzen, Themenpunkte, Inventar-Anzahl */
function numMap(v: unknown): Record<string, number> | undefined {
  if (!isObj(v)) return undefined;
  const out: Record<string, number> = {};
  for (const [k, val] of Object.entries(v)) {
    const n = num(val);
    if (n !== undefined) out[k] = n;
  }
  return out;
}

/** Flaches Objekt aus einfachen Werten (string/number/boolean/null), z. B. Ausrüstung */
function flatMap(v: unknown): Obj | undefined {
  if (!isObj(v)) return undefined;
  const out: Obj = {};
  for (const [k, val] of Object.entries(v)) {
    if (val === null || typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') out[k] = val;
  }
  return out;
}

/** Inventar: flache Werte oder Listen von IDs */
function inventoryMap(v: unknown): Obj | undefined {
  if (!isObj(v)) return undefined;
  const out: Obj = {};
  for (const [k, val] of Object.entries(v)) {
    if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') out[k] = val;
    else if (Array.isArray(val)) out[k] = val.filter((x) => typeof x === 'string');
    else if (isObj(val)) out[k] = flatMap(val);
  }
  return out;
}

function sanitizeProfile(raw: unknown): Obj | undefined {
  if (!isObj(raw)) return undefined;
  const progress = isObj(raw.progress) ? raw.progress : undefined;
  const current = progress && isObj(progress.current) ? progress.current : undefined;

  return {
    avatarBaseId: str(raw.avatarBaseId),
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : undefined,
    wallet: numMap(raw.wallet),
    inventory: inventoryMap(raw.inventory),
    equipment: flatMap(raw.equipment),
    progress: progress
      ? {
          completedChapters: trueMap(progress.completedChapters),
          completedEpisodes: trueMap(progress.completedEpisodes),
          earnedStickers: trueMap(progress.earnedStickers),
          earnedBadges: trueMap(progress.earnedBadges),
          themePoints: numMap(progress.themePoints),
          // aktuelle Stelle ohne Zeitpunkt
          current: current
            ? {
                seasonId: str(current.seasonId),
                episodeId: str(current.episodeId),
                courseId: str(current.courseId),
                chapterIndex: num(current.chapterIndex),
              }
            : undefined,
        }
      : undefined,
  };
}

/** Challenges: nur gesehen/erledigt + Aufgabentext aus der Geschichte. Keine Entscheidung, keine Zeiten. */
function sanitizeChallenges(raw: unknown): Obj[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw.filter(isObj).map((c) => ({
    challengeId: str(c.challengeId) ?? '',
    courseId: str(c.courseId) ?? '',
    chapterId: str(c.chapterId) ?? '',
    chapterIndex0: num(c.chapterIndex0) ?? 0,
    seen: c.seen === true,
    completed: c.completed === true ? true : undefined,
    promptText: str(c.promptText),
    // Verknüpfung zum Bonus-Inhalt (aus der Geschichte, keine Daten des Kindes)
    linkBonusId: str(c.linkBonusId),
    linkTo: typeof c.linkTo === 'string' && c.linkTo.startsWith('/') && !c.linkTo.startsWith('//') ? c.linkTo : undefined,
    linkLabel: str(c.linkLabel),
    linkContent: str(c.linkContent),
    timestamp: '',
  }));
}

/** Gesehene Themen ohne Zeitstempel */
function sanitizeTopics(raw: unknown): Obj[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw.filter(isObj).map((t) => ({
    topicId: str(t.topicId) ?? '',
    courseId: str(t.courseId) ?? '',
    chapterId: str(t.chapterId) ?? '',
    chapterIndex0: num(t.chapterIndex0) ?? 0,
    stepId: str(t.stepId) ?? '',
    timestamp: '',
  }));
}

function sanitizeSeenStickers(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw.filter((x): x is string => typeof x === 'string');
}

const KEY_SANITIZERS: Record<string, (raw: unknown) => unknown> = {
  [CHALLENGE_KEY]: sanitizeChallenges,
  [TOPIC_KEY]: sanitizeTopics,
  [SEEN_STICKERS_KEY]: sanitizeSeenStickers,
};

function sanitizeKeys(raw: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!isObj(raw)) return out;
  for (const [key, sanitize] of Object.entries(KEY_SANITIZERS)) {
    if (key in raw) {
      const clean = sanitize(raw[key]);
      if (clean !== undefined) out[key] = clean;
    }
  }
  return out;
}

/** Nur das Datum (Mitternacht UTC), keine Uhrzeit */
function dayOnly(ts: number): number {
  const d = new Date(ts);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export type TransferPayload = {
  v: number;
  exportedAt: number;
  profile?: object;
  keys: Record<string, unknown>;
};

function parseJson(raw: string | null): unknown {
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function readJson(key: string): unknown {
  return parseJson(pStorage.getItem(key));
}

function buildPayloadFrom(read: (key: string) => unknown): TransferPayload {
  const rawKeys: Obj = {};
  for (const key of Object.keys(KEY_SANITIZERS)) {
    const val = read(key);
    if (val !== undefined) rawKeys[key] = val;
  }
  return {
    v: TRANSFER_SCHEMA_VERSION,
    exportedAt: dayOnly(Date.now()),
    profile: sanitizeProfile(read(PROFILE_KEY)),
    keys: sanitizeKeys(rawKeys),
  };
}

/** Spielstand des aktiven Profils */
export function buildTransferPayload(): TransferPayload {
  return buildPayloadFrom(readJson);
}

/**
 * Spielstand eines bestimmten Profils (z. B. für das Mitnahme-Blatt) – ohne das aktive Profil zu wechseln.
 * lean: nur Profil-Fortschritt (Kapitel, Sticker, Münzen, Avatar …), ohne Challenge-Liste und
 * „gesehen“-Markierungen – damit der QR-Code auf Papier klein genug bleibt.
 */
export function buildTransferPayloadForProfile(profileId: string, opts: { lean?: boolean } = {}): TransferPayload {
  const payload = buildPayloadFrom((key) => parseJson(localStorage.getItem(`aym_p_${profileId}__${key}`)));
  return opts.lean ? { ...payload, keys: {} } : payload;
}

/** Kompletter Spielstand-Link (mit Adresse der App) */
export function transferUrlFor(encoded: string, base = window.location.origin + window.location.pathname): string {
  return `${base}#/transfer/${encoded}`;
}

/** Kodiert ohne den „zuletzt gesichert“-Zeitpunkt zu setzen (für Ausdrucke anderer Profile) */
export function encodeTransferPayloadSilently(payload: TransferPayload): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

/** Holt die Link-Daten aus einem eingefügten oder gescannten Text (ganzer Link oder nur Daten) */
export function extractTransferData(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/#\/transfer\/(.+)$/);
  return match ? match[1] : trimmed;
}

export function encodeTransferPayload(payload: TransferPayload): string {
  markTransferExport();
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

// ---------------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------------

export type DecodeResult =
  | { ok: true; payload: TransferPayload }
  | { ok: false; error: string };

export function decodeTransferPayload(encoded: string): DecodeResult {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return { ok: false, error: 'Ungültiger Transfer-Link (Entschlüsselung fehlgeschlagen).' };
    const parsed = JSON.parse(json) as Obj;
    if (!isObj(parsed) || typeof parsed.v !== 'number') return { ok: false, error: 'Ungültiges Transfer-Format.' };
    if (!ACCEPTED_VERSIONS.includes(parsed.v)) {
      return { ok: false, error: `Inkompatible Version (erwartet ${TRANSFER_SCHEMA_VERSION}, erhalten ${parsed.v}).` };
    }
    // Sofort bereinigen: alles, was nicht auf der Erlaubnisliste steht, fällt weg
    return {
      ok: true,
      payload: {
        v: parsed.v,
        exportedAt: dayOnly(num(parsed.exportedAt) ?? Date.now()),
        profile: sanitizeProfile(parsed.profile),
        keys: sanitizeKeys(parsed.keys),
      },
    };
  } catch {
    return { ok: false, error: 'Ungültiger Transfer-Link.' };
  }
}

export type TransferPreview = {
  exportedAt: number;
  chaptersCompleted: number;
  episodesCompleted: number;
  stickersEarned: number;
  coins: number;
  avatarBaseId?: string;
};

export function buildPreview(payload: TransferPayload): TransferPreview {
  const p = payload.profile as Obj | undefined;
  const progress = p?.progress as Obj | undefined;

  return {
    exportedAt: payload.exportedAt,
    chaptersCompleted: Object.keys((progress?.completedChapters as object) ?? {}).length,
    episodesCompleted: Object.keys((progress?.completedEpisodes as object) ?? {}).length,
    stickersEarned: Object.keys((progress?.earnedStickers as object) ?? {}).length,
    coins: ((p?.wallet as Record<string, number>) ?? {}).coins ?? 0,
    avatarBaseId: p?.avatarBaseId as string | undefined,
  };
}

/** Übernimmt den Spielstand in das aktuell aktive Profil. */
export function applyTransferPayload(payload: TransferPayload): { applied: number } {
  let applied = 0;

  // Doppelt hält besser: auch hier nur bereinigte Daten
  const keys = sanitizeKeys(payload.keys);
  for (const [key, value] of Object.entries(keys)) {
    pStorage.setItem(key, JSON.stringify(value));
    applied++;
  }

  const incoming = sanitizeProfile(payload.profile);
  if (incoming) {
    const existing = (readJson(PROFILE_KEY) as Obj | undefined) ?? {};
    const existingProgress = isObj(existing.progress) ? existing.progress : {};
    const incomingProgress = (incoming.progress ?? {}) as Obj;
    const existingCurrent = isObj(existingProgress.current) ? existingProgress.current : {};
    const incomingCurrent = incomingProgress.current as Obj | undefined;

    const merged: Obj = {
      ...existing,
      avatarBaseId: incoming.avatarBaseId ?? existing.avatarBaseId,
      soundEnabled: incoming.soundEnabled ?? existing.soundEnabled,
      wallet: incoming.wallet ?? existing.wallet,
      inventory: incoming.inventory ?? existing.inventory,
      equipment: incoming.equipment ?? existing.equipment,
      updatedAt: Date.now(),
      progress: {
        ...existingProgress,
        completedChapters: incomingProgress.completedChapters ?? existingProgress.completedChapters,
        completedEpisodes: incomingProgress.completedEpisodes ?? existingProgress.completedEpisodes,
        earnedStickers: incomingProgress.earnedStickers ?? existingProgress.earnedStickers,
        earnedBadges: incomingProgress.earnedBadges ?? existingProgress.earnedBadges,
        themePoints: incomingProgress.themePoints ?? existingProgress.themePoints,
        current: incomingCurrent
          ? { ...existingCurrent, ...stripUndefined(incomingCurrent), updatedAt: Date.now() }
          : existingProgress.current,
      },
    };

    pStorage.setItem(PROFILE_KEY, JSON.stringify(merged));
    applied++;
  }

  return { applied };
}

function stripUndefined(o: Obj): Obj {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
}

// ---------------------------------------------------------------------------
// Zeitpunkt des letzten Exports (nur lokal, für Erinnerungen)
// ---------------------------------------------------------------------------

const LAST_EXPORT_KEY = 'aym_transfer_last_export_v1';

export function getLastTransferExportTime(): number | null {
  try {
    const raw = pStorage.getItem(LAST_EXPORT_KEY);
    return raw ? parseInt(raw, 10) : null;
  } catch {
    return null;
  }
}

function markTransferExport(): void {
  try {
    pStorage.setItem(LAST_EXPORT_KEY, String(Date.now()));
  } catch { /* */ }
}
