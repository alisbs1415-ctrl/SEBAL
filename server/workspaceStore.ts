import fs from 'fs';
import path from 'path';

export type RoomType = '3' | '4' | '5' | '6';
export type RoomStatus = 'available' | 'distributed' | 'departed';
export type DenominationValue = 500 | 200 | 100 | 50 | 20 | 10 | 5 | 1;
export type VaultCounts = Record<DenominationValue, number>;
export type AccountsRiyalDenom = 500 | 200 | 100 | 50 | 20 | 10 | 5 | 2 | 1;
export type AccountsDollarDenom = 100 | 50 | 20 | 10 | 5 | 1;

export type LeaveType = 'annual' | 'emergency' | 'sick' | 'unpaid' | 'other' | '';

export interface LeaveRequestData {
  requestDate: string;
  applicantName: string;
  jobTitle: string;
  department: string;
  telExt: string;
  startDate: string;
  endDate: string;
  vacationDays: string;
  leaveType: LeaveType;
  otherReason: string;
  employeeSignature: string;
  employeeSignDate: string;
  managerOpinion: string;
  managerName: string;
  managerJobTitle: string;
  directManagerSignature: string;
  directManagerDate: string;
  adminManagerSignature: string;
  adminManagerDate: string;
}

export interface PurchaseOrderRow {
  supplyOrderNo: string;
  supplierName: string;
  unitPrice: string;
  quantity: string;
  unit: string;
  itemName: string;
}

export interface PurchaseOrderData {
  organizationName: string;
  hotelName: string;
  departmentName: string;
  orderNumber: string;
  date: string;
  rows: PurchaseOrderRow[];
  deptHeadSignature: string;
  purchasingManagerSignature: string;
  financeManagerSignature: string;
  storekeeperSignature: string;
}

export interface WorkCommencementData {
  organizationName: string;
  employeeName: string;
  jobNumber: string;
  orgUnit: string;
  appointmentLetterNo: string;
  department: string;
  jobTitle: string;
  actualStartDate: string;
  empSignName: string;
  empSignature: string;
  empSignDate: string;
  directManagerSignature: string;
  payrollAddedDate: string;
  hrNotes: string;
  payrollOfficerName: string;
  payrollOfficerSignature: string;
  payrollOfficerDate: string;
  hrManagerName: string;
  hrManagerSignature: string;
  hrManagerDate: string;
}

export interface WorkCompletionData {
  applicantName: string;
  jobTitle: string;
  department: string;
  telExt: string;
  workTypeAndDate: string;
  completionEndDate: string;
  issueAndRepairDesc: string;
  employeeSignature: string;
  employeeSignDate: string;
  managerOpinion: string;
  managerName: string;
  managerJobTitle: string;
  directManagerSignature: string;
  directManagerDate: string;
  adminManagerSignature: string;
  adminManagerDate: string;
}

export interface CustodyReceiptRow {
  itemDetails: string;
  quantity: string;
  condition: string;
  value: string;
  notes: string;
}

export interface CustodyReceiptData {
  organizationAr: string;
  organizationEn: string;
  hotelAr: string;
  hotelEn: string;
  rows: CustodyReceiptRow[];
  receiverSignature: string;
  receiverName: string;
  receiverDate: string;
  delivererSignature: string;
  delivererName: string;
  delivererDate: string;
}

export type LinkedHotelKey = 'sebalPlus' | 'sebalAlmasy' | 'sebal';

export type HotelRiyalBreakdowns = Partial<
  Record<LinkedHotelKey, Record<AccountsRiyalDenom, number>>
>;

export interface AccountsSheetData {
  date: string;
  riyalCounts: Record<AccountsRiyalDenom, number>;
  dollarCounts: Record<AccountsDollarDenom, number>;
  dollarRate: number;
  sebalAlmasy: number;
  sebal: number;
  sebalPlus: number;
  insurance: number;
  accounts: number;
  signature: string;
  linkedHotel?: LinkedHotelKey | null;
  hotelRiyalBreakdowns?: HotelRiyalBreakdowns;
}

export interface RoomItem {
  id: string;
  number: string;
  type: RoomType;
  status: RoomStatus;
  companyId?: string;
  hasKey?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Company {
  id: string;
  name: string;
  createdAt: number;
}

export interface SalaryDeductionData {
  employeeName: string;
  residencyNumber: string;
  jobTitle: string;
  department: string;
  administration: string;
  deductionReason: string;
  deductionRate: string;
  deductionAmount: string;
  salaryBefore: string;
  salaryAfter: string;
  directManagerSignature: string;
  directManagerDate: string;
  hrOfficerSignature: string;
  hrOfficerDate: string;
}

export interface FinalSettlementData {
  employeeName: string;
  nationality: string;
  residencyNumber: string;
  jobTitle: string;
  department: string;
  administration: string;
  hireDate: string;
  endDate: string;
  endDay: string;
  endMonth: string;
  endYear: string;
  terminationReason: string;
  remainingSalary: string;
  endOfServiceAward: string;
  leaveAllowance: string;
  otherEntitlements: string;
  totalEntitlements: string;
  deductions: string;
  netSettlement: string;
  employeeSignature: string;
  employeeSignDate: string;
  directManagerSignature: string;
  directManagerDate: string;
  hrAccountantSignature: string;
  hrAccountantDate: string;
}

export type EvalGrade = 'A' | 'B' | 'C' | 'D' | '';

export interface EmployeeProfileEducationRow {
  school: string;
  fromYear: string;
  toYear: string;
  diploma: string;
}

export interface EmployeeProfileLanguageRow {
  language: string;
  spoken: EvalGrade;
  written: EvalGrade;
  understood: EvalGrade;
}

export interface EmployeeProfileEmploymentRow {
  reasonForLeaving: string;
  fromDate: string;
  toDate: string;
  grossSalary: string;
  position: string;
  employerNameAddress: string;
}

export interface EmployeeProfileReferenceRow {
  name: string;
  position: string;
  address: string;
  teleNo: string;
}

export interface EmployeeProfileData {
  dateEn: string;
  dateAr: string;
  positionAppliedEn: string;
  positionAppliedAr: string;
  nameEn: string;
  nameAr: string;
  dobEn: string;
  dobAr: string;
  pobEn: string;
  pobAr: string;
  genderEn: string;
  genderAr: string;
  nationalityEn: string;
  nationalityAr: string;
  religionEn: string;
  religionAr: string;
  idCardNoEn: string;
  idCardNoAr: string;
  passportNoEn: string;
  passportNoAr: string;
  passportIssuedEn: string;
  passportIssuedAr: string;
  passportValidEn: string;
  passportValidAr: string;
  maritalStatusEn: 'single' | 'married' | 'widow' | 'divorced' | '';
  maritalStatusAr: 'single' | 'married' | 'widow' | 'divorced' | 'separated' | '';
  presentAddressEn: string;
  presentAddressAr: string;
  teleNoEn: string;
  teleNoAr: string;
  familyAtHotelEn: string;
  familyAtHotelAr: string;
  emergencyNameEn: string;
  emergencyNameAr: string;
  emergencyAddressEn: string;
  emergencyAddressAr: string;
  emergencyTeleEn: string;
  emergencyTeleAr: string;
  militaryStatusEn: 'exempted' | 'exception' | 'temporary' | '';
  militaryStatusAr: 'completed' | 'notCalled' | 'finalExempt' | 'tempExempt' | '';
  militaryTempUntil: string;
  educationRows: EmployeeProfileEducationRow[];
  computerSkillEn: string;
  computerSkillAr: string;
  hobbiesEn: string;
  hobbiesAr: string;
  qualifiedWorkEn: string;
  qualifiedWorkAr: string;
  languageRows: EmployeeProfileLanguageRow[];
  currentlyWorking: 'yes' | 'no' | '';
  prevEmployerEn: string;
  prevEmployerAr: string;
  prevPositionEn: string;
  prevPositionAr: string;
  presentSalaryEn: string;
  presentSalaryAr: string;
  reasonToChangeEn: string;
  reasonToChangeAr: string;
  employmentRows: EmployeeProfileEmploymentRow[];
  referenceRows: EmployeeProfileReferenceRow[];
  applicantSignatureAr: string;
  applicantSignatureEn: string;
  evalCharacter: EvalGrade;
  evalAttitude: EvalGrade;
  evalIntelligence: EvalGrade;
  evalPresentation: EvalGrade;
  evalEnglish: EvalGrade;
  evalOtherLanguage: EvalGrade;
  evalGeneralKnowledge: EvalGrade;
  evalPersonality: EvalGrade;
  hireTitle: string;
  hireSalary: string;
  acceptedByDeptHead: string;
  hrManagerSignature: string;
  approvedByGeneralManager: string;
  approvalDate: string;
}

export type DisbursementPaymentMethod = 'cash' | 'bank' | '';

export interface DisbursementApprovalData {
  financeDeptRef: string;
  issueDate: string;
  applicantName: string;
  amountNumeric: string;
  amountWords: string;
  serviceDescription: string;
  managementOpinion: string;
  disbursementYear: string;
  disbursementMonth: string;
  disbursementDay: string;
  paymentMethod: DisbursementPaymentMethod;
  officerSignature: string;
  generalManagerSignature: string;
}

export interface WorkerTerminationData {
  employeeName: string;
  idNumber: string;
  jobTitle: string;
  lastWorkDate: string;
  supervisorSignature: string;
  timeKeeperSignature: string;
  hotelManagerSignature: string;
  hrSignature: string;
}

export interface FingerprintDeclarationData {
  employeeName: string;
  civilRegistry: string;
  missedCheckIn: boolean;
  checkInTime: string;
  missedCheckOut: boolean;
  checkOutTime: string;
  permissionExcuse: boolean;
  dayName: string;
  date: string;
  reason: string;
  employeeSignature: string;
  directManagerName: string;
  directManagerSignature: string;
  hrUnitManagerName: string;
  hrUnitManagerSignature: string;
  adminEfficiencyManagerName: string;
  adminEfficiencyManagerSignature: string;
}

export interface CertificatePermitItem {
  id: string;
  title: string;
}

export interface TemplateChangeEntry {
  id: string;
  templateKey: string;
  templateLabel: string;
  previousImageUrl: string;
  newImageUrl: string;
  changedAt: number;
  changedDateStr: string;
  changedTimeStr: string;
}

export type ManagerRecordFolder =
  | 'purchase'
  | 'commencement'
  | 'completion'
  | 'deduction'
  | 'settlement'
  | 'profile'
  | 'disbursement'
  | 'termination'
  | 'fingerprint';

export interface ManagerSavedRecord {
  id: string;
  folder: ManagerRecordFolder;
  title: string;
  subtitle: string;
  savedAt: number;
  savedDateStr: string;
  savedTimeStr: string;
  searchText: string;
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

export interface AccountsSavedRecord {
  id: string;
  savedBy?: string;
  title: string;
  subtitle: string;
  savedAt: number;
  savedDateStr: string;
  savedDayName: string;
  savedTimeStr: string;
  searchText: string;
  accounts: AccountsSheetData;
}

export interface LeaveSavedRecord {
  id: string;
  applicantName: string;
  title: string;
  subtitle: string;
  savedAt: number;
  savedDateStr: string;
  savedDayName: string;
  savedTimeStr: string;
  searchText: string;
  leaveRequest: LeaveRequestData;
}

export interface CustodySavedRecord {
  id: string;
  receiverName: string;
  title: string;
  subtitle: string;
  savedAt: number;
  savedDateStr: string;
  savedDayName: string;
  savedTimeStr: string;
  searchText: string;
  custodyReceipt: CustodyReceiptData;
}

export type DeletedArchiveFolder = 'accounts' | 'manager' | 'tables' | 'leave';

export interface DeletedTableSnapshotPayload {
  kind: 'room' | 'company' | 'rooms_batch' | 'custody';
  rooms?: RoomItem[];
  companies?: Company[];
  custodyReceipt?: CustodyReceiptData;
  custodyRecord?: CustodySavedRecord;
}

export interface DeletedArchiveItem {
  id: string;
  folder: DeletedArchiveFolder;
  sourceLabel: string;
  title: string;
  subtitle: string;
  deletedAt: number;
  deletedDateStr: string;
  deletedDayName: string;
  deletedTimeStr: string;
  searchText: string;
  accountsRecord?: AccountsSavedRecord;
  managerRecord?: ManagerSavedRecord;
  leaveRecord?: LeaveSavedRecord;
  tableSnapshot?: DeletedTableSnapshotPayload;
}

export interface AppSettings {
  operatorName: string;
}

export interface AppState {
  rooms: RoomItem[];
  companies: Company[];
  vault: VaultCounts;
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
  fingerprintDeclaration?: FingerprintDeclarationData;
  custodyReceipt: CustodyReceiptData;
  managerArchive: ManagerSavedRecord[];
  accountsArchive: AccountsSavedRecord[];
  leaveArchive: LeaveSavedRecord[];
  custodyArchive?: CustodySavedRecord[];
  deletedArchive?: DeletedArchiveItem[];
  certificates?: CertificatePermitItem[];
  templateImages?: Record<string, string>;
  templateHistory?: TemplateChangeEntry[];
  settings: AppSettings;
}

export interface UndoEntry {
  id: string;
  label: string;
  timestamp: number;
  snapshot: AppState;
}

export interface WorkspaceSnapshot {
  state: AppState;
  history: UndoEntry[];
  revision: number;
  updatedAt: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'workspace-state.json');
const MAX_HISTORY = 20;

const DENOMS: DenominationValue[] = [500, 200, 100, 50, 20, 10, 5, 1];
const ACCOUNTS_RIYAL_DENOMS: AccountsRiyalDenom[] = [500, 200, 100, 50, 20, 10, 5, 2, 1];
const ACCOUNTS_DOLLAR_DENOMS: AccountsDollarDenom[] = [100, 50, 20, 10, 5, 1];
const VALID_TYPES = new Set<RoomType>(['3', '4', '5', '6']);
const VALID_STATUSES = new Set<RoomStatus>(['available', 'distributed', 'departed']);

function createEmptyVault(): VaultCounts {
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

function createEmptyAccountsSheet(): AccountsSheetData {
  const now = new Date();
  const date = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}/${now.getFullYear()}`;
  return {
    date,
    riyalCounts: { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 2: 0, 1: 0 },
    dollarCounts: { 100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 1: 0 },
    dollarRate: 3.72,
    sebalAlmasy: 0,
    sebal: 0,
    sebalPlus: 0,
    insurance: 0,
    accounts: 0,
    signature: '',
  };
}

function createEmptyLeaveRequest(): LeaveRequestData {
  const now = new Date();
  const requestDate = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
  return {
    requestDate,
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

function createEmptyPurchaseRow(): PurchaseOrderRow {
  return {
    supplyOrderNo: '',
    supplierName: '',
    unitPrice: '',
    quantity: '',
    unit: '',
    itemName: '',
  };
}

function createEmptyPurchaseOrder(): PurchaseOrderData {
  const now = new Date();
  const date = `${now.getFullYear()} / ${now.getMonth() + 1} / ${now.getDate()}`;
  return {
    organizationName: 'مؤسسة طارق المطرفي لخدمات المعتمرين وإدارة الفنادق',
    hotelName: 'فندق سبال بلس',
    departmentName: 'الإدارة المالية',
    orderNumber: '',
    date,
    rows: Array.from({ length: 20 }, () => createEmptyPurchaseRow()),
    deptHeadSignature: '',
    purchasingManagerSignature: '',
    financeManagerSignature: '',
    storekeeperSignature: '',
  };
}

function createEmptyWorkCommencement(): WorkCommencementData {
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

function createEmptyWorkCompletion(): WorkCompletionData {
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

function createEmptySalaryDeduction(): SalaryDeductionData {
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

function createEmptyFinalSettlement(): FinalSettlementData {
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

function createEmptyEmployeeProfile(): EmployeeProfileData {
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

function createEmptyDisbursementApproval(): DisbursementApprovalData {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return {
    financeDeptRef: '',
    issueDate: `${yyyy}/${mm}/${dd}`,
    applicantName: '',
    amountNumeric: '',
    amountWords: '',
    serviceDescription: '',
    managementOpinion: '',
    disbursementYear: String(yyyy),
    disbursementMonth: '',
    disbursementDay: '',
    paymentMethod: '',
    officerSignature: '',
    generalManagerSignature: '',
  };
}

function createEmptyWorkerTermination(): WorkerTerminationData {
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

function createEmptyFingerprintDeclaration(): FingerprintDeclarationData {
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

function createDefaultCertificates(): CertificatePermitItem[] {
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

function sanitizeSafeTemplateImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 3_500_000) return '';
  return SAFE_IMAGE_DATA_URL_REGEX.test(trimmed) ? trimmed : '';
}

function createEmptyCustodyRow(): CustodyReceiptRow {
  return {
    itemDetails: '',
    quantity: '',
    condition: '',
    value: '',
    notes: '',
  };
}

function createEmptyCustodyReceipt(): CustodyReceiptData {
  return {
    organizationAr: 'مؤسسة طارق المطرفي',
    organizationEn: 'Tariq Al-Mutrafi Establishment',
    hotelAr: 'فندق سبال بلس',
    hotelEn: 'Sebal Plus Hotel',
    rows: Array.from({ length: 5 }, () => createEmptyCustodyRow()),
    receiverSignature: '',
    receiverName: '',
    receiverDate: '',
    delivererSignature: '',
    delivererName: '',
    delivererDate: '',
  };
}

function createInitialSeedState(): AppState {
  const now = Date.now();
  const saadId = 'comp_saad';
  const companies: Company[] = [{ id: saadId, name: 'سعد', createdAt: now - 3600000 }];

  const makeRoom = (
    idx: number,
    number: string,
    type: RoomType,
    status: RoomStatus,
    companyId?: string,
    offset = 0
  ): RoomItem => ({
    id: `rm_seed_${idx}_${number}`,
    number,
    type,
    status,
    companyId,
    createdAt: now - offset,
    updatedAt: now - offset,
  });

  const rooms: RoomItem[] = [
    makeRoom(1, '101', '3', 'distributed', saadId, 9000),
    makeRoom(2, '102', '3', 'distributed', saadId, 8900),
    makeRoom(3, '105', '3', 'distributed', saadId, 8800),
    makeRoom(4, '201', '4', 'distributed', saadId, 8700),
    makeRoom(5, '202', '4', 'distributed', saadId, 8600),
    makeRoom(6, '204', '4', 'distributed', saadId, 8500),
    makeRoom(7, '208', '4', 'distributed', saadId, 8400),
    makeRoom(8, '301', '5', 'distributed', saadId, 8300),
    makeRoom(9, '303', '5', 'distributed', saadId, 8200),
    makeRoom(10, '401', '6', 'distributed', saadId, 8100),
    makeRoom(11, '402', '6', 'distributed', saadId, 8000),

    makeRoom(12, '103', '3', 'available', undefined, 5000),
    makeRoom(13, '104', '3', 'available', undefined, 4900),
    makeRoom(14, '203', '4', 'available', undefined, 4800),
    makeRoom(15, '205', '4', 'available', undefined, 4700),
    makeRoom(16, '206', '4', 'available', undefined, 4600),
    makeRoom(17, '302', '5', 'available', undefined, 4500),
    makeRoom(18, '403', '6', 'available', undefined, 4400),

    makeRoom(19, '109', '3', 'departed', undefined, 2000),
    makeRoom(20, '209', '4', 'departed', undefined, 1900),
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

export function sanitizeAppState(raw: unknown): AppState {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Partial<AppState>;

  const companies: Company[] = Array.isArray(input.companies)
    ? input.companies
        .filter((c): c is Company => Boolean(c) && typeof c.id === 'string' && typeof c.name === 'string')
        .map((c) => ({
          id: c.id,
          name: c.name.trim(),
          createdAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
        }))
        .filter((c) => c.name.length > 0)
    : [];

  const rooms: RoomItem[] = Array.isArray(input.rooms)
    ? input.rooms
        .filter((r): r is RoomItem => Boolean(r) && typeof r.id === 'string' && typeof r.number === 'string')
        .map((r) => {
          const safeStatus: RoomStatus = VALID_STATUSES.has(r.status) ? r.status : 'available';
          const safeType: RoomType = VALID_TYPES.has(r.type) ? r.type : '4';
          return {
            id: r.id,
            number: r.number.trim().toUpperCase(),
            type: safeType,
            status: safeStatus,
            companyId:
              safeStatus === 'distributed' && typeof r.companyId === 'string'
                ? r.companyId
                : undefined,
            hasKey: Boolean(r.hasKey),
            createdAt: typeof r.createdAt === 'number' ? r.createdAt : Date.now(),
            updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : Date.now(),
          };
        })
        .filter((r) => r.number.length > 0)
    : [];

  const vault = createEmptyVault();
  const rawVault = (input.vault && typeof input.vault === 'object' ? input.vault : {}) as Record<
    string,
    unknown
  >;
  for (const d of DENOMS) {
    const val = Number(rawVault[String(d)]);
    vault[d] = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
  }

  const operatorName =
    typeof input.settings?.operatorName === 'string' && input.settings.operatorName.trim()
      ? input.settings.operatorName.trim()
      : 'ali';

  const baseAccounts = createEmptyAccountsSheet();
  const rawAcc = (input.accounts && typeof input.accounts === 'object' ? input.accounts : {}) as Partial<AccountsSheetData>;
  const safeNum = (val: unknown, fallback = 0) => {
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  };
  const sanitizeRiyalMap = (rawMap: unknown): Record<AccountsRiyalDenom, number> => {
    const out = { ...baseAccounts.riyalCounts };
    const src = (rawMap && typeof rawMap === 'object' ? rawMap : {}) as Record<string, unknown>;
    for (const d of ACCOUNTS_RIYAL_DENOMS) {
      out[d] = Math.floor(safeNum(src[String(d)], 0));
    }
    return out;
  };
  const validLinkedHotels = new Set<LinkedHotelKey>(['sebalPlus', 'sebalAlmasy', 'sebal']);
  const sanitizeBreakdowns = (rawB: unknown): HotelRiyalBreakdowns | undefined => {
    if (!rawB || typeof rawB !== 'object') return undefined;
    const obj = rawB as Record<string, unknown>;
    const result: HotelRiyalBreakdowns = {};
    for (const hk of validLinkedHotels) {
      if (obj[hk] && typeof obj[hk] === 'object') {
        result[hk] = sanitizeRiyalMap(obj[hk]);
      }
    }
    return Object.keys(result).length > 0 ? result : undefined;
  };

  const riyalCounts = sanitizeRiyalMap(rawAcc.riyalCounts);
  const dollarCounts = { ...baseAccounts.dollarCounts };
  const rawDollar = (rawAcc.dollarCounts && typeof rawAcc.dollarCounts === 'object' ? rawAcc.dollarCounts : {}) as Record<string, unknown>;
  for (const d of ACCOUNTS_DOLLAR_DENOMS) {
    dollarCounts[d] = Math.floor(safeNum(rawDollar[String(d)], 0));
  }
  const dollarRateNum = Number(rawAcc.dollarRate);
  const linkedHotel = validLinkedHotels.has(rawAcc.linkedHotel as LinkedHotelKey)
    ? (rawAcc.linkedHotel as LinkedHotelKey)
    : null;
  const hotelRiyalBreakdowns = sanitizeBreakdowns(rawAcc.hotelRiyalBreakdowns);
  const accounts: AccountsSheetData = {
    date: typeof rawAcc.date === 'string' && rawAcc.date.trim() ? rawAcc.date.trim() : baseAccounts.date,
    riyalCounts,
    dollarCounts,
    dollarRate: Number.isFinite(dollarRateNum) && dollarRateNum > 0 ? dollarRateNum : 3.72,
    sebalAlmasy: safeNum(rawAcc.sebalAlmasy, 0),
    sebal: safeNum(rawAcc.sebal, 0),
    sebalPlus: safeNum(rawAcc.sebalPlus, 0),
    insurance: safeNum(rawAcc.insurance, 0),
    accounts: safeNum(rawAcc.accounts, 0),
    signature: typeof rawAcc.signature === 'string' ? rawAcc.signature : '',
    ...(linkedHotel ? { linkedHotel } : {}),
    ...(hotelRiyalBreakdowns ? { hotelRiyalBreakdowns } : {}),
  };

  const baseLeave = createEmptyLeaveRequest();
  const rawLeave = (
    input.leaveRequest && typeof input.leaveRequest === 'object' ? input.leaveRequest : {}
  ) as Partial<LeaveRequestData>;
  const safeStr = (v: unknown, fb = '') => (typeof v === 'string' ? v : fb);
  const validLeaveTypes = new Set<LeaveType>(['annual', 'emergency', 'sick', 'unpaid', 'other', '']);
  const leaveRequest: LeaveRequestData = {
    requestDate: safeStr(rawLeave.requestDate, baseLeave.requestDate) || baseLeave.requestDate,
    applicantName: safeStr(rawLeave.applicantName),
    jobTitle: safeStr(rawLeave.jobTitle),
    department: safeStr(rawLeave.department),
    telExt: safeStr(rawLeave.telExt),
    startDate: safeStr(rawLeave.startDate),
    endDate: safeStr(rawLeave.endDate),
    vacationDays: safeStr(rawLeave.vacationDays),
    leaveType: validLeaveTypes.has(rawLeave.leaveType as LeaveType)
      ? (rawLeave.leaveType as LeaveType)
      : '',
    otherReason: safeStr(rawLeave.otherReason),
    employeeSignature: safeStr(rawLeave.employeeSignature),
    employeeSignDate: safeStr(rawLeave.employeeSignDate),
    managerOpinion: safeStr(rawLeave.managerOpinion),
    managerName: safeStr(rawLeave.managerName),
    managerJobTitle: safeStr(rawLeave.managerJobTitle),
    directManagerSignature: safeStr(rawLeave.directManagerSignature),
    directManagerDate: safeStr(rawLeave.directManagerDate),
    adminManagerSignature: safeStr(rawLeave.adminManagerSignature),
    adminManagerDate: safeStr(rawLeave.adminManagerDate),
  };

  const basePo = createEmptyPurchaseOrder();
  const rawPo = (
    input.purchaseOrder && typeof input.purchaseOrder === 'object' ? input.purchaseOrder : {}
  ) as Partial<PurchaseOrderData>;
  const rawRows = Array.isArray(rawPo.rows) ? rawPo.rows : [];
  const poRows: PurchaseOrderRow[] = Array.from(
    { length: Math.max(20, Math.min(rawRows.length, 60)) },
    (_, idx) => {
      const r = (rawRows[idx] && typeof rawRows[idx] === 'object'
        ? rawRows[idx]
        : {}) as Partial<PurchaseOrderRow>;
      return {
        supplyOrderNo: safeStr(r.supplyOrderNo),
        supplierName: safeStr(r.supplierName),
        unitPrice: safeStr(r.unitPrice),
        quantity: safeStr(r.quantity),
        unit: safeStr(r.unit),
        itemName: safeStr(r.itemName),
      };
    }
  );
  const purchaseOrder: PurchaseOrderData = {
    organizationName: safeStr(rawPo.organizationName, basePo.organizationName) || basePo.organizationName,
    hotelName: safeStr(rawPo.hotelName, basePo.hotelName),
    departmentName: safeStr(rawPo.departmentName, basePo.departmentName),
    orderNumber: safeStr(rawPo.orderNumber),
    date: safeStr(rawPo.date, basePo.date) || basePo.date,
    rows: poRows,
    deptHeadSignature: safeStr(rawPo.deptHeadSignature),
    purchasingManagerSignature: safeStr(rawPo.purchasingManagerSignature),
    financeManagerSignature: safeStr(rawPo.financeManagerSignature),
    storekeeperSignature: safeStr(rawPo.storekeeperSignature),
  };

  const baseWork = createEmptyWorkCommencement();
  const rawWork = (
    input.workCommencement && typeof input.workCommencement === 'object'
      ? input.workCommencement
      : {}
  ) as Partial<WorkCommencementData>;
  const workCommencement: WorkCommencementData = {
    organizationName:
      safeStr(rawWork.organizationName, baseWork.organizationName) || baseWork.organizationName,
    employeeName: safeStr(rawWork.employeeName),
    jobNumber: safeStr(rawWork.jobNumber),
    orgUnit: safeStr(rawWork.orgUnit),
    appointmentLetterNo: safeStr(rawWork.appointmentLetterNo),
    department: safeStr(rawWork.department),
    jobTitle: safeStr(rawWork.jobTitle),
    actualStartDate: safeStr(rawWork.actualStartDate),
    empSignName: safeStr(rawWork.empSignName),
    empSignature: safeStr(rawWork.empSignature),
    empSignDate: safeStr(rawWork.empSignDate),
    directManagerSignature: safeStr(rawWork.directManagerSignature),
    payrollAddedDate: safeStr(rawWork.payrollAddedDate),
    hrNotes: safeStr(rawWork.hrNotes),
    payrollOfficerName: safeStr(rawWork.payrollOfficerName),
    payrollOfficerSignature: safeStr(rawWork.payrollOfficerSignature),
    payrollOfficerDate: safeStr(rawWork.payrollOfficerDate),
    hrManagerName: safeStr(rawWork.hrManagerName),
    hrManagerSignature: safeStr(rawWork.hrManagerSignature),
    hrManagerDate: safeStr(rawWork.hrManagerDate),
  };

  const baseCompletion = createEmptyWorkCompletion();
  const rawCompletion = (
    input.workCompletion && typeof input.workCompletion === 'object'
      ? input.workCompletion
      : {}
  ) as Partial<WorkCompletionData>;
  const workCompletion: WorkCompletionData = {
    applicantName: safeStr(rawCompletion.applicantName, baseCompletion.applicantName),
    jobTitle: safeStr(rawCompletion.jobTitle),
    department: safeStr(rawCompletion.department),
    telExt: safeStr(rawCompletion.telExt),
    workTypeAndDate: safeStr(rawCompletion.workTypeAndDate),
    completionEndDate: safeStr(rawCompletion.completionEndDate),
    issueAndRepairDesc: safeStr(rawCompletion.issueAndRepairDesc),
    employeeSignature: safeStr(rawCompletion.employeeSignature),
    employeeSignDate: safeStr(rawCompletion.employeeSignDate),
    managerOpinion: safeStr(rawCompletion.managerOpinion),
    managerName: safeStr(rawCompletion.managerName),
    managerJobTitle: safeStr(rawCompletion.managerJobTitle),
    directManagerSignature: safeStr(rawCompletion.directManagerSignature),
    directManagerDate: safeStr(rawCompletion.directManagerDate),
    adminManagerSignature: safeStr(rawCompletion.adminManagerSignature),
    adminManagerDate: safeStr(rawCompletion.adminManagerDate),
  };

  const baseCustody = createEmptyCustodyReceipt();
  const sanitizeCustodyItem = (rawItem: unknown): CustodyReceiptData => {
    const rawC = (
      rawItem && typeof rawItem === 'object' ? rawItem : {}
    ) as Partial<CustodyReceiptData>;
    const rawCustodyRows = Array.isArray(rawC.rows) ? rawC.rows : [];
    const custodyRows: CustodyReceiptRow[] = Array.from(
      { length: Math.max(5, Math.min(rawCustodyRows.length, 40)) },
      (_, idx) => {
        const r = (rawCustodyRows[idx] && typeof rawCustodyRows[idx] === 'object'
          ? rawCustodyRows[idx]
          : {}) as Partial<CustodyReceiptRow>;
        return {
          itemDetails: safeStr(r.itemDetails),
          quantity: safeStr(r.quantity),
          condition: safeStr(r.condition),
          value: safeStr(r.value),
          notes: safeStr(r.notes),
        };
      }
    );
    return {
      organizationAr:
        safeStr(rawC.organizationAr, baseCustody.organizationAr) ||
        baseCustody.organizationAr,
      organizationEn:
        safeStr(rawC.organizationEn, baseCustody.organizationEn) ||
        baseCustody.organizationEn,
      hotelAr: safeStr(rawC.hotelAr, baseCustody.hotelAr) || baseCustody.hotelAr,
      hotelEn: safeStr(rawC.hotelEn, baseCustody.hotelEn) || baseCustody.hotelEn,
      rows: custodyRows,
      receiverSignature: safeStr(rawC.receiverSignature),
      receiverName: safeStr(rawC.receiverName),
      receiverDate: safeStr(rawC.receiverDate),
      delivererSignature: safeStr(rawC.delivererSignature),
      delivererName: safeStr(rawC.delivererName),
      delivererDate: safeStr(rawC.delivererDate),
    };
  };
  const custodyReceipt: CustodyReceiptData = sanitizeCustodyItem(input.custodyReceipt);

  const sanitizeSd = (rawItem: unknown): SalaryDeductionData => {
    const rS = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<SalaryDeductionData>;
    return {
      employeeName: safeStr(rS.employeeName),
      residencyNumber: safeStr(rS.residencyNumber),
      jobTitle: safeStr(rS.jobTitle),
      department: safeStr(rS.department),
      administration: safeStr(rS.administration),
      deductionReason: safeStr(rS.deductionReason),
      deductionRate: safeStr(rS.deductionRate),
      deductionAmount: safeStr(rS.deductionAmount),
      salaryBefore: safeStr(rS.salaryBefore),
      salaryAfter: safeStr(rS.salaryAfter),
      directManagerSignature: safeStr(rS.directManagerSignature),
      directManagerDate: safeStr(rS.directManagerDate),
      hrOfficerSignature: safeStr(rS.hrOfficerSignature),
      hrOfficerDate: safeStr(rS.hrOfficerDate),
    };
  };

  const salaryDeduction: SalaryDeductionData = sanitizeSd(input.salaryDeduction);

  const sanitizeFs = (rawItem: unknown): FinalSettlementData => {
    const rF = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<FinalSettlementData>;
    return {
      employeeName: safeStr(rF.employeeName),
      nationality: safeStr(rF.nationality, 'مصري الجنسية'),
      residencyNumber: safeStr(rF.residencyNumber),
      jobTitle: safeStr(rF.jobTitle),
      department: safeStr(rF.department),
      administration: safeStr(rF.administration),
      hireDate: safeStr(rF.hireDate),
      endDate: safeStr(rF.endDate),
      endDay: safeStr(rF.endDay),
      endMonth: safeStr(rF.endMonth),
      endYear: safeStr(rF.endYear),
      terminationReason: safeStr(rF.terminationReason),
      remainingSalary: safeStr(rF.remainingSalary),
      endOfServiceAward: safeStr(rF.endOfServiceAward),
      leaveAllowance: safeStr(rF.leaveAllowance),
      otherEntitlements: safeStr(rF.otherEntitlements),
      totalEntitlements: safeStr(rF.totalEntitlements),
      deductions: safeStr(rF.deductions),
      netSettlement: safeStr(rF.netSettlement),
      employeeSignature: safeStr(rF.employeeSignature),
      employeeSignDate: safeStr(rF.employeeSignDate),
      directManagerSignature: safeStr(rF.directManagerSignature),
      directManagerDate: safeStr(rF.directManagerDate),
      hrAccountantSignature: safeStr(rF.hrAccountantSignature),
      hrAccountantDate: safeStr(rF.hrAccountantDate),
    };
  };

  const finalSettlement: FinalSettlementData = sanitizeFs(input.finalSettlement);

  const validGrades = new Set<EvalGrade>(['A', 'B', 'C', 'D', '']);
  const safeGrade = (v: unknown): EvalGrade =>
    validGrades.has(v as EvalGrade) ? (v as EvalGrade) : '';
  const sanitizeEp = (rawItem: unknown): EmployeeProfileData => {
    const rE = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<EmployeeProfileData>;
    const rawEdu = Array.isArray(rE.educationRows) ? rE.educationRows : [];
    const rawLang = Array.isArray(rE.languageRows) ? rE.languageRows : [];
    const rawEmp = Array.isArray(rE.employmentRows) ? rE.employmentRows : [];
    const rawRef = Array.isArray(rE.referenceRows) ? rE.referenceRows : [];
    return {
      dateEn: safeStr(rE.dateEn),
      dateAr: safeStr(rE.dateAr),
      positionAppliedEn: safeStr(rE.positionAppliedEn),
      positionAppliedAr: safeStr(rE.positionAppliedAr),
      nameEn: safeStr(rE.nameEn),
      nameAr: safeStr(rE.nameAr),
      dobEn: safeStr(rE.dobEn),
      dobAr: safeStr(rE.dobAr),
      pobEn: safeStr(rE.pobEn),
      pobAr: safeStr(rE.pobAr),
      genderEn: safeStr(rE.genderEn),
      genderAr: safeStr(rE.genderAr),
      nationalityEn: safeStr(rE.nationalityEn),
      nationalityAr: safeStr(rE.nationalityAr),
      religionEn: safeStr(rE.religionEn),
      religionAr: safeStr(rE.religionAr),
      idCardNoEn: safeStr(rE.idCardNoEn),
      idCardNoAr: safeStr(rE.idCardNoAr),
      passportNoEn: safeStr(rE.passportNoEn),
      passportNoAr: safeStr(rE.passportNoAr),
      passportIssuedEn: safeStr(rE.passportIssuedEn),
      passportIssuedAr: safeStr(rE.passportIssuedAr),
      passportValidEn: safeStr(rE.passportValidEn),
      passportValidAr: safeStr(rE.passportValidAr),
      maritalStatusEn:
        rE.maritalStatusEn === 'single' ||
        rE.maritalStatusEn === 'married' ||
        rE.maritalStatusEn === 'widow' ||
        rE.maritalStatusEn === 'divorced'
          ? rE.maritalStatusEn
          : '',
      maritalStatusAr:
        rE.maritalStatusAr === 'single' ||
        rE.maritalStatusAr === 'married' ||
        rE.maritalStatusAr === 'widow' ||
        rE.maritalStatusAr === 'divorced' ||
        rE.maritalStatusAr === 'separated'
          ? rE.maritalStatusAr
          : '',
      presentAddressEn: safeStr(rE.presentAddressEn),
      presentAddressAr: safeStr(rE.presentAddressAr),
      teleNoEn: safeStr(rE.teleNoEn),
      teleNoAr: safeStr(rE.teleNoAr),
      familyAtHotelEn: safeStr(rE.familyAtHotelEn),
      familyAtHotelAr: safeStr(rE.familyAtHotelAr),
      emergencyNameEn: safeStr(rE.emergencyNameEn),
      emergencyNameAr: safeStr(rE.emergencyNameAr),
      emergencyAddressEn: safeStr(rE.emergencyAddressEn),
      emergencyAddressAr: safeStr(rE.emergencyAddressAr),
      emergencyTeleEn: safeStr(rE.emergencyTeleEn),
      emergencyTeleAr: safeStr(rE.emergencyTeleAr),
      militaryStatusEn:
        rE.militaryStatusEn === 'exempted' ||
        rE.militaryStatusEn === 'exception' ||
        rE.militaryStatusEn === 'temporary'
          ? rE.militaryStatusEn
          : '',
      militaryStatusAr:
        rE.militaryStatusAr === 'completed' ||
        rE.militaryStatusAr === 'notCalled' ||
        rE.militaryStatusAr === 'finalExempt' ||
        rE.militaryStatusAr === 'tempExempt'
          ? rE.militaryStatusAr
          : '',
      militaryTempUntil: safeStr(rE.militaryTempUntil),
      educationRows: Array.from({ length: 2 }, (_, idx) => {
        const row = (rawEdu[idx] && typeof rawEdu[idx] === 'object' ? rawEdu[idx] : {}) as Partial<EmployeeProfileEducationRow>;
        return {
          school: safeStr(row.school),
          fromYear: safeStr(row.fromYear),
          toYear: safeStr(row.toYear),
          diploma: safeStr(row.diploma),
        };
      }),
      computerSkillEn: safeStr(rE.computerSkillEn),
      computerSkillAr: safeStr(rE.computerSkillAr),
      hobbiesEn: safeStr(rE.hobbiesEn),
      hobbiesAr: safeStr(rE.hobbiesAr),
      qualifiedWorkEn: safeStr(rE.qualifiedWorkEn),
      qualifiedWorkAr: safeStr(rE.qualifiedWorkAr),
      languageRows: Array.from({ length: 3 }, (_, idx) => {
        const row = (rawLang[idx] && typeof rawLang[idx] === 'object' ? rawLang[idx] : {}) as Partial<EmployeeProfileLanguageRow>;
        return {
          language: safeStr(row.language),
          spoken: safeGrade(row.spoken),
          written: safeGrade(row.written),
          understood: safeGrade(row.understood),
        };
      }),
      currentlyWorking:
        rE.currentlyWorking === 'yes' || rE.currentlyWorking === 'no' ? rE.currentlyWorking : '',
      prevEmployerEn: safeStr(rE.prevEmployerEn),
      prevEmployerAr: safeStr(rE.prevEmployerAr),
      prevPositionEn: safeStr(rE.prevPositionEn),
      prevPositionAr: safeStr(rE.prevPositionAr),
      presentSalaryEn: safeStr(rE.presentSalaryEn),
      presentSalaryAr: safeStr(rE.presentSalaryAr),
      reasonToChangeEn: safeStr(rE.reasonToChangeEn),
      reasonToChangeAr: safeStr(rE.reasonToChangeAr),
      employmentRows: Array.from({ length: 4 }, (_, idx) => {
        const row = (rawEmp[idx] && typeof rawEmp[idx] === 'object' ? rawEmp[idx] : {}) as Partial<EmployeeProfileEmploymentRow>;
        return {
          reasonForLeaving: safeStr(row.reasonForLeaving),
          fromDate: safeStr(row.fromDate),
          toDate: safeStr(row.toDate),
          grossSalary: safeStr(row.grossSalary),
          position: safeStr(row.position),
          employerNameAddress: safeStr(row.employerNameAddress),
        };
      }),
      referenceRows: Array.from({ length: 2 }, (_, idx) => {
        const row = (rawRef[idx] && typeof rawRef[idx] === 'object' ? rawRef[idx] : {}) as Partial<EmployeeProfileReferenceRow>;
        return {
          name: safeStr(row.name),
          position: safeStr(row.position),
          address: safeStr(row.address),
          teleNo: safeStr(row.teleNo),
        };
      }),
      applicantSignatureAr: safeStr(rE.applicantSignatureAr),
      applicantSignatureEn: safeStr(rE.applicantSignatureEn),
      evalCharacter: safeGrade(rE.evalCharacter),
      evalAttitude: safeGrade(rE.evalAttitude),
      evalIntelligence: safeGrade(rE.evalIntelligence),
      evalPresentation: safeGrade(rE.evalPresentation),
      evalEnglish: safeGrade(rE.evalEnglish),
      evalOtherLanguage: safeGrade(rE.evalOtherLanguage),
      evalGeneralKnowledge: safeGrade(rE.evalGeneralKnowledge),
      evalPersonality: safeGrade(rE.evalPersonality),
      hireTitle: safeStr(rE.hireTitle),
      hireSalary: safeStr(rE.hireSalary),
      acceptedByDeptHead: safeStr(rE.acceptedByDeptHead),
      hrManagerSignature: safeStr(rE.hrManagerSignature),
      approvedByGeneralManager: safeStr(rE.approvedByGeneralManager),
      approvalDate: safeStr(rE.approvalDate),
    };
  };

  const employeeProfile: EmployeeProfileData = sanitizeEp(input.employeeProfile);

  const baseDa = createEmptyDisbursementApproval();
  const sanitizeDa = (rawItem: unknown): DisbursementApprovalData => {
    const rD = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<DisbursementApprovalData>;
    return {
      financeDeptRef: safeStr(rD.financeDeptRef),
      issueDate: safeStr(rD.issueDate, baseDa.issueDate) || baseDa.issueDate,
      applicantName: safeStr(rD.applicantName),
      amountNumeric: safeStr(rD.amountNumeric),
      amountWords: safeStr(rD.amountWords),
      serviceDescription: safeStr(rD.serviceDescription),
      managementOpinion: safeStr(rD.managementOpinion),
      disbursementYear: safeStr(rD.disbursementYear, baseDa.disbursementYear) || baseDa.disbursementYear,
      disbursementMonth: safeStr(rD.disbursementMonth),
      disbursementDay: safeStr(rD.disbursementDay),
      paymentMethod:
        rD.paymentMethod === 'cash' || rD.paymentMethod === 'bank' ? rD.paymentMethod : '',
      officerSignature: safeStr(rD.officerSignature),
      generalManagerSignature: safeStr(rD.generalManagerSignature),
    };
  };
  const disbursementApproval: DisbursementApprovalData = sanitizeDa(input.disbursementApproval);

  const sanitizeWt = (rawItem: unknown): WorkerTerminationData => {
    const rW = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<WorkerTerminationData>;
    return {
      employeeName: safeStr(rW.employeeName),
      idNumber: safeStr(rW.idNumber),
      jobTitle: safeStr(rW.jobTitle),
      lastWorkDate: safeStr(rW.lastWorkDate),
      supervisorSignature: safeStr(rW.supervisorSignature),
      timeKeeperSignature: safeStr(rW.timeKeeperSignature),
      hotelManagerSignature: safeStr(rW.hotelManagerSignature),
      hrSignature: safeStr(rW.hrSignature),
    };
  };
  const workerTermination: WorkerTerminationData = sanitizeWt(input.workerTermination);

  const sanitizeFp = (rawItem: unknown): FingerprintDeclarationData => {
    const rF = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<FingerprintDeclarationData>;
    return {
      employeeName: safeStr(rF.employeeName),
      civilRegistry: safeStr(rF.civilRegistry),
      missedCheckIn: Boolean(rF.missedCheckIn),
      checkInTime: safeStr(rF.checkInTime),
      missedCheckOut: Boolean(rF.missedCheckOut),
      checkOutTime: safeStr(rF.checkOutTime),
      permissionExcuse: Boolean(rF.permissionExcuse),
      dayName: safeStr(rF.dayName),
      date: safeStr(rF.date),
      reason: safeStr(rF.reason),
      employeeSignature: safeStr(rF.employeeSignature),
      directManagerName: safeStr(rF.directManagerName),
      directManagerSignature: safeStr(rF.directManagerSignature),
      hrUnitManagerName: safeStr(rF.hrUnitManagerName),
      hrUnitManagerSignature: safeStr(rF.hrUnitManagerSignature),
      adminEfficiencyManagerName: safeStr(rF.adminEfficiencyManagerName),
      adminEfficiencyManagerSignature: safeStr(rF.adminEfficiencyManagerSignature),
    };
  };
  const fingerprintDeclaration: FingerprintDeclarationData = sanitizeFp(
    input.fingerprintDeclaration
  );

  const validFolders = new Set<ManagerRecordFolder>([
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
  const sanitizePo = (rawItem: unknown): PurchaseOrderData => {
    const rPo = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<PurchaseOrderData>;
    const rRows = Array.isArray(rPo.rows) ? rPo.rows : [];
    return {
      organizationName: safeStr(rPo.organizationName, basePo.organizationName) || basePo.organizationName,
      hotelName: safeStr(rPo.hotelName, basePo.hotelName),
      departmentName: safeStr(rPo.departmentName, basePo.departmentName),
      orderNumber: safeStr(rPo.orderNumber),
      date: safeStr(rPo.date, basePo.date) || basePo.date,
      rows: Array.from({ length: Math.max(20, Math.min(rRows.length, 60)) }, (_, idx) => {
        const r = (rRows[idx] && typeof rRows[idx] === 'object' ? rRows[idx] : {}) as Partial<PurchaseOrderRow>;
        return {
          supplyOrderNo: safeStr(r.supplyOrderNo),
          supplierName: safeStr(r.supplierName),
          unitPrice: safeStr(r.unitPrice),
          quantity: safeStr(r.quantity),
          unit: safeStr(r.unit),
          itemName: safeStr(r.itemName),
        };
      }),
      deptHeadSignature: safeStr(rPo.deptHeadSignature),
      purchasingManagerSignature: safeStr(rPo.purchasingManagerSignature),
      financeManagerSignature: safeStr(rPo.financeManagerSignature),
      storekeeperSignature: safeStr(rPo.storekeeperSignature),
    };
  };
  const sanitizeWc = (rawItem: unknown): WorkCommencementData => {
    const rW = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<WorkCommencementData>;
    return {
      organizationName: safeStr(rW.organizationName, baseWork.organizationName) || baseWork.organizationName,
      employeeName: safeStr(rW.employeeName),
      jobNumber: safeStr(rW.jobNumber),
      orgUnit: safeStr(rW.orgUnit),
      appointmentLetterNo: safeStr(rW.appointmentLetterNo),
      department: safeStr(rW.department),
      jobTitle: safeStr(rW.jobTitle),
      actualStartDate: safeStr(rW.actualStartDate),
      empSignName: safeStr(rW.empSignName),
      empSignature: safeStr(rW.empSignature),
      empSignDate: safeStr(rW.empSignDate),
      directManagerSignature: safeStr(rW.directManagerSignature),
      payrollAddedDate: safeStr(rW.payrollAddedDate),
      hrNotes: safeStr(rW.hrNotes),
      payrollOfficerName: safeStr(rW.payrollOfficerName),
      payrollOfficerSignature: safeStr(rW.payrollOfficerSignature),
      payrollOfficerDate: safeStr(rW.payrollOfficerDate),
      hrManagerName: safeStr(rW.hrManagerName),
      hrManagerSignature: safeStr(rW.hrManagerSignature),
      hrManagerDate: safeStr(rW.hrManagerDate),
    };
  };
  const sanitizeWp = (rawItem: unknown): WorkCompletionData => {
    const rC = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<WorkCompletionData>;
    return {
      applicantName: safeStr(rC.applicantName),
      jobTitle: safeStr(rC.jobTitle),
      department: safeStr(rC.department),
      telExt: safeStr(rC.telExt),
      workTypeAndDate: safeStr(rC.workTypeAndDate),
      completionEndDate: safeStr(rC.completionEndDate),
      issueAndRepairDesc: safeStr(rC.issueAndRepairDesc),
      employeeSignature: safeStr(rC.employeeSignature),
      employeeSignDate: safeStr(rC.employeeSignDate),
      managerOpinion: safeStr(rC.managerOpinion),
      managerName: safeStr(rC.managerName),
      managerJobTitle: safeStr(rC.managerJobTitle),
      directManagerSignature: safeStr(rC.directManagerSignature),
      directManagerDate: safeStr(rC.directManagerDate),
      adminManagerSignature: safeStr(rC.adminManagerSignature),
      adminManagerDate: safeStr(rC.adminManagerDate),
    };
  };

  const managerArchive: ManagerSavedRecord[] = Array.isArray(input.managerArchive)
    ? input.managerArchive
        .filter(
          (item): item is ManagerSavedRecord =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            validFolders.has(item.folder as ManagerRecordFolder)
        )
        .slice(0, 500)
        .map((item) => ({
          id: item.id,
          folder: item.folder,
          title: safeStr(item.title),
          subtitle: safeStr(item.subtitle),
          savedAt: typeof item.savedAt === 'number' ? item.savedAt : Date.now(),
          savedDateStr: safeStr(item.savedDateStr),
          savedTimeStr: safeStr(item.savedTimeStr),
          searchText: safeStr(item.searchText),
          ...(item.folder === 'purchase' && item.purchaseOrder
            ? { purchaseOrder: sanitizePo(item.purchaseOrder) }
            : {}),
          ...(item.folder === 'commencement' && item.workCommencement
            ? { workCommencement: sanitizeWc(item.workCommencement) }
            : {}),
          ...(item.folder === 'completion' && item.workCompletion
            ? { workCompletion: sanitizeWp(item.workCompletion) }
            : {}),
          ...(item.folder === 'deduction' && item.salaryDeduction
            ? { salaryDeduction: sanitizeSd(item.salaryDeduction) }
            : {}),
          ...(item.folder === 'settlement' && item.finalSettlement
            ? { finalSettlement: sanitizeFs(item.finalSettlement) }
            : {}),
          ...(item.folder === 'profile' && item.employeeProfile
            ? { employeeProfile: sanitizeEp(item.employeeProfile) }
            : {}),
          ...(item.folder === 'disbursement' && item.disbursementApproval
            ? { disbursementApproval: sanitizeDa(item.disbursementApproval) }
            : {}),
          ...(item.folder === 'termination' && item.workerTermination
            ? { workerTermination: sanitizeWt(item.workerTermination) }
            : {}),
          ...(item.folder === 'fingerprint' && item.fingerprintDeclaration
            ? { fingerprintDeclaration: sanitizeFp(item.fingerprintDeclaration) }
            : {}),
        }))
    : [];

  const sanitizeAccountsItem = (rawItem: unknown): AccountsSheetData => {
    const rA = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<AccountsSheetData>;
    const rc = { ...baseAccounts.riyalCounts };
    const rRiyal = (rA.riyalCounts && typeof rA.riyalCounts === 'object' ? rA.riyalCounts : {}) as Record<string, unknown>;
    for (const d of ACCOUNTS_RIYAL_DENOMS) {
      rc[d] = Math.floor(safeNum(rRiyal[String(d)], 0));
    }
    const dc = { ...baseAccounts.dollarCounts };
    const rDollar = (rA.dollarCounts && typeof rA.dollarCounts === 'object' ? rA.dollarCounts : {}) as Record<string, unknown>;
    for (const d of ACCOUNTS_DOLLAR_DENOMS) {
      dc[d] = Math.floor(safeNum(rDollar[String(d)], 0));
    }
    const dr = Number(rA.dollarRate);
    const lHotel = validLinkedHotels.has(rA.linkedHotel as LinkedHotelKey)
      ? (rA.linkedHotel as LinkedHotelKey)
      : null;
    const hBreakdowns = sanitizeBreakdowns(rA.hotelRiyalBreakdowns);
    return {
      date: typeof rA.date === 'string' && rA.date.trim() ? rA.date.trim() : baseAccounts.date,
      riyalCounts: rc,
      dollarCounts: dc,
      dollarRate: Number.isFinite(dr) && dr > 0 ? dr : 3.72,
      sebalAlmasy: safeNum(rA.sebalAlmasy, 0),
      sebal: safeNum(rA.sebal, 0),
      sebalPlus: safeNum(rA.sebalPlus, 0),
      insurance: safeNum(rA.insurance, 0),
      accounts: safeNum(rA.accounts, 0),
      signature: safeStr(rA.signature),
      ...(lHotel ? { linkedHotel: lHotel } : {}),
      ...(hBreakdowns ? { hotelRiyalBreakdowns: hBreakdowns } : {}),
    };
  };

  const sanitizeLeaveItem = (rawItem: unknown): LeaveRequestData => {
    const rL = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as Partial<LeaveRequestData>;
    return {
      requestDate: safeStr(rL.requestDate, baseLeave.requestDate) || baseLeave.requestDate,
      applicantName: safeStr(rL.applicantName),
      jobTitle: safeStr(rL.jobTitle),
      department: safeStr(rL.department),
      telExt: safeStr(rL.telExt),
      startDate: safeStr(rL.startDate),
      endDate: safeStr(rL.endDate),
      vacationDays: safeStr(rL.vacationDays),
      leaveType: validLeaveTypes.has(rL.leaveType as LeaveType)
        ? (rL.leaveType as LeaveType)
        : '',
      otherReason: safeStr(rL.otherReason),
      employeeSignature: safeStr(rL.employeeSignature),
      employeeSignDate: safeStr(rL.employeeSignDate),
      managerOpinion: safeStr(rL.managerOpinion),
      managerName: safeStr(rL.managerName),
      managerJobTitle: safeStr(rL.managerJobTitle),
      directManagerSignature: safeStr(rL.directManagerSignature),
      directManagerDate: safeStr(rL.directManagerDate),
      adminManagerSignature: safeStr(rL.adminManagerSignature),
      adminManagerDate: safeStr(rL.adminManagerDate),
    };
  };

  const accountsArchive: AccountsSavedRecord[] = Array.isArray(input.accountsArchive)
    ? input.accountsArchive
        .filter(
          (item): item is AccountsSavedRecord =>
            Boolean(item) && typeof item.id === 'string' && Boolean(item.accounts)
        )
        .slice(0, 500)
        .map((item) => {
          const cleanSavedBy = safeStr(item.savedBy).trim();
          return {
            id: item.id,
            ...(cleanSavedBy ? { savedBy: cleanSavedBy } : {}),
            title: safeStr(item.title),
            subtitle: safeStr(item.subtitle),
            savedAt: typeof item.savedAt === 'number' ? item.savedAt : Date.now(),
            savedDateStr: safeStr(item.savedDateStr),
            savedDayName: safeStr(item.savedDayName),
            savedTimeStr: safeStr(item.savedTimeStr),
            searchText: safeStr(item.searchText),
            accounts: sanitizeAccountsItem(item.accounts),
          };
        })
    : [];

  const leaveArchive: LeaveSavedRecord[] = Array.isArray(input.leaveArchive)
    ? input.leaveArchive
        .filter(
          (item): item is LeaveSavedRecord =>
            Boolean(item) && typeof item.id === 'string' && Boolean(item.leaveRequest)
        )
        .slice(0, 500)
        .map((item) => {
          const sanitizedLeave = sanitizeLeaveItem(item.leaveRequest);
          return {
            id: item.id,
            applicantName:
              safeStr(item.applicantName).trim() ||
              sanitizedLeave.applicantName.trim() ||
              'بدون اسم',
            title: safeStr(item.title),
            subtitle: safeStr(item.subtitle),
            savedAt: typeof item.savedAt === 'number' ? item.savedAt : Date.now(),
            savedDateStr: safeStr(item.savedDateStr),
            savedDayName: safeStr(item.savedDayName),
            savedTimeStr: safeStr(item.savedTimeStr),
            searchText: safeStr(item.searchText),
            leaveRequest: sanitizedLeave,
          };
        })
    : [];

  const custodyArchive: CustodySavedRecord[] = Array.isArray(input.custodyArchive)
    ? input.custodyArchive
        .filter(
          (item): item is CustodySavedRecord =>
            Boolean(item) && typeof item.id === 'string' && Boolean(item.custodyReceipt)
        )
        .slice(0, 500)
        .map((item) => {
          const sanitizedCustody = sanitizeCustodyItem(item.custodyReceipt);
          return {
            id: item.id,
            receiverName:
              safeStr(item.receiverName).trim() ||
              sanitizedCustody.receiverName.trim() ||
              'بدون اسم',
            title: safeStr(item.title),
            subtitle: safeStr(item.subtitle),
            savedAt: typeof item.savedAt === 'number' ? item.savedAt : Date.now(),
            savedDateStr: safeStr(item.savedDateStr),
            savedDayName: safeStr(item.savedDayName),
            savedTimeStr: safeStr(item.savedTimeStr),
            searchText: safeStr(item.searchText),
            custodyReceipt: sanitizedCustody,
          };
        })
    : [];

  const validDeletedFolders = new Set<DeletedArchiveFolder>([
    'accounts',
    'manager',
    'tables',
    'leave',
  ]);
  const validSnapshotKinds = new Set(['room', 'company', 'rooms_batch', 'custody']);

  const deletedArchive: DeletedArchiveItem[] = Array.isArray(input.deletedArchive)
    ? input.deletedArchive
        .filter(
          (item): item is DeletedArchiveItem =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            validDeletedFolders.has(item.folder as DeletedArchiveFolder)
        )
        .slice(0, 250)
        .map((item) => {
          const out: DeletedArchiveItem = {
            id: item.id,
            folder: item.folder,
            sourceLabel: safeStr(item.sourceLabel),
            title: safeStr(item.title),
            subtitle: safeStr(item.subtitle),
            deletedAt: typeof item.deletedAt === 'number' ? item.deletedAt : Date.now(),
            deletedDateStr: safeStr(item.deletedDateStr),
            deletedDayName: safeStr(item.deletedDayName),
            deletedTimeStr: safeStr(item.deletedTimeStr),
            searchText: safeStr(item.searchText),
          };
          if (item.accountsRecord && item.accountsRecord.accounts) {
            out.accountsRecord = {
              id: safeStr(item.accountsRecord.id),
              ...(safeStr(item.accountsRecord.savedBy).trim()
                ? { savedBy: safeStr(item.accountsRecord.savedBy).trim() }
                : {}),
              title: safeStr(item.accountsRecord.title),
              subtitle: safeStr(item.accountsRecord.subtitle),
              savedAt:
                typeof item.accountsRecord.savedAt === 'number'
                  ? item.accountsRecord.savedAt
                  : out.deletedAt,
              savedDateStr: safeStr(item.accountsRecord.savedDateStr),
              savedDayName: safeStr(item.accountsRecord.savedDayName),
              savedTimeStr: safeStr(item.accountsRecord.savedTimeStr),
              searchText: safeStr(item.accountsRecord.searchText),
              accounts: sanitizeAccountsItem(item.accountsRecord.accounts),
            };
          }
          if (
            item.managerRecord &&
            validFolders.has(item.managerRecord.folder as ManagerRecordFolder)
          ) {
            const mr = item.managerRecord;
            out.managerRecord = {
              id: safeStr(mr.id),
              folder: mr.folder,
              title: safeStr(mr.title),
              subtitle: safeStr(mr.subtitle),
              savedAt: typeof mr.savedAt === 'number' ? mr.savedAt : out.deletedAt,
              savedDateStr: safeStr(mr.savedDateStr),
              savedTimeStr: safeStr(mr.savedTimeStr),
              searchText: safeStr(mr.searchText),
              ...(mr.folder === 'purchase' && mr.purchaseOrder
                ? { purchaseOrder: sanitizePo(mr.purchaseOrder) }
                : {}),
              ...(mr.folder === 'commencement' && mr.workCommencement
                ? { workCommencement: sanitizeWc(mr.workCommencement) }
                : {}),
              ...(mr.folder === 'completion' && mr.workCompletion
                ? { workCompletion: sanitizeWp(mr.workCompletion) }
                : {}),
              ...(mr.folder === 'deduction' && mr.salaryDeduction
                ? { salaryDeduction: sanitizeSd(mr.salaryDeduction) }
                : {}),
              ...(mr.folder === 'settlement' && mr.finalSettlement
                ? { finalSettlement: sanitizeFs(mr.finalSettlement) }
                : {}),
              ...(mr.folder === 'profile' && mr.employeeProfile
                ? { employeeProfile: sanitizeEp(mr.employeeProfile) }
                : {}),
              ...(mr.folder === 'disbursement' && mr.disbursementApproval
                ? { disbursementApproval: sanitizeDa(mr.disbursementApproval) }
                : {}),
              ...(mr.folder === 'termination' && mr.workerTermination
                ? { workerTermination: sanitizeWt(mr.workerTermination) }
                : {}),
              ...(mr.folder === 'fingerprint' && mr.fingerprintDeclaration
                ? { fingerprintDeclaration: sanitizeFp(mr.fingerprintDeclaration) }
                : {}),
            };
          }
          if (item.leaveRecord && item.leaveRecord.leaveRequest) {
            const lr = item.leaveRecord;
            const sanitizedLeave = sanitizeLeaveItem(lr.leaveRequest);
            out.leaveRecord = {
              id: safeStr(lr.id),
              applicantName:
                safeStr(lr.applicantName).trim() ||
                sanitizedLeave.applicantName.trim() ||
                'بدون اسم',
              title: safeStr(lr.title),
              subtitle: safeStr(lr.subtitle),
              savedAt: typeof lr.savedAt === 'number' ? lr.savedAt : out.deletedAt,
              savedDateStr: safeStr(lr.savedDateStr),
              savedDayName: safeStr(lr.savedDayName),
              savedTimeStr: safeStr(lr.savedTimeStr),
              searchText: safeStr(lr.searchText),
              leaveRequest: sanitizedLeave,
            };
          }
          if (
            item.tableSnapshot &&
            typeof item.tableSnapshot === 'object' &&
            validSnapshotKinds.has(item.tableSnapshot.kind)
          ) {
            const ts = item.tableSnapshot;
            out.tableSnapshot = {
              kind: ts.kind,
              ...(Array.isArray(ts.rooms)
                ? {
                    rooms: ts.rooms
                      .filter(
                        (r): r is RoomItem =>
                          Boolean(r) &&
                          typeof r.id === 'string' &&
                          typeof r.number === 'string' &&
                          VALID_TYPES.has(r.type) &&
                          VALID_STATUSES.has(r.status)
                      )
                      .slice(0, 500)
                      .map((r) => ({
                        id: r.id,
                        number: safeStr(r.number).trim(),
                        type: r.type,
                        status: r.status,
                        companyId: typeof r.companyId === 'string' ? r.companyId : undefined,
                        hasKey: Boolean(r.hasKey),
                        createdAt: typeof r.createdAt === 'number' ? r.createdAt : out.deletedAt,
                        updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : out.deletedAt,
                      })),
                  }
                : {}),
              ...(Array.isArray(ts.companies)
                ? {
                    companies: ts.companies
                      .filter(
                        (c): c is Company =>
                          Boolean(c) && typeof c.id === 'string' && typeof c.name === 'string'
                      )
                      .slice(0, 100)
                      .map((c) => ({
                        id: c.id,
                        name: safeStr(c.name).trim(),
                        createdAt: typeof c.createdAt === 'number' ? c.createdAt : out.deletedAt,
                      })),
                  }
                : {}),
              ...(ts.custodyReceipt
                ? { custodyReceipt: sanitizeCustodyItem(ts.custodyReceipt) }
                : {}),
              ...(ts.custodyRecord && ts.custodyRecord.custodyReceipt
                ? {
                    custodyRecord: {
                      id: safeStr(ts.custodyRecord.id),
                      receiverName:
                        safeStr(ts.custodyRecord.receiverName).trim() ||
                        safeStr(ts.custodyRecord.custodyReceipt.receiverName).trim() ||
                        'بدون اسم',
                      title: safeStr(ts.custodyRecord.title),
                      subtitle: safeStr(ts.custodyRecord.subtitle),
                      savedAt:
                        typeof ts.custodyRecord.savedAt === 'number'
                          ? ts.custodyRecord.savedAt
                          : out.deletedAt,
                      savedDateStr: safeStr(ts.custodyRecord.savedDateStr),
                      savedDayName: safeStr(ts.custodyRecord.savedDayName),
                      savedTimeStr: safeStr(ts.custodyRecord.savedTimeStr),
                      searchText: safeStr(ts.custodyRecord.searchText),
                      custodyReceipt: sanitizeCustodyItem(ts.custodyRecord.custodyReceipt),
                    },
                  }
                : {}),
            };
          }
          return out;
        })
    : [];

  const certificates: CertificatePermitItem[] = Array.isArray(input.certificates)
    ? (() => {
        const cleaned = input.certificates
          .filter(
            (c): c is CertificatePermitItem =>
              Boolean(c) && typeof c.id === 'string' && typeof c.title === 'string'
          )
          .map((c) => ({
            id: c.id.trim(),
            title: c.title.trim(),
          }))
          .filter((c) => c.id.length > 0 && c.title.length > 0)
          .slice(0, 40);
        return cleaned.length > 0 ? cleaned : createDefaultCertificates();
      })()
    : createDefaultCertificates();

  const templateImages: Record<string, string> = {};
  if (input.templateImages && typeof input.templateImages === 'object' && !Array.isArray(input.templateImages)) {
    for (const [key, val] of Object.entries(input.templateImages)) {
      if (typeof key !== 'string' || !key.trim() || key.length > 80) continue;
      const safeUrl = sanitizeSafeTemplateImageUrl(val);
      if (safeUrl) {
        templateImages[key.trim()] = safeUrl;
      }
    }
  }

  const templateHistory: TemplateChangeEntry[] = Array.isArray(input.templateHistory)
    ? input.templateHistory
        .filter(
          (entry): entry is TemplateChangeEntry =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            typeof entry.id === 'string' &&
            typeof entry.templateKey === 'string'
        )
        .slice(0, 60)
        .map((entry) => ({
          id: entry.id,
          templateKey: safeStr(entry.templateKey).trim(),
          templateLabel: safeStr(entry.templateLabel).trim() || safeStr(entry.templateKey),
          previousImageUrl: sanitizeSafeTemplateImageUrl(entry.previousImageUrl),
          newImageUrl: sanitizeSafeTemplateImageUrl(entry.newImageUrl),
          changedAt: typeof entry.changedAt === 'number' ? entry.changedAt : Date.now(),
          changedDateStr: safeStr(entry.changedDateStr),
          changedTimeStr: safeStr(entry.changedTimeStr),
        }))
        .filter((entry) => entry.templateKey.length > 0)
    : [];

  return {
    rooms,
    companies,
    vault,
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
    managerArchive,
    accountsArchive,
    leaveArchive,
    custodyArchive,
    deletedArchive,
    certificates,
    templateImages,
    templateHistory,
    settings: { operatorName },
  };
}

export function sanitizeHistory(raw: unknown): UndoEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (entry): entry is UndoEntry =>
        Boolean(entry) &&
        typeof entry.id === 'string' &&
        typeof entry.label === 'string' &&
        typeof entry.timestamp === 'number' &&
        Boolean(entry.snapshot)
    )
    .slice(0, MAX_HISTORY)
    .map((entry) => ({
      id: entry.id,
      label: entry.label,
      timestamp: entry.timestamp,
      snapshot: sanitizeAppState(entry.snapshot),
    }));
}

let cachedWorkspace: WorkspaceSnapshot | null = null;

function writeToDisk(snapshot: WorkspaceSnapshot) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(snapshot), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.error('Failed to persist workspace state:', err);
  }
}

export function getWorkspaceSnapshot(): WorkspaceSnapshot {
  if (cachedWorkspace) return cachedWorkspace;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<WorkspaceSnapshot>;
      cachedWorkspace = {
        state: sanitizeAppState(parsed.state),
        history: sanitizeHistory(parsed.history),
        revision: typeof parsed.revision === 'number' && parsed.revision >= 0 ? parsed.revision : 1,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
      return cachedWorkspace;
    }
  } catch (err) {
    console.error('Failed to read workspace file, seeding defaults:', err);
  }

  cachedWorkspace = {
    state: createInitialSeedState(),
    history: [],
    revision: 1,
    updatedAt: Date.now(),
  };
  writeToDisk(cachedWorkspace);
  return cachedWorkspace;
}

export function saveWorkspaceSnapshot(
  rawState: unknown,
  rawHistory: unknown
): WorkspaceSnapshot {
  const current = getWorkspaceSnapshot();
  const next: WorkspaceSnapshot = {
    state: sanitizeAppState(rawState),
    history: sanitizeHistory(rawHistory),
    revision: current.revision + 1,
    updatedAt: Date.now(),
  };
  cachedWorkspace = next;
  writeToDisk(next);
  return next;
}
