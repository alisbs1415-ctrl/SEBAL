import { useCallback, useEffect, useState } from 'react';

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'guest';

interface StoredAuthState {
  status: 'authenticated' | 'guest';
  username: string;
  remember: boolean;
  savedAt: number;
}

const SAVED_AUTH_KEY = 'sebal_auth_saved_v1';
const TAB_AUTH_KEY = 'sebal_auth_session_v1';
const OFFLINE_SALT = 'sebal_auth_v1_salt';
const OFFLINE_DIGEST_HEX =
  'afb943ac1ac567b22a314a48992bc54eca25ec2341f2c1eaa1256595ad9bc336';

async function verifyOfflineDigest(username: string, password: string): Promise<boolean> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return false;
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(`${OFFLINE_SALT}:${username}:${password}`);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return hashHex === OFFLINE_DIGEST_HEX;
}

function loadInitialAuth(): {
  status: AuthStatus;
  username: string;
  remembered: boolean;
} {
  try {
    const rememberedRaw = localStorage.getItem(SAVED_AUTH_KEY);
    if (rememberedRaw) {
      const parsed = JSON.parse(rememberedRaw) as Partial<StoredAuthState>;
      if (
        parsed.status === 'authenticated' &&
        typeof parsed.username === 'string' &&
        parsed.username
      ) {
        return {
          status: 'authenticated',
          username: parsed.username,
          remembered: true,
        };
      }
    }
    const tabRaw = sessionStorage.getItem(TAB_AUTH_KEY);
    if (tabRaw) {
      const parsed = JSON.parse(tabRaw) as Partial<StoredAuthState>;
      if (
        (parsed.status === 'authenticated' || parsed.status === 'guest') &&
        typeof parsed.username === 'string'
      ) {
        return {
          status: parsed.status,
          username: parsed.username,
          remembered: false,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    status: 'unauthenticated',
    username: '',
    remembered: false,
  };
}

export function useAuth() {
  const [auth, setAuth] = useState<{
    status: AuthStatus;
    username: string;
    remembered: boolean;
  }>(() => loadInitialAuth());

  // Kept strictly in React memory for Authorization: Bearer API & WS requests
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [needsServerReauth, setNeedsServerReauth] = useState(false);

  const persistSession = useCallback(
    (status: 'authenticated' | 'guest', username: string, remember: boolean) => {
      const payload: StoredAuthState = {
        status,
        username,
        remember,
        savedAt: Date.now(),
      };
      try {
        if (remember && status === 'authenticated') {
          localStorage.setItem(SAVED_AUTH_KEY, JSON.stringify(payload));
          sessionStorage.removeItem(TAB_AUTH_KEY);
        } else {
          sessionStorage.setItem(TAB_AUTH_KEY, JSON.stringify(payload));
          localStorage.removeItem(SAVED_AUTH_KEY);
        }
      } catch {
        // ignore storage errors
      }
    },
    []
  );

  // Verify existing server session cookie when restored from storage online
  useEffect(() => {
    if (auth.status === 'unauthenticated') {
      setNeedsServerReauth(false);
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return;
    }

    let cancelled = false;
    const verifySession = async () => {
      try {
        if (auth.status === 'guest') {
          const res = await fetch('/api/auth/guest', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
          });
          if (!cancelled && res.ok) {
            const data = (await res.json().catch(() => ({}))) as { sessionToken?: string };
            if (data.sessionToken) {
              setSessionToken(data.sessionToken);
            }
            setNeedsServerReauth(false);
          }
          return;
        }

        const headers: Record<string, string> = {};
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/auth/me', {
          credentials: 'same-origin',
          headers,
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json().catch(() => ({}))) as {
          authenticated?: boolean;
          role?: string;
        };
        if (!cancelled) {
          setNeedsServerReauth(!data.authenticated || data.role !== 'admin');
        }
      } catch {
        // Offline — keep working seamlessly with local storage
      }
    };

    void verifySession();
    return () => {
      cancelled = true;
    };
  }, [auth.status, sessionToken]);

  const login = useCallback(
    async (
      rawUsername: string,
      password: string,
      rememberMe: boolean
    ): Promise<{ ok: boolean; error?: string }> => {
      const username = rawUsername.trim();
      if (!username || !password) {
        return {
          ok: false,
          error: 'يرجى إدخال اسم المستخدم وكلمة المرور.',
        };
      }

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify({ username, password, rememberMe }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          username?: string;
          sessionToken?: string;
          error?: string;
        };

        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error:
              data.error ||
              'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.',
          };
        }

        const verifiedName = data.username || username;
        setSessionToken(data.sessionToken || null);
        setNeedsServerReauth(false);
        persistSession('authenticated', verifiedName, rememberMe);
        setAuth({
          status: 'authenticated',
          username: verifiedName,
          remembered: rememberMe,
        });
        return { ok: true };
      } catch {
        // Offline PWA fallback
        const validOffline = await verifyOfflineDigest(username, password);
        if (!validOffline) {
          return {
            ok: false,
            error: 'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.',
          };
        }
        setSessionToken(null);
        setNeedsServerReauth(false);
        persistSession('authenticated', username, rememberMe);
        setAuth({
          status: 'authenticated',
          username,
          remembered: rememberMe,
        });
        return { ok: true };
      }
    },
    [persistSession]
  );

  const loginAsGuest = useCallback(async () => {
    setSessionToken(null);
    setNeedsServerReauth(false);
    persistSession('guest', 'ضيف', false);
    setAuth({
      status: 'guest',
      username: 'ضيف',
      remembered: false,
    });
    try {
      const res = await fetch('/api/auth/guest', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { sessionToken?: string };
        if (data.sessionToken) {
          setSessionToken(data.sessionToken);
        }
      }
    } catch {
      // offline guest still works locally
    }
  }, [persistSession]);

  const logout = useCallback(async () => {
    setSessionToken(null);
    setNeedsServerReauth(false);
    try {
      localStorage.removeItem(SAVED_AUTH_KEY);
      sessionStorage.removeItem(TAB_AUTH_KEY);
    } catch {
      // ignore
    }
    setAuth({
      status: 'unauthenticated',
      username: '',
      remembered: false,
    });
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
    } catch {
      // offline logout succeeds cleanly
    }
  }, []);

  return {
    status: auth.status,
    username: auth.username,
    remembered: auth.remembered,
    isGuest: auth.status === 'guest',
    isAuthenticated: auth.status !== 'unauthenticated',
    sessionToken,
    needsServerReauth,
    markServerAuthRequired: useCallback(() => setNeedsServerReauth(true), []),
    login,
    loginAsGuest,
    logout,
  };
}
