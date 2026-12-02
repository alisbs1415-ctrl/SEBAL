import type { AppState, ManagerSavedRecord } from '../types/hotel';

const IDB_NAME = 'sebal_durable_db';
const IDB_VERSION = 1;
const STORE_NAME = 'kv';
const KEY_APP_STATE = 'app_state_v1';
const KEY_DELETED_MANAGER_RECORDS = 'deleted_manager_records_v1';

export interface DurableSnapshotPayload {
  appState: Partial<AppState> | null;
  deletedManagerRecords: ManagerSavedRecord[];
}

function openDurableDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        try {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        } catch {
          // ignore upgrade errors
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(db: IDBDatabase, key: string): Promise<T | null> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPut(db: IDBDatabase, key: string, value: unknown): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveDurableAppState(state: AppState): Promise<void> {
  const db = await openDurableDb();
  if (!db) return;
  try {
    await idbPut(db, KEY_APP_STATE, state);
  } finally {
    try {
      db.close();
    } catch {
      // ignore
    }
  }
}

export async function saveDurableDeletedManagerRecords(
  records: ManagerSavedRecord[]
): Promise<void> {
  const db = await openDurableDb();
  if (!db) return;
  try {
    await idbPut(db, KEY_DELETED_MANAGER_RECORDS, records);
  } finally {
    try {
      db.close();
    } catch {
      // ignore
    }
  }
}

export async function loadDurableSnapshot(): Promise<DurableSnapshotPayload> {
  const db = await openDurableDb();
  if (!db) {
    return { appState: null, deletedManagerRecords: [] };
  }
  try {
    const [appState, deletedRecords] = await Promise.all([
      idbGet<Partial<AppState>>(db, KEY_APP_STATE),
      idbGet<ManagerSavedRecord[]>(db, KEY_DELETED_MANAGER_RECORDS),
    ]);
    return {
      appState: appState && typeof appState === 'object' ? appState : null,
      deletedManagerRecords: Array.isArray(deletedRecords) ? deletedRecords : [],
    };
  } finally {
    try {
      db.close();
    } catch {
      // ignore
    }
  }
}
