import { useEffect } from 'react';
import { ArchiveRestore, Calendar, Clock, History, RotateCcw, Trash2, X } from 'lucide-react';
import type { ManagerRecordFolder, ManagerSavedRecord, UndoEntry } from '../types/hotel';
import { MANAGER_FOLDER_LABELS, formatSavedDateTime } from '../utils/roomHelpers';

interface ManagerDeletedLogModalProps {
  isOpen: boolean;
  deletedRecords: ManagerSavedRecord[];
  history: UndoEntry[];
  isGuest?: boolean;
  onClose: () => void;
  onRestoreDeletedRecord: (recordId: string) => void;
  onPurgeDeletedRecord: (recordId: string) => void;
  onClearDeletedRecords: () => void;
  onUndoHistoryEntry: (entryId: string) => void;
  onDeleteHistoryEntry: (entryId: string) => void;
}

const FOLDER_SHORT_NAMES: Record<ManagerRecordFolder, string> = {
  purchase: 'طلب الشراء',
  commencement: 'إقرار مباشرة العمل',
  completion: 'نموذج إنجاز عمل',
  deduction: 'إشعار خصم راتب',
  settlement: 'إشعار مخالصة نهائية',
  profile: 'نموذج تعريف بالموظف',
  disbursement: 'نموذج تعميد بالصرف',
};

export function ManagerDeletedLogModal({
  isOpen,
  deletedRecords,
  history,
  isGuest,
  onClose,
  onRestoreDeletedRecord,
  onPurgeDeletedRecord,
  onClearDeletedRecords,
  onUndoHistoryEntry,
  onDeleteHistoryEntry,
}: ManagerDeletedLogModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCount = deletedRecords.length + history.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-deleted-log-title"
    >
      <div
        dir="rtl"
        className="w-full sm:max-w-2xl max-h-[88vh] flex flex-col bg-[#121C1B] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#141918] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0">
              <History className="w-5 h-5 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h3
                id="manager-deleted-log-title"
                className="text-base sm:text-lg font-extrabold text-white truncate"
              >
                سجل المحذوفات والاستعادة
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                إعادة المستندات المحذوفة من الأرشيف أو التراجع عن العمليات السابقة ({totalCount})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السجل"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1">
          {totalCount === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0B1211] py-12 px-4 text-center space-y-2">
              <History className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm font-bold text-slate-300">لا توجد محذوفات مسجلة حالياً.</p>
              <p className="text-xs text-slate-500">
                أي مستند تحذفه من الأرشيف أو بيانات يتم مسحها ستظهر هنا لإمكانية استعادتها.
              </p>
            </div>
          ) : (
            <>
              {/* Section 1: Deleted Archive Records */}
              {deletedRecords.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#4BB5A9]">
                      مستندات الأرشيف المحذوفة ({deletedRecords.length})
                    </h4>
                    {!isGuest && (
                      <button
                        type="button"
                        onClick={onClearDeletedRecords}
                        className="text-[11px] font-bold text-rose-300 hover:text-rose-200 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/25 transition-colors"
                      >
                        تفريغ سجل الأرشيف
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {deletedRecords.map((rec) => {
                      const deletedDt = rec.deletedAt
                        ? formatSavedDateTime(rec.deletedAt)
                        : null;
                      return (
                        <div
                          key={rec.id}
                          className="rounded-2xl border border-white/10 bg-[#0B1211] p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-teal-500/15 border border-teal-500/30 text-[10px] font-bold text-teal-300 whitespace-nowrap">
                                {FOLDER_SHORT_NAMES[rec.folder] || MANAGER_FOLDER_LABELS[rec.folder]}
                              </span>
                              <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                                {rec.title}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 truncate">{rec.subtitle}</div>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono-num">
                              <span className="inline-flex items-center gap-1 text-sky-300">
                                <Calendar className="w-3 h-3" />
                                <span>حفظ: {rec.savedDateStr}</span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-sky-300">
                                <Clock className="w-3 h-3" />
                                <span>{rec.savedTimeStr}</span>
                              </span>
                              {deletedDt && (
                                <span className="text-rose-300">
                                  حُذف: {deletedDt.dateStr} · {deletedDt.timeStr}
                                </span>
                              )}
                            </div>
                          </div>

                          {!isGuest && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onRestoreDeletedRecord(rec.id)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/35 border border-teal-400/45 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                              >
                                <ArchiveRestore className="w-3.5 h-3.5 shrink-0" />
                                <span>استعادة للأرشيف</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onPurgeDeletedRecord(rec.id)}
                                aria-label={`إزالة ${rec.title} نهائياً`}
                                title="إزالة من السجل"
                                className="min-h-[36px] w-9 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Section 2: General Deleted & Undo History */}
              {history.length > 0 && (
                <section className="space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-extrabold text-amber-300">
                    سجل المحذوفات والتعديلات ({history.length})
                  </h4>

                  <div className="space-y-2">
                    {history.map((entry) => {
                      const dt = formatSavedDateTime(entry.timestamp);
                      return (
                        <div
                          key={entry.id}
                          className="rounded-2xl border border-white/10 bg-[#0B1211] p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="text-xs sm:text-sm font-bold text-white truncate">
                              {entry.label}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono-num">
                              <span>{dt.dateStr}</span>
                              <span>·</span>
                              <span>{dt.timeStr}</span>
                            </div>
                          </div>

                          {!isGuest && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onUndoHistoryEntry(entry.id)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                              >
                                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                                <span>استعادة</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onDeleteHistoryEntry(entry.id)}
                                aria-label={`حذف سجل ${entry.label}`}
                                className="min-h-[36px] w-9 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-colors shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
