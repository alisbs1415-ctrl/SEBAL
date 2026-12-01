import { normalizeDigits } from './roomHelpers';

const REMOTE_PASSWORDS_URL =
  'https://raw.githubusercontent.com/alisbs1415-ctrl/ali-newaf/refs/heads/main/ali%20Newaf.json';

const FETCH_TIMEOUT_MS = 5000;

export interface VaultStaffCredentialClient {
  name: string;
  password: string;
}

export interface ClientRemoteAuthConfig {
  appLogin: {
    username: string;
    password: string;
  };
  managerPin: string;
  vaultStaff: VaultStaffCredentialClient[];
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

async function safeStringEqualWeb(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = a.length === b.length ? 0 : 1;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function parseRemotePasswordsJson(raw: unknown): ClientRemoteAuthConfig | null {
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
    }) ||
    indexedEntries.find((entry) => entry.idx === 1) ||
    indexedEntries[0];

  const managerEntry =
    indexedEntries.find((entry) => {
      if (entry === appEntry) return false;
      const norm = normalizeArabicLabel(entry.code);
      return norm === 'خاص المدير' || norm.includes('خاص المدير');
    }) ||
    indexedEntries.find((entry) => entry !== appEntry && entry.idx === 2) ||
    null;

  const vaultStaff: VaultStaffCredentialClient[] = [];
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
  };
}

export async function fetchRemoteAuthConfigClient(): Promise<ClientRemoteAuthConfig | null> {
  try {
    const bustUrl = `${REMOTE_PASSWORDS_URL}?_t=${Date.now()}`;
    const response = await fetch(bustUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const text = await response.text();
    const parsedJson = JSON.parse(text) as unknown;
    return parseRemotePasswordsJson(parsedJson);
  } catch {
    return null;
  }
}

export function isMissingApiBackendResponse(res: Response): boolean {
  if (res.status === 404 || res.status === 405) return true;
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return true;
  }
  return false;
}

export async function verifyAppLoginRemoteClient(
  username: string,
  password: string
): Promise<{ ok: boolean; username?: string; error?: string }> {
  const cleanUser = username.trim();
  const cleanPass = normalizeDigits(password).trim();
  if (!cleanUser || !cleanPass) {
    return {
      ok: false,
      error: 'يرجى إدخال اسم المستخدم وكلمة المرور.',
    };
  }

  const config = await fetchRemoteAuthConfigClient();
  if (!config) {
    return {
      ok: false,
      error: 'تعذر جلب كلمات المرور من رابط GitHub — تأكد من اتصال الإنترنت.',
    };
  }

  const userMatches =
    cleanUser.toUpperCase() === config.appLogin.username.trim().toUpperCase();
  const passMatches = await safeStringEqualWeb(cleanPass, config.appLogin.password);

  if (userMatches && passMatches) {
    return { ok: true, username: config.appLogin.username };
  }

  return {
    ok: false,
    error: 'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.',
  };
}

export async function verifyManagerPinRemoteClient(
  pin: string
): Promise<{ ok: boolean; error?: string }> {
  const cleanPin = normalizeDigits(pin).trim();
  if (!cleanPin) {
    return { ok: false, error: 'يرجى إدخال كلمة سر خاص المدير.' };
  }

  const config = await fetchRemoteAuthConfigClient();
  if (!config || !config.managerPin) {
    return {
      ok: false,
      error: 'تعذر جلب كلمة السر من رابط GitHub — تحقق من الاتصال بالإنترنت.',
    };
  }

  const matched = await safeStringEqualWeb(cleanPin, config.managerPin);
  if (!matched) {
    return {
      ok: false,
      error: 'كلمة السر غير صحيحة — لا يمكن الدخول إلى خاص المدير.',
    };
  }

  return { ok: true };
}

export async function verifyTemplatesPinRemoteClient(
  pin: string
): Promise<{ ok: boolean; error?: string }> {
  const cleanPin = normalizeDigits(pin).trim();
  if (!cleanPin) {
    return { ok: false, error: 'يرجى إدخال الرقم السري لقسم تعديلات النماذج والتصاريح.' };
  }

  const config = await fetchRemoteAuthConfigClient();
  if (!config || !config.appLogin.password) {
    return {
      ok: false,
      error: 'تعذر جلب كلمة السر من رابط GitHub — تحقق من الاتصال بالإنترنت.',
    };
  }

  const matched = await safeStringEqualWeb(cleanPin, config.appLogin.password);
  if (!matched) {
    return {
      ok: false,
      error: 'الرقم السري غير صحيح — أدخل نفس كود الدخول إلى التطبيق.',
    };
  }

  return { ok: true };
}

export async function fetchVaultStaffNamesRemoteClient(): Promise<string[] | null> {
  const config = await fetchRemoteAuthConfigClient();
  if (!config || config.vaultStaff.length === 0) return null;
  return config.vaultStaff.map((item) => item.name);
}

export async function verifyVaultStaffPasswordRemoteClient(
  staffName: string,
  password: string
): Promise<{ ok: boolean; staffName?: string; error?: string }> {
  const targetNorm = normalizeArabicLabel(staffName);
  const cleanPass = normalizeDigits(password).trim();
  if (!targetNorm || !cleanPass) {
    return { ok: false, error: 'يرجى اختيار الاسم وإدخال كلمة المرور.' };
  }

  const config = await fetchRemoteAuthConfigClient();
  if (!config) {
    return {
      ok: false,
      error: 'تعذر التحقق من رابط GitHub — تحقق من الاتصال بالإنترنت.',
    };
  }

  const found = config.vaultStaff.find(
    (item) => normalizeArabicLabel(item.name) === targetNorm
  );
  if (!found || !found.password) {
    return {
      ok: false,
      error: `كلمة المرور الخاصة بـ "${staffName}" غير صحيحة.`,
    };
  }

  const matched = await safeStringEqualWeb(cleanPass, found.password);
  if (!matched) {
    return {
      ok: false,
      error: `كلمة المرور الخاصة بـ "${staffName}" غير صحيحة.`,
    };
  }

  return { ok: true, staffName: found.name };
}
