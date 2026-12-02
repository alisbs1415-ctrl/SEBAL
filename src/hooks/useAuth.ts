import { useCallback, useEffect, useRef, useState } from 'react';
import { VAULT_SAVE_STAFF_NAMES } from '../utils/roomHelpers';
import {
  fetchVaultStaffNamesRemoteClient,
  isMissingApiBackendResponse,
  verifyAppLoginRemoteClient,
  verifyManagerPinRemoteClient,
  verifyTemplatesPinRemoteClient,
  verifyVaultStaffPasswordRemoteClient,
} from '../utils/remoteAuthClient';

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'guest';

interface StoredAuthState {
  status: 'authenticated' | 'guest';
  username: string;
  remember: boolean;
  savedAt: number;
  buildVersion?: string;
}

const SAVED_AUTH_KEY = 'sebal_auth_saved_v1';
const TAB_AUTH_KEY = 'sebal_auth_session_v1';
const UPDATE_REAUTH_KEY = 'sebal_update_reauth_required';
const CURRENT_BUILD_ID =
  import.meta.env.PROD && typeof __APP_BUILD_ID__ === 'string'
    ? __APP_BUILD_ID__
    : 'dev';

function loadUpdateNoticeFlag(): boolean {
  try {
    return localStorage.getItem(UPDATE_REAUTH_KEY) === '1';
  } catch {
    return false;
  }
}

function clearUpdateNoticeFlag() {
  try {
    localStorage.removeItem(UPDATE_REAUTH_KEY);
  } catch {
    // ignore storage errors
  }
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
        if (import.meta.env.PROD && parsed.buildVersion !== CURRENT_BUILD_ID) {
          localStorage.removeItem(SAVED_AUTH_KEY);
          sessionStorage.removeItem(TAB_AUTH_KEY);
          localStorage.setItem(UPDATE_REAUTH_KEY, '1');
          return { status: 'unauthenticated', username: '', remembered: false };
        }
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
        if (import.meta.env.PROD && parsed.buildVersion !== CURRENT_BUILD_ID) {
          localStorage.removeItem(SAVED_AUTH_KEY);
          sessionStorage.removeItem(TAB_AUTH_KEY);
          localStorage.setItem(UPDATE_REAUTH_KEY, '1');
          return { status: 'unauthenticated', username: '', remembered: false };
        }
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
  const [updateReauthNotice, setUpdateReauthNotice] = useState<boolean>(() =>
    loadUpdateNoticeFlag()
  );
  const [vaultStaffNames, setVaultStaffNames] = useState<string[]>([...VAULT_SAVE_STAFF_NAMES]);
  const isStaticHostRef = useRef(false);
  const isServerlessNoDbHostRef = useRef(false);

  const persistSession = useCallback(
    (status: 'authenticated' | 'guest', username: string, remember: boolean) => {
      const payload: StoredAuthState = {
        status,
        username,
        remember,
        savedAt: Date.now(),
        buildVersion: CURRENT_BUILD_ID,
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
    const loadFromRemoteClient = async (): Promise<string[]> => {
      const remoteNames = await fetchVaultStaffNamesRemoteClient();
      if (remoteNames && remoteNames.length > 0) {
        setVaultStaffNames(remoteNames);
        return remoteNames;
      }
      return vaultStaffNames;
    };

    try {
      if (isStaticHostRef.current) {
        return await loadFromRemoteClient();
      }
      const headers: Record<string, string> = {};
      if (sessionToken) {
        headers.Authorization = `Bearer ${sessionToken}`;
      }
      const res = await fetch('/api/vault/staff', {
        credentials: 'same-origin',
        headers,
      });
      if (isMissingApiBackendResponse(res)) {
        isStaticHostRef.current = true;
        return await loadFromRemoteClient();
      }
      if (res.status >= 500 || (res.status === 401 && isServerlessNoDbHostRef.current)) {
        return await loadFromRemoteClient();
      }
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

  // Detect runtime environment (static host vs serverless Pages vs Express) without nagging re-auth prompts
  useEffect(() => {
    if (auth.status === 'unauthenticated' || isStaticHostRef.current) {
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
          if (isMissingApiBackendResponse(res)) {
            isStaticHostRef.current = true;
            return;
          }
          if (!cancelled && res.ok) {
            const data = (await res.json().catch(() => ({}))) as {
              sessionToken?: string;
              persistentWorkspace?: boolean;
            };
            if (data.persistentWorkspace === false) {
              isServerlessNoDbHostRef.current = true;
            }
            if (data.sessionToken) {
              setSessionToken(data.sessionToken);
            }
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
        if (cancelled) return;
        if (isMissingApiBackendResponse(res)) {
          isStaticHostRef.current = true;
          return;
        }
        if (!res.ok) return;
        const data = (await res.json().catch(() => ({}))) as {
          persistentWorkspace?: boolean;
        };
        if (data.persistentWorkspace === false) {
          isServerlessNoDbHostRef.current = true;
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

      const completeStaticLogin = async (): Promise<{ ok: boolean; error?: string }> => {
        const result = await verifyAppLoginRemoteClient(username, password);
        if (!result.ok) {
          return {
            ok: false,
            error:
              result.error ||
              'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.',
          };
        }
        const verifiedName = result.username || username;
        clearUpdateNoticeFlag();
        setUpdateReauthNotice(false);
        setSessionToken(null);
        persistSession('authenticated', verifiedName, rememberMe);
        setAuth({
          status: 'authenticated',
          username: verifiedName,
          remembered: rememberMe,
        });
        return { ok: true };
      };

      try {
        if (isStaticHostRef.current) {
          return await completeStaticLogin();
        }

        const res = await fetch('/api/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify({ username, password, rememberMe }),
        });

        if (isMissingApiBackendResponse(res) || res.status >= 500) {
          if (isMissingApiBackendResponse(res)) {
            isStaticHostRef.current = true;
          }
          return await completeStaticLogin();
        }

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          username?: string;
          sessionToken?: string;
          persistentWorkspace?: boolean;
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

        if (data.persistentWorkspace === false) {
          isServerlessNoDbHostRef.current = true;
        }
        const verifiedName = data.username || username;
        clearUpdateNoticeFlag();
        setUpdateReauthNotice(false);
        setSessionToken(data.sessionToken || null);
        persistSession('authenticated', verifiedName, rememberMe);
        setAuth({
          status: 'authenticated',
          username: verifiedName,
          remembered: rememberMe,
        });
        return { ok: true };
      } catch {
        return await completeStaticLogin();
      }
    },
    [persistSession]
  );

  const verifyManagerPin = useCallback(
    async (pin: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        if (isStaticHostRef.current) {
          return await verifyManagerPinRemoteClient(pin);
        }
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
        if (isMissingApiBackendResponse(res)) {
          isStaticHostRef.current = true;
          return await verifyManagerPinRemoteClient(pin);
        }
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          persistentWorkspace?: boolean;
          error?: string;
        };
        if (data.persistentWorkspace === false) {
          isServerlessNoDbHostRef.current = true;
        }
        if (
          res.status >= 500 ||
          (res.status === 401 &&
            isServerlessNoDbHostRef.current &&
            data.error?.includes('انتهت الجلسة'))
        ) {
          return await verifyManagerPinRemoteClient(pin);
        }
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error || 'كلمة السر غير صحيحة — لا يمكن الدخول إلى خاص المدير.',
          };
        }
        return { ok: true };
      } catch {
        return await verifyManagerPinRemoteClient(pin);
      }
    },
    [sessionToken]
  );

  const verifyTemplatesPin = useCallback(
    async (pin: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        if (isStaticHostRef.current) {
          return await verifyTemplatesPinRemoteClient(pin);
        }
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
        if (isMissingApiBackendResponse(res)) {
          isStaticHostRef.current = true;
          return await verifyTemplatesPinRemoteClient(pin);
        }
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          persistentWorkspace?: boolean;
          error?: string;
        };
        if (data.persistentWorkspace === false) {
          isServerlessNoDbHostRef.current = true;
        }
        if (
          res.status >= 500 ||
          (res.status === 401 &&
            isServerlessNoDbHostRef.current &&
            data.error?.includes('انتهت الجلسة'))
        ) {
          return await verifyTemplatesPinRemoteClient(pin);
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
        return await verifyTemplatesPinRemoteClient(pin);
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
        if (isStaticHostRef.current) {
          return await verifyVaultStaffPasswordRemoteClient(staffName, password);
        }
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
        if (isMissingApiBackendResponse(res)) {
          isStaticHostRef.current = true;
          return await verifyVaultStaffPasswordRemoteClient(staffName, password);
        }
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          staffName?: string;
          persistentWorkspace?: boolean;
          error?: string;
        };
        if (data.persistentWorkspace === false) {
          isServerlessNoDbHostRef.current = true;
        }
        if (
          res.status >= 500 ||
          (res.status === 401 &&
            isServerlessNoDbHostRef.current &&
            data.error?.includes('انتهت الجلسة'))
        ) {
          return await verifyVaultStaffPasswordRemoteClient(staffName, password);
        }
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error || `كلمة المرور الخاصة بـ "${staffName}" غير صحيحة.`,
          };
        }
        return { ok: true, staffName: data.staffName || staffName };
      } catch {
        return await verifyVaultStaffPasswordRemoteClient(staffName, password);
      }
    },
    [sessionToken]
  );

  const loginAsGuest = useCallback(async () => {
    clearUpdateNoticeFlag();
    setUpdateReauthNotice(false);
    setSessionToken(null);
    persistSession('guest', 'ضيف', false);
    setAuth({
      status: 'guest',
      username: 'ضيف',
      remembered: false,
    });
    if (isStaticHostRef.current) return;
    try {
      const res = await fetch('/api/auth/guest', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (isMissingApiBackendResponse(res)) {
        isStaticHostRef.current = true;
        return;
      }
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          sessionToken?: string;
          persistentWorkspace?: boolean;
        };
        if (data.persistentWorkspace === false) {
          isServerlessNoDbHostRef.current = true;
        }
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
    if (isStaticHostRef.current) return;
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
    updateReauthNotice,
    vaultStaffNames,
    fetchVaultStaffNames,
    verifyManagerPin,
    verifyTemplatesPin,
    verifyVaultPassword,
    login,
    loginAsGuest,
    logout,
  };
}
