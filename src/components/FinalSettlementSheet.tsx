import { useState } from 'react';
import { Archive, Calendar, Printer, Save, Trash2 } from 'lucide-react';
import type { FinalSettlementData } from '../types/hotel';
import {
  ESTABLISHMENT_LOGO_URL,
  SEBAL_LOGO_URL,
  getTodayFormDate,
  normalizeDigits,
} from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface FinalSettlementSheetProps {
  data: FinalSettlementData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<FinalSettlementData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

export function FinalSettlementSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: FinalSettlementSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const [estLogoError, setEstLogoError] = useState(false);
  const [sebalLogoError, setSebalLogoError] = useState(false);

  const hasAnyContent = Boolean(
    data.employeeName.trim() ||
      data.residencyNumber.trim() ||
      data.jobTitle.trim() ||
      data.endDay.trim() ||
      data.endMonth.trim() ||
      data.endYear.trim() ||
      data.endDate.trim() ||
      data.employeeSignature.trim() ||
      data.employeeSignDate.trim()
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
        <span>مسح إشعار مخالصة نهائية بالكامل</span>
      </button>

      {/* Main RTL Card matching exact reference image IMG_d4d8f7c6 */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-7 space-y-7"
      >
        {/* Top Header: Establishment Logo (Right) + Underlined Title (Center) + Fixed Sebal Plus Logo (Left) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 border-b border-white/10 pb-5">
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

          <div className="text-center space-y-1.5">
            <h2 className="inline-block text-base sm:text-xl font-extrabold text-white underline underline-offset-8 decoration-[#4BB5A9]">
              إقرار مخالصة نهائية وإستلام مستحقات
            </h2>
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-300 pt-1">
              <Calendar className="w-3.5 h-3.5 text-[#4BB5A9]" />
              <span>التاريخ:</span>
              <span dir="ltr" className="font-mono-num text-[#4BB5A9]">
                {todayAutoDate}
              </span>
            </div>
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

        {/* Exact Legal Declaration Body */}
        <div className="space-y-5 text-sm sm:text-base leading-[2.25] text-slate-100 font-semibold">
          <p className="text-right">
            <span>أقر أنا الموقع أدناه / </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.employeeName}
              onChange={(e) => onUpdate({ employeeName: e.target.value })}
              placeholder="...................................................."
              aria-label="اسم المقر"
              className="inline-block w-56 sm:w-72 mx-1 px-2 h-8 bg-[#0B1211]/70 border-b border-dashed border-white/40 text-center text-white font-bold placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9] rounded-t"
            />
            <input
              type="text"
              readOnly={isGuest}
              value={data.nationality}
              onChange={(e) => onUpdate({ nationality: e.target.value })}
              placeholder="مصري الجنسية"
              aria-label="الجنسية"
              className="inline-block w-32 sm:w-36 mx-1 px-2 h-8 bg-[#0B1211]/70 border-b border-dashed border-white/40 text-center text-sky-200 font-bold placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9] rounded-t"
            />
            <span> بموجب هوية رقم </span>
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={data.residencyNumber}
              onChange={(e) =>
                onUpdate({ residencyNumber: normalizeDigits(e.target.value) })
              }
              placeholder=".........................."
              aria-label="رقم الهوية"
              className="inline-block w-40 sm:w-48 mx-1 px-2 h-8 bg-[#0B1211]/70 border-b border-dashed border-white/40 text-center font-mono-num text-white font-bold placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9] rounded-t"
            />
            <span> والذي أعمل بمؤسسة طارق مرزوق المطرفي لخدمات المعتمرين، بوظيفة </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.jobTitle}
              onChange={(e) => onUpdate({ jobTitle: e.target.value })}
              placeholder=".........................."
              aria-label="الوظيفة"
              className="inline-block w-36 sm:w-44 mx-1 px-2 h-8 bg-[#0B1211]/70 border-b border-dashed border-white/40 text-center text-white font-bold placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9] rounded-t"
            />
            <span>
              {' '}
              بأنني قد إستلمت كافة حقوقي وكامل مستحقاتي من المؤسسة وذلك من بداية تاريخ التحاقي
              بالعمل لدى المؤسسة وحتى تاريخ{' '}
            </span>
            <span className="inline-flex items-center gap-1 mx-1 align-middle">
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.endDay}
                onChange={(e) => onUpdate({ endDay: normalizeDigits(e.target.value) })}
                placeholder="...."
                aria-label="اليوم"
                className="w-11 h-8 px-1 bg-[#0B1211]/70 border-b border-dashed border-white/40 text-center font-mono-num text-white font-bold placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9] rounded-t"
              />
              <span className="text-slate-400">/</span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.endMonth}
                onChange={(e) => onUpdate({ endMonth: normalizeDigits(e.target.value) })}
                placeholder="...."
                aria-label="الشهر"
                className="w-11 h-8 px-1 bg-[#0B1211]/70 border-b border-dashed border-white/40 text-center font-mono-num text-white font-bold placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9] rounded-t"
              />
              <span className="text-slate-400">/</span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.endYear}
                onChange={(e) => onUpdate({ endYear: normalizeDigits(e.target.value) })}
                placeholder="........"
                aria-label="السنة"
                className="w-16 h-8 px-1 bg-[#0B1211]/70 border-b border-dashed border-white/40 text-center font-mono-num text-white font-bold placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9] rounded-t"
              />
              <span>م</span>
            </span>
            <span>
              {' '}
              وذلك طبقاً لنظام العمل والعمال وعقد العمل المحرر بيني وبين المؤسسة واللائحة الداخلية
              للمؤسسة .
            </span>
          </p>

          <p className="text-right">
            وبموجب هذا الإقرار أصبح طرف المؤسسة خالصاً وليس لي أية حقوق مالية طرفها كما ليس لي الحق
            نهائياً بالرجوع على المؤسسة بأي شيء والمطالبة بأية حقوق حالية أو مستقبلية .
          </p>

          <p className="text-right">
            وأقر بأنني قد وقعت على هذا الإقرار وأنا بكامل الحالة المعتبرة شرعاً ، وهذا إقرار مخالصة
            مني بذلك .
          </p>
        </div>

        {/* Centered Closing Text */}
        <div className="text-center pt-2">
          <span className="text-base sm:text-lg font-extrabold text-white">والله الموفق</span>
        </div>

        {/* Bottom Left Signer Block: المقر بما فيه */}
        <div className="flex justify-end pt-2">
          <div className="w-full sm:w-[420px] space-y-3 rounded-xl border border-white/10 bg-[#0F1615] p-4">
            <div className="text-center pb-1">
              <h3 className="text-sm sm:text-base font-extrabold text-[#4BB5A9]">
                المقر بما فيه
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-16 shrink-0">
                الإسم :
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.employeeName}
                onChange={(e) => onUpdate({ employeeName: e.target.value })}
                placeholder="................................................"
                aria-label="إسم المقر بما فيه"
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/35 text-right text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-16 shrink-0">
                الوظيفة :
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.jobTitle}
                onChange={(e) => onUpdate({ jobTitle: e.target.value })}
                placeholder="................................................"
                aria-label="وظيفة المقر بما فيه"
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/35 text-right text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-16 shrink-0">
                التوقيع :
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.employeeSignature}
                onChange={(e) => onUpdate({ employeeSignature: e.target.value })}
                placeholder="................................................"
                aria-label="توقيع المقر بما فيه"
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/35 text-right text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-16 shrink-0">
                التاريخ :
              </span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.employeeSignDate}
                onChange={(e) =>
                  onUpdate({ employeeSignDate: normalizeDigits(e.target.value) })
                }
                placeholder="................................................"
                aria-label="تاريخ التوقيع"
                className="flex-1 min-w-0 h-8 px-2 bg-transparent border-b border-dashed border-white/35 text-center font-mono-num text-xs sm:text-sm font-semibold text-white placeholder:font-sans placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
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
 * Clean A4 Black & White printable replica matching the uploaded Final Settlement image.
 */
export function FinalSettlementPrintSheet({
  data,
  displayDate,
}: {
  data: FinalSettlementData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDate = displayDate || todayAutoDate;
  const dayDisplay = data.endDay.trim() || '....';
  const monthDisplay = data.endMonth.trim() || '....';
  const yearDisplay = data.endYear.trim() || '........';

  return (
    <div
      dir="rtl"
      className="w-full max-w-[800px] mx-auto bg-white text-black p-8 font-sans leading-relaxed"
    >
      {/* Top Row: Establishment Logo (Right) + Title & Date (Center) + Fixed Hotel Logo (Left) */}
      <div className="grid grid-cols-3 items-center gap-4 mb-10">
        <div className="flex justify-start">
          <img
            src={ESTABLISHMENT_LOGO_URL}
            alt="شعار مؤسسة طارق المطرفي"
            referrerPolicy="no-referrer"
            className="h-16 w-auto object-contain"
          />
        </div>

        <div className="text-center space-y-1.5">
          <h1 className="inline-block text-lg font-extrabold underline underline-offset-4 whitespace-nowrap">
            إقرار مخالصة نهائية وإستلام مستحقات
          </h1>
          <div className="text-xs font-bold">
            <span>التاريخ: </span>
            <span dir="ltr" className="font-mono-num">
              {topDate}
            </span>
          </div>
        </div>

        <div className="flex justify-end">
          <img
            src={SEBAL_LOGO_URL}
            alt="شعار فندق سبال بلس"
            referrerPolicy="no-referrer"
            className="h-16 w-auto object-contain"
          />
        </div>
      </div>

      {/* Exact Printed Body */}
      <div className="space-y-6 text-[15px] leading-[2.2] font-semibold text-black text-right">
        <p>
          <span>أقر أنا الموقع أدناه / </span>
          <span className="inline-block min-w-[210px] border-b border-dotted border-black text-center font-bold px-2">
            {data.employeeName || '\u00A0'}
          </span>{' '}
          <span className="font-bold">{data.nationality || 'مصري الجنسية'}</span>{' '}
          <span>بموجب هوية رقم </span>
          <span
            dir="ltr"
            className="inline-block min-w-[140px] border-b border-dotted border-black text-center font-mono-num font-bold px-2"
          >
            {data.residencyNumber || '\u00A0'}
          </span>{' '}
          <span>والذي أعمل بمؤسسة طارق مرزوق المطرفي لخدمات المعتمرين، بوظيفة </span>
          <span className="inline-block min-w-[130px] border-b border-dotted border-black text-center font-bold px-2">
            {data.jobTitle || '\u00A0'}
          </span>{' '}
          <span>
            بأنني قد إستلمت كافة حقوقي وكامل مستحقاتي من المؤسسة وذلك من بداية تاريخ التحاقي بالعمل
            لدى المؤسسة وحتى تاريخ{' '}
          </span>
          <span dir="ltr" className="inline-block font-mono-num font-bold px-1">
            {dayDisplay} / {monthDisplay} / {yearDisplay}
          </span>{' '}
          <span>م </span>
          <span>
            وذلك طبقاً لنظام العمل والعمال وعقد العمل المحرر بيني وبين المؤسسة واللائحة الداخلية
            للمؤسسة .
          </span>
        </p>

        <p>
          وبموجب هذا الإقرار أصبح طرف المؤسسة خالصاً وليس لي أية حقوق مالية طرفها كما ليس لي الحق
          نهائياً بالرجوع على المؤسسة بأي شيء والمطالبة بأية حقوق حالية أو مستقبلية .
        </p>

        <p>
          وأقر بأنني قد وقعت على هذا الإقرار وأنا بكامل الحالة المعتبرة شرعاً ، وهذا إقرار مخالصة
          مني بذلك .
        </p>
      </div>

      {/* Centered والله الموفق */}
      <div className="text-center my-10">
        <span className="text-base font-extrabold text-black">والله الموفق</span>
      </div>

      {/* Bottom Left Block: المقر بما فيه */}
      <div className="flex justify-end mt-8">
        <div className="w-[340px] space-y-3.5 text-sm font-bold text-black">
          <div className="text-center font-extrabold text-base mb-2">المقر بما فيه</div>

          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap">الإسم :</span>
            <span className="flex-1 border-b border-dotted border-black px-2 font-semibold min-h-[22px]">
              {data.employeeName || '\u00A0'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap">الوظيفة :</span>
            <span className="flex-1 border-b border-dotted border-black px-2 font-semibold min-h-[22px]">
              {data.jobTitle || '\u00A0'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap">التوقيع :</span>
            <span className="flex-1 border-b border-dotted border-black px-2 font-semibold min-h-[22px]">
              {data.employeeSignature || '\u00A0'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap">التاريخ :</span>
            <span
              dir="ltr"
              className="flex-1 border-b border-dotted border-black px-2 text-center font-mono-num font-semibold min-h-[22px]"
            >
              {data.employeeSignDate || '\u00A0'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
