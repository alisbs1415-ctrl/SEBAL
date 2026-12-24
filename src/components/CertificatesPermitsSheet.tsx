import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  ImageIcon,
  ImageOff,
  ImagePlus,
  Loader2,
  Plus,
  Printer,
  X,
} from 'lucide-react';
import type { CertificatePermitItem } from '../types/hotel';
import {
  prepareTemplateImageDataUrl,
  trimImageDataUrlWhiteBorders,
} from '../utils/roomHelpers';
import {
  DEFAULT_IMAGE_TRANSFORM,
  type ImageTransformState,
  TemplateImageZoomEditor,
  isTransformModified,
  renderTransformedTemplateImageDataUrl,
} from './TemplateImageZoomEditor';

interface CertificatesPermitsSheetProps {
  certificates: CertificatePermitItem[];
  activeCertId: string;
  templateImages?: Record<string, string>;
  isGuest?: boolean;
  onSelectCert: (certId: string) => void;
  onAddCertificate?: (title: string) => CertificatePermitItem | null;
  onSetTemplateImage?: (templateKey: string, templateLabel: string, imageUrl: string) => void;
  onSaveAdjustedImage?: (certId: string, title: string, nextDataUrl: string) => void;
  onNotify?: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
  onPrint?: () => void;
  onLivePrintUrlChange?: (certId: string, printUrl: string, isResized?: boolean) => void;
}

function useTrimmedCertificateImage(imageUrl?: string): string {
  const [trimmedUrl, setTrimmedUrl] = useState(imageUrl || '');

  useEffect(() => {
    const raw = imageUrl || '';
    setTrimmedUrl(raw);
    if (!raw) return;

    let cancelled = false;
    void trimImageDataUrlWhiteBorders(raw).then((next) => {
      if (!cancelled && next) {
        setTrimmedUrl(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return trimmedUrl;
}

export function CertificatesPermitsSheet({
  certificates,
  activeCertId,
  templateImages = {},
  isGuest,
  onSelectCert,
  onAddCertificate,
  onSetTemplateImage,
  onSaveAdjustedImage,
  onNotify,
  onPrint,
  onLivePrintUrlChange,
}: CertificatesPermitsSheetProps) {
  const activeCert =
    certificates.find((c) => c.id === activeCertId) || certificates[0] || null;
  const rawImageUrl = activeCert ? templateImages[`cert:${activeCert.id}`] || '' : '';
  const activeImageUrl = useTrimmedCertificateImage(rawImageUrl);

  const [transform, setTransform] = useState<ImageTransformState>(DEFAULT_IMAGE_TRANSFORM);

  // Top inline "Add Permit" state (Name + Camera / Image Upload)
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPermitName, setNewPermitName] = useState('');
  const [newPermitImageUrl, setNewPermitImageUrl] = useState('');
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const [addFormError, setAddFormError] = useState('');
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const canAddPermit = Boolean(onAddCertificate && onSetTemplateImage && !isGuest);

  const resetAddForm = () => {
    setNewPermitName('');
    setNewPermitImageUrl('');
    setAddFormError('');
    setIsPreparingImage(false);
    setShowAddForm(false);
  };

  const handlePickPermitImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAddFormError('');
    setIsPreparingImage(true);
    try {
      const prepared = await prepareTemplateImageDataUrl(file);
      setNewPermitImageUrl(prepared);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر قراءة الصورة المختارة.';
      setAddFormError(msg);
    } finally {
      setIsPreparingImage(false);
    }
  };

  const handleSubmitNewPermit = () => {
    if (!onAddCertificate || !onSetTemplateImage || isGuest) return;
    const cleanName = newPermitName.trim();
    if (!cleanName) {
      setAddFormError('يرجى كتابة اسم التصريح أولاً.');
      return;
    }
    if (!newPermitImageUrl) {
      setAddFormError('يرجى التقاط صورة بالكاميرا أو رفع صورة للتصريح.');
      return;
    }

    const created = onAddCertificate(cleanName);
    if (!created) {
      setAddFormError('تعذر إضافة التصريح، يرجى المحاولة مرة أخرى.');
      return;
    }

    onSetTemplateImage(
      `cert:${created.id}`,
      `الشهادات والتصاريح · ${created.title}`,
      newPermitImageUrl
    );
    onSelectCert(created.id);
    onNotify?.(`تمت إضافة تصريح "${created.title}" وإظهاره في الأزرار بالأعلى.`, 'teal');
    resetAddForm();
  };

  useEffect(() => {
    setTransform(DEFAULT_IMAGE_TRANSFORM);
  }, [activeCert?.id, rawImageUrl]);

  useEffect(() => {
    if (!activeCert || !onLivePrintUrlChange) return;
    if (!activeImageUrl) {
      onLivePrintUrlChange(activeCert.id, '', false);
      return;
    }
    if (!isTransformModified(transform)) {
      onLivePrintUrlChange(activeCert.id, activeImageUrl, false);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void renderTransformedTemplateImageDataUrl(activeImageUrl, transform)
        .then((baked) => {
          if (!cancelled) {
            onLivePrintUrlChange(activeCert.id, baked, true);
          }
        })
        .catch(() => {
          if (!cancelled) {
            onLivePrintUrlChange(activeCert.id, activeImageUrl, false);
          }
        });
    }, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeCert, activeImageUrl, transform, onLivePrintUrlChange]);

  const handlePrintClick = async () => {
    if (activeCert && activeImageUrl && isTransformModified(transform) && onLivePrintUrlChange) {
      try {
        const baked = await renderTransformedTemplateImageDataUrl(activeImageUrl, transform);
        onLivePrintUrlChange(activeCert.id, baked, true);
        await new Promise((r) => window.setTimeout(r, 40));
      } catch {
        // print current image if canvas bake fails
      }
    }
    if (onPrint) {
      onPrint();
    } else {
      window.focus();
      window.print();
    }
  };

  return (
    <div dir="rtl" className="space-y-4">
      {/* Certificates & Permits Sub-tabs Header + Inline Add Permit */}
      <div className="rounded-2xl border border-teal-500/25 bg-[#141918] p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {certificates.length === 0 ? (
            <div className="text-xs sm:text-sm font-bold text-slate-300 py-1">
              لا توجد شهادات أو تصاريح مضافة حالياً — اضغط على &laquo;إضافة تصريح&raquo; لرفع أول تصريح.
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
                    className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                        : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    <Award className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                    <span>{cert.title}</span>
                  </button>
                );
              })}
            </div>
          )}

          {canAddPermit && (
            <button
              type="button"
              onClick={() => {
                if (showAddForm) {
                  resetAddForm();
                } else {
                  setAddFormError('');
                  setShowAddForm(true);
                }
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-emerald-400/50 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {showAddForm ? (
                <>
                  <X className="w-4 h-4 shrink-0" />
                  <span>إغلاق</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>إضافة تصريح</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Inline Add Permit Form (Name + Camera / Upload Image) */}
        {showAddForm && canAddPermit && (
          <div className="rounded-xl border border-white/15 bg-[#0B1211] p-3.5 space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="new-permit-name-input"
                className="block text-xs font-bold text-slate-200"
              >
                اسم التصريح
              </label>
              <input
                id="new-permit-name-input"
                type="text"
                value={newPermitName}
                onChange={(e) => {
                  setNewPermitName(e.target.value);
                  setAddFormError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSubmitNewPermit();
                  }
                }}
                placeholder="مثال: تصريح الدفاع المدني أو عقد نفايات"
                className="w-full h-11 px-3.5 rounded-xl bg-[#141918] border border-white/15 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => void handlePickPermitImage(e)}
              className="hidden"
            />
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              onChange={(e) => void handlePickPermitImage(e)}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isPreparingImage}
                onClick={() => cameraInputRef.current?.click()}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#141918] hover:bg-teal-500/10 disabled:opacity-50 border border-teal-500/45 text-teal-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Camera className="w-4 h-4 shrink-0 text-[#4BB5A9]" />
                <span>كاميرا</span>
              </button>

              <button
                type="button"
                disabled={isPreparingImage}
                onClick={() => uploadInputRef.current?.click()}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#141918] hover:bg-sky-500/10 disabled:opacity-50 border border-sky-500/45 text-sky-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4 shrink-0 text-sky-300" />
                <span>رفع صورة</span>
              </button>
            </div>

            {isPreparingImage && (
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#4BB5A9] py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري تجهيز الصورة...</span>
              </div>
            )}

            {newPermitImageUrl && !isPreparingImage && (
              <div className="rounded-xl overflow-hidden border border-[#4BB5A9]/40 bg-white p-1.5 flex items-center justify-center max-h-48">
                <img
                  src={newPermitImageUrl}
                  alt={newPermitName || 'معاينة التصريح'}
                  className="max-h-44 w-auto object-contain rounded-lg"
                />
              </div>
            )}

            {addFormError && (
              <div className="text-xs font-bold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                {addFormError}
              </div>
            )}

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                disabled={isPreparingImage}
                onClick={handleSubmitNewPermit}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>إضافة في الأعلى</span>
              </button>

              <button
                type="button"
                onClick={resetAddForm}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs sm:text-sm font-bold transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Active Certificate / Permit Card arranged like Leave Request (CustomTemplateSheetView) */}
      {activeCert && (
        <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#141918] p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <ImageIcon className="w-4 h-4 text-[#4BB5A9] shrink-0" />
              <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                {activeCert.title}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#0E7480]/25 border border-[#4BB5A9]/35 text-[11px] font-bold text-[#4BB5A9]">
              الشهادات والتصاريح · عرض وطباعة مباشرة
            </span>
          </div>

          {activeImageUrl ? (
            <TemplateImageZoomEditor
              imageUrl={activeImageUrl}
              alt={activeCert.title}
              maxWidthClass="max-w-[820px]"
              transform={transform}
              onChangeTransform={setTransform}
              cornerResizeOnly
              canSave={!isGuest && Boolean(onSaveAdjustedImage)}
              onSaveBakedImage={
                onSaveAdjustedImage
                  ? (nextUrl) =>
                      onSaveAdjustedImage(activeCert.id, activeCert.title, nextUrl)
                  : undefined
              }
            />
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#0B1211] py-12 px-4 text-center space-y-2.5">
              <ImageOff className="w-9 h-9 text-slate-500 mx-auto" />
              <div className="text-sm font-extrabold text-slate-200">
                لم يتم رفع صورة لـ &laquo;{activeCert.title}&raquo; بعد
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                يمكنك إضافة تصريح جديد مع صورته عبر زر{' '}
                <span className="text-[#4BB5A9] font-bold">إضافة تصريح</span> في الأعلى وسيظهر هنا
                فوراً وجاهزاً للطباعة.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Print Only Button */}
      <button
        type="button"
        disabled={!activeImageUrl}
        onClick={() => void handlePrintClick()}
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-sky-600/20 hover:bg-sky-600/30 disabled:opacity-45 disabled:pointer-events-none border border-sky-400/45 text-sky-200 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
      >
        <Printer className="w-4 h-4 text-sky-300 shrink-0" />
        <span>طباعة مباشرة</span>
      </button>
    </div>
  );
}

export function CertificatesPermitsPrintSheet({
  title,
  imageUrl,
  skipTrim = false,
}: {
  title: string;
  imageUrl?: string;
  skipTrim?: boolean;
}) {
  const trimmedUrl = useTrimmedCertificateImage(skipTrim ? undefined : imageUrl);
  const effectiveUrl = skipTrim ? imageUrl || '' : trimmedUrl;
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    if (!effectiveUrl) return;
    let cancelled = false;
    const probe = new window.Image();
    probe.onload = () => {
      if (!cancelled && probe.naturalWidth > 0 && probe.naturalHeight > 0) {
        setDims({ w: probe.naturalWidth, h: probe.naturalHeight });
      }
    };
    probe.src = effectiveUrl;

    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setDims({ w: el.naturalWidth, h: el.naturalHeight });
    }
    return () => {
      cancelled = true;
    };
  }, [effectiveUrl]);

  if (!effectiveUrl) {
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
      className={`cert-print-page custom-template-print-page ${isLandscape ? 'is-landscape' : ''} ${
        isMultiPage ? 'is-multipage' : ''
      } w-full bg-white text-black`}
    >
      <img
        ref={imgRef}
        src={effectiveUrl}
        alt={title}
        onLoad={(e) => {
          const el = e.currentTarget;
          if (el.naturalWidth > 0 && el.naturalHeight > 0) {
            setDims({ w: el.naturalWidth, h: el.naturalHeight });
          }
        }}
        className="w-full h-full block"
      />
    </div>
  );
}
