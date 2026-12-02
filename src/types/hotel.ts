export type RoomType = '3' | '4' | '5' | '6';

export type RoomStatus = 'available' | 'distributed' | 'departed';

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

export type DenominationValue = 500 | 200 | 100 | 50 | 20 | 10 | 5 | 1;

export type VaultCounts = Record<DenominationValue, number>;

export type AccountsRiyalDenom = 500 | 200 | 100 | 50 | 20 | 10 | 5 | 2 | 1;
export type AccountsDollarDenom = 100 | 50 | 20 | 10 | 5 | 1;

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
  updatedAt?: number;
}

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

export type ManagerSubTab =
  | 'purchase'
  | 'commencement'
  | 'completion'
  | 'deduction'
  | 'settlement'
  | 'profile'
  | 'disbursement'
  | 'termination'
  | 'fingerprint';

export type ManagerRecordFolder = ManagerSubTab;

export interface ManagerSavedRecord {
  id: string;
  folder: ManagerRecordFolder;
  title: string;
  subtitle: string;
  savedAt: number;
  savedDateStr: string;
  savedTimeStr: string;
  searchText: string;
  deletedAt?: number;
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

export type TabId = 'rooms' | 'distribution' | 'tables' | 'settings';

export type FinanceTab = 'accounts' | 'manager' | 'leave' | 'certificates' | 'croquis' | 'custody';

export type LayoutMode = 'mobile' | 'laptop';

export type SortMode = 'asc' | 'desc' | 'newest';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'teal' | 'sky' | 'red' | 'amber';
}

export interface UndoEntry {
  id: string;
  label: string;
  timestamp: number;
  snapshot: AppState;
}
