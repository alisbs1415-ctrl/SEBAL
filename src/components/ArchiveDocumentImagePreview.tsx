import type { ReactNode } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Image as ImageIcon,
  Printer,
  User,
  X,
} from 'lucide-react';

interface ArchiveDocumentImagePreviewProps {
  title: string;
  badge?: string;
  savedBy?: string;
  dayName?: string;
  dateStr: string;
  timeStr: string;
  onBackToArchive: () => void;
  onCancel: () => void;
  onPrint?: () => void;
  onOpenInEditor?: () => void;
  children: ReactNode;
}

export function ArchiveDocumentImagePreview({
  title,
  badge,
  savedBy,
  dayName,
  dateStr,
  timeStr,
  onBackToArchive,
  onCancel,
  onPrint,
  children,
}: ArchiveDocumentImagePreviewProps) {
  return (
    <div className="space-y-3">
      {/* Top Preview Controls */}
      <div className="rounded-2xl border border-white/15 bg-[#0F1716] p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-500/15 border border-teal-400/35 text-[11px] font-bold text-teal-300">
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>صورة الحفظ</span>
            </span>
            {badge && (
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/30 text-[11px] font-bold text-amber-300">
                {badge}
              </span>
            )}
            <span className="text-xs sm:text-sm font-extrabold text-white truncate">{title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-sky-300 font-mono-num">
            {savedBy && (
              <span className="inline-flex items-center gap-1 font-sans font-bold text-emerald-300">
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>المسؤول: {savedBy}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>{dayName ? `${dayName} · ${dateStr}` : dateStr}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{timeStr}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/45 text-sky-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>طباعة</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackToArchive}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/35 border border-teal-400/50 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span>رجوع إلى الأرشيف</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/45 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <X className="w-4 h-4 shrink-0" />
            <span>إلغاء</span>
          </button>
        </div>
      </div>

      {/* Document Rendered as Crisp Paper Image Frame */}
      <div className="rounded-2xl border border-white/15 bg-[#080E0D] p-2 sm:p-4 overflow-auto max-h-[70vh]">
        <div className="mx-auto w-fit min-w-full sm:min-w-0 bg-white text-black rounded-xl shadow-2xl border-2 border-slate-300 overflow-hidden select-none">
          {children}
        </div>
      </div>
    </div>
  );
}
