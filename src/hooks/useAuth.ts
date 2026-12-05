import { useCallback, useEffect, useRef, useState } from 'react';
import { VAULT_SAVE_STAFF_NAMES } from '../utils/roomHelpers';
import {
  fetchVaultStaffNamesRemoteClient,
  isMissingApiBackendResponse,
  verifyManagerPinRemoteClient,
  verifyTemplatesPinRemoteClient,
  verifyVaultStaffPasswordRemoteClient,
} from '../utils/remoteAuthClient';

export type AuthStatus = 'authenticated';

const LEGACY_STORAGE_KEYS = [
  'sebal_auth_saved_v1',
  'sebal_auth_session_v1',
  'sebal_update_reauth_required',
];

function clearLegacyAuthKeys() {
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

export function useAuth() {
  // Direct entry into the main workspace without an app login screen
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [vaultStaffNames, setVaultStaffNames] = useState<string[]>([...VAULT_SAVE_STAFF_NAMES]);
  const isStaticHostRef = useRef(false);
  const isServerlessNoDbHostRef = useRef(false);

  useEffect(() => {
    clearLegacyAuthKeys();
  }, []);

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

  // Silently initialize backend session token/cookie for API & WS calls
  useEffect(() => {
    if (isStaticHostRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    let cancelled = false;
    const initDirectSession = async () => {
      try {
        const res = await fetch('/api/auth/direct', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (cancelled) return;
        if (isMissingApiBackendResponse(res)) {
          isStaticHostRef.current = true;
          return;
        }
        if (!res.ok) return;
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
      } catch {
        // Offline — keep working seamlessly with local storage
      }
    };

    void initDirectSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    void fetchVaultStaffNames();
  }, [sessionToken, fetchVaultStaffNames]);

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

  return {
    status: 'authenticated' as AuthStatus,
    username: 'SEBAL',
    remembered: true,
    isGuest: false,
    isAuthenticated: true,
    sessionToken,
    vaultStaffNames,
    fetchVaultStaffNames,
    verifyManagerPin,
    verifyTemplatesPin,
    verifyVaultPassword,
  };
}
