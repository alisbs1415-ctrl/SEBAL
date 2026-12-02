import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Calendar,
  Clock,
  Folder,
  FolderOpen,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  DeletedArchiveFolder,
  DeletedArchiveItem,
  ManagerSavedRecord,
} from '../types/hotel';
import {
  ARCHIVE_FOLDER_IMAGE_URL,
  MANAGER_FOLDER_LABELS,
  ROOM_TYPE_LABELS,
  SEBAL_LOGO_URL,
  normalizeArabicSearchText,
} from '../utils/roomHelpers';
import { AccountsPrintSheet } from './AccountsSheet';
import { ArchiveDocumentImagePreview } from './ArchiveDocumentImagePreview';
import { CustodyReceiptPrintSheet } from './CustodyReceiptSheet';
import { DisbursementApprovalPrintSheet } from './DisbursementApprovalSheet';
import { EmployeeProfilePrintSheet } from './EmployeeProfileSheet';
import { FinalSettlementPrintSheet } from './FinalSettlementSheet';
import { FingerprintDeclarationPrintSheet } from './FingerprintDeclarationSheet';
import { LeaveRequestPrintSheet } from './LeaveRequestSheet';
import { PurchaseOrderPrintSheet } from './PurchaseOrderSheet';
import { SalaryDeductionPrintSheet } from './SalaryDeductionSheet';
import { WorkCommencementPrintSheet } from './WorkCommencementSheet';
import { WorkCompletionPrintSheet } from './WorkCompletionSheet';
import { WorkerTerminationPrintSheet } from './WorkerTerminationSheet';

interface SettingsDeletedArchiveModalProps {
  isOpen: boolean;
  items: DeletedArchiveItem[];
  isGuest?: boolean;
  onClose: () => void;
  onRestoreItem: (itemId: string) => void;
  onPurgeItem: (itemId: string) => void;
  onClearFolder?: (folder?: DeletedArchiveFolder) => void;
}

const DELETED_FOLDERS: ReadonlyArray<{
  key: DeletedArchiveFolder;
  label: string;
  subtitle: string;
}> = [
  { key: 'accounts', label: 'الخزنة', subtitle: 'سجلات وجداول جرد الخزنة المحذوفة' },
  { key: 'manager', label: 'خاص المدير', subtitle: 'نماذج ومستندات خاص المدير المحذوفة' },
  { key: 'tables', label: 'الجدول والغرف', subtitle: 'الغرف والشركات والتوزيعات والعهدة المحذوفة' },
  { key: 'leave', label: 'طلبات الإجازة', subtitle: 'نماذج وطلبات الإجازة المحذوفة' },
];

const FOLDER_LABEL_MAP: Record<DeletedArchiveFolder, string> = {
  accounts: 'الخزنة',
  manager: 'خاص المدير',
  tables: 'الجدول والغرف',
  leave: 'طلبات الإجازة',
};

function renderManagerRecordPrintSheet(rec: ManagerSavedRecord) {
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
    <div dir="rtl" className="p-8 text-center text-sm font-bold text-slate-700">
      لا تتوفر بيانات معاينة لهذا المستند ({MANAGER_FOLDER_LABELS[rec.folder]}).
    </div>
  );
}

function DeletedTableSnapshotPrintSheet({ item }: { item: DeletedArchiveItem }) {
  const ts = item.tableSnapshot;
  if (ts?.kind === 'custody') {
    const custodyData = ts.custodyRecord?.custodyReceipt || ts.custodyReceipt;
    if (custodyData) {
      return (
        <CustodyReceiptPrintSheet
          data={custodyData}
          displayDate={ts.custodyRecord?.savedDateStr}
        />
      );
    }
  }

  const companyNameById = new Map((ts?.companies || []).map((c) => [c.id, c.name]));
  const rooms = ts?.rooms || [];
  const companies = ts?.companies || [];

  const statusText = (status: string) =>
    status === 'distributed' ? 'موزعة' : status === 'available' ? 'متاحة' : 'غير متاحة';

  return (
    <div dir="rtl" className="w-full max-w-[760px] mx-auto bg-white text-black p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
        <div className="space-y-1 text-right">
          <div className="text-base font-extrabold">فندق سبال بلس · Sebal Plus Hotel</div>
          <div className="text-xs font-bold text-slate-700">
            سجل أرشيف المحذوفات — {item.sourceLabel}
          </div>
          <div dir="ltr" className="text-xs font-mono-num font-semibold text-right">
            {item.deletedDayName} · {item.deletedDateStr} · {item.deletedTimeStr}
          </div>
        </div>
        <img
          src={SEBAL_LOGO_URL}
          alt="شعار فندق سبال بلس"
          referrerPolicy="no-referrer"
          className="h-14 w-auto object-contain shrink-0"
        />
      </div>

      <div className="border border-black rounded p-3 bg-slate-50 space-y-1">
        <div className="text-base font-extrabold">{item.title}</div>
        {item.subtitle && <div className="text-xs font-bold text-slate-700">{item.subtitle}</div>}
      </div>

      {companies.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs font-extrabold">الشركات والجهات المحفوظة ({companies.length})</div>
          <table className="w-full border-collapse text-center text-xs border border-black">
            <thead>
              <tr className="bg-slate-200 font-bold">
                <th className="border border-black py-1.5 px-2 w-12">#</th>
                <th className="border border-black py-1.5 px-2">اسم الشركة / الجهة</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c, idx) => (
                <tr key={c.id}>
                  <td className="border border-black py-1 px-2 font-mono-num">{idx + 1}</td>
                  <td className="border border-black py-1 px-2 font-bold">{c.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rooms.length > 0 ? (
        <div className="space-y-1.5">
          <div className="text-xs font-extrabold">الغرف المحفوظة ({rooms.length})</div>
          <table className="w-full border-collapse text-center text-xs border border-black">
            <thead>
              <tr className="bg-slate-200 font-bold">
                <th className="border border-black py-1.5 px-2 w-10">#</th>
                <th className="border border-black py-1.5 px-2">رقم الغرفة</th>
                <th className="border border-black py-1.5 px-2">النوع</th>
                <th className="border border-black py-1.5 px-2">الحالة</th>
                <th className="border border-black py-1.5 px-2">الشركة / الملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r, idx) => (
                <tr key={r.id}>
                  <td className="border border-black py-1 px-2 font-mono-num">{idx + 1}</td>
                  <td className="border border-black py-1 px-2 font-mono-num font-extrabold">
                    {r.number}
                  </td>
                  <td className="border border-black py-1 px-2">
                    {ROOM_TYPE_LABELS[r.type] || r.type}
                  </td>
                  <td className="border border-black py-1 px-2 font-bold">
                    {statusText(r.status)}
                    {r.hasKey ? ' (غير متاح 🔑)' : ''}
                  </td>
                  <td className="border border-black py-1 px-2">
                    {r.companyId ? companyNameById.get(r.companyId) || 'شركة' : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        companies.length === 0 && (
          <div className="p-6 text-center text-xs font-bold text-slate-600 border border-dashed border-slate-400 rounded">
            لا توجد صفوف إضافية مسجلة في هذا الحذف.
          </div>
        )
      )}
    </div>
  );
}

function renderDeletedItemDocument(item: DeletedArchiveItem) {
  if (item.folder === 'accounts' && item.accountsRecord) {
    return (
      <AccountsPrintSheet
        accounts={item.accountsRecord.accounts}
        displayDate={item.accountsRecord.accounts.date || item.accountsRecord.savedDateStr}
      />
    );
  }
  if (item.folder === 'manager' && item.managerRecord) {
    return renderManagerRecordPrintSheet(item.managerRecord);
  }
  if (item.folder === 'leave' && item.leaveRecord) {
    return (
      <LeaveRequestPrintSheet
        leaveRequest={item.leaveRecord.leaveRequest}
        displayDate={item.leaveRecord.savedDateStr}
      />
    );
  }
  return <DeletedTableSnapshotPrintSheet item={item} />;
}

export function SettingsDeletedArchiveModal({
  isOpen,
  items,
  isGuest,
  onClose,
  onRestoreItem,
  onPurgeItem,
  onClearFolder,
}: SettingsDeletedArchiveModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openedFolder, setOpenedFolder] = useState<'all' | DeletedArchiveFolder | null>(null);
  const [confirmPurgeId, setConfirmPurgeId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [folderImgError, setFolderImgError] = useState(false);
  const [previewItem, setPreviewItem] = useState<DeletedArchiveItem | null>(null);
  const [printTargetItem, setPrintTargetItem] = useState<DeletedArchiveItem | null>(null);

  const previewItemRef = useRef(previewItem);
  previewItemRef.current = previewItem;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    setOpenedFolder(null);
    setSearchQuery('');
    setConfirmPurgeId(null);
    setConfirmClearAll(false);
    setPreviewItem(null);
    setPrintTargetItem(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewItemRef.current) {
          setPreviewItem(null);
        } else {
          onCloseRef.current();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintTargetItem(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const countsByFolder = useMemo(() => {
    const counts: Record<DeletedArchiveFolder, number> = {
      accounts: 0,
      manager: 0,
      tables: 0,
      leave: 0,
    };
    for (const item of items) {
      if (counts[item.folder] !== undefined) {
        counts[item.folder] += 1;
      }
    }
    return counts;
  }, [items]);

  const normalizedQuery = useMemo(
    () => normalizeArabicSearchText(searchQuery),
    [searchQuery]
  );

  const filteredItems = useMemo(() => {
    const targetFolder = openedFolder ?? 'all';
    const tokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
    return items.filter((item) => {
      if (targetFolder !== 'all' && item.folder !== targetFolder) {
        return false;
      }
      if (tokens.length === 0) return true;
      const haystack = normalizeArabicSearchText(
        `${item.searchText} ${item.title} ${item.subtitle} ${item.sourceLabel} ${item.deletedDayName} ${item.deletedDateStr} ${item.deletedTimeStr} ${FOLDER_LABEL_MAP[item.folder]}`
      );
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [items, openedFolder, normalizedQuery]);

  if (!isOpen) return null;

  const isInsideFolderView = openedFolder !== null || normalizedQuery.length > 0;
  const activeFolderHeading =
    openedFolder && openedFolder !== 'all'
      ? `محذوفات: ${FOLDER_LABEL_MAP[openedFolder]}`
      : openedFolder === 'all'
        ? 'جميع المحذوفات'
        : 'نتائج البحث في المحذوفات';

  const triggerPrintItem = (item: DeletedArchiveItem) => {
    setPrintTargetItem(item);
    window.setTimeout(() => {
      window.focus();
      window.print();
    }, 90);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 print:hidden"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-deleted-archive-title"
      >
        <div
          dir="rtl"
          className={`w-full ${
            previewItem ? 'sm:max-w-4xl' : 'sm:max-w-3xl'
          } max-h-[92vh] flex flex-col bg-[#121C1B] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#141918] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {openedFolder !== null && !previewItem ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpenedFolder(null);
                    setSearchQuery('');
                    setConfirmPurgeId(null);
                    setConfirmClearAll(false);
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
                  id="settings-deleted-archive-title"
                  className="text-base sm:text-lg font-extrabold text-white truncate"
                >
                  {previewItem
                    ? 'معاينة المحذوف كصورة'
                    : openedFolder === null
                      ? 'أرشيف جميع المحذوفات'
                      : activeFolderHeading}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                  {previewItem
                    ? `${FOLDER_LABEL_MAP[previewItem.folder]} · ${previewItem.title}`
                    : isInsideFolderView
                      ? `عدد العناصر في العرض: ${filteredItems.length}`
                      : `إجمالي العناصر المحفوظة: ${items.length}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isGuest && !previewItem && isInsideFolderView && filteredItems.length > 0 && onClearFolder && (
                confirmClearAll ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearFolder(openedFolder && openedFolder !== 'all' ? openedFolder : undefined);
                        setConfirmClearAll(false);
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      تأكيد التفريغ
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>تفريغ</span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق أرشيف المحذوفات"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
            {previewItem ? (
              <ArchiveDocumentImagePreview
                title={previewItem.title}
                badge={FOLDER_LABEL_MAP[previewItem.folder]}
                savedBy={previewItem.accountsRecord?.savedBy}
                dayName={previewItem.deletedDayName}
                dateStr={previewItem.deletedDateStr}
                timeStr={previewItem.deletedTimeStr}
                onBackToArchive={() => setPreviewItem(null)}
                onCancel={onClose}
                onPrint={() => triggerPrintItem(previewItem)}
              >
                {renderDeletedItemDocument(previewItem)}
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
                      openedFolder && openedFolder !== 'all'
                        ? `ابحث داخل محذوفات ${FOLDER_LABEL_MAP[openedFolder]}...`
                        : 'ابحث في جميع المحذوفات (رقم غرفة، شركة، اسم، تاريخ، نوع نموذج...)'
                    }
                    aria-label="البحث في أرشيف المحذوفات"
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
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-4">
                      {DELETED_FOLDERS.map((folder) => {
                        const count = countsByFolder[folder.key];
                        return (
                          <button
                            key={folder.key}
                            type="button"
                            onClick={() => setOpenedFolder(folder.key)}
                            className="group rounded-2xl border border-white/10 bg-[#0F1716] hover:bg-[#172322] hover:border-[#4BB5A9]/50 p-4 flex flex-col items-center justify-start gap-2 transition-all"
                          >
                            <div className="relative inline-flex items-center justify-center pt-1">
                              {!folderImgError ? (
                                <img
                                  src={ARCHIVE_FOLDER_IMAGE_URL}
                                  alt={folder.label}
                                  referrerPolicy="no-referrer"
                                  onError={() => setFolderImgError(true)}
                                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md transition-transform group-hover:scale-105"
                                />
                              ) : (
                                <Folder className="w-16 h-16 sm:w-20 sm:h-20 text-amber-400 fill-amber-400/20" />
                              )}
                              {count > 0 && (
                                <span className="absolute -top-0.5 -left-1 min-w-[22px] h-[22px] sm:min-w-[25px] sm:h-[25px] px-1.5 rounded-full bg-red-600 text-white border-2 border-[#0F1716] shadow-md font-mono-num text-[11px] sm:text-xs font-extrabold flex items-center justify-center leading-none">
                                  {count}
                                </span>
                              )}
                            </div>

                            <div className="text-center space-y-0.5">
                              <div className="text-xs sm:text-sm font-extrabold text-white">
                                {folder.label}
                              </div>
                              <div className="text-[10px] sm:text-[11px] text-slate-400 line-clamp-2">
                                {folder.subtitle}
                              </div>
                            </div>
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
                        <span>عرض جميع المحذوفات</span>
                      </span>
                      {items.length > 0 && (
                        <span className="font-mono-num min-w-[26px] h-[24px] px-2 rounded-full bg-red-600 text-white text-xs font-extrabold flex items-center justify-center">
                          {items.length}
                        </span>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredItems.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-[#0B1211] py-10 px-4 text-center space-y-2">
                        <FolderOpen className="w-8 h-8 text-slate-500 mx-auto" />
                        <p className="text-xs sm:text-sm font-bold text-slate-300">
                          {normalizedQuery
                            ? 'لا توجد نتائج مطابقة لبحثك في أرشيف المحذوفات.'
                            : 'هذا المجلد فارغ حالياً — يتم حفظ أي عنصر أو جدول يُحذف هنا تلقائياً.'}
                        </p>
                      </div>
                    ) : (
                      filteredItems.map((item) => {
                        const isConfirming = confirmPurgeId === item.id;
                        return (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-white/10 bg-[#0B1211] hover:border-[#4BB5A9]/40 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              className="min-w-0 space-y-1.5 text-right flex-1 cursor-pointer"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-teal-500/15 border border-teal-500/30 text-[10px] font-bold text-teal-300 whitespace-nowrap">
                                  {FOLDER_LABEL_MAP[item.folder]}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-400/25 text-[10px] font-semibold text-amber-200 whitespace-nowrap">
                                  {item.sourceLabel}
                                </span>
                                <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                                  {item.title}
                                </span>
                              </div>
                              {item.subtitle && (
                                <div className="text-xs text-slate-300 truncate">{item.subtitle}</div>
                              )}
                              <div className="flex flex-wrap items-center gap-3 text-[11px] text-sky-300 font-mono-num">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {item.deletedDayName} · {item.deletedDateStr}
                                  </span>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 shrink-0" />
                                  <span>{item.deletedTimeStr}</span>
                                </span>
                              </div>
                            </button>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/35 border border-teal-400/50 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                              >
                                <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                                <span>فتح</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => triggerPrintItem(item)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                              >
                                <Printer className="w-3.5 h-3.5 shrink-0" />
                                <span>طباعة</span>
                              </button>

                              {!isGuest && (
                                <button
                                  type="button"
                                  onClick={() => onRestoreItem(item.id)}
                                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                >
                                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                                  <span>استعادة</span>
                                </button>
                              )}

                              {!isGuest &&
                                (isConfirming ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onPurgeItem(item.id);
                                        setConfirmPurgeId(null);
                                      }}
                                      className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition-colors whitespace-nowrap"
                                    >
                                      تأكيد
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmPurgeId(null)}
                                      className="min-h-[36px] px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 text-[11px] font-bold transition-colors whitespace-nowrap"
                                    >
                                      إلغاء
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmPurgeId(item.id)}
                                    aria-label={`حذف نهائي ${item.title}`}
                                    title="حذف نهائي من المحذوفات"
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

      {printTargetItem && (
        <div className="hidden print:block">{renderDeletedItemDocument(printTargetItem)}</div>
      )}
    </>
  );
}
