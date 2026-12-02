import { useState } from 'react';
import { Archive, Calendar, Printer, Save, Trash2 } from 'lucide-react';
import type { WorkCommencementData } from '../types/hotel';
import { PURCHASE_LOGO_URL, getTodayFormDate, normalizeDigits } from '../utils/roomHelpers';
import { useAutoTodayDate } from '../hooks/useAutoTodayDate';

interface WorkCommencementSheetProps {
  data: WorkCommencementData;
  isGuest?: boolean;
  archiveCount?: number;
  onUpdate: (patch: Partial<WorkCommencementData>) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

const ORG_UNIT_PRESETS = ['عمرة', 'فندق سبال', 'فندق سبال بلس', 'المركز الرئيسي'] as const;
const JOB_TITLE_PRESETS = ['موظف استقبال فنادق', 'محاسب', 'كهربائي'] as const;

export function WorkCommencementSheet({
  data,
  isGuest,
  archiveCount = 0,
  onUpdate,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: WorkCommencementSheetProps) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const [logoError, setLogoError] = useState(false);

  const hasAnyContent = Boolean(
    data.employeeName.trim() ||
      data.jobNumber.trim() ||
      data.orgUnit.trim() ||
      data.appointmentLetterNo.trim() ||
      data.department.trim() ||
      data.jobTitle.trim() ||
      data.actualStartDate.trim() ||
      data.empSignName.trim() ||
      data.empSignature.trim() ||
      data.empSignDate.trim() ||
      data.directManagerSignature.trim() ||
      data.payrollAddedDate.trim() ||
      data.hrNotes.trim() ||
      data.payrollOfficerName.trim() ||
      data.payrollOfficerSignature.trim() ||
      data.payrollOfficerDate.trim() ||
      data.hrManagerName.trim() ||
      data.hrManagerSignature.trim() ||
      data.hrManagerDate.trim()
  );

  return (
    <div className="space-y-3.5">
      <button
        type="button"
        onClick={onRequestClear}
        disabled={!hasAnyContent || isGuest}
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
      >
        <Trash2 className="w-4 h-4 text-rose-400" />
        <span>مسح إقرار مباشرة العمل بالكامل</span>
      </button>

      <div
        dir="rtl"
        className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-4 sm:p-6 space-y-5"
      >
        {/* Top Brand Logo + Underlined Org Title + Bismillah + Boxed Form Title */}
        <div className="space-y-2.5 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <input
              type="text"
              readOnly={isGuest}
              value={data.organizationName}
              onChange={(e) => onUpdate({ organizationName: e.target.value })}
              aria-label="اسم المؤسسة"
              className="flex-1 min-w-[220px] bg-transparent text-right text-base sm:text-lg font-extrabold text-white underline underline-offset-8 decoration-[#4BB5A9] focus:outline-none focus:bg-white/5 rounded px-2 py-1"
            />

            <div className="shrink-0 flex flex-col items-end gap-1.5">
              <div className="rounded-xl bg-white px-3 py-1.5 shadow-sm border border-white/20">
                {!logoError ? (
                  <img
                    src={PURCHASE_LOGO_URL}
                    alt="شعار فندق سبال بلس"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="h-12 sm:h-14 w-auto object-contain"
                  />
                ) : (
                  <span className="text-sm font-extrabold tracking-widest text-amber-800">
                    SEBAL
                  </span>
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

          <div className="text-center space-y-2 pt-1">
            <div className="text-xs sm:text-sm font-semibold text-slate-300">
              بسم الله الرحمن الرحيم
            </div>
            <div>
              <span className="inline-block border border-[#4BB5A9]/70 bg-[#101615] px-5 py-1.5 rounded-lg text-sm sm:text-base font-extrabold text-[#4BB5A9]">
                إقرار مباشرة وإستلام العمل
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: البيانات العامة */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-xs sm:text-sm">
            <colgroup>
              <col className="w-[34%]" />
              <col className="w-[66%]" />
            </colgroup>
            <thead>
              <tr>
                <th
                  colSpan={2}
                  className="border border-white/20 bg-[#232D2C] py-2 px-3 text-right font-bold text-white"
                >
                  البيانات العامة
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  الاسم :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.employeeName}
                    onChange={(e) => onUpdate({ employeeName: e.target.value })}
                    placeholder="اكتب اسم الموظف..."
                    className="w-full h-10 px-3 bg-transparent text-slate-100 font-semibold placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  الرقم الوظيفي :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.jobNumber}
                    onChange={(e) => onUpdate({ jobNumber: normalizeDigits(e.target.value) })}
                    placeholder="مثال: 1"
                    className="w-full h-10 px-3 bg-transparent font-mono-num text-slate-100 font-semibold placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200 align-top">
                  الوحدة التنظيمية :
                </td>
                <td className="border border-white/20 bg-[#121817] p-1.5 space-y-1.5">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.orgUnit}
                    onChange={(e) => onUpdate({ orgUnit: e.target.value })}
                    placeholder="عمرة – فندق سبال – فندق سبال بلس – المركز الرئيسي"
                    className="w-full h-9 px-2 bg-transparent text-slate-100 font-semibold placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                  />
                  {!isGuest && (
                    <div className="flex flex-wrap gap-1 px-1">
                      {ORG_UNIT_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => onUpdate({ orgUnit: preset })}
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold transition-colors ${
                            data.orgUnit === preset
                              ? 'bg-[#4BB5A9]/25 border-[#4BB5A9] text-[#4BB5A9]'
                              : 'bg-[#101615] border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  رقم كتاب / خطاب التوظيف :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.appointmentLetterNo}
                    onChange={(e) => onUpdate({ appointmentLetterNo: e.target.value })}
                    placeholder="مثال: سبال بلس"
                    className="w-full h-10 px-3 bg-transparent text-slate-100 font-semibold placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  الإدارة والقسم التابع له :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.department}
                    onChange={(e) => onUpdate({ department: e.target.value })}
                    placeholder="اكتب الإدارة والقسم..."
                    className="w-full h-10 px-3 bg-transparent text-slate-100 font-semibold placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200 align-top">
                  مسمى الوظيفة :
                </td>
                <td className="border border-white/20 bg-[#121817] p-1.5 space-y-1.5">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.jobTitle}
                    onChange={(e) => onUpdate({ jobTitle: e.target.value })}
                    placeholder="موظف استقبال فنادق – محاسب – كهربائي"
                    className="w-full h-9 px-2 bg-transparent text-slate-100 font-semibold placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
                  />
                  {!isGuest && (
                    <div className="flex flex-wrap gap-1 px-1">
                      {JOB_TITLE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => onUpdate({ jobTitle: preset })}
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold transition-colors ${
                            data.jobTitle === preset
                              ? 'bg-[#4BB5A9]/25 border-[#4BB5A9] text-[#4BB5A9]'
                              : 'bg-[#101615] border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  التاريخ الفعلي للمباشرة :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.actualStartDate}
                    onChange={(e) =>
                      onUpdate({ actualStartDate: normalizeDigits(e.target.value) })
                    }
                    placeholder="مثال: 2026/11/29"
                    className="w-full h-10 px-3 bg-transparent font-mono-num text-slate-100 font-semibold placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Employee & Direct Manager Signatures */}
        <div className="space-y-2 overflow-x-auto">
          <div className="min-w-[560px] grid grid-cols-2 gap-4 text-center text-xs sm:text-sm font-bold">
            <div>
              <span className="inline-block border border-white/25 bg-[#18201F] px-4 py-1 rounded text-white">
                توقيع الموظف
              </span>
            </div>
            <div>
              <span className="inline-block border border-white/25 bg-[#18201F] px-4 py-1 rounded text-white">
                توقيع الرئيس المباشر
              </span>
            </div>
          </div>

          <table className="w-full min-w-[560px] border-collapse text-xs sm:text-sm">
            <colgroup>
              <col className="w-[14%]" />
              <col className="w-[36%]" />
              <col className="w-[50%]" />
            </colgroup>
            <tbody>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-2.5 font-bold text-slate-200">
                  الاسم :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.empSignName}
                    onChange={(e) => onUpdate({ empSignName: e.target.value })}
                    placeholder="اسم الموظف"
                    className="w-full h-10 px-2.5 bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
                <td
                  rowSpan={3}
                  className="border border-white/20 bg-[#121817] p-2 align-middle"
                >
                  <textarea
                    rows={3}
                    readOnly={isGuest}
                    value={data.directManagerSignature}
                    onChange={(e) => onUpdate({ directManagerSignature: e.target.value })}
                    placeholder="توقيع وملاحظات الرئيس المباشر..."
                    aria-label="توقيع الرئيس المباشر"
                    className="w-full h-full min-h-[88px] p-2 bg-transparent text-center text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded resize-none"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-2.5 font-bold text-slate-200">
                  التوقيع :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.empSignature}
                    onChange={(e) => onUpdate({ empSignature: e.target.value })}
                    placeholder="التوقيع"
                    className="w-full h-10 px-2.5 bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-2.5 font-bold text-slate-200">
                  التاريخ :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.empSignDate}
                    onChange={(e) => onUpdate({ empSignDate: normalizeDigits(e.target.value) })}
                    placeholder="التاريخ"
                    className="w-full h-10 px-2.5 bg-transparent font-mono-num text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 2: 2- إجراءات الموارد البشرية */}
        <div className="space-y-2.5 overflow-x-auto">
          <div className="text-center">
            <span className="inline-block border border-[#4BB5A9]/60 bg-[#101615] px-5 py-1 rounded text-xs sm:text-sm font-extrabold text-[#4BB5A9]">
              2- إجراءات الموارد البشرية
            </span>
          </div>

          <table className="w-full min-w-[560px] border-collapse text-xs sm:text-sm">
            <colgroup>
              <col className="w-[45%]" />
              <col className="w-[55%]" />
            </colgroup>
            <tbody>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200 text-center">
                  تاريخ الاضافة لسجل الرواتب والاجور
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.payrollAddedDate}
                    onChange={(e) =>
                      onUpdate({ payrollAddedDate: normalizeDigits(e.target.value) })
                    }
                    placeholder="مثال: 2026/11/29"
                    className="w-full h-10 px-3 bg-transparent text-center font-mono-num text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="border border-white/20 bg-[#18201F] py-1.5 px-3 font-bold text-slate-200 text-right"
                >
                  ملاحظات
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-white/20 bg-[#121817] p-1">
                  <textarea
                    rows={4}
                    readOnly={isGuest}
                    value={data.hrNotes}
                    onChange={(e) => onUpdate({ hrNotes: e.target.value })}
                    placeholder="أضف ملاحظات الموارد البشرية هنا..."
                    aria-label="ملاحظات الموارد البشرية"
                    className="w-full p-2.5 bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded resize-y"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bottom Approval Table: مسؤول الرواتب والاجور + مدير الموارد البشرية */}
        <div className="space-y-2 overflow-x-auto">
          <div className="min-w-[560px] grid grid-cols-12 text-center text-xs sm:text-sm font-bold">
            <div className="col-span-3" />
            <div className="col-span-4">
              <span className="inline-block border border-white/25 bg-[#18201F] px-3 py-1 rounded text-white">
                مسؤول الرواتب والاجور
              </span>
            </div>
            <div className="col-span-5">
              <span className="inline-block border border-white/25 bg-[#18201F] px-3 py-1 rounded text-white">
                مدير الموارد البشرية
              </span>
            </div>
          </div>

          <table className="w-full min-w-[560px] border-collapse text-xs sm:text-sm">
            <colgroup>
              <col className="w-[22%]" />
              <col className="w-[39%]" />
              <col className="w-[39%]" />
            </colgroup>
            <tbody>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  الاسم :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.payrollOfficerName}
                    onChange={(e) => onUpdate({ payrollOfficerName: e.target.value })}
                    placeholder="اسم مسؤول الرواتب"
                    aria-label="اسم مسؤول الرواتب والاجور"
                    className="w-full h-10 px-2.5 bg-transparent text-center text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.hrManagerName}
                    onChange={(e) => onUpdate({ hrManagerName: e.target.value })}
                    placeholder="اسم مدير الموارد البشرية"
                    aria-label="اسم مدير الموارد البشرية"
                    className="w-full h-10 px-2.5 bg-transparent text-center text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  التوقيع :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.payrollOfficerSignature}
                    onChange={(e) => onUpdate({ payrollOfficerSignature: e.target.value })}
                    placeholder="التوقيع"
                    aria-label="توقيع مسؤول الرواتب والاجور"
                    className="w-full h-10 px-2.5 bg-transparent text-center text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.hrManagerSignature}
                    onChange={(e) => onUpdate({ hrManagerSignature: e.target.value })}
                    placeholder="التوقيع"
                    aria-label="توقيع مدير الموارد البشرية"
                    className="w-full h-10 px-2.5 bg-transparent text-center text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-white/20 bg-[#18201F] py-2 px-3 font-bold text-slate-200">
                  التاريخ :
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.payrollOfficerDate}
                    onChange={(e) =>
                      onUpdate({ payrollOfficerDate: normalizeDigits(e.target.value) })
                    }
                    placeholder="التاريخ"
                    aria-label="تاريخ مسؤول الرواتب والاجور"
                    className="w-full h-10 px-2.5 bg-transparent text-center font-mono-num text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
                  />
                </td>
                <td className="border border-white/20 bg-[#121817] p-0">
                  <input
                    type="text"
                    readOnly={isGuest}
                    value={data.hrManagerDate}
                    onChange={(e) =>
                      onUpdate({ hrManagerDate: normalizeDigits(e.target.value) })
                    }
                    placeholder="التاريخ"
                    aria-label="تاريخ مدير الموارد البشرية"
                    className="w-full h-10 px-2.5 bg-transparent text-center font-mono-num text-slate-100 placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10"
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
            <span className="font-mono-num px-2 py-0.5 rounded-full bg-amber-400/20 text-xs text-amber-200">
              {archiveCount}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export function WorkCommencementPrintSheet({
  data,
  displayDate,
}: {
  data: WorkCommencementData;
  displayDate?: string;
}) {
  const todayAutoDate = useAutoTodayDate(getTodayFormDate);
  const topDate = displayDate || todayAutoDate;
  const noteLines = data.hrNotes.trim()
    ? data.hrNotes.split(/\r?\n/)
    : [];
  const totalPrintNoteRows = Math.max(5, noteLines.length);

  return (
    <div dir="rtl" className="w-full bg-white text-black p-4 text-xs leading-relaxed">
      {/* Top Logo + Auto Date + Organization Name */}
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="text-right text-base font-extrabold underline underline-offset-4 pt-2">
          {data.organizationName || 'مؤسسة طارق مرزوق المطرفي'}
        </div>
        <img
          src={PURCHASE_LOGO_URL}
          alt="شعار فندق سبال بلس"
          referrerPolicy="no-referrer"
          className="h-14 w-auto object-contain"
        />
        <div className="text-left text-xs font-bold pt-2 min-w-[100px]">
          <span>التاريخ: </span>
          <span dir="ltr" className="font-mono-num">
            {topDate}
          </span>
        </div>
      </div>

      <div className="text-center text-sm font-bold mb-2">بسم الله الرحمن الرحيم</div>

      <div className="text-center mb-3">
        <span className="inline-block border border-black px-5 py-1 text-base font-extrabold">
          إقرار مباشرة وإستلام العمل
        </span>
      </div>

      {/* Section 1 Table: البيانات العامة */}
      <table className="w-full border-collapse border border-black text-xs mb-3">
        <colgroup>
          <col className="w-[34%]" />
          <col className="w-[66%]" />
        </colgroup>
        <thead>
          <tr>
            <th colSpan={2} className="border border-black py-1.5 px-2 text-right font-extrabold">
              البيانات العامة
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">الاسم :</td>
            <td className="border border-black py-1.5 px-2">{data.employeeName || '\u00A0'}</td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">الرقم الوظيفي :</td>
            <td className="border border-black py-1.5 px-2 font-mono-num">
              {data.jobNumber || '\u00A0'}
            </td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">الوحدة التنظيمية :</td>
            <td className="border border-black py-1.5 px-2">{data.orgUnit || '\u00A0'}</td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">رقم كتاب / خطاب التوظيف :</td>
            <td className="border border-black py-1.5 px-2">
              {data.appointmentLetterNo || '\u00A0'}
            </td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">الإدارة والقسم التابع له :</td>
            <td className="border border-black py-1.5 px-2">{data.department || '\u00A0'}</td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">مسمى الوظيفة :</td>
            <td className="border border-black py-1.5 px-2">{data.jobTitle || '\u00A0'}</td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">التاريخ الفعلي للمباشرة :</td>
            <td className="border border-black py-1.5 px-2 font-mono-num">
              {data.actualStartDate || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Employee & Direct Manager Signatures */}
      <div className="grid grid-cols-2 gap-4 text-center font-bold mb-1.5">
        <div>
          <span className="inline-block border border-black px-4 py-0.5">توقيع الموظف</span>
        </div>
        <div>
          <span className="inline-block border border-black px-4 py-0.5">توقيع الرئيس المباشر</span>
        </div>
      </div>

      <table className="w-full border-collapse border border-black text-xs mb-3">
        <colgroup>
          <col className="w-[14%]" />
          <col className="w-[36%]" />
          <col className="w-[50%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">الاسم :</td>
            <td className="border border-black py-1.5 px-2">{data.empSignName || '\u00A0'}</td>
            <td rowSpan={3} className="border border-black p-2 align-middle text-center">
              {data.directManagerSignature || '\u00A0'}
            </td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">التوقيع :</td>
            <td className="border border-black py-1.5 px-2">{data.empSignature || '\u00A0'}</td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">التاريخ :</td>
            <td className="border border-black py-1.5 px-2 font-mono-num">
              {data.empSignDate || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Section 2: 2- إجراءات الموارد البشرية */}
      <div className="text-center mb-1.5">
        <span className="inline-block border border-black px-4 py-0.5 text-sm font-extrabold">
          2- إجراءات الموارد البشرية
        </span>
      </div>

      <table className="w-full border-collapse border border-black text-xs mb-4">
        <colgroup>
          <col className="w-[45%]" />
          <col className="w-[55%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold text-center">
              تاريخ الاضافة لسجل الرواتب والاجور
            </td>
            <td className="border border-black py-1.5 px-2 text-center font-mono-num">
              {data.payrollAddedDate || '\u00A0'}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className="border border-black py-1 px-2 font-bold text-right">
              ملاحظات
            </td>
          </tr>
          {Array.from({ length: totalPrintNoteRows }, (_, idx) => (
            <tr key={`note-line-${idx}`}>
              <td colSpan={2} className="border border-black py-1.5 px-2 h-6">
                {noteLines[idx] || '\u00A0'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Bottom Approval Table */}
      <div className="grid grid-cols-12 text-center font-bold mb-1.5">
        <div className="col-span-3" />
        <div className="col-span-4">
          <span className="inline-block border border-black px-3 py-0.5">
            مسؤول الرواتب والاجور
          </span>
        </div>
        <div className="col-span-5">
          <span className="inline-block border border-black px-3 py-0.5">
            مدير الموارد البشرية
          </span>
        </div>
      </div>

      <table className="w-full border-collapse border border-black text-xs">
        <colgroup>
          <col className="w-[22%]" />
          <col className="w-[39%]" />
          <col className="w-[39%]" />
        </colgroup>
        <tbody>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">الاسم :</td>
            <td className="border border-black py-1.5 px-2 text-center">
              {data.payrollOfficerName || '\u00A0'}
            </td>
            <td className="border border-black py-1.5 px-2 text-center">
              {data.hrManagerName || '\u00A0'}
            </td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">التوقيع :</td>
            <td className="border border-black py-1.5 px-2 text-center">
              {data.payrollOfficerSignature || '\u00A0'}
            </td>
            <td className="border border-black py-1.5 px-2 text-center">
              {data.hrManagerSignature || '\u00A0'}
            </td>
          </tr>
          <tr>
            <td className="border border-black py-1.5 px-2 font-bold">التاريخ :</td>
            <td className="border border-black py-1.5 px-2 text-center font-mono-num">
              {data.payrollOfficerDate || '\u00A0'}
            </td>
            <td className="border border-black py-1.5 px-2 text-center font-mono-num">
              {data.hrManagerDate || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
