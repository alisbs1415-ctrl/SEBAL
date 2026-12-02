import { useEffect, useState } from 'react';
import { Archive, Minus, Plus, Printer, Save, Trash2 } from 'lucide-react';
import type { PurchaseOrderData, PurchaseOrderRow } from '../types/hotel';
import {
  PURCHASE_LOGO_URL,
  getTodayPurchaseDate,
  normalizeDigits,
} from '../utils/roomHelpers';

interface PurchaseOrderSheetProps {
  purchaseOrder: PurchaseOrderData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<PurchaseOrderData>) => void;
  onUpdateRow: (index: number, patch: Partial<PurchaseOrderRow>) => void;
  onAddRow: () => void;
  onRemoveRow?: () => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

function useTodayPurchaseDateString(): string {
  const [today, setToday] = useState(() => getTodayPurchaseDate());

  useEffect(() => {
    const refresh = () => {
      const next = getTodayPurchaseDate();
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

export function PurchaseOrderSheet({
  purchaseOrder,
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
}: PurchaseOrderSheetProps) {
  const todayAutoDate = useTodayPurchaseDateString();
  const [logoError, setLogoError] = useState(false);

  const displayDate = purchaseOrder.date.trim() || todayAutoDate;

  const hasAnyContent = Boolean(
    purchaseOrder.orderNumber.trim() ||
      purchaseOrder.deptHeadSignature.trim() ||
      purchaseOrder.purchasingManagerSignature.trim() ||
      purchaseOrder.financeManagerSignature.trim() ||
      purchaseOrder.storekeeperSignature.trim() ||
      purchaseOrder.rows.some(
        (r) =>
          r.supplyOrderNo.trim() ||
          r.supplierName.trim() ||
          r.unitPrice.trim() ||
          r.quantity.trim() ||
          r.unit.trim() ||
          r.itemName.trim()
      )
  );

  return (
    <div className="space-y-3.5">
      {/* Top Clear Button matching Vault / Accounts / Leave */}
      <button
        type="button"
        onClick={onRequestClear}
        disabled={!hasAnyContent || isGuest}
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
      >
        <Trash2 className="w-4 h-4 text-rose-400" />
        <span>مسح طلب الشراء بالكامل</span>
      </button>

      {/* Main RTL Sheet matching the Excel Purchase Order template */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-6 space-y-5"
      >
        {/* Top Row: Organization Name (Right) + SEBAL Logo (Left) */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <input
            type="text"
            readOnly={isGuest}
            value={purchaseOrder.organizationName}
            onChange={(e) => onUpdate({ organizationName: e.target.value })}
            aria-label="اسم المؤسسة"
            className="flex-1 min-w-[240px] bg-transparent text-right text-sm sm:text-base font-bold text-slate-100 focus:outline-none focus:bg-white/5 rounded px-2 py-1"
          />

          <div className="shrink-0 rounded-xl bg-white px-3 py-1.5 shadow-sm border border-white/20">
            {!logoError ? (
              <img
                src={PURCHASE_LOGO_URL}
                alt="شعار فندق سبال بلس"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-12 sm:h-14 w-auto object-contain"
              />
            ) : (
              <span className="text-sm font-extrabold tracking-widest text-amber-800">SEBAL</span>
            )}
          </div>
        </div>

        {/* Sub-header Metadata matching screenshot layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Right section: طلب شراء + رقم / */}
          <div className="md:col-span-5 flex flex-col items-center justify-center gap-3 pt-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white">طلب شراء</h2>
            <div className="flex items-center gap-2 w-full max-w-[240px] justify-center">
              <span className="text-sm font-bold text-slate-200 whitespace-nowrap">
                رقـــــم /
              </span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={purchaseOrder.orderNumber}
                onChange={(e) => onUpdate({ orderNumber: normalizeDigits(e.target.value) })}
                placeholder="........"
                aria-label="رقم طلب الشراء"
                className="w-32 h-9 px-2 bg-[#101615] border border-white/15 rounded-lg text-center font-mono-num text-sm font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>

          {/* Left section: الفندق / القسم / التاريخ */}
          <div className="md:col-span-7 space-y-2">
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 sm:col-span-3 text-sm font-bold text-slate-200">
                الفندق &nbsp; /
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={purchaseOrder.hotelName}
                onChange={(e) => onUpdate({ hotelName: e.target.value })}
                placeholder="فندق سبال بلس"
                aria-label="الفندق"
                className="col-span-8 sm:col-span-9 h-9 px-3 bg-[#101615] border border-white/15 rounded-lg text-center text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 sm:col-span-3 text-sm font-bold text-slate-200">
                القسم &nbsp; /
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={purchaseOrder.departmentName}
                onChange={(e) => onUpdate({ departmentName: e.target.value })}
                placeholder="الإدارة المالية"
                aria-label="القسم"
                className="col-span-8 sm:col-span-9 h-9 px-3 bg-[#101615] border border-white/15 rounded-lg text-center text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 sm:col-span-3 text-sm font-bold text-slate-200">
                التاريخ
              </span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={displayDate}
                onChange={(e) => onUpdate({ date: normalizeDigits(e.target.value) })}
                aria-label="التاريخ"
                className="col-span-8 sm:col-span-9 h-9 px-3 bg-[#101615] border border-white/15 rounded-lg text-center font-mono-num text-sm font-bold text-amber-300 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>
        </div>

        {/* Main 7-Column RTL Table matching screenshot */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-center table-fixed border border-white/25">
            <colgroup>
              <col className="w-[5%]" />
              <col className="w-[13%]" />
              <col className="w-[21%]" />
              <col className="w-[10%]" />
              <col className="w-[9%]" />
              <col className="w-[9%]" />
              <col className="w-[33%]" />
            </colgroup>

            <thead>
              <tr className="bg-[#232D2C] text-xs sm:text-sm font-bold text-white">
                <th className="border border-white/25 py-2.5 px-1">م</th>
                <th className="border border-white/25 py-2.5 px-1">امر توريد رقم</th>
                <th className="border border-white/25 py-2.5 px-1">اسم المورد</th>
                <th className="border border-white/25 py-2.5 px-1">س . الوحدة</th>
                <th className="border border-white/25 py-2.5 px-1">الكمية</th>
                <th className="border border-white/25 py-2.5 px-1">الوحدة</th>
                <th className="border border-white/25 py-2.5 px-2">اسم الصنف</th>
              </tr>
            </thead>

            <tbody>
              {purchaseOrder.rows.map((row, idx) => (
                <tr key={idx} className="bg-[#121817] hover:bg-white/[0.02] transition-colors">
                  <td className="border border-white/20 py-1 font-mono-num text-xs font-bold text-slate-300 bg-[#18201F]">
                    {idx + 1}
                  </td>

                  <td className="border border-white/20 p-0">
                    <input
                      type="text"
                      dir="ltr"
                      readOnly={isGuest}
                      value={row.supplyOrderNo}
                      onChange={(e) =>
                        onUpdateRow(idx, { supplyOrderNo: normalizeDigits(e.target.value) })
                      }
                      aria-label={`أمر توريد رقم صف ${idx + 1}`}
                      className="w-full h-9 px-1.5 bg-transparent text-center font-mono-num text-xs sm:text-sm text-white focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>

                  <td className="border border-white/20 p-0">
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={row.supplierName}
                      onChange={(e) => onUpdateRow(idx, { supplierName: e.target.value })}
                      aria-label={`اسم المورد صف ${idx + 1}`}
                      className="w-full h-9 px-1.5 bg-transparent text-center text-xs sm:text-sm text-white focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>

                  <td className="border border-white/20 p-0">
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      readOnly={isGuest}
                      value={row.unitPrice}
                      onChange={(e) =>
                        onUpdateRow(idx, { unitPrice: normalizeDigits(e.target.value) })
                      }
                      aria-label={`سعر الوحدة صف ${idx + 1}`}
                      className="w-full h-9 px-1 bg-transparent text-center font-mono-num text-xs sm:text-sm text-white focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>

                  <td className="border border-white/20 p-0">
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      readOnly={isGuest}
                      value={row.quantity}
                      onChange={(e) =>
                        onUpdateRow(idx, { quantity: normalizeDigits(e.target.value) })
                      }
                      aria-label={`الكمية صف ${idx + 1}`}
                      className="w-full h-9 px-1 bg-transparent text-center font-mono-num text-xs sm:text-sm font-bold text-[#4BB5A9] focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>

                  <td className="border border-white/20 p-0">
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={row.unit}
                      onChange={(e) => onUpdateRow(idx, { unit: e.target.value })}
                      placeholder={idx === 0 ? 'حبة' : ''}
                      aria-label={`الوحدة صف ${idx + 1}`}
                      className="w-full h-9 px-1 bg-transparent text-center text-xs sm:text-sm text-white placeholder:text-slate-700 focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>

                  <td className="border border-white/20 p-0">
                    <input
                      type="text"
                      readOnly={isGuest}
                      value={row.itemName}
                      onChange={(e) => onUpdateRow(idx, { itemName: e.target.value })}
                      placeholder={idx === 0 ? 'اكتب اسم الصنف...' : ''}
                      aria-label={`اسم الصنف صف ${idx + 1}`}
                      className="w-full h-9 px-2.5 bg-transparent text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-700 focus:outline-none focus:bg-[#4BB5A9]/10"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add & Remove row buttons */}
        {!isGuest && (
          <div className="flex flex-wrap items-center justify-start gap-2">
            <button
              type="button"
              onClick={onAddRow}
              disabled={purchaseOrder.rows.length >= 60}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/15 bg-[#101615] hover:border-[#4BB5A9]/50 disabled:opacity-45 disabled:pointer-events-none text-xs font-bold text-slate-300 hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#4BB5A9]" />
              <span>إضافة صف</span>
            </button>

            {onRemoveRow && (
              <button
                type="button"
                onClick={onRemoveRow}
                disabled={purchaseOrder.rows.length <= 1}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-rose-500/30 bg-[#101615] hover:border-rose-400/60 hover:bg-rose-500/10 disabled:opacity-45 disabled:pointer-events-none text-xs font-bold text-rose-300 hover:text-rose-200 transition-colors"
              >
                <Minus className="w-3.5 h-3.5 text-rose-400" />
                <span>مسح صف</span>
              </button>
            )}
          </div>
        )}

        {/* Bottom 4 Signatures matching screenshot */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-white/10 text-center">
          <div>
            <div className="text-xs sm:text-sm font-bold text-slate-200 mb-1.5">رئيس القسم</div>
            <input
              type="text"
              readOnly={isGuest}
              value={purchaseOrder.deptHeadSignature}
              onChange={(e) => onUpdate({ deptHeadSignature: e.target.value })}
              placeholder=".........................."
              aria-label="توقيع رئيس القسم"
              className="w-full h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          <div>
            <div className="text-xs sm:text-sm font-bold text-slate-200 mb-1.5">
              مدير المشتريات
            </div>
            <input
              type="text"
              readOnly={isGuest}
              value={purchaseOrder.purchasingManagerSignature}
              onChange={(e) => onUpdate({ purchasingManagerSignature: e.target.value })}
              placeholder=".........................."
              aria-label="توقيع مدير المشتريات"
              className="w-full h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          <div>
            <div className="text-xs sm:text-sm font-bold text-slate-200 mb-1.5">المدير المالى</div>
            <input
              type="text"
              readOnly={isGuest}
              value={purchaseOrder.financeManagerSignature}
              onChange={(e) => onUpdate({ financeManagerSignature: e.target.value })}
              placeholder=".........................."
              aria-label="توقيع المدير المالي"
              className="w-full h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>

          <div>
            <div className="text-xs sm:text-sm font-bold text-slate-200 mb-1.5">امين المستودع</div>
            <input
              type="text"
              readOnly={isGuest}
              value={purchaseOrder.storekeeperSignature}
              onChange={(e) => onUpdate({ storekeeperSignature: e.target.value })}
              placeholder=".........................."
              aria-label="توقيع أمين المستودع"
              className="w-full h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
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
 * Clean A4 printable replica matching the reference Purchase Order Excel sheet & SEBAL logo.
 */
export function PurchaseOrderPrintSheet({ purchaseOrder }: { purchaseOrder: PurchaseOrderData }) {
  const todayAutoDate = useTodayPurchaseDateString();
  const displayDate = purchaseOrder.date.trim() || todayAutoDate;

  return (
    <div dir="rtl" className="w-full max-w-[820px] mx-auto bg-white text-black p-3 font-sans">
      {/* Top Row: Organization Right + SEBAL Logo Left */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="pt-4 text-sm font-bold text-black">
          {purchaseOrder.organizationName}
        </div>
        <div className="shrink-0">
          <img
            src={PURCHASE_LOGO_URL}
            alt="شعار فندق سبال بلس"
            referrerPolicy="no-referrer"
            className="h-14 w-auto object-contain"
          />
        </div>
      </div>

      {/* Sub-header Metadata matching Excel sheet */}
      <table className="w-full border-collapse text-xs font-bold text-black mb-3 table-fixed">
        <colgroup>
          <col className="w-[40%]" />
          <col className="w-[14%]" />
          <col className="w-[46%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="py-1 text-center text-base font-bold">طلب شراء</td>
            <td className="py-1 text-right">الفندق &nbsp; /</td>
            <td className="py-1 text-right font-bold">{purchaseOrder.hotelName}</td>
          </tr>
          <tr>
            <td className="py-1 text-center">
              <span>رقــــــم / </span>
              <span dir="ltr" className="font-mono-num">
                {purchaseOrder.orderNumber || '\u00A0'}
              </span>
            </td>
            <td className="py-1 text-right">القسم &nbsp; /</td>
            <td className="py-1 text-right font-bold">{purchaseOrder.departmentName}</td>
          </tr>
          <tr>
            <td className="py-1" />
            <td className="py-1 text-right">التاريخ</td>
            <td dir="ltr" className="py-1 text-right font-mono-num font-bold">
              {displayDate}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Main 7-Column Table */}
      <table className="w-full border-collapse text-center text-xs text-black border border-black table-fixed mb-6">
        <colgroup>
          <col className="w-[5%]" />
          <col className="w-[13%]" />
          <col className="w-[21%]" />
          <col className="w-[10%]" />
          <col className="w-[9%]" />
          <col className="w-[9%]" />
          <col className="w-[33%]" />
        </colgroup>
        <thead>
          <tr className="bg-[#DCE3EA] font-bold">
            <th className="border border-black py-2 px-1">م</th>
            <th className="border border-black py-2 px-1">امر توريد رقم</th>
            <th className="border border-black py-2 px-1">اسم المورد</th>
            <th className="border border-black py-2 px-1">س . الوحدة</th>
            <th className="border border-black py-2 px-1">الكمية</th>
            <th className="border border-black py-2 px-1">الوحدة</th>
            <th className="border border-black py-2 px-2">اسم الصنف</th>
          </tr>
        </thead>
        <tbody>
          {purchaseOrder.rows.map((row, idx) => (
            <tr key={idx}>
              <td className="border border-black py-1.5 font-mono-num font-bold">{idx + 1}</td>
              <td className="border border-black py-1.5 px-1 font-mono-num">
                {row.supplyOrderNo || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-1">{row.supplierName || '\u00A0'}</td>
              <td className="border border-black py-1.5 px-1 font-mono-num">
                {row.unitPrice || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-1 font-mono-num font-bold">
                {row.quantity || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-1 font-semibold">
                {row.unit || '\u00A0'}
              </td>
              <td className="border border-black py-1.5 px-2 font-semibold">
                {row.itemName || '\u00A0'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Bottom 4 Signatures */}
      <div className="grid grid-cols-4 gap-4 text-center text-xs font-bold text-black pt-2">
        <div>
          <div className="mb-3">رئيس القسم</div>
          <div className="min-h-[18px] text-[11px] font-semibold">
            {purchaseOrder.deptHeadSignature}
          </div>
          <div className="tracking-widest">.......................</div>
        </div>
        <div>
          <div className="mb-3">مدير المشتريات</div>
          <div className="min-h-[18px] text-[11px] font-semibold">
            {purchaseOrder.purchasingManagerSignature}
          </div>
          <div className="tracking-widest">.......................</div>
        </div>
        <div>
          <div className="mb-3">المدير المالى</div>
          <div className="min-h-[18px] text-[11px] font-semibold">
            {purchaseOrder.financeManagerSignature}
          </div>
          <div className="tracking-widest">.......................</div>
        </div>
        <div>
          <div className="mb-3">امين المستودع</div>
          <div className="min-h-[18px] text-[11px] font-semibold">
            {purchaseOrder.storekeeperSignature}
          </div>
          <div className="tracking-widest">.......................</div>
        </div>
      </div>
    </div>
  );
}
