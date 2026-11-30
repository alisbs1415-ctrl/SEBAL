import { useState } from 'react';
import { Check, Copy, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onInstalled?: () => void;
}

export function PWAInstallButton({ compact = false, onInstalled }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) return null;

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await promptInstall();
      if (accepted) {
        onInstalled?.();
      }
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    setShowManualGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="min-h-[38px] px-2 sm:px-3 rounded-lg bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-[11px] sm:text-xs font-bold text-teal-300 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
          title="تنزيل الصفحة وحفظها على الشاشة الرئيسية للجوال"
        >
          {isIOS ? (
            <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          ) : (
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          )}
          <span>تنزيل</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          {isIOS ? (
            <>
              <Share className="w-4 h-4 shrink-0" />
              <span>إضافة الصفحة إلى الشاشة الرئيسية</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {isInstallable
                  ? 'تنزيل وتثبيت التطبيق على الشاشة الرئيسية'
                  : 'تنزيل وحفظ الصفحة على الجوال'}
              </span>
            </>
          )}
        </button>
      )}

      {(showIOSGuide || showManualGuide) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 print:hidden"
          onClick={() => {
            setShowIOSGuide(false);
            setShowManualGuide(false);
          }}
        >
          <div
            className="w-full max-w-sm bg-[#121C1B] border border-white/15 rounded-2xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-teal-400">
                {showIOSGuide
                  ? 'إضافة الصفحة للشاشة الرئيسية (iOS)'
                  : 'تنزيل الصفحة إلى الشاشة الرئيسية'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowIOSGuide(false);
                  setShowManualGuide(false);
                }}
                className="w-8 h-8 rounded-lg bg-[#0B1211] border border-white/10 flex items-center justify-center text-slate-400 hover:text-white"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                المتصفح يمنع نافذة التثبيت التلقائي أثناء الفتح داخل إطار معاينة. افتح الرابط في
                متصفح Chrome أو Safari مباشرة ليظهر زر التثبيت تلقائياً.
              </div>
            )}

            {showIOSGuide ? (
              <ol className="space-y-2.5 text-xs text-slate-200 leading-relaxed list-decimal list-inside">
                <li>
                  افتح الموقع في متصفح <strong className="text-teal-300">Safari</strong> واضغط على
                  زر المشاركة <strong className="text-teal-300">Share</strong>.
                </li>
                <li>
                  اختر{' '}
                  <strong className="text-teal-300">
                    إضافة إلى الشاشة الرئيسية (Add to Home Screen)
                  </strong>
                  .
                </li>
                <li>
                  اضغط <strong className="text-teal-300">إضافة (Add)</strong> ليظهر كتطبيق مستقل على
                  الشاشة الرئيسية.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-slate-200 leading-relaxed list-decimal list-inside">
                <li>
                  من قائمة المتصفح (النقاط الثلاث أعلى الشاشة في <strong className="text-teal-300">Chrome</strong>)،
                </li>
                <li>
                  اختر{' '}
                  <strong className="text-teal-300">
                    تثبيت التطبيق (Install app)
                  </strong>{' '}
                  أو{' '}
                  <strong className="text-teal-300">
                    الإضافة إلى الشاشة الرئيسية (Add to Home screen)
                  </strong>
                  .
                </li>
                <li>
                  سيُحفظ التطبيق على الشاشة الرئيسية لجوالك ويعمل حتى بدون اتصال بالإنترنت.
                </li>
              </ol>
            )}

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full min-h-[40px] px-3 rounded-xl bg-[#0B1211] hover:bg-white/5 border border-white/15 text-xs font-bold text-sky-300 flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4 text-teal-400" />
                    <span className="text-teal-300">تم نسخ رابط الصفحة</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ رابط الصفحة لفتحه في المتصفح</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowIOSGuide(false);
                  setShowManualGuide(false);
                }}
                className="w-full min-h-[42px] rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
