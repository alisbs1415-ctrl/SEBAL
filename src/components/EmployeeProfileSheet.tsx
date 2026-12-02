import { useState } from 'react';
import { Archive, Printer, Save, Trash2 } from 'lucide-react';
import type {
  EmployeeProfileData,
  EmployeeProfileEducationRow,
  EmployeeProfileEmploymentRow,
  EmployeeProfileLanguageRow,
  EmployeeProfileReferenceRow,
  EvalGrade,
} from '../types/hotel';
import {
  ESTABLISHMENT_LOGO_URL,
  SEBAL_LOGO_URL,
  getTodayFormDate,
  normalizeDigits,
} from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface EmployeeProfileSheetProps {
  data: EmployeeProfileData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<EmployeeProfileData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

const GRADES: readonly Exclude<EvalGrade, ''>[] = ['A', 'B', 'C', 'D'];

export function EmployeeProfileSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: EmployeeProfileSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const [estLogoError, setEstLogoError] = useState(false);
  const [sebalLogoError, setSebalLogoError] = useState(false);
  const displayDateEn = data.dateEn.trim() || todayAutoDate;
  const displayDateAr = data.dateAr.trim() || todayAutoDate;

  const hasAnyContent = Boolean(
    data.nameAr.trim() ||
      data.nameEn.trim() ||
      data.positionAppliedAr.trim() ||
      data.positionAppliedEn.trim() ||
      data.idCardNoAr.trim() ||
      data.idCardNoEn.trim() ||
      data.passportNoAr.trim() ||
      data.passportNoEn.trim() ||
      data.teleNoAr.trim() ||
      data.teleNoEn.trim() ||
      data.hireTitle.trim() ||
      data.applicantSignatureAr.trim() ||
      data.applicantSignatureEn.trim() ||
      data.educationRows.some((r) => r.school.trim() || r.diploma.trim()) ||
      data.languageRows.some((r) => r.language.trim() || r.spoken || r.written || r.understood) ||
      data.employmentRows.some((r) => r.employerNameAddress.trim() || r.position.trim())
  );

  const updateEduRow = (idx: number, patch: Partial<EmployeeProfileEducationRow>) => {
    const next = data.educationRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    onUpdate({ educationRows: next });
  };

  const updateLangRow = (idx: number, patch: Partial<EmployeeProfileLanguageRow>) => {
    const next = data.languageRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    onUpdate({ languageRows: next });
  };

  const updateEmpRow = (idx: number, patch: Partial<EmployeeProfileEmploymentRow>) => {
    const next = data.employmentRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    onUpdate({ employmentRows: next });
  };

  const updateRefRow = (idx: number, patch: Partial<EmployeeProfileReferenceRow>) => {
    const next = data.referenceRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    onUpdate({ referenceRows: next });
  };

  const toggleGrade = (
    field:
      | 'evalCharacter'
      | 'evalAttitude'
      | 'evalIntelligence'
      | 'evalPresentation'
      | 'evalEnglish'
      | 'evalOtherLanguage'
      | 'evalGeneralKnowledge'
      | 'evalPersonality',
    grade: Exclude<EvalGrade, ''>
  ) => {
    if (isGuest) return;
    onUpdate({ [field]: data[field] === grade ? '' : grade });
  };

  return (
    <div className="space-y-4">
      {/* Top Clear Button */}
      <button
        type="button"
        onClick={onRequestClear}
        disabled={!hasAnyContent || isGuest}
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
      >
        <Trash2 className="w-4 h-4 text-rose-400" />
        <span>مسح نموذج تعريف بالموظف بالكامل</span>
      </button>

      {/* ==================== PAGE 1 ==================== */}
      <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-3.5 sm:p-5 space-y-4">
        {/* Top Logos & Bilingual Title */}
        <div dir="rtl" className="grid grid-cols-1 sm:grid-cols-3 items-center gap-3 border-b border-white/10 pb-4">
          <div className="flex justify-center sm:justify-start">
            <div className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm border border-white/20">
              {!estLogoError ? (
                <img
                  src={ESTABLISHMENT_LOGO_URL}
                  alt="شعار مؤسسة طارق المطرفي"
                  referrerPolicy="no-referrer"
                  onError={() => setEstLogoError(true)}
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              ) : (
                <span className="text-xs font-extrabold text-emerald-800 px-2">
                  مؤسسة طارق المطرفي
                </span>
              )}
            </div>
          </div>

          <div className="text-center space-y-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-white">طلب استخدام</h2>
            <div className="text-sm sm:text-base font-extrabold tracking-wide text-[#4BB5A9]">
              APPLICATION FOR EMPLOYMENT
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300">
              ( please answer each question clearly ) ( الرجاء إجابة كل سؤال كامل وبوضوح )
            </p>
          </div>

          <div className="flex justify-center sm:justify-end">
            <div className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm border border-white/20">
              {!sebalLogoError ? (
                <img
                  src={SEBAL_LOGO_URL}
                  alt="شعار فندق سبال بلس"
                  referrerPolicy="no-referrer"
                  onError={() => setSebalLogoError(true)}
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              ) : (
                <span className="text-sm font-extrabold tracking-widest text-amber-800 px-2">
                  SEBAL
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Two-Column Candidate Particulars: English (Left) | Arabic (Right) */}
        <div dir="ltr" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* LEFT: English Particulars */}
          <div className="border border-white/25 rounded-xl p-3 bg-[#101615] space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Date:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={displayDateEn}
                onChange={(e) => onUpdate({ dateEn: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Position applied for :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.positionAppliedEn}
                onChange={(e) => onUpdate({ positionAppliedEn: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="font-extrabold text-[#4BB5A9] underline underline-offset-4 pt-1">
              1 – Particulars of candidate
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Name:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.nameEn}
                onChange={(e) => onUpdate({ nameEn: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Date of birth:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.dobEn}
                onChange={(e) => onUpdate({ dobEn: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Place of birth:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.pobEn}
                onChange={(e) => onUpdate({ pobEn: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Gender : Male / female:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.genderEn}
                onChange={(e) => onUpdate({ genderEn: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">Nationality:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.nationalityEn}
                  onChange={(e) => onUpdate({ nationalityEn: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">Religion :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.religionEn}
                  onChange={(e) => onUpdate({ religionEn: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">ID card no:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.idCardNoEn}
                onChange={(e) => onUpdate({ idCardNoEn: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">Passport no:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.passportNoEn}
                  onChange={(e) => onUpdate({ passportNoEn: normalizeDigits(e.target.value) })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">Date of issued:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.passportIssuedEn}
                  onChange={(e) => onUpdate({ passportIssuedEn: normalizeDigits(e.target.value) })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Valid until:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.passportValidEn}
                onChange={(e) => onUpdate({ passportValidEn: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="space-y-1 pt-0.5">
              <div className="font-bold text-slate-200">
                Marital Status ( Single / Married / Widow / Divorced )
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {(
                  [
                    ['single', 'Single'],
                    ['married', 'Married'],
                    ['widow', 'Widow'],
                    ['divorced', 'Divorced'],
                  ] as const
                ).map(([val, label]) => {
                  const active = data.maritalStatusEn === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={isGuest}
                      onClick={() => onUpdate({ maritalStatusEn: active ? '' : val })}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                          active
                            ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                            : 'border-white/35 bg-transparent text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Present Address:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.presentAddressEn}
                onChange={(e) => onUpdate({ presentAddressEn: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Tele. No:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.teleNoEn}
                onChange={(e) => onUpdate({ teleNoEn: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Family members at the hotel:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.familyAtHotelEn}
                onChange={(e) => onUpdate({ familyAtHotelEn: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="font-bold text-slate-200 pt-0.5">In case of emergency contact :</div>
            <div className="pl-2 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-300 whitespace-nowrap">Name:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.emergencyNameEn}
                  onChange={(e) => onUpdate({ emergencyNameEn: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-300 whitespace-nowrap">Address:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.emergencyAddressEn}
                  onChange={(e) => onUpdate({ emergencyAddressEn: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-300 whitespace-nowrap">Tele. no:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.emergencyTeleEn}
                  onChange={(e) => onUpdate({ emergencyTeleEn: normalizeDigits(e.target.value) })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-bold text-slate-200">Status of Military Service :</div>
              <div className="flex flex-wrap items-center gap-4">
                {(
                  [
                    ['exempted', 'Exempted'],
                    ['exception', 'Exception'],
                    ['temporary', 'Temporary'],
                  ] as const
                ).map(([val, label]) => {
                  const active = data.militaryStatusEn === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={isGuest}
                      onClick={() => onUpdate({ militaryStatusEn: active ? '' : val })}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                          active
                            ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                            : 'border-white/35 bg-transparent text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Arabic Particulars */}
          <div dir="rtl" className="border border-white/25 rounded-xl p-3 bg-[#101615] space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">التاريخ :</span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={displayDateAr}
                onChange={(e) => onUpdate({ dateAr: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">الوظيفة المتقدم لها :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.positionAppliedAr}
                onChange={(e) => onUpdate({ positionAppliedAr: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="font-extrabold text-[#4BB5A9] underline underline-offset-4 pt-1">
              1 – بيان المتقدم
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">الأسم:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.nameAr}
                onChange={(e) => onUpdate({ nameAr: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">تاريخ الميلاد :</span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.dobAr}
                onChange={(e) => onUpdate({ dobAr: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">مكان الميلاد :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.pobAr}
                onChange={(e) => onUpdate({ pobAr: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">النوع : ذكر / أنثى :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.genderAr}
                onChange={(e) => onUpdate({ genderAr: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">الجنسية :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.nationalityAr}
                  onChange={(e) => onUpdate({ nationalityAr: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">الديانة :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.religionAr}
                  onChange={(e) => onUpdate({ religionAr: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">رقم البطاقة:</span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.idCardNoAr}
                onChange={(e) => onUpdate({ idCardNoAr: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">رقم جواز السفر:</span>
                <input
                  type="text"
                  dir="ltr"
                  readOnly={isGuest}
                  value={data.passportNoAr}
                  onChange={(e) => onUpdate({ passportNoAr: normalizeDigits(e.target.value) })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200 whitespace-nowrap">تاريخ صدوره:</span>
                <input
                  type="text"
                  dir="ltr"
                  readOnly={isGuest}
                  value={data.passportIssuedAr}
                  onChange={(e) => onUpdate({ passportIssuedAr: normalizeDigits(e.target.value) })}
                  className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">تاريخ إنتهائه:</span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.passportValidAr}
                onChange={(e) => onUpdate({ passportValidAr: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="space-y-1 pt-0.5">
              <div className="font-bold text-slate-200">الحالة الإجتماعية :</div>
              <div className="flex flex-wrap items-center gap-3">
                {(
                  [
                    ['single', 'أعزب'],
                    ['married', 'متزوج'],
                    ['widow', 'أرمل'],
                    ['divorced', 'مطلق'],
                    ['separated', 'منفصل'],
                  ] as const
                ).map(([val, label]) => {
                  const active = data.maritalStatusAr === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={isGuest}
                      onClick={() => onUpdate({ maritalStatusAr: active ? '' : val })}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                          active
                            ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                            : 'border-white/35 bg-transparent text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">العنوان الدائم:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.presentAddressAr}
                onChange={(e) => onUpdate({ presentAddressAr: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">رقم التليفون:</span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.teleNoAr}
                onChange={(e) => onUpdate({ teleNoAr: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">أفراد الأسرة العاملين بالفندق:</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.familyAtHotelAr}
                onChange={(e) => onUpdate({ familyAtHotelAr: e.target.value })}
                className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="font-bold text-slate-200 pt-0.5">في حالة الطوارىء يرجى الاتصال بـ</div>
            <div className="pr-2 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-300 whitespace-nowrap">الأسم:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.emergencyNameAr}
                  onChange={(e) => onUpdate({ emergencyNameAr: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-300 whitespace-nowrap">العنوان:</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.emergencyAddressAr}
                  onChange={(e) => onUpdate({ emergencyAddressAr: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-300 whitespace-nowrap">رقم تليفون:</span>
                <input
                  type="text"
                  dir="ltr"
                  readOnly={isGuest}
                  value={data.emergencyTeleAr}
                  onChange={(e) => onUpdate({ emergencyTeleAr: normalizeDigits(e.target.value) })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-bold text-slate-200">الموقف من التجنيد:</div>
              <div className="flex flex-wrap items-center gap-3">
                {(
                  [
                    ['completed', 'أدى الخدمة'],
                    ['notCalled', 'لم يصبه الدور'],
                    ['finalExempt', 'إعفاء نهائي'],
                    ['tempExempt', 'إعفاء مؤقت'],
                  ] as const
                ).map(([val, label]) => {
                  const active = data.militaryStatusAr === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={isGuest}
                      onClick={() => onUpdate({ militaryStatusAr: active ? '' : val })}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                          active
                            ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                            : 'border-white/35 bg-transparent text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
                <div className="inline-flex items-center gap-1 text-[11px] text-slate-300">
                  <span>(متى ينتهي</span>
                  <input
                    type="text"
                    dir="ltr"
                    readOnly={isGuest}
                    value={data.militaryTempUntil}
                    onChange={(e) => onUpdate({ militaryTempUntil: normalizeDigits(e.target.value) })}
                    placeholder=".... / 20"
                    className="w-20 h-6 px-1 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                  />
                  <span>)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Education / التعليم */}
        <div dir="ltr" className="space-y-2.5 border border-white/25 rounded-xl p-3 bg-[#101615]">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#4BB5A9]">
            <span className="underline underline-offset-4">Education</span>
            <span dir="rtl" className="underline underline-offset-4">التعليم</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse border border-white/25 text-xs">
              <thead>
                <tr className="bg-[#182220] text-slate-200">
                  <th className="border border-white/25 py-1.5 px-2 text-left">
                    University / School <span className="text-[#4BB5A9] float-right">أسم المدرسة / الكلية</span>
                  </th>
                  <th colSpan={2} className="border border-white/25 py-1.5 px-2 text-center w-44">
                    Year Attended · سنوات الحضور
                  </th>
                  <th className="border border-white/25 py-1.5 px-2 text-left w-48">
                    Diploma <span className="text-[#4BB5A9] float-right">الشهادة العلمية</span>
                  </th>
                </tr>
                <tr className="bg-[#141D1B] text-[11px] text-slate-300">
                  <th className="border border-white/25 py-1 px-2" />
                  <th className="border border-white/25 py-1 px-2 text-center">From / من</th>
                  <th className="border border-white/25 py-1 px-2 text-center">TO / الى</th>
                  <th className="border border-white/25 py-1 px-2" />
                </tr>
              </thead>
              <tbody>
                {data.educationRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.school}
                        onChange={(e) => updateEduRow(idx, { school: e.target.value })}
                        className="w-full h-8 px-2 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.fromYear}
                        onChange={(e) => updateEduRow(idx, { fromYear: normalizeDigits(e.target.value) })}
                        className="w-full h-8 px-1.5 bg-transparent text-center font-mono-num text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.toYear}
                        onChange={(e) => updateEduRow(idx, { toYear: normalizeDigits(e.target.value) })}
                        className="w-full h-8 px-1.5 bg-transparent text-center font-mono-num text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.diploma}
                        onChange={(e) => updateEduRow(idx, { diploma: e.target.value })}
                        className="w-full h-8 px-2 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs pt-1">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200 whitespace-nowrap">Computer Skill :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.computerSkillEn}
                  onChange={(e) => onUpdate({ computerSkillEn: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200 whitespace-nowrap">What are your hobbies :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.hobbiesEn}
                  onChange={(e) => onUpdate({ hobbiesEn: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200 whitespace-nowrap">Most Qualified work :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.qualifiedWorkEn}
                  onChange={(e) => onUpdate({ qualifiedWorkEn: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>

            <div dir="rtl" className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200 whitespace-nowrap">خبراتك بالحاسب الآلي :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.computerSkillAr}
                  onChange={(e) => onUpdate({ computerSkillAr: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200 whitespace-nowrap">ما هي هواياتك :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.hobbiesAr}
                  onChange={(e) => onUpdate({ hobbiesAr: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200 whitespace-nowrap">العمل الأكثر كفاءة فيه :</span>
                <input
                  type="text"
                  readOnly={isGuest}
                  value={data.qualifiedWorkAr}
                  onChange={(e) => onUpdate({ qualifiedWorkAr: e.target.value })}
                  className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== PAGE 2 ==================== */}
      <div
        dir="ltr"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-3.5 sm:p-5 space-y-5"
      >
        {/* QUALIFICATIONS RECORD / معرفة اللغات الأجنبية */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#4BB5A9]">
            <span>QUALIFICATIONS RECORD</span>
            <span dir="rtl">معرفة اللغات الأجنبية :</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse border border-white/25 text-xs">
              <thead>
                <tr className="bg-[#182220] text-slate-200">
                  <th rowSpan={2} className="border border-white/25 py-1.5 px-2 text-center w-36">
                    <div>اللغات</div>
                    <div>LANGUAGES</div>
                  </th>
                  <th colSpan={4} className="border border-white/25 py-1 px-2 text-center">
                    SPOKEN · التحدث
                  </th>
                  <th colSpan={4} className="border border-white/25 py-1 px-2 text-center">
                    WRITTEN · كتابة
                  </th>
                  <th colSpan={4} className="border border-white/25 py-1 px-2 text-center">
                    UNDERSTOOD · قراءة
                  </th>
                </tr>
                <tr className="bg-[#141D1B] text-[11px] text-slate-300">
                  {[0, 1, 2].flatMap((groupIdx) =>
                    GRADES.map((g) => (
                      <th key={`${groupIdx}-${g}`} className="border border-white/25 py-1 px-1.5 text-center w-9">
                        {g}
                      </th>
                    ))
                  )}
                </tr>
              </thead>
              <tbody>
                {data.languageRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.language}
                        onChange={(e) => updateLangRow(idx, { language: e.target.value })}
                        placeholder="اللغة / Language"
                        className="w-full h-8 px-2 bg-transparent text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    {(['spoken', 'written', 'understood'] as const).flatMap((skillKey) =>
                      GRADES.map((g) => {
                        const selected = row[skillKey] === g;
                        return (
                          <td key={`${skillKey}-${g}`} className="border border-white/25 p-0 text-center">
                            <button
                              type="button"
                              disabled={isGuest}
                              onClick={() => updateLangRow(idx, { [skillKey]: selected ? '' : g })}
                              className={`w-full h-8 flex items-center justify-center font-bold transition-colors ${
                                selected
                                  ? 'bg-[#4BB5A9]/25 text-[#4BB5A9]'
                                  : 'text-slate-500 hover:bg-white/5'
                              }`}
                            >
                              {selected ? '✓' : ''}
                            </button>
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))}
                <tr className="bg-[#141D1B] text-[11px] font-bold text-slate-300">
                  <td colSpan={13} className="border border-white/25 py-1 px-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>A- EXCELLENT</span>
                      <span>B- GOOD</span>
                      <span>C- FAIR</span>
                      <span>D- POOR</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* GENERAL INFORMATION / معلومات عامة */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#4BB5A9]">
            <span>GENERAL INFORMATION</span>
            <span dir="rtl">معلومات عامة :</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse border border-white/25 text-xs">
              <tbody>
                <tr>
                  <td className="border border-white/25 p-2 w-1/2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-200">Are you working ?</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={isGuest}
                          onClick={() =>
                            onUpdate({
                              currentlyWorking: data.currentlyWorking === 'yes' ? '' : 'yes',
                            })
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold ${
                            data.currentlyWorking === 'yes'
                              ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                              : 'border-white/25 text-slate-300'
                          }`}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          disabled={isGuest}
                          onClick={() =>
                            onUpdate({
                              currentlyWorking: data.currentlyWorking === 'no' ? '' : 'no',
                            })
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold ${
                            data.currentlyWorking === 'no'
                              ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                              : 'border-white/25 text-slate-300'
                          }`}
                        >
                          No
                        </button>
                      </div>
                    </div>
                  </td>
                  <td dir="rtl" className="border border-white/25 p-2 w-1/2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-200">هل أنت تعمل الآن ؟</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={isGuest}
                          onClick={() =>
                            onUpdate({
                              currentlyWorking: data.currentlyWorking === 'yes' ? '' : 'yes',
                            })
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold ${
                            data.currentlyWorking === 'yes'
                              ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                              : 'border-white/25 text-slate-300'
                          }`}
                        >
                          نعم
                        </button>
                        <button
                          type="button"
                          disabled={isGuest}
                          onClick={() =>
                            onUpdate({
                              currentlyWorking: data.currentlyWorking === 'no' ? '' : 'no',
                            })
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold ${
                            data.currentlyWorking === 'no'
                              ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                              : 'border-white/25 text-slate-300'
                          }`}
                        >
                          لا
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="border border-white/25 p-2">
                    <div className="text-[11px] font-bold text-slate-300 mb-1">
                      Name and Location of previous / present Employer .
                    </div>
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={data.prevEmployerEn}
                      onChange={(e) => onUpdate({ prevEmployerEn: e.target.value })}
                      className="w-full h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                    />
                  </td>
                  <td dir="rtl" className="border border-white/25 p-2">
                    <div className="text-[11px] font-bold text-slate-300 mb-1">
                      أسم ومكان جهة العمل التي تعمل بها حالياً / سابقاً
                    </div>
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={data.prevEmployerAr}
                      onChange={(e) => onUpdate({ prevEmployerAr: e.target.value })}
                      className="w-full h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                    />
                  </td>
                </tr>

                <tr>
                  <td className="border border-white/25 p-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-200 whitespace-nowrap">Position :</span>
                        <input
                          type="text"
                          readOnly={isGuest}
                          value={data.prevPositionEn}
                          onChange={(e) => onUpdate({ prevPositionEn: e.target.value })}
                          className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-200 whitespace-nowrap">Present Salary :</span>
                        <input
                          type="text"
                          readOnly={isGuest}
                          value={data.presentSalaryEn}
                          onChange={(e) =>
                            onUpdate({ presentSalaryEn: normalizeDigits(e.target.value) })
                          }
                          className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                        />
                      </div>
                    </div>
                  </td>
                  <td dir="rtl" className="border border-white/25 p-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-200 whitespace-nowrap">الوظيفة :</span>
                        <input
                          type="text"
                          readOnly={isGuest}
                          value={data.prevPositionAr}
                          onChange={(e) => onUpdate({ prevPositionAr: e.target.value })}
                          className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-200 whitespace-nowrap">الأجر :</span>
                        <input
                          type="text"
                          dir="ltr"
                          readOnly={isGuest}
                          value={data.presentSalaryAr}
                          onChange={(e) =>
                            onUpdate({ presentSalaryAr: normalizeDigits(e.target.value) })
                          }
                          className="flex-1 min-w-0 h-7 px-1 bg-transparent border-b border-dashed border-white/30 text-right font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
                        />
                      </div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="border border-white/25 p-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200 whitespace-nowrap">
                        Why do you wish to change :
                      </span>
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={data.reasonToChangeEn}
                        onChange={(e) => onUpdate({ reasonToChangeEn: e.target.value })}
                        className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
                      />
                    </div>
                  </td>
                  <td dir="rtl" className="border border-white/25 p-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200 whitespace-nowrap">
                        ما هو سبب طلبك تغيير وظيفتك :
                      </span>
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={data.reasonToChangeAr}
                        onChange={(e) => onUpdate({ reasonToChangeAr: e.target.value })}
                        className="flex-1 min-w-0 h-7 px-1.5 bg-transparent border-b border-dashed border-white/30 text-right text-white focus:outline-none focus:border-[#4BB5A9]"
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Employment Record / سجل الوظائف */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#4BB5A9]">
            <span>Employment Record :</span>
            <span dir="rtl">سجل الوظائف متضمنة فترات التدريب أدناه بادئاً بالوظيفة الأخيرة ومراعياً الدقة :</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse border border-white/25 text-xs">
              <thead>
                <tr className="bg-[#182220] text-slate-200">
                  <th rowSpan={2} className="border border-white/25 py-1.5 px-2 text-center">
                    <div>سبب ترك الخدمة</div>
                    <div>Reason for Leaving</div>
                  </th>
                  <th colSpan={2} className="border border-white/25 py-1 px-2 text-center">
                    Employed · تاريخ التعيين
                  </th>
                  <th rowSpan={2} className="border border-white/25 py-1.5 px-2 text-center w-24">
                    <div>الراتب</div>
                    <div>Gross Salary</div>
                  </th>
                  <th rowSpan={2} className="border border-white/25 py-1.5 px-2 text-center w-28">
                    <div>الوظيفة</div>
                    <div>Position</div>
                  </th>
                  <th rowSpan={2} className="border border-white/25 py-1.5 px-2 text-center">
                    <div>أسم وعنوان العمل</div>
                    <div>Name and address of employer</div>
                  </th>
                </tr>
                <tr className="bg-[#141D1B] text-[11px] text-slate-300">
                  <th className="border border-white/25 py-1 px-2 text-center w-20">From من</th>
                  <th className="border border-white/25 py-1 px-2 text-center w-20">To الى</th>
                </tr>
              </thead>
              <tbody>
                {data.employmentRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.reasonForLeaving}
                        onChange={(e) => updateEmpRow(idx, { reasonForLeaving: e.target.value })}
                        className="w-full h-8 px-1.5 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.fromDate}
                        onChange={(e) => updateEmpRow(idx, { fromDate: normalizeDigits(e.target.value) })}
                        className="w-full h-8 px-1 bg-transparent text-center font-mono-num text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.toDate}
                        onChange={(e) => updateEmpRow(idx, { toDate: normalizeDigits(e.target.value) })}
                        className="w-full h-8 px-1 bg-transparent text-center font-mono-num text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.grossSalary}
                        onChange={(e) => updateEmpRow(idx, { grossSalary: normalizeDigits(e.target.value) })}
                        className="w-full h-8 px-1.5 bg-transparent text-center font-mono-num text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.position}
                        onChange={(e) => updateEmpRow(idx, { position: e.target.value })}
                        className="w-full h-8 px-1.5 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.employerNameAddress}
                        onChange={(e) => updateEmpRow(idx, { employerNameAddress: e.target.value })}
                        className="w-full h-8 px-1.5 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Personal References / أسماء أشخاص يمكن الرجوع إليهم */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#4BB5A9]">
            <span>Personal Reference list 2 Person .do not list relative</span>
            <span dir="rtl">أسماء أشخاص يمكن الرجوع إليهم : ( أذكر أثنين لا يكونا أقرباء أو أصحاب عمل )</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse border border-white/25 text-xs">
              <thead>
                <tr className="bg-[#182220] text-slate-200">
                  <th className="border border-white/25 py-1.5 px-2 text-center">Name · أسم</th>
                  <th className="border border-white/25 py-1.5 px-2 text-center">Position · الوظيفة</th>
                  <th className="border border-white/25 py-1.5 px-2 text-center">Address · العنوان</th>
                  <th className="border border-white/25 py-1.5 px-2 text-center w-36">Tele No. · رقم تليفون</th>
                </tr>
              </thead>
              <tbody>
                {data.referenceRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.name}
                        onChange={(e) => updateRefRow(idx, { name: e.target.value })}
                        className="w-full h-8 px-2 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.position}
                        onChange={(e) => updateRefRow(idx, { position: e.target.value })}
                        className="w-full h-8 px-2 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.address}
                        onChange={(e) => updateRefRow(idx, { address: e.target.value })}
                        className="w-full h-8 px-2 bg-transparent text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                    <td className="border border-white/25 p-1">
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={row.teleNo}
                        onChange={(e) => updateRefRow(idx, { teleNo: normalizeDigits(e.target.value) })}
                        className="w-full h-8 px-2 bg-transparent text-center font-mono-num text-white focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bilingual Declarations & Applicant Signature */}
        <div className="space-y-3 rounded-xl border border-white/15 bg-[#0F1615] p-3.5 text-xs leading-relaxed">
          <div dir="rtl" className="text-right space-y-1.5 text-slate-200">
            <p>
              أقر أنا الموقع أدناه بأن أعمل في فندق سبال بلس تحت فترة الإختبار لمدة تسعون يوماً ، وأعترف بأن كل المعلومات التي أعطيتها صحيحة وللفندق الحق بإبطال العقد إذا كانت هذه المعلومات خاطئة أو غير صحيحة ، وأنني تحت أمر الإدارة لإجراء أي فحوصات طبية تطلب مني في أي وقت تشاء .
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="font-bold text-slate-200 whitespace-nowrap">التوقيع :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.applicantSignatureAr}
                onChange={(e) => onUpdate({ applicantSignatureAr: e.target.value })}
                placeholder="..................................."
                className="w-56 h-7 px-2 bg-transparent border-b border-dashed border-white/35 text-center text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>

          <div className="border-t border-white/10 pt-3 text-left space-y-1.5 text-slate-200">
            <p>
              I understand that I am Employed at Sebal Plus Hotel Subject to a trial period of 90 days &amp; I certify that the statements made by me are complete, correct and true to the best of my knowledge.
              I understand that any misinterpretation or material on personal history from or other document requested by Sebal Plus Hotel will lead to a liable termination or dismissal of a staff member &amp; I am ready at any time to undergo a medical examination.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="font-bold text-slate-200 whitespace-nowrap">Signature :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.applicantSignatureEn}
                onChange={(e) => onUpdate({ applicantSignatureEn: e.target.value })}
                placeholder="..................................."
                className="w-56 h-7 px-2 bg-transparent border-b border-dashed border-white/35 text-center text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>
        </div>

        {/* Points To be Discussed */}
        <div className="space-y-2">
          <div className="text-center text-xs font-extrabold text-[#4BB5A9]">
            Points To be Discussed
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse border border-white/25 text-xs">
              <thead>
                <tr className="bg-[#182220] text-slate-200">
                  <th className="border border-white/25 py-1 px-2 text-left" />
                  {GRADES.map((g) => (
                    <th key={`l-${g}`} className="border border-white/25 py-1 px-1.5 text-center w-9">
                      {g}
                    </th>
                  ))}
                  <th className="border border-white/25 py-1 px-2 text-left" />
                  {GRADES.map((g) => (
                    <th key={`r-${g}`} className="border border-white/25 py-1 px-1.5 text-center w-9">
                      {g}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ['CHARACTER', 'evalCharacter', 'English Language', 'evalEnglish'],
                    ['ATTITUDE', 'evalAttitude', 'Other Language', 'evalOtherLanguage'],
                    ['INTELLIGENCE', 'evalIntelligence', 'General Knowledge', 'evalGeneralKnowledge'],
                    ['PRESENTATION', 'evalPresentation', 'Personality', 'evalPersonality'],
                  ] as const
                ).map(([leftLabel, leftKey, rightLabel, rightKey]) => (
                  <tr key={leftKey}>
                    <td className="border border-white/25 py-1.5 px-2 font-bold text-slate-200">
                      {leftLabel}
                    </td>
                    {GRADES.map((g) => {
                      const active = data[leftKey] === g;
                      return (
                        <td key={`${leftKey}-${g}`} className="border border-white/25 p-0 text-center">
                          <button
                            type="button"
                            disabled={isGuest}
                            onClick={() => toggleGrade(leftKey, g)}
                            className={`w-full h-8 flex items-center justify-center font-bold ${
                              active
                                ? 'bg-[#4BB5A9]/25 text-[#4BB5A9]'
                                : 'text-slate-500 hover:bg-white/5'
                            }`}
                          >
                            {active ? '✓' : ''}
                          </button>
                        </td>
                      );
                    })}
                    <td className="border border-white/25 py-1.5 px-2 font-bold text-slate-200">
                      {rightLabel}
                    </td>
                    {GRADES.map((g) => {
                      const active = data[rightKey] === g;
                      return (
                        <td key={`${rightKey}-${g}`} className="border border-white/25 p-0 text-center">
                          <button
                            type="button"
                            disabled={isGuest}
                            onClick={() => toggleGrade(rightKey, g)}
                            className={`w-full h-8 flex items-center justify-center font-bold ${
                              active
                                ? 'bg-[#4BB5A9]/25 text-[#4BB5A9]'
                                : 'text-slate-500 hover:bg-white/5'
                            }`}
                          >
                            {active ? '✓' : ''}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-[#141D1B] text-[11px] font-bold text-slate-300">
                  <td colSpan={10} className="border border-white/25 py-1 px-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>A- EXCELLENT</span>
                      <span>B- GOOD</span>
                      <span>C- FAIR</span>
                      <span>D- POOR</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Hiring & Approval Section */}
        <div className="pt-2 border-t border-white/10 space-y-2.5 text-xs">
          <div className="font-extrabold text-[#4BB5A9] underline underline-offset-4">
            To be hired as:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Title :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.hireTitle}
                onChange={(e) => onUpdate({ hireTitle: e.target.value })}
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Salary :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.hireSalary}
                onChange={(e) => onUpdate({ hireSalary: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/30 font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">
                Accepted by : Department Head :
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.acceptedByDeptHead}
                onChange={(e) => onUpdate({ acceptedByDeptHead: e.target.value })}
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">HR Manager :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.hrManagerSignature}
                onChange={(e) => onUpdate({ hrManagerSignature: e.target.value })}
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">
                Approved by : General Manager :
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.approvedByGeneralManager}
                onChange={(e) => onUpdate({ approvedByGeneralManager: e.target.value })}
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 whitespace-nowrap">Date :</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.approvalDate}
                onChange={(e) => onUpdate({ approvalDate: normalizeDigits(e.target.value) })}
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/30 font-mono-num text-white focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions: Print + Save + Archive */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (onPrint) {
              onPrint();
            } else {
              window.focus();
              window.print();
            }
          }}
          className="w-full min-h-[48px] px-4 py-3 rounded-full bg-sky-600/20 hover:bg-sky-600/30 border border-sky-400/45 text-sky-200 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4 text-sky-300 shrink-0" />
          <span>طباعة مباشرة</span>
        </button>

        {onSaveArchive && (
          <button
            type="button"
            disabled={isGuest}
            onClick={onSaveArchive}
            className="w-full min-h-[48px] px-4 py-3 rounded-full bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:pointer-events-none text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>حفظ بالتاريخ والساعة</span>
          </button>
        )}

        {onOpenArchive && (
          <button
            type="button"
            onClick={onOpenArchive}
            className="w-full min-h-[48px] px-4 py-3 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Archive className="w-4 h-4 text-amber-300 shrink-0" />
            <span>الأرشيف</span>
            <span className="font-mono-num px-2 py-0.5 rounded-full bg-amber-400/20 text-xs text-amber-200">
              {archiveCount}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Clean 2-page Black & White A4 printable replica matching IMG_0667f95c.jpg.
 */
export function EmployeeProfilePrintSheet({
  data,
  displayDate,
}: {
  data: EmployeeProfileData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDateEn = data.dateEn.trim() || displayDate || todayAutoDate;
  const topDateAr = data.dateAr.trim() || displayDate || todayAutoDate;
  const CheckBox = ({ checked }: { checked: boolean }) => (
    <span className="inline-flex items-center justify-center w-3.5 h-3.5 border border-black text-[9px] font-bold align-middle mx-1">
      {checked ? '✓' : ''}
    </span>
  );

  return (
    <div dir="ltr" className="w-full max-w-[820px] mx-auto bg-white text-black font-sans text-[11px] leading-snug">
      {/* ==================== PRINT PAGE 1 ==================== */}
      <div className="p-4 break-after-page">
        {/* Top Logos + Title */}
        <div dir="rtl" className="grid grid-cols-3 items-center gap-3 mb-3">
          <div className="flex justify-start">
            <img
              src={ESTABLISHMENT_LOGO_URL}
              alt="شعار مؤسسة طارق المطرفي"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain"
            />
          </div>
          <div className="text-center">
            <div className="text-base font-extrabold">طلب استخدام</div>
            <div className="text-xs font-extrabold tracking-wide">APPLICATION FOR EMPLOYMENT</div>
            <div className="text-[10px]">
              ( please answer each question clearly ) ( الرجاء إجابة كل سؤال كامل وبوضوح )
            </div>
          </div>
          <div className="flex justify-end">
            <img
              src={SEBAL_LOGO_URL}
              alt="شعار فندق سبال بلس"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain"
            />
          </div>
        </div>

        {/* Two-Column Table */}
        <table className="w-full border-collapse border border-black table-fixed mb-3">
          <colgroup>
            <col className="w-1/2" />
            <col className="w-1/2" />
          </colgroup>
          <tbody>
            <tr>
              {/* English Left */}
              <td className="border border-black p-2.5 align-top space-y-1.5">
                <div className="flex gap-1">
                  <span className="font-bold">Date:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1 font-mono-num">{topDateEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Position applied for :</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.positionAppliedEn}</span>
                </div>
                <div className="font-extrabold underline pt-0.5">1 – Particulars of candidate</div>
                <div className="flex gap-1">
                  <span className="font-bold">Name:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.nameEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Date of birth:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.dobEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Place of birth:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.pobEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Gender : Male / female:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.genderEn}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold">Nationality:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.nationalityEn}</span>
                  <span className="font-bold">Religion :</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.religionEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">ID card no:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1 font-mono-num">{data.idCardNoEn}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold">Passport no:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1 font-mono-num">{data.passportNoEn}</span>
                  <span className="font-bold">Date of issued:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.passportIssuedEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Valid until:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.passportValidEn}</span>
                </div>
                <div>
                  <div className="font-bold">Marital Status ( Single / Married / Widow / Divorced )</div>
                  <div className="flex items-center gap-3 pt-0.5">
                    <span>Single<CheckBox checked={data.maritalStatusEn === 'single'} /></span>
                    <span>Married<CheckBox checked={data.maritalStatusEn === 'married'} /></span>
                    <span>Widow<CheckBox checked={data.maritalStatusEn === 'widow'} /></span>
                    <span>Divorced<CheckBox checked={data.maritalStatusEn === 'divorced'} /></span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Present Address:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.presentAddressEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Tele. No:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1 font-mono-num">{data.teleNoEn}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Family members at the hotel:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.familyAtHotelEn}</span>
                </div>
                <div className="font-bold">In case of emergency contact :</div>
                <div className="pl-3 space-y-1">
                  <div className="flex gap-1">
                    <span className="font-bold">Name:</span>
                    <span className="flex-1 border-b border-dotted border-black px-1">{data.emergencyNameEn}</span>
                  </div>
                  <div className="flex gap-1">
                    <span className="font-bold">Address:</span>
                    <span className="flex-1 border-b border-dotted border-black px-1">{data.emergencyAddressEn}</span>
                  </div>
                  <div className="flex gap-1">
                    <span className="font-bold">Tele. no:</span>
                    <span className="flex-1 border-b border-dotted border-black px-1 font-mono-num">{data.emergencyTeleEn}</span>
                  </div>
                </div>
                <div>
                  <div className="font-bold">Status of Military Service :</div>
                  <div className="flex items-center gap-3 pt-0.5">
                    <span>Exempted<CheckBox checked={data.militaryStatusEn === 'exempted'} /></span>
                    <span>Exception<CheckBox checked={data.militaryStatusEn === 'exception'} /></span>
                    <span>Temporary<CheckBox checked={data.militaryStatusEn === 'temporary'} /></span>
                  </div>
                </div>
              </td>

              {/* Arabic Right */}
              <td dir="rtl" className="border border-black p-2.5 align-top space-y-1.5 text-right">
                <div className="flex gap-1">
                  <span className="font-bold">التاريخ :</span>
                  <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{topDateAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">الوظيفة المتقدم لها :</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.positionAppliedAr}</span>
                </div>
                <div className="font-extrabold underline pt-0.5">1 – بيان المتقدم</div>
                <div className="flex gap-1">
                  <span className="font-bold">الأسم:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.nameAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">تاريخ الميلاد :</span>
                  <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{data.dobAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">مكان الميلاد :</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.pobAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">النوع : ذكر / أنثى :</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.genderAr}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold">الجنسية :</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.nationalityAr}</span>
                  <span className="font-bold">الديانة :</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.religionAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">رقم البطاقة:</span>
                  <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{data.idCardNoAr}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold">رقم جواز السفر:</span>
                  <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{data.passportNoAr}</span>
                  <span className="font-bold">تاريخ صدوره:</span>
                  <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{data.passportIssuedAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">تاريخ إنتهائه:</span>
                  <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{data.passportValidAr}</span>
                </div>
                <div>
                  <div className="font-bold">الحالة الإجتماعية : أعزب · متزوج · أرمل · مطلق · منفصل</div>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span>أعزب<CheckBox checked={data.maritalStatusAr === 'single'} /></span>
                    <span>متزوج<CheckBox checked={data.maritalStatusAr === 'married'} /></span>
                    <span>أرمل<CheckBox checked={data.maritalStatusAr === 'widow'} /></span>
                    <span>مطلق<CheckBox checked={data.maritalStatusAr === 'divorced'} /></span>
                    <span>منفصل<CheckBox checked={data.maritalStatusAr === 'separated'} /></span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">العنوان الدائم:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.presentAddressAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">رقم التليفون:</span>
                  <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{data.teleNoAr}</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">أفراد الأسرة العاملين بالفندق:</span>
                  <span className="flex-1 border-b border-dotted border-black px-1">{data.familyAtHotelAr}</span>
                </div>
                <div className="font-bold">في حالة الطوارىء يرجى الاتصال بـ</div>
                <div className="pr-3 space-y-1">
                  <div className="flex gap-1">
                    <span className="font-bold">الأسم:</span>
                    <span className="flex-1 border-b border-dotted border-black px-1">{data.emergencyNameAr}</span>
                  </div>
                  <div className="flex gap-1">
                    <span className="font-bold">العنوان:</span>
                    <span className="flex-1 border-b border-dotted border-black px-1">{data.emergencyAddressAr}</span>
                  </div>
                  <div className="flex gap-1">
                    <span className="font-bold">رقم تليفون:</span>
                    <span dir="ltr" className="flex-1 border-b border-dotted border-black px-1 text-right font-mono-num">{data.emergencyTeleAr}</span>
                  </div>
                </div>
                <div>
                  <div className="font-bold">الموقف من التجنيد:</div>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span>أدى الخدمة<CheckBox checked={data.militaryStatusAr === 'completed'} /></span>
                    <span>لم يصبه الدور<CheckBox checked={data.militaryStatusAr === 'notCalled'} /></span>
                    <span>إعفاء نهائي<CheckBox checked={data.militaryStatusAr === 'finalExempt'} /></span>
                    <span>إعفاء مؤقت<CheckBox checked={data.militaryStatusAr === 'tempExempt'} /></span>
                    <span>({data.militaryTempUntil || '.... / 20'})</span>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Education Section */}
        <div className="flex justify-between font-bold mb-1">
          <span className="underline">Education</span>
          <span dir="rtl" className="underline">التعليم</span>
        </div>
        <table className="w-full border-collapse border border-black mb-2">
          <thead>
            <tr>
              <th className="border border-black py-1 px-2 text-left">
                University / School <span className="float-right">أسم المدرسة / الكلية</span>
              </th>
              <th colSpan={2} className="border border-black py-1 px-2 text-center w-36">
                Year Attended · سنوات الحضور
              </th>
              <th className="border border-black py-1 px-2 text-left w-44">
                Diploma <span className="float-right">الشهادة العلمية</span>
              </th>
            </tr>
            <tr>
              <th className="border border-black py-0.5 px-2" />
              <th className="border border-black py-0.5 px-2 text-center">From / من</th>
              <th className="border border-black py-0.5 px-2 text-center">TO / الى</th>
              <th className="border border-black py-0.5 px-2" />
            </tr>
          </thead>
          <tbody>
            {data.educationRows.map((r, i) => (
              <tr key={i}>
                <td className="border border-black py-1.5 px-2">{r.school || '\u00A0'}</td>
                <td className="border border-black py-1.5 px-2 text-center font-mono-num">{r.fromYear || '\u00A0'}</td>
                <td className="border border-black py-1.5 px-2 text-center font-mono-num">{r.toYear || '\u00A0'}</td>
                <td className="border border-black py-1.5 px-2">{r.diploma || '\u00A0'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border border-black p-2 grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex gap-1">
              <span className="font-bold">Computer Skill :</span>
              <span className="flex-1 border-b border-dotted border-black">{data.computerSkillEn}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">What are your hobbies :</span>
              <span className="flex-1 border-b border-dotted border-black">{data.hobbiesEn}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">Most Qualified work :</span>
              <span className="flex-1 border-b border-dotted border-black">{data.qualifiedWorkEn}</span>
            </div>
          </div>
          <div dir="rtl" className="space-y-1 text-right">
            <div className="flex gap-1">
              <span className="font-bold">خبراتك بالحاسب الآلي :</span>
              <span className="flex-1 border-b border-dotted border-black">{data.computerSkillAr}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">ما هي هواياتك :</span>
              <span className="flex-1 border-b border-dotted border-black">{data.hobbiesAr}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">العمل الأكثر كفاءة فيه :</span>
              <span className="flex-1 border-b border-dotted border-black">{data.qualifiedWorkAr}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== PRINT PAGE 2 ==================== */}
      <div className="p-4 space-y-3">
        {/* QUALIFICATIONS RECORD */}
        <div>
          <div className="flex justify-between font-bold mb-1">
            <span>QUALIFICATIONS RECORD</span>
            <span dir="rtl">معرفة اللغات الأجنبية :</span>
          </div>
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr>
                <th rowSpan={2} className="border border-black py-1 px-2 text-center w-32">
                  <div>اللغات</div>
                  <div>LANGUAGES</div>
                </th>
                <th colSpan={4} className="border border-black py-0.5 px-1 text-center">SPOKEN · التحدث</th>
                <th colSpan={4} className="border border-black py-0.5 px-1 text-center">WRITTEN · كتابة</th>
                <th colSpan={4} className="border border-black py-0.5 px-1 text-center">UNDERSTOOD · قراءة</th>
              </tr>
              <tr>
                {[0, 1, 2].flatMap((gi) =>
                  GRADES.map((g) => (
                    <th key={`p-${gi}-${g}`} className="border border-black py-0.5 text-center w-7">{g}</th>
                  ))
                )}
              </tr>
            </thead>
            <tbody>
              {data.languageRows.map((r, i) => (
                <tr key={i}>
                  <td className="border border-black py-1.5 px-2">{r.language || '\u00A0'}</td>
                  {(['spoken', 'written', 'understood'] as const).flatMap((k) =>
                    GRADES.map((g) => (
                      <td key={`${k}-${g}`} className="border border-black py-1.5 text-center font-bold">
                        {r[k] === g ? '✓' : ''}
                      </td>
                    ))
                  )}
                </tr>
              ))}
              <tr>
                <td colSpan={13} className="border border-black py-0.5 px-3 font-bold">
                  <div className="flex justify-between">
                    <span>A- EXCELLENT</span>
                    <span>B- GOOD</span>
                    <span>C- FAIR</span>
                    <span>D- POOR</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* GENERAL INFORMATION */}
        <div>
          <div className="flex justify-between font-bold mb-1">
            <span>GENERAL INFORMATION</span>
            <span dir="rtl">معلومات عامة :</span>
          </div>
          <table className="w-full border-collapse border border-black table-fixed">
            <tbody>
              <tr>
                <td className="border border-black p-1.5">
                  Are you working ? &nbsp; Yes <CheckBox checked={data.currentlyWorking === 'yes'} /> &nbsp; No <CheckBox checked={data.currentlyWorking === 'no'} />
                </td>
                <td dir="rtl" className="border border-black p-1.5 text-right">
                  هل أنت تعمل الآن ؟ &nbsp; نعم <CheckBox checked={data.currentlyWorking === 'yes'} /> &nbsp; لا <CheckBox checked={data.currentlyWorking === 'no'} />
                </td>
              </tr>
              <tr>
                <td className="border border-black p-1.5">
                  <div className="font-bold">Name and Location of previous / present Employer .</div>
                  <div>{data.prevEmployerEn || '\u00A0'}</div>
                </td>
                <td dir="rtl" className="border border-black p-1.5 text-right">
                  <div className="font-bold">أسم ومكان جهة العمل التي تعمل بها حالياً / سابقاً</div>
                  <div>{data.prevEmployerAr || '\u00A0'}</div>
                </td>
              </tr>
              <tr>
                <td className="border border-black p-1.5">
                  <span className="font-bold">Position :</span> {data.prevPositionEn} &nbsp;|&nbsp; <span className="font-bold">Present Salary :</span> {data.presentSalaryEn}
                </td>
                <td dir="rtl" className="border border-black p-1.5 text-right">
                  <span className="font-bold">الوظيفة :</span> {data.prevPositionAr} &nbsp;|&nbsp; <span className="font-bold">الأجر :</span> {data.presentSalaryAr}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-1.5">
                  <span className="font-bold">Why do you wish to change :</span> {data.reasonToChangeEn}
                </td>
                <td dir="rtl" className="border border-black p-1.5 text-right">
                  <span className="font-bold">ما هو سبب طلبك تغيير وظيفتك :</span> {data.reasonToChangeAr}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Employment Record */}
        <div>
          <div className="flex justify-between font-bold mb-1">
            <span>Employment Record :</span>
            <span dir="rtl">سجل الوظائف متضمنة فترات التدريب أدناه بادئاً بالوظيفة الأخيرة ومراعياً الدقة :</span>
          </div>
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr>
                <th rowSpan={2} className="border border-black py-1 px-1 text-center">سبب ترك الخدمة / Reason for Leaving</th>
                <th colSpan={2} className="border border-black py-0.5 px-1 text-center">Employed · تاريخ التعيين</th>
                <th rowSpan={2} className="border border-black py-1 px-1 text-center w-20">الراتب / Gross Salary</th>
                <th rowSpan={2} className="border border-black py-1 px-1 text-center w-24">الوظيفة / Position</th>
                <th rowSpan={2} className="border border-black py-1 px-1 text-center">أسم وعنوان العمل / Employer</th>
              </tr>
              <tr>
                <th className="border border-black py-0.5 px-1 text-center w-16">From من</th>
                <th className="border border-black py-0.5 px-1 text-center w-16">To الى</th>
              </tr>
            </thead>
            <tbody>
              {data.employmentRows.map((r, i) => (
                <tr key={i}>
                  <td className="border border-black py-1.5 px-1.5">{r.reasonForLeaving || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-1 text-center font-mono-num">{r.fromDate || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-1 text-center font-mono-num">{r.toDate || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-1 text-center font-mono-num">{r.grossSalary || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-1.5">{r.position || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-1.5">{r.employerNameAddress || '\u00A0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Personal Reference */}
        <div>
          <div className="flex justify-between font-bold mb-1">
            <span>Personal Reference list 2 Person .do not list relative</span>
            <span dir="rtl">أسماء أشخاص يمكن الرجوع إليهم : ( أذكر أثنين لا يكونا أقرباء أو أصحاب عمل )</span>
          </div>
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr>
                <th className="border border-black py-1 px-2 text-center">Name · أسم</th>
                <th className="border border-black py-1 px-2 text-center">Position · الوظيفة</th>
                <th className="border border-black py-1 px-2 text-center">Address · العنوان</th>
                <th className="border border-black py-1 px-2 text-center w-32">Tele No. · رقم تليفون</th>
              </tr>
            </thead>
            <tbody>
              {data.referenceRows.map((r, i) => (
                <tr key={i}>
                  <td className="border border-black py-1.5 px-2">{r.name || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-2">{r.position || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-2">{r.address || '\u00A0'}</td>
                  <td className="border border-black py-1.5 px-2 text-center font-mono-num">{r.teleNo || '\u00A0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Declarations */}
        <div className="space-y-1.5 text-[10px]">
          <div dir="rtl" className="text-right">
            <p>
              أقر أنا الموقع أدناه بأن أعمل في فندق سبال بلس تحت فترة الإختبار لمدة تسعون يوماً ، وأعترف بأن كل المعلومات التي أعطيتها صحيحة وللفندق الحق بإبطال العقد إذا كانت هذه المعلومات خاطئة أو غير صحيحة ، وأنني تحت أمر الإدارة لإجراء أي فحوصات طبية تطلب مني في أي وقت تشاء .
            </p>
            <div className="pt-0.5">
              <span className="font-bold">التوقيع : </span>
              <span>{data.applicantSignatureAr}</span>
            </div>
          </div>
          <div>
            <p>
              I understand that I am Employed at Sebal Plus Hotel Subject to a trial period of 90 days &amp; I certify that the statements made by me are complete, correct and true to the best of my knowledge.
              I understand that any misinterpretation or material on personal history from or other document requested by Sebal Plus Hotel will lead to a liable termination or dismissal of a staff member &amp; I am ready at any time to undergo a medical examination.
            </p>
            <div className="pt-0.5">
              <span className="font-bold">Signature : </span>
              <span>{data.applicantSignatureEn}</span>
            </div>
          </div>
        </div>

        {/* Points To be Discussed */}
        <div>
          <div className="text-center font-bold mb-1">Points To be Discussed</div>
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr>
                <th className="border border-black py-0.5 px-2" />
                {GRADES.map((g) => <th key={`pl-${g}`} className="border border-black py-0.5 w-7 text-center">{g}</th>)}
                <th className="border border-black py-0.5 px-2" />
                {GRADES.map((g) => <th key={`pr-${g}`} className="border border-black py-0.5 w-7 text-center">{g}</th>)}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ['CHARACTER', 'evalCharacter', 'English Language', 'evalEnglish'],
                  ['ATTITUDE', 'evalAttitude', 'Other Language', 'evalOtherLanguage'],
                  ['INTELLIGENCE', 'evalIntelligence', 'General Knowledge', 'evalGeneralKnowledge'],
                  ['PRESENTATION', 'evalPresentation', 'Personality', 'evalPersonality'],
                ] as const
              ).map(([lLabel, lKey, rLabel, rKey]) => (
                <tr key={lKey}>
                  <td className="border border-black py-1 px-2 font-bold">{lLabel}</td>
                  {GRADES.map((g) => (
                    <td key={`${lKey}-${g}`} className="border border-black py-1 text-center font-bold">
                      {data[lKey] === g ? '✓' : ''}
                    </td>
                  ))}
                  <td className="border border-black py-1 px-2 font-bold">{rLabel}</td>
                  {GRADES.map((g) => (
                    <td key={`${rKey}-${g}`} className="border border-black py-1 text-center font-bold">
                      {data[rKey] === g ? '✓' : ''}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td colSpan={10} className="border border-black py-0.5 px-3 font-bold">
                  <div className="flex justify-between">
                    <span>A- EXCELLENT</span>
                    <span>B- GOOD</span>
                    <span>C- FAIR</span>
                    <span>D- POOR</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bottom Approval Lines */}
        <div className="pt-1 space-y-1.5">
          <div className="font-bold underline">To be hired as:</div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-1.5">
            <div className="flex gap-1">
              <span className="font-bold">Title :</span>
              <span className="flex-1 border-b border-dotted border-black px-1">{data.hireTitle}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">Salary :</span>
              <span className="flex-1 border-b border-dotted border-black px-1 font-mono-num">{data.hireSalary}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">Accepted by : Department Head :</span>
              <span className="flex-1 border-b border-dotted border-black px-1">{data.acceptedByDeptHead}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">HR Manager :</span>
              <span className="flex-1 border-b border-dotted border-black px-1">{data.hrManagerSignature}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">Approved by : General Manager :</span>
              <span className="flex-1 border-b border-dotted border-black px-1">{data.approvedByGeneralManager}</span>
            </div>
            <div className="flex gap-1">
              <span className="font-bold">Date :</span>
              <span className="flex-1 border-b border-dotted border-black px-1 font-mono-num">{data.approvalDate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
