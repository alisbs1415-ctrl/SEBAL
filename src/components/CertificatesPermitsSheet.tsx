import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Award, CalendarDays, Folder, FolderOpen, ImageOff, Map, Printer } from 'lucide-react';
import type { CertificatePermitItem } from '../types/hotel';

export type CertificatesFolderTab = 'certificates' | 'leave' | 'croquis';

interface CertificatesPermitsSheetProps {
  certificates: CertificatePermitItem[];
  activeCertId: string;
  activeFolder?: CertificatesFolderTab;
  templateImages?: Record<string, string>;
  onSelectCert: (certId: string) => void;
  onSelectFolder?: (folder: CertificatesFolderTab) => void;
  leaveFolderContent?: ReactNode;
  croquisFolderContent?: ReactNode;
  onPrint?: () => void;
}

export function CertificatesPermitsSheet({
  certificates,
  activeCertId,
  activeFolder = 'certificates',
  templateImages = {},
  onSelectCert,
  onSelectFolder,
  leaveFolderContent,
  croquisFolderContent,
  onPrint,
}: CertificatesPermitsSheetProps) {
  const activeCert =
    certificates.find((c) => c.id === activeCertId) || certificates[0] || null;
  const activeImageUrl = activeCert ? templateImages[`cert:${activeCert.id}`] || '' : '';

  return (
    <div dir="rtl" className="space-y-4">
      {/* Main Folder Organizer: Certificates/Permits Folder | Leave Request Folder | Hotel Croquis Folder */}
      <div className="rounded-2xl border border-teal-500/25 bg-[#141918] p-3 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onSelectFolder?.('certificates')}
            aria-pressed={activeFolder === 'certificates'}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors ${
              activeFolder === 'certificates'
                ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white shadow-sm'
                : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              {activeFolder === 'certificates' ? (
                <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
              ) : (
                <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
              )}
              <span className="truncate">مجلد الشهادات والتصاريح</span>
            </span>
            <span className="font-mono-num text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-slate-200 shrink-0">
              {certificates.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectFolder?.('leave')}
            aria-pressed={activeFolder === 'leave'}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors ${
              activeFolder === 'leave'
                ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white shadow-sm'
                : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              {activeFolder === 'leave' ? (
                <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
              ) : (
                <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
              )}
              <span className="truncate">مجلد طلب إجازة</span>
            </span>
            <CalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onSelectFolder?.('croquis')}
            aria-pressed={activeFolder === 'croquis'}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors ${
              activeFolder === 'croquis'
                ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white shadow-sm'
                : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              {activeFolder === 'croquis' ? (
                <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
              ) : (
                <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
              )}
              <span className="truncate">مجلد كروكي الفندق</span>
            </span>
            <Map className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>

        {/* Certificate Sub-folders when Certificates Folder is open */}
        {activeFolder === 'certificates' && (
          <div className="pt-2.5 border-t border-white/10">
            {certificates.length === 0 ? (
              <div className="text-xs sm:text-sm font-bold text-slate-300 py-1">
                لا توجد شهادات أو تصاريح مضافة حالياً — يمكن إضافتها من الإعدادات ← تعديلات على
                النماذج والتصاريح.
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {certificates.map((cert) => {
                  const isActive = activeCert?.id === cert.id;
                  return (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => onSelectCert(cert.id)}
                      aria-pressed={isActive}
                      className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                        isActive
                          ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                          : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                      }`}
                    >
                      {isActive ? (
                        <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      ) : (
                        <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      )}
                      <span>{cert.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Folder Content */}
      {activeFolder === 'leave' ? (
        leaveFolderContent
      ) : activeFolder === 'croquis' ? (
        croquisFolderContent
      ) : (
        <>
          {activeCert && (
            <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-3 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#4BB5A9] shrink-0" />
                  <span>{activeCert.title}</span>
                </h2>
                <span className="text-[11px] font-bold text-slate-400">
                  الشهادات والتصاريح · عرض وطباعة مباشرة
                </span>
              </div>

              {activeImageUrl ? (
                <div className="flex justify-center">
                  <div className="w-fit max-w-[820px] max-w-full rounded-xl overflow-hidden bg-white shadow-md">
                    <img
                      src={activeImageUrl}
                      alt={activeCert.title}
                      className="max-w-full h-auto block"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#0B1211] py-12 px-4 text-center space-y-2.5">
                  <ImageOff className="w-9 h-9 text-slate-500 mx-auto" />
                  <div className="text-sm font-extrabold text-slate-200">
                    لم يتم رفع صورة أو ملف PDF لـ &laquo;{activeCert.title}&raquo; بعد
                  </div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    يمكنك رفع صورة أو ملف PDF للشهادة أو التصريح عبر الدخول إلى{' '}
                    <span className="text-[#4BB5A9] font-bold">
                      الإعدادات ← تعديلات على النماذج والتصاريح ← مجلد الشهادات والتصاريح
                    </span>{' '}
                    وستظهر هنا فوراً وجاهزة للطباعة.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Print Only Button (NO Save, NO Archive) */}
          <button
            type="button"
            disabled={!activeImageUrl}
            onClick={() => {
              if (onPrint) {
                onPrint();
              } else {
                window.focus();
                window.print();
              }
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-full bg-sky-600/20 hover:bg-sky-600/30 disabled:opacity-45 disabled:pointer-events-none border border-sky-400/45 text-sky-200 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4 text-sky-300 shrink-0" />
            <span>طباعة مباشرة</span>
          </button>
        </>
      )}
    </div>
  );
}

export function CertificatesPermitsPrintSheet({
  title,
  imageUrl,
}: {
  title: string;
  imageUrl?: string;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setDims({ w: el.naturalWidth, h: el.naturalHeight });
    }
  }, [imageUrl]);

  if (!imageUrl) {
    return (
      <div dir="rtl" className="w-full bg-white text-black p-8 text-center font-bold">
        لا توجد صورة مرفوعة لـ {title}.
      </div>
    );
  }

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
        className={
          isMultiPage
            ? 'w-full h-auto block'
            : 'w-full h-full object-contain block'
        }
      />
    </div>
  );
}
