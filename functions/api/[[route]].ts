const REMOTE_PASSWORDS_URL =
  'https://raw.githubusercontent.com/alisbs1415-ctrl/ali-newaf/refs/heads/main/ali%20Newaf.json';

const SESSION_COOKIE_NAME = 'sebal_session';
const FETCH_TIMEOUT_MS = 4500;

interface KVNamespaceLike {
  get: (key: string, type?: 'text' | 'json') => Promise<unknown>;
  put: (key: string, value: string) => Promise<void>;
}

interface PagesEnv {
  SESSION_SECRET?: string;
  AUTH_USERNAME?: string;
  AUTH_PASSWORD?: string;
  GEMINI_API_KEY?: string;
  GOOGLE_GEMINI_API_KEY?: string;
  GOOGLE_API_KEY?: string;
  API_KEY?: string;
  SEBAL_KV?: KVNamespaceLike;
  [key: string]: unknown;
}

interface PagesFunctionContext {
  request: Request;
  env?: PagesEnv;
  params?: { route?: string | string[] };
}

interface SessionPayload {
  u: string;
  r: 'admin' | 'guest';
  exp: number;
}

interface VaultStaffCredential {
  name: string;
  password: string;
}

interface RemoteAuthConfig {
  appLogin: {
    username: string;
    password: string;
  };
  managerPin: string;
  vaultStaff: VaultStaffCredential[];
  source: 'github' | 'env';
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

let ephemeralSigningKeyBytes: Uint8Array | null = null;

async function getSigningSecretBytes(env?: PagesEnv): Promise<Uint8Array> {
  const configured = typeof env?.SESSION_SECRET === 'string' ? env.SESSION_SECRET.trim() : '';
  if (configured.length >= 16) {
    return textEncoder.encode(configured);
  }
  const serverSeed = [
    env?.GEMINI_API_KEY,
    env?.GOOGLE_GEMINI_API_KEY,
    env?.GOOGLE_API_KEY,
    env?.API_KEY,
    env?.AUTH_PASSWORD,
  ]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim())
    .join(':');
  if (serverSeed) {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      textEncoder.encode(`sebal_pages_session:${serverSeed}`)
    );
    return new Uint8Array(digest);
  }
  if (!ephemeralSigningKeyBytes) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    ephemeralSigningKeyBytes = bytes;
  }
  return ephemeralSigningKeyBytes;
}

async function importHmacKey(secretBytes: Uint8Array): Promise<CryptoKey> {
  const keyCopy = new Uint8Array(secretBytes.length);
  keyCopy.set(secretBytes);
  return crypto.subtle.importKey(
    'raw',
    keyCopy.buffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function safeStringEqual(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', textEncoder.encode(a)),
    crypto.subtle.digest('SHA-256', textEncoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = a.length === b.length ? 0 : 1;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

async function signSessionToken(payload: SessionPayload, env?: PagesEnv): Promise<string> {
  const encoded = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(await getSigningSecretBytes(env));
  const sigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(encoded));
  const sig = toBase64Url(new Uint8Array(sigBuf));
  return `${encoded}.${sig}`;
}

async function verifySessionToken(
  token: string | undefined,
  env?: PagesEnv
): Promise<SessionPayload | null> {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const sigBytes = fromBase64Url(sig);
  if (!sigBytes) return null;

  const key = await importHmacKey(await getSigningSecretBytes(env));
  const sigCopy = new Uint8Array(sigBytes.length);
  sigCopy.set(sigBytes);
  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    sigCopy.buffer,
    textEncoder.encode(encoded)
  );
  if (!valid) return null;

  const decodedBytes = fromBase64Url(encoded);
  if (!decodedBytes) return null;
  try {
    const parsed = JSON.parse(textDecoder.decode(decodedBytes)) as SessionPayload;
    if (
      !parsed ||
      (parsed.r !== 'admin' && parsed.r !== 'guest') ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get('cookie');
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

async function getAuthenticatedSession(
  request: Request,
  env?: PagesEnv
): Promise<SessionPayload | null> {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    const verified = await verifySessionToken(bearer, env);
    if (verified) return verified;
  }
  const cookies = parseCookies(request);
  return verifySessionToken(cookies[SESSION_COOKIE_NAME], env);
}

function isSafeMutationRequest(request: Request): boolean {
  if (request.headers.get('x-requested-with') === 'XMLHttpRequest') return true;
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return false;
}

function buildSessionCookieHeader(
  request: Request,
  token: string,
  maxAgeSeconds?: number
): string {
  const isHttps =
    new URL(request.url).protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https';
  return [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    isHttps ? 'Secure' : '',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
    isHttps ? 'Partitioned' : '',
    typeof maxAgeSeconds === 'number' ? `Max-Age=${maxAgeSeconds}` : '',
  ]
    .filter(Boolean)
    .join('; ');
}

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(extraHeaders || {}),
    },
  });
}

function normalizeDigits(input: string): string {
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

function parseRemotePasswordsJson(raw: unknown): RemoteAuthConfig | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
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

  if (indexedEntries.length === 0) return null;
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
  };
}

async function fetchRemoteAuthConfig(env?: PagesEnv): Promise<RemoteAuthConfig | null> {
  try {
    const bustUrl = `${REMOTE_PASSWORDS_URL}?_t=${Date.now()}`;
    const response = await fetch(bustUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'SebalPlus-CloudflarePages/1.0',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (response.ok) {
      const text = await response.text();
      const parsed = parseRemotePasswordsJson(JSON.parse(text) as unknown);
      if (parsed) return parsed;
    }
  } catch {
    // fall through to env check
  }

  const envUser = typeof env?.AUTH_USERNAME === 'string' ? env.AUTH_USERNAME.trim() : '';
  const envPass = typeof env?.AUTH_PASSWORD === 'string' ? env.AUTH_PASSWORD : '';
  if (envUser && envPass) {
    return {
      appLogin: { username: envUser, password: envPass },
      managerPin: '',
      vaultStaff: [],
      source: 'env',
    };
  }

  return null;
}

async function readJsonBody<T extends Record<string, unknown>>(
  request: Request
): Promise<T | null> {
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as T;
  } catch {
    return null;
  }
}

export async function onRequest(context: PagesFunctionContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (path === '/api/health' && method === 'GET') {
    return jsonResponse({
      ok: true,
      runtime: 'cloudflare-pages',
      persistentWorkspace: false,
    });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ ok: false, error: 'طلب غير مصرح به.' }, 403);
    }
    const body = await readJsonBody<{
      username?: unknown;
      password?: unknown;
      rememberMe?: unknown;
    }>(request);
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? normalizeDigits(body.password).trim() : '';
    const rememberMe = Boolean(body?.rememberMe);

    if (!username || !password) {
      return jsonResponse(
        { ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.' },
        401
      );
    }

    const config = await fetchRemoteAuthConfig(env);
    if (!config) {
      return jsonResponse(
        {
          ok: false,
          error: 'تعذر جلب كلمات المرور من رابط GitHub — تحقق من الاتصال بالإنترنت.',
        },
        503
      );
    }

    const userMatches = username.toUpperCase() === config.appLogin.username.trim().toUpperCase();
    const passMatches = await safeStringEqual(password, config.appLogin.password);
    if (!userMatches || !passMatches) {
      return jsonResponse(
        { ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.' },
        401
      );
    }

    const canonicalUsername = config.appLogin.username;
    const ttlMs = rememberMe ? 1000 * 60 * 60 * 24 * 7 : 1000 * 60 * 60 * 12;
    const token = await signSessionToken(
      {
        u: canonicalUsername,
        r: 'admin',
        exp: Date.now() + ttlMs,
      },
      env
    );

    const cookieHeader = buildSessionCookieHeader(
      request,
      token,
      rememberMe ? 60 * 60 * 24 * 7 : undefined
    );

    return jsonResponse(
      {
        ok: true,
        username: canonicalUsername,
        role: 'admin',
        sessionToken: token,
        persistentWorkspace: false,
      },
      200,
      { 'Set-Cookie': cookieHeader }
    );
  }

  if (path === '/api/auth/verify-manager' && method === 'POST') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ ok: false, error: 'طلب غير مصرح به.' }, 403);
    }
    const session = await getAuthenticatedSession(request, env);
    if (!session || session.r !== 'admin') {
      return jsonResponse(
        {
          ok: false,
          persistentWorkspace: Boolean(env?.SEBAL_KV),
          error: 'انتهت الجلسة — يرجى تسجيل الدخول بحساب المسؤول أولاً.',
        },
        401
      );
    }
    const body = await readJsonBody<{ pin?: unknown }>(request);
    const pin = typeof body?.pin === 'string' ? normalizeDigits(body.pin).trim() : '';
    if (!pin) {
      return jsonResponse({ ok: false, error: 'يرجى إدخال كلمة سر خاص المدير.' }, 400);
    }

    const config = await fetchRemoteAuthConfig(env);
    if (!config || config.source !== 'github' || !config.managerPin) {
      return jsonResponse(
        {
          ok: false,
          error: 'تعذر جلب كلمة السر من رابط GitHub — تحقق من الاتصال بالإنترنت.',
        },
        503
      );
    }

    const matched = await safeStringEqual(pin, config.managerPin);
    if (!matched) {
      return jsonResponse(
        { ok: false, error: 'كلمة السر غير صحيحة — لا يمكن الدخول إلى خاص المدير.' },
        401
      );
    }
    return jsonResponse({ ok: true });
  }

  if (path === '/api/auth/verify-templates' && method === 'POST') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ ok: false, error: 'طلب غير مصرح به.' }, 403);
    }
    const session = await getAuthenticatedSession(request, env);
    if (!session || session.r !== 'admin') {
      return jsonResponse(
        {
          ok: false,
          persistentWorkspace: Boolean(env?.SEBAL_KV),
          error: 'انتهت الجلسة — يرجى تسجيل الدخول بحساب المسؤول أولاً.',
        },
        401
      );
    }
    const body = await readJsonBody<{ pin?: unknown }>(request);
    const pin = typeof body?.pin === 'string' ? normalizeDigits(body.pin).trim() : '';
    if (!pin) {
      return jsonResponse(
        { ok: false, error: 'يرجى إدخال الرقم السري لقسم تعديلات النماذج والتصاريح.' },
        400
      );
    }

    const config = await fetchRemoteAuthConfig(env);
    if (!config || !config.appLogin.password) {
      return jsonResponse(
        {
          ok: false,
          error: 'تعذر جلب كلمة السر من رابط GitHub — تحقق من الاتصال بالإنترنت.',
        },
        503
      );
    }

    const matched = await safeStringEqual(pin, config.appLogin.password);
    if (!matched) {
      return jsonResponse(
        { ok: false, error: 'الرقم السري غير صحيح — أدخل نفس كود الدخول إلى التطبيق.' },
        401
      );
    }
    return jsonResponse({ ok: true });
  }

  if (path === '/api/vault/staff' && method === 'GET') {
    const session = await getAuthenticatedSession(request, env);
    if (!session) {
      return jsonResponse({ ok: false, error: 'يرجى تسجيل الدخول أولاً.' }, 401);
    }
    const config = await fetchRemoteAuthConfig(env);
    const staffNames = config?.vaultStaff.map((item) => item.name) || [];
    return jsonResponse({ ok: true, staffNames });
  }

  if (path === '/api/auth/verify-vault' && method === 'POST') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ ok: false, error: 'طلب غير مصرح به.' }, 403);
    }
    const session = await getAuthenticatedSession(request, env);
    if (!session || session.r !== 'admin') {
      return jsonResponse(
        {
          ok: false,
          persistentWorkspace: Boolean(env?.SEBAL_KV),
          error: 'انتهت الجلسة — يرجى تسجيل الدخول بحساب المسؤول أولاً.',
        },
        401
      );
    }
    const body = await readJsonBody<{ staffName?: unknown; password?: unknown }>(request);
    const staffName = typeof body?.staffName === 'string' ? body.staffName.trim() : '';
    const password =
      typeof body?.password === 'string' ? normalizeDigits(body.password).trim() : '';
    if (!staffName || !password) {
      return jsonResponse({ ok: false, error: 'يرجى اختيار الاسم وإدخال كلمة المرور.' }, 400);
    }

    const config = await fetchRemoteAuthConfig(env);
    if (!config || config.source !== 'github') {
      return jsonResponse(
        { ok: false, error: 'تعذر التحقق من رابط GitHub — تحقق من الاتصال بالإنترنت.' },
        503
      );
    }

    const targetNorm = normalizeArabicLabel(staffName);
    const found = config.vaultStaff.find(
      (item) => normalizeArabicLabel(item.name) === targetNorm
    );
    if (!found || !found.password) {
      return jsonResponse(
        { ok: false, error: `كلمة المرور الخاصة بـ "${staffName}" غير صحيحة.` },
        401
      );
    }

    const matched = await safeStringEqual(password, found.password);
    if (!matched) {
      return jsonResponse(
        { ok: false, error: `كلمة المرور الخاصة بـ "${staffName}" غير صحيحة.` },
        401
      );
    }
    return jsonResponse({ ok: true, staffName: found.name });
  }

  if (path === '/api/auth/guest' && method === 'POST') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ ok: false, error: 'طلب غير مصرح به.' }, 403);
    }
    const token = await signSessionToken(
      {
        u: 'ضيف',
        r: 'guest',
        exp: Date.now() + 1000 * 60 * 60 * 12,
      },
      env
    );
    const cookieHeader = buildSessionCookieHeader(request, token);
    return jsonResponse(
      {
        ok: true,
        username: 'ضيف',
        role: 'guest',
        sessionToken: token,
        persistentWorkspace: false,
      },
      200,
      { 'Set-Cookie': cookieHeader }
    );
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ ok: false, error: 'طلب غير مصرح به.' }, 403);
    }
    const cookieHeader = buildSessionCookieHeader(request, '', 0);
    return jsonResponse({ ok: true }, 200, { 'Set-Cookie': cookieHeader });
  }

  if (path === '/api/auth/me' && method === 'GET') {
    const session = await getAuthenticatedSession(request, env);
    if (!session) {
      return jsonResponse({ authenticated: false, persistentWorkspace: false });
    }
    return jsonResponse({
      authenticated: true,
      username: session.u,
      role: session.r,
      persistentWorkspace: false,
    });
  }

  if (path === '/api/workspace' && method === 'GET') {
    const session = await getAuthenticatedSession(request, env);
    if (!session) {
      return jsonResponse({ error: 'يرجى تسجيل الدخول للمزامنة.' }, 401);
    }
    if (env?.SEBAL_KV) {
      try {
        const stored = (await env.SEBAL_KV.get('workspace_snapshot_v1', 'json')) as {
          state?: unknown;
          history?: unknown;
          revision?: number;
          updatedAt?: number;
        } | null;
        return jsonResponse({
          ok: true,
          persistent: true,
          state: stored?.state || null,
          history: Array.isArray(stored?.history) ? stored.history : [],
          revision: stored?.revision || 0,
          updatedAt: stored?.updatedAt || 0,
        });
      } catch {
        // fall through cleanly
      }
    }
    return jsonResponse({
      ok: true,
      persistent: false,
      state: null,
      history: [],
    });
  }

  if (path === '/api/workspace' && method === 'PUT') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ error: 'طلب غير مصرح به.' }, 403);
    }
    const session = await getAuthenticatedSession(request, env);
    if (!session || session.r !== 'admin') {
      return jsonResponse(
        { error: 'غير مصرح بالتعديل — يرجى تسجيل الدخول بحساب المسؤول.' },
        401
      );
    }
    if (env?.SEBAL_KV) {
      const body = await readJsonBody<{ state?: unknown; history?: unknown }>(request);
      if (body && body.state && typeof body.state === 'object') {
        const snapshot = {
          state: body.state,
          history: Array.isArray(body.history) ? body.history.slice(0, 20) : [],
          revision: Date.now(),
          updatedAt: Date.now(),
        };
        try {
          await env.SEBAL_KV.put('workspace_snapshot_v1', JSON.stringify(snapshot));
          return jsonResponse({
            ok: true,
            persistent: true,
            revision: snapshot.revision,
            updatedAt: snapshot.updatedAt,
          });
        } catch {
          // fall through cleanly
        }
      }
    }
    return jsonResponse({
      ok: true,
      persistent: false,
    });
  }

  if (path === '/api/extract-rooms' && method === 'POST') {
    if (!isSafeMutationRequest(request)) {
      return jsonResponse({ error: 'طلب غير مصرح به.' }, 403);
    }
    const session = await getAuthenticatedSession(request, env);
    if (!session || session.r !== 'admin') {
      return jsonResponse(
        { error: 'يرجى تسجيل الدخول بحساب المسؤول لاستخدام قراءة الصور.' },
        401
      );
    }
    const apiKey =
      [
        env?.GEMINI_API_KEY,
        env?.GOOGLE_GEMINI_API_KEY,
        env?.GOOGLE_API_KEY,
        env?.API_KEY,
      ]
        .find((v): v is string => typeof v === 'string' && v.trim().length > 0)
        ?.trim() || '';
    if (!apiKey) {
      return jsonResponse(
        {
          error:
            'مفتاح Gemini API غير مضاف في لوحة تحكم Cloudflare Pages (Settings ← Variables and Secrets ← أضف GEMINI_API_KEY ثم أعد النشر)، أو استخدم رابط AI Studio لقراءة الصور.',
        },
        503
      );
    }
    const body = await readJsonBody<{ imageBase64?: unknown; mimeType?: unknown }>(request);
    const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64 : '';
    const mimeType = typeof body?.mimeType === 'string' ? body.mimeType : '';
    if (!imageBase64) {
      return jsonResponse({ error: 'يرجى إرسال صورة صالحة للتحليل.' }, 400);
    }

    const dataUrlMatch = imageBase64.match(/^data:([^;]+);base64,(.*)$/s);
    const detectedMime = dataUrlMatch?.[1]?.toLowerCase() || mimeType.toLowerCase();
    const allowedMimes = new Set([
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
    ]);
    const safeMime =
      detectedMime === 'image/jpg'
        ? 'image/jpeg'
        : allowedMimes.has(detectedMime)
          ? detectedMime
          : 'image/jpeg';
    const cleanBase64 = (dataUrlMatch ? dataUrlMatch[2] : imageBase64).replace(/\s+/g, '');
    if (!cleanBase64) {
      return jsonResponse({ error: 'بيانات الصورة فارغة أو غير صالحة.' }, 400);
    }

    try {
      const requestPayload = JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text:
                'أنت خبير فائق الدقة في قراءة الجداول العربية المصورة من الشاشات. ' +
                'تتبع محاذاة الصفوف المائلة بصرياً لتطابق كل رقم غرفة مع نوعه الصحيح في نفس الصف دون أي إزاحة صف، وأعد JSON مطابقاً للمخطط فقط.',
            },
          ],
        },
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: safeMime,
                  data: cleanBase64,
                },
              },
              {
                text:
                  'اقرأ جدول الغرف صفاً بصف: number رقم الغرفة بأرقام إنجليزية، typeLabel (ثلاثي/رباعي/خماسي/سداسي)، type ("3"/"4"/"5"/"6")، وcompanyName إن وجد.',
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              companyName: { type: 'STRING' },
              rooms: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    number: { type: 'STRING' },
                    typeLabel: { type: 'STRING' },
                    type: { type: 'STRING' },
                  },
                  required: ['number', 'typeLabel', 'type'],
                },
              },
              notes: { type: 'STRING' },
            },
            required: ['rooms'],
          },
        },
      });

      const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let geminiRes: Response | null = null;
      for (const model of candidateModels) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: requestPayload,
          }
        );
        geminiRes = res;
        if (res.ok) break;
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          const errText = await res.text().catch(() => '');
          if (/API_KEY|API key|permission|unauthenticated/i.test(errText)) {
            return jsonResponse(
              {
                error:
                  'مفتاح Gemini API المضاف في Cloudflare Pages غير صالح أو منتهي — يرجى تحديث GEMINI_API_KEY في إعدادات Cloudflare Pages.',
              },
              503
            );
          }
        }
      }

      if (!geminiRes || !geminiRes.ok) {
        const status = geminiRes?.status === 429 ? 429 : 503;
        return jsonResponse(
          {
            error:
              status === 429
                ? 'تم الوصول للحد المؤقت لطلبات قراءة الصور، يرجى الانتظار قليلاً ثم إعادة المحاولة.'
                : 'تشهد خدمة قراءة الصور ضغطاً مؤقتاً حالياً، يرجى الضغط على رفع الصورة مرة أخرى بعد ثوانٍ.',
          },
          status
        );
      }

      const geminiJson = (await geminiRes.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const rawText = (geminiJson.candidates?.[0]?.content?.parts?.[0]?.text || '{}')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      let parsed: {
        companyName?: string;
        rooms?: Array<{ number?: string; typeLabel?: string; type?: string }>;
        notes?: string;
      };
      try {
        parsed = JSON.parse(rawText);
      } catch {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          return jsonResponse(
            { error: 'تعذر تحليل الاستجابة من خدمة قراءة الصور. يرجى المحاولة بصورة أوضح.' },
            502
          );
        }
        parsed = JSON.parse(jsonMatch[0]);
      }

      const seenNumbers = new Set<string>();
      const normalizedRooms = Array.isArray(parsed.rooms)
        ? parsed.rooms
            .map((r) => {
              const rawNum = normalizeDigits(String(r.number ?? '')).toUpperCase();
              const cleanNum = rawNum.replace(/[^\dA-Z]/g, '').trim();
              const combined = `${normalizeDigits(String(r.typeLabel ?? ''))} ${normalizeDigits(
                String(r.type ?? '')
              )}`;
              let mappedType: '3' | '4' | '5' | '6' = '4';
              if (combined.includes('3') || combined.includes('ثلاث')) mappedType = '3';
              else if (combined.includes('5') || combined.includes('خماس')) mappedType = '5';
              else if (combined.includes('6') || combined.includes('سداس')) mappedType = '6';
              return { number: cleanNum, type: mappedType };
            })
            .filter((r) => {
              if (!r.number || !/\d/.test(r.number)) return false;
              if (seenNumbers.has(r.number)) return false;
              seenNumbers.add(r.number);
              return true;
            })
            .sort((a, b) => a.number.localeCompare(b.number, 'en', { numeric: true }))
        : [];

      return jsonResponse({
        companyName: typeof parsed.companyName === 'string' ? parsed.companyName.trim() : '',
        rooms: normalizedRooms,
        notes: typeof parsed.notes === 'string' ? parsed.notes.trim() : '',
      });
    } catch {
      return jsonResponse(
        { error: 'تعذر تحليل الاستجابة من خدمة قراءة الصور. يرجى المحاولة بصورة أوضح.' },
        502
      );
    }
  }

  return jsonResponse({ ok: false, error: 'المسار غير موجود.' }, 404);
}
