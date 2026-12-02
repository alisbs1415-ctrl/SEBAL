import { useState } from 'react';
import { Archive, Calendar, Printer, Save, Trash2 } from 'lucide-react';
import type { WorkerTerminationData } from '../types/hotel';
import { ESTABLISHMENT_LOGO_URL, getTodayFormDate, normalizeDigits } from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface WorkerTerminationSheetProps {
  data: WorkerTerminationData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<WorkerTerminationData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

export function WorkerTerminationSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: WorkerTerminationSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const [logoError, setLogoError] = useState(false);

  const hasAnyContent = Boolean(
    data.employeeName.trim() ||
      data.idNumber.trim() ||
      data.jobTitle.trim() ||
      data.lastWorkDate.trim() ||
      data.supervisorSignature.trim() ||
      data.timeKeeperSignature.trim() ||
      data.hotelManagerSignature.trim() ||
      data.hrSignature.trim()
  );

  return (
    <div className="space-y-3.5">
      {/* Top Clear Button */}
      <button
        type="button"
        onClick={onRequestClear}
        disabled={!hasAnyContent || isGuest}
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
      >
        <Trash2 className="w-4 h-4 text-rose-400" />
        <span>مسح إشعار إنهاء خدمات عامل بالكامل</span>
      </button>

      {/* Main RTL Card matching attached Worker Termination Notice image */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-5 sm:p-8 space-y-7"
      >
        {/* Top Centered Establishment Logo + Auto Date */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-28 hidden sm:block" />
          <div className="rounded-xl bg-white px-3 py-1.5 shadow-sm border border-white/20 mx-auto sm:mx-0">
            {!logoError ? (
              <img
                src={ESTABLISHMENT_LOGO_URL}
                alt="شعار مؤسسة طارق المطرفي"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-14 sm:h-16 w-auto object-contain"
              />
            ) : (
              <span className="text-xs font-extrabold text-emerald-800 px-2">
                مؤسسة طارق المطرفي
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 w-full sm:w-28 justify-center sm:justify-end">
            <Calendar className="w-3.5 h-3.5 text-[#4BB5A9]" />
            <span>التاريخ:</span>
            <span dir="ltr" className="font-mono-num text-[#4BB5A9]">
              {todayAutoDate}
            </span>
          </div>
        </div>

        {/* Centered Underlined Heading */}
        <div className="text-center">
          <h2 className="inline-block text-lg sm:text-2xl font-extrabold text-white underline underline-offset-8 decoration-white/70">
            إشعار بإنهاء خدمات عامل
          </h2>
        </div>

        {/* Body Paragraphs */}
        <div className="space-y-6 text-sm sm:text-base font-bold text-slate-100 leading-loose">
          <div className="flex flex-wrap items-center gap-2">
            <span>السادة الإدارة المالية نحيطكم بأن السيد// (</span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.employeeName}
              onChange={(e) => onUpdate({ employeeName: e.target.value })}
              placeholder="اسم العامل"
              aria-label="اسم العامل"
              className="w-44 sm:w-52 h-9 px-2.5 bg-[#101615] border border-white/20 rounded-lg text-center font-extrabold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
            <span>) يحمل هوية رقم// (</span>
            <input
              type="text"
              dir="ltr"
              inputMode="numeric"
              readOnly={isGuest}
              value={data.idNumber}
              onChange={(e) => onUpdate({ idNumber: normalizeDigits(e.target.value) })}
              placeholder="2563596879"
              aria-label="رقم الهوية"
              className="w-40 sm:w-44 h-9 px-2.5 bg-[#101615] border border-white/20 rounded-lg text-center font-mono-num font-extrabold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
            <span>)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span>بأنه تم إنهاء خدماته داخل الشركة بوظيفة //(</span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.jobTitle}
              onChange={(e) => onUpdate({ jobTitle: e.target.value })}
              placeholder="عامل"
              aria-label="الوظيفة"
              className="w-36 sm:w-44 h-9 px-2.5 bg-[#101615] border border-white/20 rounded-lg text-center font-extrabold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
            <span>) ونحيطكم علماً بأنه آخر يوم عمل له يوم// (</span>
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={data.lastWorkDate}
              onChange={(e) => onUpdate({ lastWorkDate: normalizeDigits(e.target.value) })}
              placeholder="6/11/2024"
              aria-label="آخر يوم عمل"
              className="w-36 sm:w-40 h-9 px-2.5 bg-[#101615] border border-white/20 rounded-lg text-center font-mono-num font-extrabold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
            <span>)</span>
          </div>

          <p className="text-slate-100">
            بإنهاء خدماته وإخلاء طرفه علماً بأنه تم استلام جميع العهد
          </p>

          {/* Left-Aligned Closing */}
          <div className="text-left pt-2">
            <span className="text-base sm:text-lg font-extrabold text-white">مع جزيل الشكر.</span>
          </div>
        </div>

        {/* Right-Aligned Stacked Signature Lines */}
        <div className="pt-4 border-t border-white/10 space-y-4 max-w-md">
          <div className="flex items-center gap-3">
            <span className="text-sm sm:text-base font-extrabold text-slate-200 min-w-[140px]">
              مشرف العمال//
            </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.supervisorSignature}
              onChange={(e) => onUpdate({ supervisorSignature: e.target.value })}
              placeholder="......................"
              aria-label="توقيع مشرف العمال"
              className="flex-1 h-9 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          <div className="flex items-center gap-3">
            <span
              dir="ltr"
              className="text-sm sm:text-base font-extrabold text-slate-200 min-w-[140px] text-right"
            >
              //TIME KIPPER
            </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.timeKeeperSignature}
              onChange={(e) => onUpdate({ timeKeeperSignature: e.target.value })}
              placeholder="......................"
              aria-label="توقيع TIME KIPPER"
              className="flex-1 h-9 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm sm:text-base font-extrabold text-slate-200 min-w-[140px]">
              مدير الفندق//
            </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.hotelManagerSignature}
              onChange={(e) => onUpdate({ hotelManagerSignature: e.target.value })}
              placeholder="......................"
              aria-label="توقيع مدير الفندق"
              className="flex-1 h-9 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm sm:text-base font-extrabold text-slate-200 min-w-[140px]">
              شئون الموظفين//
            </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.hrSignature}
              onChange={(e) => onUpdate({ hrSignature: e.target.value })}
              placeholder="......................"
              aria-label="توقيع شئون الموظفين"
              className="flex-1 h-9 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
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
            {archiveCount > 0 && (
              <span className="font-mono-num min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                {archiveCount}
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Clean A4 printable replica matching the Worker Termination Notice reference image.
 */
export function WorkerTerminationPrintSheet({
  data,
  displayDate,
}: {
  data: WorkerTerminationData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDate = displayDate || todayAutoDate;

  return (
    <div
      dir="rtl"
      className="w-full max-w-[780px] mx-auto bg-white text-black px-8 py-8 font-sans leading-relaxed"
    >
      {/* Top Row: Centered Establishment Logo + Left Auto Date */}
      <div className="grid grid-cols-3 items-start gap-4 mb-8">
        <div />
        <div className="flex justify-center">
          <img
            src={ESTABLISHMENT_LOGO_URL}
            alt="شعار مؤسسة طارق المطرفي"
            referrerPolicy="no-referrer"
            className="h-16 w-auto object-contain"
          />
        </div>
        <div className="text-left text-xs font-bold pt-2">
          <span>التاريخ: </span>
          <span dir="ltr" className="font-mono-num">
            {topDate}
          </span>
        </div>
      </div>

      {/* Centered Underlined Title */}
      <div className="text-center mb-10">
        <h1 className="inline-block text-2xl font-extrabold underline underline-offset-8">
          إشعار بإنهاء خدمات عامل
        </h1>
      </div>

      {/* Flowing Body Paragraphs */}
      <div className="space-y-8 text-base font-semibold leading-loose text-right">
        <p>
          السادة الإدارة المالية نحيطكم بأن السيد// ({' '}
          <span className="font-extrabold px-1">
            {data.employeeName.trim() || '....................'}
          </span>{' '}
          ) يحمل هوية رقم//{' '}
          <span dir="ltr" className="inline-block font-mono-num font-extrabold px-1">
            ({data.idNumber.trim() || '................'})
          </span>
        </p>

        <p>
          بأنه تم إنهاء خدماته داخل الشركة بوظيفة //({' '}
          <span className="font-extrabold px-1">{data.jobTitle.trim() || '............'}</span>{' '}
          ) ونحيطكم علماً بأنه آخر يوم عمل له يوم//{' '}
          <span dir="ltr" className="inline-block font-mono-num font-extrabold px-1">
            ({data.lastWorkDate.trim() || '..../..../......'})
          </span>
        </p>

        <p>بإنهاء خدماته وإخلاء طرفه علماً بأنه تم استلام جميع العهد</p>

        {/* Left-Aligned Closing */}
        <div className="text-left pt-2">
          <span className="text-base font-bold">مع جزيل الشكر.</span>
        </div>
      </div>

      {/* Right-Aligned Stacked Signature Lines */}
      <div className="pt-14 pr-2 space-y-8 text-base font-bold text-right">
        <div className="flex items-center gap-3">
          <span>مشرف العمال//</span>
          {data.supervisorSignature.trim() && (
            <span className="font-semibold">{data.supervisorSignature.trim()}</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span dir="ltr">//TIME KIPPER</span>
          {data.timeKeeperSignature.trim() && (
            <span className="font-semibold">{data.timeKeeperSignature.trim()}</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span>مدير الفندق//</span>
          {data.hotelManagerSignature.trim() && (
            <span className="font-semibold">{data.hotelManagerSignature.trim()}</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span>شئون الموظفين//</span>
          {data.hrSignature.trim() && (
            <span className="font-semibold">{data.hrSignature.trim()}</span>
          )}
        </div>
      </div>
    </div>
  );
}
