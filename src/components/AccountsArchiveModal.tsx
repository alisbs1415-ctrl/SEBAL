import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Calendar,
  Clock,
  FolderOpen,
  Printer,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { AccountsSavedRecord } from '../types/hotel';
import { normalizeArabicSearchText } from '../utils/roomHelpers';

interface AccountsArchiveModalProps {
  isOpen: boolean;
  records: AccountsSavedRecord[];
  isGuest?: boolean;
  onClose: () => void;
  onSaveCurrent: () => void;
  onOpenRecord: (record: AccountsSavedRecord) => void;
  onPrintRecord: (record: AccountsSavedRecord) => void;
  onDeleteRecord: (recordId: string) => void;
}

export function AccountsArchiveModal({
  isOpen,
  records,
  isGuest,
  onClose,
  onSaveCurrent,
  onOpenRecord,
  onPrintRecord,
  onDeleteRecord,
}: AccountsArchiveModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSearchQuery('');
    setConfirmDeleteId(null);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const normalizedQuery = useMemo(
    () => normalizeArabicSearchText(searchQuery),
    [searchQuery]
  );

  const filteredRecords = useMemo(() => {
    const tokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
    if (tokens.length === 0) return records;
    return records.filter((rec) => {
      const haystack = normalizeArabicSearchText(
        `${rec.searchText} ${rec.title} ${rec.subtitle} ${rec.savedDayName} ${rec.savedDateStr} ${rec.savedTimeStr}`
      );
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [records, normalizedQuery]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="accounts-archive-modal-title"
    >
      <div
        dir="rtl"
        className="w-full sm:max-w-3xl max-h-[90vh] flex flex-col bg-[#121C1B] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#141918] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Archive className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3
                id="accounts-archive-modal-title"
                className="text-base sm:text-lg font-extrabold text-white truncate"
              >
                أرشيف جرد الخزنة
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                إجمالي الجداول المحفوظة: {records.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isGuest && (
              <button
                type="button"
                onClick={onSaveCurrent}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5 shrink-0" />
                <span>حفظ الجدول الحالي</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق أرشيف جرد الخزنة"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالتاريخ أو اليوم أو الساعة أو التوقيع أو المبلغ..."
              aria-label="البحث في أرشيف جرد الخزنة"
              className="w-full h-11 pr-10 pl-9 rounded-xl bg-[#0B1211] border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0B1211] py-10 px-4 text-center space-y-2">
              <Archive className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-xs sm:text-sm font-bold text-slate-300">
                {normalizedQuery
                  ? 'لا توجد نتائج مطابقة لبحثك في أرشيف جرد الخزنة.'
                  : 'لا توجد جداول جرد خزنة محفوظة حالياً.'}
              </p>
              {!isGuest && !normalizedQuery && (
                <button
                  type="button"
                  onClick={onSaveCurrent}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>حفظ الجدول الحالي الآن</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRecords.map((rec) => {
                const isConfirming = confirmDeleteId === rec.id;
                return (
                  <div
                    key={rec.id}
                    className="rounded-2xl border border-white/10 bg-[#0B1211] p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-teal-500/15 border border-teal-500/30 text-[11px] font-bold text-teal-300 whitespace-nowrap">
                          {rec.savedDayName}
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                          {rec.title}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 truncate">{rec.subtitle}</div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-sky-300 font-mono-num">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{rec.savedDateStr}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{rec.savedTimeStr}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenRecord(rec);
                          onClose();
                        }}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#4BB5A9]/15 hover:bg-[#4BB5A9]/25 border border-[#4BB5A9]/40 text-[#4BB5A9] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>فتح</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onPrintRecord(rec);
                        }}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5 shrink-0" />
                        <span>طباعة</span>
                      </button>

                      {!isGuest &&
                        (isConfirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteRecord(rec.id);
                                setConfirmDeleteId(null);
                              }}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition-colors whitespace-nowrap"
                            >
                              تأكيد
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[36px] px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 text-[11px] font-bold transition-colors whitespace-nowrap"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rec.id)}
                            aria-label={`حذف ${rec.title}`}
                            title="حذف من الأرشيف"
                            className="min-h-[36px] w-9 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
