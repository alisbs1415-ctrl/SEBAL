import { Archive, Calendar, Printer, Save, Trash2 } from 'lucide-react';
import type { FingerprintDeclarationData } from '../types/hotel';
import { getTodayFormDate, normalizeDigits } from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface FingerprintDeclarationSheetProps {
  data: FingerprintDeclarationData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<FingerprintDeclarationData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

export function FingerprintDeclarationSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: FingerprintDeclarationSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const hasAnyContent = Boolean(
    data.employeeName.trim() ||
      data.civilRegistry.trim() ||
      data.missedCheckIn ||
      data.checkInTime.trim() ||
      data.missedCheckOut ||
      data.checkOutTime.trim() ||
      data.permissionExcuse ||
      data.dayName.trim() ||
      data.date.trim() ||
      data.reason.trim() ||
      data.employeeSignature.trim() ||
      data.directManagerName.trim() ||
      data.directManagerSignature.trim() ||
      data.hrUnitManagerName.trim() ||
      data.hrUnitManagerSignature.trim() ||
      data.adminEfficiencyManagerName.trim() ||
      data.adminEfficiencyManagerSignature.trim()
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
        <span>مسح نموذج إقرار إضافة بصمة بالكامل</span>
      </button>

      {/* Interactive RTL Form matching the Fingerprint Addition Declaration reference */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-3 sm:p-6 space-y-4"
      >
        {/* Centered Title + Auto Date */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="w-28 hidden sm:block" />
          <h2 className="text-center text-base sm:text-xl font-extrabold text-white mx-auto sm:mx-0">
            نموذج إقرار إضافة بصمة
          </h2>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 w-full sm:w-28 justify-center sm:justify-end">
            <Calendar className="w-3.5 h-3.5 text-[#4BB5A9]" />
            <span>التاريخ:</span>
            <span dir="ltr" className="font-mono-num text-[#4BB5A9]">
              {todayAutoDate}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse border border-slate-500/80 text-xs sm:text-sm text-white">
            <colgroup>
              <col className="w-[18%]" />
              <col className="w-[30%]" />
              <col className="w-[18%]" />
              <col className="w-[34%]" />
            </colgroup>

            <tbody>
              {/* Section 1: البيانات */}
              <tr>
                <th
                  colSpan={4}
                  className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-slate-500/80 text-sm sm:text-base"
                >
                  البيانات
                </th>
              </tr>

              {/* Row 1: Employee Name & Civil Registry */}
              <tr>
                <td className="bg-[#1D2524] border border-slate-500/80 px-2.5 py-2.5 font-bold text-slate-200 text-center">
                  أقر أنا الموظف / ة :
                </td>
                <td className="bg-[#101615] border border-l-dotted border-slate-500/80 p-1.5">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.employeeName}
                    onChange={(e) => onUpdate({ employeeName: e.target.value })}
                    placeholder="اسم الموظف / ة"
                    aria-label="اسم الموظف أو الموظفة"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
                <td className="bg-[#1D2524] border border-r-dotted border-l-dotted border-slate-500/80 px-2.5 py-2.5 font-bold text-slate-200 text-center">
                  السجل المدني
                </td>
                <td className="bg-[#101615] border border-r-dotted border-slate-500/80 p-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    readOnly={isGuest}
                    value={data.civilRegistry}
                    onChange={(e) =>
                      onUpdate({ civilRegistry: normalizeDigits(e.target.value) })
                    }
                    placeholder="10xxxxxxxx"
                    aria-label="رقم السجل المدني"
                    className="w-full h-9 px-2 bg-transparent text-center font-mono-num font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
              </tr>

              {/* Row 2 (3 sub-rows): لم يتم قبول */}
              <tr>
                <td
                  rowSpan={3}
                  className="bg-[#1D2524] border border-slate-500/80 px-2.5 py-3 font-extrabold text-slate-200 text-center align-middle"
                >
                  لم يتم قبول
                </td>
                <td className="bg-[#101615] border border-b-dotted border-l-dotted border-slate-500/80 px-3 py-2">
                  <button
                    type="button"
                    disabled={isGuest}
                    onClick={() => onUpdate({ missedCheckIn: !data.missedCheckIn })}
                    aria-pressed={data.missedCheckIn}
                    className="w-full flex items-center justify-center gap-2.5 font-bold text-slate-100 hover:text-[#4BB5A9] transition-colors disabled:opacity-60"
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        data.missedCheckIn
                          ? 'border-[#4BB5A9] bg-[#4BB5A9]'
                          : 'border-slate-300 bg-transparent'
                      }`}
                    >
                      {data.missedCheckIn && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0B1211]" />
                      )}
                    </span>
                    <span>بصمة الدخول</span>
                  </button>
                </td>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-b-dotted border-r-dotted border-slate-500/80 px-3 py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-200 whitespace-nowrap">
                      وقت الدخول :
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      readOnly={isGuest}
                      value={data.checkInTime}
                      onChange={(e) =>
                        onUpdate({ checkInTime: normalizeDigits(e.target.value) })
                      }
                      placeholder="08:00 ص"
                      aria-label="وقت الدخول"
                      className="flex-1 h-8 px-2 bg-transparent border-b border-dotted border-slate-500/70 text-center font-mono-num font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
                    />
                  </div>
                </td>
              </tr>

              <tr>
                <td className="bg-[#101615] border border-t-dotted border-b-dotted border-l-dotted border-slate-500/80 px-3 py-2">
                  <button
                    type="button"
                    disabled={isGuest}
                    onClick={() => onUpdate({ missedCheckOut: !data.missedCheckOut })}
                    aria-pressed={data.missedCheckOut}
                    className="w-full flex items-center justify-center gap-2.5 font-bold text-slate-100 hover:text-[#4BB5A9] transition-colors disabled:opacity-60"
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        data.missedCheckOut
                          ? 'border-[#4BB5A9] bg-[#4BB5A9]'
                          : 'border-slate-300 bg-transparent'
                      }`}
                    >
                      {data.missedCheckOut && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0B1211]" />
                      )}
                    </span>
                    <span>بصمة الخروج</span>
                  </button>
                </td>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-t-dotted border-b-dotted border-r-dotted border-slate-500/80 px-3 py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-200 whitespace-nowrap">
                      وقت الخروج :
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      readOnly={isGuest}
                      value={data.checkOutTime}
                      onChange={(e) =>
                        onUpdate({ checkOutTime: normalizeDigits(e.target.value) })
                      }
                      placeholder="04:00 م"
                      aria-label="وقت الخروج"
                      className="flex-1 h-8 px-2 bg-transparent border-b border-dotted border-slate-500/70 text-center font-mono-num font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
                    />
                  </div>
                </td>
              </tr>

              <tr>
                <td
                  colSpan={3}
                  className="bg-[#101615] border border-t-dotted border-slate-500/80 px-3 py-2.5"
                >
                  <button
                    type="button"
                    disabled={isGuest}
                    onClick={() => onUpdate({ permissionExcuse: !data.permissionExcuse })}
                    aria-pressed={data.permissionExcuse}
                    className="w-full flex items-center justify-center gap-2.5 font-bold text-slate-100 hover:text-[#4BB5A9] transition-colors disabled:opacity-60"
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        data.permissionExcuse
                          ? 'border-[#4BB5A9] bg-[#4BB5A9]'
                          : 'border-slate-300 bg-transparent'
                      }`}
                    >
                      {data.permissionExcuse && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0B1211]" />
                      )}
                    </span>
                    <span>استئذان ( ضرورة إرفاق صورة من نموذج الاستئذان المعتمد )</span>
                  </button>
                </td>
              </tr>

              {/* Row 3: Day & Date */}
              <tr>
                <td className="bg-[#1D2524] border border-slate-500/80 px-2.5 py-2.5 font-bold text-slate-200 text-center">
                  اليوم
                </td>
                <td className="bg-[#101615] border border-l-dotted border-slate-500/80 p-1.5">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.dayName}
                    onChange={(e) => onUpdate({ dayName: e.target.value })}
                    placeholder="الأحد / الإثنين..."
                    aria-label="اليوم"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
                <td className="bg-[#1D2524] border border-r-dotted border-l-dotted border-slate-500/80 px-2.5 py-2.5 font-bold text-slate-200 text-center">
                  التاريخ
                </td>
                <td className="bg-[#101615] border border-r-dotted border-slate-500/80 p-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    readOnly={isGuest}
                    value={data.date}
                    onChange={(e) => onUpdate({ date: normalizeDigits(e.target.value) })}
                    placeholder="2026/12/01"
                    aria-label="التاريخ"
                    className="w-full h-9 px-2 bg-transparent text-center font-mono-num font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
              </tr>

              {/* Row 4: Reason */}
              <tr>
                <td className="bg-[#1D2524] border border-slate-500/80 px-2.5 py-2.5 font-bold text-slate-200 text-center">
                  السبب
                </td>
                <td colSpan={3} className="bg-[#101615] border border-slate-500/80 p-1.5">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.reason}
                    onChange={(e) => onUpdate({ reason: e.target.value })}
                    placeholder="اكتب سبب عدم قبول البصمة أو الاستئذان..."
                    aria-label="السبب"
                    className="w-full h-9 px-3 bg-transparent text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
              </tr>

              {/* Row 5: Employee Signature */}
              <tr>
                <td className="bg-[#1D2524] border border-slate-500/80 px-2.5 py-2.5 font-bold text-slate-200 text-center">
                  توقيع الموظف / ة :
                </td>
                <td colSpan={3} className="bg-[#101615] border border-slate-500/80 p-1.5">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.employeeSignature}
                    onChange={(e) => onUpdate({ employeeSignature: e.target.value })}
                    placeholder="توقيع الموظف / ة"
                    aria-label="توقيع الموظف أو الموظفة"
                    className="w-full h-9 px-3 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
              </tr>

              {/* Section 2: اعتماد الرئيس المباشر */}
              <tr>
                <th
                  colSpan={4}
                  className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-slate-500/80 text-sm sm:text-base"
                >
                  اعتماد الرئيس المباشر
                </th>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="bg-[#1D2524] border border-b-dotted border-l-dotted border-slate-500/80 py-2 px-3 text-center font-bold text-slate-200"
                >
                  الاسم
                </td>
                <td
                  colSpan={2}
                  className="bg-[#1D2524] border border-b-dotted border-r-dotted border-slate-500/80 py-2 px-3 text-center font-bold text-slate-200"
                >
                  التوقيع
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-t-dotted border-l-dotted border-slate-500/80 p-1.5"
                >
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.directManagerName}
                    onChange={(e) => onUpdate({ directManagerName: e.target.value })}
                    placeholder="اسم الرئيس المباشر"
                    aria-label="اسم الرئيس المباشر"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-t-dotted border-r-dotted border-slate-500/80 p-1.5"
                >
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.directManagerSignature}
                    onChange={(e) => onUpdate({ directManagerSignature: e.target.value })}
                    placeholder="توقيع الرئيس المباشر"
                    aria-label="توقيع الرئيس المباشر"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
              </tr>

              {/* Section 3: مدير/ة وحدة الموارد البشرية */}
              <tr>
                <th
                  colSpan={4}
                  className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-slate-500/80 text-sm sm:text-base"
                >
                  مدير/ة وحدة الموارد البشرية
                </th>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="bg-[#1D2524] border border-b-dotted border-l-dotted border-slate-500/80 py-2 px-3 text-center font-bold text-slate-200"
                >
                  الاسم
                </td>
                <td
                  colSpan={2}
                  className="bg-[#1D2524] border border-b-dotted border-r-dotted border-slate-500/80 py-2 px-3 text-center font-bold text-slate-200"
                >
                  التوقيع
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-t-dotted border-l-dotted border-slate-500/80 p-1.5"
                >
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.hrUnitManagerName}
                    onChange={(e) => onUpdate({ hrUnitManagerName: e.target.value })}
                    placeholder="اسم مدير/ة الموارد البشرية"
                    aria-label="اسم مدير أو مديرة وحدة الموارد البشرية"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-t-dotted border-r-dotted border-slate-500/80 p-1.5"
                >
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.hrUnitManagerSignature}
                    onChange={(e) => onUpdate({ hrUnitManagerSignature: e.target.value })}
                    placeholder="التوقيع"
                    aria-label="توقيع مدير أو مديرة وحدة الموارد البشرية"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
              </tr>

              {/* Section 4: مدير/ة الكفاءة الإدارية */}
              <tr>
                <th
                  colSpan={4}
                  className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-slate-500/80 text-sm sm:text-base"
                >
                  مدير/ة الكفاءة الإدارية
                </th>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="bg-[#1D2524] border border-b-dotted border-l-dotted border-slate-500/80 py-2 px-3 text-center font-bold text-slate-200"
                >
                  الاسم
                </td>
                <td
                  colSpan={2}
                  className="bg-[#1D2524] border border-b-dotted border-r-dotted border-slate-500/80 py-2 px-3 text-center font-bold text-slate-200"
                >
                  التوقيع
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-t-dotted border-l-dotted border-slate-500/80 p-1.5"
                >
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.adminEfficiencyManagerName}
                    onChange={(e) => onUpdate({ adminEfficiencyManagerName: e.target.value })}
                    placeholder="اسم مدير/ة الكفاءة الإدارية"
                    aria-label="اسم مدير أو مديرة الكفاءة الإدارية"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
                <td
                  colSpan={2}
                  className="bg-[#101615] border border-t-dotted border-r-dotted border-slate-500/80 p-1.5"
                >
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.adminEfficiencyManagerSignature}
                    onChange={(e) =>
                      onUpdate({ adminEfficiencyManagerSignature: e.target.value })
                    }
                    placeholder="التوقيع"
                    aria-label="توقيع مدير أو مديرة الكفاءة الإدارية"
                    className="w-full h-9 px-2 bg-transparent text-center font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/5 rounded"
                  />
                </td>
              </tr>
            </tbody>
          </table>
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
 * Clean A4 printable replica matching the attached Fingerprint Addition Declaration image.
 */
export function FingerprintDeclarationPrintSheet({
  data,
  displayDate,
}: {
  data: FingerprintDeclarationData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDate = displayDate || todayAutoDate;

  return (
    <div
      dir="rtl"
      className="w-full max-w-[780px] mx-auto bg-white text-black px-5 py-6 font-sans"
    >
      {/* Centered Title + Left Auto Date */}
      <div className="grid grid-cols-3 items-center gap-2 mb-5">
        <div />
        <h1 className="text-center text-xl font-extrabold whitespace-nowrap">
          نموذج إقرار إضافة بصمة
        </h1>
        <div className="text-left text-xs font-bold">
          <span>التاريخ: </span>
          <span dir="ltr" className="font-mono-num">
            {topDate}
          </span>
        </div>
      </div>

      <table className="w-full border-collapse border border-black text-xs leading-relaxed">
        <colgroup>
          <col className="w-[18%]" />
          <col className="w-[30%]" />
          <col className="w-[18%]" />
          <col className="w-[34%]" />
        </colgroup>

        <tbody>
          {/* Header 1: البيانات */}
          <tr>
            <th
              colSpan={4}
              className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-black text-sm"
            >
              البيانات
            </th>
          </tr>

          {/* Row 1 */}
          <tr>
            <td className="bg-[#D9DCDF] border border-black px-2 py-2.5 text-center font-bold">
              أقر أنا الموظف / ة :
            </td>
            <td className="border border-black border-l-dotted px-2.5 py-2.5 text-center font-bold">
              {data.employeeName.trim() || '\u00A0'}
            </td>
            <td className="bg-[#D9DCDF] border border-black border-r-dotted border-l-dotted px-2 py-2.5 text-center font-bold">
              السجل المدني
            </td>
            <td
              dir="ltr"
              className="border border-black border-r-dotted px-2.5 py-2.5 text-center font-mono-num font-bold"
            >
              {data.civilRegistry.trim() || '\u00A0'}
            </td>
          </tr>

          {/* Row 2 (3 rows) */}
          <tr>
            <td
              rowSpan={3}
              className="bg-[#D9DCDF] border border-black px-2 py-3 text-center font-bold align-middle"
            >
              لم يتم قبول
            </td>
            <td className="border border-black border-b-dotted border-l-dotted px-3 py-2 text-center font-semibold">
              <span className="inline-flex items-center justify-center gap-2">
                <span className="text-sm font-bold leading-none">
                  {data.missedCheckIn ? '●' : '○'}
                </span>
                <span>بصمة الدخول</span>
              </span>
            </td>
            <td
              colSpan={2}
              className="border border-black border-b-dotted border-r-dotted px-3 py-2 text-center font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <span>وقت الدخول :</span>
                <span dir="ltr" className="font-mono-num font-bold">
                  {data.checkInTime.trim() || ''}
                </span>
              </span>
            </td>
          </tr>

          <tr>
            <td className="border border-black border-t-dotted border-b-dotted border-l-dotted px-3 py-2 text-center font-semibold">
              <span className="inline-flex items-center justify-center gap-2">
                <span className="text-sm font-bold leading-none">
                  {data.missedCheckOut ? '●' : '○'}
                </span>
                <span>بصمة الخروج</span>
              </span>
            </td>
            <td
              colSpan={2}
              className="border border-black border-t-dotted border-b-dotted border-r-dotted px-3 py-2 text-center font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <span>وقت الخروج :</span>
                <span dir="ltr" className="font-mono-num font-bold">
                  {data.checkOutTime.trim() || ''}
                </span>
              </span>
            </td>
          </tr>

          <tr>
            <td
              colSpan={3}
              className="border border-black border-t-dotted px-3 py-2 text-center font-semibold"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <span className="text-sm font-bold leading-none">
                  {data.permissionExcuse ? '●' : '○'}
                </span>
                <span>استئذان ( ضرورة إرفاق صورة من نموذج الاستئذان المعتمد )</span>
              </span>
            </td>
          </tr>

          {/* Row 3 */}
          <tr>
            <td className="bg-[#D9DCDF] border border-black px-2 py-2.5 text-center font-bold">
              اليوم
            </td>
            <td className="border border-black border-l-dotted px-2.5 py-2.5 text-center font-bold">
              {data.dayName.trim() || '\u00A0'}
            </td>
            <td className="bg-[#D9DCDF] border border-black border-r-dotted border-l-dotted px-2 py-2.5 text-center font-bold">
              التاريخ
            </td>
            <td
              dir="ltr"
              className="border border-black border-r-dotted px-2.5 py-2.5 text-center font-mono-num font-bold"
            >
              {data.date.trim() || '\u00A0'}
            </td>
          </tr>

          {/* Row 4 */}
          <tr>
            <td className="bg-[#D9DCDF] border border-black px-2 py-2.5 text-center font-bold">
              السبب
            </td>
            <td colSpan={3} className="border border-black px-3 py-2.5 text-right font-semibold">
              {data.reason.trim() || '\u00A0'}
            </td>
          </tr>

          {/* Row 5 */}
          <tr>
            <td className="bg-[#D9DCDF] border border-black px-2 py-2.5 text-center font-bold">
              توقيع الموظف / ة :
            </td>
            <td colSpan={3} className="border border-black px-3 py-2.5 text-center font-bold">
              {data.employeeSignature.trim() || '\u00A0'}
            </td>
          </tr>

          {/* Header 2: اعتماد الرئيس المباشر */}
          <tr>
            <th
              colSpan={4}
              className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-black text-sm"
            >
              اعتماد الرئيس المباشر
            </th>
          </tr>
          <tr>
            <td
              colSpan={2}
              className="bg-[#D9DCDF] border border-black border-b-dotted border-l-dotted py-2 px-3 text-center font-bold"
            >
              الاسم
            </td>
            <td
              colSpan={2}
              className="bg-[#D9DCDF] border border-black border-b-dotted border-r-dotted py-2 px-3 text-center font-bold"
            >
              التوقيع
            </td>
          </tr>
          <tr>
            <td
              colSpan={2}
              className="border border-black border-t-dotted border-l-dotted py-3 px-3 text-center font-bold h-10"
            >
              {data.directManagerName.trim() || '\u00A0'}
            </td>
            <td
              colSpan={2}
              className="border border-black border-t-dotted border-r-dotted py-3 px-3 text-center font-bold h-10"
            >
              {data.directManagerSignature.trim() || '\u00A0'}
            </td>
          </tr>

          {/* Header 3: مدير/ة وحدة الموارد البشرية */}
          <tr>
            <th
              colSpan={4}
              className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-black text-sm"
            >
              مدير/ة وحدة الموارد البشرية
            </th>
          </tr>
          <tr>
            <td
              colSpan={2}
              className="bg-[#D9DCDF] border border-black border-b-dotted border-l-dotted py-2 px-3 text-center font-bold"
            >
              الاسم
            </td>
            <td
              colSpan={2}
              className="bg-[#D9DCDF] border border-black border-b-dotted border-r-dotted py-2 px-3 text-center font-bold"
            >
              التوقيع
            </td>
          </tr>
          <tr>
            <td
              colSpan={2}
              className="border border-black border-t-dotted border-l-dotted py-3 px-3 text-center font-bold h-10"
            >
              {data.hrUnitManagerName.trim() || '\u00A0'}
            </td>
            <td
              colSpan={2}
              className="border border-black border-t-dotted border-r-dotted py-3 px-3 text-center font-bold h-10"
            >
              {data.hrUnitManagerSignature.trim() || '\u00A0'}
            </td>
          </tr>

          {/* Header 4: مدير/ة الكفاءة الإدارية */}
          <tr>
            <th
              colSpan={4}
              className="bg-[#0E7480] text-white font-extrabold text-center py-2 px-3 border border-black text-sm"
            >
              مدير/ة الكفاءة الإدارية
            </th>
          </tr>
          <tr>
            <td
              colSpan={2}
              className="bg-[#D9DCDF] border border-black border-b-dotted border-l-dotted py-2 px-3 text-center font-bold"
            >
              الاسم
            </td>
            <td
              colSpan={2}
              className="bg-[#D9DCDF] border border-black border-b-dotted border-r-dotted py-2 px-3 text-center font-bold"
            >
              التوقيع
            </td>
          </tr>
          <tr>
            <td
              colSpan={2}
              className="border border-black border-t-dotted border-l-dotted py-3 px-3 text-center font-bold h-10"
            >
              {data.adminEfficiencyManagerName.trim() || '\u00A0'}
            </td>
            <td
              colSpan={2}
              className="border border-black border-t-dotted border-r-dotted py-3 px-3 text-center font-bold h-10"
            >
              {data.adminEfficiencyManagerSignature.trim() || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
