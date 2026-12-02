import { useMemo, useRef, useState } from 'react';
import {
  Banknote,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  ClipboardPaste,
  FileCheck,
  FileCheck2,
  FileMinus2,
  Fingerprint,
  History,
  ImagePlus,
  Keyboard,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import type {
  AccountsDollarDenom,
  AccountsRiyalDenom,
  AccountsSavedRecord,
  AccountsSheetData,
  CertificatePermitItem,
  CustodyReceiptData,
  CustodyReceiptRow,
  CustodySavedRecord,
  DisbursementApprovalData,
  EmployeeProfileData,
  FinanceTab,
  FinalSettlementData,
  FingerprintDeclarationData,
  LayoutMode,
  LeaveRequestData,
  LeaveSavedRecord,
  ManagerRecordFolder,
  ManagerSavedRecord,
  ManagerSubTab,
  PurchaseOrderData,
  PurchaseOrderRow,
  RoomItem,
  RoomStatus,
  RoomType,
  SalaryDeductionData,
  WorkCommencementData,
  WorkCompletionData,
  WorkerTerminationData,
} from '../types/hotel';
import {
  MANAGER_FOLDER_LABELS,
  ROOM_TYPES,
  ROOM_TYPE_FULL_LABELS,
  ROOM_TYPE_LABELS,
  type VaultStaffName,
  isRoomUnavailable,
  normalizeDigits,
  parseRoomNumbersFromText,
  parseTypedRoomsFromText,
} from '../utils/roomHelpers';
import { AccountsArchiveModal } from './AccountsArchiveModal';
import { AccountsPrintSheet, AccountsSheet } from './AccountsSheet';
import {
  type CertificatesFolderTab,
  CertificatesPermitsPrintSheet,
  CertificatesPermitsSheet,
} from './CertificatesPermitsSheet';
import { ConfirmModal } from './ConfirmModal';
import { CustodyArchiveModal } from './CustodyArchiveModal';
import {
  CustodyReceiptPrintSheet,
  CustodyReceiptSheet,
} from './CustodyReceiptSheet';
import {
  CustomTemplatePrintSheet,
  CustomTemplateSheetView,
} from './CustomTemplateSheetView';
import {
  DisbursementApprovalPrintSheet,
  DisbursementApprovalSheet,
} from './DisbursementApprovalSheet';
import {
  EmployeeProfilePrintSheet,
  EmployeeProfileSheet,
} from './EmployeeProfileSheet';
import {
  FinalSettlementPrintSheet,
  FinalSettlementSheet,
} from './FinalSettlementSheet';
import {
  FingerprintDeclarationPrintSheet,
  FingerprintDeclarationSheet,
} from './FingerprintDeclarationSheet';
import {
  type CroquisMode,
  HotelCroquisPrintSheet,
  HotelCroquisSheet,
} from './HotelCroquisSheet';
import { LeaveArchiveModal } from './LeaveArchiveModal';
import { LeaveRequestPrintSheet, LeaveRequestSheet } from './LeaveRequestSheet';
import { ManagerArchivePanel } from './ManagerArchivePanel';
import { ManagerDeletedLogModal } from './ManagerDeletedLogModal';
import { PurchaseOrderPrintSheet, PurchaseOrderSheet } from './PurchaseOrderSheet';
import { SalaryDeductionPrintSheet, SalaryDeductionSheet } from './SalaryDeductionSheet';
import {
  WorkCommencementPrintSheet,
  WorkCommencementSheet,
} from './WorkCommencementSheet';
import {
  WorkCompletionPrintSheet,
  WorkCompletionSheet,
} from './WorkCompletionSheet';
import {
  WorkerTerminationPrintSheet,
  WorkerTerminationSheet,
} from './WorkerTerminationSheet';

interface RoomsTabProps {
  accounts: AccountsSheetData;
  leaveRequest: LeaveRequestData;
  purchaseOrder: PurchaseOrderData;
  workCommencement: WorkCommencementData;
  workCompletion: WorkCompletionData;
  salaryDeduction: SalaryDeductionData;
  finalSettlement: FinalSettlementData;
  employeeProfile: EmployeeProfileData;
  disbursementApproval: DisbursementApprovalData;
  workerTermination: WorkerTerminationData;
  fingerprintDeclaration: FingerprintDeclarationData;
  custodyReceipt: CustodyReceiptData;
  certificates?: CertificatePermitItem[];
  templateImages?: Record<string, string>;
  managerArchive: ManagerSavedRecord[];
  accountsArchive?: AccountsSavedRecord[];
  leaveArchive?: LeaveSavedRecord[];
  custodyArchive?: CustodySavedRecord[];
  deletedManagerRecords?: ManagerSavedRecord[];
  rooms: RoomItem[];
  layoutMode?: LayoutMode;
  activeFinanceTab?: FinanceTab;
  onChangeFinanceTab?: (tab: FinanceTab) => void;
  isManagerUnlocked?: boolean;
  managerSubTab?: ManagerSubTab;
  onChangeManagerSubTab?: (tab: ManagerSubTab) => void;
  onRequestManagerUnlock?: () => void;
  onLockManager?: () => void;
  croquisMode?: CroquisMode;
  onChangeCroquisMode?: (mode: CroquisMode) => void;
  sessionToken?: string | null;
  isGuest?: boolean;
  vaultStaffNames?: string[];
  onRefreshVaultStaffNames?: () => Promise<string[]>;
  onVerifyVaultPassword?: (
    staffName: string,
    password: string
  ) => Promise<{ ok: boolean; staffName?: string; error?: string }>;
  onSetAccountsRiyalCount: (denom: AccountsRiyalDenom, count: number) => void;
  onSetAccountsDollarCount: (denom: AccountsDollarDenom, count: number) => void;
  onUpdateAccountsSheet: (
    patch: Partial<
      Pick<
        AccountsSheetData,
        | 'date'
        | 'riyalCounts'
        | 'dollarRate'
        | 'sebalAlmasy'
        | 'sebal'
        | 'sebalPlus'
        | 'insurance'
        | 'accounts'
        | 'signature'
        | 'linkedHotel'
        | 'hotelRiyalBreakdowns'
      >
    >
  ) => void;
  onClearAccountsSheet: () => void;
  onUpdateLeaveRequest: (patch: Partial<LeaveRequestData>) => void;
  onClearLeaveRequest: () => void;
  onUpdatePurchaseOrder: (patch: Partial<PurchaseOrderData>) => void;
  onUpdatePurchaseOrderRow: (index: number, patch: Partial<PurchaseOrderRow>) => void;
  onAddPurchaseOrderRow: () => void;
  onRemovePurchaseOrderRow?: () => void;
  onClearPurchaseOrder: () => void;
  onUpdateWorkCommencement: (patch: Partial<WorkCommencementData>) => void;
  onClearWorkCommencement: () => void;
  onUpdateWorkCompletion: (patch: Partial<WorkCompletionData>) => void;
  onClearWorkCompletion: () => void;
  onUpdateSalaryDeduction: (patch: Partial<SalaryDeductionData>) => void;
  onClearSalaryDeduction: () => void;
  onUpdateFinalSettlement: (patch: Partial<FinalSettlementData>) => void;
  onClearFinalSettlement: () => void;
  onUpdateEmployeeProfile: (patch: Partial<EmployeeProfileData>) => void;
  onClearEmployeeProfile: () => void;
  onUpdateDisbursementApproval: (patch: Partial<DisbursementApprovalData>) => void;
  onClearDisbursementApproval: () => void;
  onUpdateWorkerTermination: (patch: Partial<WorkerTerminationData>) => void;
  onClearWorkerTermination: () => void;
  onUpdateFingerprintDeclaration: (patch: Partial<FingerprintDeclarationData>) => void;
  onClearFingerprintDeclaration: () => void;
  onUpdateCustodyReceipt: (patch: Partial<CustodyReceiptData>) => void;
  onUpdateCustodyReceiptRow: (index: number, patch: Partial<CustodyReceiptRow>) => void;
  onAddCustodyReceiptRow: () => void;
  onRemoveCustodyReceiptRow?: () => void;
  onClearCustodyReceipt: () => void;
  onSaveManagerRecord: (folder: ManagerRecordFolder) => ManagerSavedRecord | null;
  onLoadManagerRecord: (recordId: string) => ManagerSavedRecord | null;
  onDeleteManagerRecord: (recordId: string) => void;
  onRestoreDeletedManagerRecord?: (recordId: string) => ManagerSavedRecord | null;
  onPurgeDeletedManagerRecord?: (recordId: string) => void;
  onClearDeletedManagerRecords?: () => void;
  onSaveAccountsRecord?: (savedBy?: string) => AccountsSavedRecord | null;
  onLoadAccountsRecord?: (recordId: string) => AccountsSavedRecord | null;
  onDeleteAccountsRecord?: (recordId: string) => void;
  onSaveLeaveRecord?: () => LeaveSavedRecord | null;
  onLoadLeaveRecord?: (recordId: string) => LeaveSavedRecord | null;
  onDeleteLeaveRecord?: (recordId: string) => void;
  onSaveCustodyRecord?: () => CustodySavedRecord | null;
  onLoadCustodyRecord?: (recordId: string) => CustodySavedRecord | null;
  onDeleteCustodyRecord?: (recordId: string) => void;
  onAddRooms: (
    numbers: string[],
    type: RoomType,
    status: RoomStatus
  ) => { addedCount: number; skippedNumbers: string[] };
  onAddBatchExtractedRooms: (
    entries: Array<{ number: string; type: RoomType }>,
    status: RoomStatus,
    companyId?: string
  ) => { addedCount: number; skippedNumbers: string[] };
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

type InputMode = 'manual' | 'camera' | 'paste';

interface ExtractedRoomEntry {
  number: string;
  type: RoomType;
}

const MAX_UPLOAD_DIMENSION = 3072;
const MAX_DIRECT_FILE_BYTES = 1_500_000;
const DIRECT_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة من الجهاز.'));
    reader.readAsDataURL(file);
  });
}

async function prepareImageForUpload(
  file: File
): Promise<{ dataUrl: string; mimeType: string }> {
  const originalDataUrl = await readFileAsDataUrl(file);
  if (!originalDataUrl) {
    throw new Error('ملف الصورة فارغ أو غير صالح.');
  }

  const originalMime = (file.type || '').toLowerCase();
  const shouldInspectOrCompress =
    file.size > MAX_DIRECT_FILE_BYTES || !DIRECT_MIME_TYPES.has(originalMime);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      const maxDim = Math.max(width, height);
      if (
        !width ||
        !height ||
        (!shouldInspectOrCompress && maxDim <= MAX_UPLOAD_DIMENSION)
      ) {
        resolve({
          dataUrl: originalDataUrl,
          mimeType: DIRECT_MIME_TYPES.has(originalMime) ? originalMime : 'image/jpeg',
        });
        return;
      }

      const scale = maxDim > MAX_UPLOAD_DIMENSION ? MAX_UPLOAD_DIMENSION / maxDim : 1;
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({
          dataUrl: originalDataUrl,
          mimeType: DIRECT_MIME_TYPES.has(originalMime) ? originalMime : 'image/jpeg',
        });
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      try {
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.92);
        resolve({
          dataUrl: compressedUrl,
          mimeType: 'image/jpeg',
        });
      } catch {
        resolve({
          dataUrl: originalDataUrl,
          mimeType: DIRECT_MIME_TYPES.has(originalMime) ? originalMime : 'image/jpeg',
        });
      }
    };
    img.onerror = () => {
      resolve({
        dataUrl: originalDataUrl,
        mimeType: originalMime || 'image/jpeg',
      });
    };
    img.src = originalDataUrl;
  });
}

export function RoomsTab({
  accounts,
  leaveRequest,
  purchaseOrder,
  workCommencement,
  workCompletion,
  salaryDeduction,
  finalSettlement,
  employeeProfile,
  disbursementApproval,
  workerTermination,
  fingerprintDeclaration,
  custodyReceipt,
  certificates = [],
  templateImages = {},
  managerArchive,
  accountsArchive = [],
  leaveArchive = [],
  custodyArchive = [],
  deletedManagerRecords = [],
  rooms,
  layoutMode = 'mobile',
  activeFinanceTab: controlledFinanceTab,
  onChangeFinanceTab,
  isManagerUnlocked = false,
  managerSubTab: controlledManagerSubTab,
  onChangeManagerSubTab,
  onRequestManagerUnlock,
  onLockManager,
  croquisMode: controlledCroquisMode,
  onChangeCroquisMode,
  sessionToken,
  isGuest,
  vaultStaffNames,
  onRefreshVaultStaffNames,
  onVerifyVaultPassword,
  onSetAccountsRiyalCount,
  onSetAccountsDollarCount,
  onUpdateAccountsSheet,
  onClearAccountsSheet,
  onUpdateLeaveRequest,
  onClearLeaveRequest,
  onUpdatePurchaseOrder,
  onUpdatePurchaseOrderRow,
  onAddPurchaseOrderRow,
  onRemovePurchaseOrderRow,
  onClearPurchaseOrder,
  onUpdateWorkCommencement,
  onClearWorkCommencement,
  onUpdateWorkCompletion,
  onClearWorkCompletion,
  onUpdateSalaryDeduction,
  onClearSalaryDeduction,
  onUpdateFinalSettlement,
  onClearFinalSettlement,
  onUpdateEmployeeProfile,
  onClearEmployeeProfile,
  onUpdateDisbursementApproval,
  onClearDisbursementApproval,
  onUpdateWorkerTermination,
  onClearWorkerTermination,
  onUpdateFingerprintDeclaration,
  onClearFingerprintDeclaration,
  onUpdateCustodyReceipt,
  onUpdateCustodyReceiptRow,
  onAddCustodyReceiptRow,
  onRemoveCustodyReceiptRow,
  onClearCustodyReceipt,
  onSaveManagerRecord,
  onLoadManagerRecord,
  onDeleteManagerRecord,
  onRestoreDeletedManagerRecord,
  onPurgeDeletedManagerRecord,
  onClearDeletedManagerRecords,
  onSaveAccountsRecord,
  onLoadAccountsRecord,
  onDeleteAccountsRecord,
  onSaveLeaveRecord,
  onLoadLeaveRecord,
  onDeleteLeaveRecord,
  onSaveCustodyRecord,
  onLoadCustodyRecord,
  onDeleteCustodyRecord,
  onAddRooms,
  onAddBatchExtractedRooms,
  onNotify,
}: RoomsTabProps) {
  const [internalFinanceTab, setInternalFinanceTab] = useState<FinanceTab>('accounts');
  const [internalManagerSubTab, setInternalManagerSubTab] = useState<ManagerSubTab>('purchase');
  const [internalCroquisMode, setInternalCroquisMode] = useState<CroquisMode>('hajj');
  const activeFinanceTab = controlledFinanceTab ?? internalFinanceTab;
  const setActiveFinanceTab = onChangeFinanceTab ?? setInternalFinanceTab;
  const activeManagerSubTab = controlledManagerSubTab ?? internalManagerSubTab;
  const setActiveManagerSubTab = onChangeManagerSubTab ?? setInternalManagerSubTab;
  const croquisMode = controlledCroquisMode ?? internalCroquisMode;
  const setCroquisMode = onChangeCroquisMode ?? setInternalCroquisMode;
  const isLaptop = layoutMode === 'laptop';
  const [confirmClearAccounts, setConfirmClearAccounts] = useState(false);
  const [confirmClearLeave, setConfirmClearLeave] = useState(false);
  const [confirmClearPurchase, setConfirmClearPurchase] = useState(false);
  const [confirmClearWork, setConfirmClearWork] = useState(false);
  const [confirmClearCompletion, setConfirmClearCompletion] = useState(false);
  const [confirmClearDeduction, setConfirmClearDeduction] = useState(false);
  const [confirmClearSettlement, setConfirmClearSettlement] = useState(false);
  const [confirmClearProfile, setConfirmClearProfile] = useState(false);
  const [confirmClearDisbursement, setConfirmClearDisbursement] = useState(false);
  const [confirmClearTermination, setConfirmClearTermination] = useState(false);
  const [confirmClearFingerprint, setConfirmClearFingerprint] = useState(false);
  const [confirmClearCustody, setConfirmClearCustody] = useState(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [accountsArchiveOpen, setAccountsArchiveOpen] = useState(false);
  const [openSavePickerSignal, setOpenSavePickerSignal] = useState(0);
  const [leaveArchiveOpen, setLeaveArchiveOpen] = useState(false);
  const [custodyArchiveOpen, setCustodyArchiveOpen] = useState(false);
  const [deletedLogModalOpen, setDeletedLogModalOpen] = useState(false);
  const [activeCertId, setActiveCertId] = useState('');
  const [activeCertFolder, setActiveCertFolder] =
    useState<CertificatesFolderTab>('certificates');

  const effectiveCertId = useMemo(() => {
    if (activeCertId && certificates.some((c) => c.id === activeCertId)) {
      return activeCertId;
    }
    return certificates[0]?.id || '';
  }, [activeCertId, certificates]);
  const activeCertificate = useMemo(
    () => certificates.find((c) => c.id === effectiveCertId) || certificates[0] || null,
    [certificates, effectiveCertId]
  );

  const deletedLogCount = deletedManagerRecords.length;

  const handleSaveCurrentManagerForm = (folder: ManagerRecordFolder) => {
    const saved = onSaveManagerRecord(folder);
    if (saved) {
      onNotify(
        `تم حفظ المستند في ${MANAGER_FOLDER_LABELS[folder]} (${saved.savedDateStr} · ${saved.savedTimeStr})`,
        'teal'
      );
    }
  };

  const handleRequestVaultSaveFromArchive = () => {
    if (isGuest) {
      onNotify('وضع الضيف للمشاهدة فقط — سجّل الدخول للتعديل.', 'amber');
      return;
    }
    setAccountsArchiveOpen(false);
    setActiveFinanceTab('accounts');
    setOpenSavePickerSignal((prev) => prev + 1);
  };

  const handleConfirmVaultSave = (staffName: VaultStaffName) => {
    const saved = onSaveAccountsRecord?.(staffName);
    if (saved) {
      onNotify(
        `تم حفظ الخزنة باسم "${staffName}" (${saved.savedDayName} ${saved.savedDateStr} · ${saved.savedTimeStr})`,
        'teal'
      );
    }
  };

  const handleSaveLeaveArchive = () => {
    const saved = onSaveLeaveRecord?.();
    if (saved) {
      onNotify(
        `تم حفظ طلب الإجازة في مجلد "${saved.applicantName}" (${saved.savedDayName} ${saved.savedDateStr} · ${saved.savedTimeStr})`,
        'teal'
      );
    }
  };

  const handleSaveCustodyArchive = () => {
    const saved = onSaveCustodyRecord?.();
    if (saved) {
      onNotify(
        `تم حفظ نموذج استلام العهدة في مجلد "${saved.receiverName}" (${saved.savedDayName} ${saved.savedDateStr} · ${saved.savedTimeStr})`,
        'teal'
      );
    }
  };

  const hasAccountsValue = useMemo(() => {
    const riyalSum = Object.values(accounts.riyalCounts || {}).reduce((s, n) => s + (n || 0), 0);
    const dollarSum = Object.values(accounts.dollarCounts || {}).reduce((s, n) => s + (n || 0), 0);
    return (
      riyalSum > 0 ||
      dollarSum > 0 ||
      (accounts.sebalAlmasy || 0) > 0 ||
      (accounts.sebal || 0) > 0 ||
      (accounts.sebalPlus || 0) > 0 ||
      (accounts.insurance || 0) > 0 ||
      (accounts.accounts || 0) > 0 ||
      (accounts.signature || '').trim().length > 0
    );
  }, [accounts]);

  const [inputMode, setInputMode] = useState<InputMode>('manual');
  const [roomNumberInput, setRoomNumberInput] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [selectedType, setSelectedType] = useState<RoomType>('4');

  // Camera / Image upload extraction state
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [extractedEntries, setExtractedEntries] = useState<ExtractedRoomEntry[]>([]);

  // Room counters
  const roomStats = useMemo(() => {
    const available = rooms.filter((r) => r.status === 'available');
    const departed = rooms.filter((r) => isRoomUnavailable(r));

    const countByType = (list: RoomItem[]) => ({
      '3': list.filter((r) => r.type === '3').length,
      '4': list.filter((r) => r.type === '4').length,
      '5': list.filter((r) => r.type === '5').length,
      '6': list.filter((r) => r.type === '6').length,
    });

    return {
      availableCount: available.length,
      departedCount: departed.length,
      availableByType: countByType(available),
      departedByType: countByType(departed),
    };
  }, [rooms]);

  const parsedTypedFromPaste = useMemo(
    () => parseTypedRoomsFromText(pasteText, selectedType),
    [pasteText, selectedType]
  );

  const parsedFromManual = useMemo(
    () => parseRoomNumbersFromText(roomNumberInput),
    [roomNumberInput]
  );

  const existingNumberSet = useMemo(
    () => new Set(rooms.map((r) => r.number.toUpperCase())),
    [rooms]
  );

  const activeNumbers =
    inputMode === 'paste'
      ? parsedTypedFromPaste.map((p) => p.number)
      : inputMode === 'camera' && extractedEntries.length > 0
        ? extractedEntries.map((e) => e.number)
        : parsedFromManual;

  const cycleExtractedType = (idx: number) => {
    setExtractedEntries((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const nextIdx = (ROOM_TYPES.indexOf(item.type) + 1) % ROOM_TYPES.length;
        return { ...item, type: ROOM_TYPES[nextIdx] };
      })
    );
  };

  const handleSubmitAvailableRooms = () => {
    // Mode 1: Paste with per-room type classification
    if (inputMode === 'paste') {
      if (parsedTypedFromPaste.length === 0) {
        onNotify('يرجى لصق نص يحتوي على أرقام غرف.', 'amber');
        return;
      }
      const { addedCount, skippedNumbers } = onAddBatchExtractedRooms(
        parsedTypedFromPaste,
        'available'
      );
      if (addedCount > 0) {
        const skipMsg =
          skippedNumbers.length > 0
            ? ` (تم تخطي ${skippedNumbers.length} لوجودها مسبقاً)`
            : '';
        onNotify(
          `تمت إضافة ${addedCount} ${addedCount === 1 ? 'غرفة' : 'غرف'} إلى الغرف المتاحة حسب تصنيفها${skipMsg}`,
          'teal'
        );
        setPasteText('');
      } else {
        onNotify(
          `جميع الأرقام المدخلة مسجلة بالفعل (${skippedNumbers.join('، ')})`,
          'amber'
        );
      }
      return;
    }

    // Mode 2: Camera / Image with per-room extracted classification
    if (inputMode === 'camera' && extractedEntries.length > 0) {
      const { addedCount, skippedNumbers } = onAddBatchExtractedRooms(
        extractedEntries,
        'available'
      );
      if (addedCount > 0) {
        const skipMsg =
          skippedNumbers.length > 0
            ? ` (تم تخطي ${skippedNumbers.length} لوجودها مسبقاً)`
            : '';
        onNotify(
          `تمت إضافة ${addedCount} غرفة إلى الغرف المتاحة حسب تصنيفها${skipMsg}`,
          'teal'
        );
        setExtractedEntries([]);
        setImagePreviewUrl('');
        setRoomNumberInput('');
      } else {
        onNotify(
          `جميع الغرف المستخرجة مسجلة بالفعل (${skippedNumbers.join('، ')})`,
          'amber'
        );
      }
      return;
    }

    // Mode 3: Manual entry (or manually typed numbers in camera fallback)
    const numbers = parseRoomNumbersFromText(roomNumberInput);
    if (numbers.length === 0) {
      onNotify('يرجى إدخال رقم غرفة واحد على الأقل.', 'amber');
      return;
    }

    const { addedCount, skippedNumbers } = onAddRooms(numbers, selectedType, 'available');
    if (addedCount > 0) {
      const skipMsg =
        skippedNumbers.length > 0
          ? ` (تم تخطي ${skippedNumbers.length} لوجودها مسبقاً)`
          : '';
      onNotify(
        `تمت إضافة ${addedCount} ${addedCount === 1 ? 'غرفة' : 'غرف'} إلى الغرف المتاحة${skipMsg}`,
        'teal'
      );
      setRoomNumberInput('');
    } else {
      onNotify(
        `جميع الأرقام المدخلة مسجلة بالفعل (${skippedNumbers.join('، ')})`,
        'amber'
      );
    }
  };

  const handleCameraOrImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCameraError('');
    setExtractedEntries([]);
    setIsAnalyzingImage(true);

    if (isGuest) {
      setCameraError('وضع الضيف للمشاهدة فقط — سجّل الدخول لتحليل الصور.');
      setIsAnalyzingImage(false);
      return;
    }

    try {
      const prepared = await prepareImageForUpload(file);
      setImagePreviewUrl(prepared.dataUrl);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (sessionToken) {
        headers.Authorization = `Bearer ${sessionToken}`;
      }

      const res = await fetch('/api/extract-rooms', {
        method: 'POST',
        credentials: 'same-origin',
        headers,
        body: JSON.stringify({
          imageBase64: prepared.dataUrl,
          mimeType: prepared.mimeType,
        }),
      });

      const rawText = await res.text();
      let data: {
        error?: string;
        rooms?: ExtractedRoomEntry[];
      } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as { error?: string; rooms?: ExtractedRoomEntry[] };
        } catch {
          data = {};
        }
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        setCameraError(
          'خدمة قراءة الصور بالذكاء الاصطناعي غير متاحة على الاستضافة الثابتة بدون خادم — تأكد من ربط المستودع مع إعداد GEMINI_API_KEY في Cloudflare Pages أو استخدم رابط AI Studio.'
        );
        return;
      }

      if (!res.ok) {
        if (res.status === 413) {
          setCameraError('حجم الصورة كبير جداً، يرجى اختيار صورة أصغر.');
        } else if (res.status === 401) {
          setCameraError(
            data.error || 'انتهت جلسة الدخول — يرجى إعادة تسجيل الدخول لتفعيل قراءة الصور.'
          );
        } else if (res.status === 503) {
          setCameraError(
            data.error || 'تشهد خدمة قراءة الصور ضغطاً مؤقتاً حالياً، يرجى إعادة المحاولة بعد ثوانٍ.'
          );
        } else {
          setCameraError(data.error || 'تعذر قراءة الصورة.');
        }
        return;
      }

      const rawList: ExtractedRoomEntry[] = Array.isArray(data.rooms) ? data.rooms : [];
      const seen = new Set<string>();
      const list: ExtractedRoomEntry[] = rawList
        .map((item) => ({
          number: normalizeDigits(String(item.number || '')).trim().toUpperCase(),
          type: (ROOM_TYPES.includes(item.type) ? item.type : '4') as RoomType,
        }))
        .filter((item) => {
          if (!item.number || seen.has(item.number)) return false;
          seen.add(item.number);
          return true;
        })
        .sort((a, b) => a.number.localeCompare(b.number, 'en', { numeric: true }));

      setExtractedEntries(list);
      if (list.length > 0) {
        onNotify(`تم استخراج وفرز ${list.length} غرفة من الصورة حسب نوعها بنجاح.`, 'teal');
      } else {
        setCameraError('لم يتم العثور على أرقام غرف واضحة في الصورة.');
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'حدث خطأ أثناء الاتصال بالخادم لقراءة الصورة.';
      setCameraError(msg);
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  const activeFinanceNode =
    activeFinanceTab === 'manager' ? (
      !isManagerUnlocked ? (
        <div className="rounded-2xl border border-white/15 bg-[#141918] p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-teal-400" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-white">قسم خاص المدير مقفل</h3>
            <p className="text-xs sm:text-sm text-slate-400">
              يتطلب الدخول إلى طلب الشراء وإقرار مباشرة العمل إدخال كلمة السر.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRequestManagerUnlock?.()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>إدخال كلمة سر خاص المدير</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Manager Section Header + Sub-options */}
          <div className="rounded-2xl border border-teal-500/25 bg-[#141918] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveManagerSubTab('purchase')}
                aria-pressed={activeManagerSubTab === 'purchase'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'purchase'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <ShoppingCart className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>طلب الشراء</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('commencement')}
                aria-pressed={activeManagerSubTab === 'commencement'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'commencement'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <FileCheck2 className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>إقرار مباشرة العمل</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('completion')}
                aria-pressed={activeManagerSubTab === 'completion'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'completion'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <ClipboardCheck className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>نموذج انجاز عمل</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('deduction')}
                aria-pressed={activeManagerSubTab === 'deduction'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'deduction'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <FileMinus2 className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>إشعار خصم راتب</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('settlement')}
                aria-pressed={activeManagerSubTab === 'settlement'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'settlement'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <FileCheck className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>إشعار مخالصة نهائية</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('profile')}
                aria-pressed={activeManagerSubTab === 'profile'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'profile'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <UserCheck className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>نموذج تعريف بالموظف</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('disbursement')}
                aria-pressed={activeManagerSubTab === 'disbursement'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'disbursement'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <Banknote className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>نموذج تعميد بالصرف</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('termination')}
                aria-pressed={activeManagerSubTab === 'termination'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'termination'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <UserX className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>إشعار إنهاء خدمات عامل</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveManagerSubTab('fingerprint')}
                aria-pressed={activeManagerSubTab === 'fingerprint'}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeManagerSubTab === 'fingerprint'
                    ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                    : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <Fingerprint className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>نموذج إقرار إضافة بصمة</span>
              </button>
            </div>
          </div>

          {/* Centered Sticky Bar for "سجل" + "قفل القسم" directly above Clear ("مسح") button */}
          <div className="sticky top-2 z-20 flex justify-center pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center justify-center gap-2.5 px-3 py-1.5 rounded-2xl bg-[#141918]/95 backdrop-blur-md border border-white/15 shadow-lg">
              <button
                type="button"
                onClick={() => setDeletedLogModalOpen(true)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <History className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>سجل</span>
                {deletedLogCount > 0 && (
                  <span className="font-mono-num min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {deletedLogCount}
                  </span>
                )}
              </button>

              {onLockManager && (
                <button
                  type="button"
                  onClick={onLockManager}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>قفل القسم</span>
                </button>
              )}
            </div>
          </div>

          {templateImages[`manager:${activeManagerSubTab}`] ? (
            <CustomTemplateSheetView
              title={MANAGER_FOLDER_LABELS[activeManagerSubTab]}
              imageUrl={templateImages[`manager:${activeManagerSubTab}`]}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm(activeManagerSubTab)}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'commencement' ? (
            <WorkCommencementSheet
              data={workCommencement}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateWorkCommencement}
              onRequestClear={() => setConfirmClearWork(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('commencement')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'completion' ? (
            <WorkCompletionSheet
              data={workCompletion}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateWorkCompletion}
              onRequestClear={() => setConfirmClearCompletion(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('completion')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'deduction' ? (
            <SalaryDeductionSheet
              data={salaryDeduction}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateSalaryDeduction}
              onRequestClear={() => setConfirmClearDeduction(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('deduction')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'settlement' ? (
            <FinalSettlementSheet
              data={finalSettlement}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateFinalSettlement}
              onRequestClear={() => setConfirmClearSettlement(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('settlement')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'profile' ? (
            <EmployeeProfileSheet
              data={employeeProfile}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateEmployeeProfile}
              onRequestClear={() => setConfirmClearProfile(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('profile')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'disbursement' ? (
            <DisbursementApprovalSheet
              data={disbursementApproval}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateDisbursementApproval}
              onRequestClear={() => setConfirmClearDisbursement(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('disbursement')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'termination' ? (
            <WorkerTerminationSheet
              data={workerTermination}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateWorkerTermination}
              onRequestClear={() => setConfirmClearTermination(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('termination')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : activeManagerSubTab === 'fingerprint' ? (
            <FingerprintDeclarationSheet
              data={fingerprintDeclaration}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdateFingerprintDeclaration}
              onRequestClear={() => setConfirmClearFingerprint(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('fingerprint')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          ) : (
            <PurchaseOrderSheet
              purchaseOrder={purchaseOrder}
              isGuest={isGuest}
              archiveCount={managerArchive.length}
              onUpdate={onUpdatePurchaseOrder}
              onUpdateRow={onUpdatePurchaseOrderRow}
              onAddRow={onAddPurchaseOrderRow}
              onRemoveRow={onRemovePurchaseOrderRow}
              onRequestClear={() => setConfirmClearPurchase(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={() => handleSaveCurrentManagerForm('purchase')}
              onOpenArchive={() => setArchiveModalOpen(true)}
            />
          )}
        </div>
      )
    ) : activeFinanceTab === 'leave' ? (
      templateImages.leave ? (
        <CustomTemplateSheetView
          title="طلب إجازة"
          imageUrl={templateImages.leave}
          isGuest={isGuest}
          archiveCount={leaveArchive.length}
          onPrint={() => {
            window.focus();
            window.print();
          }}
          onSaveArchive={handleSaveLeaveArchive}
          onOpenArchive={() => setLeaveArchiveOpen(true)}
        />
      ) : (
        <LeaveRequestSheet
          leaveRequest={leaveRequest}
          isGuest={isGuest}
          archiveCount={leaveArchive.length}
          onUpdate={onUpdateLeaveRequest}
          onRequestClear={() => setConfirmClearLeave(true)}
          onPrint={() => {
            window.focus();
            window.print();
          }}
          onSaveArchive={handleSaveLeaveArchive}
          onOpenArchive={() => setLeaveArchiveOpen(true)}
        />
      )
    ) : activeFinanceTab === 'certificates' ? (
      <CertificatesPermitsSheet
        certificates={certificates}
        activeCertId={effectiveCertId}
        activeFolder={activeCertFolder}
        templateImages={templateImages}
        onSelectCert={setActiveCertId}
        onSelectFolder={setActiveCertFolder}
        leaveFolderContent={
          templateImages.leave ? (
            <CustomTemplateSheetView
              title="طلب إجازة"
              imageUrl={templateImages.leave}
              isGuest={isGuest}
              archiveCount={leaveArchive.length}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={handleSaveLeaveArchive}
              onOpenArchive={() => setLeaveArchiveOpen(true)}
            />
          ) : (
            <LeaveRequestSheet
              leaveRequest={leaveRequest}
              isGuest={isGuest}
              archiveCount={leaveArchive.length}
              onUpdate={onUpdateLeaveRequest}
              onRequestClear={() => setConfirmClearLeave(true)}
              onPrint={() => {
                window.focus();
                window.print();
              }}
              onSaveArchive={handleSaveLeaveArchive}
              onOpenArchive={() => setLeaveArchiveOpen(true)}
            />
          )
        }
        croquisFolderContent={
          templateImages[`croquis:${croquisMode}`] ? (
            <CustomTemplateSheetView
              title={
                croquisMode === 'hajj'
                  ? 'كروكي الحج — فندق سبال بلس'
                  : 'كروكي العمرة — فندق سبال بلس'
              }
              imageUrl={templateImages[`croquis:${croquisMode}`]}
              headerControls={
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCroquisMode('hajj')}
                    aria-pressed={croquisMode === 'hajj'}
                    className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border text-sm sm:text-base font-bold transition-colors shadow-sm ${
                      croquisMode === 'hajj'
                        ? 'border-[#4BB5A9]/80 bg-[#122422] text-white'
                        : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/40 hover:text-white'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        croquisMode === 'hajj' ? 'bg-[#4BB5A9]' : 'bg-slate-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span>كروكي الحج</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCroquisMode('umrah')}
                    aria-pressed={croquisMode === 'umrah'}
                    className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border text-sm sm:text-base font-bold transition-colors shadow-sm ${
                      croquisMode === 'umrah'
                        ? 'border-amber-400/80 bg-[#2B1E11] text-amber-200'
                        : 'border-white/10 bg-[#141918] text-slate-300 hover:border-amber-400/40 hover:text-white'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        croquisMode === 'umrah' ? 'bg-[#F3B773]' : 'bg-slate-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span>كروكي العمرة</span>
                  </button>
                </div>
              }
              onPrint={() => {
                window.focus();
                window.print();
              }}
            />
          ) : (
            <HotelCroquisSheet
              mode={croquisMode}
              onModeChange={setCroquisMode}
              onPrint={() => {
                window.focus();
                window.print();
              }}
            />
          )
        }
        onPrint={() => {
          window.focus();
          window.print();
        }}
      />
    ) : activeFinanceTab === 'croquis' ? (
      templateImages[`croquis:${croquisMode}`] ? (
        <CustomTemplateSheetView
          title={
            croquisMode === 'hajj'
              ? 'كروكي الحج — فندق سبال بلس'
              : 'كروكي العمرة — فندق سبال بلس'
          }
          imageUrl={templateImages[`croquis:${croquisMode}`]}
          headerControls={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setCroquisMode('hajj')}
                aria-pressed={croquisMode === 'hajj'}
                className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border text-sm sm:text-base font-bold transition-colors shadow-sm ${
                  croquisMode === 'hajj'
                    ? 'border-[#4BB5A9]/80 bg-[#122422] text-white'
                    : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/40 hover:text-white'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    croquisMode === 'hajj' ? 'bg-[#4BB5A9]' : 'bg-slate-600'
                  }`}
                  aria-hidden="true"
                />
                <span>كروكي الحج</span>
              </button>

              <button
                type="button"
                onClick={() => setCroquisMode('umrah')}
                aria-pressed={croquisMode === 'umrah'}
                className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border text-sm sm:text-base font-bold transition-colors shadow-sm ${
                  croquisMode === 'umrah'
                    ? 'border-amber-400/80 bg-[#2B1E11] text-amber-200'
                    : 'border-white/10 bg-[#141918] text-slate-300 hover:border-amber-400/40 hover:text-white'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    croquisMode === 'umrah' ? 'bg-[#F3B773]' : 'bg-slate-600'
                  }`}
                  aria-hidden="true"
                />
                <span>كروكي العمرة</span>
              </button>
            </div>
          }
          onPrint={() => {
            window.focus();
            window.print();
          }}
        />
      ) : (
        <HotelCroquisSheet
          mode={croquisMode}
          onModeChange={setCroquisMode}
          onPrint={() => {
            window.focus();
            window.print();
          }}
        />
      )
    ) : activeFinanceTab === 'custody' ? (
      templateImages.custody ? (
        <CustomTemplateSheetView
          title="نموذج استلام عهدة"
          imageUrl={templateImages.custody}
          isGuest={isGuest}
          archiveCount={custodyArchive.length}
          onPrint={() => {
            window.focus();
            window.print();
          }}
          onSaveArchive={handleSaveCustodyArchive}
          onOpenArchive={() => setCustodyArchiveOpen(true)}
        />
      ) : (
        <CustodyReceiptSheet
          data={custodyReceipt}
          isGuest={isGuest}
          archiveCount={custodyArchive.length}
          onUpdate={onUpdateCustodyReceipt}
          onUpdateRow={onUpdateCustodyReceiptRow}
          onAddRow={onAddCustodyReceiptRow}
          onRemoveRow={onRemoveCustodyReceiptRow}
          onRequestClear={() => setConfirmClearCustody(true)}
          onPrint={() => {
            window.focus();
            window.print();
          }}
          onSaveArchive={handleSaveCustodyArchive}
          onOpenArchive={() => setCustodyArchiveOpen(true)}
        />
      )
    ) : (
      <AccountsSheet
        accounts={accounts}
        layoutMode={layoutMode}
        isGuest={isGuest}
        archiveCount={accountsArchive.length}
        vaultStaffNames={vaultStaffNames}
        onRefreshVaultStaffNames={onRefreshVaultStaffNames}
        onVerifyVaultPassword={
          onVerifyVaultPassword ||
          (async () => ({
            ok: false,
            error: 'خدمة التحقق من كلمة المرور غير متاحة حالياً.',
          }))
        }
        onConfirmSaveVault={handleConfirmVaultSave}
        openSavePickerSignal={openSavePickerSignal}
        onSetRiyalCount={onSetAccountsRiyalCount}
        onSetDollarCount={onSetAccountsDollarCount}
        onUpdateSheet={onUpdateAccountsSheet}
        onRequestClear={() => setConfirmClearAccounts(true)}
        onPrint={() => {
          window.focus();
          window.print();
        }}
        onOpenArchive={() => setAccountsArchiveOpen(true)}
      />
    );

  const manualEntryCard = (
    <div
      className={`border border-white/10 rounded-2xl p-5 ${
        isLaptop ? 'bg-[#151F28] shadow-xl' : 'bg-[#121C1B]'
      }`}
    >
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-lg font-bold text-teal-400">إضافة / غرف يدوي</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            أضف غرفة واحدة أو مجموعة غرف عبر الإدخال اليدوي أو الكاميرا/الصورة أو اللصق مع الفرز التلقائي
          </p>
        </div>
      </div>

      {/* Input Mode Segmented Bar */}
      <div
        className={`grid grid-cols-3 gap-1.5 p-1 border border-white/10 rounded-xl mt-4 ${
          isLaptop ? 'bg-[#0F161E]' : 'bg-[#0B1211]'
        }`}
      >
        <button
          type="button"
          onClick={() => setInputMode('manual')}
          className={`min-h-[42px] px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
            inputMode === 'manual'
              ? isLaptop
                ? 'bg-[#169C86] text-white'
                : 'bg-teal-600 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          <span>يدوي</span>
        </button>
        <button
          type="button"
          onClick={() => setInputMode('camera')}
          className={`min-h-[42px] px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
            inputMode === 'camera'
              ? isLaptop
                ? 'bg-[#169C86] text-white'
                : 'bg-teal-600 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>كاميرا / صورة</span>
        </button>
        <button
          type="button"
          onClick={() => setInputMode('paste')}
          className={`min-h-[42px] px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
            inputMode === 'paste'
              ? isLaptop
                ? 'bg-[#169C86] text-white'
                : 'bg-teal-600 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ClipboardPaste className="w-4 h-4" />
          <span>لصق نص</span>
        </button>
      </div>

      {/* Input Controls by Mode */}
      <div className="mt-4 space-y-4">
        {inputMode === 'manual' && (
          <div>
            <label htmlFor="manual-room-input" className="block text-xs font-semibold text-slate-300 mb-2">
              رقم الغرفة (أو عدة أرقام مفصولة بمسافة أو فاصلة)
            </label>
            <input
              id="manual-room-input"
              type="text"
              inputMode="text"
              value={roomNumberInput}
              onChange={(e) => setRoomNumberInput(normalizeDigits(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmitAvailableRooms();
                }
              }}
              placeholder="مثال: 101 أو 101, 102, 103"
              className={`w-full h-12 px-4 rounded-xl border border-white/10 text-slate-100 font-mono-num text-base placeholder:font-sans placeholder:text-sm placeholder:text-slate-500 focus:outline-none focus:border-teal-500 ${
                isLaptop ? 'bg-[#0F161E]' : 'bg-[#0B1211]'
              }`}
            />
          </div>
        )}

        {inputMode === 'camera' && (
          <div className="space-y-3">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleCameraOrImageFile}
              className="hidden"
            />
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              onChange={handleCameraOrImageFile}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isAnalyzingImage}
                className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#0B1211] hover:bg-teal-500/10 border border-teal-500/40 text-teal-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>التقاط بالكاميرا</span>
              </button>

              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                disabled={isAnalyzingImage}
                className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#0B1211] hover:bg-sky-500/10 border border-sky-500/40 text-sky-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span>رفع صورة</span>
              </button>
            </div>

            {imagePreviewUrl && (
              <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0B1211] max-h-44 flex items-center justify-center">
                <img
                  src={imagePreviewUrl}
                  alt="معاينة صورة الغرف"
                  className="max-h-44 object-contain"
                />
              </div>
            )}

            {isAnalyzingImage && (
              <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30 text-xs text-teal-300 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري قراءة أرقام الغرف وتصنيف كل غرفة من الصورة...</span>
              </div>
            )}

            {cameraError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                {cameraError}
              </div>
            )}

            {extractedEntries.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[#0B1211] border border-teal-500/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <span className="text-xs font-bold text-teal-300">
                    تم فرز {extractedEntries.length} غرفة حسب النوع (اضغط على أي غرفة لتعديل نوعها):
                  </span>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto pl-1">
                  {ROOM_TYPES.map((rt) => {
                    const groupItems = extractedEntries
                      .map((item, idx) => ({ item, idx }))
                      .filter(({ item }) => item.type === rt);
                    if (groupItems.length === 0) return null;
                    return (
                      <div
                        key={rt}
                        className="rounded-xl bg-[#121C1B] border border-white/10 p-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-sky-300">{ROOM_TYPE_LABELS[rt]}</span>
                          <span className="font-mono-num text-slate-300">
                            ({groupItems.length})
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {groupItems.map(({ item, idx }) => {
                            const isDup = existingNumberSet.has(item.number.toUpperCase());
                            return (
                              <button
                                key={`${item.number}_${idx}`}
                                type="button"
                                onClick={() => cycleExtractedType(idx)}
                                title={
                                  isDup
                                    ? 'مسجلة مسبقاً · اضغط لتغيير النوع'
                                    : 'اضغط لتغيير النوع'
                                }
                                className={`px-2.5 py-1 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                                  isDup
                                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                                    : 'bg-[#0B1211] border-white/15 hover:border-sky-400/50 text-white'
                                }`}
                              >
                                <span className="font-mono-num font-bold">{item.number}</span>
                                <span className="text-[11px] text-teal-300 font-semibold">
                                  {ROOM_TYPE_LABELS[item.type]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {inputMode === 'paste' && (
          <div className="space-y-3">
            <label htmlFor="paste-room-textarea" className="block text-xs font-semibold text-slate-300">
              ألصق قائمة الغرف (مثل: 101 سداسي، 108 خماسي، 109 رباعي) للفرز التلقائي
            </label>
            <textarea
              id="paste-room-textarea"
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="مثال:&#10;101 سداسي&#10;108 خماسي&#10;109 رباعي"
              className="w-full p-3 rounded-xl bg-[#0B1211] border border-white/10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-500 resize-none"
            />
            {parsedTypedFromPaste.length > 0 && (
              <div className="p-3 rounded-xl bg-[#0B1211] border border-white/10 space-y-2">
                <div className="text-xs text-slate-300 font-semibold">
                  تم فرز ({parsedTypedFromPaste.length}) غرفة:
                </div>
                <div className="flex flex-wrap items-center gap-1.5 max-h-40 overflow-y-auto">
                  {parsedTypedFromPaste.map((entry) => {
                    const isDup = existingNumberSet.has(entry.number);
                    return (
                      <span
                        key={entry.number}
                        className={`px-2 py-0.5 rounded-md border text-xs flex items-center gap-1.5 ${
                          isDup
                            ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                            : 'border-sky-500/30 bg-sky-500/10 text-sky-200'
                        }`}
                        title={isDup ? 'مسجلة مسبقاً' : 'جديدة'}
                      >
                        <span className="font-mono-num font-bold">{entry.number}</span>
                        <span className="text-[11px] text-teal-300">
                          {ROOM_TYPE_LABELS[entry.type]}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Duplicate hint */}
        {activeNumbers.some((n) => existingNumberSet.has(n)) && (
          <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
            تنبيه: الأرقام التالية مسجلة مسبقاً وسيتم تخطيها:{' '}
            <span className="font-mono-num font-semibold">
              {activeNumbers.filter((n) => existingNumberSet.has(n)).join('، ')}
            </span>
          </div>
        )}

        {/* Room Type Selector */}
        <div>
          <span className="block text-xs font-semibold text-slate-300 mb-2">
            نوع الغرفة {inputMode === 'paste' ? '(الافتراضي إذا لم يُذكر في النص)' : ''}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ROOM_TYPES.map((rt) => {
              const active = selectedType === rt;
              return (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setSelectedType(rt)}
                  className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                    active
                      ? isLaptop
                        ? 'bg-[#3B82F6] border-[#3B82F6] text-white shadow-sm'
                        : 'bg-sky-500/20 border-sky-400 text-sky-300 shadow-sm'
                      : isLaptop
                        ? 'bg-[#0F161E] border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                        : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20'
                  }`}
                >
                  {ROOM_TYPE_FULL_LABELS[rt]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Primary Action Button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleSubmitAvailableRooms}
            className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
              isLaptop
                ? 'bg-[#0E8D76] hover:bg-[#12A388]'
                : 'bg-teal-600 hover:bg-teal-500'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>+ إضافة الغرف المتاحة</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div
        className={`${
          isLaptop ? 'w-full space-y-5' : 'max-w-5xl mx-auto space-y-6'
        } print:hidden transition-[max-width] duration-200`}
      >
        {isLaptop ? (
          activeFinanceTab !== 'accounts' ? (
            /* Other sections: full-width without Add Rooms or Available/Unavailable counters */
            <div className="max-w-5xl mx-auto min-w-0">{activeFinanceNode}</div>
          ) : (
            /* Desktop/Laptop 2-Column Workspace matching the attached dashboard design */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Right Column in RTL: Clear button + Add Room card + Compact 2-col room counters */}
              <div className="lg:col-span-5 xl:col-span-4 space-y-4">
                {activeFinanceTab === 'accounts' && (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAccounts(true)}
                    disabled={!hasAccountsValue}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#3B1B21] hover:bg-[#4A2229] disabled:opacity-50 disabled:pointer-events-none border border-rose-500/35 text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>مسح جدول جرد الخزنة بالكامل</span>
                  </button>
                )}

                {manualEntryCard}

                {/* Side-by-side Available & Unavailable room counters matching screenshot */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#151F28] border border-white/10 rounded-2xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-teal-400">الغرف المتاحة</span>
                      <span className="font-mono-num text-2xl font-bold text-teal-400">
                        {roomStats.availableCount}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 text-center">
                      {ROOM_TYPES.map((t) => (
                        <div
                          key={t}
                          className="rounded-lg bg-[#0F161E] border border-white/5 py-1.5 px-1"
                        >
                          <div className="text-[10px] text-slate-400 truncate">
                            {ROOM_TYPE_LABELS[t]}
                          </div>
                          <div className="font-mono-num text-xs font-bold text-teal-300 mt-0.5">
                            {roomStats.availableByType[t]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#151F28] border border-white/10 rounded-2xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-rose-400">الغرف غير المتاحة</span>
                      <span className="font-mono-num text-2xl font-bold text-rose-400">
                        {roomStats.departedCount}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 text-center">
                      {ROOM_TYPES.map((t) => (
                        <div
                          key={t}
                          className="rounded-lg bg-[#0F161E] border border-white/5 py-1.5 px-1"
                        >
                          <div className="text-[10px] text-slate-400 truncate">
                            {ROOM_TYPE_LABELS[t]}
                          </div>
                          <div className="font-mono-num text-xs font-bold text-rose-300 mt-0.5">
                            {roomStats.departedByType[t]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Left Column in RTL: Active Sheet (Vault / Leave / Croquis) */}
              <div className="lg:col-span-7 xl:col-span-8 min-w-0">
                {activeFinanceNode}
              </div>
            </div>
          )
        ) : (
          /* Mobile Stacked Layout (existing design preserved 100%) */
          <>
            {/* Top Section: Vault (Accounts) / Purchase Order / Leave Request / Hotel Croquis / Gemini Switcher */}
            <section className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveFinanceTab('accounts')}
                  aria-pressed={activeFinanceTab === 'accounts'}
                  className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border transition-colors shadow-sm ${
                    activeFinanceTab === 'accounts'
                      ? 'border-[#4BB5A9]/70 bg-[#122422] text-white'
                      : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/35 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1 h-5 rounded-full ${
                      activeFinanceTab === 'accounts' ? 'bg-[#4BB5A9]' : 'bg-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-base sm:text-lg font-bold">جرد الخزنة و اضافة غرف</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isManagerUnlocked) {
                      setActiveFinanceTab('manager');
                    } else {
                      onRequestManagerUnlock?.();
                    }
                  }}
                  aria-pressed={activeFinanceTab === 'manager' && isManagerUnlocked}
                  className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border transition-colors shadow-sm ${
                    activeFinanceTab === 'manager' && isManagerUnlocked
                      ? 'border-[#4BB5A9]/70 bg-[#122422] text-white'
                      : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/35 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1 h-5 rounded-full ${
                      activeFinanceTab === 'manager' && isManagerUnlocked
                        ? 'bg-[#4BB5A9]'
                        : 'bg-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-base sm:text-lg font-bold">خاص المدير</span>
                  {isManagerUnlocked ? (
                    <ShieldCheck className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFinanceTab('leave')}
                  aria-pressed={activeFinanceTab === 'leave'}
                  className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border transition-colors shadow-sm ${
                    activeFinanceTab === 'leave'
                      ? 'border-[#4BB5A9]/70 bg-[#122422] text-white'
                      : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/35 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1 h-5 rounded-full ${
                      activeFinanceTab === 'leave' ? 'bg-[#4BB5A9]' : 'bg-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-base sm:text-lg font-bold">طلب إجازة</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFinanceTab('certificates')}
                  aria-pressed={activeFinanceTab === 'certificates'}
                  className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border transition-colors shadow-sm ${
                    activeFinanceTab === 'certificates'
                      ? 'border-[#4BB5A9]/70 bg-[#122422] text-white'
                      : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/35 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1 h-5 rounded-full ${
                      activeFinanceTab === 'certificates' ? 'bg-[#4BB5A9]' : 'bg-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-base sm:text-lg font-bold">الشهادات والتصاريح</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFinanceTab('croquis')}
                  aria-pressed={activeFinanceTab === 'croquis'}
                  className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border transition-colors shadow-sm ${
                    activeFinanceTab === 'croquis'
                      ? 'border-[#4BB5A9]/70 bg-[#122422] text-white'
                      : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/35 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1 h-5 rounded-full ${
                      activeFinanceTab === 'croquis' ? 'bg-[#4BB5A9]' : 'bg-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-base sm:text-lg font-bold">كروكي الفندق</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFinanceTab('custody')}
                  aria-pressed={activeFinanceTab === 'custody'}
                  className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border transition-colors shadow-sm ${
                    activeFinanceTab === 'custody'
                      ? 'border-[#4BB5A9]/70 bg-[#122422] text-white'
                      : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/35 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1 h-5 rounded-full ${
                      activeFinanceTab === 'custody' ? 'bg-[#4BB5A9]' : 'bg-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-base sm:text-lg font-bold">نموذج استلام عهدة</span>
                </button>

                <a
                  href="https://gemini.google.com/app?hl=ar&pli=1"
                  target={typeof window !== 'undefined' && window.self !== window.top ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  title="فتح Gemini مباشر وتسجيل الدخول بحساب Google"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-indigo-400/40 bg-[#141724] hover:bg-indigo-500/15 text-indigo-200 text-base sm:text-lg font-bold transition-colors shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-indigo-300 shrink-0" />
                  <span>Gemini</span>
                </a>
              </div>

              {activeFinanceNode}
            </section>

            {/* Bottom Section: Add / Manual Rooms (shown ONLY in جرد الخزنة و اضافة غرف) */}
            {activeFinanceTab === 'accounts' && (
              <section className="space-y-5">
                {manualEntryCard}

                {/* Quick Counters Below Entry */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-slate-400">الغرف المتاحة</span>
                      <span className="font-mono-num text-2xl font-bold text-teal-400">
                        {roomStats.availableCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/5 pt-2">
                      {ROOM_TYPES.map((t, idx) => (
                        <span key={t} className="whitespace-nowrap">
                          {idx > 0 && <span className="ml-2 text-slate-600">·</span>}
                          {ROOM_TYPE_LABELS[t]}:{' '}
                          <span className="font-mono-num text-slate-200 font-semibold">
                            {roomStats.availableByType[t]}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-slate-400">الغرف غير المتاحة</span>
                      <span className="font-mono-num text-2xl font-bold text-rose-400">
                        {roomStats.departedCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/5 pt-2">
                      {ROOM_TYPES.map((t, idx) => (
                        <span key={t} className="whitespace-nowrap">
                          {idx > 0 && <span className="ml-2 text-slate-600">·</span>}
                          {ROOM_TYPE_LABELS[t]}:{' '}
                          <span className="font-mono-num text-slate-200 font-semibold">
                            {roomStats.departedByType[t]}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        <ConfirmModal
          isOpen={confirmClearAccounts}
          title="مسح جدول جرد الخزنة"
          description="سيتم تصفير جميع فئات الريال والدولار ومبالغ الخزنة والتوقيع. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح الجدول"
          onConfirm={() => {
            onClearAccountsSheet();
            onNotify('تم مسح جدول جرد الخزنة بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearAccounts(false)}
        />

        <ConfirmModal
          isOpen={confirmClearLeave}
          title="مسح نموذج طلب الإجازة"
          description="سيتم مسح جميع بيانات طلب الإجازة والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح النموذج"
          onConfirm={() => {
            onClearLeaveRequest();
            onNotify('تم مسح نموذج طلب الإجازة بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearLeave(false)}
        />

        <ConfirmModal
          isOpen={confirmClearPurchase}
          title="مسح طلب الشراء"
          description="سيتم مسح جميع الأصناف وبيانات طلب الشراء والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح طلب الشراء"
          onConfirm={() => {
            onClearPurchaseOrder();
            onNotify('تم مسح طلب الشراء بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearPurchase(false)}
        />

        <ConfirmModal
          isOpen={confirmClearWork}
          title="مسح إقرار مباشرة العمل"
          description="سيتم مسح جميع بيانات إقرار مباشرة العمل والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح الإقرار"
          onConfirm={() => {
            onClearWorkCommencement();
            onNotify('تم مسح إقرار مباشرة العمل بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearWork(false)}
        />

        <ConfirmModal
          isOpen={confirmClearCompletion}
          title="مسح نموذج انجاز عمل"
          description="سيتم مسح جميع بيانات نموذج انجاز عمل والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح النموذج"
          onConfirm={() => {
            onClearWorkCompletion();
            onNotify('تم مسح نموذج انجاز عمل بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearCompletion(false)}
        />

        <ConfirmModal
          isOpen={confirmClearCustody}
          title="مسح نموذج استلام عهدة"
          description="سيتم مسح جميع بنود العهدة والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح النموذج"
          onConfirm={() => {
            onClearCustodyReceipt();
            onNotify('تم مسح نموذج استلام عهدة بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearCustody(false)}
        />

        <ManagerArchivePanel
          isOpen={archiveModalOpen && isManagerUnlocked}
          activeSubTab={activeManagerSubTab}
          records={managerArchive}
          isGuest={isGuest}
          onClose={() => setArchiveModalOpen(false)}
          onSaveCurrent={handleSaveCurrentManagerForm}
          onOpenRecord={(rec) => {
            const loaded = onLoadManagerRecord(rec.id);
            if (loaded) {
              setActiveManagerSubTab(loaded.folder);
              onNotify(
                `تم فتح "${loaded.title}" (${loaded.savedDateStr} · ${loaded.savedTimeStr})`,
                'sky'
              );
            }
          }}
          onPrintRecord={(rec) => {
            const loaded = onLoadManagerRecord(rec.id);
            if (loaded) {
              setActiveManagerSubTab(loaded.folder);
              window.setTimeout(() => {
                window.focus();
                window.print();
              }, 90);
            }
          }}
          onDeleteRecord={(recordId) => {
            onDeleteManagerRecord(recordId);
            onNotify('تم حذف المستند من المجلد.', 'amber');
          }}
        />

        <AccountsArchiveModal
          isOpen={accountsArchiveOpen}
          records={accountsArchive}
          staffNames={vaultStaffNames}
          isGuest={isGuest}
          onClose={() => setAccountsArchiveOpen(false)}
          onSaveCurrent={handleRequestVaultSaveFromArchive}
          onOpenRecord={(rec) => {
            const loaded = onLoadAccountsRecord?.(rec.id);
            if (loaded) {
              setActiveFinanceTab('accounts');
              onNotify(
                `تم فتح جرد الخزنة (${loaded.savedDayName} ${loaded.savedDateStr} · ${loaded.savedTimeStr})`,
                'sky'
              );
            }
          }}
          onPrintRecord={(rec) => {
            const loaded = onLoadAccountsRecord?.(rec.id);
            if (loaded) {
              setActiveFinanceTab('accounts');
              window.setTimeout(() => {
                window.focus();
                window.print();
              }, 90);
            }
          }}
          onDeleteRecord={(recordId) => {
            onDeleteAccountsRecord?.(recordId);
            onNotify('تم حذف سجل جرد الخزنة من الأرشيف.', 'amber');
          }}
        />

        <LeaveArchiveModal
          isOpen={leaveArchiveOpen}
          records={leaveArchive}
          isGuest={isGuest}
          onClose={() => setLeaveArchiveOpen(false)}
          onSaveCurrent={handleSaveLeaveArchive}
          onOpenRecord={(rec) => {
            const loaded = onLoadLeaveRecord?.(rec.id);
            if (loaded) {
              setActiveFinanceTab('leave');
              onNotify(
                `تم فتح طلب إجازة "${loaded.applicantName}" (${loaded.savedDayName} ${loaded.savedDateStr})`,
                'sky'
              );
            }
          }}
          onPrintRecord={(rec) => {
            const loaded = onLoadLeaveRecord?.(rec.id);
            if (loaded) {
              setActiveFinanceTab('leave');
              window.setTimeout(() => {
                window.focus();
                window.print();
              }, 90);
            }
          }}
          onDeleteRecord={(recordId) => {
            onDeleteLeaveRecord?.(recordId);
            onNotify('تم حذف طلب الإجازة من الأرشيف.', 'amber');
          }}
        />

        <ConfirmModal
          isOpen={confirmClearDeduction}
          title="مسح إشعار خصم راتب"
          description="سيتم مسح جميع بيانات إشعار خصم الراتب والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح الإشعار"
          onConfirm={() => {
            onClearSalaryDeduction();
            onNotify('تم مسح إشعار خصم راتب بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearDeduction(false)}
        />

        <ConfirmModal
          isOpen={confirmClearSettlement}
          title="مسح إشعار مخالصة نهائية"
          description="سيتم مسح جميع بيانات إشعار المخالصة النهائية والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح الإشعار"
          onConfirm={() => {
            onClearFinalSettlement();
            onNotify('تم مسح إشعار مخالصة نهائية بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearSettlement(false)}
        />

        <ConfirmModal
          isOpen={confirmClearProfile}
          title="مسح نموذج تعريف بالموظف"
          description="سيتم مسح جميع بيانات نموذج تعريف بالموظف والخبرات واللغات والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح النموذج"
          onConfirm={() => {
            onClearEmployeeProfile();
            onNotify('تم مسح نموذج تعريف بالموظف بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearProfile(false)}
        />

        <ConfirmModal
          isOpen={confirmClearDisbursement}
          title="مسح نموذج تعميد بالصرف"
          description="سيتم مسح جميع بيانات نموذج التعميد بالصرف والمبلغ والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح النموذج"
          onConfirm={() => {
            onClearDisbursementApproval();
            onNotify('تم مسح نموذج تعميد بالصرف بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearDisbursement(false)}
        />

        <ConfirmModal
          isOpen={confirmClearTermination}
          title="مسح إشعار إنهاء خدمات عامل"
          description="سيتم مسح جميع بيانات إشعار إنهاء خدمات العامل والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح الإشعار"
          onConfirm={() => {
            onClearWorkerTermination();
            onNotify('تم مسح إشعار إنهاء خدمات عامل بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearTermination(false)}
        />

        <ConfirmModal
          isOpen={confirmClearFingerprint}
          title="مسح نموذج إقرار إضافة بصمة"
          description="سيتم مسح جميع بيانات نموذج إقرار إضافة بصمة والتواقيع الحالية. هل تريد المتابعة؟"
          confirmLabel="نعم، مسح النموذج"
          onConfirm={() => {
            onClearFingerprintDeclaration();
            onNotify('تم مسح نموذج إقرار إضافة بصمة بالكامل.', 'amber');
          }}
          onCancel={() => setConfirmClearFingerprint(false)}
        />

        <CustodyArchiveModal
          isOpen={custodyArchiveOpen}
          records={custodyArchive}
          isGuest={isGuest}
          onClose={() => setCustodyArchiveOpen(false)}
          onSaveCurrent={handleSaveCustodyArchive}
          onOpenRecord={(rec) => {
            const loaded = onLoadCustodyRecord?.(rec.id);
            if (loaded) {
              setActiveFinanceTab('custody');
              onNotify(
                `تم فتح نموذج استلام العهدة "${loaded.receiverName}" (${loaded.savedDayName} ${loaded.savedDateStr})`,
                'sky'
              );
            }
          }}
          onPrintRecord={(rec) => {
            const loaded = onLoadCustodyRecord?.(rec.id);
            if (loaded) {
              setActiveFinanceTab('custody');
              window.setTimeout(() => {
                window.focus();
                window.print();
              }, 90);
            }
          }}
          onDeleteRecord={(recordId) => {
            onDeleteCustodyRecord?.(recordId);
            onNotify('تم حذف نموذج استلام العهدة من الأرشيف.', 'amber');
          }}
        />

        <ManagerDeletedLogModal
          isOpen={deletedLogModalOpen && isManagerUnlocked}
          deletedRecords={deletedManagerRecords}
          isGuest={isGuest}
          onClose={() => setDeletedLogModalOpen(false)}
          onRestoreDeletedRecord={(recordId) => {
            const restored = onRestoreDeletedManagerRecord?.(recordId);
            if (restored) {
              onNotify(`تمت استعادة "${restored.title}" إلى الأرشيف بنجاح.`, 'teal');
            }
          }}
          onPurgeDeletedRecord={(recordId) => {
            onPurgeDeletedManagerRecord?.(recordId);
            onNotify('تمت إزالة المستند من سجل المحذوفات.', 'amber');
          }}
          onClearDeletedRecords={() => {
            onClearDeletedManagerRecords?.();
            onNotify('تم تفريغ سجل محذوفات خاص المدير.', 'amber');
          }}
        />
      </div>

      {/* Dedicated Black & White Print Output for Active Sheet */}
      <div className="hidden print:block">
        {activeFinanceTab === 'leave' ? (
          templateImages.leave ? (
            <CustomTemplatePrintSheet title="طلب إجازة" imageUrl={templateImages.leave} />
          ) : (
            <LeaveRequestPrintSheet leaveRequest={leaveRequest} />
          )
        ) : activeFinanceTab === 'certificates' ? (
          activeCertFolder === 'leave' ? (
            templateImages.leave ? (
              <CustomTemplatePrintSheet title="طلب إجازة" imageUrl={templateImages.leave} />
            ) : (
              <LeaveRequestPrintSheet leaveRequest={leaveRequest} />
            )
          ) : activeCertFolder === 'croquis' ? (
            templateImages[`croquis:${croquisMode}`] ? (
              <CustomTemplatePrintSheet
                title={croquisMode === 'hajj' ? 'كروكي الحج' : 'كروكي العمرة'}
                imageUrl={templateImages[`croquis:${croquisMode}`]}
              />
            ) : (
              <HotelCroquisPrintSheet mode={croquisMode} />
            )
          ) : (
            <CertificatesPermitsPrintSheet
              title={activeCertificate?.title || 'الشهادات والتصاريح'}
              imageUrl={
                activeCertificate ? templateImages[`cert:${activeCertificate.id}`] : undefined
              }
            />
          )
        ) : activeFinanceTab === 'manager' && isManagerUnlocked ? (
          templateImages[`manager:${activeManagerSubTab}`] ? (
            <CustomTemplatePrintSheet
              title={MANAGER_FOLDER_LABELS[activeManagerSubTab]}
              imageUrl={templateImages[`manager:${activeManagerSubTab}`]}
            />
          ) : activeManagerSubTab === 'commencement' ? (
            <WorkCommencementPrintSheet data={workCommencement} />
          ) : activeManagerSubTab === 'completion' ? (
            <WorkCompletionPrintSheet data={workCompletion} />
          ) : activeManagerSubTab === 'deduction' ? (
            <SalaryDeductionPrintSheet data={salaryDeduction} />
          ) : activeManagerSubTab === 'settlement' ? (
            <FinalSettlementPrintSheet data={finalSettlement} />
          ) : activeManagerSubTab === 'profile' ? (
            <EmployeeProfilePrintSheet data={employeeProfile} />
          ) : activeManagerSubTab === 'disbursement' ? (
            <DisbursementApprovalPrintSheet data={disbursementApproval} />
          ) : activeManagerSubTab === 'termination' ? (
            <WorkerTerminationPrintSheet data={workerTermination} />
          ) : activeManagerSubTab === 'fingerprint' ? (
            <FingerprintDeclarationPrintSheet data={fingerprintDeclaration} />
          ) : (
            <PurchaseOrderPrintSheet purchaseOrder={purchaseOrder} />
          )
        ) : activeFinanceTab === 'croquis' ? (
          templateImages[`croquis:${croquisMode}`] ? (
            <CustomTemplatePrintSheet
              title={croquisMode === 'hajj' ? 'كروكي الحج' : 'كروكي العمرة'}
              imageUrl={templateImages[`croquis:${croquisMode}`]}
            />
          ) : (
            <HotelCroquisPrintSheet mode={croquisMode} />
          )
        ) : activeFinanceTab === 'custody' ? (
          templateImages.custody ? (
            <CustomTemplatePrintSheet
              title="نموذج استلام عهدة"
              imageUrl={templateImages.custody}
            />
          ) : (
            <CustodyReceiptPrintSheet data={custodyReceipt} />
          )
        ) : (
          <AccountsPrintSheet accounts={accounts} />
        )}
      </div>
    </>
  );
}
