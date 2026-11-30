import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BedDouble,
  DoorClosed,
  History,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { Company, LayoutMode, RoomItem, TabId, UndoEntry } from '../types/hotel';
import {
  ROOM_TYPE_LABELS,
  isRoomUnavailable,
  normalizeDigits,
} from '../utils/roomHelpers';
import { LayoutModeSwitcher } from './LayoutModeSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface LaptopHeaderProps {
  layoutMode: LayoutMode;
  availableCount: number;
  notReadyCount: number;
  rooms: RoomItem[];
  companies: Company[];
  history: UndoEntry[];
  isGuest?: boolean;
  username?: string;
  onOpenSidebar: () => void;
  onChangeLayoutMode: (mode: LayoutMode) => void;
  onLogout: () => void;
  onUndo: (entryId?: string) => void;
  onDeleteHistoryEntry: (entryId: string) => void;
  onClearHistory: () => void;
  onNavigate: (tab: TabId) => void;
  onOpenRoomModal: (room: RoomItem) => void;
}

export function LaptopHeader({
  layoutMode,
  availableCount,
  notReadyCount,
  rooms,
  companies,
  history,
  isGuest,
  username,
  onOpenSidebar,
  onChangeLayoutMode,
  onLogout,
  onUndo,
  onDeleteHistoryEntry,
  onClearHistory,
  onNavigate,
  onOpenRoomModal,
}: LaptopHeaderProps) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);

  const companyNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of companies) {
      map.set(c.id, c.name);
    }
    return map;
  }, [companies]);

  const searchResults = useMemo(() => {
    const q = normalizeDigits(searchQuery).trim().toLowerCase();
    if (!q) return [];
    return rooms
      .filter((r) => {
        if (r.number.toLowerCase().includes(q)) return true;
        const cName = r.companyId ? (companyNameMap.get(r.companyId) || '').toLowerCase() : '';
        return cName.includes(q);
      })
      .slice(0, 8);
  }, [rooms, companyNameMap, searchQuery]);

  useEffect(() => {
    if (!historyOpen && !searchFocused) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setHistoryOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHistoryOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [historyOpen, searchFocused]);

  return (
    <header className="sticky top-0 z-20 h-14 bg-[#141D26]/95 backdrop-blur-xl border-b border-white/10">
      <div className="h-full px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* RTL Start Zone: Mobile Menu + Inline Status Summary + History + Search */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="lg:hidden min-h-[36px] min-w-[36px] rounded-lg bg-[#19242F] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white shrink-0"
            aria-label="فتح القائمة الجانبية"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Compact History/Undo */}
          <div className="relative shrink-0" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setHistoryOpen((prev) => !prev)}
              className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                history.length > 0
                  ? 'bg-[#19242F] border-teal-500/40 text-teal-300 hover:bg-teal-500/15'
                  : 'bg-[#19242F] border-white/10 text-slate-400 hover:text-slate-200'
              }`}
              title="سجل الإجراءات لإرجاع آخر إجراء"
            >
              <History className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">السجل</span>
              {history.length > 0 && (
                <span className="font-mono-num text-[11px] text-sky-300">
                  ({history.length})
                </span>
              )}
            </button>

            {historyOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[#16212B] border border-white/15 rounded-2xl shadow-2xl p-3 z-50 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <span className="text-xs font-bold text-slate-200">
                    سجل التراجع عن الإجراءات
                  </span>
                  {history.length > 0 && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onUndo();
                          setHistoryOpen(false);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold flex items-center gap-1 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>إرجاع الأخير</span>
                      </button>
                      <button
                        type="button"
                        onClick={onClearHistory}
                        title="مسح السجل بالكامل"
                        aria-label="مسح السجل بالكامل"
                        className="w-7 h-7 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 flex items-center justify-center transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="py-5 text-center text-xs text-slate-500">
                    لا توجد إجراءات مسجلة للتراجع حالياً.
                  </div>
                ) : (
                  <div className="max-h-60 overflow-y-auto space-y-1.5">
                    {history.slice(0, 8).map((entry, idx) => (
                      <div key={entry.id} className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onUndo(entry.id);
                            setHistoryOpen(false);
                          }}
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#0F161E] hover:bg-teal-500/15 border border-white/5 hover:border-teal-500/35 text-right flex items-center justify-between gap-2 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-200 truncate">
                              {idx === 0 ? `الأخير: ${entry.label}` : entry.label}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono-num">
                              {new Intl.DateTimeFormat('ar-SA', {
                                timeStyle: 'short',
                              }).format(new Date(entry.timestamp))}
                            </div>
                          </div>
                          <RotateCcw className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteHistoryEntry(entry.id)}
                          title="مسح هذا السجل"
                          aria-label={`مسح سجل: ${entry.label}`}
                          className="w-8 h-8 rounded-xl bg-[#0F161E] hover:bg-rose-500/20 border border-white/5 hover:border-rose-500/35 text-rose-400 flex items-center justify-center transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Search Bar matching screenshot */}
          <div className="relative flex-1 max-w-xs" ref={searchRef}>
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="بحث برقم الغرفة أو الشركة..."
                aria-label="بحث برقم الغرفة أو الشركة"
                className="w-full h-9 pr-8 pl-3 rounded-lg bg-[#1A242E] border border-white/10 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
              />
            </div>

            {searchFocused && searchQuery.trim() !== '' && (
              <div className="absolute right-0 left-0 mt-1.5 bg-[#16212B] border border-white/15 rounded-xl shadow-2xl overflow-hidden z-50">
                {searchResults.length === 0 ? (
                  <div className="px-3 py-3 text-xs text-slate-400 text-center">
                    لا توجد غرف مطابقة
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                    {searchResults.map((room) => {
                      const unavailable = isRoomUnavailable(room);
                      const companyName = room.companyId ? companyNameMap.get(room.companyId) : undefined;
                      return (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => {
                            onOpenRoomModal(room);
                            setSearchFocused(false);
                          }}
                          className="w-full px-3 py-2 text-right hover:bg-white/5 flex items-center justify-between gap-2 text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono-num font-bold text-white">
                              {room.number}
                            </span>
                            <span className="text-slate-400">
                              {ROOM_TYPE_LABELS[room.type]}
                            </span>
                            {companyName && (
                              <span className="text-sky-300 truncate">
                                · {companyName}
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[11px] font-bold shrink-0 ${
                              unavailable
                                ? 'text-rose-400'
                                : room.status === 'distributed'
                                  ? 'text-sky-400'
                                  : 'text-teal-400'
                            }`}
                          >
                            {unavailable
                              ? 'غير متاح'
                              : room.status === 'distributed'
                                ? 'موزعة'
                                : 'متاح'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RTL End Zone: Layout Mode Switcher (جوال | لابتوب) next to متاح + غير متاح + خروج */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton compact />

          <LayoutModeSwitcher
            layoutMode={layoutMode}
            onChange={onChangeLayoutMode}
            variant="laptop"
          />

          <button
            type="button"
            onClick={() => onNavigate('tables')}
            className="min-h-[36px] px-2.5 sm:px-3 rounded-lg bg-[#19242F] border border-white/10 hover:border-teal-500/40 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title="عرض الغرف المتاحة في الجداول"
          >
            <BedDouble className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="text-slate-300">متاح</span>
            <span className="font-mono-num text-teal-300 font-bold">{availableCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('distribution')}
            className="min-h-[36px] px-2.5 sm:px-3 rounded-lg bg-[#19242F] border border-white/10 hover:border-rose-500/40 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title="عرض وإدارة الغرف غير المتاحة"
          >
            <DoorClosed
              className={`w-4 h-4 shrink-0 ${
                notReadyCount > 0 ? 'text-rose-400' : 'text-slate-400'
              }`}
            />
            <span className="text-slate-300">غير متاح</span>
            <span
              className={`font-mono-num font-bold ${
                notReadyCount > 0 ? 'text-rose-400' : 'text-slate-400'
              }`}
            >
              {notReadyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[36px] px-2.5 rounded-lg bg-[#19242F] border border-white/10 hover:border-rose-500/40 text-xs font-semibold text-slate-300 hover:text-rose-300 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title={isGuest ? 'الخروج لصفحة تسجيل الدخول' : `تسجيل الخروج (${username || 'SEBAL'})`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">خروج</span>
          </button>
        </div>
      </div>
    </header>
  );
}
