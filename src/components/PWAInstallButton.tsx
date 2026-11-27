import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onInstalled?: () => void;
}

export function PWAInstallButton({ compact = false, onInstalled }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);

  if (isInstalled) return null;

  // In compact TopBar mode, only show when Chromium install prompt is ready or on iOS Safari
  if (compact && !isInstallable && !isIOS) {
    return null;
  }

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

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="min-h-[38px] px-2.5 sm:px-3 rounded-lg bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-xs font-bold text-teal-300 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          title="تثبيت التطبيق على الجهاز للعمل بدون إنترنت"
        >
          {isIOS ? (
            <Smartphone className="w-4 h-4 shrink-0" />
          ) : (
            <Download className="w-4 h-4 shrink-0" />
          )}
          <span className="hidden sm:inline">تثبيت</span>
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
              <span>تثبيت التطبيق على الآيفون / الآيباد</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {isInstallable
                  ? 'تثبيت التطبيق على الجهاز'
                  : 'طريقة تثبيت التطبيق على الجهاز'}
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
                {showIOSGuide ? 'تثبيت التطبيق على iOS' : 'تثبيت التطبيق على المتصفح'}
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

            {showIOSGuide ? (
              <ol className="space-y-2.5 text-xs text-slate-200 leading-relaxed list-decimal list-inside">
                <li>
                  اضغط على زر المشاركة <strong className="text-teal-300">Share</strong> في شريط متصفح Safari.
                </li>
                <li>
                  مرر للأسفل واختر <strong className="text-teal-300">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                </li>
                <li>
                  اضغط <strong className="text-teal-300">إضافة (Add)</strong> ليتم تثبيت التطبيق والعمل بدون إنترنت.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-slate-200 leading-relaxed list-decimal list-inside">
                <li>
                  افتح قائمة المتصفح (النقاط الثلاث أعلى الشاشة في Chrome أو Edge).
                </li>
                <li>
                  اختر <strong className="text-teal-300">تثبيت التطبيق (Install app)</strong> أو <strong className="text-teal-300">إضافة إلى الشاشة الرئيسية</strong>.
                </li>
                <li>
                  بعد التثبيت سيعمل التطبيق من الشاشة الرئيسية مباشرة حتى بدون اتصال بالإنترنت.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => {
                setShowIOSGuide(false);
                setShowManualGuide(false);
              }}
              className="w-full min-h-[42px] rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
