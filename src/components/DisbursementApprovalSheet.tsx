import { useState } from 'react';
import { Archive, Printer, Save, Trash2 } from 'lucide-react';
import type { DisbursementApprovalData, DisbursementPaymentMethod } from '../types/hotel';
import {
  ESTABLISHMENT_LOGO_URL,
  SEBAL_LOGO_URL,
  getTodayDisbursementDate,
  normalizeDigits,
} from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface DisbursementApprovalSheetProps {
  data: DisbursementApprovalData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<DisbursementApprovalData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

export function DisbursementApprovalSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: DisbursementApprovalSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayDisbursementDate);
  const displayIssueDate = data.issueDate.trim() || todayAutoDate;
  const [estLogoError, setEstLogoError] = useState(false);
  const [sebalLogoError, setSebalLogoError] = useState(false);

  const hasAnyContent = Boolean(
    data.financeDeptRef.trim() ||
      data.applicantName.trim() ||
      data.amountNumeric.trim() ||
      data.amountWords.trim() ||
      data.serviceDescription.trim() ||
      data.managementOpinion.trim() ||
      data.disbursementMonth.trim() ||
      data.disbursementDay.trim() ||
      data.paymentMethod !== '' ||
      data.officerSignature.trim() ||
      data.generalManagerSignature.trim()
  );

  const togglePaymentMethod = (method: Exclude<DisbursementPaymentMethod, ''>) => {
    if (isGuest) return;
    onUpdate({ paymentMethod: data.paymentMethod === method ? '' : method });
  };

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
        <span>مسح نموذج تعميد بالصرف بالكامل</span>
      </button>

      {/* Main RTL Card matching reference Disbursement Approval Form */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-6 space-y-5"
      >
        {/* Fixed Logos Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
          <div className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm border border-white/20">
            {!estLogoError ? (
              <img
                src={ESTABLISHMENT_LOGO_URL}
                alt="شعار مؤسسة طارق المطرفي"
                referrerPolicy="no-referrer"
                onError={() => setEstLogoError(true)}
                className="h-12 sm:h-14 w-auto object-contain"
              />
            ) : (
              <span className="text-xs font-extrabold text-emerald-800 px-2">
                مؤسسة طارق المطرفي
              </span>
            )}
          </div>

          <div className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm border border-white/20">
            {!sebalLogoError ? (
              <img
                src={SEBAL_LOGO_URL}
                alt="شعار فندق سبال بلس"
                referrerPolicy="no-referrer"
                onError={() => setSebalLogoError(true)}
                className="h-12 sm:h-14 w-auto object-contain"
              />
            ) : (
              <span className="text-sm font-extrabold tracking-widest text-amber-800 px-2">
                SEBAL
              </span>
            )}
          </div>
        </div>

        {/* Top Header Row: الإدارة المالية + تحريراً في */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white whitespace-nowrap">الإدارة المالية</span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.financeDeptRef}
              onChange={(e) => onUpdate({ financeDeptRef: e.target.value })}
              placeholder="...................."
              aria-label="الإدارة المالية"
              className="w-36 sm:w-44 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white whitespace-nowrap">تحريراً في:</span>
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={displayIssueDate}
              onChange={(e) => onUpdate({ issueDate: normalizeDigits(e.target.value) })}
              placeholder={todayAutoDate}
              aria-label="تحريراً في"
              className="w-32 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>
        </div>

        {/* Centered Title & Subtitle */}
        <div className="text-center space-y-1 py-1">
          <h2 className="text-lg sm:text-2xl font-extrabold text-white">نموذج تعميد بالصرف</h2>
          <div className="text-xs sm:text-sm font-bold text-slate-300">(شركات / أفراد)</div>
        </div>

        {/* Form Body */}
        <div className="space-y-4 text-xs sm:text-sm">
          {/* الطلب المقدم من السيد/ */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-slate-200 whitespace-nowrap shrink-0">
              الطلب المقدم من السيد/
            </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.applicantName}
              onChange={(e) => onUpdate({ applicantName: e.target.value })}
              placeholder="اكتب اسم مقدم الطلب أو الشركة..."
              aria-label="الطلب المقدم من السيد"
              className="flex-1 min-w-[200px] h-9 px-2.5 bg-[#101615] border border-white/15 rounded-lg text-right font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          {/* بشأن طلب صرف مبلغ قدرة ( ) ... ريال سعودي */}
          <div className="flex flex-wrap items-center gap-2 leading-loose">
            <span className="font-extrabold text-slate-200 whitespace-nowrap shrink-0">
              بشأن طلب صرف مبلغ قدرة (
            </span>
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={data.amountNumeric}
              onChange={(e) => onUpdate({ amountNumeric: normalizeDigits(e.target.value) })}
              placeholder="0"
              aria-label="المبلغ بالأرقام"
              className="w-28 sm:w-32 h-8 px-2 bg-[#101615] border border-white/15 rounded-lg text-center font-mono-num font-extrabold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
            <span className="font-extrabold text-slate-200 shrink-0">)</span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.amountWords}
              onChange={(e) => onUpdate({ amountWords: e.target.value })}
              placeholder="المبلغ كتابةً بالحروف ..............................................."
              aria-label="المبلغ بالحروف"
              className="flex-1 min-w-[180px] h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
            <span className="font-extrabold text-slate-200 whitespace-nowrap shrink-0">
              ريال سعودي.
            </span>
          </div>

          {/* الخدمة المقدمة مقابل صرف المبلغ / */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-slate-200 whitespace-nowrap shrink-0">
              الخدمة المقدمة مقابل صرف المبلغ /
            </span>
            <input
              type="text"
              readOnly={isGuest}
              value={data.serviceDescription}
              onChange={(e) => onUpdate({ serviceDescription: e.target.value })}
              placeholder="أعمال صيانة"
              aria-label="الخدمة المقدمة مقابل صرف المبلغ"
              className="flex-1 min-w-[200px] h-9 px-2.5 bg-[#101615] border border-white/15 rounded-lg text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          {/* رأي الإدارة */}
          <div className="space-y-2 pt-1">
            <div className="text-right">
              <h3 className="inline-block text-sm sm:text-base font-extrabold text-[#4BB5A9] underline underline-offset-4">
                رأي الإدارة
              </h3>
            </div>
            <textarea
              rows={4}
              readOnly={isGuest}
              value={data.managementOpinion}
              onChange={(e) => onUpdate({ managementOpinion: e.target.value })}
              placeholder="اكتب رأي الإدارة والملاحظات هنا..."
              aria-label="رأي الإدارة"
              className="w-full p-3 rounded-xl bg-[#101615] border border-dashed border-white/25 text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9] resize-y leading-7"
            />
          </div>

          {/* التاريخ المحدد للصرف: 2026/............./............. */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="font-extrabold text-slate-200 whitespace-nowrap shrink-0">
              التاريخ المحدد للصرف:
            </span>
            <div dir="ltr" className="inline-flex items-center gap-1.5">
              <input
                type="text"
                readOnly={isGuest}
                value={data.disbursementYear}
                onChange={(e) => onUpdate({ disbursementYear: normalizeDigits(e.target.value) })}
                placeholder="2026"
                aria-label="سنة الصرف"
                className="w-16 h-8 px-1.5 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
              <span className="font-bold text-slate-400">/</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.disbursementMonth}
                onChange={(e) => onUpdate({ disbursementMonth: normalizeDigits(e.target.value) })}
                placeholder="........"
                aria-label="شهر الصرف"
                className="w-16 h-8 px-1.5 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
              <span className="font-bold text-slate-400">/</span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.disbursementDay}
                onChange={(e) => onUpdate({ disbursementDay: normalizeDigits(e.target.value) })}
                placeholder="........"
                aria-label="يوم الصرف"
                className="w-16 h-8 px-1.5 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>

          {/* وسيلة صرف المبلغ: */}
          <div className="space-y-2.5 pt-1">
            <div className="font-extrabold text-slate-200">وسيلة صرف المبلغ:</div>
            <div className="flex flex-col gap-2.5 pr-3">
              <button
                type="button"
                disabled={isGuest}
                onClick={() => togglePaymentMethod('cash')}
                aria-pressed={data.paymentMethod === 'cash'}
                className="w-fit flex items-center gap-4 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-colors disabled:pointer-events-none"
              >
                <span className="font-bold text-slate-200 min-w-[56px] text-right">• نقداً</span>
                <span
                  className={`w-6 h-4 rounded-full border-2 transition-colors flex items-center justify-center ${
                    data.paymentMethod === 'cash'
                      ? 'bg-[#2955A0] border-[#4BB5A9]'
                      : 'bg-transparent border-white/40'
                  }`}
                />
              </button>

              <button
                type="button"
                disabled={isGuest}
                onClick={() => togglePaymentMethod('bank')}
                aria-pressed={data.paymentMethod === 'bank'}
                className="w-fit flex items-center gap-4 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-colors disabled:pointer-events-none"
              >
                <span className="font-bold text-slate-200 min-w-[56px] text-right">• البنك</span>
                <span
                  className={`w-6 h-4 rounded-full border-2 transition-colors flex items-center justify-center ${
                    data.paymentMethod === 'bank'
                      ? 'bg-[#2955A0] border-[#4BB5A9]'
                      : 'bg-transparent border-white/40'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Bottom Signatures */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-white/10">
            <div className="space-y-2 text-center sm:text-right">
              <div className="text-xs sm:text-sm font-extrabold text-slate-200">
                توقيع الموظف المختص
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={data.officerSignature}
                onChange={(e) => onUpdate({ officerSignature: e.target.value })}
                placeholder="..............................."
                aria-label="توقيع الموظف المختص"
                className="w-full sm:w-64 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <div className="text-xs sm:text-sm font-extrabold text-slate-200">
                توقيع المدير العام
              </div>
              <input
                type="text"
                readOnly={isGuest}
                value={data.generalManagerSignature}
                onChange={(e) => onUpdate({ generalManagerSignature: e.target.value })}
                placeholder="..............................."
                aria-label="توقيع المدير العام"
                className="w-full sm:w-64 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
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
 * Clean A4 printable replica matching the Disbursement Approval Form image.
 */
export function DisbursementApprovalPrintSheet({
  data,
  displayDate,
}: {
  data: DisbursementApprovalData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayDisbursementDate);
  const topIssueDate = data.issueDate.trim() || displayDate || todayAutoDate;
  const opinionLines = data.managementOpinion.trim();

  return (
    <div
      dir="rtl"
      className="w-full max-w-[800px] mx-auto bg-white text-black p-6 font-sans leading-relaxed"
    >
      {/* Top Logos Header */}
      <div className="flex items-center justify-between gap-4 border-b border-black/30 pb-3 mb-5">
        <img
          src={ESTABLISHMENT_LOGO_URL}
          alt="شعار مؤسسة طارق المطرفي"
          referrerPolicy="no-referrer"
          className="h-14 w-auto object-contain"
        />
        <img
          src={SEBAL_LOGO_URL}
          alt="شعار فندق سبال بلس"
          referrerPolicy="no-referrer"
          className="h-14 w-auto object-contain"
        />
      </div>

      {/* Top Row: الإدارة المالية & تحريراً في */}
      <div className="flex items-center justify-between text-sm font-bold mb-6">
        <div>
          <span>الإدارة المالية </span>
          <span className="inline-block min-w-[140px] border-b border-dotted border-black px-1 font-semibold">
            {data.financeDeptRef || '\u00A0'}
          </span>
        </div>

        <div>
          <span>تحريراً في: </span>
          <span dir="ltr" className="font-mono-num font-bold">
            {topIssueDate}
          </span>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-8 space-y-1">
        <h1 className="text-xl font-extrabold">نموذج تعميد بالصرف</h1>
        <div className="text-sm font-bold">(شركات / أفراد)</div>
      </div>

      {/* Body Fields */}
      <div className="space-y-5 text-sm">
        <div className="flex items-baseline gap-2">
          <span className="font-bold whitespace-nowrap">الطلب المقدم من السيد/</span>
          <span className="flex-1 border-b border-dotted border-black px-2 font-semibold">
            {data.applicantName || '\u00A0'}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="font-bold whitespace-nowrap">بشأن طلب صرف مبلغ قدرة (</span>
          <span
            dir="ltr"
            className="inline-block min-w-[80px] border-b border-dotted border-black text-center font-mono-num font-bold px-1"
          >
            {data.amountNumeric || '\u00A0'}
          </span>
          <span className="font-bold">)</span>
          <span className="flex-1 min-w-[200px] border-b border-dotted border-black px-2 font-semibold">
            {data.amountWords || '\u00A0'}
          </span>
          <span className="font-bold whitespace-nowrap">ريال سعودي.</span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-bold whitespace-nowrap">الخدمة المقدمة مقابل صرف المبلغ /</span>
          <span className="flex-1 border-b border-dotted border-black px-2 font-semibold text-center">
            {data.serviceDescription || '\u00A0'}
          </span>
        </div>

        {/* رأي الإدارة */}
        <div className="pt-2">
          <div className="text-right mb-3">
            <h2 className="inline-block text-sm font-extrabold underline underline-offset-4">
              رأي الإدارة
            </h2>
          </div>

          {opinionLines ? (
            <div className="min-h-[112px] border-b border-dotted border-black whitespace-pre-wrap leading-7 font-semibold py-1">
              {opinionLines}
            </div>
          ) : (
            <div className="space-y-7 pt-2">
              <div className="border-b border-dotted border-black" />
              <div className="border-b border-dotted border-black" />
              <div className="border-b border-dotted border-black" />
              <div className="border-b border-dotted border-black" />
            </div>
          )}
        </div>

        {/* التاريخ المحدد للصرف */}
        <div className="pt-4 flex items-center gap-2">
          <span className="font-bold">التاريخ المحدد للصرف:</span>
          <span dir="ltr" className="font-mono-num font-bold inline-flex items-center gap-1">
            <span>{data.disbursementYear || '2026'}</span>
            <span>/</span>
            <span className="inline-block min-w-[54px] border-b border-dotted border-black text-center">
              {data.disbursementMonth || '\u00A0'}
            </span>
            <span>/</span>
            <span className="inline-block min-w-[54px] border-b border-dotted border-black text-center">
              {data.disbursementDay || '\u00A0'}
            </span>
          </span>
        </div>

        {/* وسيلة صرف المبلغ */}
        <div className="pt-3 space-y-2.5">
          <div className="font-bold">وسيلة صرف المبلغ:</div>
          <div className="pr-4 space-y-2">
            <div className="flex items-center gap-5">
              <span className="font-bold min-w-[60px]">• نقداً</span>
              <span
                className={`inline-block w-6 h-3.5 rounded-full border-2 border-black ${
                  data.paymentMethod === 'cash' ? 'bg-black' : 'bg-white'
                }`}
              />
            </div>
            <div className="flex items-center gap-5">
              <span className="font-bold min-w-[60px]">• البنك</span>
              <span
                className={`inline-block w-6 h-3.5 rounded-full border-2 border-black ${
                  data.paymentMethod === 'bank' ? 'bg-black' : 'bg-white'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Signatures */}
      <div className="grid grid-cols-2 gap-16 text-sm font-bold text-black pt-16 mt-6">
        <div className="text-right space-y-4">
          <div>توقيع الموظف المختص</div>
          <div className="min-w-[160px] inline-block border-b border-dotted border-black text-center font-semibold">
            {data.officerSignature || '\u00A0'}
          </div>
        </div>

        <div className="text-left space-y-4">
          <div>توقيع المدير العام</div>
          <div className="min-w-[160px] inline-block border-b border-dotted border-black text-center font-semibold">
            {data.generalManagerSignature || '\u00A0'}
          </div>
        </div>
      </div>
    </div>
  );
}
