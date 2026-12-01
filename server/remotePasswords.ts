import crypto from 'crypto';

const REMOTE_PASSWORDS_URL =
  'https://raw.githubusercontent.com/alisbs1415-ctrl/ali-newaf/refs/heads/main/ali%20Newaf.json';

const AUTH_SALT = 'sebal_auth_v1_salt';
const DEFAULT_SCRYPT_HEX =
  '6150b713739cacb1c17e9239f616e2e228cd71a6a54992c71556eee186076eac';
const DEFAULT_TEMPLATES_SCRYPT_HEX =
  '275a9aa55623ae13f3ae7f74678c7768ea2b8c88af2dfedf89f226ef30cc2020';
const CACHE_TTL_MS = 3000;
const FETCH_TIMEOUT_MS = 4500;

export interface VaultStaffCredential {
  name: string;
  password: string;
}

export interface RemoteAuthConfig {
  appLogin: {
    username: string;
    password: string;
  };
  managerPin: string;
  vaultStaff: VaultStaffCredential[];
  source: 'github' | 'fallback';
  fetchedAt: number;
}

let cachedConfig: RemoteAuthConfig | null = null;
let inFlightFetch: Promise<RemoteAuthConfig> | null = null;

export function normalizeDigits(input: string): string {
  const arabicIndic = '٠١٢٣٤٥٦٧٨٩';
  const easternArabic = '۰۱۲۳۴۵۶۷۸۹';
  return input
    .replace(/[٠-٩]/g, (d) => String(arabicIndic.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(easternArabic.indexOf(d)));
}

function normalizeArabicLabel(input: string): string {
  return normalizeDigits(input)
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
}

export function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyScryptDefault(username: string, password: string): boolean {
  const derivedHex = crypto
    .scryptSync(`${username}:${password}`, AUTH_SALT, 32)
    .toString('hex');
  return safeStringEqual(derivedHex, DEFAULT_SCRYPT_HEX);
}

function verifyScryptTemplatesDefault(pin: string): boolean {
  const derivedHex = crypto
    .scryptSync(`templates:${pin}`, AUTH_SALT, 32)
    .toString('hex');
  return safeStringEqual(derivedHex, DEFAULT_TEMPLATES_SCRYPT_HEX);
}

function parseRemotePasswordsJson(raw: unknown): RemoteAuthConfig | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const indexedEntries: Array<{ idx: number; code: string; link: string }> = [];

  for (const key of Object.keys(obj)) {
    const match = key.match(/^code(\d+)$/i);
    if (!match) continue;
    const idx = Number(match[1]);
    if (!Number.isFinite(idx)) continue;
    const rawCode = obj[key];
    const rawLink = obj[`link${match[1]}`];
    const code = typeof rawCode === 'string' ? rawCode.trim() : '';
    const link =
      typeof rawLink === 'string'
        ? normalizeDigits(rawLink).trim()
        : typeof rawLink === 'number'
          ? String(rawLink)
          : '';
    if (code && link) {
      indexedEntries.push({ idx, code, link });
    }
  }

  if (indexedEntries.length === 0) {
    return null;
  }

  indexedEntries.sort((a, b) => a.idx - b.idx);

  const appEntry =
    indexedEntries.find((entry) => {
      const upper = entry.code.toUpperCase();
      const norm = normalizeArabicLabel(entry.code);
      return (
        upper === 'SEBAL' ||
        norm === 'دخول التطبيق' ||
        norm === 'كلمة مرور التطبيق'
      );
    }) || indexedEntries.find((entry) => entry.idx === 1) || indexedEntries[0];

  const managerEntry =
    indexedEntries.find((entry) => {
      if (entry === appEntry) return false;
      const norm = normalizeArabicLabel(entry.code);
      return norm === 'خاص المدير' || norm.includes('خاص المدير');
    }) ||
    indexedEntries.find((entry) => entry !== appEntry && entry.idx === 2) ||
    null;

  const vaultStaff: VaultStaffCredential[] = [];
  const seenNames = new Set<string>();

  for (const entry of indexedEntries) {
    if (entry === appEntry || entry === managerEntry) continue;
    const normName = normalizeArabicLabel(entry.code);
    if (!normName || seenNames.has(normName)) continue;
    seenNames.add(normName);
    vaultStaff.push({
      name: entry.code,
      password: entry.link,
    });
  }

  return {
    appLogin: {
      username: appEntry.code,
      password: appEntry.link,
    },
    managerPin: managerEntry?.link || '',
    vaultStaff,
    source: 'github',
    fetchedAt: Date.now(),
  };
}

function buildFallbackConfig(): RemoteAuthConfig {
  return {
    appLogin: {
      username: process.env.AUTH_USERNAME?.trim() || 'SEBAL',
      password: process.env.AUTH_PASSWORD || '',
    },
    managerPin: '',
    vaultStaff: [
      { name: 'محمد', password: '' },
      { name: 'سلطان', password: '' },
      { name: 'عبدالمجيد', password: '' },
      { name: 'طلال', password: '' },
      { name: 'علي', password: '' },
      { name: 'خالد', password: '' },
    ],
    source: 'fallback',
    fetchedAt: Date.now(),
  };
}

async function fetchRemoteAuthConfig(): Promise<RemoteAuthConfig> {
  try {
    const response = await fetch(REMOTE_PASSWORDS_URL, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, max-age=0',
        Pragma: 'no-cache',
        Accept: 'application/json, text/plain, */*',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (response.ok) {
      const text = await response.text();
      const parsedJson = JSON.parse(text) as unknown;
      const parsed = parseRemotePasswordsJson(parsedJson);
      if (parsed) {
        cachedConfig = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to last-known GitHub config if network temporarily fails
  }

  if (cachedConfig) {
    return cachedConfig;
  }
  return buildFallbackConfig();
}

export async function getRemoteAuthConfig(forceRefresh = false): Promise<RemoteAuthConfig> {
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedConfig &&
    cachedConfig.source === 'github' &&
    now - cachedConfig.fetchedAt < CACHE_TTL_MS
  ) {
    return cachedConfig;
  }

  if (!inFlightFetch || forceRefresh) {
    const pending = fetchRemoteAuthConfig().finally(() => {
      if (inFlightFetch === pending) {
        inFlightFetch = null;
      }
    });
    inFlightFetch = pending;
  }

  return inFlightFetch;
}

export async function warmRemoteAuthConfig(): Promise<void> {
  await getRemoteAuthConfig(true);
}

function matchAppLoginConfig(
  config: RemoteAuthConfig,
  username: string,
  password: string
): string | null {
  const cleanUser = username.trim();
  const cleanPass = normalizeDigits(password).trim();
  if (!cleanUser || !cleanPass) return null;

  if (config.source === 'github') {
    const userMatches =
      cleanUser.toUpperCase() === config.appLogin.username.trim().toUpperCase();
    if (userMatches && safeStringEqual(cleanPass, config.appLogin.password)) {
      return config.appLogin.username;
    }
    return null;
  }

  // Fallback only when GitHub JSON has never been reachable
  const envUser = process.env.AUTH_USERNAME?.trim();
  const envPass = process.env.AUTH_PASSWORD;
  if (envUser && envPass) {
    if (
      cleanUser.toUpperCase() === envUser.toUpperCase() &&
      safeStringEqual(cleanPass, envPass)
    ) {
      return envUser;
    }
    return null;
  }

  if (verifyScryptDefault(cleanUser.toUpperCase(), cleanPass)) {
    return cleanUser.toUpperCase();
  }
  return null;
}

export async function verifyAppCredentials(
  username: string,
  password: string
): Promise<{ ok: boolean; username?: string }> {
  const firstConfig = await getRemoteAuthConfig(false);
  const matchedFirst = matchAppLoginConfig(firstConfig, username, password);
  if (matchedFirst) {
    return { ok: true, username: matchedFirst };
  }

  // Force a fresh GitHub fetch if the cached check did not match
  const freshConfig = await getRemoteAuthConfig(true);
  const matchedFresh = matchAppLoginConfig(freshConfig, username, password);
  if (matchedFresh) {
    return { ok: true, username: matchedFresh };
  }

  return { ok: false };
}

export async function verifyManagerPinRemote(
  pin: string
): Promise<{ ok: boolean; unavailable?: boolean }> {
  const cleanPin = normalizeDigits(pin).trim();
  if (!cleanPin) return { ok: false };

  // Always fetch fresh GitHub JSON so password edits apply immediately
  const config = await getRemoteAuthConfig(true);
  if (config.source !== 'github' || !config.managerPin) {
    return { ok: false, unavailable: true };
  }

  return { ok: safeStringEqual(cleanPin, config.managerPin) };
}

export async function getVaultStaffNames(): Promise<string[]> {
  const config = await getRemoteAuthConfig(false);
  return config.vaultStaff.map((item) => item.name);
}

export async function verifyVaultStaffPassword(
  staffName: string,
  password: string
): Promise<{ ok: boolean; matchedName?: string; unavailable?: boolean }> {
  const targetNorm = normalizeArabicLabel(staffName);
  const cleanPass = normalizeDigits(password).trim();
  if (!targetNorm || !cleanPass) return { ok: false };

  const matchInConfig = (cfg: RemoteAuthConfig): string | null => {
    if (cfg.source !== 'github') return null;
    const found = cfg.vaultStaff.find(
      (item) => normalizeArabicLabel(item.name) === targetNorm
    );
    if (!found || !found.password) return null;
    return safeStringEqual(cleanPass, found.password) ? found.name : null;
  };

  let config = await getRemoteAuthConfig(false);
  const firstMatch = matchInConfig(config);
  if (firstMatch) {
    return { ok: true, matchedName: firstMatch };
  }

  config = await getRemoteAuthConfig(true);
  if (config.source !== 'github') {
    return { ok: false, unavailable: true };
  }
  const freshMatch = matchInConfig(config);
  if (freshMatch) {
    return { ok: true, matchedName: freshMatch };
  }

  return { ok: false };
}

export async function verifyTemplatesPinRemote(
  pin: string
): Promise<{ ok: boolean; unavailable?: boolean }> {
  const cleanPin = normalizeDigits(pin).trim();
  if (!cleanPin) return { ok: false };

  const config = await getRemoteAuthConfig(true);
  if (config.source === 'github' && config.appLogin.password) {
    return { ok: safeStringEqual(cleanPin, config.appLogin.password) };
  }

  return {
    ok:
      verifyScryptDefault(config.appLogin.username.toUpperCase(), cleanPin) ||
      verifyScryptTemplatesDefault(cleanPin),
  };
}

