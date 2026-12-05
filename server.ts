import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import {
  getWorkspaceSnapshot,
  saveWorkspaceSnapshot,
} from './server/workspaceStore.ts';
import {
  getVaultStaffNames,
  verifyAppCredentials,
  verifyManagerPinRemote,
  verifyTemplatesPinRemote,
  verifyVaultStaffPassword,
  warmRemoteAuthConfig,
} from './server/remotePasswords.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;
  const dataDir = path.resolve(process.cwd(), '.data');
  const secretFile = path.join(dataDir, 'session-secret');
  try {
    if (fs.existsSync(secretFile)) {
      const stored = fs.readFileSync(secretFile, 'utf8').trim();
      if (stored.length >= 32) return stored;
    }
    fs.mkdirSync(dataDir, { recursive: true });
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretFile, generated, { mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}

const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE_NAME = 'sebal_session';
const SESSION_SECRET = resolveSessionSecret();

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface SessionPayload {
  u: string;
  r: 'admin' | 'guest';
  exp: number;
}

function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeStringEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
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

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

function getAuthenticatedSession(req: Request): SessionPayload | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    const verified = verifySessionToken(bearer);
    if (verified) return verified;
  }
  const cookies = parseCookies(req);
  return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
}

function isSafeMutationRequest(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return false;
}

function setSessionCookie(req: Request, res: Response, token: string, rememberMe: boolean) {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    isHttps ? 'Secure' : '',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
    isHttps ? 'Partitioned' : '',
    rememberMe ? `Max-Age=${60 * 60 * 24 * 7}` : '',
  ]
    .filter(Boolean)
    .join('; ');
  res.setHeader('Set-Cookie', attrs);
}

function clearSessionCookie(req: Request, res: Response) {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    isHttps ? 'Secure' : '',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
    isHttps ? 'Partitioned' : '',
    'Max-Age=0',
  ]
    .filter(Boolean)
    .join('; ');
  res.setHeader('Set-Cookie', attrs);
}

async function startServer() {
  void warmRemoteAuthConfig();
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '25mb' }));

  app.post('/api/auth/login', async (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ ok: false, error: 'طلب غير مصرح به.' });
    }
    const body = (req.body || {}) as {
      username?: unknown;
      password?: unknown;
      rememberMe?: unknown;
    };
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rememberMe = Boolean(body.rememberMe);

    if (!username || !password) {
      return res.status(401).json({
        ok: false,
        error: 'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.',
      });
    }

    const verified = await verifyAppCredentials(username, password);
    if (!verified.ok) {
      return res.status(401).json({
        ok: false,
        error: 'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.',
      });
    }

    const canonicalUsername = verified.username || username;
    const ttlMs = rememberMe ? 1000 * 60 * 60 * 24 * 7 : 1000 * 60 * 60 * 12;
    const token = signSessionToken({
      u: canonicalUsername,
      r: 'admin',
      exp: Date.now() + ttlMs,
    });
    setSessionCookie(req, res, token, rememberMe);

    return res.json({
      ok: true,
      username: canonicalUsername,
      role: 'admin',
      sessionToken: token,
    });
  });

  app.post('/api/auth/verify-manager', async (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ ok: false, error: 'طلب غير مصرح به.' });
    }
    const session = getAuthenticatedSession(req);
    if (!session || session.r !== 'admin') {
      return res.status(401).json({
        ok: false,
        error: 'انتهت الجلسة — يرجى تسجيل الدخول بحساب المسؤول أولاً.',
      });
    }
    const body = (req.body || {}) as { pin?: unknown };
    const pin = typeof body.pin === 'string' ? body.pin : '';
    if (!pin.trim()) {
      return res.status(400).json({
        ok: false,
        error: 'يرجى إدخال كلمة سر خاص المدير.',
      });
    }

    const result = await verifyManagerPinRemote(pin);
    if (result.unavailable) {
      return res.status(503).json({
        ok: false,
        error: 'تعذر جلب كلمة السر من رابط GitHub — تحقق من الاتصال بالإنترنت.',
      });
    }
    if (!result.ok) {
      return res.status(401).json({
        ok: false,
        error: 'كلمة السر غير صحيحة — لا يمكن الدخول إلى خاص المدير.',
      });
    }
    return res.json({ ok: true });
  });

  app.post('/api/auth/verify-templates', async (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ ok: false, error: 'طلب غير مصرح به.' });
    }
    const session = getAuthenticatedSession(req);
    if (!session || session.r !== 'admin') {
      return res.status(401).json({
        ok: false,
        error: 'انتهت الجلسة — يرجى تسجيل الدخول بحساب المسؤول أولاً.',
      });
    }
    const body = (req.body || {}) as { pin?: unknown };
    const pin = typeof body.pin === 'string' ? body.pin : '';
    if (!pin.trim()) {
      return res.status(400).json({
        ok: false,
        error: 'يرجى إدخال الرقم السري لقسم تعديلات النماذج والتصاريح.',
      });
    }

    const result = await verifyTemplatesPinRemote(pin);
    if (result.unavailable) {
      return res.status(503).json({
        ok: false,
        error: 'تعذر جلب كلمة السر من رابط GitHub — تحقق من الاتصال بالإنترنت.',
      });
    }
    if (!result.ok) {
      return res.status(401).json({
        ok: false,
        error: 'الرقم السري غير صحيح — أدخل نفس كود الدخول إلى التطبيق.',
      });
    }
    return res.json({ ok: true });
  });

  app.get('/api/vault/staff', async (req, res) => {
    const session = getAuthenticatedSession(req);
    if (!session) {
      return res.status(401).json({ ok: false, error: 'يرجى تسجيل الدخول أولاً.' });
    }
    const staffNames = await getVaultStaffNames();
    return res.json({ ok: true, staffNames });
  });

  app.post('/api/auth/verify-vault', async (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ ok: false, error: 'طلب غير مصرح به.' });
    }
    const session = getAuthenticatedSession(req);
    if (!session || session.r !== 'admin') {
      return res.status(401).json({
        ok: false,
        error: 'انتهت الجلسة — يرجى تسجيل الدخول بحساب المسؤول أولاً.',
      });
    }
    const body = (req.body || {}) as {
      staffName?: unknown;
      password?: unknown;
    };
    const staffName = typeof body.staffName === 'string' ? body.staffName.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!staffName || !password.trim()) {
      return res.status(400).json({
        ok: false,
        error: 'يرجى اختيار الاسم وإدخال كلمة المرور.',
      });
    }

    const result = await verifyVaultStaffPassword(staffName, password);
    if (result.unavailable) {
      return res.status(503).json({
        ok: false,
        error: 'تعذر التحقق من رابط GitHub — تحقق من الاتصال بالإنترنت.',
      });
    }
    if (!result.ok) {
      return res.status(401).json({
        ok: false,
        error: `كلمة المرور الخاصة بـ "${staffName}" غير صحيحة.`,
      });
    }
    return res.json({
      ok: true,
      staffName: result.matchedName || staffName,
    });
  });

  app.post('/api/auth/guest', (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ ok: false, error: 'طلب غير مصرح به.' });
    }
    const token = signSessionToken({
      u: 'ضيف',
      r: 'guest',
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    setSessionCookie(req, res, token, false);
    return res.json({
      ok: true,
      username: 'ضيف',
      role: 'guest',
      sessionToken: token,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ ok: false, error: 'طلب غير مصرح به.' });
    }
    clearSessionCookie(req, res);
    return res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    const session = getAuthenticatedSession(req);
    if (!session) {
      return res.json({ authenticated: false });
    }
    return res.json({
      authenticated: true,
      username: session.u,
      role: session.r,
    });
  });

  // Real-time WebSocket hub tracking connected clients
  interface SyncClientMeta {
    ws: WebSocket;
    session: SessionPayload | null;
    clientId: string;
  }
  const syncClients = new Set<SyncClientMeta>();

  const broadcastWorkspaceUpdate = (
    snapshot: ReturnType<typeof getWorkspaceSnapshot>,
    senderId?: string
  ) => {
    const message = JSON.stringify({
      type: 'workspace:updated',
      state: snapshot.state,
      history: snapshot.history,
      revision: snapshot.revision,
      updatedAt: snapshot.updatedAt,
      senderId: senderId || 'server',
    });
    for (const client of syncClients) {
      if (
        client.session &&
        client.ws.readyState === WebSocket.OPEN &&
        (!senderId || client.clientId !== senderId)
      ) {
        client.ws.send(message);
      }
    }
  };

  app.get('/api/workspace', (req, res) => {
    const session = getAuthenticatedSession(req);
    if (!session) {
      return res.status(401).json({ error: 'يرجى تسجيل الدخول للمزامنة.' });
    }
    const snapshot = getWorkspaceSnapshot();
    return res.json(snapshot);
  });

  app.put('/api/workspace', (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ error: 'طلب غير مصرح به.' });
    }
    const session = getAuthenticatedSession(req);
    if (!session || session.r !== 'admin') {
      return res.status(401).json({ error: 'غير مصرح بالتعديل — يرجى تسجيل الدخول بحساب المسؤول.' });
    }
    const body = (req.body || {}) as {
      state?: unknown;
      history?: unknown;
      senderId?: unknown;
    };
    const snapshot = saveWorkspaceSnapshot(body.state, body.history);
    const senderId = typeof body.senderId === 'string' ? body.senderId : undefined;
    broadcastWorkspaceUpdate(snapshot, senderId);
    return res.json({
      ok: true,
      revision: snapshot.revision,
      updatedAt: snapshot.updatedAt,
    });
  });

  app.post('/api/extract-rooms', async (req, res) => {
    if (!isSafeMutationRequest(req)) {
      return res.status(403).json({ error: 'طلب غير مصرح به.' });
    }
    const session = getAuthenticatedSession(req);
    if (!session || session.r !== 'admin') {
      return res.status(401).json({
        error: 'يرجى تسجيل الدخول بحساب المسؤول لاستخدام قراءة الصور.',
      });
    }
    try {
      const apiKey =
        process.env.GEMINI_API_KEY?.trim() ||
        process.env.GOOGLE_GEMINI_API_KEY?.trim() ||
        process.env.API_KEY?.trim() ||
        '';
      if (!apiKey) {
        return res.status(500).json({
          error: 'مفتاح Gemini API غير مهيأ على الخادم. يرجى التحقق من إعدادات المفاتيح (Secrets).',
        });
      }

      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({ error: 'يرجى إرسال صورة صالحة للتحليل.' });
      }

      const dataUrlMatch = imageBase64.match(/^data:([^;]+);base64,(.*)$/s);
      const detectedMime = dataUrlMatch?.[1]?.toLowerCase() || (mimeType || '').toLowerCase();
      const allowedMimeTypes = new Set([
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
          : allowedMimeTypes.has(detectedMime)
            ? detectedMime
            : 'image/jpeg';

      // Strip data URL prefix if present
      const cleanBase64 = (dataUrlMatch ? dataUrlMatch[2] : imageBase64).replace(/\s+/g, '');
      if (!cleanBase64) {
        return res.status(400).json({ error: 'بيانات الصورة فارغة أو غير صالحة.' });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const extractRequestContents = {
        parts: [
          {
            inlineData: {
              mimeType: safeMime,
              data: cleanBase64,
            },
          },
          {
            text:
              'هذه صورة جدول غرف فندقية قد تكون مصوَّرة من شاشة أو بزاوية مائلة. ' +
              'اقرأ الجدول صفاً بصف بدقة بالغة من الأعلى إلى الأسفل، وتتبع الخط الأفقي لكل صف عبر العرض كاملاً بحيث تطابق كل رقم غرفة في عمود الأرقام مع الكلمة العربية لنوع الغرفة المقابلة له تماماً في نفس الصف دون أي إزاحة بين الصفوف (مثال: ٣١٥ مع رباعي = 315 رباعي): ' +
              'اكتب الكلمة العربية في typeLabel كما هي (ثلاثي أو رباعي أو خماسي أو سداسي)، واكتب الرقم المقابل لها في type: ' +
              'ثلاثي = "3"، رباعي = "4"، خماسي = "5"، سداسي = "6". ' +
              'حوّل جميع الأرقام العربية الهندية (٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩ مثل ١٠٧، ٣١٥، ٨١٤) إلى أرقام إنجليزية (107، 315، 814) في number. ' +
              'إذا وُجد سطر إجمالي أو عدد كلي في الأسفل (مثل "إجمالي ٣٢")، تحقق من تطابق عدد الغرف المستخرجة معه دون تضمين سطر الإجمالي ضمن الغرف. ' +
              'إذا وُجد اسم شركة أو جهة في رأس الجدول فأعده في companyName، وإلا اتركه فارغاً.',
          },
        ],
      };

      const baseExtractConfig = {
        systemInstruction:
          'أنت خبير فائق الدقة في قراءة الجداول العربية المصورة من الشاشات. ' +
          'تتبع محاذاة الصفوف المائلة بصرياً لتطابق كل رقم غرفة مع نوعه الصحيح في نفس الصف دون أي إزاحة صف، وأعد JSON مطابقاً للمخطط فقط.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: {
              type: Type.STRING,
              description: 'اسم الشركة أو الجهة المستخرج إن وجد في الكشف، وإلا نص فارغ.',
            },
            rooms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  number: {
                    type: Type.STRING,
                    description: 'رقم الغرفة بأرقام إنجليزية فقط مثل 107 أو 315.',
                  },
                  typeLabel: {
                    type: Type.STRING,
                    description: 'الكلمة العربية لنوع الغرفة في نفس الصف: ثلاثي أو رباعي أو خماسي أو سداسي.',
                  },
                  type: {
                    type: Type.STRING,
                    description: 'نوع الغرفة: 3 للثلاثي، 4 للرباعي، 5 للخماسي، 6 للسداسي.',
                  },
                },
                required: ['number', 'typeLabel', 'type'],
              },
            },
            notes: {
              type: Type.STRING,
              description: 'ملاحظات موجزة بالعربية عن جودة القراءة أو إجمالي الغرف المستخرجة.',
            },
          },
          required: ['rooms'],
        },
      };

      const isTransientGeminiError = (err: unknown): boolean => {
        const msg = err instanceof Error ? err.message : String(err ?? '');
        return /503|500|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|temporarily|ETIMEDOUT|ECONNRESET|fetch failed/i.test(
          msg
        );
      };

      const attempts: Array<{
        model: string;
        thinkingLevel: ThinkingLevel;
        delayMs: number;
      }> = [
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.HIGH, delayMs: 0 },
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.MEDIUM, delayMs: 900 },
        { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.HIGH, delayMs: 1400 },
      ];

      let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
      let lastError: unknown = null;

      for (const attempt of attempts) {
        if (attempt.delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
        }
        try {
          response = await ai.models.generateContent({
            model: attempt.model,
            contents: extractRequestContents,
            config: {
              ...baseExtractConfig,
              thinkingConfig: {
                thinkingLevel: attempt.thinkingLevel,
              },
            },
          });
          break;
        } catch (err) {
          lastError = err;
          if (!isTransientGeminiError(err)) {
            throw err;
          }
          console.warn(
            `Gemini transient error on ${attempt.model} (${attempt.thinkingLevel}), trying next fallback...`
          );
        }
      }

      if (!response) {
        throw lastError ?? new Error('503 UNAVAILABLE');
      }

      const rawText = (response.text ?? '{}')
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
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[0]);
          } catch {
            return res.status(502).json({
              error: 'تعذر تحليل الاستجابة المهيكلة من النموذج. يرجى المحاولة بصورة أوضح.',
            });
          }
        } else {
          return res.status(502).json({
            error: 'تعذر تحليل الاستجابة المهيكلة من النموذج. يرجى المحاولة بصورة أوضح.',
          });
        }
      }

      const toWesternDigits = (val: string) =>
        val
          .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
          .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

      const mapRoomType = (rawLabel: string, rawType: string): '3' | '4' | '5' | '6' => {
        for (const candidate of [rawLabel, rawType]) {
          const clean = toWesternDigits(candidate).trim();
          if (!clean) continue;
          if (clean === '3' || clean.includes('ثلاث')) return '3';
          if (clean === '4' || clean.includes('رباع')) return '4';
          if (clean === '5' || clean.includes('خماس')) return '5';
          if (clean === '6' || clean.includes('سداس')) return '6';
        }
        return '4';
      };

      const seenNumbers = new Set<string>();
      const normalizedRooms = Array.isArray(parsed.rooms)
        ? parsed.rooms
            .map((r) => {
              const rawNum = toWesternDigits(String(r.number ?? '')).toUpperCase();
              const cleanNum = rawNum.replace(/[^\dA-Z]/g, '').trim();
              return {
                number: cleanNum,
                type: mapRoomType(String(r.typeLabel ?? ''), String(r.type ?? '')),
              };
            })
            .filter((r) => {
              if (!r.number || !/\d/.test(r.number)) return false;
              if (seenNumbers.has(r.number)) return false;
              seenNumbers.add(r.number);
              return true;
            })
            .sort((a, b) => a.number.localeCompare(b.number, 'en', { numeric: true }))
        : [];

      return res.json({
        companyName: typeof parsed.companyName === 'string' ? parsed.companyName.trim() : '',
        rooms: normalizedRooms,
        notes: typeof parsed.notes === 'string' ? parsed.notes.trim() : '',
      });
    } catch (error) {
      console.error('Gemini extraction error:', error);
      const rawMessage = error instanceof Error ? error.message : String(error ?? '');
      if (/503|UNAVAILABLE|high demand|overloaded/i.test(rawMessage)) {
        return res.status(503).json({
          error: 'تشهد خدمة قراءة الصور ضغطاً مؤقتاً حالياً، يرجى الضغط على رفع الصورة مرة أخرى بعد ثوانٍ.',
        });
      }
      if (/429|RESOURCE_EXHAUSTED/i.test(rawMessage)) {
        return res.status(429).json({
          error: 'تم الوصول للحد المؤقت لطلبات قراءة الصور، يرجى الانتظار قليلاً ثم إعادة المحاولة.',
        });
      }
      return res.status(500).json({
        error: `تعذر تحليل الصورة: ${rawMessage || 'حدث خطأ غير متوقع أثناء تحليل الصورة.'}`,
      });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const isHostedProduction =
    process.env.NODE_ENV === 'production' ||
    Boolean(process.env.RENDER) ||
    Boolean(process.env.RAILWAY_ENVIRONMENT) ||
    Boolean(process.env.RAILWAY_PROJECT_ID);

  if (!isHostedProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distCandidates = [
      path.resolve(process.cwd(), 'dist'),
      path.resolve(__dirname, 'dist'),
      path.resolve(__dirname, '..', 'dist'),
    ];
    const distPath =
      distCandidates.find((p) => fs.existsSync(path.join(p, 'index.html'))) ||
      path.resolve(process.cwd(), 'dist');
    app.use((req, res, next) => {
      if (
        req.path === '/' ||
        req.path === '/index.html' ||
        req.path === '/sw.js' ||
        req.path === '/registerSW.js' ||
        req.path === '/manifest.webmanifest'
      ) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
      next();
    });
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    const reqUrl = request.url || '/';
    let pathname = '/';
    try {
      pathname = new URL(reqUrl, 'http://localhost').pathname;
    } catch {
      socket.destroy();
      return;
    }

    if (pathname !== '/ws/sync') {
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      const cookies = parseCookies(request as unknown as Request);
      const cookieSession = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
      const clientMeta: SyncClientMeta = {
        ws,
        session: cookieSession,
        clientId: crypto.randomUUID(),
      };
      syncClients.add(clientMeta);

      const authTimeout = setTimeout(() => {
        if (!clientMeta.session && ws.readyState === WebSocket.OPEN) {
          ws.close(4001, 'Unauthorized');
        }
      }, 6000);

      if (cookieSession) {
        clearTimeout(authTimeout);
        const snapshot = getWorkspaceSnapshot();
        ws.send(
          JSON.stringify({
            type: 'workspace:init',
            state: snapshot.state,
            history: snapshot.history,
            revision: snapshot.revision,
            updatedAt: snapshot.updatedAt,
            clientId: clientMeta.clientId,
          })
        );
      }

      ws.on('message', (rawData) => {
        try {
          const msg = JSON.parse(String(rawData)) as {
            type?: string;
            token?: string;
            clientId?: string;
            state?: unknown;
            history?: unknown;
          };

          if (msg.type === 'auth') {
            const verified = verifySessionToken(msg.token);
            if (!verified) {
              ws.close(4001, 'Unauthorized');
              return;
            }
            clearTimeout(authTimeout);
            clientMeta.session = verified;
            if (typeof msg.clientId === 'string' && msg.clientId.trim()) {
              clientMeta.clientId = msg.clientId.trim();
            }
            const snapshot = getWorkspaceSnapshot();
            ws.send(
              JSON.stringify({
                type: 'workspace:init',
                state: snapshot.state,
                history: snapshot.history,
                revision: snapshot.revision,
                updatedAt: snapshot.updatedAt,
                clientId: clientMeta.clientId,
              })
            );
            return;
          }

          if (!clientMeta.session) {
            ws.close(4001, 'Unauthorized');
            return;
          }

          if (msg.type === 'workspace:sync') {
            if (clientMeta.session.r !== 'admin') {
              ws.send(
                JSON.stringify({
                  type: 'workspace:error',
                  error: 'وضع الضيف للمشاهدة فقط.',
                })
              );
              return;
            }
            if (typeof msg.clientId === 'string' && msg.clientId.trim()) {
              clientMeta.clientId = msg.clientId.trim();
            }
            const snapshot = saveWorkspaceSnapshot(msg.state, msg.history);
            ws.send(
              JSON.stringify({
                type: 'workspace:ack',
                revision: snapshot.revision,
                updatedAt: snapshot.updatedAt,
              })
            );
            broadcastWorkspaceUpdate(snapshot, clientMeta.clientId);
          }
        } catch {
          // ignore malformed WS frames
        }
      });

      ws.on('close', () => {
        clearTimeout(authTimeout);
        syncClients.delete(clientMeta);
      });
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
