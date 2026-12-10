import { aymFetch } from '../identity/handshake';
import { loadIdentity } from '../identity/storage';

const CACHE_KEY = 'aym-admin-verified';
const CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 Stunden

export function getAdminVerified(): boolean {
  if (import.meta.env.DEV) return true;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return false;
    const { ok, at } = JSON.parse(raw) as { ok: boolean; at: number };
    if (Date.now() - at > CACHE_TTL_MS) return false;
    return ok;
  } catch {
    return false;
  }
}

export async function checkAdminAccess(): Promise<boolean> {
  if (import.meta.env.DEV) return true;
  try {
    if (!loadIdentity()) return false;
    const res = await aymFetch('/api/v1/extension/aym-vision/voucher/list');
    const ok = res.status === 200;
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ok, at: Date.now() }));
    return ok;
  } catch {
    return false;
  }
}

export function clearAdminCache() {
  localStorage.removeItem(CACHE_KEY);
}
