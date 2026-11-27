import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export type RoomType = '3' | '4' | '5' | '6';
export type RoomStatus = 'available' | 'distributed' | 'departed';
export type DenominationValue = 500 | 200 | 100 | 50 | 20 | 10 | 5 | 1;
export type VaultCounts = Record<DenominationValue, number>;

export interface RoomItem {
  id: string;
  number: string;
  type: RoomType;
  status: RoomStatus;
  companyId?: string;
  hasKey?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Company {
  id: string;
  name: string;
  createdAt: number;
}

export interface AppSettings {
  operatorName: string;
}

export interface AppState {
  rooms: RoomItem[];
  companies: Company[];
  vault: VaultCounts;
  settings: AppSettings;
}

export interface UndoEntry {
  id: string;
  label: string;
  timestamp: number;
  snapshot: AppState;
}

export interface WorkspaceSnapshot {
  state: AppState;
  history: UndoEntry[];
  revision: number;
  updatedAt: number;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', '.data');
const DATA_FILE = path.join(DATA_DIR, 'workspace-state.json');
const MAX_HISTORY = 20;

const DENOMS: DenominationValue[] = [500, 200, 100, 50, 20, 10, 5, 1];
const VALID_TYPES = new Set<RoomType>(['3', '4', '5', '6']);
const VALID_STATUSES = new Set<RoomStatus>(['available', 'distributed', 'departed']);

function createEmptyVault(): VaultCounts {
  return {
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    5: 0,
    1: 0,
  };
}

function createInitialSeedState(): AppState {
  const now = Date.now();
  const saadId = 'comp_saad';
  const companies: Company[] = [{ id: saadId, name: 'سعد', createdAt: now - 3600000 }];

  const makeRoom = (
    idx: number,
    number: string,
    type: RoomType,
    status: RoomStatus,
    companyId?: string,
    offset = 0
  ): RoomItem => ({
    id: `rm_seed_${idx}_${number}`,
    number,
    type,
    status,
    companyId,
    createdAt: now - offset,
    updatedAt: now - offset,
  });

  const rooms: RoomItem[] = [
    makeRoom(1, '101', '3', 'distributed', saadId, 9000),
    makeRoom(2, '102', '3', 'distributed', saadId, 8900),
    makeRoom(3, '105', '3', 'distributed', saadId, 8800),
    makeRoom(4, '201', '4', 'distributed', saadId, 8700),
    makeRoom(5, '202', '4', 'distributed', saadId, 8600),
    makeRoom(6, '204', '4', 'distributed', saadId, 8500),
    makeRoom(7, '208', '4', 'distributed', saadId, 8400),
    makeRoom(8, '301', '5', 'distributed', saadId, 8300),
    makeRoom(9, '303', '5', 'distributed', saadId, 8200),
    makeRoom(10, '401', '6', 'distributed', saadId, 8100),
    makeRoom(11, '402', '6', 'distributed', saadId, 8000),

    makeRoom(12, '103', '3', 'available', undefined, 5000),
    makeRoom(13, '104', '3', 'available', undefined, 4900),
    makeRoom(14, '203', '4', 'available', undefined, 4800),
    makeRoom(15, '205', '4', 'available', undefined, 4700),
    makeRoom(16, '206', '4', 'available', undefined, 4600),
    makeRoom(17, '302', '5', 'available', undefined, 4500),
    makeRoom(18, '403', '6', 'available', undefined, 4400),

    makeRoom(19, '109', '3', 'departed', undefined, 2000),
    makeRoom(20, '209', '4', 'departed', undefined, 1900),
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

export function sanitizeAppState(raw: unknown): AppState {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Partial<AppState>;

  const companies: Company[] = Array.isArray(input.companies)
    ? input.companies
        .filter((c): c is Company => Boolean(c) && typeof c.id === 'string' && typeof c.name === 'string')
        .map((c) => ({
          id: c.id,
          name: c.name.trim(),
          createdAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
        }))
        .filter((c) => c.name.length > 0)
    : [];

  const rooms: RoomItem[] = Array.isArray(input.rooms)
    ? input.rooms
        .filter((r): r is RoomItem => Boolean(r) && typeof r.id === 'string' && typeof r.number === 'string')
        .map((r) => {
          const safeStatus: RoomStatus = VALID_STATUSES.has(r.status) ? r.status : 'available';
          const safeType: RoomType = VALID_TYPES.has(r.type) ? r.type : '4';
          return {
            id: r.id,
            number: r.number.trim().toUpperCase(),
            type: safeType,
            status: safeStatus,
            companyId:
              safeStatus === 'distributed' && typeof r.companyId === 'string'
                ? r.companyId
                : undefined,
            hasKey: Boolean(r.hasKey),
            createdAt: typeof r.createdAt === 'number' ? r.createdAt : Date.now(),
            updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : Date.now(),
          };
        })
        .filter((r) => r.number.length > 0)
    : [];

  const vault = createEmptyVault();
  const rawVault = (input.vault && typeof input.vault === 'object' ? input.vault : {}) as Record<
    string,
    unknown
  >;
  for (const d of DENOMS) {
    const val = Number(rawVault[String(d)]);
    vault[d] = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
  }

  const operatorName =
    typeof input.settings?.operatorName === 'string' && input.settings.operatorName.trim()
      ? input.settings.operatorName.trim()
      : 'ali';

  return {
    rooms,
    companies,
    vault,
    settings: { operatorName },
  };
}

export function sanitizeHistory(raw: unknown): UndoEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (entry): entry is UndoEntry =>
        Boolean(entry) &&
        typeof entry.id === 'string' &&
        typeof entry.label === 'string' &&
        typeof entry.timestamp === 'number' &&
        Boolean(entry.snapshot)
    )
    .slice(0, MAX_HISTORY)
    .map((entry) => ({
      id: entry.id,
      label: entry.label,
      timestamp: entry.timestamp,
      snapshot: sanitizeAppState(entry.snapshot),
    }));
}

let cachedWorkspace: WorkspaceSnapshot | null = null;

function writeToDisk(snapshot: WorkspaceSnapshot) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(snapshot), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.error('Failed to persist workspace state:', err);
  }
}

export function getWorkspaceSnapshot(): WorkspaceSnapshot {
  if (cachedWorkspace) return cachedWorkspace;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<WorkspaceSnapshot>;
      cachedWorkspace = {
        state: sanitizeAppState(parsed.state),
        history: sanitizeHistory(parsed.history),
        revision: typeof parsed.revision === 'number' && parsed.revision >= 0 ? parsed.revision : 1,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
      return cachedWorkspace;
    }
  } catch (err) {
    console.error('Failed to read workspace file, seeding defaults:', err);
  }

  cachedWorkspace = {
    state: createInitialSeedState(),
    history: [],
    revision: 1,
    updatedAt: Date.now(),
  };
  writeToDisk(cachedWorkspace);
  return cachedWorkspace;
}

export function saveWorkspaceSnapshot(
  rawState: unknown,
  rawHistory: unknown
): WorkspaceSnapshot {
  const current = getWorkspaceSnapshot();
  const next: WorkspaceSnapshot = {
    state: sanitizeAppState(rawState),
    history: sanitizeHistory(rawHistory),
    revision: current.revision + 1,
    updatedAt: Date.now(),
  };
  cachedWorkspace = next;
  writeToDisk(next);
  return next;
}
