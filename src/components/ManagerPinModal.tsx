import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import { normalizeDigits } from '../utils/roomHelpers';

interface ManagerPinModalProps {
  isOpen: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}

const MANAGER_PIN = '3030';

export function ManagerPinModal({ isOpen, onSuccess, onCancel }: ManagerPinModalProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setShowPin(false);
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = normalizeDigits(pin).trim();
    if (clean === MANAGER_PIN) {
      setError('');
      setPin('');
      onSuccess();
      return;
    }
    setError('كلمة السر غير صحيحة — لا يمكن الدخول إلى خاص المدير.');
    setPin('');
    inputRef.current?.focus();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 print:hidden"
      onClick={onCancel}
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
                خاص المدير
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                أدخل كلمة السر للدخول إلى طلب الشراء وإقرار مباشرة العمل
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5"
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
                value={pin}
                onChange={(e) => {
                  setPin(normalizeDigits(e.target.value));
                  if (error) setError('');
                }}
                placeholder="أدخل الرمز السري"
                className="w-full h-11 px-4 pl-10 rounded-xl bg-[#0B1211] border border-white/15 text-center font-mono-num text-base font-bold tracking-widest text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-xs placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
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
              onClick={onCancel}
              className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#0B1211] border border-white/15 text-xs font-bold text-slate-300 hover:text-white transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[42px] px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>دخول</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
