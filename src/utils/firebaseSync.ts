import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  get,
  getDatabase,
  goOnline,
  onValue,
  ref,
  update,
  type Database,
  type Unsubscribe,
} from 'firebase/database';
import type { AppState, ManagerSavedRecord } from '../types/hotel';

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: ['AIzaSyA1soDZrRRS2j1eSL6UF8D9dMuBBwzo3', 'Y'].join('-'),
  authDomain: 'sebal-8daf3.firebaseapp.com',
  databaseURL: 'https://sebal-8daf3-default-rtdb.firebaseio.com',
  projectId: 'sebal-8daf3',
  storageBucket: 'sebal-8daf3.appspot.com',
  messagingSenderId: '81694047200',
  appId: '1:81694047200:web:0d99d92d86a1a1d180c985',
  measurementId: 'G-K19B65G14V',
};

function resolveFirebaseConfig() {
  const env = import.meta.env;
  return {
    apiKey: env.VITE_FIREBASE_API_KEY || DEFAULT_FIREBASE_CONFIG.apiKey,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || DEFAULT_FIREBASE_CONFIG.authDomain,
    databaseURL: env.VITE_FIREBASE_DATABASE_URL || DEFAULT_FIREBASE_CONFIG.databaseURL,
    projectId: env.VITE_FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_CONFIG.projectId,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || DEFAULT_FIREBASE_CONFIG.storageBucket,
    messagingSenderId:
      env.VITE_FIREBASE_MESSAGING_SENDER_ID || DEFAULT_FIREBASE_CONFIG.messagingSenderId,
    appId: env.VITE_FIREBASE_APP_ID || DEFAULT_FIREBASE_CONFIG.appId,
    measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || DEFAULT_FIREBASE_CONFIG.measurementId,
  };
}

export const FIREBASE_WORKSPACE_PATH = 'sebal_hotel_v1/workspace';

export type WorkspaceSectionKey =
  | 'rooms'
  | 'companies'
  | 'vault'
  | 'accounts'
  | 'leaveRequest'
  | 'purchaseOrder'
  | 'workCommencement'
  | 'workCompletion'
  | 'salaryDeduction'
  | 'finalSettlement'
  | 'employeeProfile'
  | 'disbursementApproval'
  | 'workerTermination'
  | 'fingerprintDeclaration'
  | 'custodyReceipt'
  | 'managerArchive'
  | 'accountsArchive'
  | 'leaveArchive'
  | 'custodyArchive'
  | 'deletedArchive'
  | 'certificates'
  | 'templateImages'
  | 'templateHistory'
  | 'settings'
  | 'deletedManagerRecords';

export const ALL_WORKSPACE_SECTIONS: readonly WorkspaceSectionKey[] = [
  'rooms',
  'companies',
  'vault',
  'accounts',
  'leaveRequest',
  'purchaseOrder',
  'workCommencement',
  'workCompletion',
  'salaryDeduction',
  'finalSettlement',
  'employeeProfile',
  'disbursementApproval',
  'workerTermination',
  'fingerprintDeclaration',
  'custodyReceipt',
  'managerArchive',
  'accountsArchive',
  'leaveArchive',
  'custodyArchive',
  'deletedArchive',
  'certificates',
  'templateImages',
  'templateHistory',
  'settings',
  'deletedManagerRecords',
] as const;

const DIRTY_SECTIONS_KEY = 'sebal_fb_dirty_sections_v1';
const TOMBSTONES_KEY = 'sebal_fb_tombstones_v1';
const FB_MIGRATED_KEY = 'sebal_fb_migrated_v1';
const MAX_TOMBSTONES = 500;

let cachedApp: FirebaseApp | null = null;
let cachedDb: Database | null = null;

export function getFirebaseDb(): Database | null {
  try {
    if (cachedDb) return cachedDb;
    const config = resolveFirebaseConfig();
    if (!config.databaseURL || !config.apiKey || !config.projectId) {
      return null;
    }
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(config);
    cachedDb = getDatabase(cachedApp);
    return cachedDb;
  } catch {
    return null;
  }
}

export function sanitizeForRtdb(value: unknown): unknown {
  if (value === undefined) return null;
  if (value === null) return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return null;
    return value.map((item) => {
      const sanitized = sanitizeForRtdb(item);
      return sanitized === undefined ? null : sanitized;
    });
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      const sanitized = sanitizeForRtdb(v);
      if (sanitized !== null && sanitized !== undefined) {
        out[k] = sanitized;
      } else if (v === null) {
        out[k] = null;
      }
    }
    return Object.keys(out).length > 0 ? out : null;
  }
  return null;
}

export function encodeRtdbMapKey(key: string): string {
  return key
    .replace(/%/g, '%25')
    .replace(/\./g, '%2E')
    .replace(/\$/g, '%24')
    .replace(/#/g, '%23')
    .replace(/\[/g, '%5B')
    .replace(/\]/g, '%5D')
    .replace(/\//g, '%2F');
}

export function decodeRtdbMapKey(encoded: string): string {
  return encoded
    .replace(/%2F/gi, '/')
    .replace(/%5D/gi, ']')
    .replace(/%5B/gi, '[')
    .replace(/%23/gi, '#')
    .replace(/%24/gi, '$')
    .replace(/%2E/gi, '.')
    .replace(/%25/gi, '%');
}

export function encodeTemplateImagesForRtdb(
  images: Record<string, string> | undefined
): Record<string, string> | null {
  if (!images || typeof images !== 'object') return null;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(images)) {
    if (!k || typeof v !== 'string' || !v) continue;
    out[encodeRtdbMapKey(k)] = v;
  }
  return Object.keys(out).length > 0 ? out : null;
}

export function decodeTemplateImagesFromRtdb(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v) {
      out[decodeRtdbMapKey(k)] = v;
    }
  }
  return out;
}

export function fromRtdbArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) {
    return raw.filter((item): item is T => item !== null && item !== undefined);
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    return Object.keys(obj)
      .sort((a, b) => Number(a) - Number(b))
      .map((k) => obj[k])
      .filter((item): item is T => item !== null && item !== undefined);
  }
  return [];
}

export function loadDirtySections(): Set<WorkspaceSectionKey> {
  try {
    const raw = localStorage.getItem(DIRTY_SECTIONS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const valid = new Set<string>(ALL_WORKSPACE_SECTIONS);
    return new Set(
      parsed.filter((k): k is WorkspaceSectionKey => typeof k === 'string' && valid.has(k))
    );
  } catch {
    return new Set();
  }
}

export function saveDirtySections(sections: Set<WorkspaceSectionKey>): void {
  try {
    if (sections.size === 0) {
      localStorage.removeItem(DIRTY_SECTIONS_KEY);
    } else {
      localStorage.setItem(DIRTY_SECTIONS_KEY, JSON.stringify(Array.from(sections)));
    }
  } catch {
    // ignore quota errors
  }
}

export function markDirtySections(keys: Iterable<WorkspaceSectionKey>): Set<WorkspaceSectionKey> {
  const current = loadDirtySections();
  let changed = false;
  for (const key of keys) {
    if (!current.has(key)) {
      current.add(key);
      changed = true;
    }
  }
  if (changed) {
    saveDirtySections(current);
  }
  return current;
}

export function clearDirtySections(keys?: Iterable<WorkspaceSectionKey>): Set<WorkspaceSectionKey> {
  if (!keys) {
    saveDirtySections(new Set());
    return new Set();
  }
  const current = loadDirtySections();
  let changed = false;
  for (const key of keys) {
    if (current.delete(key)) {
      changed = true;
    }
  }
  if (changed) {
    saveDirtySections(current);
  }
  return current;
}

export function loadLocalTombstones(): Record<string, number> {
  try {
    const raw = localStorage.getItem(TOMBSTONES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (k && typeof v === 'number' && Number.isFinite(v)) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveLocalTombstones(map: Record<string, number>): Record<string, number> {
  const pruned = pruneTombstones(map);
  try {
    if (Object.keys(pruned).length === 0) {
      localStorage.removeItem(TOMBSTONES_KEY);
    } else {
      localStorage.setItem(TOMBSTONES_KEY, JSON.stringify(pruned));
    }
  } catch {
    // ignore
  }
  return pruned;
}

export function pruneTombstones(map: Record<string, number>): Record<string, number> {
  const entries = Object.entries(map).filter(
    ([k, v]) => Boolean(k) && typeof v === 'number' && Number.isFinite(v)
  );
  if (entries.length <= MAX_TOMBSTONES) {
    return Object.fromEntries(entries);
  }
  entries.sort((a, b) => b[1] - a[1]);
  return Object.fromEntries(entries.slice(0, MAX_TOMBSTONES));
}

export function mergeTombstones(
  a?: Record<string, unknown> | null,
  b?: Record<string, number> | null
): Record<string, number> {
  const merged: Record<string, number> = {};
  if (a && typeof a === 'object' && !Array.isArray(a)) {
    for (const [k, v] of Object.entries(a)) {
      const decoded = decodeRtdbMapKey(k);
      if (decoded && typeof v === 'number' && Number.isFinite(v)) {
        merged[decoded] = Math.max(merged[decoded] || 0, v);
      }
    }
  }
  if (b && typeof b === 'object') {
    for (const [k, v] of Object.entries(b)) {
      if (k && typeof v === 'number' && Number.isFinite(v)) {
        merged[k] = Math.max(merged[k] || 0, v);
      }
    }
  }
  return pruneTombstones(merged);
}

export function recordLocalTombstones(ids: string[], ts = Date.now()): void {
  const cleanIds = ids.map((id) => id.trim()).filter(Boolean);
  if (cleanIds.length === 0) return;
  const current = loadLocalTombstones();
  for (const id of cleanIds) {
    current[id] = Math.max(current[id] || 0, ts);
  }
  saveLocalTombstones(current);
}

export function removeLocalTombstones(ids: string[]): void {
  const cleanIds = ids.map((id) => id.trim()).filter(Boolean);
  if (cleanIds.length === 0) return;
  const current = loadLocalTombstones();
  let changed = false;
  for (const id of cleanIds) {
    if (id in current) {
      delete current[id];
      changed = true;
    }
  }
  if (changed) {
    saveLocalTombstones(current);
  }
}

export function hasCompletedInitialFirebaseMigration(): boolean {
  try {
    return localStorage.getItem(FB_MIGRATED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markInitialFirebaseMigrationDone(): void {
  try {
    localStorage.setItem(FB_MIGRATED_KEY, '1');
  } catch {
    // ignore
  }
}

export function extractSectionValue(
  state: AppState,
  deletedManagerRecords: ManagerSavedRecord[],
  key: WorkspaceSectionKey
): unknown {
  if (key === 'deletedManagerRecords') {
    return deletedManagerRecords;
  }
  if (key === 'templateImages') {
    return state.templateImages || {};
  }
  return state[key];
}

export function computeSectionSnapshots(
  state: AppState,
  deletedManagerRecords: ManagerSavedRecord[]
): Record<WorkspaceSectionKey, string> {
  const out = {} as Record<WorkspaceSectionKey, string>;
  for (const key of ALL_WORKSPACE_SECTIONS) {
    const val = extractSectionValue(state, deletedManagerRecords, key);
    out[key] = JSON.stringify(val ?? null);
  }
  return out;
}

const TOMBSTONE_RELEVANT_SECTIONS = new Set<WorkspaceSectionKey>([
  'rooms',
  'companies',
  'managerArchive',
  'accountsArchive',
  'leaveArchive',
  'custodyArchive',
  'deletedArchive',
  'deletedManagerRecords',
  'certificates',
  'templateImages',
]);

export function buildRtdbPatchForSections(
  state: AppState,
  deletedManagerRecords: ManagerSavedRecord[],
  keys: Iterable<WorkspaceSectionKey>,
  tombstones: Record<string, number>,
  senderId: string,
  removedTombstoneIds?: Iterable<string>
): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  let needsTombstoneSync = false;
  for (const key of keys) {
    if (TOMBSTONE_RELEVANT_SECTIONS.has(key)) {
      needsTombstoneSync = true;
    }
    if (key === 'templateImages') {
      patch.templateImages = encodeTemplateImagesForRtdb(state.templateImages);
    } else {
      patch[key] = sanitizeForRtdb(extractSectionValue(state, deletedManagerRecords, key));
    }
  }

  const removedSet = new Set<string>(removedTombstoneIds || []);
  if (needsTombstoneSync || removedSet.size > 0) {
    for (const [id, ts] of Object.entries(pruneTombstones(tombstones))) {
      if (!removedSet.has(id)) {
        patch[`tombstones/${encodeRtdbMapKey(id)}`] = ts;
      }
    }
    for (const id of removedSet) {
      patch[`tombstones/${encodeRtdbMapKey(id)}`] = null;
    }
  }

  patch['meta/updatedAt'] = Date.now();
  patch['meta/senderId'] = senderId;
  patch['meta/initialized'] = true;
  patch['meta/certificatesInitialized'] = true;
  return patch;
}

export async function readFirebaseWorkspaceOnce(): Promise<Record<string, unknown> | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const snap = await get(ref(db, FIREBASE_WORKSPACE_PATH));
  if (!snap.exists()) return null;
  const val = snap.val();
  return val && typeof val === 'object' ? (val as Record<string, unknown>) : null;
}

export async function pushFirebaseWorkspacePatch(patch: Record<string, unknown>): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase Realtime Database is not initialized');
  }
  await update(ref(db, FIREBASE_WORKSPACE_PATH), patch);
}

export function subscribeFirebaseConnected(onChange: (connected: boolean) => void): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) return () => {};
  return onValue(
    ref(db, '.info/connected'),
    (snap) => {
      onChange(Boolean(snap.val()));
    },
    () => {
      onChange(false);
    }
  );
}

export function wakeFirebaseRealtimeConnection(): void {
  const db = getFirebaseDb();
  if (!db) return;
  try {
    goOnline(db);
  } catch {
    // ignore
  }
}

export function isFirebasePermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = 'code' in err ? String((err as { code?: unknown }).code || '') : '';
  const message = 'message' in err ? String((err as { message?: unknown }).message || '') : '';
  return (
    code.toUpperCase().includes('PERMISSION_DENIED') ||
    message.toUpperCase().includes('PERMISSION_DENIED') ||
    message.toLowerCase().includes('permission denied')
  );
}

export function subscribeFirebaseWorkspace(
  onSnapshot: (raw: Record<string, unknown> | null) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) return () => {};
  return onValue(
    ref(db, FIREBASE_WORKSPACE_PATH),
    (snap) => {
      if (!snap.exists()) {
        onSnapshot(null);
        return;
      }
      const val = snap.val();
      onSnapshot(val && typeof val === 'object' ? (val as Record<string, unknown>) : null);
    },
    (err) => {
      onError?.(err);
    }
  );
}
