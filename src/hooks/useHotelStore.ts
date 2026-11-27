import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppState,
  Company,
  DenominationValue,
  RoomItem,
  RoomStatus,
  RoomType,
  UndoEntry,
} from '../types/hotel';
import { createEmptyVault, generateId, normalizeDigits } from '../utils/roomHelpers';

const STORAGE_KEY = 'hotel_ops_state_v1';
const HISTORY_KEY = 'hotel_ops_history_v1';
const INIT_KEY = 'hotel_ops_initialized_v1';
const DIRTY_SYNC_KEY = 'hotel_ops_dirty_sync_v1';
const MAX_HISTORY = 20;

export interface UseHotelStoreOptions {
  isAuthenticated?: boolean;
  isGuest?: boolean;
  sessionToken?: string | null;
  onServerAuthRequired?: () => void;
}

function createInitialSeedState(): AppState {
  const now = Date.now();
  const saadId = 'comp_saad';

  const companies: Company[] = [{ id: saadId, name: 'سعد', createdAt: now - 3600000 }];

  const makeRoom = (
    number: string,
    type: RoomType,
    status: RoomStatus,
    companyId?: string,
    offset = 0
  ): RoomItem => ({
    id: generateId('rm'),
    number,
    type,
    status,
    companyId,
    createdAt: now - offset,
    updatedAt: now - offset,
  });

  const rooms: RoomItem[] = [
    makeRoom('101', '3', 'distributed', saadId, 9000),
    makeRoom('102', '3', 'distributed', saadId, 8900),
    makeRoom('105', '3', 'distributed', saadId, 8800),
    makeRoom('201', '4', 'distributed', saadId, 8700),
    makeRoom('202', '4', 'distributed', saadId, 8600),
    makeRoom('204', '4', 'distributed', saadId, 8500),
    makeRoom('208', '4', 'distributed', saadId, 8400),
    makeRoom('301', '5', 'distributed', saadId, 8300),
    makeRoom('303', '5', 'distributed', saadId, 8200),
    makeRoom('401', '6', 'distributed', saadId, 8100),
    makeRoom('402', '6', 'distributed', saadId, 8000),

    makeRoom('103', '3', 'available', undefined, 5000),
    makeRoom('104', '3', 'available', undefined, 4900),
    makeRoom('203', '4', 'available', undefined, 4800),
    makeRoom('205', '4', 'available', undefined, 4700),
    makeRoom('206', '4', 'available', undefined, 4600),
    makeRoom('302', '5', 'available', undefined, 4500),
    makeRoom('403', '6', 'available', undefined, 4400),

    makeRoom('109', '3', 'departed', undefined, 2000),
    makeRoom('209', '4', 'departed', undefined, 1900),
  ];

  return {
    rooms,
    companies,
    vault: createEmptyVault(),
    settings: {
      operatorName: 'ali',
    },
  };
}

function loadStateFromStorage(): AppState {
  try {
    const initialized = localStorage.getItem(INIT_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!initialized || !raw) {
      const seed = createInitialSeedState();
      localStorage.setItem(INIT_KEY, '1');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
      companies: Array.isArray(parsed.companies) ? parsed.companies : [],
      vault: { ...createEmptyVault(), ...(parsed.vault || {}) },
      settings: {
        operatorName: parsed.settings?.operatorName?.trim() || 'ali',
      },
    };
  } catch {
    return createInitialSeedState();
  }
}

function loadHistoryFromStorage(): UndoEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is UndoEntry =>
          Boolean(entry) &&
          typeof entry.id === 'string' &&
          typeof entry.label === 'string' &&
          typeof entry.timestamp === 'number' &&
          Boolean(entry.snapshot) &&
          Array.isArray(entry.snapshot.rooms)
      )
      .slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

function persistStoreToStorage(current: AppState, history: UndoEntry[]) {
  try {
    localStorage.setItem(INIT_KEY, '1');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
  } catch (err) {
    console.error('Failed to persist state:', err);
  }
}

function markDirtySync(dirty: boolean) {
  try {
    if (dirty) {
      localStorage.setItem(DIRTY_SYNC_KEY, '1');
    } else {
      localStorage.removeItem(DIRTY_SYNC_KEY);
    }
  } catch {
    // ignore
  }
}

function hasDirtySync(): boolean {
  try {
    return localStorage.getItem(DIRTY_SYNC_KEY) === '1';
  } catch {
    return false;
  }
}

function mergeOfflineWorkspace(serverState: AppState, localState: AppState): AppState {
  // Union companies by id / lowercase name
  const companyMap = new Map<string, Company>();
  for (const c of serverState.companies) {
    companyMap.set(c.id, c);
  }
  for (const c of localState.companies) {
    if (!companyMap.has(c.id)) {
      const sameName = Array.from(companyMap.values()).find(
        (sc) => sc.name.trim().toLowerCase() === c.name.trim().toLowerCase()
      );
      if (!sameName) {
        companyMap.set(c.id, c);
      }
    }
  }

  // Merge rooms by normalized room number preferring latest updatedAt
  const roomByNum = new Map<string, RoomItem>();
  for (const r of serverState.rooms) {
    roomByNum.set(r.number.toUpperCase(), r);
  }
  for (const r of localState.rooms) {
    const key = r.number.toUpperCase();
    const existing = roomByNum.get(key);
    if (!existing || r.updatedAt > existing.updatedAt) {
      roomByNum.set(key, r);
    }
  }

  return {
    rooms: Array.from(roomByNum.values()),
    companies: Array.from(companyMap.values()),
    vault: localState.vault,
    settings: localState.settings,
  };
}

function pushUndo(history: UndoEntry[], label: string, snapshot: AppState): UndoEntry[] {
  const entry: UndoEntry = {
    id: generateId('undo'),
    label,
    timestamp: Date.now(),
    snapshot,
  };
  return [entry, ...history].slice(0, MAX_HISTORY);
}

export function useHotelStore(options: UseHotelStoreOptions = {}) {
  const {
    isAuthenticated = false,
    isGuest = false,
    sessionToken = null,
    onServerAuthRequired,
  } = options;

  const [store, setStore] = useState<{ current: AppState; history: UndoEntry[] }>(() => ({
    current: loadStateFromStorage(),
    history: loadHistoryFromStorage(),
  }));
  const storeRef = useRef(store);
  storeRef.current = store;

  const clientIdRef = useRef<string>(generateId('cli'));
  const didMountRef = useRef(false);
  const isRemoteApplyRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const syncTimerRef = useRef<number | null>(null);

  const pushWorkspaceToServer = useCallback(
    async (nextState: AppState, nextHistory: UndoEntry[]) => {
      if (!isAuthenticated || isGuest) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        markDirtySync(true);
        return;
      }

      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(
            JSON.stringify({
              type: 'workspace:sync',
              clientId: clientIdRef.current,
              state: nextState,
              history: nextHistory,
            })
          );
          markDirtySync(false);
          return;
        } catch {
          // fall through to HTTP PUT
        }
      }

      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/workspace', {
          method: 'PUT',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({
            state: nextState,
            history: nextHistory,
            senderId: clientIdRef.current,
          }),
        });
        if (res.status === 401) {
          onServerAuthRequired?.();
          markDirtySync(true);
          return;
        }
        if (res.ok) {
          markDirtySync(false);
        } else {
          markDirtySync(true);
        }
      } catch {
        markDirtySync(true);
      }
    },
    [isAuthenticated, isGuest, sessionToken, onServerAuthRequired]
  );

  // Persist locally on every change and emit sync for local edits
  useEffect(() => {
    persistStoreToStorage(store.current, store.history);

    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    if (isRemoteApplyRef.current) {
      isRemoteApplyRef.current = false;
      return;
    }

    if (!isAuthenticated || isGuest) return;
    markDirtySync(true);

    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      void pushWorkspaceToServer(storeRef.current.current, storeRef.current.history);
    }, 120);
  }, [store, isAuthenticated, isGuest, pushWorkspaceToServer]);

  // Flush local storage before page closes/hides
  useEffect(() => {
    const flushNow = () => {
      persistStoreToStorage(storeRef.current.current, storeRef.current.history);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushNow();
      }
    };
    window.addEventListener('pagehide', flushNow);
    window.addEventListener('beforeunload', flushNow);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      window.removeEventListener('beforeunload', flushNow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Connect WebSocket for live multi-device synchronization
  useEffect(() => {
    if (!isAuthenticated) return;

    let disposed = false;
    let reconnectTimer: number | null = null;
    let attempt = 0;

    const applyIncomingSnapshot = (
      serverState: AppState,
      serverHistory: UndoEntry[],
      isInitial: boolean
    ) => {
      if (isInitial && !isGuest && hasDirtySync()) {
        const mergedState = mergeOfflineWorkspace(serverState, storeRef.current.current);
        const mergedHistory =
          storeRef.current.history.length > 0 ? storeRef.current.history : serverHistory;
        isRemoteApplyRef.current = true;
        setStore({ current: mergedState, history: mergedHistory });
        void pushWorkspaceToServer(mergedState, mergedHistory);
        return;
      }

      isRemoteApplyRef.current = true;
      const normalizedState: AppState = {
        rooms: Array.isArray(serverState.rooms) ? serverState.rooms : [],
        companies: Array.isArray(serverState.companies) ? serverState.companies : [],
        vault: { ...createEmptyVault(), ...(serverState.vault || {}) },
        settings: {
          operatorName: serverState.settings?.operatorName?.trim() || 'ali',
        },
      };
      const normalizedHistory = Array.isArray(serverHistory)
        ? serverHistory.slice(0, MAX_HISTORY)
        : [];
      persistStoreToStorage(normalizedState, normalizedHistory);
      markDirtySync(false);
      setStore({
        current: normalizedState,
        history: normalizedHistory,
      });
    };

    const fetchInitialHttp = async () => {
      try {
        const headers: Record<string, string> = {};
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/workspace', {
          credentials: 'same-origin',
          headers,
        });
        if (res.status === 401) {
          onServerAuthRequired?.();
          return;
        }
        if (!res.ok || disposed) return;
        const data = (await res.json()) as { state?: AppState; history?: UndoEntry[] };
        if (data.state && !disposed) {
          applyIncomingSnapshot(data.state, data.history || [], true);
        }
      } catch {
        // offline
      }
    };

    const connectWs = () => {
      if (disposed) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return;
      }

      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/sync`);
      wsRef.current = ws;

      ws.onopen = () => {
        attempt = 0;
        if (sessionToken) {
          ws.send(
            JSON.stringify({
              type: 'auth',
              token: sessionToken,
              clientId: clientIdRef.current,
            })
          );
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            state?: AppState;
            history?: UndoEntry[];
            senderId?: string;
          };
          if (msg.type === 'workspace:init' && msg.state) {
            applyIncomingSnapshot(msg.state, msg.history || [], true);
          } else if (
            msg.type === 'workspace:updated' &&
            msg.state &&
            msg.senderId !== clientIdRef.current
          ) {
            applyIncomingSnapshot(msg.state, msg.history || [], false);
          } else if (msg.type === 'workspace:ack') {
            markDirtySync(false);
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = (ev) => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (disposed) return;
        if (ev.code === 4001) {
          onServerAuthRequired?.();
          return;
        }
        attempt += 1;
        const delay = Math.min(5000, 1000 * attempt);
        reconnectTimer = window.setTimeout(connectWs, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    void fetchInitialHttp();
    connectWs();

    const handleOnline = () => {
      void fetchInitialHttp();
      if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {
        connectWs();
      }
    };
    window.addEventListener('online', handleOnline);

    return () => {
      disposed = true;
      window.removeEventListener('online', handleOnline);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [isAuthenticated, isGuest, sessionToken, onServerAuthRequired, pushWorkspaceToServer]);

  const undoAction = useCallback((entryId?: string): string | null => {
    let restoredLabel: string | null = null;
    setStore((prev) => {
      if (prev.history.length === 0) return prev;
      const idx = entryId
        ? prev.history.findIndex((h) => h.id === entryId)
        : 0;
      if (idx < 0) return prev;
      const target = prev.history[idx];
      restoredLabel = target.label;
      return {
        current: target.snapshot,
        history: prev.history.slice(idx + 1),
      };
    });
    return restoredLabel;
  }, []);

  const setVaultCount = useCallback((denomination: DenominationValue, count: number) => {
    const safeCount = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
    setStore((prev) => ({
      ...prev,
      current: {
        ...prev.current,
        vault: {
          ...prev.current.vault,
          [denomination]: safeCount,
        },
      },
    }));
  }, []);

  const clearVault = useCallback(() => {
    setStore((prev) => ({
      history: pushUndo(prev.history, 'مسح جدول الخزنة بالكامل', prev.current),
      current: {
        ...prev.current,
        vault: createEmptyVault(),
      },
    }));
  }, []);

  const addRooms = useCallback(
    (
      rawNumbers: string[],
      type: RoomType,
      targetStatus: RoomStatus,
      companyId?: string
    ): { addedCount: number; skippedNumbers: string[] } => {
      const now = Date.now();
      const cleaned = rawNumbers
        .map((n) => normalizeDigits(n).trim().toUpperCase())
        .filter((n) => n.length > 0);

      const uniqueInput = Array.from(new Set(cleaned));
      let addedCount = 0;
      const skippedNumbers: string[] = [];

      setStore((prev) => {
        const existingSet = new Set(prev.current.rooms.map((r) => r.number.toUpperCase()));
        const newRooms: RoomItem[] = [];

        for (const num of uniqueInput) {
          if (existingSet.has(num)) {
            skippedNumbers.push(num);
            continue;
          }
          existingSet.add(num);
          addedCount += 1;
          newRooms.push({
            id: generateId('rm'),
            number: num,
            type,
            status: targetStatus,
            companyId: targetStatus === 'distributed' ? companyId : undefined,
            createdAt: now,
            updatedAt: now,
          });
        }

        if (newRooms.length === 0) return prev;
        return {
          history: pushUndo(
            prev.history,
            `إضافة ${newRooms.length} ${newRooms.length === 1 ? 'غرفة' : 'غرف'}`,
            prev.current
          ),
          current: {
            ...prev.current,
            rooms: [...prev.current.rooms, ...newRooms],
          },
        };
      });

      return { addedCount, skippedNumbers };
    },
    []
  );

  const addBatchExtractedRooms = useCallback(
    (
      entries: Array<{ number: string; type: RoomType }>,
      targetStatus: RoomStatus,
      companyId?: string
    ): { addedCount: number; skippedNumbers: string[] } => {
      const now = Date.now();
      let addedCount = 0;
      const skippedNumbers: string[] = [];

      setStore((prev) => {
        const existingSet = new Set(prev.current.rooms.map((r) => r.number.toUpperCase()));
        const newRooms: RoomItem[] = [];

        for (const entry of entries) {
          const cleanNum = normalizeDigits(entry.number).trim().toUpperCase();
          if (!cleanNum) continue;
          if (existingSet.has(cleanNum)) {
            skippedNumbers.push(cleanNum);
            continue;
          }
          existingSet.add(cleanNum);
          addedCount += 1;
          newRooms.push({
            id: generateId('rm'),
            number: cleanNum,
            type: entry.type,
            status: targetStatus,
            companyId: targetStatus === 'distributed' ? companyId : undefined,
            createdAt: now,
            updatedAt: now,
          });
        }

        if (newRooms.length === 0) return prev;
        return {
          history: pushUndo(
            prev.history,
            `استيراد ${newRooms.length} غرفة من صورة`,
            prev.current
          ),
          current: {
            ...prev.current,
            rooms: [...prev.current.rooms, ...newRooms],
          },
        };
      });

      return { addedCount, skippedNumbers };
    },
    []
  );

  const updateRoom = useCallback(
    (
      roomId: string,
      patch: Partial<Pick<RoomItem, 'number' | 'type' | 'status' | 'companyId'>>
    ): { ok: boolean; error?: string } => {
      let result: { ok: boolean; error?: string } = { ok: true };
      setStore((prev) => {
        const target = prev.current.rooms.find((r) => r.id === roomId);
        if (!target) {
          result = { ok: false, error: 'الغرفة غير موجودة.' };
          return prev;
        }
        const nextNum =
          patch.number !== undefined
            ? normalizeDigits(patch.number).trim().toUpperCase()
            : target.number;
        if (!nextNum) {
          result = { ok: false, error: 'رقم الغرفة لا يمكن أن يكون فارغاً.' };
          return prev;
        }
        const duplicate = prev.current.rooms.find(
          (r) => r.id !== roomId && r.number.toUpperCase() === nextNum
        );
        if (duplicate) {
          result = { ok: false, error: `رقم الغرفة ${nextNum} مسجل بالفعل.` };
          return prev;
        }

        const nextStatus = patch.status ?? target.status;
        const nextCompanyId =
          nextStatus === 'distributed' ? patch.companyId ?? target.companyId : undefined;

        return {
          history: pushUndo(prev.history, `تعديل الغرفة ${target.number}`, prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms.map((r) =>
              r.id === roomId
                ? {
                    ...r,
                    number: nextNum,
                    type: patch.type ?? r.type,
                    status: nextStatus,
                    companyId: nextCompanyId,
                    updatedAt: Date.now(),
                  }
                : r
            ),
          },
        };
      });
      return result;
    },
    []
  );

  const deleteRoom = useCallback((roomId: string) => {
    setStore((prev) => {
      const target = prev.current.rooms.find((r) => r.id === roomId);
      if (!target) return prev;
      return {
        history: pushUndo(prev.history, `حذف الغرفة ${target.number}`, prev.current),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.filter((r) => r.id !== roomId),
        },
      };
    });
  }, []);

  const moveRooms = useCallback(
    (roomIds: string[], targetStatus: RoomStatus, companyId?: string) => {
      const idSet = new Set(roomIds);
      const now = Date.now();
      setStore((prev) => {
        if (idSet.size === 0) return prev;
        const destLabel =
          targetStatus === 'available'
            ? 'المتاح'
            : targetStatus === 'departed'
              ? 'غير جاهزة'
              : prev.current.companies.find((c) => c.id === companyId)?.name || 'شركة';
        return {
          history: pushUndo(prev.history, `نقل ${idSet.size} غرفة إلى ${destLabel}`, prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms.map((r) =>
              idSet.has(r.id)
                ? {
                    ...r,
                    status: targetStatus,
                    companyId: targetStatus === 'distributed' ? companyId : undefined,
                    updatedAt: now,
                  }
                : r
            ),
          },
        };
      });
    },
    []
  );

  const toggleRoomsKey = useCallback((roomIds: string[]): boolean => {
    const idSet = new Set(roomIds);
    let nextHasKey = true;
    const now = Date.now();
    setStore((prev) => {
      const targetRooms = prev.current.rooms.filter((r) => idSet.has(r.id));
      if (targetRooms.length === 0) return prev;
      const allAlreadyHaveKey = targetRooms.every((r) => Boolean(r.hasKey));
      nextHasKey = !allAlreadyHaveKey;
      return {
        history: pushUndo(
          prev.history,
          `${nextHasKey ? 'إضافة علامة المفتاح' : 'إزالة علامة المفتاح'} لـ ${targetRooms.length} غرف`,
          prev.current
        ),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.map((r) =>
            idSet.has(r.id) ? { ...r, hasKey: nextHasKey, updatedAt: now } : r
          ),
        },
      };
    });
    return nextHasKey;
  }, []);

  const addCompany = useCallback((name: string): Company | null => {
    const cleanName = name.trim();
    if (!cleanName) return null;
    let created: Company | null = null;
    setStore((prev) => {
      const existing = prev.current.companies.find(
        (c) => c.name.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) {
        created = existing;
        return prev;
      }
      const company: Company = {
        id: generateId('comp'),
        name: cleanName,
        createdAt: Date.now(),
      };
      created = company;
      return {
        history: pushUndo(prev.history, `إضافة شركة "${cleanName}"`, prev.current),
        current: {
          ...prev.current,
          companies: [...prev.current.companies, company],
        },
      };
    });
    return created;
  }, []);

  const renameCompany = useCallback((companyId: string, newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    setStore((prev) => ({
      history: pushUndo(prev.history, `تعديل اسم شركة إلى "${clean}"`, prev.current),
      current: {
        ...prev.current,
        companies: prev.current.companies.map((c) =>
          c.id === companyId ? { ...c, name: clean } : c
        ),
      },
    }));
  }, []);

  const deleteCompany = useCallback((companyId: string) => {
    const now = Date.now();
    setStore((prev) => {
      const target = prev.current.companies.find((c) => c.id === companyId);
      return {
        history: pushUndo(
          prev.history,
          `حذف "${target?.name || 'شركة'}" وإرجاع غرفها للمتاح`,
          prev.current
        ),
        current: {
          ...prev.current,
          companies: prev.current.companies.filter((c) => c.id !== companyId),
          rooms: prev.current.rooms.map((r) =>
            r.status === 'distributed' && r.companyId === companyId
              ? { ...r, status: 'available', companyId: undefined, updatedAt: now }
              : r
          ),
        },
      };
    });
  }, []);

  const deleteCompanyPermanently = useCallback((companyId: string) => {
    setStore((prev) => {
      const target = prev.current.companies.find((c) => c.id === companyId);
      return {
        history: pushUndo(
          prev.history,
          `حذف نهائي لشركة "${target?.name || 'شركة'}"`,
          prev.current
        ),
        current: {
          ...prev.current,
          companies: prev.current.companies.filter((c) => c.id !== companyId),
          rooms: prev.current.rooms.filter(
            (r) => !(r.status === 'distributed' && r.companyId === companyId)
          ),
        },
      };
    });
  }, []);

  const clearTable = useCallback((target: 'available' | 'departed' | string) => {
    setStore((prev) => {
      if (target === 'available') {
        return {
          history: pushUndo(prev.history, 'إفراغ جدول الغرف المتاحة', prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms.filter((r) => r.status !== 'available'),
          },
        };
      }
      if (target === 'departed') {
        return {
          history: pushUndo(prev.history, 'إفراغ جدول الغرف المغادرة', prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms.filter((r) => r.status !== 'departed'),
          },
        };
      }
      const compName =
        prev.current.companies.find((c) => c.id === target)?.name || 'الشركة';
      const now = Date.now();
      return {
        history: pushUndo(prev.history, `إفراغ جدول "${compName}"`, prev.current),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.map((r) =>
            r.status === 'distributed' && r.companyId === target
              ? { ...r, status: 'available', companyId: undefined, updatedAt: now }
              : r
          ),
        },
      };
    });
  }, []);

  const resetDistributions = useCallback(() => {
    const now = Date.now();
    setStore((prev) => ({
      history: pushUndo(prev.history, 'مسح التوزيعات', prev.current),
      current: {
        ...prev.current,
        companies: [],
        rooms: prev.current.rooms.map((r) =>
          r.status === 'distributed'
            ? { ...r, status: 'available', companyId: undefined, updatedAt: now }
            : r
        ),
      },
    }));
  }, []);

  const resetAvailable = useCallback(() => {
    setStore((prev) => ({
      history: pushUndo(prev.history, 'مسح الغرف المتاحة', prev.current),
      current: {
        ...prev.current,
        rooms: prev.current.rooms.filter((r) => r.status !== 'available'),
      },
    }));
  }, []);

  const resetDeparted = useCallback(() => {
    setStore((prev) => ({
      history: pushUndo(prev.history, 'مسح الغرف المغادرة', prev.current),
      current: {
        ...prev.current,
        rooms: prev.current.rooms.filter((r) => r.status !== 'departed'),
      },
    }));
  }, []);

  const resetAll = useCallback(() => {
    setStore((prev) => ({
      history: pushUndo(prev.history, 'إعادة تعيين كامل', prev.current),
      current: {
        rooms: [],
        companies: [],
        vault: createEmptyVault(),
        settings: prev.current.settings,
      },
    }));
  }, []);

  const setOperatorName = useCallback((name: string) => {
    setStore((prev) => ({
      ...prev,
      current: {
        ...prev.current,
        settings: {
          ...prev.current.settings,
          operatorName: name.trim() || 'ali',
        },
      },
    }));
  }, []);

  const importJsonBackup = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.rooms)) {
        return { ok: false, error: 'صيغة ملف النسخة الاحتياطية غير صالحة.' };
      }
      setStore((prev) => ({
        history: pushUndo(prev.history, 'استعادة نسخة احتياطية JSON', prev.current),
        current: {
          rooms: parsed.rooms!,
          companies: Array.isArray(parsed.companies) ? parsed.companies : [],
          vault: { ...createEmptyVault(), ...(parsed.vault || {}) },
          settings: {
            operatorName: parsed.settings?.operatorName?.trim() || 'ali',
          },
        },
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذر قراءة ملف JSON. تأكد من سلامة الملف.' };
    }
  }, []);

  return {
    state: store.current,
    history: store.history,
    undoAction,
    setVaultCount,
    clearVault,
    addRooms,
    addBatchExtractedRooms,
    updateRoom,
    deleteRoom,
    moveRooms,
    toggleRoomsKey,
    addCompany,
    renameCompany,
    deleteCompany,
    deleteCompanyPermanently,
    clearTable,
    resetDistributions,
    resetAvailable,
    resetDeparted,
    resetAll,
    setOperatorName,
    importJsonBackup,
  };
}
