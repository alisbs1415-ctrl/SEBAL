import { useState } from 'react';
import { Archive, Calendar, Minus, Plus, Printer, Save, Trash2 } from 'lucide-react';
import type { CustodyReceiptData, CustodyReceiptRow } from '../types/hotel';
import { SEBAL_LOGO_URL, getTodayFormDate, normalizeDigits } from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface CustodyReceiptSheetProps {
  data: CustodyReceiptData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<CustodyReceiptData>) => void;
  onUpdateRow: (index: number, patch: Partial<CustodyReceiptRow>) => void;
  onAddRow: () => void;
  onRemoveRow?: () => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

export function CustodyReceiptSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onUpdateRow,
  onAddRow,
  onRemoveRow,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: CustodyReceiptSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const [logoError, setLogoError] = useState(false);

  const hasAnyContent = Boolean(
    data.receiverSignature.trim() ||
      data.receiverName.trim() ||
      data.receiverDate.trim() ||
      data.delivererSignature.trim() ||
      data.delivererName.trim() ||
      data.delivererDate.trim() ||
      data.rows.some(
        (r) =>
          r.itemDetails.trim() ||
          r.quantity.trim() ||
          r.condition.trim() ||
          r.value.trim() ||
          r.notes.trim()
      )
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
        <span>مسح نموذج استلام عهدة بالكامل</span>
      </button>

      {/* Main RTL Custody Receipt Sheet matching reference image + Sebal Plus logo */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-6 space-y-6"
      >
        {/* Top Header: Organization & Hotel (Right) + Sebal Plus Logo (Left) */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1 text-right">
            <input
              type="text"
              readOnly={isGuest}
              value={data.organizationAr}
              onChange={(e) => onUpdate({ organizationAr: e.target.value })}
              aria-label="اسم المؤسسة بالعربية"
              className="block w-full bg-transparent text-sm sm:text-base font-extrabold text-white focus:outline-none focus:bg-white/5 rounded px-1.5 py-0.5"
            />
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={data.organizationEn}
              onChange={(e) => onUpdate({ organizationEn: e.target.value })}
              aria-label="اسم المؤسسة بالإنجليزية"
              className="block w-full bg-transparent text-right text-xs sm:text-sm font-bold text-slate-300 focus:outline-none focus:bg-white/5 rounded px-1.5 py-0.5"
            />
            <input
              type="text"
              readOnly={isGuest}
              value={data.hotelAr}
              onChange={(e) => onUpdate({ hotelAr: e.target.value })}
              aria-label="اسم الفندق بالعربية"
              className="block w-full bg-transparent text-sm sm:text-base font-extrabold text-[#4BB5A9] focus:outline-none focus:bg-white/5 rounded px-1.5 py-0.5"
            />
            <input
              type="text"
              dir="ltr"
              readOnly={isGuest}
              value={data.hotelEn}
              onChange={(e) => onUpdate({ hotelEn: e.target.value })}
              aria-label="اسم الفندق بالإنجليزية"
              className="block w-full bg-transparent text-right text-xs sm:text-sm font-bold text-slate-300 focus:outline-none focus:bg-white/5 rounded px-1.5 py-0.5"
            />
          </div>

          <div className="shrink-0 flex flex-col items-end gap-2">
            <div className="rounded-xl bg-white px-3 py-1.5 shadow-sm border border-white/20">
              {!logoError ? (
                <img
                  src={SEBAL_LOGO_URL}
                  alt="شعار فندق سبال بلس"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              ) : (
                <span className="text-sm font-extrabold tracking-widest text-amber-800">SEBAL</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-[#4BB5A9]" />
              <span>التاريخ:</span>
              <span dir="ltr" className="font-mono-num font-bold text-[#4BB5A9]">
                {todayAutoDate}
              </span>
            </div>
          </div>
        </div>

        {/* Centered Title */}
        <div className="text-center">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">نموذج استلام عهدة.</h2>
        </div>

        {/* Main 6-Column Custody Table matching reference image */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-center table-fixed border border-white/25">
            <colgroup>
              <col className="w-[6%]" />
              <col className="w-[32%]" />
              <col className="w-[10%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[24%]" />
            </colgroup>
            <thead>
              <tr className="bg-[#232D2C] text-xs sm:text-sm font-bold text-white">
                <th className="border border-white/25 py-2.5 px-1" aria-label="الرقم" />
                <th className="border border-white/25 py-2.5 px-2">بيانات العهدة</th>
                <th className="border border-white/25 py-2.5 px-1">العدد</th>
                <th className="border border-white/25 py-2.5 px-1">الحالة</th>
                <th className="border border-white/25 py-2.5 px-1">القيمة</th>
                <th className="border border-white/25 py-2.5 px-2">ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, idx) => (
                <tr key={idx} className="bg-[#121817] hover:bg-white/[0.02] transition-colors">
                  <td className="border border-white/25 py-1.5 font-mono-num text-xs sm:text-sm font-bold text-slate-200 bg-[#1B2322]">
                    {idx + 1}
                  </td>
                  <td className="border border-white/25 p-0">
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={row.itemDetails}
                      onChange={(e) => onUpdateRow(idx, { itemDetails: e.target.value })}
                      placeholder={idx === 0 ? 'اكتب بيان العهدة...' : ''}
                      aria-label={`بيانات العهدة صف ${idx + 1}`}
                      className="w-full h-10 px-2.5 bg-transparent text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>
                  <td className="border border-white/25 p-0">
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      readOnly={isGuest}
                      value={row.quantity}
                      onChange={(e) =>
                        onUpdateRow(idx, { quantity: normalizeDigits(e.target.value) })
                      }
                      aria-label={`العدد صف ${idx + 1}`}
                      className="w-full h-10 px-1.5 bg-transparent text-center font-mono-num text-xs sm:text-sm font-bold text-[#4BB5A9] focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>
                  <td className="border border-white/25 p-0">
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={row.condition}
                      onChange={(e) => onUpdateRow(idx, { condition: e.target.value })}
                      aria-label={`الحالة صف ${idx + 1}`}
                      className="w-full h-10 px-1.5 bg-transparent text-center text-xs sm:text-sm text-white focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>
                  <td className="border border-white/25 p-0">
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      readOnly={isGuest}
                      value={row.value}
                      onChange={(e) =>
                        onUpdateRow(idx, { value: normalizeDigits(e.target.value) })
                      }
                      aria-label={`القيمة صف ${idx + 1}`}
                      className="w-full h-10 px-1.5 bg-transparent text-center font-mono-num text-xs sm:text-sm text-white focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>
                  <td className="border border-white/25 p-0">
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={row.notes}
                      onChange={(e) => onUpdateRow(idx, { notes: e.target.value })}
                      aria-label={`ملاحظات صف ${idx + 1}`}
                      className="w-full h-10 px-2 bg-transparent text-center text-xs sm:text-sm text-white focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add & Remove extra row buttons */}
        {!isGuest && (
          <div className="flex flex-wrap items-center justify-start gap-2">
            <button
              type="button"
              onClick={onAddRow}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/15 bg-[#101615] hover:border-[#4BB5A9]/50 text-xs font-bold text-slate-300 hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#4BB5A9]" />
              <span>إضافة صف</span>
            </button>

            {onRemoveRow && (
              <button
                type="button"
                onClick={onRemoveRow}
                disabled={data.rows.length <= 1}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold text-rose-300 hover:text-rose-200 transition-colors"
              >
                <Minus className="w-3.5 h-3.5 text-rose-400" />
                <span>مسح صف</span>
              </button>
            )}
          </div>
        )}

        {/* Pledge Sentence */}
        <p className="text-center text-sm sm:text-base font-bold text-slate-100 leading-relaxed pt-2">
          أقر أنا الموقع أدناه بأنني استلمت العهدة الموضحة أعلاه ، وأتعهد بالمحافظة عليه وإعادته
          الى الشركة عند الطلب .
        </p>

        {/* Receiver & Deliverer Signatures */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-white/10">
          {/* Receiver (Right in RTL) */}
          <div className="space-y-2.5 bg-[#101615] border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-28">
                التوقيع بالاستلام:
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.receiverSignature}
                onChange={(e) => onUpdate({ receiverSignature: e.target.value })}
                placeholder="......................"
                aria-label="التوقيع بالاستلام"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-28">
                الاسم :
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.receiverName}
                onChange={(e) => onUpdate({ receiverName: e.target.value })}
                placeholder="......................"
                aria-label="اسم المستلم"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-28">
                التاريخ:
              </span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.receiverDate}
                onChange={(e) => onUpdate({ receiverDate: normalizeDigits(e.target.value) })}
                placeholder="......................"
                aria-label="تاريخ الاستلام"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>

          {/* Deliverer (Left in RTL) */}
          <div className="space-y-2.5 bg-[#101615] border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-28">
                التوقيع بالتسليم:
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.delivererSignature}
                onChange={(e) => onUpdate({ delivererSignature: e.target.value })}
                placeholder="......................"
                aria-label="التوقيع بالتسليم"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-28">
                الاسم :
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.delivererName}
                onChange={(e) => onUpdate({ delivererName: e.target.value })}
                placeholder="......................"
                aria-label="اسم المسلم"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap w-28">
                التاريخ:
              </span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.delivererDate}
                onChange={(e) => onUpdate({ delivererDate: normalizeDigits(e.target.value) })}
                placeholder="......................"
                aria-label="تاريخ التسليم"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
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
 * Clean A4 black-and-white printable Custody Receipt replica matching reference image + Sebal Plus logo.
 */
export function CustodyReceiptPrintSheet({
  data,
  displayDate,
}: {
  data: CustodyReceiptData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDate = displayDate || todayAutoDate;

  return (
    <div dir="rtl" className="w-full max-w-[800px] mx-auto bg-white text-black p-6 font-sans">
      {/* Header: Organization/Hotel Right + Sebal Plus Logo & Date Left */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="text-right space-y-1 text-sm font-extrabold leading-snug">
          <div>{data.organizationAr || 'مؤسسة طارق المطرفي'}</div>
          <div dir="ltr" className="text-right text-xs font-bold">
            {data.organizationEn || 'Tariq Al-Mutrafi Establishment'}
          </div>
          <div>{data.hotelAr || 'فندق سبال بلس'}</div>
          <div dir="ltr" className="text-right text-xs font-bold">
            {data.hotelEn || 'Sebal Plus Hotel'}
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-2">
          <img
            src={SEBAL_LOGO_URL}
            alt="شعار فندق سبال بلس"
            referrerPolicy="no-referrer"
            className="h-16 w-auto object-contain"
          />
          <div className="text-xs font-bold">
            <span>التاريخ: </span>
            <span dir="ltr" className="font-mono-num">
              {topDate}
            </span>
          </div>
        </div>
      </div>

      {/* Centered Title */}
      <h1 className="text-center text-xl font-bold mb-6">نموذج استلام عهدة.</h1>

      {/* 6-Column Custody Table matching reference gray headers & index column */}
      <table className="w-full border-collapse text-center text-xs text-black border border-black table-fixed mb-10">
        <colgroup>
          <col className="w-[6%]" />
          <col className="w-[32%]" />
          <col className="w-[10%]" />
          <col className="w-[14%]" />
          <col className="w-[14%]" />
          <col className="w-[24%]" />
        </colgroup>
        <thead>
          <tr className="bg-[#D1D5DB] font-bold">
            <th className="border border-black py-2 px-1" />
            <th className="border border-black py-2 px-2">بيانات العهدة</th>
            <th className="border border-black py-2 px-1">العدد</th>
            <th className="border border-black py-2 px-1">الحالة</th>
            <th className="border border-black py-2 px-1">القيمة</th>
            <th className="border border-black py-2 px-2">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row, idx) => (
            <tr key={idx}>
              <td className="border border-black py-1.5 bg-[#D1D5DB] font-mono-num font-bold">
                {idx + 1}
              </td>
              <td className="border border-black py-1.5 px-2 font-semibold">
                {row.itemDetails || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-1 font-mono-num font-bold">
                {row.quantity || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-1">
                {row.condition || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-1 font-mono-num">
                {row.value || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-2">{row.notes || '\u00A0'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pledge Sentence */}
      <p className="text-right text-sm font-bold leading-relaxed mb-12">
        أقر أنا الموقع أدناه بأنني استلمت العهدة الموضحة أعلاه ، وأتعهد بالمحافظة عليه وإعادته
        الى الشركة عند الطلب .
      </p>

      {/* Bottom Signatures */}
      <div className="grid grid-cols-2 gap-12 text-xs font-bold pt-4">
        <div className="space-y-2 text-right">
          <div>
            <span>التوقيع بالاستلام: </span>
            <span className="font-semibold">
              {data.receiverSignature.trim() || '........................'}
            </span>
          </div>
          <div>
            <span>الاسم : </span>
            <span className="font-semibold">
              {data.receiverName.trim() || '........................'}
            </span>
          </div>
          <div>
            <span>التاريخ: </span>
            <span dir="ltr" className="font-mono-num font-semibold">
              {data.receiverDate.trim() || '........................'}
            </span>
          </div>
        </div>

        <div className="space-y-2 text-right">
          <div>
            <span>التوقيع بالتسليم: </span>
            <span className="font-semibold">
              {data.delivererSignature.trim() || '........................'}
            </span>
          </div>
          <div>
            <span>الاسم : </span>
            <span className="font-semibold">
              {data.delivererName.trim() || '........................'}
            </span>
          </div>
          <div>
            <span>التاريخ: </span>
            <span dir="ltr" className="font-mono-num font-semibold">
              {data.delivererDate.trim() || '........................'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
