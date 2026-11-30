import type {
  AccountsDollarDenom,
  AccountsRiyalDenom,
  AccountsSavedRecord,
  AccountsSheetData,
  CustodyReceiptData,
  CustodyReceiptRow,
  DenominationValue,
  DisbursementApprovalData,
  EmployeeProfileData,
  FinalSettlementData,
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

export function getTodayLeaveDate(): string {
  const now = new Date();
  return `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
}

export function createEmptyLeaveRequest(): LeaveRequestData {
  return {
    requestDate: getTodayLeaveDate(),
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
    date: getTodayPurchaseDate(),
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
    issueDate: getTodayDisbursementDate(),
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
};

export const MANAGER_RECORD_KEYWORDS: Record<ManagerRecordFolder, string> = {
  purchase: 'طلب شراء الشراء شراء مشتريات طلب الشراء',
  commencement: 'اقرار مباشرة العمل مباشرة عمل مباشره دوام',
  completion: 'نموذج انجاز عمل انجاز عمل صيانه عطل',
  deduction: 'اشعار خصم راتب نموذج خصم من الراتب خصم راتب جزاء',
  settlement: 'اشعار مخالصة نهائية مخالصه نهائيه مخالصة نهائي تصفية مستحقات نهاية خدمة',
  profile: 'نموذج تعريف بالموظف تعريف بالموظف طلب استخدام بيان المتقدم application employment',
  disbursement: 'نموذج تعميد بالصرف تعميد صرف شركات افراد ادارة مالية نقدا البنك ريال سعودي',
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
  const vaultCashTotal = Math.round((riyalTotal + dollarInSar) * 100) / 100;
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

export function buildAccountsRecordMeta(
  timestamp: number,
  accounts: AccountsSheetData
): Omit<AccountsSavedRecord, 'id' | 'accounts'> {
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(timestamp);
  const totals = computeAccountsSheetTotals(accounts);
  const fmt = (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
  const title = `جرد الخزنة — ${dayName} ${dateStr}`;
  const parts = [
    `الخزنة: ${fmt(totals.vaultCashTotal)} ر.س`,
    `الحسابات: ${fmt(totals.accountsTotal)}`,
    accounts.signature.trim() ? `التوقيع: ${accounts.signature.trim()}` : '',
  ].filter(Boolean);
  const subtitle = parts.join(' · ');
  const tokens = [
    'جرد الخزنة خزنة',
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


