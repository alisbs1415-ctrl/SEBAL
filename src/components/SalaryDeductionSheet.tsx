import { useState } from 'react';
import { Archive, Calendar, Printer, Save, Trash2 } from 'lucide-react';
import type { SalaryDeductionData } from '../types/hotel';
import {
  ESTABLISHMENT_LOGO_URL,
  SEBAL_LOGO_URL,
  getTodayFormDate,
  normalizeDigits,
} from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface SalaryDeductionSheetProps {
  data: SalaryDeductionData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<SalaryDeductionData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

function tryComputeSalaryAfter(beforeRaw: string, amountRaw: string): string | null {
  const b = Number(normalizeDigits(beforeRaw).replace(/,/g, '').trim());
  const a = Number(normalizeDigits(amountRaw).replace(/,/g, '').trim());
  if (!beforeRaw.trim() || !amountRaw.trim()) return null;
  if (!Number.isFinite(b) || !Number.isFinite(a)) return null;
  const diff = Math.max(0, b - a);
  return Number.isInteger(diff) ? String(diff) : diff.toFixed(2);
}

export function SalaryDeductionSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: SalaryDeductionSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const [estLogoError, setEstLogoError] = useState(false);
  const [sebalLogoError, setSebalLogoError] = useState(false);

  const hasAnyContent = Boolean(
    data.employeeName.trim() ||
      data.residencyNumber.trim() ||
      data.jobTitle.trim() ||
      data.department.trim() ||
      data.administration.trim() ||
      data.deductionReason.trim() ||
      data.deductionRate.trim() ||
      data.deductionAmount.trim() ||
      data.salaryBefore.trim() ||
      data.salaryAfter.trim() ||
      data.directManagerSignature.trim() ||
      data.directManagerDate.trim() ||
      data.hrOfficerSignature.trim() ||
      data.hrOfficerDate.trim()
  );

  const handleSalaryOrAmountChange = (
    field: 'salaryBefore' | 'deductionAmount',
    rawValue: string
  ) => {
    const clean = normalizeDigits(rawValue);
    const nextBefore = field === 'salaryBefore' ? clean : data.salaryBefore;
    const nextAmount = field === 'deductionAmount' ? clean : data.deductionAmount;
    const autoAfter = tryComputeSalaryAfter(nextBefore, nextAmount);
    if (autoAfter !== null) {
      onUpdate({ [field]: clean, salaryAfter: autoAfter });
    } else {
      onUpdate({ [field]: clean });
    }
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
        <span>مسح إشعار خصم راتب بالكامل</span>
      </button>

      {/* Main RTL Card matching reference Salary Deduction Form image */}
      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-6 space-y-5"
      >
        {/* Top Header: Establishment Logo (Right) + Underlined Title (Center) + Sebal Plus Hotel Logo (Left) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 border-b border-white/10 pb-4">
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
            <h2 className="inline-block text-lg sm:text-2xl font-extrabold text-white underline underline-offset-8 decoration-[#4BB5A9]">
              نموذج خصم من الراتب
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

        {/* Section 1: أولاً: بيانات الموظف: */}
        <div className="space-y-2.5">
          <div className="text-right">
            <h3 className="inline-block text-sm sm:text-base font-extrabold text-[#4BB5A9] underline underline-offset-4">
              أولاً: بيانات الموظف:
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse table-fixed border border-white/25 text-xs sm:text-sm">
              <colgroup>
                <col className="w-1/2" />
                <col className="w-1/2" />
              </colgroup>
              <tbody>
                <tr>
                  <td colSpan={2} className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        اسم الموظف:
                      </span>
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={data.employeeName}
                        onChange={(e) => onUpdate({ employeeName: e.target.value })}
                        placeholder="اكتب اسم الموظف..."
                        aria-label="اسم الموظف"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        الاقامة:
                      </span>
                      <input
                        type="text"
                        dir="ltr"
                        readOnly={isGuest}
                        value={data.residencyNumber}
                        onChange={(e) =>
                          onUpdate({ residencyNumber: normalizeDigits(e.target.value) })
                        }
                        placeholder="رقم الإقامة / الهوية"
                        aria-label="الإقامة"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-mono-num font-semibold text-white placeholder:font-sans placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>

                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        المسمى الوظيفي:
                      </span>
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={data.jobTitle}
                        onChange={(e) => onUpdate({ jobTitle: e.target.value })}
                        placeholder="مثال: موظف استقبال"
                        aria-label="المسمى الوظيفي"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        القسم:
                      </span>
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={data.department}
                        onChange={(e) => onUpdate({ department: e.target.value })}
                        placeholder="اكتب القسم..."
                        aria-label="القسم"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>

                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        الإدارة:
                      </span>
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={data.administration}
                        onChange={(e) => onUpdate({ administration: e.target.value })}
                        placeholder="اكتب الإدارة..."
                        aria-label="الإدارة"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: ثانياً: بيانات الخصم: */}
        <div className="space-y-2.5">
          <div className="text-right">
            <h3 className="inline-block text-sm sm:text-base font-extrabold text-[#4BB5A9] underline underline-offset-4">
              ثانياً: بيانات الخصم:
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse table-fixed border border-white/25 text-xs sm:text-sm">
              <colgroup>
                <col className="w-1/2" />
                <col className="w-1/2" />
              </colgroup>
              <tbody>
                <tr>
                  <td colSpan={2} className="border border-white/25 bg-[#121817] p-2.5 align-top">
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-200 whitespace-nowrap pt-1 shrink-0">
                        سبب الخصم:
                      </span>
                      <textarea
                        rows={3}
                        readOnly={isGuest}
                        value={data.deductionReason}
                        onChange={(e) => onUpdate({ deductionReason: e.target.value })}
                        placeholder="اكتب سبب الخصم..."
                        aria-label="سبب الخصم"
                        className="flex-1 p-1.5 bg-transparent text-right font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded resize-y"
                      />
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        نسبة الخصم:
                      </span>
                      <input
                        type="text"
                        readOnly={isGuest}
                        value={data.deductionRate}
                        onChange={(e) =>
                          onUpdate({ deductionRate: normalizeDigits(e.target.value) })
                        }
                        placeholder="مثال: يومين أو 10%"
                        aria-label="نسبة الخصم"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-semibold text-amber-300 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>

                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        قيمة الخصم:
                      </span>
                      <input
                        type="text"
                        dir="ltr"
                        readOnly={isGuest}
                        value={data.deductionAmount}
                        onChange={(e) =>
                          handleSalaryOrAmountChange('deductionAmount', e.target.value)
                        }
                        placeholder="0"
                        aria-label="قيمة الخصم"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-mono-num font-bold text-rose-300 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>
                </tr>

                <tr>
                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        الراتب قبل الخصم:
                      </span>
                      <input
                        type="text"
                        dir="ltr"
                        readOnly={isGuest}
                        value={data.salaryBefore}
                        onChange={(e) =>
                          handleSalaryOrAmountChange('salaryBefore', e.target.value)
                        }
                        placeholder="0"
                        aria-label="الراتب قبل الخصم"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-mono-num font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>

                  <td className="border border-white/25 bg-[#121817] p-0">
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <span className="font-bold text-slate-200 whitespace-nowrap shrink-0">
                        الراتب بعد الخصم:
                      </span>
                      <input
                        type="text"
                        dir="ltr"
                        readOnly={isGuest}
                        value={data.salaryAfter}
                        onChange={(e) =>
                          onUpdate({ salaryAfter: normalizeDigits(e.target.value) })
                        }
                        placeholder="0"
                        aria-label="الراتب بعد الخصم"
                        className="flex-1 h-9 px-2 bg-transparent text-right font-mono-num font-bold text-[#4BB5A9] placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Approval Signatures */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap">
                توقيع المدير المباشر:
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.directManagerSignature}
                onChange={(e) => onUpdate({ directManagerSignature: e.target.value })}
                placeholder=".........................."
                aria-label="توقيع المدير المباشر"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap">
                التاريخ:
              </span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.directManagerDate}
                onChange={(e) =>
                  onUpdate({ directManagerDate: normalizeDigits(e.target.value) })
                }
                placeholder=".........................."
                aria-label="تاريخ المدير المباشر"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap">
                توقيع مسئول الموارد البشرية:
              </span>
              <input
                type="text"
                readOnly={isGuest}
                value={data.hrOfficerSignature}
                onChange={(e) => onUpdate({ hrOfficerSignature: e.target.value })}
                placeholder=".........................."
                aria-label="توقيع مسئول الموارد البشرية"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap">
                التاريخ:
              </span>
              <input
                type="text"
                dir="ltr"
                readOnly={isGuest}
                value={data.hrOfficerDate}
                onChange={(e) =>
                  onUpdate({ hrOfficerDate: normalizeDigits(e.target.value) })
                }
                placeholder=".........................."
                aria-label="تاريخ مسئول الموارد البشرية"
                className="flex-1 h-8 px-2 bg-transparent border-b border-dashed border-white/30 text-center font-mono-num text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:border-[#4BB5A9]"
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
 * Clean A4 printable replica matching the reference Salary Deduction Form image.
 */
export function SalaryDeductionPrintSheet({
  data,
  displayDate,
}: {
  data: SalaryDeductionData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDate = displayDate || todayAutoDate;

  return (
    <div
      dir="rtl"
      className="w-full max-w-[800px] mx-auto bg-white text-black p-6 font-sans leading-relaxed"
    >
      {/* Top Row: Establishment Logo (Right) + Title & Date (Center) + Hotel Logo (Left) */}
      <div className="grid grid-cols-3 items-center gap-4 mb-8">
        <div className="flex justify-start">
          <img
            src={ESTABLISHMENT_LOGO_URL}
            alt="شعار مؤسسة طارق المطرفي"
            referrerPolicy="no-referrer"
            className="h-16 w-auto object-contain"
          />
        </div>

        <div className="text-center space-y-1.5">
          <h1 className="inline-block text-xl font-extrabold underline underline-offset-4">
            نموذج خصم من الراتب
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

      {/* Section 1: أولاً: بيانات الموظف: */}
      <div className="mb-8">
        <div className="text-right mb-2.5">
          <h2 className="inline-block text-base font-extrabold underline underline-offset-4">
            أولاً: بيانات الموظف:
          </h2>
        </div>

        <table className="w-full border-collapse border border-black text-sm table-fixed">
          <colgroup>
            <col className="w-1/2" />
            <col className="w-1/2" />
          </colgroup>
          <tbody>
            <tr>
              <td colSpan={2} className="border border-black py-2 px-3 text-right">
                <span className="font-bold">اسم الموظف: </span>
                <span className="font-semibold">{data.employeeName || '\u00A0'}</span>
              </td>
            </tr>
            <tr>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">الاقامة: </span>
                <span dir="ltr" className="font-mono-num font-semibold">
                  {data.residencyNumber || '\u00A0'}
                </span>
              </td>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">المسمى الوظيفي: </span>
                <span className="font-semibold">{data.jobTitle || '\u00A0'}</span>
              </td>
            </tr>
            <tr>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">القسم: </span>
                <span className="font-semibold">{data.department || '\u00A0'}</span>
              </td>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">الإدارة: </span>
                <span className="font-semibold">{data.administration || '\u00A0'}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Section 2: ثانياً: بيانات الخصم: */}
      <div className="mb-14">
        <div className="text-right mb-2.5">
          <h2 className="inline-block text-base font-extrabold underline underline-offset-4">
            ثانياً: بيانات الخصم:
          </h2>
        </div>

        <table className="w-full border-collapse border border-black text-sm table-fixed">
          <colgroup>
            <col className="w-1/2" />
            <col className="w-1/2" />
          </colgroup>
          <tbody>
            <tr>
              <td colSpan={2} className="border border-black py-2.5 px-3 text-right align-top h-20">
                <span className="font-bold">سبب الخصم: </span>
                <span className="font-semibold whitespace-pre-wrap">
                  {data.deductionReason || '\u00A0'}
                </span>
              </td>
            </tr>
            <tr>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">نسبة الخصم: </span>
                <span className="font-semibold">{data.deductionRate || '\u00A0'}</span>
              </td>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">قيمة الخصم: </span>
                <span dir="ltr" className="font-mono-num font-semibold">
                  {data.deductionAmount || '\u00A0'}
                </span>
              </td>
            </tr>
            <tr>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">الراتب قبل الخصم: </span>
                <span dir="ltr" className="font-mono-num font-semibold">
                  {data.salaryBefore || '\u00A0'}
                </span>
              </td>
              <td className="border border-black py-2 px-3 text-right">
                <span className="font-bold">الراتب بعد الخصم: </span>
                <span dir="ltr" className="font-mono-num font-semibold">
                  {data.salaryAfter || '\u00A0'}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Bottom Signatures */}
      <div className="grid grid-cols-2 gap-12 text-sm font-bold text-black pt-4">
        <div className="space-y-6">
          <div>
            <span>توقيع المدير المباشر: </span>
            <span className="font-semibold">{data.directManagerSignature}</span>
          </div>
          <div>
            <span>التاريخ: </span>
            <span dir="ltr" className="font-mono-num font-semibold">
              {data.directManagerDate}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <span>توقيع مسئول الموارد البشرية: </span>
            <span className="font-semibold">{data.hrOfficerSignature}</span>
          </div>
          <div>
            <span>التاريخ: </span>
            <span dir="ltr" className="font-mono-num font-semibold">
              {data.hrOfficerDate}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
