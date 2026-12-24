import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  Maximize2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { sanitizeSafeTemplateImageUrl } from '../utils/roomHelpers';

export interface ImageTransformState {
  scale: number; // 0.4 .. 2.8 (1 = 100%)
  quarterTurns: number; // 0, 1, 2, 3 (90deg increments)
  fineAngle: number; // -45 .. 45 degrees
  panX: number; // fraction of container width (-0.6 .. 0.6)
  panY: number; // fraction of container height (-0.6 .. 0.6)
}

export const DEFAULT_IMAGE_TRANSFORM: ImageTransformState = {
  scale: 1,
  quarterTurns: 0,
  fineAngle: 0,
  panX: 0,
  panY: 0,
};

export function isTransformModified(t: ImageTransformState): boolean {
  return (
    Math.abs(t.scale - 1) > 0.005 ||
    t.quarterTurns % 4 !== 0 ||
    Math.abs(t.fineAngle) > 0.1 ||
    Math.abs(t.panX) > 0.002 ||
    Math.abs(t.panY) > 0.002
  );
}

export function getTotalRotationDeg(t: ImageTransformState): number {
  return ((t.quarterTurns % 4) + 4) % 4 * 90 + t.fineAngle;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export async function renderTransformedTemplateImageDataUrl(
  srcUrl: string,
  transform: ImageTransformState
): Promise<string> {
  const safe = sanitizeSafeTemplateImageUrl(srcUrl);
  if (!safe) throw new Error('رابط الصورة غير صالح.');

  return new Promise<string>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          reject(new Error('تعذر قراءة أبعاد الصورة.'));
          return;
        }

        const isQuarterOdd = Math.abs(transform.quarterTurns % 2) === 1;
        const baseOutW = isQuarterOdd ? h : w;
        const baseOutH = isQuarterOdd ? w : h;

        const maxSide = 1800;
        const capScale =
          Math.max(baseOutW, baseOutH) > maxSide
            ? maxSide / Math.max(baseOutW, baseOutH)
            : 1;
        const outW = Math.max(1, Math.round(baseOutW * capScale));
        const outH = Math.max(1, Math.round(baseOutH * capScale));
        const drawW = Math.max(1, Math.round(w * capScale));
        const drawH = Math.max(1, Math.round(h * capScale));

        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر معالجة الصورة.'));
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outW, outH);

        const totalRad = (getTotalRotationDeg(transform) * Math.PI) / 180;
        ctx.save();
        ctx.translate(
          outW / 2 + transform.panX * outW,
          outH / 2 + transform.panY * outH
        );
        ctx.rotate(totalRad);
        ctx.scale(transform.scale, transform.scale);
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();

        const qualities = [0.92, 0.85, 0.76, 0.65];
        for (const q of qualities) {
          const encoded = canvas.toDataURL('image/jpeg', q);
          const validated = sanitizeSafeTemplateImageUrl(encoded);
          if (validated) {
            resolve(validated);
            return;
          }
        }
        reject(new Error('حجم الصورة الناتجة كبير جداً، حاول تصغير الحجم قليلاً.'));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('تعذر حفظ تعديلات الصورة.'));
      }
    };
    img.onerror = () => reject(new Error('تعذر تحميل الصورة للتعديل.'));
    img.src = safe;
  });
}

interface TemplateImageZoomEditorProps {
  imageUrl: string;
  alt: string;
  maxWidthClass?: string;
  maxHeightClass?: string;
  transform?: ImageTransformState;
  onChangeTransform?: (next: ImageTransformState) => void;
  onSaveBakedImage?: (nextDataUrl: string) => void;
  canSave?: boolean;
  compact?: boolean;
  cornerResizeOnly?: boolean;
}

export function TemplateImageZoomEditor({
  imageUrl,
  alt,
  maxWidthClass = 'max-w-[820px]',
  maxHeightClass = '',
  transform: controlledTransform,
  onChangeTransform,
  onSaveBakedImage,
  canSave = true,
  compact = false,
  cornerResizeOnly = false,
}: TemplateImageZoomEditorProps) {
  const [internalTransform, setInternalTransform] = useState<ImageTransformState>(
    DEFAULT_IMAGE_TRANSFORM
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [controlsOpen, setControlsOpen] = useState(true);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const transform = controlledTransform ?? internalTransform;
  const updateTransform = useCallback(
    (updater: (prev: ImageTransformState) => ImageTransformState) => {
      if (onChangeTransform && controlledTransform) {
        onChangeTransform(updater(controlledTransform));
      } else {
        setInternalTransform((prev) => {
          const next = updater(prev);
          onChangeTransform?.(next);
          return next;
        });
      }
    },
    [controlledTransform, onChangeTransform]
  );

  // Reset internal transform when switching to a different uploaded image
  useEffect(() => {
    setSaveError('');
    if (!controlledTransform) {
      setInternalTransform(DEFAULT_IMAGE_TRANSFORM);
    }
  }, [imageUrl, controlledTransform]);

  const modified = isTransformModified(transform);
  const totalDeg = Math.round(getTotalRotationDeg(transform));
  const zoomPercent = Math.round(transform.scale * 100);
  const isQuarterOdd = Math.abs(transform.quarterTurns % 2) === 1;

  // Interactive corner-drag resize & inner pan
  const startCornerResize = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const startDist = Math.max(24, Math.hypot(e.clientX - cx, e.clientY - cy));
    const startScale = transform.scale;

    const onMove = (moveEv: PointerEvent) => {
      const curDist = Math.hypot(moveEv.clientX - cx, moveEv.clientY - cy);
      const nextScale = clamp(Number((startScale * (curDist / startDist)).toFixed(2)), 0.4, 2.5);
      updateTransform((prev) => ({ ...prev, scale: nextScale }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startPanDrag = (e: React.PointerEvent) => {
    const frame = frameRef.current;
    if (!frame) return;
    e.preventDefault();
    const rect = frame.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startPanX = transform.panX;
    const startPanY = transform.panY;

    const onMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / Math.max(120, rect.width);
      const dy = (moveEv.clientY - startY) / Math.max(120, rect.height);
      updateTransform((prev) => ({
        ...prev,
        panX: clamp(Number((startPanX + dx).toFixed(3)), -0.6, 0.6),
        panY: clamp(Number((startPanY + dy).toFixed(3)), -0.6, 0.6),
      }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleSaveAdjustment = async () => {
    if (!onSaveBakedImage || !modified || isSaving) return;
    setIsSaving(true);
    setSaveError('');
    try {
      const baked = await renderTransformedTemplateImageDataUrl(imageUrl, transform);
      onSaveBakedImage(baked);
      if (!controlledTransform) {
        setInternalTransform(DEFAULT_IMAGE_TRANSFORM);
      } else {
        onChangeTransform?.(DEFAULT_IMAGE_TRANSFORM);
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'تعذر حفظ التعديل.');
    } finally {
      setIsSaving(false);
    }
  };

  const cornerClass = cornerResizeOnly
    ? 'absolute w-9 h-9 z-20 flex items-center justify-center touch-none select-none cursor-nwse-resize group'
    : 'absolute w-6 h-6 z-20 flex items-center justify-center touch-none select-none cursor-nwse-resize group';

  return (
    <div dir="rtl" className="space-y-2.5">
      {/* Zoom & Angle Toolbar (hidden in cornerResizeOnly mode) */}
      {!cornerResizeOnly && (
      <div className="rounded-xl border border-white/10 bg-[#0B1211] px-3 py-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#4BB5A9]">
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>تكبير وتصغير وزاوية الصورة (اسحب من الزوايا أو استخدم الأزرار)</span>
          </div>

          <div className="flex items-center gap-1.5">
            {modified && (
              <button
                type="button"
                onClick={() => {
                  if (onChangeTransform) onChangeTransform(DEFAULT_IMAGE_TRANSFORM);
                  setInternalTransform(DEFAULT_IMAGE_TRANSFORM);
                }}
                className="min-h-[30px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-300"
              >
                إعادة ضبط
              </button>
            )}
            <button
              type="button"
              onClick={() => setControlsOpen((p) => !p)}
              className="min-h-[30px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-300"
            >
              {controlsOpen ? 'إخفاء الأدوات' : 'إظهار الأدوات'}
            </button>
          </div>
        </div>

        {controlsOpen && (
          <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-2 pt-1`}>
            {/* Zoom Row */}
            <div className="flex items-center gap-2 bg-[#141918] border border-white/10 rounded-lg px-2.5 py-1.5">
              <button
                type="button"
                onClick={() =>
                  updateTransform((p) => ({
                    ...p,
                    scale: clamp(Number((p.scale - 0.1).toFixed(2)), 0.4, 2.5),
                  }))
                }
                aria-label="تصغير الصورة"
                title="تصغير"
                className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>

              <input
                type="range"
                min={0.4}
                max={2.5}
                step={0.02}
                value={transform.scale}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateTransform((p) => ({ ...p, scale: clamp(val, 0.4, 2.5) }));
                }}
                aria-label="نسبة التكبير والتصغير"
                className="flex-1 accent-[#4BB5A9] cursor-pointer min-w-0"
              />

              <button
                type="button"
                onClick={() =>
                  updateTransform((p) => ({
                    ...p,
                    scale: clamp(Number((p.scale + 0.1).toFixed(2)), 0.4, 2.5),
                  }))
                }
                aria-label="تكبير الصورة"
                title="تكبير"
                className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <span className="font-mono-num text-[11px] font-bold text-teal-300 min-w-[40px] text-center">
                {zoomPercent}%
              </span>
            </div>

            {/* Angle / Rotation Row */}
            <div className="flex items-center gap-2 bg-[#141918] border border-white/10 rounded-lg px-2.5 py-1.5">
              <button
                type="button"
                onClick={() =>
                  updateTransform((p) => ({
                    ...p,
                    quarterTurns: (p.quarterTurns + 3) % 4,
                  }))
                }
                aria-label="تدوير يسار 90 درجة"
                title="تدوير 90° يسار"
                className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={transform.fineAngle}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateTransform((p) => ({ ...p, fineAngle: clamp(val, -45, 45) }));
                }}
                aria-label="ضبط زاوية الصورة"
                className="flex-1 accent-sky-400 cursor-pointer min-w-0"
              />

              <button
                type="button"
                onClick={() =>
                  updateTransform((p) => ({
                    ...p,
                    quarterTurns: (p.quarterTurns + 1) % 4,
                  }))
                }
                aria-label="تدوير يمين 90 درجة"
                title="تدوير 90° يمين"
                className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              <span
                dir="ltr"
                className="font-mono-num text-[11px] font-bold text-sky-300 min-w-[40px] text-center"
              >
                {totalDeg}°
              </span>
            </div>
          </div>
        )}

        {modified && onSaveBakedImage && canSave && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-amber-300">
              اضغط حفظ لتثبيت مقاس وزاوية الصورة في العرض والطباعة.
            </span>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSaveAdjustment()}
              className="min-h-[34px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>حفظ مقاس وزاوية الصورة</span>
                </>
              )}
            </button>
          </div>
        )}

        {saveError && (
          <div className="text-[11px] font-bold text-rose-300">{saveError}</div>
        )}
      </div>
      )}

      {/* Centered Image Frame matching Leave Request layout + Draggable Corner Handles */}
      <div className="flex justify-center">
        <div
          ref={frameRef}
          onPointerDown={cornerResizeOnly ? undefined : startPanDrag}
          style={
            cornerResizeOnly
              ? {
                  touchAction: 'none',
                  width: transform.scale < 1 ? `${Math.max(40, Math.round(transform.scale * 100))}%` : undefined,
                }
              : { touchAction: 'none' }
          }
          className={`relative w-fit ${maxWidthClass} max-w-full rounded-xl overflow-hidden bg-white shadow-md border-2 border-[#4BB5A9]/45 ${
            cornerResizeOnly ? '' : 'cursor-grab active:cursor-grabbing'
          } select-none`}
        >
          {/* 4 Interactive Corner Handles (مقابض الزوايا للتكبير والتصغير) */}
          <button
            type="button"
            onPointerDown={startCornerResize}
            title="اسحب الزاوية لتكبير أو تصغير الصورة"
            aria-label="مقبض الزاوية العلوية اليمنى"
            className={`${cornerClass} top-0 right-0`}
          >
            <span className="w-3.5 h-3.5 border-t-[3px] border-r-[3px] border-[#0E7480] bg-white/85 rounded-tr-sm shadow-sm group-hover:scale-125 transition-transform" />
          </button>

          <button
            type="button"
            onPointerDown={startCornerResize}
            title="اسحب الزاوية لتكبير أو تصغير الصورة"
            aria-label="مقبض الزاوية العلوية اليسرى"
            className={`${cornerClass} top-0 left-0 cursor-nesw-resize`}
          >
            <span className="w-3.5 h-3.5 border-t-[3px] border-l-[3px] border-[#0E7480] bg-white/85 rounded-tl-sm shadow-sm group-hover:scale-125 transition-transform" />
          </button>

          <button
            type="button"
            onPointerDown={startCornerResize}
            title="اسحب الزاوية لتكبير أو تصغير الصورة"
            aria-label="مقبض الزاوية السفلية اليمنى"
            className={`${cornerClass} bottom-0 right-0 cursor-nesw-resize`}
          >
            <span className="w-3.5 h-3.5 border-b-[3px] border-r-[3px] border-[#0E7480] bg-white/85 rounded-br-sm shadow-sm group-hover:scale-125 transition-transform" />
          </button>

          <button
            type="button"
            onPointerDown={startCornerResize}
            title="اسحب الزاوية لتكبير أو تصغير الصورة"
            aria-label="مقبض الزاوية السفلية اليسرى"
            className={`${cornerClass} bottom-0 left-0`}
          >
            <span className="w-3.5 h-3.5 border-b-[3px] border-l-[3px] border-[#0E7480] bg-white/85 rounded-bl-sm shadow-sm group-hover:scale-125 transition-transform" />
          </button>

          {/* Subtle badge showing live zoom (and angle only when not cornerResizeOnly) */}
          {modified && (
            <div
              dir="ltr"
              className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 pointer-events-none px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-mono-num font-bold flex items-center gap-1.5"
            >
              <Maximize2 className="w-2.5 h-2.5 text-[#4BB5A9]" />
              <span>{zoomPercent}%</span>
              {!cornerResizeOnly && (
                <>
                  <span>·</span>
                  <span>{totalDeg}°</span>
                </>
              )}
            </div>
          )}

          <div
            style={
              cornerResizeOnly
                ? {
                    transform: transform.scale > 1 ? `scale(${transform.scale})` : undefined,
                    transformOrigin: 'center center',
                    transition: 'transform 60ms linear',
                  }
                : {
                    transform: `translate(${transform.panX * 100}%, ${transform.panY * 100}%) rotate(${getTotalRotationDeg(transform)}deg) scale(${
                      isQuarterOdd ? transform.scale * 0.85 : transform.scale
                    })`,
                    transformOrigin: 'center center',
                    transition: 'transform 60ms linear',
                  }
            }
          >
            <img
              src={imageUrl}
              alt={alt}
              draggable={false}
              className={`${cornerResizeOnly ? 'w-full' : 'max-w-full'} ${maxHeightClass} h-auto block pointer-events-none`}
            />
          </div>
        </div>
      </div>

      {/* Minimal inline save/reset only after dragging a corner in cornerResizeOnly mode */}
      {cornerResizeOnly && modified && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {onSaveBakedImage && canSave && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSaveAdjustment()}
              className="min-h-[34px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>حفظ المقاس</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (onChangeTransform) onChangeTransform(DEFAULT_IMAGE_TRANSFORM);
              setInternalTransform(DEFAULT_IMAGE_TRANSFORM);
            }}
            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300"
          >
            إعادة ضبط
          </button>
          {saveError && (
            <span className="text-[11px] font-bold text-rose-300 w-full text-center">
              {saveError}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
