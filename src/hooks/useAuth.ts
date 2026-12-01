import { useCallback, useEffect, useState } from 'react';
import { VAULT_SAVE_STAFF_NAMES } from '../utils/roomHelpers';

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'guest';

interface StoredAuthState {
  status: 'authenticated' | 'guest';
  username: string;
  remember: boolean;
  savedAt: number;
}

const SAVED_AUTH_KEY = 'sebal_auth_saved_v1';
const TAB_AUTH_KEY = 'sebal_auth_session_v1';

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
  const [vaultStaffNames, setVaultStaffNames] = useState<string[]>([...VAULT_SAVE_STAFF_NAMES]);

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

  const fetchVaultStaffNames = useCallback(async (): Promise<string[]> => {
    try {
      const headers: Record<string, string> = {};
      if (sessionToken) {
        headers.Authorization = `Bearer ${sessionToken}`;
      }
      const res = await fetch('/api/vault/staff', {
        credentials: 'same-origin',
        headers,
      });
      if (!res.ok) return vaultStaffNames;
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        staffNames?: unknown;
      };
      if (Array.isArray(data.staffNames)) {
        const cleaned = data.staffNames
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim());
        if (cleaned.length > 0) {
          setVaultStaffNames(cleaned);
          return cleaned;
        }
      }
    } catch {
      // Offline fallback keeps last known list
    }
    return vaultStaffNames;
  }, [sessionToken, vaultStaffNames]);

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

  useEffect(() => {
    if (auth.status === 'unauthenticated') return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    void fetchVaultStaffNames();
  }, [auth.status, sessionToken, fetchVaultStaffNames]);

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
        return {
          ok: false,
          error: 'تعذر الاتصال بالخادم للتحقق من كلمة المرور — تأكد من اتصال الإنترنت.',
        };
      }
    },
    [persistSession]
  );

  const verifyManagerPin = useCallback(
    async (pin: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/auth/verify-manager', {
          method: 'POST',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({ pin }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (res.status === 401 && data.error?.includes('انتهت الجلسة')) {
          setNeedsServerReauth(true);
        }
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error || 'كلمة السر غير صحيحة — لا يمكن الدخول إلى خاص المدير.',
          };
        }
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'تعذر الاتصال بالخادم للتحقق من كلمة سر خاص المدير.',
        };
      }
    },
    [sessionToken]
  );

  const verifyTemplatesPin = useCallback(
    async (pin: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/auth/verify-templates', {
          method: 'POST',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({ pin }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (res.status === 401 && data.error?.includes('انتهت الجلسة')) {
          setNeedsServerReauth(true);
        }
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error:
              data.error ||
              'الرقم السري غير صحيح — لا يمكن الدخول إلى تعديلات النماذج والتصاريح.',
          };
        }
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'تعذر الاتصال بالخادم للتحقق من الرقم السري.',
        };
      }
    },
    [sessionToken]
  );

  const verifyVaultPassword = useCallback(
    async (
      staffName: string,
      password: string
    ): Promise<{ ok: boolean; staffName?: string; error?: string }> => {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/auth/verify-vault', {
          method: 'POST',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({ staffName, password }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          staffName?: string;
          error?: string;
        };
        if (res.status === 401 && data.error?.includes('انتهت الجلسة')) {
          setNeedsServerReauth(true);
        }
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error || `كلمة المرور الخاصة بـ "${staffName}" غير صحيحة.`,
          };
        }
        return { ok: true, staffName: data.staffName || staffName };
      } catch {
        return {
          ok: false,
          error: 'تعذر الاتصال بالخادم للتحقق من كلمة المرور.',
        };
      }
    },
    [sessionToken]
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
    vaultStaffNames,
    fetchVaultStaffNames,
    verifyManagerPin,
    verifyTemplatesPin,
    verifyVaultPassword,
    markServerAuthRequired: useCallback(() => setNeedsServerReauth(true), []),
    login,
    loginAsGuest,
    logout,
  };
}
