import { useState } from 'react';
import { Archive, Calendar, Printer, Save, Trash2 } from 'lucide-react';
import type { WorkCompletionData } from '../types/hotel';
import { SEBAL_LOGO_URL, getTodayFormDate, normalizeDigits } from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface WorkCompletionSheetProps {
  data: WorkCompletionData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<WorkCompletionData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

export function WorkCompletionSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: WorkCompletionSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const [logoError, setLogoError] = useState(false);

  const hasAnyContent = Boolean(
    data.applicantName.trim() ||
      data.jobTitle.trim() ||
      data.department.trim() ||
      data.telExt.trim() ||
      data.workTypeAndDate.trim() ||
      data.completionEndDate.trim() ||
      data.issueAndRepairDesc.trim() ||
      data.employeeSignature.trim() ||
      data.employeeSignDate.trim() ||
      data.managerOpinion.trim() ||
      data.managerName.trim() ||
      data.managerJobTitle.trim() ||
      data.directManagerSignature.trim() ||
      data.directManagerDate.trim() ||
      data.adminManagerSignature.trim() ||
      data.adminManagerDate.trim()
  );

  return (
    <div className="space-y-3.5">
      {/* Clear button */}
      <button
        type="button"
        onClick={onRequestClear}
        disabled={!hasAnyContent || isGuest}
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
      >
        <Trash2 className="w-4 h-4 text-rose-400" />
        <span>مسح نموذج انجاز عمل بالكامل</span>
      </button>

      {/* Main RTL Card matching attached Work Completion Form image */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-6 space-y-5"
      >
        {/* Top Header: Underlined Title + Approved Sebal Plus Logo + Auto Today Date */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex-1 min-w-[180px] text-center sm:text-right">
            <h2 className="inline-block text-xl sm:text-2xl font-extrabold text-white underline underline-offset-8 decoration-[#4BB5A9]">
              نموذج انجاز عمل
            </h2>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-1.5">
            <div className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm border border-white/20">
              {!logoError ? (
                <img
                  src={SEBAL_LOGO_URL}
                  alt="شعار فندق سبال بلس"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-12 sm:h-14 w-auto object-contain"
                />
              ) : (
                <span className="text-sm font-extrabold tracking-widest text-amber-800">SEBAL</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-[#4BB5A9]" />
              <span>التاريخ:</span>
              <span dir="ltr" className="font-mono-num text-[#4BB5A9]">
                {todayAutoDate}
              </span>
            </div>
          </div>
        </div>

        {/* Applicant Name Row matching underlined "اسم مقدم الطلب:" */}
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="work-completion-applicant"
            className="text-sm sm:text-base font-extrabold text-white underline underline-offset-4 decoration-[#4BB5A9] shrink-0"
          >
            اسم مقدم الطلب:
          </label>
          <input
            id="work-completion-applicant"
            type="text"
            readOnly={isGuest}
            value={data.applicantName}
            onChange={(e) => onUpdate({ applicantName: e.target.value })}
            placeholder="اكتب اسم مقدم الطلب..."
            className="flex-1 min-w-[220px] h-10 px-3 rounded-lg bg-[#101615] border border-white/15 text-sm sm:text-base font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
          />
        </div>

        {/* Main Bilingual Table matching exact 4-row grid in reference image */}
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
                    value={data.jobTitle}
                    onChange={(e) => onUpdate({ jobTitle: e.target.value })}
                    placeholder="اكتب المسمى الوظيفي..."
                    aria-label="المسمى الوظيفي"
                    className="w-full h-12 px-3 bg-transparent text-center text-sm sm:text-base font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>

              {/* Row 2: الإدارة / Department | رقم الهاتف/ تحويلة / Tel/Ext */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>الإدارة</div>
                  <div className="text-[11px] font-semibold text-slate-400">Department</div>
                </td>
                <td className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.department}
                    onChange={(e) => onUpdate({ department: e.target.value })}
                    placeholder="الإدارة"
                    aria-label="الإدارة"
                    className="w-full h-12 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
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
                    value={data.telExt}
                    onChange={(e) => onUpdate({ telExt: normalizeDigits(e.target.value) })}
                    placeholder="رقم الهاتف / التحويلة"
                    aria-label="رقم الهاتف أو التحويلة"
                    className="w-full h-12 px-3 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:font-sans placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>

              {/* Row 3: نوع العمل وتاريخة | تاريخ انتهاء ال / Vacation Ending Date */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  نوع العمل وتاريخة
                </td>
                <td className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.workTypeAndDate}
                    onChange={(e) =>
                      onUpdate({ workTypeAndDate: normalizeDigits(e.target.value) })
                    }
                    placeholder="مثال: صيانة / 2026/11/29"
                    aria-label="نوع العمل وتاريخه"
                    className="w-full h-14 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
                <td className="border border-white/25 bg-[#1B2322] py-2 px-2.5 text-xs sm:text-sm font-bold text-slate-200 leading-snug">
                  <div>تاريخ انتهاء ال</div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    Vacation Ending Date
                  </div>
                </td>
                <td className="border border-white/25 bg-[#121817] p-0">
                  <input
                    type="text"
                    dir="ltr"
                    readOnly={isGuest}
                    value={data.completionEndDate}
                    onChange={(e) =>
                      onUpdate({ completionEndDate: normalizeDigits(e.target.value) })
                    }
                    placeholder="2026/11/29"
                    aria-label="تاريخ الانتهاء"
                    className="w-full h-14 px-3 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>

              {/* Row 4: وصف العطل والاصلاح */}
              <tr>
                <td className="border border-white/25 bg-[#1B2322] py-3 px-2.5 text-xs sm:text-sm font-bold text-slate-200 align-middle leading-snug">
                  وصف العطل والاصلاح
                </td>
                <td colSpan={3} className="border border-white/25 bg-[#121817] p-1">
                  <textarea
                    rows={4}
                    readOnly={isGuest}
                    value={data.issueAndRepairDesc}
                    onChange={(e) => onUpdate({ issueAndRepairDesc: e.target.value })}
                    placeholder="اكتب وصف العطل وما تم من إصلاح..."
                    aria-label="وصف العطل والإصلاح"
                    className="w-full p-2.5 bg-transparent text-right text-sm leading-7 text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded resize-y"
                  />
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
              value={data.employeeSignature}
              onChange={(e) => onUpdate({ employeeSignature: e.target.value })}
              placeholder="التوقيع"
              aria-label="توقيع الموظف"
              className="col-span-7 h-full min-h-[44px] px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
            />
          </div>

          <div className="sm:col-span-4 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
            <div className="col-span-4 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-2 py-2 text-center text-xs font-bold text-slate-200 leading-snug">
              <div>التاريخ/</div>
              <div className="text-[11px] text-slate-400">/Date</div>
            </div>
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={data.employeeSignDate}
              onChange={(e) => onUpdate({ employeeSignDate: normalizeDigits(e.target.value) })}
              placeholder="/  /"
              aria-label="تاريخ توقيع الموظف"
              className="col-span-8 h-full min-h-[44px] px-2 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
            />
          </div>
        </div>

        {/* Direct Manager Opinion Box: راي المدير المباشر */}
        <div className="border border-white/25 rounded-xl overflow-hidden bg-[#121817]">
          <div className="bg-[#1B2322] border-b border-white/20 px-4 py-2 text-right text-xs sm:text-sm font-bold text-slate-200">
            راي المدير المباشر
          </div>
          <div className="px-3 py-2">
            <textarea
              rows={4}
              readOnly={isGuest}
              value={data.managerOpinion}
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
                value={data.managerName}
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
                value={data.managerJobTitle}
                onChange={(e) => onUpdate({ managerJobTitle: e.target.value })}
                placeholder="المسمى الوظيفي"
                aria-label="المسمى الوظيفي للمدير المباشر"
                className="col-span-8 h-10 px-3 bg-transparent text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>
          </div>
        </div>

        {/* Bottom Two Approval Signature Rows */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
              <div className="col-span-5 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-3 py-2 text-center text-xs font-bold text-slate-200 flex items-center justify-center">
                توقيع المدير المباشر
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={data.directManagerSignature}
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
                value={data.directManagerDate}
                onChange={(e) => onUpdate({ directManagerDate: normalizeDigits(e.target.value) })}
                placeholder="/  /"
                aria-label="تاريخ توقيع المدير المباشر"
                className="col-span-8 h-11 px-2 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8 grid grid-cols-12 border border-dashed border-white/25 rounded-lg overflow-hidden bg-[#101615]">
              <div className="col-span-5 bg-[#2C2A21]/80 border-l border-dashed border-white/25 px-3 py-2 text-center text-xs font-bold text-slate-200 flex items-center justify-center">
                توقيع مدير الإدارة
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={data.adminManagerSignature}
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
                value={data.adminManagerDate}
                onChange={(e) => onUpdate({ adminManagerDate: normalizeDigits(e.target.value) })}
                placeholder="/  /"
                aria-label="تاريخ توقيع مدير الإدارة"
                className="col-span-8 h-11 px-2 bg-transparent text-center font-mono-num text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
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
 * Clean A4 printable replica matching the Work Completion Form reference image.
 */
export function WorkCompletionPrintSheet({
  data,
  displayDate,
}: {
  data: WorkCompletionData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDate = displayDate || todayAutoDate;
  const descLines = data.issueAndRepairDesc.trim()
    ? data.issueAndRepairDesc.split(/\r?\n/)
    : [];
  const opinionLines = data.managerOpinion.trim()
    ? data.managerOpinion.split(/\r?\n/).slice(0, 4)
    : [];

  return (
    <div
      dir="rtl"
      className="w-full max-w-[800px] mx-auto bg-white text-black p-4 border-2 border-black font-sans"
    >
      {/* Top Row: Auto Date + Underlined Title + Approved Sebal Plus Logo */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="pt-2 text-xs font-bold min-w-[110px]">
          <span>التاريخ: </span>
          <span dir="ltr" className="font-mono-num">
            {topDate}
          </span>
        </div>

        <div className="pt-3 text-center flex-1">
          <h1 className="inline-block text-2xl font-extrabold underline underline-offset-4">
            نموذج انجاز عمل
          </h1>
        </div>

        <div className="shrink-0">
          <img
            src={SEBAL_LOGO_URL}
            alt="شعار فندق سبال بلس"
            referrerPolicy="no-referrer"
            className="h-14 w-auto object-contain"
          />
        </div>
      </div>

      {/* Applicant Name Row */}
      <div className="flex items-center gap-2 mb-3 text-sm font-extrabold">
        <span className="underline underline-offset-4">اسم مقدم الطلب:</span>
        <span className="text-sm font-bold">{data.applicantName || '\u00A0'}</span>
      </div>

      {/* Main Bilingual Table */}
      <table className="w-full border-collapse text-center text-xs border border-black mb-4 table-fixed">
        <colgroup>
          <col className="w-[19%]" />
          <col className="w-[33%]" />
          <col className="w-[19%]" />
          <col className="w-[29%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>المسمى الوظيفي</div>
              <div className="font-semibold">Job Title</div>
            </td>
            <td colSpan={3} className="border border-black py-2 px-3 text-sm font-bold">
              {data.jobTitle || '\u00A0'}
            </td>
          </tr>

          <tr>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>الإدارة</div>
              <div className="font-semibold">Department</div>
            </td>
            <td className="border border-black py-1.5 px-2 text-sm font-semibold">
              {data.department || '\u00A0'}
            </td>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>رقم الهاتف/ تحويلة</div>
              <div className="font-semibold">Tel/Ext</div>
            </td>
            <td
              dir="ltr"
              className="border border-black py-1.5 px-2 font-mono-num text-sm font-semibold"
            >
              {data.telExt || '\u00A0'}
            </td>
          </tr>

          <tr>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              نوع العمل وتاريخة
            </td>
            <td className="border border-black py-2 px-2 text-sm font-semibold">
              {data.workTypeAndDate || '\u00A0'}
            </td>
            <td className="border border-black py-1.5 px-2 font-bold leading-snug">
              <div>تاريخ انتهاء ال</div>
              <div className="font-semibold">Vacation Ending Date</div>
            </td>
            <td
              dir="ltr"
              className="border border-black py-2 px-2 font-mono-num text-sm font-bold"
            >
              {data.completionEndDate || '\u00A0'}
            </td>
          </tr>

          <tr>
            <td className="border border-black py-3 px-2 font-bold leading-snug align-middle">
              وصف العطل والاصلاح
            </td>
            <td colSpan={3} className="border border-black p-2 text-right align-top min-h-[72px]">
              {descLines.length > 0 ? (
                <div className="space-y-1 text-xs font-semibold">
                  {descLines.map((line, i) => (
                    <div key={i}>{line || '\u00A0'}</div>
                  ))}
                </div>
              ) : (
                <div className="h-14">{'\u00A0'}</div>
              )}
            </td>
          </tr>

          {/* Extra ruled strip rows matching bottom of main grid in reference image */}
          <tr>
            <td colSpan={4} className="border border-black h-6">
              {'\u00A0'}
            </td>
          </tr>
          <tr>
            <td colSpan={4} className="border border-black h-6">
              {'\u00A0'}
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
              {data.employeeSignature || '\u00A0'}
            </td>
            <td className="border-0" />
            <td className="border border-dashed border-black/70 py-1.5 px-2 font-bold leading-snug">
              <div>التاريخ/</div>
              <div className="font-semibold">/Date</div>
            </td>
            <td
              dir="ltr"
              className="border border-dashed border-black/70 py-1.5 px-2 font-mono-num font-semibold"
            >
              {data.employeeSignDate || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* راي المدير المباشر Box */}
      <div className="border border-black mb-5">
        <div className="border-b border-dashed border-black/70 px-3 py-1.5 text-right text-xs font-bold">
          راي المدير المباشر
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
                {data.managerName || '\u00A0'}
              </td>
              <td className="border-l border-black py-2 px-2 font-bold leading-snug">
                المسمى الوظيفي
              </td>
              <td className="py-2 px-2 text-sm font-semibold">
                {data.managerJobTitle || '\u00A0'}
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
              {data.directManagerSignature || '\u00A0'}
            </td>
            <td className="border border-dashed border-black/70 py-1.5 px-2 font-bold leading-snug">
              <div>التاريخ</div>
              <div className="font-semibold">Date</div>
            </td>
            <td
              dir="ltr"
              className="border border-dashed border-black/70 py-1.5 px-2 font-mono-num font-semibold"
            >
              {data.directManagerDate.trim() || '/\u00A0\u00A0\u00A0\u00A0/'}
            </td>
          </tr>
          <tr>
            <td className="border border-dashed border-black/70 py-2 px-2 font-bold">
              توقيع مدير الإدارة
            </td>
            <td className="border border-dashed border-black/70 py-2 px-2 text-sm font-semibold">
              {data.adminManagerSignature || '\u00A0'}
            </td>
            <td className="border border-dashed border-black/70 py-2 px-2 font-bold">التاريخ</td>
            <td
              dir="ltr"
              className="border border-dashed border-black/70 py-2 px-2 font-mono-num font-semibold"
            >
              {data.adminManagerDate.trim() || '/\u00A0\u00A0\u00A0\u00A0/'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
