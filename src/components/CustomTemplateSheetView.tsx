import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Archive, ImageIcon, Printer, Save } from 'lucide-react';

interface CustomTemplateSheetViewProps {
  title: string;
  imageUrl: string;
  isGuest?: boolean;
  archiveCount?: number;
  headerControls?: ReactNode;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

export function CustomTemplateSheetView({
  title,
  imageUrl,
  isGuest,
  archiveCount = 0,
  headerControls,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: CustomTemplateSheetViewProps) {
  const hasArchiveActions = Boolean(onSaveArchive || onOpenArchive);

  return (
    <div dir="rtl" className="space-y-3.5">
      {headerControls}

      <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon className="w-4 h-4 text-[#4BB5A9] shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold text-white truncate">
              {title}
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#0E7480]/25 border border-[#4BB5A9]/35 text-[11px] font-bold text-[#4BB5A9]">
            نموذج مخصص من الإعدادات
          </span>
        </div>

        <div className="flex justify-center">
          <div className="w-fit max-w-[820px] max-w-full rounded-xl overflow-hidden bg-white shadow-md">
            <img
              src={imageUrl}
              alt={title}
              className="max-w-full h-auto block"
            />
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div
        className={`grid gap-2.5 ${
          hasArchiveActions ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'
        }`}
      >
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

export function CustomTemplatePrintSheet({
  title,
  imageUrl,
}: {
  title: string;
  imageUrl: string;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    if (!imageUrl) return;
    let cancelled = false;
    const probe = new window.Image();
    probe.onload = () => {
      if (!cancelled && probe.naturalWidth > 0 && probe.naturalHeight > 0) {
        setDims({ w: probe.naturalWidth, h: probe.naturalHeight });
      }
    };
    probe.src = imageUrl;

    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setDims({ w: el.naturalWidth, h: el.naturalHeight });
    }
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  const isLandscape = dims.w > 0 && dims.h > 0 && dims.w > dims.h * 1.08;
  const isMultiPage = dims.w > 0 && dims.h > 0 && dims.h / dims.w > 1.85;

  return (
    <div
      dir="rtl"
      className={`custom-template-print-page ${isLandscape ? 'is-landscape' : ''} ${
        isMultiPage ? 'is-multipage' : ''
      } w-full bg-white text-black`}
    >
      <img
        ref={imgRef}
        src={imageUrl}
        alt={title}
        onLoad={(e) => {
          const el = e.currentTarget;
          if (el.naturalWidth > 0 && el.naturalHeight > 0) {
            setDims({ w: el.naturalWidth, h: el.naturalHeight });
          }
        }}
        className="max-w-full h-auto mx-auto block"
      />
    </div>
  );
}
