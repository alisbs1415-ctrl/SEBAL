import { useEffect, useRef, useState } from 'react';
import { BedDouble, DoorClosed, History, LogOut, RotateCcw, Trash2 } from 'lucide-react';
import type { LayoutMode, TabId, UndoEntry } from '../types/hotel';
import { LayoutModeSwitcher } from './LayoutModeSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  activeTab: TabId;
  layoutMode: LayoutMode;
  availableCount: number;
  notReadyCount: number;
  history: UndoEntry[];
  isGuest?: boolean;
  username?: string;
  onChangeLayoutMode: (mode: LayoutMode) => void;
  onLogout: () => void;
  onUndo: (entryId?: string) => void;
  onDeleteHistoryEntry: (entryId: string) => void;
  onClearHistory: () => void;
  onNavigate: (tab: TabId) => void;
}

const TAB_TITLES: Record<TabId, string> = {
  rooms: 'الغرف وجرد الخزنة',
  distribution: 'التوزيع والشركات',
  tables: 'الجداول والتقارير',
  settings: 'الإعدادات',
};

export function TopBar({
  activeTab,
  layoutMode,
  availableCount,
  notReadyCount,
  history,
  isGuest,
  username,
  onChangeLayoutMode,
  onLogout,
  onUndo,
  onDeleteHistoryEntry,
  onClearHistory,
  onNavigate,
}: TopBarProps) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!historyOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setHistoryOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHistoryOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [historyOpen]);

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#0B1211]/90 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto h-full px-2 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Right Zone (RTL start): Current Section Title + History/Undo Button */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <h1 className="text-xs sm:text-lg font-bold text-teal-400 truncate whitespace-nowrap">
            {TAB_TITLES[activeTab]}
          </h1>

          {/* History / Undo Log replacing "مصرّح: ali" */}
          <div className="relative shrink-0" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setHistoryOpen((prev) => !prev)}
              className={`min-h-[38px] px-2.5 sm:px-3 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                history.length > 0
                  ? 'bg-[#121C1B] border-teal-500/40 text-teal-300 hover:bg-teal-500/15'
                  : 'bg-[#121C1B] border-white/10 text-slate-400 hover:text-slate-200'
              }`}
              title="سجل الإجراءات لإرجاع آخر إجراء"
            >
              <History className="w-4 h-4 shrink-0" />
              <span>السجل</span>
              {history.length > 0 && (
                <span className="font-mono-num text-[11px] text-sky-300">
                  ({history.length})
                </span>
              )}
            </button>

            {historyOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[#121C1B] border border-white/15 rounded-2xl shadow-2xl p-3 z-50 space-y-2.5">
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
                      <div
                        key={entry.id}
                        className="flex items-center gap-1.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onUndo(entry.id);
                            setHistoryOpen(false);
                          }}
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#0B1211] hover:bg-teal-500/15 border border-white/5 hover:border-teal-500/35 text-right flex items-center justify-between gap-2 transition-colors"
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
                          className="w-8 h-8 rounded-xl bg-[#0B1211] hover:bg-rose-500/20 border border-white/5 hover:border-rose-500/35 text-rose-400 flex items-center justify-center transition-colors shrink-0"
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
        </div>

        {/* Left Zone (RTL end): Install + Layout Mode Switcher + Available & Not-Ready Rooms Counters */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton compact />

          <LayoutModeSwitcher
            layoutMode={layoutMode}
            onChange={onChangeLayoutMode}
            variant="mobile"
          />

          <button
            type="button"
            onClick={() => onNavigate('tables')}
            className="min-h-[38px] px-2.5 sm:px-3 rounded-lg bg-[#121C1B] border border-white/10 hover:border-teal-500/40 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title="عرض الغرف المتاحة في الجداول"
          >
            <BedDouble className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="hidden md:inline text-slate-400">متاح</span>
            <span className="font-mono-num text-teal-300 font-bold">{availableCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('distribution')}
            className="min-h-[38px] px-2.5 sm:px-3 rounded-lg bg-[#121C1B] border border-white/10 hover:border-rose-500/40 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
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
            className="min-h-[38px] px-2.5 rounded-lg bg-[#121C1B] border border-white/10 hover:border-rose-500/40 text-xs font-semibold text-slate-300 hover:text-rose-300 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title={isGuest ? 'الخروج لصفحة تسجيل الدخول' : `تسجيل الخروج (${username || 'SEBAL'})`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">خروج</span>
          </button>
        </div>
      </div>
    </header>
  );
}
