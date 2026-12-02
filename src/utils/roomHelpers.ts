import type {
  AccountsDollarDenom,
  AccountsRiyalDenom,
  AccountsSavedRecord,
  AccountsSheetData,
  CertificatePermitItem,
  CustodyReceiptData,
  CustodyReceiptRow,
  CustodySavedRecord,
  DenominationValue,
  DisbursementApprovalData,
  EmployeeProfileData,
  FinalSettlementData,
  FingerprintDeclarationData,
  LeaveRequestData,
  LeaveSavedRecord,
  LeaveType,
  ManagerRecordFolder,
  ManagerSavedRecord,
  PurchaseOrderData,
  PurchaseOrderRow,
  RoomItem,
  RoomType,
  SalaryDeductionData,
  SortMode,
  VaultCounts,
  WorkCommencementData,
  WorkCompletionData,
  WorkerTerminationData,
} from '../types/hotel';

export const DENOMINATIONS: readonly DenominationValue[] = [500, 200, 100, 50, 20, 10, 5, 1];
export const ACCOUNTS_RIYAL_DENOMS: readonly AccountsRiyalDenom[] = [
  500, 200, 100, 50, 20, 10, 5, 2, 1,
];
export const ACCOUNTS_DOLLAR_DENOMS: readonly AccountsDollarDenom[] = [100, 50, 20, 10, 5, 1];

export const ROOM_TYPES: readonly RoomType[] = ['3', '4', '5', '6'];

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  '3': 'ثلاثي',
  '4': 'رباعي',
  '5': 'خماسي',
  '6': 'سداسي',
};

export const ROOM_TYPE_FULL_LABELS: Record<RoomType, string> = {
  '3': 'ثلاثي (3)',
  '4': 'رباعي (4)',
  '5': 'خماسي (5)',
  '6': 'سداسي (6)',
};

export function isRoomUnavailable(room: Pick<RoomItem, 'status' | 'hasKey'>): boolean {
  return room.status === 'departed' || Boolean(room.hasKey);
}

export function createEmptyVault(): VaultCounts {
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

export function getTodaySheetDate(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

export function createEmptyAccountsSheet(): AccountsSheetData {
  return {
    date: getTodaySheetDate(),
    riyalCounts: {
      500: 0,
      200: 0,
      100: 0,
      50: 0,
      20: 0,
      10: 0,
      5: 0,
      2: 0,
      1: 0,
    },
    dollarCounts: {
      100: 0,
      50: 0,
      20: 0,
      10: 0,
      5: 0,
      1: 0,
    },
    dollarRate: 3.72,
    sebalAlmasy: 0,
    sebal: 0,
    sebalPlus: 0,
    insurance: 0,
    accounts: 0,
    signature: '',
  };
}

export function getTodayFormDate(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}/${mm}/${dd}`;
}

export function getTodayLeaveDate(): string {
  const now = new Date();
  return `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
}

export function createEmptyLeaveRequest(): LeaveRequestData {
  return {
    requestDate: '',
    applicantName: '',
    jobTitle: '',
    department: '',
    telExt: '',
    startDate: '',
    endDate: '',
    vacationDays: '',
    leaveType: '',
    otherReason: '',
    employeeSignature: '',
    employeeSignDate: '',
    managerOpinion: '',
    managerName: '',
    managerJobTitle: '',
    directManagerSignature: '',
    directManagerDate: '',
    adminManagerSignature: '',
    adminManagerDate: '',
  };
}

export const SEBAL_LOGO_URL = 'https://up6.cc/2026/11/179595004244491.png';
export const ESTABLISHMENT_LOGO_URL = 'https://up6.cc/2026/11/179596437195881.jpg';
export const ARCHIVE_FOLDER_IMAGE_URL = 'https://up6.cc/2026/11/179600470568081.png';
export const PURCHASE_LOGO_URL = SEBAL_LOGO_URL;
export const DEFAULT_PURCHASE_ROW_COUNT = 20;
export const DEFAULT_CUSTODY_ROW_COUNT = 5;

export function getTodayPurchaseDate(): string {
  const now = new Date();
  return `${now.getFullYear()} / ${now.getMonth() + 1} / ${now.getDate()}`;
}

export function createEmptyPurchaseRow(): PurchaseOrderRow {
  return {
    supplyOrderNo: '',
    supplierName: '',
    unitPrice: '',
    quantity: '',
    unit: '',
    itemName: '',
  };
}

export function createEmptyPurchaseOrder(): PurchaseOrderData {
  return {
    organizationName: 'مؤسسة طارق المطرفي لخدمات المعتمرين وإدارة الفنادق',
    hotelName: 'فندق سبال بلس',
    departmentName: 'الإدارة المالية',
    orderNumber: '',
    date: '',
    rows: Array.from({ length: DEFAULT_PURCHASE_ROW_COUNT }, () => createEmptyPurchaseRow()),
    deptHeadSignature: '',
    purchasingManagerSignature: '',
    financeManagerSignature: '',
    storekeeperSignature: '',
  };
}

export function createEmptyWorkCommencement(): WorkCommencementData {
  return {
    organizationName: 'مؤسسة طارق مرزوق المطرفي',
    employeeName: '',
    jobNumber: '',
    orgUnit: '',
    appointmentLetterNo: '',
    department: '',
    jobTitle: '',
    actualStartDate: '',
    empSignName: '',
    empSignature: '',
    empSignDate: '',
    directManagerSignature: '',
    payrollAddedDate: '',
    hrNotes: '',
    payrollOfficerName: '',
    payrollOfficerSignature: '',
    payrollOfficerDate: '',
    hrManagerName: '',
    hrManagerSignature: '',
    hrManagerDate: '',
  };
}

export function createEmptyWorkCompletion(): WorkCompletionData {
  return {
    applicantName: '',
    jobTitle: '',
    department: '',
    telExt: '',
    workTypeAndDate: '',
    completionEndDate: '',
    issueAndRepairDesc: '',
    employeeSignature: '',
    employeeSignDate: '',
    managerOpinion: '',
    managerName: '',
    managerJobTitle: '',
    directManagerSignature: '',
    directManagerDate: '',
    adminManagerSignature: '',
    adminManagerDate: '',
  };
}

export function createEmptySalaryDeduction(): SalaryDeductionData {
  return {
    employeeName: '',
    residencyNumber: '',
    jobTitle: '',
    department: '',
    administration: '',
    deductionReason: '',
    deductionRate: '',
    deductionAmount: '',
    salaryBefore: '',
    salaryAfter: '',
    directManagerSignature: '',
    directManagerDate: '',
    hrOfficerSignature: '',
    hrOfficerDate: '',
  };
}

export function createEmptyFinalSettlement(): FinalSettlementData {
  return {
    employeeName: '',
    nationality: 'مصري الجنسية',
    residencyNumber: '',
    jobTitle: '',
    department: '',
    administration: '',
    hireDate: '',
    endDate: '',
    endDay: '',
    endMonth: '',
    endYear: '',
    terminationReason: '',
    remainingSalary: '',
    endOfServiceAward: '',
    leaveAllowance: '',
    otherEntitlements: '',
    totalEntitlements: '',
    deductions: '',
    netSettlement: '',
    employeeSignature: '',
    employeeSignDate: '',
    directManagerSignature: '',
    directManagerDate: '',
    hrAccountantSignature: '',
    hrAccountantDate: '',
  };
}

export function createEmptyEmployeeProfile(): EmployeeProfileData {
  return {
    dateEn: '',
    dateAr: '',
    positionAppliedEn: '',
    positionAppliedAr: '',
    nameEn: '',
    nameAr: '',
    dobEn: '',
    dobAr: '',
    pobEn: '',
    pobAr: '',
    genderEn: '',
    genderAr: '',
    nationalityEn: '',
    nationalityAr: '',
    religionEn: '',
    religionAr: '',
    idCardNoEn: '',
    idCardNoAr: '',
    passportNoEn: '',
    passportNoAr: '',
    passportIssuedEn: '',
    passportIssuedAr: '',
    passportValidEn: '',
    passportValidAr: '',
    maritalStatusEn: '',
    maritalStatusAr: '',
    presentAddressEn: '',
    presentAddressAr: '',
    teleNoEn: '',
    teleNoAr: '',
    familyAtHotelEn: '',
    familyAtHotelAr: '',
    emergencyNameEn: '',
    emergencyNameAr: '',
    emergencyAddressEn: '',
    emergencyAddressAr: '',
    emergencyTeleEn: '',
    emergencyTeleAr: '',
    militaryStatusEn: '',
    militaryStatusAr: '',
    militaryTempUntil: '',
    educationRows: Array.from({ length: 2 }, () => ({
      school: '',
      fromYear: '',
      toYear: '',
      diploma: '',
    })),
    computerSkillEn: '',
    computerSkillAr: '',
    hobbiesEn: '',
    hobbiesAr: '',
    qualifiedWorkEn: '',
    qualifiedWorkAr: '',
    languageRows: Array.from({ length: 3 }, () => ({
      language: '',
      spoken: '',
      written: '',
      understood: '',
    })),
    currentlyWorking: '',
    prevEmployerEn: '',
    prevEmployerAr: '',
    prevPositionEn: '',
    prevPositionAr: '',
    presentSalaryEn: '',
    presentSalaryAr: '',
    reasonToChangeEn: '',
    reasonToChangeAr: '',
    employmentRows: Array.from({ length: 4 }, () => ({
      reasonForLeaving: '',
      fromDate: '',
      toDate: '',
      grossSalary: '',
      position: '',
      employerNameAddress: '',
    })),
    referenceRows: Array.from({ length: 2 }, () => ({
      name: '',
      position: '',
      address: '',
      teleNo: '',
    })),
    applicantSignatureAr: '',
    applicantSignatureEn: '',
    evalCharacter: '',
    evalAttitude: '',
    evalIntelligence: '',
    evalPresentation: '',
    evalEnglish: '',
    evalOtherLanguage: '',
    evalGeneralKnowledge: '',
    evalPersonality: '',
    hireTitle: '',
    hireSalary: '',
    acceptedByDeptHead: '',
    hrManagerSignature: '',
    approvedByGeneralManager: '',
    approvalDate: '',
  };
}

export function getTodayDisbursementDate(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}/${mm}/${dd}`;
}

export function createEmptyDisbursementApproval(): DisbursementApprovalData {
  return {
    financeDeptRef: '',
    issueDate: '',
    applicantName: '',
    amountNumeric: '',
    amountWords: '',
    serviceDescription: '',
    managementOpinion: '',
    disbursementYear: String(new Date().getFullYear()),
    disbursementMonth: '',
    disbursementDay: '',
    paymentMethod: '',
    officerSignature: '',
    generalManagerSignature: '',
  };
}

export function createEmptyWorkerTermination(): WorkerTerminationData {
  return {
    employeeName: '',
    idNumber: '',
    jobTitle: '',
    lastWorkDate: '',
    supervisorSignature: '',
    timeKeeperSignature: '',
    hotelManagerSignature: '',
    hrSignature: '',
  };
}

export function createEmptyFingerprintDeclaration(): FingerprintDeclarationData {
  return {
    employeeName: '',
    civilRegistry: '',
    missedCheckIn: false,
    checkInTime: '',
    missedCheckOut: false,
    checkOutTime: '',
    permissionExcuse: false,
    dayName: '',
    date: '',
    reason: '',
    employeeSignature: '',
    directManagerName: '',
    directManagerSignature: '',
    hrUnitManagerName: '',
    hrUnitManagerSignature: '',
    adminEfficiencyManagerName: '',
    adminEfficiencyManagerSignature: '',
  };
}

export function createDefaultCertificates(): CertificatePermitItem[] {
  return [
    { id: 'cert_tourism', title: 'ترخيص وزارة السياحة' },
    { id: 'cert_civil_defense', title: 'شهادة الدفاع المدني' },
    { id: 'cert_municipality', title: 'رخصة البلدية' },
    { id: 'cert_commercial', title: 'السجل التجاري' },
    { id: 'cert_hajj_housing', title: 'تصريح إسكان الحجاج' },
  ];
}

const SAFE_IMAGE_DATA_URL_REGEX =
  /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeSafeTemplateImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 3_500_000) return '';
  return SAFE_IMAGE_DATA_URL_REGEX.test(trimmed) ? trimmed : '';
}

export const TEMPLATE_KEY_LABELS: Record<string, string> = {
  'manager:purchase': 'خاص المدير · طلب الشراء',
  'manager:commencement': 'خاص المدير · إقرار مباشرة العمل',
  'manager:completion': 'خاص المدير · نموذج إنجاز عمل',
  'manager:deduction': 'خاص المدير · إشعار خصم راتب',
  'manager:settlement': 'خاص المدير · إشعار مخالصة نهائية',
  'manager:profile': 'خاص المدير · نموذج تعريف بالموظف',
  'manager:disbursement': 'خاص المدير · نموذج تعميد بالصرف',
  'manager:termination': 'خاص المدير · إشعار إنهاء خدمات عامل',
  'manager:fingerprint': 'خاص المدير · نموذج إقرار إضافة بصمة',
  leave: 'طلب إجازة',
  'croquis:hajj': 'كروكي الفندق · كروكي الحج',
  'croquis:umrah': 'كروكي الفندق · كروكي العمرة',
  custody: 'نموذج استلام عهدة',
};

export function getTemplateDisplayLabel(
  key: string,
  certificates?: CertificatePermitItem[]
): string {
  if (TEMPLATE_KEY_LABELS[key]) return TEMPLATE_KEY_LABELS[key];
  if (key.startsWith('cert:')) {
    const certId = key.slice(5);
    const found = (certificates || []).find((c) => c.id === certId);
    return found ? `الشهادات والتصاريح · ${found.title}` : 'الشهادات والتصاريح';
  }
  return key;
}

function isNonWhiteInkPixel(data: Uint8ClampedArray, idx: number): boolean {
  const a = data[idx + 3];
  if (a < 20) return false;
  const r = data[idx];
  const g = data[idx + 1];
  const b = data[idx + 2];
  if (r < 238 || g < 238 || b < 238) return true;
  const maxChannel = Math.max(r, g, b);
  const minChannel = Math.min(r, g, b);
  return maxChannel - minChannel > 16;
}

function trimWhiteBordersFromCanvas(sourceCanvas: HTMLCanvasElement): HTMLCanvasElement {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  if (w < 8 || h < 8) return sourceCanvas;
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return sourceCanvas;

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const colInkCounts = new Uint32Array(w);
  const rowInkCounts = new Uint32Array(h);

  for (let y = 0; y < h; y++) {
    const rowOffset = y * w * 4;
    let rowCount = 0;
    for (let x = 0; x < w; x++) {
      if (isNonWhiteInkPixel(data, rowOffset + x * 4)) {
        colInkCounts[x] += 1;
        rowCount += 1;
      }
    }
    rowInkCounts[y] = rowCount;
  }

  // Require a tiny density threshold so isolated scanner specks / faint page border artifacts don't preserve white margins
  const minColInk = Math.max(2, Math.floor(h * 0.0025));
  const minRowInk = Math.max(2, Math.floor(w * 0.0025));

  let minX = 0;
  while (minX < w && colInkCounts[minX] < minColInk) minX++;
  let maxX = w - 1;
  while (maxX > minX && colInkCounts[maxX] < minColInk) maxX--;

  let minY = 0;
  while (minY < h && rowInkCounts[minY] < minRowInk) minY++;
  let maxY = h - 1;
  while (maxY > minY && rowInkCounts[maxY] < minRowInk) maxY--;

  if (maxX <= minX || maxY <= minY) {
    return sourceCanvas;
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  if (cropW < 24 || cropH < 24 || (cropW >= w - 2 && cropH >= h - 2)) {
    return sourceCanvas;
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cropW;
  outCanvas.height = cropH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return sourceCanvas;
  outCtx.fillStyle = '#ffffff';
  outCtx.fillRect(0, 0, cropW, cropH);
  outCtx.drawImage(sourceCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
  return outCanvas;
}

const trimmedDataUrlCache = new Map<string, string>();

/**
 * Strips outer white scanner/PDF margins from an already-encoded data URL on the fly
 * so both newly uploaded and previously stored certificates/permits print edge-to-edge.
 */
export async function trimImageDataUrlWhiteBorders(dataUrl: string): Promise<string> {
  const safe = sanitizeSafeTemplateImageUrl(dataUrl);
  if (!safe || typeof document === 'undefined') return dataUrl;
  const cached = trimmedDataUrlCache.get(safe);
  if (cached) return cached;

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve(safe);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(safe);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const trimmed = trimWhiteBordersFromCanvas(canvas);
        if (trimmed === canvas) {
          if (trimmedDataUrlCache.size > 30) trimmedDataUrlCache.clear();
          trimmedDataUrlCache.set(safe, safe);
          resolve(safe);
          return;
        }
        const encoded = encodeCanvasSafeJpeg(trimmed, '');
        if (trimmedDataUrlCache.size > 30) trimmedDataUrlCache.clear();
        trimmedDataUrlCache.set(safe, encoded);
        resolve(encoded);
      } catch {
        resolve(safe);
      }
    };
    img.onerror = () => resolve(safe);
    img.src = safe;
  });
}

function encodeCanvasSafeJpeg(canvas: HTMLCanvasElement, errorMsg: string): string {
  const qualities = [0.92, 0.86, 0.78, 0.68];
  for (const q of qualities) {
    const encoded = canvas.toDataURL('image/jpeg', q);
    const safe = sanitizeSafeTemplateImageUrl(encoded);
    if (safe) return safe;
  }
  throw new Error(errorMsg);
}

export async function prepareTemplateImageDataUrl(file: File): Promise<string> {
  if (!file || !(file.type || '').startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG / PNG / WebP).');
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('صيغة SVG غير مسموح بها لأسباب أمنية — اختر صورة JPG أو PNG.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة من الاستديو.'));
    reader.readAsDataURL(file);
  });

  if (!rawDataUrl) {
    throw new Error('ملف الصورة فارغ أو غير صالح.');
  }

  const MAX_DIM = 1800;
  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          reject(new Error('تعذر قراءة أبعاد الصورة.'));
          return;
        }
        const maxSide = Math.max(w, h);
        const scale = maxSide > MAX_DIM ? MAX_DIM / maxSide : 1;
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر تجهيز الصورة للعرض.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const trimmed = trimWhiteBordersFromCanvas(canvas);
        const safe = encodeCanvasSafeJpeg(
          trimmed,
          'حجم الصورة كبير جداً، اختر صورة أصغر.'
        );
        resolve(safe);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('تعذر معالجة الصورة.'));
      }
    };
    img.onerror = () => reject(new Error('الملف المختار ليس صورة صالحة.'));
    img.src = rawDataUrl;
  });
}

let pdfWorkerConfigured = false;

export async function prepareTemplatePdfDataUrl(file: File): Promise<string> {
  const fileNameLower = (file?.name || '').toLowerCase();
  if (!file || (file.type !== 'application/pdf' && !fileNameLower.endsWith('.pdf'))) {
    throw new Error('يرجى اختيار ملف PDF صالح.');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('حجم ملف PDF كبير جداً (الحد الأقصى 25 ميجابايت).');
  }

  const arrayBuffer = await file.arrayBuffer();
  if (!arrayBuffer || arrayBuffer.byteLength === 0) {
    throw new Error('ملف PDF فارغ أو غير صالح.');
  }

  const pdfjs = await import('pdfjs-dist');
  if (!pdfWorkerConfigured) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
    pdfWorkerConfigured = true;
  }

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(arrayBuffer),
    enableXfa: false,
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  try {
    if (!pdf.numPages || pdf.numPages < 1) {
      throw new Error('لا يحتوي ملف PDF على صفحات صالحة.');
    }

    const pagesToRender = Math.min(pdf.numPages, 4);
    const renderedPages: HTMLCanvasElement[] = [];

    for (let pageNum = 1; pageNum <= pagesToRender; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const targetMaxDim = pagesToRender === 1 ? 1800 : 1400;
      const maxBaseSide = Math.max(baseViewport.width, baseViewport.height, 1);
      const scale = Math.min(3.0, Math.max(1.8, targetMaxDim / maxBaseSide));
      const viewport = page.getViewport({ scale });

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = Math.max(1, Math.round(viewport.width));
      pageCanvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = pageCanvas.getContext('2d');
      if (!ctx) {
        throw new Error('تعذر تجهيز صفحة PDF للعرض.');
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

      await page.render({
        canvas: pageCanvas,
        canvasContext: ctx,
        viewport,
      }).promise;

      const trimmedPage = trimWhiteBordersFromCanvas(pageCanvas);
      renderedPages.push(trimmedPage);
      page.cleanup();
    }

    if (renderedPages.length === 1) {
      return encodeCanvasSafeJpeg(
        renderedPages[0],
        'حجم ملف PDF بعد المعالجة كبير جداً، جرب ملفاً بدقة أقل.'
      );
    }

    const targetWidth = Math.max(...renderedPages.map((c) => c.width));
    const normalizedHeights = renderedPages.map((c) =>
      Math.max(1, Math.round((c.height * targetWidth) / Math.max(1, c.width)))
    );
    const totalHeight = normalizedHeights.reduce((sum, h) => sum + h, 0);

    const combined = document.createElement('canvas');
    combined.width = targetWidth;
    combined.height = totalHeight;
    const combinedCtx = combined.getContext('2d');
    if (!combinedCtx) {
      throw new Error('تعذر دمج صفحات ملف PDF.');
    }
    combinedCtx.fillStyle = '#ffffff';
    combinedCtx.fillRect(0, 0, combined.width, combined.height);

    let offsetY = 0;
    for (let i = 0; i < renderedPages.length; i++) {
      const pageCanvas = renderedPages[i];
      const drawH = normalizedHeights[i];
      combinedCtx.drawImage(
        pageCanvas,
        0,
        0,
        pageCanvas.width,
        pageCanvas.height,
        0,
        offsetY,
        targetWidth,
        drawH
      );
      offsetY += drawH;
    }

    return encodeCanvasSafeJpeg(
      combined,
      'حجم ملف PDF بعد المعالجة كبير جداً، جرب ملفاً بعدد صفحات أو دقة أقل.'
    );
  } finally {
    await loadingTask.destroy();
  }
}

export function createEmptyCustodyRow(): CustodyReceiptRow {
  return {
    itemDetails: '',
    quantity: '',
    condition: '',
    value: '',
    notes: '',
  };
}

export function createEmptyCustodyReceipt(): CustodyReceiptData {
  return {
    organizationAr: 'مؤسسة طارق المطرفي',
    organizationEn: 'Tariq Al-Mutrafi Establishment',
    hotelAr: 'فندق سبال بلس',
    hotelEn: 'Sebal Plus Hotel',
    rows: Array.from({ length: DEFAULT_CUSTODY_ROW_COUNT }, () => createEmptyCustodyRow()),
    receiverSignature: '',
    receiverName: '',
    receiverDate: '',
    delivererSignature: '',
    delivererName: '',
    delivererDate: '',
  };
}

export const ARABIC_WEEKDAYS = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

export function formatSavedDateTime(timestamp: number): { dateStr: string; timeStr: string } {
  const d = new Date(timestamp);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hours24 = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'م' : 'ص';
  const hours12 = hours24 % 12 || 12;
  const timeStr = `${String(hours12).padStart(2, '0')}:${minutes} ${period}`;
  return {
    dateStr: `${yyyy}/${mm}/${dd}`,
    timeStr,
  };
}

export function formatSavedDateTimeWithDay(timestamp: number): {
  dateStr: string;
  dayName: string;
  timeStr: string;
} {
  const d = new Date(timestamp);
  const { dateStr, timeStr } = formatSavedDateTime(timestamp);
  const dayName = ARABIC_WEEKDAYS[d.getDay()] ?? 'الأحد';
  return { dateStr, dayName, timeStr };
}

export function normalizeArabicSearchText(input: string): string {
  return normalizeDigits(input)
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export const MANAGER_FOLDER_LABELS: Record<ManagerRecordFolder, string> = {
  purchase: 'مجلد طلب الشراء',
  commencement: 'مجلد إقرار مباشرة العمل',
  completion: 'مجلد نموذج إنجاز عمل',
  deduction: 'مجلد إشعار خصم راتب',
  settlement: 'مجلد إشعار مخالصة نهائية',
  profile: 'مجلد نموذج تعريف بالموظف',
  disbursement: 'مجلد نموذج تعميد بالصرف',
  termination: 'مجلد إشعار إنهاء خدمات عامل',
  fingerprint: 'مجلد إقرار إضافة بصمة',
};

export const MANAGER_RECORD_KEYWORDS: Record<ManagerRecordFolder, string> = {
  purchase: 'طلب شراء الشراء شراء مشتريات طلب الشراء',
  commencement: 'اقرار مباشرة العمل مباشرة عمل مباشره دوام',
  completion: 'نموذج انجاز عمل انجاز عمل صيانه عطل',
  deduction: 'اشعار خصم راتب نموذج خصم من الراتب خصم راتب جزاء',
  settlement: 'اشعار مخالصة نهائية مخالصه نهائيه مخالصة نهائي تصفية مستحقات نهاية خدمة',
  profile: 'نموذج تعريف بالموظف تعريف بالموظف طلب استخدام بيان المتقدم application employment',
  disbursement: 'نموذج تعميد بالصرف تعميد صرف شركات افراد ادارة مالية نقدا البنك ريال سعودي',
  termination: 'اشعار انهاء خدمات عامل انهاء خدمات اخلاء طرف عهد مشرف العمال time kipper مدير الفندق شئون الموظفين',
  fingerprint: 'نموذج اقرار اضافة بصمة بصمه بصمة الدخول بصمة الخروج استئذان السجل المدني الموارد البشرية الكفاءة الادارية',
};

export function buildManagerRecordMeta(
  folder: ManagerRecordFolder,
  timestamp: number,
  payload: {
    purchaseOrder?: PurchaseOrderData;
    workCommencement?: WorkCommencementData;
    workCompletion?: WorkCompletionData;
    salaryDeduction?: SalaryDeductionData;
    finalSettlement?: FinalSettlementData;
    employeeProfile?: EmployeeProfileData;
    disbursementApproval?: DisbursementApprovalData;
    workerTermination?: WorkerTerminationData;
    fingerprintDeclaration?: FingerprintDeclarationData;
  }
): Omit<
  ManagerSavedRecord,
  | 'id'
  | 'deletedAt'
  | 'purchaseOrder'
  | 'workCommencement'
  | 'workCompletion'
  | 'salaryDeduction'
  | 'finalSettlement'
  | 'employeeProfile'
  | 'disbursementApproval'
  | 'workerTermination'
  | 'fingerprintDeclaration'
> {
  const { dateStr, timeStr } = formatSavedDateTime(timestamp);
  let title = '';
  let subtitle = '';
  const tokens: string[] = [MANAGER_RECORD_KEYWORDS[folder], dateStr, timeStr];

  if (folder === 'purchase' && payload.purchaseOrder) {
    const po = payload.purchaseOrder;
    const filledItems = po.rows.filter(
      (r) => r.itemName.trim() || r.supplierName.trim() || r.supplyOrderNo.trim()
    );
    const firstItem = filledItems[0]?.itemName.trim() || '';
    title = po.orderNumber.trim()
      ? `طلب شراء رقم ${po.orderNumber.trim()}`
      : firstItem
        ? `طلب شراء — ${firstItem}`
        : 'طلب شراء';
    const parts = [
      po.hotelName.trim(),
      po.departmentName.trim(),
      filledItems.length > 0 ? `${filledItems.length} صنف` : '',
    ].filter(Boolean);
    subtitle = parts.join(' · ') || 'نموذج طلب شراء';

    tokens.push(
      po.organizationName,
      po.hotelName,
      po.departmentName,
      po.orderNumber,
      po.date,
      po.deptHeadSignature,
      po.purchasingManagerSignature,
      po.financeManagerSignature,
      po.storekeeperSignature,
      ...po.rows.flatMap((r) => [
        r.supplyOrderNo,
        r.supplierName,
        r.unitPrice,
        r.quantity,
        r.unit,
        r.itemName,
      ])
    );
  } else if (folder === 'commencement' && payload.workCommencement) {
    const wc = payload.workCommencement;
    title = wc.employeeName.trim()
      ? `إقرار مباشرة عمل — ${wc.employeeName.trim()}`
      : 'إقرار مباشرة عمل';
    const parts = [wc.jobTitle.trim(), wc.orgUnit.trim(), wc.department.trim()].filter(Boolean);
    subtitle = parts.join(' · ') || 'إقرار مباشرة وإستلام العمل';

    tokens.push(
      wc.organizationName,
      wc.employeeName,
      wc.jobNumber,
      wc.orgUnit,
      wc.appointmentLetterNo,
      wc.department,
      wc.jobTitle,
      wc.actualStartDate,
      wc.empSignName,
      wc.empSignature,
      wc.empSignDate,
      wc.directManagerSignature,
      wc.payrollAddedDate,
      wc.hrNotes,
      wc.payrollOfficerName,
      wc.payrollOfficerSignature,
      wc.payrollOfficerDate,
      wc.hrManagerName,
      wc.hrManagerSignature,
      wc.hrManagerDate
    );
  } else if (folder === 'completion' && payload.workCompletion) {
    const wp = payload.workCompletion;
    title = wp.applicantName.trim()
      ? `نموذج انجاز عمل — ${wp.applicantName.trim()}`
      : 'نموذج انجاز عمل';
    const parts = [wp.workTypeAndDate.trim(), wp.department.trim(), wp.jobTitle.trim()].filter(
      Boolean
    );
    subtitle = parts.join(' · ') || 'نموذج انجاز عمل';

    tokens.push(
      wp.applicantName,
      wp.jobTitle,
      wp.department,
      wp.telExt,
      wp.workTypeAndDate,
      wp.completionEndDate,
      wp.issueAndRepairDesc,
      wp.employeeSignature,
      wp.employeeSignDate,
      wp.managerOpinion,
      wp.managerName,
      wp.managerJobTitle,
      wp.directManagerSignature,
      wp.directManagerDate,
      wp.adminManagerSignature,
      wp.adminManagerDate
    );
  } else if (folder === 'deduction' && payload.salaryDeduction) {
    const sd = payload.salaryDeduction;
    title = sd.employeeName.trim()
      ? `إشعار خصم راتب — ${sd.employeeName.trim()}`
      : 'نموذج خصم من الراتب';
    const parts = [
      sd.jobTitle.trim(),
      sd.deductionRate.trim() || sd.deductionAmount.trim(),
      sd.department.trim() || sd.administration.trim(),
    ].filter(Boolean);
    subtitle = parts.join(' · ') || 'نموذج خصم من الراتب';

    tokens.push(
      sd.employeeName,
      sd.residencyNumber,
      sd.jobTitle,
      sd.department,
      sd.administration,
      sd.deductionReason,
      sd.deductionRate,
      sd.deductionAmount,
      sd.salaryBefore,
      sd.salaryAfter,
      sd.directManagerSignature,
      sd.directManagerDate,
      sd.hrOfficerSignature,
      sd.hrOfficerDate
    );
  } else if (folder === 'settlement' && payload.finalSettlement) {
    const fs = payload.finalSettlement;
    const endDisplay =
      [fs.endDay.trim(), fs.endMonth.trim(), fs.endYear.trim()].filter(Boolean).join('/') ||
      fs.endDate.trim();
    title = fs.employeeName.trim()
      ? `إشعار مخالصة نهائية — ${fs.employeeName.trim()}`
      : 'إشعار مخالصة نهائية';
    const parts = [
      fs.jobTitle.trim(),
      fs.residencyNumber.trim() ? `هوية: ${fs.residencyNumber.trim()}` : '',
      endDisplay ? `حتى: ${endDisplay}` : '',
    ].filter(Boolean);
    subtitle = parts.join(' · ') || 'إقرار مخالصة نهائية وإستلام مستحقات';

    tokens.push(
      fs.employeeName,
      fs.nationality,
      fs.residencyNumber,
      fs.jobTitle,
      fs.department,
      fs.administration,
      fs.hireDate,
      fs.endDate,
      fs.endDay,
      fs.endMonth,
      fs.endYear,
      fs.terminationReason,
      fs.remainingSalary,
      fs.endOfServiceAward,
      fs.leaveAllowance,
      fs.otherEntitlements,
      fs.totalEntitlements,
      fs.deductions,
      fs.netSettlement,
      fs.employeeSignature,
      fs.employeeSignDate,
      fs.directManagerSignature,
      fs.directManagerDate,
      fs.hrAccountantSignature,
      fs.hrAccountantDate
    );
  } else if (folder === 'profile' && payload.employeeProfile) {
    const ep = payload.employeeProfile;
    const displayName = ep.nameAr.trim() || ep.nameEn.trim();
    const displayPos = ep.positionAppliedAr.trim() || ep.positionAppliedEn.trim() || ep.hireTitle.trim();
    const displayId = ep.idCardNoAr.trim() || ep.idCardNoEn.trim() || ep.passportNoAr.trim() || ep.passportNoEn.trim();
    const displayPhone = ep.teleNoAr.trim() || ep.teleNoEn.trim();
    title = displayName
      ? `نموذج تعريف بالموظف — ${displayName}`
      : 'نموذج تعريف بالموظف';
    const parts = [
      displayPos,
      displayId ? `بطاقة/هوية: ${displayId}` : '',
      displayPhone,
    ].filter(Boolean);
    subtitle = parts.join(' · ') || 'طلب استخدام / تعريف بالموظف';

    tokens.push(
      ep.dateEn,
      ep.dateAr,
      ep.positionAppliedEn,
      ep.positionAppliedAr,
      ep.nameEn,
      ep.nameAr,
      ep.dobEn,
      ep.dobAr,
      ep.pobEn,
      ep.pobAr,
      ep.nationalityEn,
      ep.nationalityAr,
      ep.idCardNoEn,
      ep.idCardNoAr,
      ep.passportNoEn,
      ep.passportNoAr,
      ep.presentAddressEn,
      ep.presentAddressAr,
      ep.teleNoEn,
      ep.teleNoAr,
      ep.hireTitle,
      ep.hireSalary,
      ep.approvalDate,
      ...ep.educationRows.flatMap((r) => [r.school, r.diploma]),
      ...ep.employmentRows.flatMap((r) => [r.employerNameAddress, r.position])
    );
  } else if (folder === 'disbursement' && payload.disbursementApproval) {
    const da = payload.disbursementApproval;
    const methodLabel =
      da.paymentMethod === 'cash' ? 'نقداً' : da.paymentMethod === 'bank' ? 'البنك' : '';
    const datePart = [da.disbursementYear.trim(), da.disbursementMonth.trim(), da.disbursementDay.trim()]
      .filter(Boolean)
      .join('/');
    title = da.applicantName.trim()
      ? `نموذج تعميد بالصرف — ${da.applicantName.trim()}`
      : 'نموذج تعميد بالصرف';
    const parts = [
      da.amountNumeric.trim() ? `${da.amountNumeric.trim()} ر.س` : '',
      da.serviceDescription.trim(),
      methodLabel,
      datePart,
    ].filter(Boolean);
    subtitle = parts.join(' · ') || 'نموذج تعميد بالصرف (شركات / أفراد)';

    tokens.push(
      da.financeDeptRef,
      da.issueDate,
      da.applicantName,
      da.amountNumeric,
      da.amountWords,
      da.serviceDescription,
      da.managementOpinion,
      datePart,
      methodLabel,
      da.officerSignature,
      da.generalManagerSignature
    );
  } else if (folder === 'termination' && payload.workerTermination) {
    const wt = payload.workerTermination;
    title = wt.employeeName.trim()
      ? `إشعار إنهاء خدمات عامل — ${wt.employeeName.trim()}`
      : 'إشعار إنهاء خدمات عامل';
    const parts = [
      wt.jobTitle.trim(),
      wt.idNumber.trim() ? `هوية: ${wt.idNumber.trim()}` : '',
      wt.lastWorkDate.trim() ? `آخر يوم عمل: ${wt.lastWorkDate.trim()}` : '',
    ].filter(Boolean);
    subtitle = parts.join(' · ') || 'إشعار بإنهاء خدمات عامل وإخلاء طرفه';

    tokens.push(
      wt.employeeName,
      wt.idNumber,
      wt.jobTitle,
      wt.lastWorkDate,
      wt.supervisorSignature,
      wt.timeKeeperSignature,
      wt.hotelManagerSignature,
      wt.hrSignature
    );
  } else if (folder === 'fingerprint' && payload.fingerprintDeclaration) {
    const fp = payload.fingerprintDeclaration;
    const typeParts = [
      fp.missedCheckIn ? 'بصمة الدخول' : '',
      fp.missedCheckOut ? 'بصمة الخروج' : '',
      fp.permissionExcuse ? 'استئذان' : '',
    ].filter(Boolean);
    title = fp.employeeName.trim()
      ? `نموذج إقرار إضافة بصمة — ${fp.employeeName.trim()}`
      : 'نموذج إقرار إضافة بصمة';
    const parts = [
      fp.civilRegistry.trim() ? `السجل: ${fp.civilRegistry.trim()}` : '',
      typeParts.join(' + '),
      fp.dayName.trim(),
      fp.date.trim(),
    ].filter(Boolean);
    subtitle = parts.join(' · ') || 'نموذج إقرار إضافة بصمة';

    tokens.push(
      fp.employeeName,
      fp.civilRegistry,
      fp.checkInTime,
      fp.checkOutTime,
      fp.dayName,
      fp.date,
      fp.reason,
      fp.employeeSignature,
      fp.directManagerName,
      fp.directManagerSignature,
      fp.hrUnitManagerName,
      fp.hrUnitManagerSignature,
      fp.adminEfficiencyManagerName,
      fp.adminEfficiencyManagerSignature,
      ...typeParts
    );
  }

  return {
    folder,
    title,
    subtitle,
    savedAt: timestamp,
    savedDateStr: dateStr,
    savedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(tokens.filter(Boolean).join(' ')),
  };
}

export const LEAVE_TYPE_LABELS: Record<Exclude<LeaveType, ''>, string> = {
  annual: 'سنوية',
  emergency: 'طارئة',
  sick: 'مرضية',
  unpaid: 'بدون راتب',
  other: 'أخرى',
};

export function computeAccountsSheetTotals(accounts: AccountsSheetData) {
  const riyalTotal = ACCOUNTS_RIYAL_DENOMS.reduce(
    (sum, denom) => sum + denom * (accounts.riyalCounts?.[denom] || 0),
    0
  );
  const dollarTotal = ACCOUNTS_DOLLAR_DENOMS.reduce(
    (sum, denom) => sum + denom * (accounts.dollarCounts?.[denom] || 0),
    0
  );
  const dollarRate =
    Number.isFinite(accounts.dollarRate) && accounts.dollarRate > 0 ? accounts.dollarRate : 3.72;
  const dollarInSar = Math.round(dollarTotal * dollarRate * 100) / 100;
  // مجموع الخزنة = سبال بلس + الدولار (بالريال)
  const vaultCashTotal = Math.round(((accounts.sebalPlus || 0) + dollarInSar) * 100) / 100;
  const accountsTotal =
    Math.round(
      ((accounts.sebalPlus || 0) + (accounts.sebalAlmasy || 0) + (accounts.sebal || 0)) * 100
    ) / 100;
  return {
    riyalTotal,
    dollarTotal,
    dollarRate,
    dollarInSar,
    vaultCashTotal,
    accountsTotal,
  };
}

export const VAULT_SAVE_STAFF_NAMES: readonly string[] = [
  'محمد',
  'سلطان',
  'عبدالمجيد',
  'طلال',
  'علي',
  'خالد',
];

export type VaultStaffName = string;

export function buildAccountsRecordMeta(
  timestamp: number,
  accounts: AccountsSheetData,
  savedBy?: string
): Omit<AccountsSavedRecord, 'id' | 'accounts'> {
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(timestamp);
  const totals = computeAccountsSheetTotals(accounts);
  const fmt = (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
  const cleanSavedBy = savedBy?.trim() || '';
  const title = cleanSavedBy
    ? `حفظ الخزنة (${cleanSavedBy}) — ${dayName} ${dateStr}`
    : `جرد الخزنة — ${dayName} ${dateStr}`;
  const parts = [
    cleanSavedBy ? `المسؤول: ${cleanSavedBy}` : '',
    `الخزنة: ${fmt(totals.vaultCashTotal)} ر.س`,
    `الحسابات: ${fmt(totals.accountsTotal)}`,
    accounts.signature.trim() ? `التوقيع: ${accounts.signature.trim()}` : '',
  ].filter(Boolean);
  const subtitle = parts.join(' · ');
  const tokens = [
    'جرد الخزنة حفظ الخزنة خزنة',
    cleanSavedBy,
    dateStr,
    dayName,
    timeStr,
    accounts.date,
    accounts.signature,
    String(totals.vaultCashTotal),
    String(totals.accountsTotal),
    String(totals.riyalTotal),
    String(totals.dollarTotal),
  ];

  return {
    ...(cleanSavedBy ? { savedBy: cleanSavedBy } : {}),
    title,
    subtitle,
    savedAt: timestamp,
    savedDateStr: dateStr,
    savedDayName: dayName,
    savedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(tokens.filter(Boolean).join(' ')),
  };
}

export function buildLeaveRecordMeta(
  timestamp: number,
  leaveRequest: LeaveRequestData
): Omit<LeaveSavedRecord, 'id' | 'leaveRequest'> {
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(timestamp);
  const applicantName = leaveRequest.applicantName.trim() || 'بدون اسم';
  const leaveLabel =
    leaveRequest.leaveType && LEAVE_TYPE_LABELS[leaveRequest.leaveType]
      ? LEAVE_TYPE_LABELS[leaveRequest.leaveType]
      : '';
  const rangePart =
    leaveRequest.startDate.trim() || leaveRequest.endDate.trim()
      ? `${leaveRequest.startDate.trim() || '...'} ← ${leaveRequest.endDate.trim() || '...'}`
      : '';
  const title = `طلب إجازة — ${applicantName}`;
  const parts = [
    leaveRequest.jobTitle.trim(),
    leaveRequest.department.trim(),
    leaveLabel ? `إجازة ${leaveLabel}` : '',
    leaveRequest.vacationDays.trim() ? `${leaveRequest.vacationDays.trim()} يوم` : '',
    rangePart,
  ].filter(Boolean);
  const subtitle = parts.join(' · ') || 'نموذج طلب إجازة';

  const tokens = [
    'طلب اجازه اجازة',
    applicantName,
    dateStr,
    dayName,
    timeStr,
    leaveRequest.requestDate,
    leaveRequest.jobTitle,
    leaveRequest.department,
    leaveRequest.telExt,
    leaveRequest.startDate,
    leaveRequest.endDate,
    leaveRequest.vacationDays,
    leaveLabel,
    leaveRequest.otherReason,
    leaveRequest.employeeSignature,
    leaveRequest.managerOpinion,
    leaveRequest.managerName,
  ];

  return {
    applicantName,
    title,
    subtitle,
    savedAt: timestamp,
    savedDateStr: dateStr,
    savedDayName: dayName,
    savedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(tokens.filter(Boolean).join(' ')),
  };
}

export function buildCustodyRecordMeta(
  timestamp: number,
  custodyReceipt: CustodyReceiptData
): Omit<CustodySavedRecord, 'id' | 'custodyReceipt'> {
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(timestamp);
  const receiverName = custodyReceipt.receiverName.trim() || 'بدون اسم';
  const filledRows = custodyReceipt.rows.filter(
    (r) =>
      r.itemDetails.trim() ||
      r.quantity.trim() ||
      r.condition.trim() ||
      r.value.trim() ||
      r.notes.trim()
  );
  const firstItem = filledRows[0]?.itemDetails.trim() || '';
  const title = `نموذج استلام عهدة — ${receiverName}`;
  const parts = [
    filledRows.length > 0 ? `البنود: ${filledRows.length}` : '',
    firstItem,
    custodyReceipt.delivererName.trim()
      ? `المُسلِّم: ${custodyReceipt.delivererName.trim()}`
      : '',
    custodyReceipt.receiverDate.trim() || custodyReceipt.delivererDate.trim(),
  ].filter(Boolean);
  const subtitle = parts.join(' · ') || 'نموذج استلام عهدة';

  const tokens = [
    'نموذج استلام عهدة عهده',
    receiverName,
    custodyReceipt.receiverSignature,
    custodyReceipt.receiverDate,
    custodyReceipt.delivererName,
    custodyReceipt.delivererSignature,
    custodyReceipt.delivererDate,
    dateStr,
    dayName,
    timeStr,
    ...filledRows.flatMap((r) => [r.itemDetails, r.quantity, r.condition, r.value, r.notes]),
  ];

  return {
    receiverName,
    title,
    subtitle,
    savedAt: timestamp,
    savedDateStr: dateStr,
    savedDayName: dayName,
    savedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(tokens.filter(Boolean).join(' ')),
  };
}

export function computeLeaveDays(startRaw: string, endRaw: string): string | null {
  const parseFlexibleDate = (raw: string): Date | null => {
    const clean = normalizeDigits(raw).trim();
    const m = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
    if (!m) return null;
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    const d = new Date(Date.UTC(year, month - 1, day));
    if (
      d.getUTCFullYear() !== year ||
      d.getUTCMonth() !== month - 1 ||
      d.getUTCDate() !== day
    ) {
      return null;
    }
    return d;
  };
  const s = parseFlexibleDate(startRaw);
  const e = parseFlexibleDate(endRaw);
  if (!s || !e) return null;
  const diffDays = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return null;
  return String(diffDays);
}

export function normalizeDigits(input: string): string {
  const arabicIndic = '٠١٢٣٤٥٦٧٨٩';
  const easternArabic = '۰۱۲۳۴۵۶۷۸۹';
  return input
    .replace(/[٠-٩]/g, (d) => String(arabicIndic.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(easternArabic.indexOf(d)));
}

export function parseRoomNumbersFromText(raw: string): string[] {
  const normalized = normalizeDigits(raw);
  // Extract alphanumeric room tokens containing digits (e.g. 101, 204, A12, 105B)
  const matches = normalized.match(/[a-zA-Z]*\d+[a-zA-Z]*/g);
  if (!matches) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of matches) {
    const clean = item.trim().toUpperCase();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
  }
  return result;
}

const ARABIC_WORD_NUMBERS: Record<string, string> = {
  صفر: '0',
  واحد: '1',
  اثنين: '2',
  اتنين: '2',
  ثلاثة: '3',
  تلاتة: '3',
  أربعة: '4',
  اربعة: '4',
  خمسة: '5',
  ستة: '6',
  سبعة: '7',
  ثمانية: '8',
  تمانية: '8',
  تسعة: '9',
  عشرة: '10',
};

export function parseSpokenArabicRooms(transcript: string): string[] {
  let processed = normalizeDigits(transcript);
  for (const [word, digit] of Object.entries(ARABIC_WORD_NUMBERS)) {
    const regex = new RegExp(`\\b${word}\\b`, 'g');
    processed = processed.replace(regex, digit);
  }
  return parseRoomNumbersFromText(processed);
}

export function sortRooms(rooms: RoomItem[], mode: SortMode): RoomItem[] {
  const copy = [...rooms];
  if (mode === 'newest') {
    return copy.sort((a, b) => b.updatedAt - a.updatedAt);
  }
  return copy.sort((a, b) => {
    const cmp = a.number.localeCompare(b.number, 'en', { numeric: true, sensitivity: 'base' });
    return mode === 'asc' ? cmp : -cmp;
  });
}

export function groupRoomsByType(rooms: RoomItem[], sortMode: SortMode = 'asc'): Record<RoomType, RoomItem[]> {
  const sorted = sortRooms(rooms, sortMode);
  const grouped: Record<RoomType, RoomItem[]> = {
    '3': [],
    '4': [],
    '5': [],
    '6': [],
  };
  for (const room of sorted) {
    grouped[room.type].push(room);
  }
  return grouped;
}

export function formatCurrencySAR(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const FLOORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function getRoomFloor(roomNumber: string): number | null {
  const digitsOnly = normalizeDigits(roomNumber).replace(/\D/g, '');
  if (!digitsOnly) return null;
  const num = parseInt(digitsOnly, 10);
  if (Number.isNaN(num)) return null;
  if (num >= 100) {
    return Math.floor(num / 100);
  }
  if (num >= 1 && num <= 10) {
    return num;
  }
  return null;
}

const ARABIC_TYPE_WORD_MAP: Array<{ pattern: RegExp; type: RoomType }> = [
  { pattern: /^(?:ثلاثي|ثلاثية|ثلاث)$/, type: '3' },
  { pattern: /^(?:رباعي|رباعية|رباع)$/, type: '4' },
  { pattern: /^(?:خماسي|خماسية|خماس)$/, type: '5' },
  { pattern: /^(?:سداسي|سداسية|سداس)$/, type: '6' },
];

function matchArabicRoomTypeWord(word: string): RoomType | null {
  const clean = word.replace(/[.,،:؛\-()\[\]{}]/g, '').trim();
  for (const entry of ARABIC_TYPE_WORD_MAP) {
    if (entry.pattern.test(clean)) {
      return entry.type;
    }
  }
  return null;
}

export function parseTypedRoomsFromText(
  raw: string,
  defaultType: RoomType
): Array<{ number: string; type: RoomType }> {
  const normalized = normalizeDigits(raw);
  const lines = normalized.split(/\r?\n/);
  const seen = new Set<string>();
  const result: Array<{ number: string; type: RoomType }> = [];

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // Skip obvious total/summary lines
    if (/إجمالي|المجموع|عدد\s+الغرف/.test(trimmedLine)) continue;

    // Tokenize words and alphanumeric room tokens
    const rawTokens = trimmedLine
      .replace(/[,،;؛|\t]+/g, ' ')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);

    type ParsedToken =
      | { kind: 'room'; value: string }
      | { kind: 'type'; value: RoomType }
      | { kind: 'other'; value: string };

    const tokens: ParsedToken[] = [];

    for (const tok of rawTokens) {
      const typeMatch = matchArabicRoomTypeWord(tok);
      if (typeMatch) {
        tokens.push({ kind: 'type', value: typeMatch });
        continue;
      }

      // Handle attached word+number or number+word like "101سداسي"
      const attachedTypeMatch = tok.match(
        /([a-zA-Z]*\d+[a-zA-Z]*).*(ثلاثي|ثلاثية|رباعي|رباعية|خماسي|خماسية|سداسي|سداسية)/
      );
      if (attachedTypeMatch) {
        tokens.push({ kind: 'room', value: attachedTypeMatch[1].toUpperCase() });
        const t = matchArabicRoomTypeWord(attachedTypeMatch[2]);
        if (t) tokens.push({ kind: 'type', value: t });
        continue;
      }

      // Single digit 3..6 right after a room token acts as shorthand room type
      const prev = tokens[tokens.length - 1];
      if (/^[3456]$/.test(tok) && prev?.kind === 'room') {
        tokens.push({ kind: 'type', value: tok as RoomType });
        continue;
      }

      const roomMatches = tok.match(/[a-zA-Z]*\d+[a-zA-Z]*/g);
      if (roomMatches) {
        for (const rm of roomMatches) {
          tokens.push({ kind: 'room', value: rm.toUpperCase() });
        }
      } else {
        tokens.push({ kind: 'other', value: tok });
      }
    }

    // Collect line-wide fallback type if the line contains exactly one type word
    const lineTypes = tokens.filter((t) => t.kind === 'type') as Array<{
      kind: 'type';
      value: RoomType;
    }>;
    const singleLineType = lineTypes.length === 1 ? lineTypes[0].value : null;

    let activeLeadingType: RoomType | null = null;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.kind === 'type') {
        activeLeadingType = tok.value;
        continue;
      }
      if (tok.kind === 'room') {
        const num = tok.value;
        if (seen.has(num)) continue;

        // Priority: 1) type immediately after room, 2) type right before room, 3) single line type, 4) defaultType
        let resolvedType: RoomType = defaultType;
        const nextTok = tokens[i + 1];
        const nextNextTok = tokens[i + 2];
        if (nextTok?.kind === 'type') {
          resolvedType = nextTok.value;
        } else if (nextTok?.kind === 'other' && nextNextTok?.kind === 'type') {
          resolvedType = nextNextTok.value;
        } else if (activeLeadingType) {
          resolvedType = activeLeadingType;
        } else if (singleLineType) {
          resolvedType = singleLineType;
        }

        seen.add(num);
        result.push({ number: num, type: resolvedType });
      }
    }
  }

  return result;
}


