import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Calendar,
  Clock,
  Folder,
  FolderOpen,
  Printer,
  Save,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { AccountsSavedRecord } from '../types/hotel';
import {
  ARCHIVE_FOLDER_IMAGE_URL,
  VAULT_SAVE_STAFF_NAMES,
  normalizeArabicSearchText,
} from '../utils/roomHelpers';
import { AccountsPrintSheet } from './AccountsSheet';
import { ArchiveDocumentImagePreview } from './ArchiveDocumentImagePreview';

interface AccountsArchiveModalProps {
  isOpen: boolean;
  records: AccountsSavedRecord[];
  staffNames?: string[];
  isGuest?: boolean;
  onClose: () => void;
  onSaveCurrent: () => void;
  onOpenRecord: (record: AccountsSavedRecord) => void;
  onPrintRecord: (record: AccountsSavedRecord) => void;
  onDeleteRecord: (recordId: string) => void;
}

interface VaultPersonFolderGroup {
  key: string;
  displayName: string;
  records: AccountsSavedRecord[];
  latestSavedAt: number;
}

export function AccountsArchiveModal({
  isOpen,
  records,
  staffNames,
  isGuest,
  onClose,
  onSaveCurrent,
  onOpenRecord,
  onPrintRecord,
  onDeleteRecord,
}: AccountsArchiveModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openedFolderKey, setOpenedFolderKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [folderImgError, setFolderImgError] = useState(false);
  const [previewRecord, setPreviewRecord] = useState<AccountsSavedRecord | null>(null);

  const previewRecordRef = useRef(previewRecord);
  previewRecordRef.current = previewRecord;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    setOpenedFolderKey(null);
    setSearchQuery('');
    setConfirmDeleteId(null);
    setPreviewRecord(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewRecordRef.current) {
          setPreviewRecord(null);
        } else {
          onCloseRef.current();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  const personFolders = useMemo<VaultPersonFolderGroup[]>(() => {
    const map = new Map<string, VaultPersonFolderGroup>();
    const knownStaff =
      staffNames && staffNames.length > 0 ? staffNames : [...VAULT_SAVE_STAFF_NAMES];

    for (const name of knownStaff) {
      const cleanName = name.trim();
      const key = normalizeArabicSearchText(cleanName);
      if (cleanName && key && !map.has(key)) {
        map.set(key, {
          key,
          displayName: cleanName,
          records: [],
          latestSavedAt: 0,
        });
      }
    }

    for (const rec of records) {
      const displayName =
        rec.savedBy?.trim() || rec.accounts.signature?.trim() || 'حفظ عام';
      const key = normalizeArabicSearchText(displayName) || 'حفظ عام';
      const existing = map.get(key);
      if (existing) {
        existing.records.push(rec);
        if (rec.savedAt > existing.latestSavedAt) {
          existing.latestSavedAt = rec.savedAt;
          existing.displayName = displayName;
        }
      } else {
        map.set(key, {
          key,
          displayName,
          records: [rec],
          latestSavedAt: rec.savedAt,
        });
      }
    }

    const staffOrder = new Map<string, number>();
    knownStaff.forEach((name, index) => {
      const k = normalizeArabicSearchText(name);
      if (k && !staffOrder.has(k)) staffOrder.set(k, index);
    });

    return Array.from(map.values()).sort((a, b) => {
      const aKnown = staffOrder.has(a.key);
      const bKnown = staffOrder.has(b.key);
      if (aKnown && bKnown) {
        return (staffOrder.get(a.key) ?? 0) - (staffOrder.get(b.key) ?? 0);
      }
      if (aKnown) return -1;
      if (bKnown) return 1;
      return b.latestSavedAt - a.latestSavedAt;
    });
  }, [records, staffNames]);

  const normalizedQuery = useMemo(
    () => normalizeArabicSearchText(searchQuery),
    [searchQuery]
  );

  const filteredFolders = useMemo(() => {
    const tokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
    if (tokens.length === 0) return personFolders;
    return personFolders.filter((folder) => {
      const folderNameNorm = normalizeArabicSearchText(folder.displayName);
      return tokens.every((tok) => folderNameNorm.includes(tok));
    });
  }, [personFolders, normalizedQuery]);

  const activeFolder = useMemo(
    () =>
      openedFolderKey && openedFolderKey !== '__all__'
        ? personFolders.find((f) => f.key === openedFolderKey) || null
        : null,
    [personFolders, openedFolderKey]
  );

  const visibleRecords = useMemo(() => {
    const base =
      openedFolderKey === '__all__'
        ? records
        : activeFolder
          ? activeFolder.records
          : [];
    const tokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
    if (tokens.length === 0) return base;
    return base.filter((rec) => {
      const haystack = normalizeArabicSearchText(
        `${rec.searchText} ${rec.savedBy || ''} ${rec.title} ${rec.subtitle} ${rec.savedDayName} ${rec.savedDateStr} ${rec.savedTimeStr}`
      );
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [records, activeFolder, openedFolderKey, normalizedQuery]);

  if (!isOpen) return null;

  const isInsideFolder = openedFolderKey !== null;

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
        className={`w-full ${
          previewRecord ? 'sm:max-w-4xl' : 'sm:max-w-3xl'
        } max-h-[92vh] flex flex-col bg-[#121C1B] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#141918] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {isInsideFolder && !previewRecord ? (
              <button
                type="button"
                onClick={() => {
                  setOpenedFolderKey(null);
                  setSearchQuery('');
                  setConfirmDeleteId(null);
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-colors shrink-0"
              >
                <ArrowRight className="w-4 h-4 text-[#4BB5A9]" />
                <span>المجلدات</span>
              </button>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Archive className="w-5 h-5 text-amber-300" />
              </div>
            )}

            <div className="min-w-0">
              <h3
                id="accounts-archive-modal-title"
                className="text-base sm:text-lg font-extrabold text-white truncate"
              >
                {previewRecord
                  ? 'معاينة حفظ الخزنة كصورة'
                  : openedFolderKey === '__all__'
                    ? 'جميع محفوظات الخزنة'
                    : activeFolder
                      ? `مجلد الخزنة: ${activeFolder.displayName}`
                      : 'أرشيف جرد الخزنة'}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {previewRecord
                  ? previewRecord.savedBy
                    ? `المسؤول: ${previewRecord.savedBy}`
                    : previewRecord.title
                  : isInsideFolder
                    ? `عدد المحفوظات في العرض: ${visibleRecords.length}`
                    : `مجلدات الأشخاص: ${personFolders.length} · إجمالي المحفوظات: ${records.length}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isGuest && !previewRecord && (
              <button
                type="button"
                onClick={onSaveCurrent}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5 shrink-0" />
                <span>حفظ الخزنة</span>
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
          {previewRecord ? (
            <ArchiveDocumentImagePreview
              title={previewRecord.title}
              savedBy={previewRecord.savedBy}
              dayName={previewRecord.savedDayName}
              dateStr={previewRecord.savedDateStr}
              timeStr={previewRecord.savedTimeStr}
              onBackToArchive={() => setPreviewRecord(null)}
              onCancel={onClose}
              onOpenInEditor={() => {
                onOpenRecord(previewRecord);
                onClose();
              }}
              onPrint={() => {
                const target = previewRecord;
                onClose();
                onPrintRecord(target);
              }}
            >
              <AccountsPrintSheet
                accounts={previewRecord.accounts}
                displayDate={previewRecord.accounts.date || previewRecord.savedDateStr}
              />
            </ArchiveDocumentImagePreview>
          ) : (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isInsideFolder
                      ? 'ابحث داخل المجلد بالتاريخ أو اليوم أو الساعة أو المبلغ...'
                      : 'ابحث باسم الشخص لإظهار مجلده الخاص...'
                  }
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

              {!isInsideFolder ? (
                <div className="space-y-4">
                  {filteredFolders.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#0B1211] py-10 px-4 text-center space-y-2">
                      <User className="w-8 h-8 text-slate-500 mx-auto" />
                      <p className="text-xs sm:text-sm font-bold text-slate-300">
                        {normalizedQuery
                          ? `لا يوجد مجلد باسم "${searchQuery.trim()}" في أرشيف الخزنة.`
                          : 'لا توجد مجلدات محفوظة في أرشيف الخزنة حالياً.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
                      {filteredFolders.map((folder) => (
                        <button
                          key={folder.key}
                          type="button"
                          onClick={() => {
                            setOpenedFolderKey(folder.key);
                            setSearchQuery('');
                          }}
                          className="group rounded-2xl border border-white/10 bg-[#0F1716] hover:bg-[#172322] hover:border-[#4BB5A9]/50 p-3 sm:p-4 flex flex-col items-center justify-start gap-2 transition-all"
                        >
                          <div className="relative inline-flex items-center justify-center pt-1">
                            {!folderImgError ? (
                              <img
                                src={ARCHIVE_FOLDER_IMAGE_URL}
                                alt={folder.displayName}
                                referrerPolicy="no-referrer"
                                onError={() => setFolderImgError(true)}
                                className="w-14 h-14 sm:w-20 sm:h-20 object-contain drop-shadow-md transition-transform group-hover:scale-105"
                              />
                            ) : (
                              <Folder className="w-14 h-14 sm:w-20 sm:h-20 text-amber-400 fill-amber-400/20" />
                            )}
                            {folder.records.length > 0 && (
                              <span className="absolute -top-0.5 -left-1 min-w-[22px] h-[22px] sm:min-w-[25px] sm:h-[25px] px-1.5 rounded-full bg-red-600 text-white border-2 border-[#0F1716] shadow-md font-mono-num text-[11px] sm:text-xs font-extrabold flex items-center justify-center leading-none">
                                {folder.records.length}
                              </span>
                            )}
                          </div>

                          <span className="text-xs sm:text-sm font-extrabold text-white text-center leading-snug line-clamp-2">
                            {folder.displayName}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {records.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpenedFolderKey('__all__');
                        setSearchQuery('');
                      }}
                      className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#141918] hover:bg-[#192322] hover:border-[#4BB5A9]/45 px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-200 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Archive className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                        <span>عرض جميع محفوظات الخزنة</span>
                      </span>
                      <span className="font-mono-num min-w-[26px] h-[24px] px-2 rounded-full bg-red-600 text-white text-xs font-extrabold flex items-center justify-center">
                        {records.length}
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleRecords.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#0B1211] py-10 px-4 text-center space-y-2">
                      <FolderOpen className="w-8 h-8 text-slate-500 mx-auto" />
                      <p className="text-xs sm:text-sm font-bold text-slate-300">
                        {normalizedQuery
                          ? 'لا توجد نتائج مطابقة لبحثك في هذا المجلد.'
                          : 'هذا المجلد فارغ حالياً — احفظ الخزنة باسم هذا الموظف لتظهر هنا.'}
                      </p>
                      {!isGuest && !normalizedQuery && (
                        <button
                          type="button"
                          onClick={onSaveCurrent}
                          className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>حفظ الخزنة الآن</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    visibleRecords.map((rec) => {
                      const isConfirming = confirmDeleteId === rec.id;
                      return (
                        <div
                          key={rec.id}
                          className="rounded-2xl border border-white/10 bg-[#0B1211] hover:border-[#4BB5A9]/40 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => setPreviewRecord(rec)}
                            className="min-w-0 space-y-1.5 text-right flex-1 cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              {rec.savedBy && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 whitespace-nowrap">
                                  <User className="w-3 h-3 shrink-0" />
                                  <span>{rec.savedBy}</span>
                                </span>
                              )}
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
                          </button>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setPreviewRecord(rec)}
                              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/35 border border-teal-400/50 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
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
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
