import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, ShieldCheck, X } from 'lucide-react';
import { normalizeDigits } from '../utils/roomHelpers';

interface ManagerPinModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  onVerifyPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ManagerPinModal({
  isOpen,
  title = 'خاص المدير',
  subtitle = 'أدخل كلمة السر للدخول إلى طلب الشراء وإقرار مباشرة العمل',
  onVerifyPin,
  onSuccess,
  onCancel,
}: ManagerPinModalProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setShowPin(false);
      setIsSubmitting(false);
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onCancel]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = normalizeDigits(pin).trim();
    if (!clean) {
      setError('يرجى إدخال كلمة سر خاص المدير.');
      inputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const result = await onVerifyPin(clean);
      if (result.ok) {
        setError('');
        setPin('');
        onSuccess();
        return;
      }
      setError(result.error || 'كلمة السر غير صحيحة — لا يمكن الدخول.');
      setPin('');
      inputRef.current?.focus();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 print:hidden"
      onClick={() => {
        if (!isSubmitting) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-pin-title"
    >
      <div
        className="w-full max-w-sm bg-[#121C1B] border border-white/15 rounded-2xl p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h3 id="manager-pin-title" className="text-base font-bold text-white">
                {title}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-50"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="manager-pin-input" className="block text-xs font-bold text-slate-300 mb-1.5">
              كلمة السر
            </label>
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                id="manager-pin-input"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                disabled={isSubmitting}
                value={pin}
                onChange={(e) => {
                  setPin(normalizeDigits(e.target.value));
                  if (error) setError('');
                }}
                placeholder="أدخل الرمز السري"
                className="w-full h-11 px-4 pl-10 rounded-xl bg-[#0B1211] border border-white/15 text-center font-mono-num text-base font-bold tracking-widest text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-xs placeholder:text-slate-500 focus:outline-none focus:border-teal-500 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                className="absolute left-2.5 p-1 text-slate-400 hover:text-slate-200"
                aria-label={showPin ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-semibold text-rose-300 text-center"
            >
              {error}
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onCancel}
              className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#0B1211] border border-white/15 text-xs font-bold text-slate-300 hover:text-white transition-colors disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-[42px] px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>دخول</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
