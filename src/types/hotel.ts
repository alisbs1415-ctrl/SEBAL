export type RoomType = '3' | '4' | '5' | '6';

export type RoomStatus = 'available' | 'distributed' | 'departed';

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

export type DenominationValue = 500 | 200 | 100 | 50 | 20 | 10 | 5 | 1;

export type VaultCounts = Record<DenominationValue, number>;

export interface AppSettings {
  operatorName: string;
}

export interface AppState {
  rooms: RoomItem[];
  companies: Company[];
  vault: VaultCounts;
  settings: AppSettings;
}

export type TabId = 'rooms' | 'distribution' | 'tables' | 'settings';

export type SortMode = 'asc' | 'desc' | 'newest';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'teal' | 'sky' | 'red' | 'amber';
}

export interface UndoEntry {
  id: string;
  label: string;
  timestamp: number;
  snapshot: AppState;
}
