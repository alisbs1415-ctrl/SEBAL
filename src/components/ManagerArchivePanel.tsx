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
  X,
} from 'lucide-react';
import type {
  ManagerRecordFolder,
  ManagerSavedRecord,
  ManagerSubTab,
} from '../types/hotel';
import {
  ARCHIVE_FOLDER_IMAGE_URL,
  MANAGER_FOLDER_LABELS,
  normalizeArabicSearchText,
} from '../utils/roomHelpers';
import { ArchiveDocumentImagePreview } from './ArchiveDocumentImagePreview';
import { DisbursementApprovalPrintSheet } from './DisbursementApprovalSheet';
import { EmployeeProfilePrintSheet } from './EmployeeProfileSheet';
import { FinalSettlementPrintSheet } from './FinalSettlementSheet';
import { FingerprintDeclarationPrintSheet } from './FingerprintDeclarationSheet';
import { PurchaseOrderPrintSheet } from './PurchaseOrderSheet';
import { SalaryDeductionPrintSheet } from './SalaryDeductionSheet';
import { WorkCommencementPrintSheet } from './WorkCommencementSheet';
import { WorkCompletionPrintSheet } from './WorkCompletionSheet';
import { WorkerTerminationPrintSheet } from './WorkerTerminationSheet';

interface ManagerArchivePanelProps {
  isOpen: boolean;
  activeSubTab: ManagerSubTab;
  records: ManagerSavedRecord[];
  isGuest?: boolean;
  onClose: () => void;
  onSaveCurrent: (folder: ManagerRecordFolder) => void;
  onOpenRecord: (record: ManagerSavedRecord) => void;
  onPrintRecord: (record: ManagerSavedRecord) => void;
  onDeleteRecord: (recordId: string) => void;
}

const SHORT_FOLDER_BADGE: Record<ManagerRecordFolder, string> = {
  purchase: 'طلب الشراء',
  commencement: 'إقرار مباشرة العمل',
  completion: 'نموذج إنجاز عمل',
  deduction: 'إشعار خصم راتب',
  settlement: 'إشعار مخالصة نهائية',
  profile: 'نموذج تعريف بالموظف',
  disbursement: 'نموذج تعميد بالصرف',
  termination: 'إشعار إنهاء خدمات عامل',
  fingerprint: 'إقرار إضافة بصمة',
};

const FOLDER_ITEMS: ReadonlyArray<{
  key: ManagerRecordFolder;
  label: string;
}> = [
  { key: 'purchase', label: MANAGER_FOLDER_LABELS.purchase },
  { key: 'commencement', label: MANAGER_FOLDER_LABELS.commencement },
  { key: 'completion', label: MANAGER_FOLDER_LABELS.completion },
  { key: 'deduction', label: MANAGER_FOLDER_LABELS.deduction },
  { key: 'settlement', label: MANAGER_FOLDER_LABELS.settlement },
  { key: 'profile', label: MANAGER_FOLDER_LABELS.profile },
  { key: 'disbursement', label: MANAGER_FOLDER_LABELS.disbursement },
  { key: 'termination', label: MANAGER_FOLDER_LABELS.termination },
  { key: 'fingerprint', label: MANAGER_FOLDER_LABELS.fingerprint },
];

function renderManagerRecordSheet(rec: ManagerSavedRecord) {
  if (rec.folder === 'purchase' && rec.purchaseOrder) {
    return (
      <PurchaseOrderPrintSheet
        purchaseOrder={rec.purchaseOrder}
        displayDate={rec.savedDateStr}
      />
    );
  }
  if (rec.folder === 'commencement' && rec.workCommencement) {
    return (
      <WorkCommencementPrintSheet
        data={rec.workCommencement}
        displayDate={rec.savedDateStr}
      />
    );
  }
  if (rec.folder === 'completion' && rec.workCompletion) {
    return (
      <WorkCompletionPrintSheet data={rec.workCompletion} displayDate={rec.savedDateStr} />
    );
  }
  if (rec.folder === 'deduction' && rec.salaryDeduction) {
    return (
      <SalaryDeductionPrintSheet
        data={rec.salaryDeduction}
        displayDate={rec.savedDateStr}
      />
    );
  }
  if (rec.folder === 'settlement' && rec.finalSettlement) {
    return (
      <FinalSettlementPrintSheet
        data={rec.finalSettlement}
        displayDate={rec.savedDateStr}
      />
    );
  }
  if (rec.folder === 'profile' && rec.employeeProfile) {
    return (
      <EmployeeProfilePrintSheet
        data={rec.employeeProfile}
        displayDate={rec.savedDateStr}
      />
    );
  }
  if (rec.folder === 'disbursement' && rec.disbursementApproval) {
    return (
      <DisbursementApprovalPrintSheet
        data={rec.disbursementApproval}
        displayDate={rec.savedDateStr}
      />
    );
  }
  if (rec.folder === 'termination' && rec.workerTermination) {
    return (
      <WorkerTerminationPrintSheet
        data={rec.workerTermination}
        displayDate={rec.savedDateStr}
      />
    );
  }
  if (rec.folder === 'fingerprint' && rec.fingerprintDeclaration) {
    return (
      <FingerprintDeclarationPrintSheet
        data={rec.fingerprintDeclaration}
        displayDate={rec.savedDateStr}
      />
    );
  }
  return (
    <div dir="rtl" className="p-8 text-center text-sm font-bold text-slate-600">
      لا تتوفر بيانات معاينة لهذا المستند.
    </div>
  );
}

export function ManagerArchivePanel({
  isOpen,
  activeSubTab,
  records,
  isGuest,
  onClose,
  onSaveCurrent,
  onOpenRecord,
  onPrintRecord,
  onDeleteRecord,
}: ManagerArchivePanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openedFolder, setOpenedFolder] = useState<'all' | ManagerRecordFolder | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [folderImgError, setFolderImgError] = useState(false);
  const [previewRecord, setPreviewRecord] = useState<ManagerSavedRecord | null>(null);

  const previewRecordRef = useRef(previewRecord);
  previewRecordRef.current = previewRecord;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    setOpenedFolder(null);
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

  const countsByFolder = useMemo(() => {
    const counts: Record<ManagerRecordFolder, number> = {
      purchase: 0,
      commencement: 0,
      completion: 0,
      deduction: 0,
      settlement: 0,
      profile: 0,
      disbursement: 0,
      termination: 0,
      fingerprint: 0,
    };
    for (const r of records) {
      if (counts[r.folder] !== undefined) {
        counts[r.folder] += 1;
      }
    }
    return counts;
  }, [records]);

  const normalizedQuery = useMemo(
    () => normalizeArabicSearchText(searchQuery),
    [searchQuery]
  );

  const filteredRecords = useMemo(() => {
    const targetFolder = openedFolder ?? 'all';
    const tokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
    return records.filter((rec) => {
      if (targetFolder !== 'all' && rec.folder !== targetFolder) {
        return false;
      }
      if (tokens.length === 0) return true;
      const haystack = normalizeArabicSearchText(
        `${rec.searchText} ${rec.title} ${rec.subtitle} ${rec.savedDateStr} ${rec.savedTimeStr} ${MANAGER_FOLDER_LABELS[rec.folder]}`
      );
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [records, openedFolder, normalizedQuery]);

  if (!isOpen) return null;

  const isInsideFolderView = openedFolder !== null || normalizedQuery.length > 0;
  const activeFolderHeading =
    openedFolder && openedFolder !== 'all'
      ? MANAGER_FOLDER_LABELS[openedFolder]
      : openedFolder === 'all'
        ? 'جميع المجلدات المحفوظة'
        : 'نتائج البحث الشامل';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-archive-modal-title"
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
            {openedFolder !== null && !previewRecord ? (
              <button
                type="button"
                onClick={() => {
                  setOpenedFolder(null);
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
                id="manager-archive-modal-title"
                className="text-base sm:text-lg font-extrabold text-white truncate"
              >
                {previewRecord
                  ? 'معاينة المستند المحفوظ كصورة'
                  : openedFolder === null
                    ? 'أرشيف خاص المدير'
                    : activeFolderHeading}
              </h3>
              {previewRecord ? (
                <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                  {SHORT_FOLDER_BADGE[previewRecord.folder]} · {previewRecord.title}
                </p>
              ) : (
                openedFolder !== null && (
                  <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                    عدد المستندات في العرض: {filteredRecords.length}
                  </p>
                )
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الأرشيف"
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {previewRecord ? (
            <ArchiveDocumentImagePreview
              title={previewRecord.title}
              badge={SHORT_FOLDER_BADGE[previewRecord.folder]}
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
              {renderManagerRecordSheet(previewRecord)}
            </ArchiveDocumentImagePreview>
          ) : (
            <>
              {/* Search Bar (shows inside folders AND as global search on folders screen) */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    openedFolder && openedFolder !== 'all'
                      ? `ابحث داخل ${MANAGER_FOLDER_LABELS[openedFolder]} (الاسم، الرقم، التاريخ، الساعة...)`
                      : 'سيرش بحث شامل في جميع المجلدات (مثال: الشراء، مباشرة عمل، مخالصة، اسم، تاريخ...)'
                  }
                  aria-label="سيرش البحث في الأرشيف"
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

              {!isInsideFolderView ? (
                /* 3-Column Desktop-Style Folders with Red Message Count Badge ONLY */
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                    {FOLDER_ITEMS.map((folder) => {
                      const count = countsByFolder[folder.key];
                      return (
                        <button
                          key={folder.key}
                          type="button"
                          onClick={() => setOpenedFolder(folder.key)}
                          className="group rounded-2xl border border-white/10 bg-[#0F1716] hover:bg-[#172322] hover:border-[#4BB5A9]/50 p-3 sm:p-4 flex flex-col items-center justify-start gap-2 transition-all"
                        >
                          <div className="relative inline-flex items-center justify-center pt-1">
                            {!folderImgError ? (
                              <img
                                src={ARCHIVE_FOLDER_IMAGE_URL}
                                alt={SHORT_FOLDER_BADGE[folder.key]}
                                referrerPolicy="no-referrer"
                                onError={() => setFolderImgError(true)}
                                className="w-14 h-14 sm:w-20 sm:h-20 object-contain drop-shadow-md transition-transform group-hover:scale-105"
                              />
                            ) : (
                              <Folder className="w-14 h-14 sm:w-20 sm:h-20 text-amber-400 fill-amber-400/20" />
                            )}
                            {count > 0 && (
                              <span className="absolute -top-0.5 -left-1 min-w-[22px] h-[22px] sm:min-w-[25px] sm:h-[25px] px-1.5 rounded-full bg-red-600 text-white border-2 border-[#0F1716] shadow-md font-mono-num text-[11px] sm:text-xs font-extrabold flex items-center justify-center leading-none">
                                {count}
                              </span>
                            )}
                          </div>

                          <span className="text-[11px] sm:text-xs font-extrabold text-white text-center leading-snug line-clamp-2">
                            {SHORT_FOLDER_BADGE[folder.key]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenedFolder('all')}
                    className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#141918] hover:bg-[#192322] hover:border-[#4BB5A9]/45 px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-200 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Archive className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      <span>عرض جميع المحفوظات</span>
                    </span>
                    {records.length > 0 && (
                      <span className="font-mono-num min-w-[26px] h-[24px] px-2 rounded-full bg-red-600 text-white text-xs font-extrabold flex items-center justify-center">
                        {records.length}
                      </span>
                    )}
                  </button>
                </div>
              ) : (
                /* Folder Contents + Search Results */
                <div className="space-y-3">
                  {filteredRecords.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#0B1211] py-10 px-4 text-center space-y-2">
                      <FolderOpen className="w-8 h-8 text-slate-500 mx-auto" />
                      <p className="text-xs sm:text-sm font-bold text-slate-300">
                        {normalizedQuery
                          ? 'لا توجد نتائج مطابقة لبحثك في الأرشيف.'
                          : 'هذا المجلد فارغ حالياً.'}
                      </p>
                      {!isGuest &&
                        openedFolder &&
                        openedFolder !== 'all' &&
                        openedFolder === activeSubTab && (
                          <button
                            type="button"
                            onClick={() => onSaveCurrent(openedFolder)}
                            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>حفظ النموذج الحالي في هذا المجلد</span>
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
                            className="rounded-2xl border border-white/10 bg-[#0B1211] hover:border-[#4BB5A9]/40 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => setPreviewRecord(rec)}
                              className="min-w-0 space-y-1.5 text-right flex-1 cursor-pointer"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-teal-500/15 border border-teal-500/30 text-[10px] font-bold text-teal-300 whitespace-nowrap">
                                  {SHORT_FOLDER_BADGE[rec.folder]}
                                </span>
                                <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                                  {rec.title}
                                </span>
                              </div>
                              <div className="text-xs text-slate-400 truncate">
                                {rec.subtitle}
                              </div>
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
                                    title="حذف من المجلد"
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
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
