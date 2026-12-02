import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AccountsDollarDenom,
  AccountsRiyalDenom,
  AccountsSavedRecord,
  AccountsSheetData,
  AppState,
  CertificatePermitItem,
  Company,
  CustodyReceiptData,
  CustodyReceiptRow,
  CustodySavedRecord,
  DeletedArchiveFolder,
  DeletedArchiveItem,
  DeletedTableSnapshotPayload,
  DenominationValue,
  DisbursementApprovalData,
  EmployeeProfileData,
  EmployeeProfileEducationRow,
  EmployeeProfileEmploymentRow,
  EmployeeProfileLanguageRow,
  EmployeeProfileReferenceRow,
  EvalGrade,
  FinalSettlementData,
  FingerprintDeclarationData,
  HotelRiyalBreakdowns,
  LeaveRequestData,
  LeaveSavedRecord,
  LeaveType,
  LinkedHotelKey,
  ManagerRecordFolder,
  ManagerSavedRecord,
  PurchaseOrderData,
  PurchaseOrderRow,
  RoomItem,
  RoomStatus,
  RoomType,
  SalaryDeductionData,
  TemplateChangeEntry,
  UndoEntry,
  WorkCommencementData,
  WorkCompletionData,
  WorkerTerminationData,
} from '../types/hotel';
import {
  ACCOUNTS_RIYAL_DENOMS,
  DEFAULT_CUSTODY_ROW_COUNT,
  DEFAULT_PURCHASE_ROW_COUNT,
  MANAGER_FOLDER_LABELS,
  buildAccountsRecordMeta,
  buildCustodyRecordMeta,
  buildLeaveRecordMeta,
  buildManagerRecordMeta,
  computeLeaveDays,
  createDefaultCertificates,
  createEmptyAccountsSheet,
  createEmptyCustodyReceipt,
  createEmptyCustodyRow,
  createEmptyDisbursementApproval,
  createEmptyEmployeeProfile,
  createEmptyFinalSettlement,
  createEmptyFingerprintDeclaration,
  createEmptyLeaveRequest,
  createEmptyPurchaseOrder,
  createEmptyPurchaseRow,
  createEmptySalaryDeduction,
  createEmptyVault,
  createEmptyWorkCommencement,
  createEmptyWorkCompletion,
  createEmptyWorkerTermination,
  formatSavedDateTime,
  formatSavedDateTimeWithDay,
  generateId,
  getTemplateDisplayLabel,
  normalizeArabicSearchText,
  normalizeDigits,
  sanitizeSafeTemplateImageUrl,
} from '../utils/roomHelpers';
import { isMissingApiBackendResponse } from '../utils/remoteAuthClient';
import {
  loadDurableSnapshot,
  saveDurableAppState,
  saveDurableDeletedManagerRecords,
} from '../utils/durableStorage';

const STORAGE_KEY = 'hotel_ops_state_v1';
const HISTORY_KEY = 'hotel_ops_history_v1';
const INIT_KEY = 'hotel_ops_initialized_v1';
const DIRTY_SYNC_KEY = 'hotel_ops_dirty_sync_v1';
const MANAGER_ARCHIVE_BACKUP_KEY = 'hotel_ops_manager_archive_v1';
const MANAGER_ARCHIVE_DELETED_KEY = 'hotel_ops_manager_deleted_v1';
const MANAGER_DELETED_RECORDS_KEY = 'hotel_ops_deleted_manager_records_v1';
const ACCOUNTS_ARCHIVE_BACKUP_KEY = 'hotel_ops_accounts_archive_v1';
const ACCOUNTS_ARCHIVE_DELETED_KEY = 'hotel_ops_accounts_deleted_v1';
const LEAVE_ARCHIVE_BACKUP_KEY = 'hotel_ops_leave_archive_v1';
const LEAVE_ARCHIVE_DELETED_KEY = 'hotel_ops_leave_deleted_v1';
const CUSTODY_ARCHIVE_BACKUP_KEY = 'hotel_ops_custody_archive_v1';
const CUSTODY_ARCHIVE_DELETED_KEY = 'hotel_ops_custody_deleted_v1';
const DELETED_ARCHIVE_BACKUP_KEY = 'hotel_ops_deleted_archive_v1';
const DELETED_ARCHIVE_PURGED_KEY = 'hotel_ops_deleted_archive_purged_v1';
const MAX_DELETED_ARCHIVE = 250;
const MAX_HISTORY = 20;

export interface UseHotelStoreOptions {
  isAuthenticated?: boolean;
  isGuest?: boolean;
  sessionToken?: string | null;
  onServerAuthRequired?: () => void;
}

function createInitialSeedState(): AppState {
  const now = Date.now();
  const saadId = 'comp_saad';

  const companies: Company[] = [{ id: saadId, name: 'سعد', createdAt: now - 3600000 }];

  const makeRoom = (
    number: string,
    type: RoomType,
    status: RoomStatus,
    companyId?: string,
    offset = 0
  ): RoomItem => ({
    id: generateId('rm'),
    number,
    type,
    status,
    companyId,
    createdAt: now - offset,
    updatedAt: now - offset,
  });

  const rooms: RoomItem[] = [
    makeRoom('101', '3', 'distributed', saadId, 9000),
    makeRoom('102', '3', 'distributed', saadId, 8900),
    makeRoom('105', '3', 'distributed', saadId, 8800),
    makeRoom('201', '4', 'distributed', saadId, 8700),
    makeRoom('202', '4', 'distributed', saadId, 8600),
    makeRoom('204', '4', 'distributed', saadId, 8500),
    makeRoom('208', '4', 'distributed', saadId, 8400),
    makeRoom('301', '5', 'distributed', saadId, 8300),
    makeRoom('303', '5', 'distributed', saadId, 8200),
    makeRoom('401', '6', 'distributed', saadId, 8100),
    makeRoom('402', '6', 'distributed', saadId, 8000),

    makeRoom('103', '3', 'available', undefined, 5000),
    makeRoom('104', '3', 'available', undefined, 4900),
    makeRoom('203', '4', 'available', undefined, 4800),
    makeRoom('205', '4', 'available', undefined, 4700),
    makeRoom('206', '4', 'available', undefined, 4600),
    makeRoom('302', '5', 'available', undefined, 4500),
    makeRoom('403', '6', 'available', undefined, 4400),

    makeRoom('109', '3', 'departed', undefined, 2000),
    makeRoom('209', '4', 'departed', undefined, 1900),
  ];

  return {
    rooms,
    companies,
    vault: createEmptyVault(),
    accounts: createEmptyAccountsSheet(),
    leaveRequest: createEmptyLeaveRequest(),
    purchaseOrder: createEmptyPurchaseOrder(),
    workCommencement: createEmptyWorkCommencement(),
    workCompletion: createEmptyWorkCompletion(),
    salaryDeduction: createEmptySalaryDeduction(),
    finalSettlement: createEmptyFinalSettlement(),
    employeeProfile: createEmptyEmployeeProfile(),
    disbursementApproval: createEmptyDisbursementApproval(),
    workerTermination: createEmptyWorkerTermination(),
    fingerprintDeclaration: createEmptyFingerprintDeclaration(),
    custodyReceipt: createEmptyCustodyReceipt(),
    managerArchive: [],
    accountsArchive: [],
    leaveArchive: [],
    custodyArchive: [],
    deletedArchive: [],
    certificates: createDefaultCertificates(),
    templateImages: {},
    templateHistory: [],
    settings: {
      operatorName: 'ali',
    },
  };
}

const VALID_LEAVE_TYPES = new Set<LeaveType>([
  'annual',
  'emergency',
  'sick',
  'unpaid',
  'other',
  '',
]);

function normalizeLeaveRequest(raw?: Partial<LeaveRequestData> | null): LeaveRequestData {
  const base = createEmptyLeaveRequest();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return {
    requestDate: s(raw.requestDate, base.requestDate).trim() || base.requestDate,
    applicantName: s(raw.applicantName),
    jobTitle: s(raw.jobTitle),
    department: s(raw.department),
    telExt: s(raw.telExt),
    startDate: s(raw.startDate),
    endDate: s(raw.endDate),
    vacationDays: s(raw.vacationDays),
    leaveType: VALID_LEAVE_TYPES.has(raw.leaveType as LeaveType)
      ? (raw.leaveType as LeaveType)
      : '',
    otherReason: s(raw.otherReason),
    employeeSignature: s(raw.employeeSignature),
    employeeSignDate: s(raw.employeeSignDate),
    managerOpinion: s(raw.managerOpinion),
    managerName: s(raw.managerName),
    managerJobTitle: s(raw.managerJobTitle),
    directManagerSignature: s(raw.directManagerSignature),
    directManagerDate: s(raw.directManagerDate),
    adminManagerSignature: s(raw.adminManagerSignature),
    adminManagerDate: s(raw.adminManagerDate),
  };
}

function normalizePurchaseOrder(raw?: Partial<PurchaseOrderData> | null): PurchaseOrderData {
  const base = createEmptyPurchaseOrder();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  const rawRows = Array.isArray(raw.rows) ? raw.rows : [];
  const rowCount =
    rawRows.length > 0
      ? Math.max(1, Math.min(rawRows.length, 60))
      : DEFAULT_PURCHASE_ROW_COUNT;
  const rows: PurchaseOrderRow[] = Array.from(
    { length: rowCount },
    (_, idx) => {
      const r = (rawRows[idx] && typeof rawRows[idx] === 'object'
        ? rawRows[idx]
        : {}) as Partial<PurchaseOrderRow>;
      return {
        supplyOrderNo: s(r.supplyOrderNo),
        supplierName: s(r.supplierName),
        unitPrice: s(r.unitPrice),
        quantity: s(r.quantity),
        unit: s(r.unit),
        itemName: s(r.itemName),
      };
    }
  );
  return {
    organizationName: s(raw.organizationName, base.organizationName) || base.organizationName,
    hotelName: s(raw.hotelName, base.hotelName),
    departmentName: s(raw.departmentName, base.departmentName),
    orderNumber: s(raw.orderNumber),
    date: s(raw.date, base.date) || base.date,
    rows,
    deptHeadSignature: s(raw.deptHeadSignature),
    purchasingManagerSignature: s(raw.purchasingManagerSignature),
    financeManagerSignature: s(raw.financeManagerSignature),
    storekeeperSignature: s(raw.storekeeperSignature),
  };
}

function normalizeWorkCommencement(
  raw?: Partial<WorkCommencementData> | null
): WorkCommencementData {
  const base = createEmptyWorkCommencement();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return {
    organizationName:
      s(raw.organizationName, base.organizationName) || base.organizationName,
    employeeName: s(raw.employeeName),
    jobNumber: s(raw.jobNumber),
    orgUnit: s(raw.orgUnit),
    appointmentLetterNo: s(raw.appointmentLetterNo),
    department: s(raw.department),
    jobTitle: s(raw.jobTitle),
    actualStartDate: s(raw.actualStartDate),
    empSignName: s(raw.empSignName),
    empSignature: s(raw.empSignature),
    empSignDate: s(raw.empSignDate),
    directManagerSignature: s(raw.directManagerSignature),
    payrollAddedDate: s(raw.payrollAddedDate),
    hrNotes: s(raw.hrNotes),
    payrollOfficerName: s(raw.payrollOfficerName),
    payrollOfficerSignature: s(raw.payrollOfficerSignature),
    payrollOfficerDate: s(raw.payrollOfficerDate),
    hrManagerName: s(raw.hrManagerName),
    hrManagerSignature: s(raw.hrManagerSignature),
    hrManagerDate: s(raw.hrManagerDate),
  };
}

function normalizeWorkCompletion(
  raw?: Partial<WorkCompletionData> | null
): WorkCompletionData {
  const base = createEmptyWorkCompletion();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return {
    applicantName: s(raw.applicantName),
    jobTitle: s(raw.jobTitle),
    department: s(raw.department),
    telExt: s(raw.telExt),
    workTypeAndDate: s(raw.workTypeAndDate),
    completionEndDate: s(raw.completionEndDate),
    issueAndRepairDesc: s(raw.issueAndRepairDesc),
    employeeSignature: s(raw.employeeSignature),
    employeeSignDate: s(raw.employeeSignDate),
    managerOpinion: s(raw.managerOpinion),
    managerName: s(raw.managerName),
    managerJobTitle: s(raw.managerJobTitle),
    directManagerSignature: s(raw.directManagerSignature),
    directManagerDate: s(raw.directManagerDate),
    adminManagerSignature: s(raw.adminManagerSignature),
    adminManagerDate: s(raw.adminManagerDate),
  };
}

function normalizeSalaryDeduction(
  raw?: Partial<SalaryDeductionData> | null
): SalaryDeductionData {
  const base = createEmptySalaryDeduction();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown) => (typeof val === 'string' ? val : '');
  return {
    employeeName: s(raw.employeeName),
    residencyNumber: s(raw.residencyNumber),
    jobTitle: s(raw.jobTitle),
    department: s(raw.department),
    administration: s(raw.administration),
    deductionReason: s(raw.deductionReason),
    deductionRate: s(raw.deductionRate),
    deductionAmount: s(raw.deductionAmount),
    salaryBefore: s(raw.salaryBefore),
    salaryAfter: s(raw.salaryAfter),
    directManagerSignature: s(raw.directManagerSignature),
    directManagerDate: s(raw.directManagerDate),
    hrOfficerSignature: s(raw.hrOfficerSignature),
    hrOfficerDate: s(raw.hrOfficerDate),
  };
}

function normalizeFinalSettlement(
  raw?: Partial<FinalSettlementData> | null
): FinalSettlementData {
  const base = createEmptyFinalSettlement();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return {
    employeeName: s(raw.employeeName),
    nationality: s(raw.nationality, base.nationality),
    residencyNumber: s(raw.residencyNumber),
    jobTitle: s(raw.jobTitle),
    department: s(raw.department),
    administration: s(raw.administration),
    hireDate: s(raw.hireDate),
    endDate: s(raw.endDate),
    endDay: s(raw.endDay),
    endMonth: s(raw.endMonth),
    endYear: s(raw.endYear),
    terminationReason: s(raw.terminationReason),
    remainingSalary: s(raw.remainingSalary),
    endOfServiceAward: s(raw.endOfServiceAward),
    leaveAllowance: s(raw.leaveAllowance),
    otherEntitlements: s(raw.otherEntitlements),
    totalEntitlements: s(raw.totalEntitlements),
    deductions: s(raw.deductions),
    netSettlement: s(raw.netSettlement),
    employeeSignature: s(raw.employeeSignature),
    employeeSignDate: s(raw.employeeSignDate),
    directManagerSignature: s(raw.directManagerSignature),
    directManagerDate: s(raw.directManagerDate),
    hrAccountantSignature: s(raw.hrAccountantSignature),
    hrAccountantDate: s(raw.hrAccountantDate),
  };
}

const VALID_EVAL_GRADES = new Set<EvalGrade>(['A', 'B', 'C', 'D', '']);

function normalizeEmployeeProfile(
  raw?: Partial<EmployeeProfileData> | null
): EmployeeProfileData {
  const base = createEmptyEmployeeProfile();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  const g = (val: unknown): EvalGrade =>
    VALID_EVAL_GRADES.has(val as EvalGrade) ? (val as EvalGrade) : '';
  const rawEdu = Array.isArray(raw.educationRows) ? raw.educationRows : [];
  const rawLang = Array.isArray(raw.languageRows) ? raw.languageRows : [];
  const rawEmp = Array.isArray(raw.employmentRows) ? raw.employmentRows : [];
  const rawRef = Array.isArray(raw.referenceRows) ? raw.referenceRows : [];

  return {
    dateEn: s(raw.dateEn),
    dateAr: s(raw.dateAr),
    positionAppliedEn: s(raw.positionAppliedEn),
    positionAppliedAr: s(raw.positionAppliedAr),
    nameEn: s(raw.nameEn),
    nameAr: s(raw.nameAr),
    dobEn: s(raw.dobEn),
    dobAr: s(raw.dobAr),
    pobEn: s(raw.pobEn),
    pobAr: s(raw.pobAr),
    genderEn: s(raw.genderEn),
    genderAr: s(raw.genderAr),
    nationalityEn: s(raw.nationalityEn),
    nationalityAr: s(raw.nationalityAr),
    religionEn: s(raw.religionEn),
    religionAr: s(raw.religionAr),
    idCardNoEn: s(raw.idCardNoEn),
    idCardNoAr: s(raw.idCardNoAr),
    passportNoEn: s(raw.passportNoEn),
    passportNoAr: s(raw.passportNoAr),
    passportIssuedEn: s(raw.passportIssuedEn),
    passportIssuedAr: s(raw.passportIssuedAr),
    passportValidEn: s(raw.passportValidEn),
    passportValidAr: s(raw.passportValidAr),
    maritalStatusEn:
      raw.maritalStatusEn === 'single' ||
      raw.maritalStatusEn === 'married' ||
      raw.maritalStatusEn === 'widow' ||
      raw.maritalStatusEn === 'divorced'
        ? raw.maritalStatusEn
        : '',
    maritalStatusAr:
      raw.maritalStatusAr === 'single' ||
      raw.maritalStatusAr === 'married' ||
      raw.maritalStatusAr === 'widow' ||
      raw.maritalStatusAr === 'divorced' ||
      raw.maritalStatusAr === 'separated'
        ? raw.maritalStatusAr
        : '',
    presentAddressEn: s(raw.presentAddressEn),
    presentAddressAr: s(raw.presentAddressAr),
    teleNoEn: s(raw.teleNoEn),
    teleNoAr: s(raw.teleNoAr),
    familyAtHotelEn: s(raw.familyAtHotelEn),
    familyAtHotelAr: s(raw.familyAtHotelAr),
    emergencyNameEn: s(raw.emergencyNameEn),
    emergencyNameAr: s(raw.emergencyNameAr),
    emergencyAddressEn: s(raw.emergencyAddressEn),
    emergencyAddressAr: s(raw.emergencyAddressAr),
    emergencyTeleEn: s(raw.emergencyTeleEn),
    emergencyTeleAr: s(raw.emergencyTeleAr),
    militaryStatusEn:
      raw.militaryStatusEn === 'exempted' ||
      raw.militaryStatusEn === 'exception' ||
      raw.militaryStatusEn === 'temporary'
        ? raw.militaryStatusEn
        : '',
    militaryStatusAr:
      raw.militaryStatusAr === 'completed' ||
      raw.militaryStatusAr === 'notCalled' ||
      raw.militaryStatusAr === 'finalExempt' ||
      raw.militaryStatusAr === 'tempExempt'
        ? raw.militaryStatusAr
        : '',
    militaryTempUntil: s(raw.militaryTempUntil),
    educationRows: Array.from({ length: 2 }, (_, idx) => {
      const row = (rawEdu[idx] && typeof rawEdu[idx] === 'object' ? rawEdu[idx] : {}) as Partial<EmployeeProfileEducationRow>;
      return {
        school: s(row.school),
        fromYear: s(row.fromYear),
        toYear: s(row.toYear),
        diploma: s(row.diploma),
      };
    }),
    computerSkillEn: s(raw.computerSkillEn),
    computerSkillAr: s(raw.computerSkillAr),
    hobbiesEn: s(raw.hobbiesEn),
    hobbiesAr: s(raw.hobbiesAr),
    qualifiedWorkEn: s(raw.qualifiedWorkEn),
    qualifiedWorkAr: s(raw.qualifiedWorkAr),
    languageRows: Array.from({ length: 3 }, (_, idx) => {
      const row = (rawLang[idx] && typeof rawLang[idx] === 'object' ? rawLang[idx] : {}) as Partial<EmployeeProfileLanguageRow>;
      return {
        language: s(row.language),
        spoken: g(row.spoken),
        written: g(row.written),
        understood: g(row.understood),
      };
    }),
    currentlyWorking:
      raw.currentlyWorking === 'yes' || raw.currentlyWorking === 'no' ? raw.currentlyWorking : '',
    prevEmployerEn: s(raw.prevEmployerEn),
    prevEmployerAr: s(raw.prevEmployerAr),
    prevPositionEn: s(raw.prevPositionEn),
    prevPositionAr: s(raw.prevPositionAr),
    presentSalaryEn: s(raw.presentSalaryEn),
    presentSalaryAr: s(raw.presentSalaryAr),
    reasonToChangeEn: s(raw.reasonToChangeEn),
    reasonToChangeAr: s(raw.reasonToChangeAr),
    employmentRows: Array.from({ length: 4 }, (_, idx) => {
      const row = (rawEmp[idx] && typeof rawEmp[idx] === 'object' ? rawEmp[idx] : {}) as Partial<EmployeeProfileEmploymentRow>;
      return {
        reasonForLeaving: s(row.reasonForLeaving),
        fromDate: s(row.fromDate),
        toDate: s(row.toDate),
        grossSalary: s(row.grossSalary),
        position: s(row.position),
        employerNameAddress: s(row.employerNameAddress),
      };
    }),
    referenceRows: Array.from({ length: 2 }, (_, idx) => {
      const row = (rawRef[idx] && typeof rawRef[idx] === 'object' ? rawRef[idx] : {}) as Partial<EmployeeProfileReferenceRow>;
      return {
        name: s(row.name),
        position: s(row.position),
        address: s(row.address),
        teleNo: s(row.teleNo),
      };
    }),
    applicantSignatureAr: s(raw.applicantSignatureAr),
    applicantSignatureEn: s(raw.applicantSignatureEn),
    evalCharacter: g(raw.evalCharacter),
    evalAttitude: g(raw.evalAttitude),
    evalIntelligence: g(raw.evalIntelligence),
    evalPresentation: g(raw.evalPresentation),
    evalEnglish: g(raw.evalEnglish),
    evalOtherLanguage: g(raw.evalOtherLanguage),
    evalGeneralKnowledge: g(raw.evalGeneralKnowledge),
    evalPersonality: g(raw.evalPersonality),
    hireTitle: s(raw.hireTitle),
    hireSalary: s(raw.hireSalary),
    acceptedByDeptHead: s(raw.acceptedByDeptHead),
    hrManagerSignature: s(raw.hrManagerSignature),
    approvedByGeneralManager: s(raw.approvedByGeneralManager),
    approvalDate: s(raw.approvalDate),
  };
}

function normalizeDisbursementApproval(
  raw?: Partial<DisbursementApprovalData> | null
): DisbursementApprovalData {
  const base = createEmptyDisbursementApproval();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return {
    financeDeptRef: s(raw.financeDeptRef),
    issueDate: s(raw.issueDate, base.issueDate) || base.issueDate,
    applicantName: s(raw.applicantName),
    amountNumeric: s(raw.amountNumeric),
    amountWords: s(raw.amountWords),
    serviceDescription: s(raw.serviceDescription),
    managementOpinion: s(raw.managementOpinion),
    disbursementYear: s(raw.disbursementYear, base.disbursementYear) || base.disbursementYear,
    disbursementMonth: s(raw.disbursementMonth),
    disbursementDay: s(raw.disbursementDay),
    paymentMethod:
      raw.paymentMethod === 'cash' || raw.paymentMethod === 'bank' ? raw.paymentMethod : '',
    officerSignature: s(raw.officerSignature),
    generalManagerSignature: s(raw.generalManagerSignature),
  };
}

function normalizeCustodyReceipt(
  raw?: Partial<CustodyReceiptData> | null
): CustodyReceiptData {
  const base = createEmptyCustodyReceipt();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  const rawRows = Array.isArray(raw.rows) ? raw.rows : [];
  const targetRowCount =
    rawRows.length > 0
      ? Math.max(1, Math.min(rawRows.length, 40))
      : DEFAULT_CUSTODY_ROW_COUNT;
  const rows: CustodyReceiptRow[] = Array.from(
    { length: targetRowCount },
    (_, idx) => {
      const r = (rawRows[idx] && typeof rawRows[idx] === 'object'
        ? rawRows[idx]
        : {}) as Partial<CustodyReceiptRow>;
      return {
        itemDetails: s(r.itemDetails),
        quantity: s(r.quantity),
        condition: s(r.condition),
        value: s(r.value),
        notes: s(r.notes),
      };
    }
  );
  return {
    organizationAr: s(raw.organizationAr, base.organizationAr) || base.organizationAr,
    organizationEn: s(raw.organizationEn, base.organizationEn) || base.organizationEn,
    hotelAr: s(raw.hotelAr, base.hotelAr) || base.hotelAr,
    hotelEn: s(raw.hotelEn, base.hotelEn) || base.hotelEn,
    rows,
    receiverSignature: s(raw.receiverSignature),
    receiverName: s(raw.receiverName),
    receiverDate: s(raw.receiverDate),
    delivererSignature: s(raw.delivererSignature),
    delivererName: s(raw.delivererName),
    delivererDate: s(raw.delivererDate),
  };
}

function normalizeWorkerTermination(
  raw?: Partial<WorkerTerminationData> | null
): WorkerTerminationData {
  const base = createEmptyWorkerTermination();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown) => (typeof val === 'string' ? val : '');
  return {
    employeeName: s(raw.employeeName),
    idNumber: s(raw.idNumber),
    jobTitle: s(raw.jobTitle),
    lastWorkDate: s(raw.lastWorkDate),
    supervisorSignature: s(raw.supervisorSignature),
    timeKeeperSignature: s(raw.timeKeeperSignature),
    hotelManagerSignature: s(raw.hotelManagerSignature),
    hrSignature: s(raw.hrSignature),
  };
}

function normalizeFingerprintDeclaration(
  raw?: Partial<FingerprintDeclarationData> | null
): FingerprintDeclarationData {
  const base = createEmptyFingerprintDeclaration();
  if (!raw || typeof raw !== 'object') return base;
  const s = (val: unknown) => (typeof val === 'string' ? val : '');
  return {
    employeeName: s(raw.employeeName),
    civilRegistry: s(raw.civilRegistry),
    missedCheckIn: Boolean(raw.missedCheckIn),
    checkInTime: s(raw.checkInTime),
    missedCheckOut: Boolean(raw.missedCheckOut),
    checkOutTime: s(raw.checkOutTime),
    permissionExcuse: Boolean(raw.permissionExcuse),
    dayName: s(raw.dayName),
    date: s(raw.date),
    reason: s(raw.reason),
    employeeSignature: s(raw.employeeSignature),
    directManagerName: s(raw.directManagerName),
    directManagerSignature: s(raw.directManagerSignature),
    hrUnitManagerName: s(raw.hrUnitManagerName),
    hrUnitManagerSignature: s(raw.hrUnitManagerSignature),
    adminEfficiencyManagerName: s(raw.adminEfficiencyManagerName),
    adminEfficiencyManagerSignature: s(raw.adminEfficiencyManagerSignature),
  };
}

function normalizeCertificates(raw?: unknown): CertificatePermitItem[] {
  if (!Array.isArray(raw)) return createDefaultCertificates();
  const s = (val: unknown) => (typeof val === 'string' ? val.trim() : '');
  const list = raw
    .filter(
      (item): item is CertificatePermitItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CertificatePermitItem).id === 'string' &&
        typeof (item as CertificatePermitItem).title === 'string'
    )
    .slice(0, 60)
    .map((item) => ({
      id: item.id.trim().slice(0, 80),
      title: s(item.title).slice(0, 120),
    }))
    .filter((item) => item.id && item.title);
  return list.length > 0 ? list : [];
}

function normalizeTemplateImages(raw?: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!key || typeof key !== 'string' || key.length > 120) continue;
    const safeUrl = sanitizeSafeTemplateImageUrl(val);
    if (safeUrl) {
      out[key] = safeUrl;
    }
  }
  return out;
}

function normalizeTemplateHistory(raw?: unknown): TemplateChangeEntry[] {
  if (!Array.isArray(raw)) return [];
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return raw
    .filter(
      (item): item is TemplateChangeEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as TemplateChangeEntry).id === 'string' &&
        typeof (item as TemplateChangeEntry).templateKey === 'string'
    )
    .slice(0, 40)
    .map((item) => {
      const changedAt = typeof item.changedAt === 'number' ? item.changedAt : Date.now();
      const dt = formatSavedDateTime(changedAt);
      return {
        id: item.id,
        templateKey: item.templateKey.slice(0, 120),
        templateLabel: s(item.templateLabel) || item.templateKey,
        previousImageUrl: sanitizeSafeTemplateImageUrl(item.previousImageUrl),
        newImageUrl: sanitizeSafeTemplateImageUrl(item.newImageUrl),
        changedAt,
        changedDateStr: s(item.changedDateStr) || dt.dateStr,
        changedTimeStr: s(item.changedTimeStr) || dt.timeStr,
      };
    });
}

const VALID_MANAGER_FOLDERS = new Set<ManagerRecordFolder>([
  'purchase',
  'commencement',
  'completion',
  'deduction',
  'settlement',
  'profile',
  'disbursement',
  'termination',
  'fingerprint',
]);

function normalizeManagerArchive(raw?: unknown): ManagerSavedRecord[] {
  if (!Array.isArray(raw)) return [];
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return raw
    .filter(
      (item): item is ManagerSavedRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ManagerSavedRecord).id === 'string' &&
        VALID_MANAGER_FOLDERS.has((item as ManagerSavedRecord).folder)
    )
    .slice(0, 500)
    .map((item) => {
      const folder = item.folder;
      const po =
        folder === 'purchase' && item.purchaseOrder
          ? normalizePurchaseOrder(item.purchaseOrder)
          : undefined;
      const wc =
        folder === 'commencement' && item.workCommencement
          ? normalizeWorkCommencement(item.workCommencement)
          : undefined;
      const wp =
        folder === 'completion' && item.workCompletion
          ? normalizeWorkCompletion(item.workCompletion)
          : undefined;
      const sd =
        folder === 'deduction' && item.salaryDeduction
          ? normalizeSalaryDeduction(item.salaryDeduction)
          : undefined;
      const fs =
        folder === 'settlement' && item.finalSettlement
          ? normalizeFinalSettlement(item.finalSettlement)
          : undefined;
      const ep =
        folder === 'profile' && item.employeeProfile
          ? normalizeEmployeeProfile(item.employeeProfile)
          : undefined;
      const da =
        folder === 'disbursement' && item.disbursementApproval
          ? normalizeDisbursementApproval(item.disbursementApproval)
          : undefined;
      const wt =
        folder === 'termination' && item.workerTermination
          ? normalizeWorkerTermination(item.workerTermination)
          : undefined;
      const fp =
        folder === 'fingerprint' && item.fingerprintDeclaration
          ? normalizeFingerprintDeclaration(item.fingerprintDeclaration)
          : undefined;
      const savedAt = typeof item.savedAt === 'number' ? item.savedAt : Date.now();
      const meta = buildManagerRecordMeta(folder, savedAt, {
        purchaseOrder: po,
        workCommencement: wc,
        workCompletion: wp,
        salaryDeduction: sd,
        finalSettlement: fs,
        employeeProfile: ep,
        disbursementApproval: da,
        workerTermination: wt,
        fingerprintDeclaration: fp,
      });
      return {
        id: item.id,
        folder,
        title: s(item.title) || meta.title,
        subtitle: s(item.subtitle) || meta.subtitle,
        savedAt,
        savedDateStr: s(item.savedDateStr) || meta.savedDateStr,
        savedTimeStr: s(item.savedTimeStr) || meta.savedTimeStr,
        searchText: s(item.searchText) || meta.searchText,
        ...(typeof item.deletedAt === 'number' ? { deletedAt: item.deletedAt } : {}),
        ...(po ? { purchaseOrder: po } : {}),
        ...(wc ? { workCommencement: wc } : {}),
        ...(wp ? { workCompletion: wp } : {}),
        ...(sd ? { salaryDeduction: sd } : {}),
        ...(fs ? { finalSettlement: fs } : {}),
        ...(ep ? { employeeProfile: ep } : {}),
        ...(da ? { disbursementApproval: da } : {}),
        ...(wt ? { workerTermination: wt } : {}),
        ...(fp ? { fingerprintDeclaration: fp } : {}),
      };
    });
}

function loadDeletedManagerRecords(): ManagerSavedRecord[] {
  try {
    const raw = localStorage.getItem(MANAGER_DELETED_RECORDS_KEY);
    if (!raw) return [];
    return normalizeManagerArchive(JSON.parse(raw)).slice(0, 200);
  } catch {
    return [];
  }
}

function saveDeletedManagerRecords(records: ManagerSavedRecord[]) {
  const normalized = normalizeManagerArchive(records).slice(0, 200);
  try {
    localStorage.setItem(MANAGER_DELETED_RECORDS_KEY, JSON.stringify(normalized));
  } catch {
    // ignore
  }
  void saveDurableDeletedManagerRecords(normalized);
}

function loadDeletedArchiveIds(): Set<string> {
  try {
    const raw = localStorage.getItem(MANAGER_ARCHIVE_DELETED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is string => typeof x === 'string'));
  } catch {
    return new Set();
  }
}

function recordDeletedArchiveId(id: string) {
  try {
    const ids = Array.from(loadDeletedArchiveIds());
    if (!ids.includes(id)) {
      ids.unshift(id);
    }
    localStorage.setItem(MANAGER_ARCHIVE_DELETED_KEY, JSON.stringify(ids.slice(0, 500)));
  } catch {
    // ignore
  }
}

function clearDeletedArchiveId(id: string) {
  try {
    const ids = loadDeletedArchiveIds();
    if (ids.delete(id)) {
      localStorage.setItem(MANAGER_ARCHIVE_DELETED_KEY, JSON.stringify(Array.from(ids)));
    }
  } catch {
    // ignore
  }
}

function loadBackupArchive(): ManagerSavedRecord[] {
  try {
    const raw = localStorage.getItem(MANAGER_ARCHIVE_BACKUP_KEY);
    if (!raw) return [];
    return normalizeManagerArchive(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveBackupArchive(records: ManagerSavedRecord[]) {
  try {
    localStorage.setItem(
      MANAGER_ARCHIVE_BACKUP_KEY,
      JSON.stringify(normalizeManagerArchive(records))
    );
  } catch {
    // ignore
  }
}

function mergeManagerArchives(
  ...lists: Array<ManagerSavedRecord[] | undefined>
): ManagerSavedRecord[] {
  const deleted = loadDeletedArchiveIds();
  const byId = new Map<string, ManagerSavedRecord>();
  for (const list of lists) {
    for (const item of normalizeManagerArchive(list)) {
      if (!deleted.has(item.id)) {
        byId.set(item.id, item);
      }
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, 500);
}

function loadDeletedIdsByKey(storageKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is string => typeof x === 'string'));
  } catch {
    return new Set();
  }
}

function recordDeletedIdByKey(storageKey: string, id: string) {
  try {
    const ids = Array.from(loadDeletedIdsByKey(storageKey));
    if (!ids.includes(id)) {
      ids.unshift(id);
    }
    localStorage.setItem(storageKey, JSON.stringify(ids.slice(0, 500)));
  } catch {
    // ignore
  }
}

function clearDeletedIdByKey(storageKey: string, id: string) {
  try {
    const ids = loadDeletedIdsByKey(storageKey);
    if (ids.delete(id)) {
      localStorage.setItem(storageKey, JSON.stringify(Array.from(ids)));
    }
  } catch {
    // ignore
  }
}

function normalizeAccountsArchive(raw?: unknown): AccountsSavedRecord[] {
  if (!Array.isArray(raw)) return [];
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return raw
    .filter(
      (item): item is AccountsSavedRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as AccountsSavedRecord).id === 'string' &&
        Boolean((item as AccountsSavedRecord).accounts)
    )
    .slice(0, 500)
    .map((item) => {
      const normalizedAccounts = normalizeAccountsSheet(item.accounts);
      const savedAt = typeof item.savedAt === 'number' ? item.savedAt : Date.now();
      const savedBy = s(item.savedBy).trim();
      const meta = buildAccountsRecordMeta(savedAt, normalizedAccounts, savedBy);
      return {
        id: item.id,
        ...(savedBy ? { savedBy } : {}),
        title: s(item.title) || meta.title,
        subtitle: s(item.subtitle) || meta.subtitle,
        savedAt,
        savedDateStr: s(item.savedDateStr) || meta.savedDateStr,
        savedDayName: s(item.savedDayName) || meta.savedDayName,
        savedTimeStr: s(item.savedTimeStr) || meta.savedTimeStr,
        searchText: s(item.searchText) || meta.searchText,
        accounts: normalizedAccounts,
      };
    });
}

function loadBackupAccountsArchive(): AccountsSavedRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_ARCHIVE_BACKUP_KEY);
    if (!raw) return [];
    return normalizeAccountsArchive(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveBackupAccountsArchive(records: AccountsSavedRecord[]) {
  try {
    localStorage.setItem(
      ACCOUNTS_ARCHIVE_BACKUP_KEY,
      JSON.stringify(normalizeAccountsArchive(records))
    );
  } catch {
    // ignore
  }
}

function mergeAccountsArchives(
  ...lists: Array<AccountsSavedRecord[] | undefined>
): AccountsSavedRecord[] {
  const deleted = loadDeletedIdsByKey(ACCOUNTS_ARCHIVE_DELETED_KEY);
  const byId = new Map<string, AccountsSavedRecord>();
  for (const list of lists) {
    for (const item of normalizeAccountsArchive(list)) {
      if (!deleted.has(item.id)) {
        byId.set(item.id, item);
      }
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, 500);
}

function normalizeLeaveArchive(raw?: unknown): LeaveSavedRecord[] {
  if (!Array.isArray(raw)) return [];
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return raw
    .filter(
      (item): item is LeaveSavedRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as LeaveSavedRecord).id === 'string' &&
        Boolean((item as LeaveSavedRecord).leaveRequest)
    )
    .slice(0, 500)
    .map((item) => {
      const normalizedLeave = normalizeLeaveRequest(item.leaveRequest);
      const savedAt = typeof item.savedAt === 'number' ? item.savedAt : Date.now();
      const meta = buildLeaveRecordMeta(savedAt, normalizedLeave);
      return {
        id: item.id,
        applicantName: s(item.applicantName).trim() || meta.applicantName,
        title: s(item.title) || meta.title,
        subtitle: s(item.subtitle) || meta.subtitle,
        savedAt,
        savedDateStr: s(item.savedDateStr) || meta.savedDateStr,
        savedDayName: s(item.savedDayName) || meta.savedDayName,
        savedTimeStr: s(item.savedTimeStr) || meta.savedTimeStr,
        searchText: s(item.searchText) || meta.searchText,
        leaveRequest: normalizedLeave,
      };
    });
}

function loadBackupLeaveArchive(): LeaveSavedRecord[] {
  try {
    const raw = localStorage.getItem(LEAVE_ARCHIVE_BACKUP_KEY);
    if (!raw) return [];
    return normalizeLeaveArchive(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveBackupLeaveArchive(records: LeaveSavedRecord[]) {
  try {
    localStorage.setItem(
      LEAVE_ARCHIVE_BACKUP_KEY,
      JSON.stringify(normalizeLeaveArchive(records))
    );
  } catch {
    // ignore
  }
}

function mergeLeaveArchives(
  ...lists: Array<LeaveSavedRecord[] | undefined>
): LeaveSavedRecord[] {
  const deleted = loadDeletedIdsByKey(LEAVE_ARCHIVE_DELETED_KEY);
  const byId = new Map<string, LeaveSavedRecord>();
  for (const list of lists) {
    for (const item of normalizeLeaveArchive(list)) {
      if (!deleted.has(item.id)) {
        byId.set(item.id, item);
      }
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, 500);
}

function normalizeCustodyArchive(raw?: unknown): CustodySavedRecord[] {
  if (!Array.isArray(raw)) return [];
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return raw
    .filter(
      (item): item is CustodySavedRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CustodySavedRecord).id === 'string' &&
        Boolean((item as CustodySavedRecord).custodyReceipt)
    )
    .slice(0, 500)
    .map((item) => {
      const normalizedCustody = normalizeCustodyReceipt(item.custodyReceipt);
      const savedAt = typeof item.savedAt === 'number' ? item.savedAt : Date.now();
      const meta = buildCustodyRecordMeta(savedAt, normalizedCustody);
      return {
        id: item.id,
        receiverName: s(item.receiverName).trim() || meta.receiverName,
        title: s(item.title) || meta.title,
        subtitle: s(item.subtitle) || meta.subtitle,
        savedAt,
        savedDateStr: s(item.savedDateStr) || meta.savedDateStr,
        savedDayName: s(item.savedDayName) || meta.savedDayName,
        savedTimeStr: s(item.savedTimeStr) || meta.savedTimeStr,
        searchText: s(item.searchText) || meta.searchText,
        custodyReceipt: normalizedCustody,
      };
    });
}

function loadBackupCustodyArchive(): CustodySavedRecord[] {
  try {
    const raw = localStorage.getItem(CUSTODY_ARCHIVE_BACKUP_KEY);
    if (!raw) return [];
    return normalizeCustodyArchive(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveBackupCustodyArchive(records: CustodySavedRecord[]) {
  try {
    localStorage.setItem(
      CUSTODY_ARCHIVE_BACKUP_KEY,
      JSON.stringify(normalizeCustodyArchive(records))
    );
  } catch {
    // ignore
  }
}

function mergeCustodyArchives(
  ...lists: Array<CustodySavedRecord[] | undefined>
): CustodySavedRecord[] {
  const deleted = loadDeletedIdsByKey(CUSTODY_ARCHIVE_DELETED_KEY);
  const byId = new Map<string, CustodySavedRecord>();
  for (const list of lists) {
    for (const item of normalizeCustodyArchive(list)) {
      if (!deleted.has(item.id)) {
        byId.set(item.id, item);
      }
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, 500);
}

const VALID_DELETED_FOLDERS = new Set<DeletedArchiveFolder>([
  'accounts',
  'manager',
  'tables',
  'leave',
]);
const VALID_SNAPSHOT_KINDS = new Set<DeletedTableSnapshotPayload['kind']>([
  'room',
  'company',
  'rooms_batch',
  'custody',
]);

function normalizeDeletedArchive(raw?: unknown): DeletedArchiveItem[] {
  if (!Array.isArray(raw)) return [];
  const s = (val: unknown, fallback = '') => (typeof val === 'string' ? val : fallback);
  return raw
    .filter(
      (item): item is DeletedArchiveItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as DeletedArchiveItem).id === 'string' &&
        VALID_DELETED_FOLDERS.has((item as DeletedArchiveItem).folder)
    )
    .slice(0, MAX_DELETED_ARCHIVE)
    .map((item) => {
      const deletedAt = typeof item.deletedAt === 'number' ? item.deletedAt : Date.now();
      const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(deletedAt);
      const out: DeletedArchiveItem = {
        id: item.id,
        folder: item.folder,
        sourceLabel: s(item.sourceLabel) || item.folder,
        title: s(item.title) || 'عنصر محذوف',
        subtitle: s(item.subtitle),
        deletedAt,
        deletedDateStr: s(item.deletedDateStr) || dateStr,
        deletedDayName: s(item.deletedDayName) || dayName,
        deletedTimeStr: s(item.deletedTimeStr) || timeStr,
        searchText: s(item.searchText),
      };

      if (item.accountsRecord && item.accountsRecord.accounts) {
        const normAcc = normalizeAccountsArchive([item.accountsRecord])[0];
        if (normAcc) out.accountsRecord = normAcc;
      }
      if (item.managerRecord) {
        const normMgr = normalizeManagerArchive([item.managerRecord])[0];
        if (normMgr) out.managerRecord = normMgr;
      }
      if (item.leaveRecord && item.leaveRecord.leaveRequest) {
        const normLeave = normalizeLeaveArchive([item.leaveRecord])[0];
        if (normLeave) out.leaveRecord = normLeave;
      }
      if (
        item.tableSnapshot &&
        typeof item.tableSnapshot === 'object' &&
        VALID_SNAPSHOT_KINDS.has(item.tableSnapshot.kind)
      ) {
        const ts = item.tableSnapshot;
        out.tableSnapshot = {
          kind: ts.kind,
          ...(Array.isArray(ts.rooms)
            ? {
                rooms: ts.rooms
                  .filter(
                    (r): r is RoomItem =>
                      Boolean(r) && typeof r.id === 'string' && typeof r.number === 'string'
                  )
                  .slice(0, 500),
              }
            : {}),
          ...(Array.isArray(ts.companies)
            ? {
                companies: ts.companies
                  .filter(
                    (c): c is Company =>
                      Boolean(c) && typeof c.id === 'string' && typeof c.name === 'string'
                  )
                  .slice(0, 100),
              }
            : {}),
          ...(ts.custodyReceipt
            ? { custodyReceipt: normalizeCustodyReceipt(ts.custodyReceipt) }
            : {}),
          ...(ts.custodyRecord && ts.custodyRecord.custodyReceipt
            ? (() => {
                const normCustodyRec = normalizeCustodyArchive([ts.custodyRecord])[0];
                return normCustodyRec ? { custodyRecord: normCustodyRec } : {};
              })()
            : {}),
        };
      }
      return out;
    });
}

function loadBackupDeletedArchive(): DeletedArchiveItem[] {
  try {
    const raw = localStorage.getItem(DELETED_ARCHIVE_BACKUP_KEY);
    if (!raw) return [];
    return normalizeDeletedArchive(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveBackupDeletedArchive(items: DeletedArchiveItem[]) {
  try {
    localStorage.setItem(
      DELETED_ARCHIVE_BACKUP_KEY,
      JSON.stringify(normalizeDeletedArchive(items))
    );
  } catch {
    // ignore
  }
}

function mergeDeletedArchives(
  ...lists: Array<DeletedArchiveItem[] | undefined>
): DeletedArchiveItem[] {
  const purged = loadDeletedIdsByKey(DELETED_ARCHIVE_PURGED_KEY);
  const byId = new Map<string, DeletedArchiveItem>();
  for (const list of lists) {
    for (const item of normalizeDeletedArchive(list)) {
      if (!purged.has(item.id)) {
        byId.set(item.id, item);
      }
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.deletedAt - a.deletedAt)
    .slice(0, MAX_DELETED_ARCHIVE);
}

function appendDeletedArchiveItem(
  existing: DeletedArchiveItem[] | undefined,
  item: DeletedArchiveItem
): DeletedArchiveItem[] {
  clearDeletedIdByKey(DELETED_ARCHIVE_PURGED_KEY, item.id);
  return [item, ...normalizeDeletedArchive(existing)].slice(0, MAX_DELETED_ARCHIVE);
}

function makeDeletedAccountsItem(
  rec: AccountsSavedRecord,
  sourceLabel = 'الخزنة'
): DeletedArchiveItem {
  const deletedAt = Date.now();
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(deletedAt);
  return {
    id: generateId('del_acc'),
    folder: 'accounts',
    sourceLabel,
    title: rec.title,
    subtitle: rec.subtitle,
    deletedAt,
    deletedDateStr: dateStr,
    deletedDayName: dayName,
    deletedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(
      `${rec.searchText} ${sourceLabel} الخزنة ${dateStr} ${dayName} ${timeStr}`
    ),
    accountsRecord: rec,
  };
}

function makeDeletedManagerItem(
  rec: ManagerSavedRecord,
  sourceLabel = 'خاص المدير'
): DeletedArchiveItem {
  const deletedAt = Date.now();
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(deletedAt);
  return {
    id: generateId('del_mgr'),
    folder: 'manager',
    sourceLabel,
    title: rec.title,
    subtitle: rec.subtitle,
    deletedAt,
    deletedDateStr: dateStr,
    deletedDayName: dayName,
    deletedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(
      `${rec.searchText} ${sourceLabel} ${MANAGER_FOLDER_LABELS[rec.folder]} ${dateStr} ${dayName} ${timeStr}`
    ),
    managerRecord: rec,
  };
}

function makeDeletedLeaveItem(
  rec: LeaveSavedRecord,
  sourceLabel = 'طلبات الإجازة'
): DeletedArchiveItem {
  const deletedAt = Date.now();
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(deletedAt);
  return {
    id: generateId('del_lv'),
    folder: 'leave',
    sourceLabel,
    title: rec.title,
    subtitle: rec.subtitle,
    deletedAt,
    deletedDateStr: dateStr,
    deletedDayName: dayName,
    deletedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(
      `${rec.searchText} ${sourceLabel} طلب إجازة ${dateStr} ${dayName} ${timeStr}`
    ),
    leaveRecord: rec,
  };
}

function makeDeletedTableItem(
  title: string,
  subtitle: string,
  tableSnapshot: DeletedTableSnapshotPayload,
  sourceLabel = 'الجدول والغرف'
): DeletedArchiveItem {
  const deletedAt = Date.now();
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(deletedAt);
  const roomNumbers = (tableSnapshot.rooms || []).map((r) => r.number).join(' ');
  const companyNames = (tableSnapshot.companies || []).map((c) => c.name).join(' ');
  const custodyWords = tableSnapshot.custodyReceipt
    ? [
        tableSnapshot.custodyReceipt.receiverName,
        tableSnapshot.custodyReceipt.delivererName,
        ...tableSnapshot.custodyReceipt.rows.map((r) => r.itemDetails),
      ].join(' ')
    : '';
  return {
    id: generateId('del_tbl'),
    folder: 'tables',
    sourceLabel,
    title,
    subtitle,
    deletedAt,
    deletedDateStr: dateStr,
    deletedDayName: dayName,
    deletedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(
      `${title} ${subtitle} ${sourceLabel} ${roomNumbers} ${companyNames} ${custodyWords} ${dateStr} ${dayName} ${timeStr}`
    ),
    tableSnapshot,
  };
}

function makeDeletedCustodyItem(
  rec: CustodySavedRecord,
  sourceLabel = 'أرشيف استلام العهدة'
): DeletedArchiveItem {
  const deletedAt = Date.now();
  const { dateStr, dayName, timeStr } = formatSavedDateTimeWithDay(deletedAt);
  return {
    id: generateId('del_cust'),
    folder: 'tables',
    sourceLabel,
    title: rec.title,
    subtitle: rec.subtitle,
    deletedAt,
    deletedDateStr: dateStr,
    deletedDayName: dayName,
    deletedTimeStr: timeStr,
    searchText: normalizeArabicSearchText(
      `${rec.searchText} ${sourceLabel} استلام عهدة ${dateStr} ${dayName} ${timeStr}`
    ),
    tableSnapshot: {
      kind: 'custody',
      custodyReceipt: rec.custodyReceipt,
      custodyRecord: rec,
    },
  };
}

function hasAccountsContent(acc: AccountsSheetData): boolean {
  const riyalSum = Object.values(acc.riyalCounts || {}).reduce((s, n) => s + (n || 0), 0);
  const dollarSum = Object.values(acc.dollarCounts || {}).reduce((s, n) => s + (n || 0), 0);
  return (
    riyalSum > 0 ||
    dollarSum > 0 ||
    (acc.sebalAlmasy || 0) > 0 ||
    (acc.sebal || 0) > 0 ||
    (acc.sebalPlus || 0) > 0 ||
    (acc.insurance || 0) > 0 ||
    (acc.accounts || 0) > 0 ||
    (acc.signature || '').trim().length > 0
  );
}

function hasLeaveContent(l: LeaveRequestData): boolean {
  return Boolean(
    l.applicantName.trim() ||
      l.jobTitle.trim() ||
      l.department.trim() ||
      l.telExt.trim() ||
      l.startDate.trim() ||
      l.endDate.trim() ||
      l.vacationDays.trim() ||
      l.leaveType ||
      l.otherReason.trim() ||
      l.employeeSignature.trim() ||
      l.managerOpinion.trim() ||
      l.managerName.trim()
  );
}

function hasPurchaseContent(p: PurchaseOrderData): boolean {
  return Boolean(
    p.orderNumber.trim() ||
      p.deptHeadSignature.trim() ||
      p.purchasingManagerSignature.trim() ||
      p.financeManagerSignature.trim() ||
      p.storekeeperSignature.trim() ||
      p.rows.some(
        (r) =>
          r.itemName.trim() ||
          r.unit.trim() ||
          r.quantity.trim() ||
          r.unitPrice.trim() ||
          r.supplierName.trim() ||
          r.supplyOrderNo.trim()
      )
  );
}

function hasWorkCommencementContent(w: WorkCommencementData): boolean {
  return Boolean(
    w.employeeName.trim() ||
      w.jobNumber.trim() ||
      w.orgUnit.trim() ||
      w.appointmentLetterNo.trim() ||
      w.department.trim() ||
      w.jobTitle.trim() ||
      w.actualStartDate.trim() ||
      w.empSignature.trim() ||
      w.directManagerSignature.trim() ||
      w.hrNotes.trim()
  );
}

function hasWorkCompletionContent(w: WorkCompletionData): boolean {
  return Boolean(
    w.applicantName.trim() ||
      w.jobTitle.trim() ||
      w.department.trim() ||
      w.workTypeAndDate.trim() ||
      w.completionEndDate.trim() ||
      w.issueAndRepairDesc.trim() ||
      w.employeeSignature.trim() ||
      w.directManagerSignature.trim() ||
      w.adminManagerSignature.trim()
  );
}

function hasSalaryDeductionContent(s: SalaryDeductionData): boolean {
  return Boolean(
    s.employeeName.trim() ||
      s.residencyNumber.trim() ||
      s.jobTitle.trim() ||
      s.department.trim() ||
      s.deductionReason.trim() ||
      s.deductionAmount.trim() ||
      s.directManagerSignature.trim() ||
      s.hrOfficerSignature.trim()
  );
}

function hasFinalSettlementContent(f: FinalSettlementData): boolean {
  return Boolean(
    f.employeeName.trim() ||
      f.residencyNumber.trim() ||
      f.jobTitle.trim() ||
      f.terminationReason.trim() ||
      f.netSettlement.trim() ||
      f.employeeSignature.trim() ||
      f.directManagerSignature.trim()
  );
}

function hasEmployeeProfileContent(e: EmployeeProfileData): boolean {
  return Boolean(
    e.nameAr.trim() ||
      e.nameEn.trim() ||
      e.positionAppliedAr.trim() ||
      e.positionAppliedEn.trim() ||
      e.idCardNoAr.trim() ||
      e.idCardNoEn.trim() ||
      e.passportNoAr.trim() ||
      e.passportNoEn.trim() ||
      e.applicantSignatureAr.trim()
  );
}

function hasDisbursementContent(d: DisbursementApprovalData): boolean {
  return Boolean(
    d.financeDeptRef.trim() ||
      d.applicantName.trim() ||
      d.amountNumeric.trim() ||
      d.amountWords.trim() ||
      d.serviceDescription.trim() ||
      d.managementOpinion.trim() ||
      d.officerSignature.trim() ||
      d.generalManagerSignature.trim()
  );
}

function hasCustodyContent(c: CustodyReceiptData): boolean {
  return Boolean(
    c.receiverSignature.trim() ||
      c.receiverName.trim() ||
      c.delivererSignature.trim() ||
      c.delivererName.trim() ||
      c.rows.some(
        (r) =>
          r.itemDetails.trim() ||
          r.quantity.trim() ||
          r.condition.trim() ||
          r.value.trim() ||
          r.notes.trim()
      )
  );
}

function hasWorkerTerminationContent(w: WorkerTerminationData): boolean {
  return Boolean(
    w.employeeName.trim() ||
      w.idNumber.trim() ||
      w.jobTitle.trim() ||
      w.lastWorkDate.trim() ||
      w.supervisorSignature.trim() ||
      w.timeKeeperSignature.trim() ||
      w.hotelManagerSignature.trim() ||
      w.hrSignature.trim()
  );
}

function hasFingerprintDeclarationContent(f: FingerprintDeclarationData): boolean {
  return Boolean(
    f.employeeName.trim() ||
      f.civilRegistry.trim() ||
      f.missedCheckIn ||
      f.checkInTime.trim() ||
      f.missedCheckOut ||
      f.checkOutTime.trim() ||
      f.permissionExcuse ||
      f.dayName.trim() ||
      f.date.trim() ||
      f.reason.trim() ||
      f.employeeSignature.trim() ||
      f.directManagerName.trim() ||
      f.directManagerSignature.trim() ||
      f.hrUnitManagerName.trim() ||
      f.hrUnitManagerSignature.trim() ||
      f.adminEfficiencyManagerName.trim() ||
      f.adminEfficiencyManagerSignature.trim()
  );
}

function normalizeRiyalCountsMap(
  raw?: Partial<Record<AccountsRiyalDenom, number>> | null
): Record<AccountsRiyalDenom, number> {
  const empty = createEmptyAccountsSheet().riyalCounts;
  if (!raw || typeof raw !== 'object') return empty;
  for (const denom of ACCOUNTS_RIYAL_DENOMS) {
    const val = raw[denom];
    empty[denom] =
      typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
  }
  return empty;
}

function normalizeHotelRiyalBreakdowns(
  raw?: HotelRiyalBreakdowns | null
): HotelRiyalBreakdowns | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const out: HotelRiyalBreakdowns = {};
  const keys: LinkedHotelKey[] = ['sebalPlus', 'sebalAlmasy', 'sebal'];
  for (const key of keys) {
    if (raw[key] && typeof raw[key] === 'object') {
      out[key] = normalizeRiyalCountsMap(raw[key]);
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function normalizeAccountsSheet(raw?: Partial<AccountsSheetData> | null): AccountsSheetData {
  const base = createEmptyAccountsSheet();
  if (!raw || typeof raw !== 'object') return base;
  const linkedHotel =
    raw.linkedHotel === 'sebalPlus' ||
    raw.linkedHotel === 'sebalAlmasy' ||
    raw.linkedHotel === 'sebal'
      ? raw.linkedHotel
      : null;
  const hotelRiyalBreakdowns = normalizeHotelRiyalBreakdowns(raw.hotelRiyalBreakdowns);
  return {
    date: typeof raw.date === 'string' && raw.date.trim() ? raw.date : base.date,
    riyalCounts: normalizeRiyalCountsMap(raw.riyalCounts),
    dollarCounts: { ...base.dollarCounts, ...(raw.dollarCounts || {}) },
    dollarRate:
      typeof raw.dollarRate === 'number' && Number.isFinite(raw.dollarRate) && raw.dollarRate > 0
        ? raw.dollarRate
        : 3.72,
    sebalAlmasy:
      typeof raw.sebalAlmasy === 'number' && Number.isFinite(raw.sebalAlmasy) && raw.sebalAlmasy >= 0
        ? raw.sebalAlmasy
        : 0,
    sebal:
      typeof raw.sebal === 'number' && Number.isFinite(raw.sebal) && raw.sebal >= 0 ? raw.sebal : 0,
    sebalPlus:
      typeof raw.sebalPlus === 'number' && Number.isFinite(raw.sebalPlus) && raw.sebalPlus >= 0
        ? raw.sebalPlus
        : 0,
    insurance:
      typeof raw.insurance === 'number' && Number.isFinite(raw.insurance) && raw.insurance >= 0
        ? raw.insurance
        : 0,
    accounts:
      typeof raw.accounts === 'number' && Number.isFinite(raw.accounts) && raw.accounts >= 0
        ? raw.accounts
        : 0,
    signature: typeof raw.signature === 'string' ? raw.signature : '',
    ...(linkedHotel ? { linkedHotel } : {}),
    ...(hotelRiyalBreakdowns ? { hotelRiyalBreakdowns } : {}),
  };
}

function loadStateFromStorage(): AppState {
  const backupArchive = loadBackupArchive();
  const backupAccountsArchive = loadBackupAccountsArchive();
  const backupLeaveArchive = loadBackupLeaveArchive();
  const backupCustodyArchive = loadBackupCustodyArchive();
  const backupDeletedArchive = loadBackupDeletedArchive();
  try {
    const initialized = localStorage.getItem(INIT_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!initialized || !raw) {
      const seed = createInitialSeedState();
      seed.managerArchive = mergeManagerArchives(backupArchive);
      seed.accountsArchive = mergeAccountsArchives(backupAccountsArchive);
      seed.leaveArchive = mergeLeaveArchives(backupLeaveArchive);
      seed.custodyArchive = mergeCustodyArchives(backupCustodyArchive);
      seed.deletedArchive = mergeDeletedArchives(backupDeletedArchive);
      localStorage.setItem(INIT_KEY, '1');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    const mergedArchive = mergeManagerArchives(parsed.managerArchive, backupArchive);
    const mergedAccountsArchive = mergeAccountsArchives(
      parsed.accountsArchive,
      backupAccountsArchive
    );
    const mergedLeaveArchive = mergeLeaveArchives(parsed.leaveArchive, backupLeaveArchive);
    const mergedCustodyArchive = mergeCustodyArchives(
      parsed.custodyArchive,
      backupCustodyArchive
    );
    const mergedDeletedArchive = mergeDeletedArchives(
      parsed.deletedArchive,
      backupDeletedArchive
    );
    return {
      rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
      companies: Array.isArray(parsed.companies) ? parsed.companies : [],
      vault: { ...createEmptyVault(), ...(parsed.vault || {}) },
      accounts: normalizeAccountsSheet(parsed.accounts),
      leaveRequest: normalizeLeaveRequest(parsed.leaveRequest),
      purchaseOrder: normalizePurchaseOrder(parsed.purchaseOrder),
      workCommencement: normalizeWorkCommencement(parsed.workCommencement),
      workCompletion: normalizeWorkCompletion(parsed.workCompletion),
      salaryDeduction: normalizeSalaryDeduction(parsed.salaryDeduction),
      finalSettlement: normalizeFinalSettlement(parsed.finalSettlement),
      employeeProfile: normalizeEmployeeProfile(parsed.employeeProfile),
      disbursementApproval: normalizeDisbursementApproval(parsed.disbursementApproval),
      workerTermination: normalizeWorkerTermination(parsed.workerTermination),
      fingerprintDeclaration: normalizeFingerprintDeclaration(parsed.fingerprintDeclaration),
      custodyReceipt: normalizeCustodyReceipt(parsed.custodyReceipt),
      managerArchive: mergedArchive,
      accountsArchive: mergedAccountsArchive,
      leaveArchive: mergedLeaveArchive,
      custodyArchive: mergedCustodyArchive,
      deletedArchive: mergedDeletedArchive,
      certificates: normalizeCertificates(parsed.certificates),
      templateImages: normalizeTemplateImages(parsed.templateImages),
      templateHistory: normalizeTemplateHistory(parsed.templateHistory),
      settings: {
        operatorName: parsed.settings?.operatorName?.trim() || 'ali',
      },
    };
  } catch {
    const fallback = createInitialSeedState();
    fallback.managerArchive = mergeManagerArchives(backupArchive);
    fallback.accountsArchive = mergeAccountsArchives(backupAccountsArchive);
    fallback.leaveArchive = mergeLeaveArchives(backupLeaveArchive);
    fallback.custodyArchive = mergeCustodyArchives(backupCustodyArchive);
    fallback.deletedArchive = mergeDeletedArchives(backupDeletedArchive);
    return fallback;
  }
}

function loadHistoryFromStorage(): UndoEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is UndoEntry =>
          Boolean(entry) &&
          typeof entry.id === 'string' &&
          typeof entry.label === 'string' &&
          typeof entry.timestamp === 'number' &&
          Boolean(entry.snapshot) &&
          Array.isArray(entry.snapshot.rooms)
      )
      .slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

function persistStoreToStorage(current: AppState, history: UndoEntry[]) {
  // Always persist all archives & full state to IndexedDB (high quota, survives updates/logout)
  void saveDurableAppState(current);

  // Persist individual archive backups FIRST so localStorage quota pressure never drops archives
  saveBackupArchive(current.managerArchive);
  saveBackupAccountsArchive(current.accountsArchive);
  saveBackupLeaveArchive(current.leaveArchive);
  saveBackupCustodyArchive(current.custodyArchive || []);
  saveBackupDeletedArchive(current.deletedArchive || []);

  try {
    localStorage.setItem(INIT_KEY, '1');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      const compact: AppState = {
        ...current,
        templateHistory: (current.templateHistory || []).slice(0, 8),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      } catch {
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...compact, templateHistory: [] })
          );
        } catch {
          // Last-resort localStorage fallback keeping archives & rooms while IndexedDB holds large images
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...compact, templateHistory: [], templateImages: {} })
          );
        }
      }
    }
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
    } catch {
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 5)));
      } catch {
        // ignore tight history quota
      }
    }
  } catch (err) {
    console.error('Failed to persist state:', err);
  }
}

function markDirtySync(dirty: boolean) {
  try {
    if (dirty) {
      localStorage.setItem(DIRTY_SYNC_KEY, '1');
    } else {
      localStorage.removeItem(DIRTY_SYNC_KEY);
    }
  } catch {
    // ignore
  }
}

function hasDirtySync(): boolean {
  try {
    return localStorage.getItem(DIRTY_SYNC_KEY) === '1';
  } catch {
    return false;
  }
}

function mergeOfflineWorkspace(serverState: AppState, localState: AppState): AppState {
  // Union companies by id / lowercase name
  const companyMap = new Map<string, Company>();
  for (const c of serverState.companies) {
    companyMap.set(c.id, c);
  }
  for (const c of localState.companies) {
    if (!companyMap.has(c.id)) {
      const sameName = Array.from(companyMap.values()).find(
        (sc) => sc.name.trim().toLowerCase() === c.name.trim().toLowerCase()
      );
      if (!sameName) {
        companyMap.set(c.id, c);
      }
    }
  }

  // Merge rooms by normalized room number preferring latest updatedAt
  const roomByNum = new Map<string, RoomItem>();
  for (const r of serverState.rooms) {
    roomByNum.set(r.number.toUpperCase(), r);
  }
  for (const r of localState.rooms) {
    const key = r.number.toUpperCase();
    const existing = roomByNum.get(key);
    if (!existing || r.updatedAt > existing.updatedAt) {
      roomByNum.set(key, r);
    }
  }

  const mergedArchive = mergeManagerArchives(
    serverState.managerArchive,
    localState.managerArchive,
    loadBackupArchive()
  );
  const mergedAccountsArchive = mergeAccountsArchives(
    serverState.accountsArchive,
    localState.accountsArchive,
    loadBackupAccountsArchive()
  );
  const mergedLeaveArchive = mergeLeaveArchives(
    serverState.leaveArchive,
    localState.leaveArchive,
    loadBackupLeaveArchive()
  );
  const mergedCustodyArchive = mergeCustodyArchives(
    serverState.custodyArchive,
    localState.custodyArchive,
    loadBackupCustodyArchive()
  );
  const mergedDeletedArchive = mergeDeletedArchives(
    serverState.deletedArchive,
    localState.deletedArchive,
    loadBackupDeletedArchive()
  );

  return {
    rooms: Array.from(roomByNum.values()),
    companies: Array.from(companyMap.values()),
    vault: localState.vault,
    accounts: normalizeAccountsSheet(localState.accounts),
    leaveRequest: normalizeLeaveRequest(localState.leaveRequest),
    purchaseOrder: normalizePurchaseOrder(localState.purchaseOrder),
    workCommencement: normalizeWorkCommencement(localState.workCommencement),
    workCompletion: normalizeWorkCompletion(localState.workCompletion),
    salaryDeduction: normalizeSalaryDeduction(localState.salaryDeduction),
    finalSettlement: normalizeFinalSettlement(localState.finalSettlement),
    employeeProfile: normalizeEmployeeProfile(localState.employeeProfile),
    disbursementApproval: normalizeDisbursementApproval(localState.disbursementApproval),
    workerTermination: normalizeWorkerTermination(localState.workerTermination),
    fingerprintDeclaration: normalizeFingerprintDeclaration(localState.fingerprintDeclaration),
    custodyReceipt: normalizeCustodyReceipt(localState.custodyReceipt),
    managerArchive: mergedArchive,
    accountsArchive: mergedAccountsArchive,
    leaveArchive: mergedLeaveArchive,
    custodyArchive: mergedCustodyArchive,
    deletedArchive: mergedDeletedArchive,
    certificates:
      localState.certificates !== undefined
        ? normalizeCertificates(localState.certificates)
        : normalizeCertificates(serverState.certificates),
    templateImages: {
      ...normalizeTemplateImages(serverState.templateImages),
      ...normalizeTemplateImages(localState.templateImages),
    },
    templateHistory:
      (localState.templateHistory || []).length > 0
        ? normalizeTemplateHistory(localState.templateHistory)
        : normalizeTemplateHistory(serverState.templateHistory),
    settings: localState.settings,
  };
}

function pushUndo(history: UndoEntry[], label: string, snapshot: AppState): UndoEntry[] {
  const entry: UndoEntry = {
    id: generateId('undo'),
    label,
    timestamp: Date.now(),
    snapshot,
  };
  return [entry, ...history].slice(0, MAX_HISTORY);
}

export function useHotelStore(options: UseHotelStoreOptions = {}) {
  const {
    isAuthenticated = false,
    isGuest = false,
    sessionToken = null,
    onServerAuthRequired,
  } = options;

  const [store, setStore] = useState<{ current: AppState; history: UndoEntry[] }>(() => ({
    current: loadStateFromStorage(),
    history: loadHistoryFromStorage(),
  }));
  const [deletedManagerRecords, setDeletedManagerRecords] = useState<ManagerSavedRecord[]>(() =>
    loadDeletedManagerRecords()
  );
  const storeRef = useRef(store);
  storeRef.current = store;

  const clientIdRef = useRef<string>(generateId('cli'));
  const didMountRef = useRef(false);
  const isRemoteApplyRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const serverSyncSupportedRef = useRef(true);

  // Hydrate durable IndexedDB archives & state on mount (protects against cache clears/quota/updates)
  useEffect(() => {
    let cancelled = false;
    void loadDurableSnapshot().then((snapshot) => {
      if (cancelled) return;
      if (snapshot.deletedManagerRecords.length > 0) {
        setDeletedManagerRecords((prev) => {
          const byId = new Map<string, ManagerSavedRecord>();
          for (const rec of [...snapshot.deletedManagerRecords, ...prev]) {
            byId.set(rec.id, rec);
          }
          const merged = Array.from(byId.values())
            .sort((a, b) => (b.deletedAt || b.savedAt) - (a.deletedAt || a.savedAt))
            .slice(0, 200);
          return merged.length > prev.length ? merged : prev;
        });
      }

      const idbState = snapshot.appState;
      if (!idbState) return;

      setStore((prev) => {
        const cur = prev.current;
        const mergedManager = mergeManagerArchives(idbState.managerArchive, cur.managerArchive);
        const mergedAccounts = mergeAccountsArchives(
          idbState.accountsArchive,
          cur.accountsArchive
        );
        const mergedLeave = mergeLeaveArchives(idbState.leaveArchive, cur.leaveArchive);
        const mergedCustody = mergeCustodyArchives(idbState.custodyArchive, cur.custodyArchive);
        const mergedDeleted = mergeDeletedArchives(idbState.deletedArchive, cur.deletedArchive);

        const archiveChanged =
          mergedManager.length !== cur.managerArchive.length ||
          mergedAccounts.length !== cur.accountsArchive.length ||
          mergedLeave.length !== cur.leaveArchive.length ||
          mergedCustody.length !== (cur.custodyArchive || []).length ||
          mergedDeleted.length !== (cur.deletedArchive || []).length;

        const mergedTemplateImages = {
          ...normalizeTemplateImages(idbState.templateImages),
          ...normalizeTemplateImages(cur.templateImages),
        };
        const templatesChanged =
          Object.keys(mergedTemplateImages).length > Object.keys(cur.templateImages || {}).length;

        if (!archiveChanged && !templatesChanged) {
          return prev;
        }

        const nextCurrent: AppState = {
          ...cur,
          managerArchive: mergedManager,
          accountsArchive: mergedAccounts,
          leaveArchive: mergedLeave,
          custodyArchive: mergedCustody,
          deletedArchive: mergedDeleted,
          templateImages: mergedTemplateImages,
          templateHistory:
            (cur.templateHistory || []).length > 0
              ? cur.templateHistory
              : normalizeTemplateHistory(idbState.templateHistory),
        };
        isRemoteApplyRef.current = true;
        return {
          ...prev,
          current: nextCurrent,
        };
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (sessionToken) {
      serverSyncSupportedRef.current = true;
    }
  }, [sessionToken]);

  const pushWorkspaceToServer = useCallback(
    async (nextState: AppState, nextHistory: UndoEntry[]) => {
      if (!isAuthenticated || isGuest || !serverSyncSupportedRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        markDirtySync(true);
        return;
      }

      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(
            JSON.stringify({
              type: 'workspace:sync',
              clientId: clientIdRef.current,
              state: nextState,
              history: nextHistory,
            })
          );
          markDirtySync(false);
          return;
        } catch {
          // fall through to HTTP PUT
        }
      }

      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/workspace', {
          method: 'PUT',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({
            state: nextState,
            history: nextHistory,
            senderId: clientIdRef.current,
          }),
        });
        if (isMissingApiBackendResponse(res)) {
          serverSyncSupportedRef.current = false;
          markDirtySync(false);
          return;
        }
        if (res.status === 401) {
          serverSyncSupportedRef.current = false;
          onServerAuthRequired?.();
          markDirtySync(true);
          return;
        }
        if (res.ok) {
          const data = (await res.json().catch(() => ({}))) as { persistent?: boolean };
          if (data.persistent === false) {
            serverSyncSupportedRef.current = false;
          }
          markDirtySync(false);
        } else {
          markDirtySync(true);
        }
      } catch {
        markDirtySync(true);
      }
    },
    [isAuthenticated, isGuest, sessionToken, onServerAuthRequired]
  );

  // Persist locally on every change and emit sync for local edits
  useEffect(() => {
    persistStoreToStorage(store.current, store.history);

    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    if (isRemoteApplyRef.current) {
      isRemoteApplyRef.current = false;
      return;
    }

    if (!isAuthenticated || isGuest) return;
    markDirtySync(true);

    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      void pushWorkspaceToServer(storeRef.current.current, storeRef.current.history);
    }, 120);
  }, [store, isAuthenticated, isGuest, pushWorkspaceToServer]);

  // Flush local storage + keepalive server sync before page closes/hides
  useEffect(() => {
    const flushNow = () => {
      persistStoreToStorage(storeRef.current.current, storeRef.current.history);
      if (
        isAuthenticated &&
        !isGuest &&
        serverSyncSupportedRef.current &&
        hasDirtySync()
      ) {
        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          };
          if (sessionToken) {
            headers.Authorization = `Bearer ${sessionToken}`;
          }
          void fetch('/api/workspace', {
            method: 'PUT',
            credentials: 'same-origin',
            keepalive: true,
            headers,
            body: JSON.stringify({
              state: storeRef.current.current,
              history: storeRef.current.history,
              senderId: clientIdRef.current,
            }),
          });
        } catch {
          // ignore unload flush errors
        }
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushNow();
      }
    };
    window.addEventListener('pagehide', flushNow);
    window.addEventListener('beforeunload', flushNow);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      window.removeEventListener('beforeunload', flushNow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated, isGuest, sessionToken]);

  // Connect WebSocket for live multi-device synchronization
  useEffect(() => {
    if (!isAuthenticated) return;

    let disposed = false;
    let reconnectTimer: number | null = null;
    let attempt = 0;

    const applyIncomingSnapshot = (
      serverState: AppState,
      serverHistory: UndoEntry[],
      isInitial: boolean
    ) => {
      if (isInitial && !isGuest && hasDirtySync()) {
        const mergedState = mergeOfflineWorkspace(serverState, storeRef.current.current);
        const mergedHistory =
          storeRef.current.history.length > 0 ? storeRef.current.history : serverHistory;
        isRemoteApplyRef.current = true;
        persistStoreToStorage(mergedState, mergedHistory);
        setStore({ current: mergedState, history: mergedHistory });
        void pushWorkspaceToServer(mergedState, mergedHistory);
        return;
      }

      const serverArchiveList = normalizeManagerArchive(serverState.managerArchive);
      const preservedArchive = isInitial
        ? mergeManagerArchives(
            serverArchiveList,
            storeRef.current.current.managerArchive,
            loadBackupArchive()
          )
        : serverArchiveList;

      const serverAccountsArchive = normalizeAccountsArchive(serverState.accountsArchive);
      const preservedAccountsArchive = isInitial
        ? mergeAccountsArchives(
            serverAccountsArchive,
            storeRef.current.current.accountsArchive,
            loadBackupAccountsArchive()
          )
        : serverAccountsArchive;

      const serverLeaveArchive = normalizeLeaveArchive(serverState.leaveArchive);
      const preservedLeaveArchive = isInitial
        ? mergeLeaveArchives(
            serverLeaveArchive,
            storeRef.current.current.leaveArchive,
            loadBackupLeaveArchive()
          )
        : serverLeaveArchive;

      const serverCustodyArchive = normalizeCustodyArchive(serverState.custodyArchive);
      const preservedCustodyArchive = isInitial
        ? mergeCustodyArchives(
            serverCustodyArchive,
            storeRef.current.current.custodyArchive,
            loadBackupCustodyArchive()
          )
        : serverCustodyArchive;

      const serverDeletedArchive = normalizeDeletedArchive(serverState.deletedArchive);
      const preservedDeletedArchive = isInitial
        ? mergeDeletedArchives(
            serverDeletedArchive,
            storeRef.current.current.deletedArchive,
            loadBackupDeletedArchive()
          )
        : serverDeletedArchive;

      const serverArchiveIds = new Set(serverArchiveList.map((r) => r.id));
      const serverAccIds = new Set(serverAccountsArchive.map((r) => r.id));
      const serverLeaveIds = new Set(serverLeaveArchive.map((r) => r.id));
      const serverCustodyIds = new Set(serverCustodyArchive.map((r) => r.id));
      const serverDeletedIds = new Set(serverDeletedArchive.map((r) => r.id));
      const localHadExtraArchive =
        isInitial &&
        (preservedArchive.some((r) => !serverArchiveIds.has(r.id)) ||
          preservedAccountsArchive.some((r) => !serverAccIds.has(r.id)) ||
          preservedLeaveArchive.some((r) => !serverLeaveIds.has(r.id)) ||
          preservedCustodyArchive.some((r) => !serverCustodyIds.has(r.id)) ||
          preservedDeletedArchive.some((r) => !serverDeletedIds.has(r.id)));

      isRemoteApplyRef.current = true;
      const normalizedState: AppState = {
        rooms: Array.isArray(serverState.rooms) ? serverState.rooms : [],
        companies: Array.isArray(serverState.companies) ? serverState.companies : [],
        vault: { ...createEmptyVault(), ...(serverState.vault || {}) },
        accounts: normalizeAccountsSheet(serverState.accounts),
        leaveRequest: normalizeLeaveRequest(serverState.leaveRequest),
        purchaseOrder: normalizePurchaseOrder(serverState.purchaseOrder),
        workCommencement: normalizeWorkCommencement(serverState.workCommencement),
        workCompletion: normalizeWorkCompletion(serverState.workCompletion),
        salaryDeduction: normalizeSalaryDeduction(serverState.salaryDeduction),
        finalSettlement: normalizeFinalSettlement(serverState.finalSettlement),
        employeeProfile: normalizeEmployeeProfile(serverState.employeeProfile),
        disbursementApproval: normalizeDisbursementApproval(serverState.disbursementApproval),
        workerTermination: normalizeWorkerTermination(serverState.workerTermination),
        fingerprintDeclaration: normalizeFingerprintDeclaration(serverState.fingerprintDeclaration),
        custodyReceipt: normalizeCustodyReceipt(serverState.custodyReceipt),
        managerArchive: preservedArchive,
        accountsArchive: preservedAccountsArchive,
        leaveArchive: preservedLeaveArchive,
        custodyArchive: preservedCustodyArchive,
        deletedArchive: preservedDeletedArchive,
        certificates: normalizeCertificates(serverState.certificates),
        templateImages: normalizeTemplateImages(serverState.templateImages),
        templateHistory: normalizeTemplateHistory(serverState.templateHistory),
        settings: {
          operatorName: serverState.settings?.operatorName?.trim() || 'ali',
        },
      };
      const normalizedHistory = Array.isArray(serverHistory)
        ? serverHistory.slice(0, MAX_HISTORY)
        : [];
      persistStoreToStorage(normalizedState, normalizedHistory);
      setStore({
        current: normalizedState,
        history: normalizedHistory,
      });
      if (localHadExtraArchive && !isGuest) {
        void pushWorkspaceToServer(normalizedState, normalizedHistory);
      } else {
        markDirtySync(false);
      }
    };

    const fetchInitialHttp = async (): Promise<boolean> => {
      try {
        const headers: Record<string, string> = {};
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/workspace', {
          credentials: 'same-origin',
          headers,
        });
        if (isMissingApiBackendResponse(res)) {
          serverSyncSupportedRef.current = false;
          markDirtySync(false);
          return false;
        }
        if (res.status === 401) {
          serverSyncSupportedRef.current = false;
          onServerAuthRequired?.();
          return false;
        }
        if (!res.ok || disposed) return false;
        const data = (await res.json()) as {
          persistent?: boolean;
          state?: AppState | null;
          history?: UndoEntry[];
        };
        if (data.persistent === false) {
          serverSyncSupportedRef.current = false;
          markDirtySync(false);
          return false;
        }
        serverSyncSupportedRef.current = true;
        if (data.state && !disposed) {
          applyIncomingSnapshot(data.state, data.history || [], true);
        }
        return true;
      } catch {
        // offline
        return false;
      }
    };

    const connectWs = () => {
      if (disposed || !serverSyncSupportedRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return;
      }

      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/sync`);
      wsRef.current = ws;

      ws.onopen = () => {
        attempt = 0;
        if (sessionToken) {
          ws.send(
            JSON.stringify({
              type: 'auth',
              token: sessionToken,
              clientId: clientIdRef.current,
            })
          );
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            state?: AppState;
            history?: UndoEntry[];
            senderId?: string;
          };
          if (msg.type === 'workspace:init' && msg.state) {
            applyIncomingSnapshot(msg.state, msg.history || [], true);
          } else if (
            msg.type === 'workspace:updated' &&
            msg.state &&
            msg.senderId !== clientIdRef.current
          ) {
            applyIncomingSnapshot(msg.state, msg.history || [], false);
          } else if (msg.type === 'workspace:ack') {
            markDirtySync(false);
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = (ev) => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (disposed || !serverSyncSupportedRef.current) return;
        if (ev.code === 4001) {
          onServerAuthRequired?.();
          return;
        }
        attempt += 1;
        const delay = Math.min(5000, 1000 * attempt);
        reconnectTimer = window.setTimeout(connectWs, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    const initSync = async () => {
      const canUseServerSync = await fetchInitialHttp();
      if (!disposed && canUseServerSync) {
        connectWs();
      }
    };
    void initSync();

    const handleOnline = () => {
      void (async () => {
        const canUseServerSync = await fetchInitialHttp();
        if (
          !disposed &&
          canUseServerSync &&
          (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED)
        ) {
          connectWs();
        }
      })();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      disposed = true;
      window.removeEventListener('online', handleOnline);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [isAuthenticated, isGuest, sessionToken, onServerAuthRequired, pushWorkspaceToServer]);

  const undoAction = useCallback((entryId?: string): string | null => {
    let restoredLabel: string | null = null;
    const currentHist = storeRef.current.history;
    if (currentHist.length === 0) return null;
    const idx = entryId ? currentHist.findIndex((h) => h.id === entryId) : 0;
    if (idx < 0) return null;
    const target = currentHist[idx];
    restoredLabel = target.label;

    // If the restored snapshot brings back any archived records that were previously marked deleted, clear those IDs
    const restoredIds = new Set(
      normalizeManagerArchive(target.snapshot.managerArchive).map((r) => r.id)
    );
    restoredIds.forEach((id) => clearDeletedArchiveId(id));
    normalizeAccountsArchive(target.snapshot.accountsArchive).forEach((r) =>
      clearDeletedIdByKey(ACCOUNTS_ARCHIVE_DELETED_KEY, r.id)
    );
    normalizeLeaveArchive(target.snapshot.leaveArchive).forEach((r) =>
      clearDeletedIdByKey(LEAVE_ARCHIVE_DELETED_KEY, r.id)
    );
    normalizeCustodyArchive(target.snapshot.custodyArchive).forEach((r) =>
      clearDeletedIdByKey(CUSTODY_ARCHIVE_DELETED_KEY, r.id)
    );
    setDeletedManagerRecords((prevDeleted) => {
      const next = prevDeleted.filter((item) => !restoredIds.has(item.id));
      saveDeletedManagerRecords(next);
      return next;
    });

    setStore((prev) => {
      if (prev.history.length === 0) return prev;
      const targetIdx = entryId ? prev.history.findIndex((h) => h.id === entryId) : 0;
      if (targetIdx < 0) return prev;
      const entry = prev.history[targetIdx];
      return {
        current: {
          ...entry.snapshot,
          accounts: normalizeAccountsSheet(entry.snapshot.accounts),
          disbursementApproval: normalizeDisbursementApproval(entry.snapshot.disbursementApproval),
          workerTermination: normalizeWorkerTermination(entry.snapshot.workerTermination),
          fingerprintDeclaration: normalizeFingerprintDeclaration(entry.snapshot.fingerprintDeclaration),
          accountsArchive: normalizeAccountsArchive(entry.snapshot.accountsArchive),
          leaveArchive: normalizeLeaveArchive(entry.snapshot.leaveArchive),
          custodyArchive: normalizeCustodyArchive(entry.snapshot.custodyArchive),
          deletedArchive: normalizeDeletedArchive(entry.snapshot.deletedArchive),
          certificates: normalizeCertificates(entry.snapshot.certificates),
          templateImages: normalizeTemplateImages(entry.snapshot.templateImages),
          templateHistory: normalizeTemplateHistory(entry.snapshot.templateHistory),
        },
        history: prev.history.slice(targetIdx + 1),
      };
    });
    return restoredLabel;
  }, []);

  const deleteHistoryEntry = useCallback((entryId: string) => {
    setStore((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== entryId),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setStore((prev) => {
      if (prev.history.length === 0) return prev;
      return {
        ...prev,
        history: [],
      };
    });
  }, []);

  const setVaultCount = useCallback((denomination: DenominationValue, count: number) => {
    const safeCount = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
    setStore((prev) => ({
      ...prev,
      current: {
        ...prev.current,
        vault: {
          ...prev.current.vault,
          [denomination]: safeCount,
        },
      },
    }));
  }, []);

  const clearVault = useCallback(() => {
    setStore((prev) => ({
      history: pushUndo(prev.history, 'مسح جدول الخزنة بالكامل', prev.current),
      current: {
        ...prev.current,
        vault: createEmptyVault(),
      },
    }));
  }, []);

  const addRooms = useCallback(
    (
      rawNumbers: string[],
      type: RoomType,
      targetStatus: RoomStatus,
      companyId?: string
    ): { addedCount: number; skippedNumbers: string[] } => {
      const now = Date.now();
      const cleaned = rawNumbers
        .map((n) => normalizeDigits(n).trim().toUpperCase())
        .filter((n) => n.length > 0);

      const uniqueInput = Array.from(new Set(cleaned));
      let addedCount = 0;
      const skippedNumbers: string[] = [];

      setStore((prev) => {
        const existingSet = new Set(prev.current.rooms.map((r) => r.number.toUpperCase()));
        const newRooms: RoomItem[] = [];

        for (const num of uniqueInput) {
          if (existingSet.has(num)) {
            skippedNumbers.push(num);
            continue;
          }
          existingSet.add(num);
          addedCount += 1;
          newRooms.push({
            id: generateId('rm'),
            number: num,
            type,
            status: targetStatus,
            companyId: targetStatus === 'distributed' ? companyId : undefined,
            createdAt: now,
            updatedAt: now,
          });
        }

        if (newRooms.length === 0) return prev;
        return {
          history: pushUndo(
            prev.history,
            `إضافة ${newRooms.length} ${newRooms.length === 1 ? 'غرفة' : 'غرف'}`,
            prev.current
          ),
          current: {
            ...prev.current,
            rooms: [...prev.current.rooms, ...newRooms],
          },
        };
      });

      return { addedCount, skippedNumbers };
    },
    []
  );

  const addBatchExtractedRooms = useCallback(
    (
      entries: Array<{ number: string; type: RoomType }>,
      targetStatus: RoomStatus,
      companyId?: string
    ): { addedCount: number; skippedNumbers: string[] } => {
      const now = Date.now();
      let addedCount = 0;
      const skippedNumbers: string[] = [];

      setStore((prev) => {
        const existingSet = new Set(prev.current.rooms.map((r) => r.number.toUpperCase()));
        const newRooms: RoomItem[] = [];

        for (const entry of entries) {
          const cleanNum = normalizeDigits(entry.number).trim().toUpperCase();
          if (!cleanNum) continue;
          if (existingSet.has(cleanNum)) {
            skippedNumbers.push(cleanNum);
            continue;
          }
          existingSet.add(cleanNum);
          addedCount += 1;
          newRooms.push({
            id: generateId('rm'),
            number: cleanNum,
            type: entry.type,
            status: targetStatus,
            companyId: targetStatus === 'distributed' ? companyId : undefined,
            createdAt: now,
            updatedAt: now,
          });
        }

        if (newRooms.length === 0) return prev;
        return {
          history: pushUndo(
            prev.history,
            `استيراد ${newRooms.length} غرفة من صورة`,
            prev.current
          ),
          current: {
            ...prev.current,
            rooms: [...prev.current.rooms, ...newRooms],
          },
        };
      });

      return { addedCount, skippedNumbers };
    },
    []
  );

  const updateRoom = useCallback(
    (
      roomId: string,
      patch: Partial<Pick<RoomItem, 'number' | 'type' | 'status' | 'companyId'>>
    ): { ok: boolean; error?: string } => {
      let result: { ok: boolean; error?: string } = { ok: true };
      setStore((prev) => {
        const target = prev.current.rooms.find((r) => r.id === roomId);
        if (!target) {
          result = { ok: false, error: 'الغرفة غير موجودة.' };
          return prev;
        }
        const nextNum =
          patch.number !== undefined
            ? normalizeDigits(patch.number).trim().toUpperCase()
            : target.number;
        if (!nextNum) {
          result = { ok: false, error: 'رقم الغرفة لا يمكن أن يكون فارغاً.' };
          return prev;
        }
        const duplicate = prev.current.rooms.find(
          (r) => r.id !== roomId && r.number.toUpperCase() === nextNum
        );
        if (duplicate) {
          result = { ok: false, error: `رقم الغرفة ${nextNum} مسجل بالفعل.` };
          return prev;
        }

        const nextStatus = patch.status ?? target.status;
        const nextCompanyId =
          nextStatus === 'distributed' ? patch.companyId ?? target.companyId : undefined;

        return {
          history: pushUndo(prev.history, `تعديل الغرفة ${target.number}`, prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms.map((r) =>
              r.id === roomId
                ? {
                    ...r,
                    number: nextNum,
                    type: patch.type ?? r.type,
                    status: nextStatus,
                    companyId: nextCompanyId,
                    updatedAt: Date.now(),
                  }
                : r
            ),
          },
        };
      });
      return result;
    },
    []
  );

  const deleteRoom = useCallback((roomId: string) => {
    setStore((prev) => {
      const target = prev.current.rooms.find((r) => r.id === roomId);
      if (!target) return prev;
      const relatedComp = target.companyId
        ? prev.current.companies.find((c) => c.id === target.companyId)
        : undefined;
      const statusLabel =
        target.status === 'distributed'
          ? relatedComp
            ? `موزعة: ${relatedComp.name}`
            : 'موزعة'
          : target.status === 'available'
            ? 'متاحة'
            : 'غير متاحة';
      const deletedItem = makeDeletedTableItem(
        `حذف الغرفة ${target.number}`,
        `النوع: ${target.type} · الحالة: ${statusLabel}`,
        {
          kind: 'room',
          rooms: [target],
          companies: relatedComp ? [relatedComp] : [],
        },
        'حذف غرفة'
      );
      return {
        history: pushUndo(prev.history, `حذف الغرفة ${target.number}`, prev.current),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.filter((r) => r.id !== roomId),
          deletedArchive: appendDeletedArchiveItem(prev.current.deletedArchive, deletedItem),
        },
      };
    });
  }, []);

  const moveRooms = useCallback(
    (roomIds: string[], targetStatus: RoomStatus, companyId?: string) => {
      const idSet = new Set(roomIds);
      const now = Date.now();
      setStore((prev) => {
        if (idSet.size === 0) return prev;
        const destLabel =
          targetStatus === 'available'
            ? 'المتاح'
            : targetStatus === 'departed'
              ? 'غير متاح'
              : prev.current.companies.find((c) => c.id === companyId)?.name || 'شركة';
        return {
          history: pushUndo(prev.history, `نقل ${idSet.size} غرفة إلى ${destLabel}`, prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms.map((r) =>
              idSet.has(r.id)
                ? {
                    ...r,
                    status: targetStatus,
                    companyId: targetStatus === 'distributed' ? companyId : undefined,
                    hasKey: targetStatus === 'available' ? false : r.hasKey,
                    updatedAt: now,
                  }
                : r
            ),
          },
        };
      });
    },
    []
  );

  const toggleRoomsKey = useCallback((roomIds: string[]): boolean => {
    const idSet = new Set(roomIds);
    let nextHasKey = true;
    const now = Date.now();
    setStore((prev) => {
      const targetRooms = prev.current.rooms.filter((r) => idSet.has(r.id));
      if (targetRooms.length === 0) return prev;
      const allAlreadyHaveKey = targetRooms.every((r) => Boolean(r.hasKey));
      nextHasKey = !allAlreadyHaveKey;
      return {
        history: pushUndo(
          prev.history,
          `${nextHasKey ? 'تحديد كغير متاح 🔑' : 'إزالة غير متاح 🔑'} لـ ${targetRooms.length} غرف`,
          prev.current
        ),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.map((r) =>
            idSet.has(r.id) ? { ...r, hasKey: nextHasKey, updatedAt: now } : r
          ),
        },
      };
    });
    return nextHasKey;
  }, []);

  const setRoomsUnavailable = useCallback((roomIds: string[], unavailable: boolean) => {
    const idSet = new Set(roomIds);
    const now = Date.now();
    setStore((prev) => {
      if (idSet.size === 0) return prev;
      return {
        history: pushUndo(
          prev.history,
          unavailable
            ? `تحديد ${idSet.size} غرفة كغير متاح`
            : `إزالة غير متاح عن ${idSet.size} غرفة`,
          prev.current
        ),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.map((r) => {
            if (!idSet.has(r.id)) return r;
            if (unavailable) {
              return { ...r, hasKey: true, updatedAt: now };
            }
            return {
              ...r,
              status: r.status === 'departed' ? 'available' : r.status,
              hasKey: false,
              updatedAt: now,
            };
          }),
        },
      };
    });
  }, []);

  const addCompany = useCallback((name: string): Company | null => {
    const cleanName = name.trim();
    if (!cleanName) return null;
    let created: Company | null = null;
    setStore((prev) => {
      const existing = prev.current.companies.find(
        (c) => c.name.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) {
        created = existing;
        return prev;
      }
      const company: Company = {
        id: generateId('comp'),
        name: cleanName,
        createdAt: Date.now(),
      };
      created = company;
      return {
        history: pushUndo(prev.history, `إضافة شركة "${cleanName}"`, prev.current),
        current: {
          ...prev.current,
          companies: [...prev.current.companies, company],
        },
      };
    });
    return created;
  }, []);

  const renameCompany = useCallback((companyId: string, newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    setStore((prev) => ({
      history: pushUndo(prev.history, `تعديل اسم شركة إلى "${clean}"`, prev.current),
      current: {
        ...prev.current,
        companies: prev.current.companies.map((c) =>
          c.id === companyId ? { ...c, name: clean } : c
        ),
      },
    }));
  }, []);

  const deleteCompany = useCallback((companyId: string) => {
    const now = Date.now();
    setStore((prev) => {
      const target = prev.current.companies.find((c) => c.id === companyId);
      if (!target) return prev;
      const compRooms = prev.current.rooms.filter(
        (r) => r.status === 'distributed' && r.companyId === companyId
      );
      const deletedItem = makeDeletedTableItem(
        `حذف شركة "${target.name}"`,
        `عدد الغرف المرتبطة: ${compRooms.length}`,
        {
          kind: 'company',
          companies: [target],
          rooms: compRooms,
        },
        'حذف شركة'
      );
      return {
        history: pushUndo(
          prev.history,
          `حذف "${target.name}" وإرجاع غرفها للمتاح`,
          prev.current
        ),
        current: {
          ...prev.current,
          companies: prev.current.companies.filter((c) => c.id !== companyId),
          rooms: prev.current.rooms.map((r) =>
            r.status === 'distributed' && r.companyId === companyId
              ? { ...r, status: 'available', companyId: undefined, updatedAt: now }
              : r
          ),
          deletedArchive: appendDeletedArchiveItem(prev.current.deletedArchive, deletedItem),
        },
      };
    });
  }, []);

  const deleteCompanyPermanently = useCallback((companyId: string) => {
    setStore((prev) => {
      const target = prev.current.companies.find((c) => c.id === companyId);
      if (!target) return prev;
      const compRooms = prev.current.rooms.filter(
        (r) => r.status === 'distributed' && r.companyId === companyId
      );
      const deletedItem = makeDeletedTableItem(
        `حذف نهائي لشركة "${target.name}"`,
        `عدد الغرف المحذوفة معها: ${compRooms.length}`,
        {
          kind: 'company',
          companies: [target],
          rooms: compRooms,
        },
        'حذف نهائي لشركة'
      );
      return {
        history: pushUndo(
          prev.history,
          `حذف نهائي لشركة "${target.name}"`,
          prev.current
        ),
        current: {
          ...prev.current,
          companies: prev.current.companies.filter((c) => c.id !== companyId),
          rooms: prev.current.rooms.filter(
            (r) => !(r.status === 'distributed' && r.companyId === companyId)
          ),
          deletedArchive: appendDeletedArchiveItem(prev.current.deletedArchive, deletedItem),
        },
      };
    });
  }, []);

  const clearTable = useCallback((target: 'available' | 'departed' | string) => {
    setStore((prev) => {
      if (target === 'available') {
        const affected = prev.current.rooms.filter((r) => r.status === 'available');
        const nextDeleted =
          affected.length > 0
            ? appendDeletedArchiveItem(
                prev.current.deletedArchive,
                makeDeletedTableItem(
                  'إفراغ جدول الغرف المتاحة',
                  `عدد الغرف: ${affected.length}`,
                  { kind: 'rooms_batch', rooms: affected },
                  'إفراغ جدول المتاح'
                )
              )
            : prev.current.deletedArchive;
        return {
          history: pushUndo(prev.history, 'إفراغ جدول الغرف المتاحة', prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms.filter((r) => r.status !== 'available'),
            deletedArchive: nextDeleted,
          },
        };
      }
      if (target === 'departed') {
        const now = Date.now();
        const affected = prev.current.rooms.filter((r) => r.status === 'departed' || r.hasKey);
        const nextDeleted =
          affected.length > 0
            ? appendDeletedArchiveItem(
                prev.current.deletedArchive,
                makeDeletedTableItem(
                  'إفراغ جدول الغرف غير المتاحة',
                  `عدد الغرف: ${affected.length}`,
                  { kind: 'rooms_batch', rooms: affected },
                  'إفراغ جدول غير المتاح'
                )
              )
            : prev.current.deletedArchive;
        return {
          history: pushUndo(prev.history, 'إفراغ جدول الغرف غير المتاحة', prev.current),
          current: {
            ...prev.current,
            rooms: prev.current.rooms
              .filter((r) => r.status !== 'departed')
              .map((r) => (r.hasKey ? { ...r, hasKey: false, updatedAt: now } : r)),
            deletedArchive: nextDeleted,
          },
        };
      }
      const compObj = prev.current.companies.find((c) => c.id === target);
      const compName = compObj?.name || 'الشركة';
      const affected = prev.current.rooms.filter(
        (r) => r.status === 'distributed' && r.companyId === target
      );
      const nextDeleted =
        affected.length > 0
          ? appendDeletedArchiveItem(
              prev.current.deletedArchive,
              makeDeletedTableItem(
                `إفراغ جدول "${compName}"`,
                `عدد الغرف: ${affected.length}`,
                {
                  kind: 'rooms_batch',
                  rooms: affected,
                  companies: compObj ? [compObj] : [],
                },
                'إفراغ جدول شركة'
              )
            )
          : prev.current.deletedArchive;
      const now = Date.now();
      return {
        history: pushUndo(prev.history, `إفراغ جدول "${compName}"`, prev.current),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.map((r) =>
            r.status === 'distributed' && r.companyId === target
              ? { ...r, status: 'available', companyId: undefined, updatedAt: now }
              : r
          ),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const resetDistributions = useCallback(() => {
    const now = Date.now();
    setStore((prev) => {
      const distRooms = prev.current.rooms.filter((r) => r.status === 'distributed');
      const hasAny = prev.current.companies.length > 0 || distRooms.length > 0;
      const nextDeleted = hasAny
        ? appendDeletedArchiveItem(
            prev.current.deletedArchive,
            makeDeletedTableItem(
              'مسح التوزيعات والشركات',
              `الشركات: ${prev.current.companies.length} · الغرف الموزعة: ${distRooms.length}`,
              {
                kind: 'rooms_batch',
                rooms: distRooms,
                companies: prev.current.companies,
              },
              'إعادة تعيين التوزيعات'
            )
          )
        : prev.current.deletedArchive;
      return {
        history: pushUndo(prev.history, 'مسح التوزيعات', prev.current),
        current: {
          ...prev.current,
          companies: [],
          rooms: prev.current.rooms.map((r) =>
            r.status === 'distributed'
              ? { ...r, status: 'available', companyId: undefined, updatedAt: now }
              : r
          ),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const resetAvailable = useCallback(() => {
    setStore((prev) => {
      const affected = prev.current.rooms.filter((r) => r.status === 'available');
      const nextDeleted =
        affected.length > 0
          ? appendDeletedArchiveItem(
              prev.current.deletedArchive,
              makeDeletedTableItem(
                'مسح الغرف المتاحة',
                `عدد الغرف: ${affected.length}`,
                { kind: 'rooms_batch', rooms: affected },
                'مسح المتاح'
              )
            )
          : prev.current.deletedArchive;
      return {
        history: pushUndo(prev.history, 'مسح الغرف المتاحة', prev.current),
        current: {
          ...prev.current,
          rooms: prev.current.rooms.filter((r) => r.status !== 'available'),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const resetDeparted = useCallback(() => {
    const now = Date.now();
    setStore((prev) => {
      const affected = prev.current.rooms.filter((r) => r.status === 'departed' || r.hasKey);
      const nextDeleted =
        affected.length > 0
          ? appendDeletedArchiveItem(
              prev.current.deletedArchive,
              makeDeletedTableItem(
                'مسح الغرف غير المتاحة',
                `عدد الغرف: ${affected.length}`,
                { kind: 'rooms_batch', rooms: affected },
                'مسح غير المتاح'
              )
            )
          : prev.current.deletedArchive;
      return {
        history: pushUndo(prev.history, 'مسح الغرف غير المتاحة', prev.current),
        current: {
          ...prev.current,
          rooms: prev.current.rooms
            .filter((r) => r.status !== 'departed')
            .map((r) => (r.hasKey ? { ...r, hasKey: false, updatedAt: now } : r)),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const resetAll = useCallback(() => {
    setStore((prev) => {
      const hasAny = prev.current.rooms.length > 0 || prev.current.companies.length > 0;
      const nextDeleted = hasAny
        ? appendDeletedArchiveItem(
            prev.current.deletedArchive,
            makeDeletedTableItem(
              'حذف الغرف والتوزيعات بالكامل',
              `الغرف: ${prev.current.rooms.length} · الشركات: ${prev.current.companies.length}`,
              {
                kind: 'rooms_batch',
                rooms: prev.current.rooms,
                companies: prev.current.companies,
              },
              'إعادة تعيين شامل'
            )
          )
        : prev.current.deletedArchive;
      return {
        history: pushUndo(prev.history, 'حذف الغرف والتوزيع فقط', prev.current),
        current: {
          ...prev.current,
          rooms: [],
          companies: [],
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const setAccountsRiyalCount = useCallback((denom: AccountsRiyalDenom, count: number) => {
    const safeCount = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
    setStore((prev) => {
      const currentAcc = normalizeAccountsSheet(prev.current.accounts);
      return {
        ...prev,
        current: {
          ...prev.current,
          accounts: {
            ...currentAcc,
            riyalCounts: {
              ...currentAcc.riyalCounts,
              [denom]: safeCount,
            },
          },
        },
      };
    });
  }, []);

  const setAccountsDollarCount = useCallback((denom: AccountsDollarDenom, count: number) => {
    const safeCount = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
    setStore((prev) => {
      const currentAcc = normalizeAccountsSheet(prev.current.accounts);
      return {
        ...prev,
        current: {
          ...prev.current,
          accounts: {
            ...currentAcc,
            dollarCounts: {
              ...currentAcc.dollarCounts,
              [denom]: safeCount,
            },
          },
        },
      };
    });
  }, []);

  const updateAccountsSheet = useCallback(
    (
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
    ) => {
      setStore((prev) => {
        const currentAcc = normalizeAccountsSheet(prev.current.accounts);
        const mergedRaw: AccountsSheetData = {
          ...currentAcc,
          ...patch,
          riyalCounts: patch.riyalCounts
            ? { ...currentAcc.riyalCounts, ...patch.riyalCounts }
            : currentAcc.riyalCounts,
        };
        return {
          ...prev,
          current: {
            ...prev.current,
            accounts: normalizeAccountsSheet(mergedRaw),
          },
        };
      });
    },
    []
  );

  const clearAccountsSheet = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeAccountsSheet(prev.current.accounts);
      let nextDeleted = prev.current.deletedArchive;
      if (hasAccountsContent(snap)) {
        const now = Date.now();
        const cloned: AccountsSheetData = {
          ...snap,
          riyalCounts: { ...snap.riyalCounts },
          dollarCounts: { ...snap.dollarCounts },
        };
        const meta = buildAccountsRecordMeta(now, cloned, cloned.signature.trim() || undefined);
        const rec: AccountsSavedRecord = {
          id: generateId('acc_clr'),
          ...meta,
          accounts: cloned,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedAccountsItem(rec, 'مسح جدول جرد الخزنة')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح جدول الحسابات بالكامل', prev.current),
        current: {
          ...prev.current,
          accounts: createEmptyAccountsSheet(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateLeaveRequest = useCallback((patch: Partial<LeaveRequestData>) => {
    setStore((prev) => {
      const currentLeave = normalizeLeaveRequest(prev.current.leaveRequest);
      const nextLeave: LeaveRequestData = {
        ...currentLeave,
        ...patch,
      };
      if (
        (patch.startDate !== undefined || patch.endDate !== undefined) &&
        patch.vacationDays === undefined
      ) {
        const computed = computeLeaveDays(nextLeave.startDate, nextLeave.endDate);
        if (computed !== null) {
          nextLeave.vacationDays = computed;
        }
      }
      return {
        ...prev,
        current: {
          ...prev.current,
          leaveRequest: nextLeave,
        },
      };
    });
  }, []);

  const clearLeaveRequest = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeLeaveRequest(prev.current.leaveRequest);
      let nextDeleted = prev.current.deletedArchive;
      if (hasLeaveContent(snap)) {
        const now = Date.now();
        const meta = buildLeaveRecordMeta(now, snap);
        const rec: LeaveSavedRecord = {
          id: generateId('leave_clr'),
          ...meta,
          leaveRequest: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedLeaveItem(rec, 'مسح نموذج طلب الإجازة')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح نموذج طلب الإجازة', prev.current),
        current: {
          ...prev.current,
          leaveRequest: createEmptyLeaveRequest(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updatePurchaseOrder = useCallback((patch: Partial<PurchaseOrderData>) => {
    setStore((prev) => {
      const currentPo = normalizePurchaseOrder(prev.current.purchaseOrder);
      return {
        ...prev,
        current: {
          ...prev.current,
          purchaseOrder: {
            ...currentPo,
            ...patch,
          },
        },
      };
    });
  }, []);

  const updatePurchaseOrderRow = useCallback(
    (index: number, patch: Partial<PurchaseOrderRow>) => {
      setStore((prev) => {
        const currentPo = normalizePurchaseOrder(prev.current.purchaseOrder);
        if (index < 0 || index >= currentPo.rows.length) return prev;
        const nextRows = currentPo.rows.map((row, idx) =>
          idx === index ? { ...row, ...patch } : row
        );
        return {
          ...prev,
          current: {
            ...prev.current,
            purchaseOrder: {
              ...currentPo,
              rows: nextRows,
            },
          },
        };
      });
    },
    []
  );

  const addPurchaseOrderRow = useCallback(() => {
    setStore((prev) => {
      const currentPo = normalizePurchaseOrder(prev.current.purchaseOrder);
      if (currentPo.rows.length >= 60) return prev;
      return {
        ...prev,
        current: {
          ...prev.current,
          purchaseOrder: {
            ...currentPo,
            rows: [...currentPo.rows, createEmptyPurchaseRow()],
          },
        },
      };
    });
  }, []);

  const removePurchaseOrderRow = useCallback(() => {
    setStore((prev) => {
      const currentPo = normalizePurchaseOrder(prev.current.purchaseOrder);
      if (currentPo.rows.length <= 1) return prev;
      const removedRow = currentPo.rows[currentPo.rows.length - 1];
      const rowHasContent = Boolean(
        removedRow &&
          (removedRow.supplyOrderNo.trim() ||
            removedRow.supplierName.trim() ||
            removedRow.unitPrice.trim() ||
            removedRow.quantity.trim() ||
            removedRow.unit.trim() ||
            removedRow.itemName.trim())
      );
      return {
        history: rowHasContent
          ? pushUndo(prev.history, 'مسح صف من طلب الشراء', prev.current)
          : prev.history,
        current: {
          ...prev.current,
          purchaseOrder: {
            ...currentPo,
            rows: currentPo.rows.slice(0, -1),
          },
        },
      };
    });
  }, []);

  const clearPurchaseOrder = useCallback(() => {
    setStore((prev) => {
      const snap = normalizePurchaseOrder(prev.current.purchaseOrder);
      let nextDeleted = prev.current.deletedArchive;
      if (hasPurchaseContent(snap)) {
        const now = Date.now();
        const cloned: PurchaseOrderData = {
          ...snap,
          rows: snap.rows.map((r) => ({ ...r })),
        };
        const meta = buildManagerRecordMeta('purchase', now, { purchaseOrder: cloned });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_po'),
          ...meta,
          purchaseOrder: cloned,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح طلب الشراء')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح طلب الشراء بالكامل', prev.current),
        current: {
          ...prev.current,
          purchaseOrder: createEmptyPurchaseOrder(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateWorkCommencement = useCallback(
    (patch: Partial<WorkCommencementData>) => {
      setStore((prev) => {
        const currentWork = normalizeWorkCommencement(prev.current.workCommencement);
        return {
          ...prev,
          current: {
            ...prev.current,
            workCommencement: {
              ...currentWork,
              ...patch,
            },
          },
        };
      });
    },
    []
  );

  const clearWorkCommencement = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeWorkCommencement(prev.current.workCommencement);
      let nextDeleted = prev.current.deletedArchive;
      if (hasWorkCommencementContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('commencement', now, { workCommencement: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_wc'),
          ...meta,
          workCommencement: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح إقرار مباشرة العمل')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح إقرار مباشرة العمل بالكامل', prev.current),
        current: {
          ...prev.current,
          workCommencement: createEmptyWorkCommencement(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateWorkCompletion = useCallback((patch: Partial<WorkCompletionData>) => {
    setStore((prev) => {
      const currentCompletion = normalizeWorkCompletion(prev.current.workCompletion);
      return {
        ...prev,
        current: {
          ...prev.current,
          workCompletion: {
            ...currentCompletion,
            ...patch,
          },
        },
      };
    });
  }, []);

  const clearWorkCompletion = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeWorkCompletion(prev.current.workCompletion);
      let nextDeleted = prev.current.deletedArchive;
      if (hasWorkCompletionContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('completion', now, { workCompletion: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_wp'),
          ...meta,
          workCompletion: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح نموذج إنجاز عمل')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح نموذج انجاز عمل بالكامل', prev.current),
        current: {
          ...prev.current,
          workCompletion: createEmptyWorkCompletion(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateSalaryDeduction = useCallback((patch: Partial<SalaryDeductionData>) => {
    setStore((prev) => {
      const currentDeduction = normalizeSalaryDeduction(prev.current.salaryDeduction);
      return {
        ...prev,
        current: {
          ...prev.current,
          salaryDeduction: {
            ...currentDeduction,
            ...patch,
          },
        },
      };
    });
  }, []);

  const clearSalaryDeduction = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeSalaryDeduction(prev.current.salaryDeduction);
      let nextDeleted = prev.current.deletedArchive;
      if (hasSalaryDeductionContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('deduction', now, { salaryDeduction: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_sd'),
          ...meta,
          salaryDeduction: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح إشعار خصم راتب')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح إشعار خصم راتب بالكامل', prev.current),
        current: {
          ...prev.current,
          salaryDeduction: createEmptySalaryDeduction(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateFinalSettlement = useCallback((patch: Partial<FinalSettlementData>) => {
    setStore((prev) => {
      const currentSettlement = normalizeFinalSettlement(prev.current.finalSettlement);
      return {
        ...prev,
        current: {
          ...prev.current,
          finalSettlement: {
            ...currentSettlement,
            ...patch,
          },
        },
      };
    });
  }, []);

  const clearFinalSettlement = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeFinalSettlement(prev.current.finalSettlement);
      let nextDeleted = prev.current.deletedArchive;
      if (hasFinalSettlementContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('settlement', now, { finalSettlement: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_fs'),
          ...meta,
          finalSettlement: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح إشعار مخالصة نهائية')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح إشعار مخالصة نهائية بالكامل', prev.current),
        current: {
          ...prev.current,
          finalSettlement: createEmptyFinalSettlement(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateEmployeeProfile = useCallback((patch: Partial<EmployeeProfileData>) => {
    setStore((prev) => {
      const currentProfile = normalizeEmployeeProfile(prev.current.employeeProfile);
      return {
        ...prev,
        current: {
          ...prev.current,
          employeeProfile: {
            ...currentProfile,
            ...patch,
          },
        },
      };
    });
  }, []);

  const clearEmployeeProfile = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeEmployeeProfile(prev.current.employeeProfile);
      let nextDeleted = prev.current.deletedArchive;
      if (hasEmployeeProfileContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('profile', now, { employeeProfile: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_ep'),
          ...meta,
          employeeProfile: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح نموذج تعريف بالموظف')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح نموذج تعريف بالموظف بالكامل', prev.current),
        current: {
          ...prev.current,
          employeeProfile: createEmptyEmployeeProfile(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateDisbursementApproval = useCallback((patch: Partial<DisbursementApprovalData>) => {
    setStore((prev) => {
      const currentDa = normalizeDisbursementApproval(prev.current.disbursementApproval);
      return {
        ...prev,
        current: {
          ...prev.current,
          disbursementApproval: {
            ...currentDa,
            ...patch,
          },
        },
      };
    });
  }, []);

  const clearDisbursementApproval = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeDisbursementApproval(prev.current.disbursementApproval);
      let nextDeleted = prev.current.deletedArchive;
      if (hasDisbursementContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('disbursement', now, { disbursementApproval: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_da'),
          ...meta,
          disbursementApproval: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح نموذج تعميد بالصرف')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح نموذج تعميد بالصرف بالكامل', prev.current),
        current: {
          ...prev.current,
          disbursementApproval: createEmptyDisbursementApproval(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateWorkerTermination = useCallback((patch: Partial<WorkerTerminationData>) => {
    setStore((prev) => {
      const currentWt = normalizeWorkerTermination(prev.current.workerTermination);
      return {
        ...prev,
        current: {
          ...prev.current,
          workerTermination: {
            ...currentWt,
            ...patch,
          },
        },
      };
    });
  }, []);

  const clearWorkerTermination = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeWorkerTermination(prev.current.workerTermination);
      let nextDeleted = prev.current.deletedArchive;
      if (hasWorkerTerminationContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('termination', now, { workerTermination: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_wt'),
          ...meta,
          workerTermination: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح إشعار إنهاء خدمات عامل')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح إشعار إنهاء خدمات عامل بالكامل', prev.current),
        current: {
          ...prev.current,
          workerTermination: createEmptyWorkerTermination(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateFingerprintDeclaration = useCallback(
    (patch: Partial<FingerprintDeclarationData>) => {
      setStore((prev) => {
        const currentFp = normalizeFingerprintDeclaration(prev.current.fingerprintDeclaration);
        return {
          ...prev,
          current: {
            ...prev.current,
            fingerprintDeclaration: {
              ...currentFp,
              ...patch,
            },
          },
        };
      });
    },
    []
  );

  const clearFingerprintDeclaration = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeFingerprintDeclaration(prev.current.fingerprintDeclaration);
      let nextDeleted = prev.current.deletedArchive;
      if (hasFingerprintDeclarationContent(snap)) {
        const now = Date.now();
        const meta = buildManagerRecordMeta('fingerprint', now, { fingerprintDeclaration: snap });
        const rec: ManagerSavedRecord = {
          id: generateId('mgr_clr_fp'),
          ...meta,
          fingerprintDeclaration: snap,
        };
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedManagerItem(rec, 'مسح نموذج إقرار إضافة بصمة')
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح نموذج إقرار إضافة بصمة بالكامل', prev.current),
        current: {
          ...prev.current,
          fingerprintDeclaration: createEmptyFingerprintDeclaration(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const updateCustodyReceipt = useCallback((patch: Partial<CustodyReceiptData>) => {
    setStore((prev) => {
      const currentCustody = normalizeCustodyReceipt(prev.current.custodyReceipt);
      return {
        ...prev,
        current: {
          ...prev.current,
          custodyReceipt: {
            ...currentCustody,
            ...patch,
          },
        },
      };
    });
  }, []);

  const updateCustodyReceiptRow = useCallback(
    (index: number, patch: Partial<CustodyReceiptRow>) => {
      setStore((prev) => {
        const currentCustody = normalizeCustodyReceipt(prev.current.custodyReceipt);
        if (index < 0 || index >= currentCustody.rows.length) return prev;
        const nextRows = currentCustody.rows.map((row, idx) =>
          idx === index ? { ...row, ...patch } : row
        );
        return {
          ...prev,
          current: {
            ...prev.current,
            custodyReceipt: {
              ...currentCustody,
              rows: nextRows,
            },
          },
        };
      });
    },
    []
  );

  const addCustodyReceiptRow = useCallback(() => {
    setStore((prev) => {
      const currentCustody = normalizeCustodyReceipt(prev.current.custodyReceipt);
      if (currentCustody.rows.length >= 40) return prev;
      return {
        ...prev,
        current: {
          ...prev.current,
          custodyReceipt: {
            ...currentCustody,
            rows: [...currentCustody.rows, createEmptyCustodyRow()],
          },
        },
      };
    });
  }, []);

  const removeCustodyReceiptRow = useCallback(() => {
    setStore((prev) => {
      const currentCustody = normalizeCustodyReceipt(prev.current.custodyReceipt);
      if (currentCustody.rows.length <= 1) return prev;
      const removedRow = currentCustody.rows[currentCustody.rows.length - 1];
      const rowHasContent = Boolean(
        removedRow &&
          (removedRow.itemDetails.trim() ||
            removedRow.quantity.trim() ||
            removedRow.condition.trim() ||
            removedRow.value.trim() ||
            removedRow.notes.trim())
      );
      return {
        history: rowHasContent
          ? pushUndo(prev.history, 'مسح صف من نموذج استلام عهدة', prev.current)
          : prev.history,
        current: {
          ...prev.current,
          custodyReceipt: {
            ...currentCustody,
            rows: currentCustody.rows.slice(0, -1),
          },
        },
      };
    });
  }, []);

  const clearCustodyReceipt = useCallback(() => {
    setStore((prev) => {
      const snap = normalizeCustodyReceipt(prev.current.custodyReceipt);
      let nextDeleted = prev.current.deletedArchive;
      if (hasCustodyContent(snap)) {
        const filledCount = snap.rows.filter(
          (r) => r.itemDetails.trim() || r.quantity.trim() || r.value.trim()
        ).length;
        nextDeleted = appendDeletedArchiveItem(
          nextDeleted,
          makeDeletedTableItem(
            'نموذج استلام عهدة محذوف',
            `المستلم: ${snap.receiverName || '—'} · البنود: ${filledCount}`,
            { kind: 'custody', custodyReceipt: snap },
            'مسح استلام عهدة'
          )
        );
      }
      return {
        history: pushUndo(prev.history, 'مسح نموذج استلام عهدة بالكامل', prev.current),
        current: {
          ...prev.current,
          custodyReceipt: createEmptyCustodyReceipt(),
          deletedArchive: nextDeleted,
        },
      };
    });
  }, []);

  const saveManagerRecord = useCallback(
    (folder: ManagerRecordFolder): ManagerSavedRecord | null => {
      const current = storeRef.current.current;
      const now = Date.now();
      let newRecord: ManagerSavedRecord | null = null;

      if (folder === 'purchase') {
        const snapshot = normalizePurchaseOrder(current.purchaseOrder);
        const cloned: PurchaseOrderData = {
          ...snapshot,
          rows: snapshot.rows.map((r) => ({ ...r })),
        };
        const meta = buildManagerRecordMeta('purchase', now, { purchaseOrder: cloned });
        newRecord = {
          id: generateId('mgr_po'),
          ...meta,
          purchaseOrder: cloned,
        };
      } else if (folder === 'commencement') {
        const cloned = normalizeWorkCommencement(current.workCommencement);
        const meta = buildManagerRecordMeta('commencement', now, { workCommencement: cloned });
        newRecord = {
          id: generateId('mgr_wc'),
          ...meta,
          workCommencement: cloned,
        };
      } else if (folder === 'completion') {
        const cloned = normalizeWorkCompletion(current.workCompletion);
        const meta = buildManagerRecordMeta('completion', now, { workCompletion: cloned });
        newRecord = {
          id: generateId('mgr_wp'),
          ...meta,
          workCompletion: cloned,
        };
      } else if (folder === 'deduction') {
        const cloned = normalizeSalaryDeduction(current.salaryDeduction);
        const meta = buildManagerRecordMeta('deduction', now, { salaryDeduction: cloned });
        newRecord = {
          id: generateId('mgr_sd'),
          ...meta,
          salaryDeduction: cloned,
        };
      } else if (folder === 'settlement') {
        const cloned = normalizeFinalSettlement(current.finalSettlement);
        const meta = buildManagerRecordMeta('settlement', now, { finalSettlement: cloned });
        newRecord = {
          id: generateId('mgr_fs'),
          ...meta,
          finalSettlement: cloned,
        };
      } else if (folder === 'profile') {
        const cloned = normalizeEmployeeProfile(current.employeeProfile);
        const meta = buildManagerRecordMeta('profile', now, { employeeProfile: cloned });
        newRecord = {
          id: generateId('mgr_ep'),
          ...meta,
          employeeProfile: cloned,
        };
      } else if (folder === 'disbursement') {
        const cloned = normalizeDisbursementApproval(current.disbursementApproval);
        const meta = buildManagerRecordMeta('disbursement', now, { disbursementApproval: cloned });
        newRecord = {
          id: generateId('mgr_da'),
          ...meta,
          disbursementApproval: cloned,
        };
      } else if (folder === 'termination') {
        const cloned = normalizeWorkerTermination(current.workerTermination);
        const meta = buildManagerRecordMeta('termination', now, { workerTermination: cloned });
        newRecord = {
          id: generateId('mgr_wt'),
          ...meta,
          workerTermination: cloned,
        };
      } else if (folder === 'fingerprint') {
        const cloned = normalizeFingerprintDeclaration(current.fingerprintDeclaration);
        const meta = buildManagerRecordMeta('fingerprint', now, {
          fingerprintDeclaration: cloned,
        });
        newRecord = {
          id: generateId('mgr_fp'),
          ...meta,
          fingerprintDeclaration: cloned,
        };
      }

      if (!newRecord) return null;
      const recordToSave = newRecord;
      clearDeletedArchiveId(recordToSave.id);

      const nextArchive = [
        recordToSave,
        ...normalizeManagerArchive(storeRef.current.current.managerArchive),
      ].slice(0, 500);
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        managerArchive: nextArchive,
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }

      return recordToSave;
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const loadManagerRecord = useCallback((recordId: string): ManagerSavedRecord | null => {
    const existing = normalizeManagerArchive(storeRef.current.current.managerArchive).find(
      (item) => item.id === recordId
    );
    if (!existing) return null;

    setStore((prev) => {
      const target = normalizeManagerArchive(prev.current.managerArchive).find(
        (item) => item.id === recordId
      );
      if (!target) return prev;

      if (target.folder === 'purchase' && target.purchaseOrder) {
        const restored = normalizePurchaseOrder(target.purchaseOrder);
        return {
          ...prev,
          current: {
            ...prev.current,
            purchaseOrder: {
              ...restored,
              rows: restored.rows.map((r) => ({ ...r })),
            },
          },
        };
      }
      if (target.folder === 'commencement' && target.workCommencement) {
        return {
          ...prev,
          current: {
            ...prev.current,
            workCommencement: normalizeWorkCommencement(target.workCommencement),
          },
        };
      }
      if (target.folder === 'completion' && target.workCompletion) {
        return {
          ...prev,
          current: {
            ...prev.current,
            workCompletion: normalizeWorkCompletion(target.workCompletion),
          },
        };
      }
      if (target.folder === 'deduction' && target.salaryDeduction) {
        return {
          ...prev,
          current: {
            ...prev.current,
            salaryDeduction: normalizeSalaryDeduction(target.salaryDeduction),
          },
        };
      }
      if (target.folder === 'settlement' && target.finalSettlement) {
        return {
          ...prev,
          current: {
            ...prev.current,
            finalSettlement: normalizeFinalSettlement(target.finalSettlement),
          },
        };
      }
      if (target.folder === 'profile' && target.employeeProfile) {
        return {
          ...prev,
          current: {
            ...prev.current,
            employeeProfile: normalizeEmployeeProfile(target.employeeProfile),
          },
        };
      }
      if (target.folder === 'disbursement' && target.disbursementApproval) {
        return {
          ...prev,
          current: {
            ...prev.current,
            disbursementApproval: normalizeDisbursementApproval(target.disbursementApproval),
          },
        };
      }
      if (target.folder === 'termination' && target.workerTermination) {
        return {
          ...prev,
          current: {
            ...prev.current,
            workerTermination: normalizeWorkerTermination(target.workerTermination),
          },
        };
      }
      if (target.folder === 'fingerprint' && target.fingerprintDeclaration) {
        return {
          ...prev,
          current: {
            ...prev.current,
            fingerprintDeclaration: normalizeFingerprintDeclaration(target.fingerprintDeclaration),
          },
        };
      }
      return prev;
    });

    return existing;
  }, []);

  const deleteManagerRecord = useCallback(
    (recordId: string) => {
      const currentList = normalizeManagerArchive(storeRef.current.current.managerArchive);
      const target = currentList.find((item) => item.id === recordId);
      if (!target) return;

      recordDeletedArchiveId(recordId);
      const deletedEntry: ManagerSavedRecord = {
        ...target,
        deletedAt: Date.now(),
      };
      setDeletedManagerRecords((prevDeleted) => {
        const nextDeleted = [
          deletedEntry,
          ...prevDeleted.filter((item) => item.id !== recordId),
        ].slice(0, 200);
        saveDeletedManagerRecords(nextDeleted);
        return nextDeleted;
      });

      const nextHistory = pushUndo(
        storeRef.current.history,
        `حذف مستند محفوظ: ${target.title}`,
        storeRef.current.current
      );
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        managerArchive: currentList.filter((item) => item.id !== recordId),
        deletedArchive: appendDeletedArchiveItem(
          storeRef.current.current.deletedArchive,
          makeDeletedManagerItem(target, 'أرشيف خاص المدير')
        ),
      };
      const nextStore = {
        history: nextHistory,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextHistory);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextHistory);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const restoreDeletedManagerRecord = useCallback(
    (recordId: string): ManagerSavedRecord | null => {
      const target = deletedManagerRecords.find((item) => item.id === recordId);
      if (!target) return null;

      clearDeletedArchiveId(recordId);
      const { deletedAt: _ignoredDeletedAt, ...restoredBase } = target;
      const restoredRecord: ManagerSavedRecord = restoredBase;

      setDeletedManagerRecords((prevDeleted) => {
        const nextDeleted = prevDeleted.filter((item) => item.id !== recordId);
        saveDeletedManagerRecords(nextDeleted);
        return nextDeleted;
      });

      const existingArchive = normalizeManagerArchive(storeRef.current.current.managerArchive);
      const nextArchive = [
        restoredRecord,
        ...existingArchive.filter((item) => item.id !== recordId),
      ]
        .sort((a, b) => b.savedAt - a.savedAt)
        .slice(0, 500);

      const nextCurrent: AppState = {
        ...storeRef.current.current,
        managerArchive: nextArchive,
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
      return restoredRecord;
    },
    [deletedManagerRecords, isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const purgeDeletedManagerRecord = useCallback((recordId: string) => {
    setDeletedManagerRecords((prevDeleted) => {
      const nextDeleted = prevDeleted.filter((item) => item.id !== recordId);
      saveDeletedManagerRecords(nextDeleted);
      return nextDeleted;
    });
  }, []);

  const clearDeletedManagerRecords = useCallback(() => {
    setDeletedManagerRecords([]);
    saveDeletedManagerRecords([]);
  }, []);

  const saveAccountsRecord = useCallback(
    (savedBy?: string): AccountsSavedRecord | null => {
      const current = storeRef.current.current;
      const now = Date.now();
      const snapshot = normalizeAccountsSheet(current.accounts);
      const cloned: AccountsSheetData = {
        ...snapshot,
        riyalCounts: { ...snapshot.riyalCounts },
        dollarCounts: { ...snapshot.dollarCounts },
      };
      const meta = buildAccountsRecordMeta(now, cloned, savedBy);
      const newRecord: AccountsSavedRecord = {
        id: generateId('acc'),
        ...meta,
        accounts: cloned,
      };
      clearDeletedIdByKey(ACCOUNTS_ARCHIVE_DELETED_KEY, newRecord.id);

    const nextArchive = [
      newRecord,
      ...normalizeAccountsArchive(storeRef.current.current.accountsArchive),
    ].slice(0, 500);
    const nextCurrent: AppState = {
      ...storeRef.current.current,
      accountsArchive: nextArchive,
    };
    const nextStore = {
      ...storeRef.current,
      current: nextCurrent,
    };
    storeRef.current = nextStore;
    persistStoreToStorage(nextCurrent, nextStore.history);
    setStore(nextStore);
    if (isAuthenticated && !isGuest) {
      markDirtySync(true);
      void pushWorkspaceToServer(nextCurrent, nextStore.history);
    }
    return newRecord;
  }, [isAuthenticated, isGuest, pushWorkspaceToServer]);

  const loadAccountsRecord = useCallback((recordId: string): AccountsSavedRecord | null => {
    const existing = normalizeAccountsArchive(storeRef.current.current.accountsArchive).find(
      (item) => item.id === recordId
    );
    if (!existing) return null;

    setStore((prev) => {
      const target = normalizeAccountsArchive(prev.current.accountsArchive).find(
        (item) => item.id === recordId
      );
      if (!target) return prev;
      const restored = normalizeAccountsSheet(target.accounts);
      return {
        ...prev,
        current: {
          ...prev.current,
          accounts: {
            ...restored,
            riyalCounts: { ...restored.riyalCounts },
            dollarCounts: { ...restored.dollarCounts },
          },
        },
      };
    });
    return existing;
  }, []);

  const deleteAccountsRecord = useCallback(
    (recordId: string) => {
      const currentList = normalizeAccountsArchive(storeRef.current.current.accountsArchive);
      const target = currentList.find((item) => item.id === recordId);
      if (!target) return;

      recordDeletedIdByKey(ACCOUNTS_ARCHIVE_DELETED_KEY, recordId);
      const nextHistory = pushUndo(
        storeRef.current.history,
        `حذف سجل جرد خزنة: ${target.savedDateStr}`,
        storeRef.current.current
      );
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        accountsArchive: currentList.filter((item) => item.id !== recordId),
        deletedArchive: appendDeletedArchiveItem(
          storeRef.current.current.deletedArchive,
          makeDeletedAccountsItem(target, 'أرشيف الخزنة')
        ),
      };
      const nextStore = {
        history: nextHistory,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextHistory);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextHistory);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const saveLeaveRecord = useCallback((): LeaveSavedRecord | null => {
    const current = storeRef.current.current;
    const now = Date.now();
    const cloned = normalizeLeaveRequest(current.leaveRequest);
    const meta = buildLeaveRecordMeta(now, cloned);
    const newRecord: LeaveSavedRecord = {
      id: generateId('leave'),
      ...meta,
      leaveRequest: cloned,
    };
    clearDeletedIdByKey(LEAVE_ARCHIVE_DELETED_KEY, newRecord.id);

    const nextArchive = [
      newRecord,
      ...normalizeLeaveArchive(storeRef.current.current.leaveArchive),
    ].slice(0, 500);
    const nextCurrent: AppState = {
      ...storeRef.current.current,
      leaveArchive: nextArchive,
    };
    const nextStore = {
      ...storeRef.current,
      current: nextCurrent,
    };
    storeRef.current = nextStore;
    persistStoreToStorage(nextCurrent, nextStore.history);
    setStore(nextStore);
    if (isAuthenticated && !isGuest) {
      markDirtySync(true);
      void pushWorkspaceToServer(nextCurrent, nextStore.history);
    }
    return newRecord;
  }, [isAuthenticated, isGuest, pushWorkspaceToServer]);

  const loadLeaveRecord = useCallback((recordId: string): LeaveSavedRecord | null => {
    const existing = normalizeLeaveArchive(storeRef.current.current.leaveArchive).find(
      (item) => item.id === recordId
    );
    if (!existing) return null;

    setStore((prev) => {
      const target = normalizeLeaveArchive(prev.current.leaveArchive).find(
        (item) => item.id === recordId
      );
      if (!target) return prev;
      return {
        ...prev,
        current: {
          ...prev.current,
          leaveRequest: normalizeLeaveRequest(target.leaveRequest),
        },
      };
    });
    return existing;
  }, []);

  const deleteLeaveRecord = useCallback(
    (recordId: string) => {
      const currentList = normalizeLeaveArchive(storeRef.current.current.leaveArchive);
      const target = currentList.find((item) => item.id === recordId);
      if (!target) return;

      recordDeletedIdByKey(LEAVE_ARCHIVE_DELETED_KEY, recordId);
      const nextHistory = pushUndo(
        storeRef.current.history,
        `حذف طلب إجازة: ${target.applicantName}`,
        storeRef.current.current
      );
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        leaveArchive: currentList.filter((item) => item.id !== recordId),
        deletedArchive: appendDeletedArchiveItem(
          storeRef.current.current.deletedArchive,
          makeDeletedLeaveItem(target, 'أرشيف طلبات الإجازة')
        ),
      };
      const nextStore = {
        history: nextHistory,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextHistory);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextHistory);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const saveCustodyRecord = useCallback((): CustodySavedRecord | null => {
    const current = storeRef.current.current;
    const now = Date.now();
    const snapshot = normalizeCustodyReceipt(current.custodyReceipt);
    const cloned: CustodyReceiptData = {
      ...snapshot,
      rows: snapshot.rows.map((r) => ({ ...r })),
    };
    const meta = buildCustodyRecordMeta(now, cloned);
    const newRecord: CustodySavedRecord = {
      id: generateId('cust'),
      ...meta,
      custodyReceipt: cloned,
    };
    clearDeletedIdByKey(CUSTODY_ARCHIVE_DELETED_KEY, newRecord.id);

    const nextArchive = [
      newRecord,
      ...normalizeCustodyArchive(storeRef.current.current.custodyArchive),
    ].slice(0, 500);
    const nextCurrent: AppState = {
      ...storeRef.current.current,
      custodyArchive: nextArchive,
    };
    const nextStore = {
      ...storeRef.current,
      current: nextCurrent,
    };
    storeRef.current = nextStore;
    persistStoreToStorage(nextCurrent, nextStore.history);
    setStore(nextStore);
    if (isAuthenticated && !isGuest) {
      markDirtySync(true);
      void pushWorkspaceToServer(nextCurrent, nextStore.history);
    }
    return newRecord;
  }, [isAuthenticated, isGuest, pushWorkspaceToServer]);

  const loadCustodyRecord = useCallback((recordId: string): CustodySavedRecord | null => {
    const existing = normalizeCustodyArchive(storeRef.current.current.custodyArchive).find(
      (item) => item.id === recordId
    );
    if (!existing) return null;

    setStore((prev) => {
      const target = normalizeCustodyArchive(prev.current.custodyArchive).find(
        (item) => item.id === recordId
      );
      if (!target) return prev;
      const restored = normalizeCustodyReceipt(target.custodyReceipt);
      return {
        ...prev,
        current: {
          ...prev.current,
          custodyReceipt: {
            ...restored,
            rows: restored.rows.map((r) => ({ ...r })),
          },
        },
      };
    });
    return existing;
  }, []);

  const deleteCustodyRecord = useCallback(
    (recordId: string) => {
      const currentList = normalizeCustodyArchive(storeRef.current.current.custodyArchive);
      const target = currentList.find((item) => item.id === recordId);
      if (!target) return;

      recordDeletedIdByKey(CUSTODY_ARCHIVE_DELETED_KEY, recordId);
      const nextHistory = pushUndo(
        storeRef.current.history,
        `حذف نموذج استلام عهدة: ${target.receiverName}`,
        storeRef.current.current
      );
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        custodyArchive: currentList.filter((item) => item.id !== recordId),
        deletedArchive: appendDeletedArchiveItem(
          storeRef.current.current.deletedArchive,
          makeDeletedCustodyItem(target, 'أرشيف استلام العهدة')
        ),
      };
      const nextStore = {
        history: nextHistory,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextHistory);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextHistory);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const setOperatorName = useCallback((name: string) => {
    setStore((prev) => ({
      ...prev,
      current: {
        ...prev.current,
        settings: {
          ...prev.current.settings,
          operatorName: name.trim() || 'ali',
        },
      },
    }));
  }, []);

  const restoreDeletedArchiveItem = useCallback(
    (itemId: string): DeletedArchiveItem | null => {
      const currentDeleted = normalizeDeletedArchive(storeRef.current.current.deletedArchive);
      const target = currentDeleted.find((item) => item.id === itemId);
      if (!target) return null;

      recordDeletedIdByKey(DELETED_ARCHIVE_PURGED_KEY, itemId);
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        deletedArchive: currentDeleted.filter((item) => item.id !== itemId),
      };

      if (target.folder === 'accounts' && target.accountsRecord) {
        const rec = target.accountsRecord;
        clearDeletedIdByKey(ACCOUNTS_ARCHIVE_DELETED_KEY, rec.id);
        nextCurrent.accountsArchive = [
          rec,
          ...normalizeAccountsArchive(nextCurrent.accountsArchive).filter((r) => r.id !== rec.id),
        ]
          .sort((a, b) => b.savedAt - a.savedAt)
          .slice(0, 500);
        if (rec.id.startsWith('acc_clr_')) {
          nextCurrent.accounts = normalizeAccountsSheet(rec.accounts);
        }
      } else if (target.folder === 'manager' && target.managerRecord) {
        const rec = target.managerRecord;
        clearDeletedArchiveId(rec.id);
        setDeletedManagerRecords((prevDeleted) => {
          const next = prevDeleted.filter((m) => m.id !== rec.id);
          saveDeletedManagerRecords(next);
          return next;
        });
        nextCurrent.managerArchive = [
          rec,
          ...normalizeManagerArchive(nextCurrent.managerArchive).filter((r) => r.id !== rec.id),
        ]
          .sort((a, b) => b.savedAt - a.savedAt)
          .slice(0, 500);
        if (rec.id.startsWith('mgr_clr_')) {
          if (rec.folder === 'purchase' && rec.purchaseOrder) {
            nextCurrent.purchaseOrder = normalizePurchaseOrder(rec.purchaseOrder);
          } else if (rec.folder === 'commencement' && rec.workCommencement) {
            nextCurrent.workCommencement = normalizeWorkCommencement(rec.workCommencement);
          } else if (rec.folder === 'completion' && rec.workCompletion) {
            nextCurrent.workCompletion = normalizeWorkCompletion(rec.workCompletion);
          } else if (rec.folder === 'deduction' && rec.salaryDeduction) {
            nextCurrent.salaryDeduction = normalizeSalaryDeduction(rec.salaryDeduction);
          } else if (rec.folder === 'settlement' && rec.finalSettlement) {
            nextCurrent.finalSettlement = normalizeFinalSettlement(rec.finalSettlement);
          } else if (rec.folder === 'profile' && rec.employeeProfile) {
            nextCurrent.employeeProfile = normalizeEmployeeProfile(rec.employeeProfile);
          } else if (rec.folder === 'disbursement' && rec.disbursementApproval) {
            nextCurrent.disbursementApproval = normalizeDisbursementApproval(
              rec.disbursementApproval
            );
          } else if (rec.folder === 'termination' && rec.workerTermination) {
            nextCurrent.workerTermination = normalizeWorkerTermination(rec.workerTermination);
          } else if (rec.folder === 'fingerprint' && rec.fingerprintDeclaration) {
            nextCurrent.fingerprintDeclaration = normalizeFingerprintDeclaration(
              rec.fingerprintDeclaration
            );
          }
        }
      } else if (target.folder === 'leave' && target.leaveRecord) {
        const rec = target.leaveRecord;
        clearDeletedIdByKey(LEAVE_ARCHIVE_DELETED_KEY, rec.id);
        nextCurrent.leaveArchive = [
          rec,
          ...normalizeLeaveArchive(nextCurrent.leaveArchive).filter((r) => r.id !== rec.id),
        ]
          .sort((a, b) => b.savedAt - a.savedAt)
          .slice(0, 500);
        if (rec.id.startsWith('leave_clr_')) {
          nextCurrent.leaveRequest = normalizeLeaveRequest(rec.leaveRequest);
        }
      } else if (target.folder === 'tables' && target.tableSnapshot) {
        const ts = target.tableSnapshot;
        if (ts.kind === 'custody') {
          if (ts.custodyRecord) {
            const cRec = ts.custodyRecord;
            clearDeletedIdByKey(CUSTODY_ARCHIVE_DELETED_KEY, cRec.id);
            nextCurrent.custodyArchive = [
              cRec,
              ...normalizeCustodyArchive(nextCurrent.custodyArchive).filter(
                (r) => r.id !== cRec.id
              ),
            ]
              .sort((a, b) => b.savedAt - a.savedAt)
              .slice(0, 500);
          } else if (ts.custodyReceipt) {
            nextCurrent.custodyReceipt = normalizeCustodyReceipt(ts.custodyReceipt);
          }
        }
        if (Array.isArray(ts.companies) && ts.companies.length > 0) {
          const existingCompIds = new Set(nextCurrent.companies.map((c) => c.id));
          const toAdd = ts.companies.filter((c) => !existingCompIds.has(c.id));
          nextCurrent.companies = [...nextCurrent.companies, ...toAdd];
        }
        if (Array.isArray(ts.rooms) && ts.rooms.length > 0) {
          const now = Date.now();
          const byId = new Map(nextCurrent.rooms.map((r) => [r.id, r]));
          const byNum = new Map(nextCurrent.rooms.map((r) => [r.number.toUpperCase(), r]));
          const restoredCompanyIds = new Set(nextCurrent.companies.map((c) => c.id));
          for (const snapRoom of ts.rooms) {
            const safeCompanyId =
              snapRoom.status === 'distributed' &&
              snapRoom.companyId &&
              restoredCompanyIds.has(snapRoom.companyId)
                ? snapRoom.companyId
                : undefined;
            const safeStatus: RoomStatus =
              snapRoom.status === 'distributed' && !safeCompanyId ? 'available' : snapRoom.status;
            const existing =
              byId.get(snapRoom.id) || byNum.get(snapRoom.number.toUpperCase());
            if (existing) {
              const updated: RoomItem = {
                ...existing,
                status: safeStatus,
                companyId: safeCompanyId,
                hasKey: Boolean(snapRoom.hasKey),
                updatedAt: now,
              };
              byId.set(existing.id, updated);
              byNum.set(existing.number.toUpperCase(), updated);
            } else {
              const added: RoomItem = {
                ...snapRoom,
                status: safeStatus,
                companyId: safeCompanyId,
                updatedAt: now,
              };
              byId.set(added.id, added);
              byNum.set(added.number.toUpperCase(), added);
            }
          }
          nextCurrent.rooms = Array.from(byId.values());
        }
      }

      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
      return target;
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const purgeDeletedArchiveItem = useCallback(
    (itemId: string) => {
      recordDeletedIdByKey(DELETED_ARCHIVE_PURGED_KEY, itemId);
      const currentDeleted = normalizeDeletedArchive(storeRef.current.current.deletedArchive);
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        deletedArchive: currentDeleted.filter((item) => item.id !== itemId),
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const clearDeletedArchive = useCallback(
    (folder?: DeletedArchiveFolder) => {
      const currentDeleted = normalizeDeletedArchive(storeRef.current.current.deletedArchive);
      const remaining: DeletedArchiveItem[] = [];
      for (const item of currentDeleted) {
        if (!folder || item.folder === folder) {
          recordDeletedIdByKey(DELETED_ARCHIVE_PURGED_KEY, item.id);
        } else {
          remaining.push(item);
        }
      }
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        deletedArchive: remaining,
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const setTemplateImage = useCallback(
    (templateKey: string, templateLabel: string, imageUrl: string) => {
      const cleanKey = templateKey.trim().slice(0, 120);
      if (!cleanKey) return;
      const safeNewUrl = imageUrl ? sanitizeSafeTemplateImageUrl(imageUrl) : '';
      if (imageUrl && !safeNewUrl) return;

      const currentImages = normalizeTemplateImages(storeRef.current.current.templateImages);
      const prevUrl = currentImages[cleanKey] || '';
      if (prevUrl === safeNewUrl) return;

      const nextImages = { ...currentImages };
      if (safeNewUrl) {
        nextImages[cleanKey] = safeNewUrl;
      } else {
        delete nextImages[cleanKey];
      }

      const now = Date.now();
      const dt = formatSavedDateTime(now);
      const label =
        templateLabel.trim() ||
        getTemplateDisplayLabel(cleanKey, storeRef.current.current.certificates);

      const historyEntry: TemplateChangeEntry = {
        id: generateId('tpl_chg'),
        templateKey: cleanKey,
        templateLabel: label,
        previousImageUrl: prevUrl,
        newImageUrl: safeNewUrl,
        changedAt: now,
        changedDateStr: dt.dateStr,
        changedTimeStr: dt.timeStr,
      };

      const nextHistoryLog = [
        historyEntry,
        ...normalizeTemplateHistory(storeRef.current.current.templateHistory),
      ].slice(0, 40);

      const nextCurrent: AppState = {
        ...storeRef.current.current,
        templateImages: nextImages,
        templateHistory: nextHistoryLog,
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const applyTemplateHistoryEntry = useCallback(
    (entryId: string, mode: 'previous' | 'new'): TemplateChangeEntry | null => {
      const list = normalizeTemplateHistory(storeRef.current.current.templateHistory);
      const entry = list.find((h) => h.id === entryId);
      if (!entry) return null;

      const targetImage = mode === 'previous' ? entry.previousImageUrl : entry.newImageUrl;
      const currentImages = normalizeTemplateImages(storeRef.current.current.templateImages);
      const existingUrl = currentImages[entry.templateKey] || '';
      if (existingUrl === targetImage) return entry;

      const nextImages = { ...currentImages };
      if (targetImage) {
        nextImages[entry.templateKey] = targetImage;
      } else {
        delete nextImages[entry.templateKey];
      }

      const now = Date.now();
      const dt = formatSavedDateTime(now);
      const reversalEntry: TemplateChangeEntry = {
        id: generateId('tpl_chg'),
        templateKey: entry.templateKey,
        templateLabel: entry.templateLabel,
        previousImageUrl: existingUrl,
        newImageUrl: targetImage,
        changedAt: now,
        changedDateStr: dt.dateStr,
        changedTimeStr: dt.timeStr,
      };

      const nextCurrent: AppState = {
        ...storeRef.current.current,
        templateImages: nextImages,
        templateHistory: [reversalEntry, ...list].slice(0, 40),
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
      return entry;
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const deleteTemplateHistoryEntry = useCallback(
    (entryId: string) => {
      const nextHistoryLog = normalizeTemplateHistory(
        storeRef.current.current.templateHistory
      ).filter((h) => h.id !== entryId);
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        templateHistory: nextHistoryLog,
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const clearTemplateHistory = useCallback(
    (scope: 'all' | 'general' | 'manager' = 'all') => {
      const currentHistory = storeRef.current.current.templateHistory || [];
      const remainingHistory =
        scope === 'manager'
          ? currentHistory.filter((entry) => !entry.templateKey.startsWith('manager:'))
          : scope === 'general'
            ? currentHistory.filter((entry) => entry.templateKey.startsWith('manager:'))
            : [];
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        templateHistory: remainingHistory,
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const addCertificatePermit = useCallback(
    (title: string): CertificatePermitItem | null => {
      const cleanTitle = title.trim().slice(0, 120);
      if (!cleanTitle) return null;
      const existingList = normalizeCertificates(storeRef.current.current.certificates);
      const item: CertificatePermitItem = {
        id: generateId('cert'),
        title: cleanTitle,
      };
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        certificates: [...existingList, item].slice(0, 60),
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
      return item;
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const renameCertificatePermit = useCallback(
    (id: string, title: string) => {
      const cleanTitle = title.trim().slice(0, 120);
      if (!cleanTitle) return;
      const existingList = normalizeCertificates(storeRef.current.current.certificates);
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        certificates: existingList.map((c) => (c.id === id ? { ...c, title: cleanTitle } : c)),
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const deleteCertificatePermit = useCallback(
    (id: string) => {
      const existingList = normalizeCertificates(storeRef.current.current.certificates);
      const nextImages = { ...normalizeTemplateImages(storeRef.current.current.templateImages) };
      delete nextImages[`cert:${id}`];
      const nextCurrent: AppState = {
        ...storeRef.current.current,
        certificates: existingList.filter((c) => c.id !== id),
        templateImages: nextImages,
      };
      const nextStore = {
        ...storeRef.current,
        current: nextCurrent,
      };
      storeRef.current = nextStore;
      persistStoreToStorage(nextCurrent, nextStore.history);
      setStore(nextStore);
      if (isAuthenticated && !isGuest) {
        markDirtySync(true);
        void pushWorkspaceToServer(nextCurrent, nextStore.history);
      }
    },
    [isAuthenticated, isGuest, pushWorkspaceToServer]
  );

  const importJsonBackup = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.rooms)) {
        return { ok: false, error: 'صيغة ملف النسخة الاحتياطية غير صالحة.' };
      }
      setStore((prev) => ({
        history: pushUndo(prev.history, 'استعادة نسخة احتياطية JSON', prev.current),
        current: {
          rooms: parsed.rooms!,
          companies: Array.isArray(parsed.companies) ? parsed.companies : [],
          vault: { ...createEmptyVault(), ...(parsed.vault || {}) },
          accounts: normalizeAccountsSheet(parsed.accounts),
          leaveRequest: normalizeLeaveRequest(parsed.leaveRequest),
          purchaseOrder: normalizePurchaseOrder(parsed.purchaseOrder),
          workCommencement: normalizeWorkCommencement(parsed.workCommencement),
          workCompletion: normalizeWorkCompletion(parsed.workCompletion),
          salaryDeduction: normalizeSalaryDeduction(parsed.salaryDeduction),
          finalSettlement: normalizeFinalSettlement(parsed.finalSettlement),
          employeeProfile: normalizeEmployeeProfile(parsed.employeeProfile),
          disbursementApproval: normalizeDisbursementApproval(parsed.disbursementApproval),
          workerTermination: normalizeWorkerTermination(parsed.workerTermination),
          fingerprintDeclaration: normalizeFingerprintDeclaration(parsed.fingerprintDeclaration),
          custodyReceipt: normalizeCustodyReceipt(parsed.custodyReceipt),
          managerArchive: normalizeManagerArchive(parsed.managerArchive),
          accountsArchive: normalizeAccountsArchive(parsed.accountsArchive),
          leaveArchive: normalizeLeaveArchive(parsed.leaveArchive),
          custodyArchive: normalizeCustodyArchive(parsed.custodyArchive),
          deletedArchive: normalizeDeletedArchive(parsed.deletedArchive),
          certificates: normalizeCertificates(parsed.certificates),
          templateImages: normalizeTemplateImages(parsed.templateImages),
          templateHistory: normalizeTemplateHistory(parsed.templateHistory),
          settings: {
            operatorName: parsed.settings?.operatorName?.trim() || 'ali',
          },
        },
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذر قراءة ملف JSON. تأكد من سلامة الملف.' };
    }
  }, []);

  return {
    state: store.current,
    history: store.history,
    deletedManagerRecords,
    undoAction,
    deleteHistoryEntry,
    clearHistory,
    setVaultCount,
    clearVault,
    setAccountsRiyalCount,
    setAccountsDollarCount,
    updateAccountsSheet,
    clearAccountsSheet,
    updateLeaveRequest,
    clearLeaveRequest,
    updatePurchaseOrder,
    updatePurchaseOrderRow,
    addPurchaseOrderRow,
    removePurchaseOrderRow,
    clearPurchaseOrder,
    updateWorkCommencement,
    clearWorkCommencement,
    updateWorkCompletion,
    clearWorkCompletion,
    updateSalaryDeduction,
    clearSalaryDeduction,
    updateFinalSettlement,
    clearFinalSettlement,
    updateEmployeeProfile,
    clearEmployeeProfile,
    updateDisbursementApproval,
    clearDisbursementApproval,
    updateWorkerTermination,
    clearWorkerTermination,
    updateFingerprintDeclaration,
    clearFingerprintDeclaration,
    updateCustodyReceipt,
    updateCustodyReceiptRow,
    addCustodyReceiptRow,
    removeCustodyReceiptRow,
    clearCustodyReceipt,
    saveManagerRecord,
    loadManagerRecord,
    deleteManagerRecord,
    restoreDeletedManagerRecord,
    purgeDeletedManagerRecord,
    clearDeletedManagerRecords,
    saveAccountsRecord,
    loadAccountsRecord,
    deleteAccountsRecord,
    saveLeaveRecord,
    loadLeaveRecord,
    deleteLeaveRecord,
    saveCustodyRecord,
    loadCustodyRecord,
    deleteCustodyRecord,
    restoreDeletedArchiveItem,
    purgeDeletedArchiveItem,
    clearDeletedArchive,
    addRooms,
    addBatchExtractedRooms,
    updateRoom,
    deleteRoom,
    moveRooms,
    toggleRoomsKey,
    setRoomsUnavailable,
    addCompany,
    renameCompany,
    deleteCompany,
    deleteCompanyPermanently,
    clearTable,
    resetDistributions,
    resetAvailable,
    resetDeparted,
    resetAll,
    setOperatorName,
    setTemplateImage,
    applyTemplateHistoryEntry,
    deleteTemplateHistoryEntry,
    clearTemplateHistory,
    addCertificatePermit,
    renameCertificatePermit,
    deleteCertificatePermit,
    importJsonBackup,
  };
}
