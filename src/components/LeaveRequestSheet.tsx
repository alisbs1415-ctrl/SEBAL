import { useEffect, useState } from 'react';
import { Archive, Printer, Save, Trash2 } from 'lucide-react';
import type { LeaveRequestData, LeaveType } from '../types/hotel';
import { SEBAL_LOGO_URL, getTodayLeaveDate, normalizeDigits } from '../utils/roomHelpers';

interface LeaveRequestSheetProps {
  leaveRequest: LeaveRequestData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<LeaveRequestData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

const MAIN_LEAVE_OPTIONS: ReadonlyArray<{
  key: Exclude<LeaveType, 'other' | ''>;
  ar: string;
  en: string;
}> = [
  { key: 'annual', ar: 'سنوية', en: 'Annual leave' },
  { key: 'emergency', ar: 'طارئة', en: 'Emergency' },
  { key: 'sick', ar: 'مرضية', en: 'Sick leave' },
  { key: 'unpaid', ar: 'بدون راتب', en: 'Without pay' },
];

function useTodayLeaveDateString(): string {
  const [today, setToday] = useState(() => getTodayLeaveDate());

  useEffect(() => {
    const refresh = () => {
      const next = getTodayLeaveDate();
      setToday((prev) => (prev === next ? prev : next));
    };

    refresh();
    const intervalId = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}

export function LeaveRequestSheet({
  leaveRequest,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: LeaveRequestSheetProps) {
  const todayAutoDate = useTodayLeaveDateString();
  const [logoError, setLogoError] = useState(false);
  const displayTopDate = leaveRequest.requestDate.trim() || todayAutoDate;

  const hasAnyContent = Boolean(
    leaveRequest.applicantName.trim() ||
      leaveRequest.jobTitle.trim() ||
      leaveRequest.department.trim() ||
      leaveRequest.telExt.trim() ||
      leaveRequest.startDate.trim() ||
      leaveRequest.endDate.trim() ||
      leaveRequest.vacationDays.trim() ||
      leaveRequest.leaveType ||
      leaveRequest.otherReason.trim() ||
      leaveRequest.employeeSignature.trim() ||
      leaveRequest.employeeSignDate.trim() ||
      leaveRequest.managerOpinion.trim() ||
      leaveRequest.managerName.trim() ||
      leaveRequest.managerJobTitle.trim() ||
      leaveRequest.directManagerSignature.trim() ||
      leaveRequest.directManagerDate.trim() ||
      leaveRequest.adminManagerSignature.trim() ||
      leaveRequest.adminManagerDate.trim()
  );

  const toggleLeaveType = (type: Exclude<LeaveType, ''>) => {
    if (isGuest) return;
    onUpdate({ leaveType: leaveRequest.leaveType === type ? '' : type });
  };

  return (
    <div className="space-y-3.5">
      {/* Clear button matching Vault / Accounts tabs */}
      <button
        type="button"
        onClick={onRequestClear}
        disabled={!hasAnyContent || isGuest}
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors print:hidden"
      >
        <Trash2 className="w-4 h-4 text-rose-400" />
        <span>مسح نموذج طلب الإجازة</span>
      </button>

      {/* Main RTL Form Card matching reference layout */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-6 space-y-5"
      >
        {/* Top Title + Sebal Plus Logo (Right) + Auto Date (Left) */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 pt-1 pb-1">
          <div className="shrink-0 rounded-xl bg-white px-2.5 py-1 shadow-sm border border-white/20">
            {!logoError ? (
              <img
                src={SEBAL_LOGO_URL}
                alt="شعار فندق سبال بلس"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-10 sm:h-12 w-auto object-contain"
              />
            ) : (
              <span className="text-xs font-extrabold tracking-widest text-amber-800">SEBAL</span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">طلب إجازة</h2>
          <div>
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={displayTopDate}
              onChange={(e) => onUpdate({ requestDate: normalizeDigits(e.target.value) })}
              aria-label="تاريخ النموذج"
              className="w-28 bg-transparent text-left font-mono-num text-base font-bold text-rose-400 focus:outline-none focus:bg-white/5 rounded px-1.5 py-0.5 border border-transparent focus:border-white/20"
            />
          </div>
        </div>

        {/* Header Date Strip + Applicant Name Box matching reference image */}
        <div className="space-y-2.5">
          {/* التاريخ row */}
          <div className="grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
            <div className="col-span-3 sm:col-span-2 bg-[#2C2A21] border-l border-dashed border-white/25 px-3 py-2 text-xs sm:text-sm font-bold text-slate-200 flex items-center justify-center">
              التاريخ
            </div>
            <div className="col-span-9 sm:col-span-10 grid grid-cols-3 divide-x divide-x-reverse divide-dashed divide-white/15">
              <div className="h-9" />
              <div className="h-9" />
              <div className="h-9" />
            </div>
          </div>

          {/* اسم مقدم الطلب box */}
          <div className="max-w-2xl mx-auto border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
            <div className="bg-[#2C2A21]/80 border-b border-dashed border-white/20 py-1 px-3 text-center text-xs font-bold text-slate-300">
              اسم مقدم الطلب
            </div>
            <input
              type="text"
              readOnly={isGuest}
              value={leaveRequest.applicantName}
              onChange={(e) => onUpdate({ applicantName: e.target.value })}
              placeholder="اكتب اسم مقدم الطلب..."
              aria-label="اسم مقدم الطلب"
              className="w-full h-11 px-3 bg-transparent text-center text-sm sm:text-base font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
            />
          </div>
        </div>

        {/* Main Bilingual Leave Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-center table-fixed border border-white/25">
            <colgroup>
              <col className="w-[21%]" />
              <col className="w-[31%]" />
              <col className="w-[21%]" />
              <col className="w-[27%]" />
            </colgroup>

            <tbody>
              {/* Row 1: المسمى الوظيفي / Job Title */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>المسمى الوظيفي</div>
                  <div className="text-[11px] font-semibold text-slate-400">Job Title</div>
                </td>
                <td colSpan={3} className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={leaveRequest.jobTitle}
                    onChange={(e) => onUpdate({ jobTitle: e.target.value })}
                    placeholder="مثال: أمن وسلامة"
                    aria-label="المسمى الوظيفي"
                    className="w-full h-12 px-3 bg-transparent text-center text-sm sm:text-base font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                  />
                </td>
              </tr>

              {/* Row 2: الإدارة / Department | رقم الهاتف / تحويلة / Tel/Ext */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>الإدارة</div>
                  <div className="text-[11px] font-semibold text-slate-400">Department</div>
                </td>
                <td className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={leaveRequest.department}
                    onChange={(e) => onUpdate({ department: e.target.value })}
                    placeholder="الإدارة"
                    aria-label="الإدارة"
                    className="w-full h-12 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                  />
                </td>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>رقم الهاتف/ تحويلة</div>
                  <div className="text-[11px] font-semibold text-slate-400">Tel/Ext</div>
                </td>
                <td className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    dir="ltr"
                    readOnly={isGuest}
                    value={leaveRequest.telExt}
                    onChange={(e) => onUpdate({ telExt: normalizeDigits(e.target.value) })}
                    placeholder="رقم الهاتف / التحويلة"
                    aria-label="رقم الهاتف أو التحويلة"
                    className="w-full h-12 px-3 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:font-sans placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                  />
                </td>
              </tr>

              {/* Row 3: تاريخ بدء الإجازة | تاريخ انتهاء الإجازة */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>تاريخ بدء الإجازة</div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    Vacation Starting Date
                  </div>
                </td>
                <td className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    dir="ltr"
                    readOnly={isGuest}
                    value={leaveRequest.startDate}
                    onChange={(e) => onUpdate({ startDate: normalizeDigits(e.target.value) })}
                    placeholder="2026/7/9"
                    aria-label="تاريخ بدء الإجازة"
                    className="w-full h-14 px-3 bg-transparent text-center font-mono-num text-sm sm:text-base font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                  />
                </td>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>تاريخ انتهاء الإجازة</div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    Vacation Ending Date
                  </div>
                </td>
                <td className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    dir="ltr"
                    readOnly={isGuest}
                    value={leaveRequest.endDate}
                    onChange={(e) => onUpdate({ endDate: normalizeDigits(e.target.value) })}
                    placeholder="2026/7/30"
                    aria-label="تاريخ انتهاء الإجازة"
                    className="w-full h-14 px-3 bg-transparent text-center font-mono-num text-sm sm:text-base font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                  />
                </td>
              </tr>

              {/* Row 4: عدد الأيام / Vacation Days */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>عدد الأيام</div>
                  <div className="text-[11px] font-semibold text-slate-400">Vacation Days</div>
                </td>
                <td colSpan={3} className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    readOnly={isGuest}
                    value={leaveRequest.vacationDays}
                    onChange={(e) => onUpdate({ vacationDays: normalizeDigits(e.target.value) })}
                    placeholder="0"
                    aria-label="عدد الأيام"
                    className="w-full h-11 px-3 bg-transparent text-center font-mono-num text-base font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                  />
                </td>
              </tr>

              {/* Row 5a: نوع الإجازة (4 checkboxes) */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-3 px-2.5 text-xs sm:text-sm font-bold text-slate-200">
                  نوع الإجازة
                </td>
                <td colSpan={3} className="border border-white/25 bg-[#121817] p-0">
                  <div className="grid grid-cols-4 divide-x divide-x-reverse divide-white/15">
                    {MAIN_LEAVE_OPTIONS.map((opt) => {
                      const checked = leaveRequest.leaveType === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={isGuest}
                          onClick={() => toggleLeaveType(opt.key)}
                          aria-pressed={checked}
                          className={`py-2.5 px-2 flex items-center justify-center gap-2 transition-colors ${
                            checked
                              ? 'bg-[#4BB5A9]/15 text-white'
                              : 'hover:bg-white/[0.03] text-slate-200'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-sm border flex items-center justify-center text-[11px] font-bold shrink-0 ${
                              checked
                                ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                                : 'border-slate-400 bg-transparent text-transparent'
                            }`}
                          >
                            ✓
                          </span>
                          <span className="leading-tight text-center">
                            <span className="block text-xs sm:text-sm font-bold">{opt.ar}</span>
                            <span className="block text-[11px] text-slate-400 font-medium">
                              {opt.en}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </td>
              </tr>

              {/* Row 5b: Vacation Type | لأسباب أخرى (حددها) + reason input */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-2.5 px-2.5 text-xs font-bold text-slate-300">
                  Vacation Type
                </td>
                <td colSpan={3} className="border border-white/25 bg-[#121817] p-0">
                  <div className="flex items-stretch">
                    <button
                      type="button"
                      disabled={isGuest}
                      onClick={() => toggleLeaveType('other')}
                      aria-pressed={leaveRequest.leaveType === 'other'}
                      className={`px-3 py-2.5 border-l border-white/15 flex items-center gap-2 shrink-0 text-xs sm:text-sm font-bold transition-colors ${
                        leaveRequest.leaveType === 'other'
                          ? 'bg-[#4BB5A9]/15 text-white'
                          : 'text-slate-200 hover:bg-white/[0.03]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-sm border flex items-center justify-center text-[11px] font-bold shrink-0 ${
                          leaveRequest.leaveType === 'other'
                            ? 'bg-[#4BB5A9] border-[#4BB5A9] text-[#0B1211]'
                            : 'border-slate-400 bg-transparent text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>لأسباب أخرى (حددها)</span>
                    </button>
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={leaveRequest.otherReason}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdate({
                          otherReason: val,
                          ...(val.trim() && leaveRequest.leaveType !== 'other'
                            ? { leaveType: 'other' }
                            : {}),
                        });
                      }}
                      placeholder="مثال: بدل إجازة العيد"
                      aria-label="تفاصيل أسباب أخرى"
                      className="flex-1 h-11 px-3 bg-transparent text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Employee Signature Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-8 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
            <div className="col-span-5 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-3 py-2 text-center text-xs font-bold text-slate-200 leading-snug">
              <div>توقيع الموظف</div>
              <div className="text-[11px] text-slate-400">Employee&apos;s Signature</div>
            </div>
            <input
              type="text"
              readOnly={isGuest}
              value={leaveRequest.employeeSignature}
              onChange={(e) => onUpdate({ employeeSignature: e.target.value })}
              placeholder="التوقيع"
              aria-label="توقيع الموظف"
              className="col-span-7 h-full min-h-[44px] px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
            />
          </div>

          <div className="sm:col-span-4 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
            <div className="col-span-4 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-2 py-2 text-center text-xs font-bold text-slate-200 leading-snug">
              <div>التاريخ</div>
              <div className="text-[11px] text-slate-400">Date</div>
            </div>
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={leaveRequest.employeeSignDate}
              onChange={(e) => onUpdate({ employeeSignDate: normalizeDigits(e.target.value) })}
              placeholder="/  /"
              aria-label="تاريخ توقيع الموظف"
              className="col-span-8 h-full min-h-[44px] px-2 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
            />
          </div>
        </div>

        {/* Direct Manager Opinion Box */}
        <div className="border border-white/25 rounded-xl overflow-hidden bg-[#121817]">
          <div className="bg-[#1B2322] border-b border-white/20 px-4 py-2 text-right text-xs sm:text-sm font-bold text-slate-200">
            رأي المدير المباشر
          </div>
          <div className="relative px-3 py-2">
            <textarea
              rows={4}
              readOnly={isGuest}
              value={leaveRequest.managerOpinion}
              onChange={(e) => onUpdate({ managerOpinion: e.target.value })}
              placeholder="اكتب رأي المدير المباشر..."
              aria-label="رأي المدير المباشر"
              className="w-full bg-transparent text-sm leading-8 text-white placeholder:text-slate-600 focus:outline-none resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 border-t border-white/25">
            <div className="sm:col-span-6 grid grid-cols-12 border-b sm:border-b-0 sm:border-l border-white/20">
              <div className="col-span-3 bg-[#1B2322] border-l border-white/20 px-2 py-2 text-center text-xs font-bold text-slate-200 flex items-center justify-center">
                الاسم
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={leaveRequest.managerName}
                onChange={(e) => onUpdate({ managerName: e.target.value })}
                placeholder="اسم المدير"
                aria-label="اسم المدير المباشر"
                className="col-span-9 h-10 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>

            <div className="sm:col-span-6 grid grid-cols-12">
              <div className="col-span-4 bg-[#1B2322] border-l border-white/20 px-2 py-2 text-center text-xs font-bold text-slate-200 flex items-center justify-center">
                المسمى الوظيفي
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={leaveRequest.managerJobTitle}
                onChange={(e) => onUpdate({ managerJobTitle: e.target.value })}
                placeholder="المسمى الوظيفي"
                aria-label="المسمى الوظيفي للمدير المباشر"
                className="col-span-8 h-10 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>
          </div>
        </div>

        {/* Bottom Approval Signature Rows */}
        <div className="space-y-2.5">
          {/* Direct Manager Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
              <div className="col-span-5 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-3 py-2 text-center text-xs font-bold text-slate-200 flex items-center justify-center">
                توقيع المدير المباشر
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={leaveRequest.directManagerSignature}
                onChange={(e) => onUpdate({ directManagerSignature: e.target.value })}
                placeholder="التوقيع"
                aria-label="توقيع المدير المباشر"
                className="col-span-7 h-11 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>

            <div className="sm:col-span-4 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
              <div className="col-span-4 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-2 py-2 text-center text-xs font-bold text-slate-200 leading-snug">
                <div>التاريخ</div>
                <div className="text-[11px] text-slate-400">Date</div>
              </div>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={leaveRequest.directManagerDate}
                onChange={(e) => onUpdate({ directManagerDate: normalizeDigits(e.target.value) })}
                placeholder="/  /"
                aria-label="تاريخ توقيع المدير المباشر"
                className="col-span-8 h-11 px-2 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>
          </div>

          {/* Admin Manager Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
              <div className="col-span-5 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-3 py-2 text-center text-xs font-bold text-slate-200 flex items-center justify-center">
                توقيع مدير الإدارة
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={leaveRequest.adminManagerSignature}
                onChange={(e) => onUpdate({ adminManagerSignature: e.target.value })}
                placeholder="التوقيع"
                aria-label="توقيع مدير الإدارة"
                className="col-span-7 h-11 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>

            <div className="sm:col-span-4 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
              <div className="col-span-4 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-2 py-2 text-center text-xs font-bold text-slate-200 flex items-center justify-center">
                التاريخ
              </div>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={leaveRequest.adminManagerDate}
                onChange={(e) => onUpdate({ adminManagerDate: normalizeDigits(e.target.value) })}
                placeholder="/  /"
                aria-label="تاريخ توقيع مدير الإدارة"
                className="col-span-8 h-11 px-2 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions: Direct Print + Save + Archive */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 print:hidden">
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
            onClick={onSaveArchive}
            disabled={isGuest}
            className="w-full min-h-[48px] px-4 py-3 rounded-full bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-50 disabled:pointer-events-none border border-emerald-400/45 text-emerald-200 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>حفظ في الأرشيف</span>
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
 * Clean black-and-white A4 printable Leave Request replica matching the reference document image.
 */
export function LeaveRequestPrintSheet({ leaveRequest }: { leaveRequest: LeaveRequestData }) {
  const todayAutoDate = useTodayLeaveDateString();
  const topDate = leaveRequest.requestDate.trim() || todayAutoDate;

  const opinionLines = leaveRequest.managerOpinion.trim()
    ? leaveRequest.managerOpinion.split(/\r?\n/).slice(0, 4)
    : [];

  return (
    <div dir="rtl" className="w-full max-w-[780px] mx-auto bg-white text-black p-4 font-sans">
      {/* Top Header: Logo right, Title center, Date left */}
      <div className="flex items-center justify-between gap-4 mb-3 pt-1">
        <div className="shrink-0">
          <img
            src={SEBAL_LOGO_URL}
            alt="شعار فندق سبال بلس"
            referrerPolicy="no-referrer"
            className="h-12 w-auto object-contain"
          />
        </div>
        <h1 className="text-center text-2xl font-bold tracking-wide">طلب إجازة</h1>
        <div dir="ltr" className="font-mono-num text-base font-bold text-black min-w-[90px] text-left">
          {topDate}
        </div>
      </div>

      {/* التاريخ strip */}
      <table className="w-full border-collapse text-center text-xs mb-2.5">
        <colgroup>
          <col className="w-[14%]" />
          <col className="w-[28%]" />
          <col className="w-[29%]" />
          <col className="w-[29%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="border border-dashed border-black/70 py-1.5 font-bold">التاريخ</td>
            <td className="border border-dashed border-black/70 py-1.5" />
            <td className="border border-dashed border-black/70 py-1.5" />
            <td className="border border-dashed border-black/70 py-1.5" />
          </tr>
        </tbody>
      </table>

      {/* اسم مقدم الطلب box */}
      <table className="w-[82%] mx-auto border-collapse text-center text-xs mb-4">
        <tbody>
          <tr>
            <td className="border border-dashed border-black/70 py-1 font-bold">اسم مقدم الطلب</td>
          </tr>
          <tr>
            <td className="border border-dashed border-black/70 py-2 text-sm font-bold min-h-[32px]">
              {leaveRequest.applicantName || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Main Bilingual Table */}
      <table className="w-full border-collapse text-center text-xs border border-black mb-5 table-fixed">
        <colgroup>
          <col className="w-[19%]" />
          <col className="w-[33%]" />
          <col className="w-[19%]" />
          <col className="w-[29%]" />
        </colgroup>
        <tbody>
          {/* Row 1: Job Title */}
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>المسمى الوظيفي</div>
              <div className="font-semibold">Job Title</div>
            </td>
            <td colSpan={3} className="border border-black py-2 px-3 text-sm font-bold">
              {leaveRequest.jobTitle || '\u00A0'}
            </td>
          </tr>

          {/* Row 2: Department & Tel/Ext */}
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>الإدارة</div>
              <div className="font-semibold">Department</div>
            </td>
            <td className="border border-black py-1.5 px-2 text-sm font-semibold">
              {leaveRequest.department || '\u00A0'}
            </td>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>رقم الهاتف/ تحويلة</div>
              <div className="font-semibold">Tel/Ext</div>
            </td>
            <td
              dir="ltr"
              className="border border-black py-1.5 px-2 font-mono-num text-sm font-semibold"
            >
              {leaveRequest.telExt || '\u00A0'}
            </td>
          </tr>

          {/* Row 3: Starting Date & Ending Date */}
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>تاريخ بدء الإجازة</div>
              <div className="font-semibold">Vacation Starting Date</div>
            </td>
            <td
              dir="ltr"
              className="border border-black py-2 px-2 font-mono-num text-sm font-bold"
            >
              {leaveRequest.startDate || '\u00A0'}
            </td>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>تاريخ انتهاء الإجازة</div>
              <div className="font-semibold">Vacation Ending Date</div>
            </td>
            <td
              dir="ltr"
              className="border border-black py-2 px-2 font-mono-num text-sm font-bold"
            >
              {leaveRequest.endDate || '\u00A0'}
            </td>
          </tr>

          {/* Row 4: Vacation Days */}
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>عدد الأيام</div>
              <div className="font-semibold">Vacation Days</div>
            </td>
            <td
              colSpan={3}
              dir="ltr"
              className="border border-black py-1.5 px-2 font-mono-num text-sm font-bold"
            >
              {leaveRequest.vacationDays || '\u00A0'}
            </td>
          </tr>

          {/* Row 5a: نوع الإجازة */}
          <tr>
            <td className="border border-black py-2.5 px-2 font-bold">نوع الإجازة</td>
            <td colSpan={3} className="border border-black p-0">
              <div className="grid grid-cols-4">
                {MAIN_LEAVE_OPTIONS.map((opt) => {
                  const checked = leaveRequest.leaveType === opt.key;
                  return (
                    <div
                      key={opt.key}
                      className="py-2 px-1.5 flex items-center justify-center gap-2"
                    >
                      <span className="inline-flex items-center justify-center w-4 h-4 border border-black text-[11px] font-bold leading-none">
                        {checked ? '✓' : ''}
                      </span>
                      <div className="leading-tight text-center">
                        <div className="font-bold">{opt.ar}</div>
                        <div className="font-semibold text-[11px]">{opt.en}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </td>
          </tr>

          {/* Row 5b: Vacation Type + Other Reason */}
          <tr>
            <td className="border border-black py-2 px-2 font-bold">Vacation Type</td>
            <td colSpan={3} className="border border-black py-2 px-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 font-bold shrink-0">
                  <span className="inline-flex items-center justify-center w-4 h-4 border border-black text-[11px] font-bold leading-none">
                    {leaveRequest.leaveType === 'other' ? '✓' : ''}
                  </span>
                  <span>لأسباب أخرى (حددها)</span>
                </div>
                <div className="flex-1 text-center font-bold text-sm">
                  {leaveRequest.otherReason || '\u00A0'}
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Employee Signature & Date */}
      <table className="w-full border-collapse text-center text-xs mb-4 table-fixed">
        <colgroup>
          <col className="w-[18%]" />
          <col className="w-[46%]" />
          <col className="w-[6%]" />
          <col className="w-[12%]" />
          <col className="w-[18%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="border border-dashed border-black/70 py-1.5 px-2 font-bold leading-snug">
              <div>توقيع الموظف</div>
              <div className="font-semibold">Employee&apos;s Signature</div>
            </td>
            <td className="border border-dashed border-black/70 py-1.5 px-2 text-sm font-semibold">
              {leaveRequest.employeeSignature || '\u00A0'}
            </td>
            <td className="border-0" />
            <td className="border border-dashed border-black/70 py-1.5 px-2 font-bold leading-snug">
              <div>التاريخ</div>
              <div className="font-semibold">Date</div>
            </td>
            <td
              dir="ltr"
              className="border border-dashed border-black/70 py-1.5 px-2 font-mono-num font-semibold"
            >
              {leaveRequest.employeeSignDate || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* رأي المدير المباشر Box */}
      <div className="border border-black mb-5">
        <div className="border-b border-dashed border-black/70 px-3 py-1.5 text-right text-xs font-bold">
          رأي المدير المباشر
        </div>
        {[0, 1, 2, 3].map((lineIdx) => (
          <div
            key={lineIdx}
            className="border-b border-dashed border-black/60 px-3 min-h-[26px] flex items-center text-xs font-semibold"
          >
            {opinionLines[lineIdx] || '\u00A0'}
          </div>
        ))}
        <table className="w-full border-collapse text-center text-xs table-fixed">
          <colgroup>
            <col className="w-[10%]" />
            <col className="w-[40%]" />
            <col className="w-[14%]" />
            <col className="w-[36%]" />
          </colgroup>
          <tbody>
            <tr>
              <td className="border-l border-black py-2 px-2 font-bold">الاسم</td>
              <td className="border-l border-black py-2 px-2 text-sm font-semibold">
                {leaveRequest.managerName || '\u00A0'}
              </td>
              <td className="border-l border-black py-2 px-2 font-bold leading-snug">
                المسمى الوظيفي
              </td>
              <td className="py-2 px-2 text-sm font-semibold">
                {leaveRequest.managerJobTitle || '\u00A0'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Bottom Two Signature Rows */}
      <table className="w-full border-collapse text-center text-xs table-fixed">
        <colgroup>
          <col className="w-[22%]" />
          <col className="w-[36%]" />
          <col className="w-[12%]" />
          <col className="w-[30%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="border border-dashed border-black/70 py-1.5 px-2 font-bold">
              توقيع المدير المباشر
            </td>
            <td className="border border-dashed border-black/70 py-1.5 px-2 text-sm font-semibold">
              {leaveRequest.directManagerSignature || '\u00A0'}
            </td>
            <td className="border border-dashed border-black/70 py-1.5 px-2 font-bold leading-snug">
              <div>التاريخ</div>
              <div className="font-semibold">Date</div>
            </td>
            <td
              dir="ltr"
              className="border border-dashed border-black/70 py-1.5 px-2 font-mono-num font-semibold"
            >
              {leaveRequest.directManagerDate.trim() || '/\u00A0\u00A0\u00A0\u00A0/'}
            </td>
          </tr>
          <tr>
            <td className="border border-dashed border-black/70 py-2 px-2 font-bold">
              توقيع مدير الإدارة
            </td>
            <td className="border border-dashed border-black/70 py-2 px-2 text-sm font-semibold">
              {leaveRequest.adminManagerSignature || '\u00A0'}
            </td>
            <td className="border border-dashed border-black/70 py-2 px-2 font-bold">التاريخ</td>
            <td
              dir="ltr"
              className="border border-dashed border-black/70 py-2 px-2 font-mono-num font-semibold"
            >
              {leaveRequest.adminManagerDate.trim() || '/\u00A0\u00A0\u00A0\u00A0/'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
