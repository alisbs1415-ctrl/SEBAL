import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { AccountsSheetData } from '../types/hotel';
import {
  VAULT_SAVE_STAFF_NAMES,
  type VaultStaffName,
  computeAccountsSheetTotals,
  formatSavedDateTimeWithDay,
  normalizeDigits,
} from '../utils/roomHelpers';

interface VaultSaveModalProps {
  isOpen: boolean;
  accounts: AccountsSheetData;
  staffNames?: string[];
  onRefreshStaffNames?: () => Promise<string[]>;
  onVerifyPassword: (
    staffName: string,
    password: string
  ) => Promise<{ ok: boolean; staffName?: string; error?: string }>;
  onConfirmSave: (staffName: VaultStaffName) => void;
  onCancel: () => void;
}

export function VaultSaveModal({
  isOpen,
  accounts,
  staffNames,
  onRefreshStaffNames,
  onVerifyPassword,
  onConfirmSave,
  onCancel,
}: VaultSaveModalProps) {
  const [namesListOpen, setNamesListOpen] = useState(false);
  const [selectedName, setSelectedName] = useState<VaultStaffName | null>(null);
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedPair, setVerifiedPair] = useState<{
    name: string;
    pass: string;
    canonicalName: string;
  } | null>(null);

  const availableNames =
    staffNames && staffNames.length > 0 ? staffNames : [...VAULT_SAVE_STAFF_NAMES];

  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  const onRefreshRef = useRef(onRefreshStaffNames);
  onRefreshRef.current = onRefreshStaffNames;

  useEffect(() => {
    if (!isOpen) return;
    setNamesListOpen(false);
    setSelectedName(null);
    setPassword('');
    setErrorMsg('');
    setIsVerifying(false);
    setVerifiedPair(null);
    void onRefreshRef.current?.();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancelRef.current();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  const normalizedPass = normalizeDigits(password).trim();

  // Live debounced verification against GitHub-backed server endpoint
  useEffect(() => {
    if (!isOpen || !selectedName || !normalizedPass) {
      setVerifiedPair(null);
      setIsVerifying(false);
      return;
    }

    if (
      verifiedPair &&
      verifiedPair.name === selectedName &&
      verifiedPair.pass === normalizedPass
    ) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsVerifying(true);
      try {
        const res = await onVerifyPassword(selectedName, normalizedPass);
        if (cancelled) return;
        if (res.ok) {
          setVerifiedPair({
            name: selectedName,
            pass: normalizedPass,
            canonicalName: res.staffName || selectedName,
          });
          setErrorMsg('');
        } else {
          setVerifiedPair(null);
        }
      } finally {
        if (!cancelled) {
          setIsVerifying(false);
        }
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, selectedName, normalizedPass, onVerifyPassword, verifiedPair]);

  if (!isOpen) return null;

  const totals = computeAccountsSheetTotals(accounts);
  const stamp = formatSavedDateTimeWithDay(Date.now());
  const isPasswordMatched = Boolean(
    selectedName &&
      verifiedPair &&
      verifiedPair.name === selectedName &&
      verifiedPair.pass === normalizedPass
  );

  const handleSelectName = (name: VaultStaffName) => {
    setSelectedName(name);
    setNamesListOpen(false);
    setPassword('');
    setErrorMsg('');
    setVerifiedPair(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedName) {
      setNamesListOpen(true);
      setErrorMsg('يرجى الضغط على الاسم واختيار الموظف أولاً.');
      return;
    }
    if (!normalizedPass) {
      setErrorMsg(`يرجى إدخال كلمة المرور الخاصة بـ "${selectedName}".`);
      return;
    }

    if (isPasswordMatched && verifiedPair) {
      onConfirmSave(verifiedPair.canonicalName);
      return;
    }

    setIsVerifying(true);
    setErrorMsg('');
    try {
      const res = await onVerifyPassword(selectedName, normalizedPass);
      if (res.ok) {
        onConfirmSave(res.staffName || selectedName);
        return;
      }
      setErrorMsg(res.error || `كلمة المرور الخاصة بـ "${selectedName}" غير صحيحة.`);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 print:hidden"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-save-modal-title"
    >
      <div
        dir="rtl"
        className="w-full sm:max-w-md bg-[#121C1B] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#141918] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 id="vault-save-modal-title" className="text-base font-extrabold text-white">
                حفظ الخزنة
              </h3>
              <p className="text-[11px] text-slate-400 font-mono-num">
                {stamp.dayName} · {stamp.dateStr} · {stamp.timeStr}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="إغلاق"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary strip */}
        <div className="px-5 py-2.5 bg-[#0F1716] border-b border-white/10 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-semibold">إجمالي الخزنة الحالي:</span>
          <span dir="ltr" className="font-mono-num font-extrabold text-emerald-300">
            {new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(
              totals.vaultCashTotal
            )}{' '}
            ر.س
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Step 1: Click "الاسم" to reveal the saved names */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">1. الاسم</span>
              {selectedName && (
                <span className="text-[11px] font-bold text-[#4BB5A9]">
                  المختار: {selectedName}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setNamesListOpen((prev) => {
                  const next = !prev;
                  if (next) void onRefreshStaffNames?.();
                  return next;
                });
                setErrorMsg('');
              }}
              aria-expanded={namesListOpen}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-between gap-2 transition-colors ${
                selectedName
                  ? 'border-[#4BB5A9]/60 bg-[#4BB5A9]/15 text-white'
                  : 'border-white/15 bg-[#0B1211] hover:border-[#4BB5A9]/50 text-slate-200'
              }`}
            >
              <span className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                <span>
                  {selectedName ? `الاسم: ${selectedName}` : 'الاسم (اضغط لإظهار الأسماء المحفوظة)'}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  namesListOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {namesListOpen && (
              <div className="rounded-xl border border-white/15 bg-[#0B1211] p-2 space-y-1.5 shadow-inner">
                <div className="px-2 py-1 text-[11px] font-bold text-slate-400 border-b border-white/10">
                  الأسماء المحفوظة — اختر اسمك:
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {availableNames.map((name, idx) => {
                    const isSelected = selectedName === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleSelectName(name)}
                        className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-1.5 transition-colors ${
                          isSelected
                            ? 'border-[#4BB5A9] bg-[#4BB5A9]/25 text-white'
                            : 'border-white/10 bg-[#141918] hover:border-[#4BB5A9]/50 hover:bg-[#192322] text-slate-200'
                        }`}
                      >
                        <span className="truncate">
                          {idx + 1}- {name}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#4BB5A9] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Password specifically for the selected person */}
          {selectedName && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="vault-staff-password"
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-200"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>2. كلمة المرور الخاصة بـ ({selectedName})</span>
                </label>
                {isVerifying && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>تحقق...</span>
                  </span>
                )}
              </div>
              <input
                id="vault-staff-password"
                type="password"
                inputMode="numeric"
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg('');
                }}
                placeholder={`أدخل كلمة مرور ${selectedName}...`}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0B1211] border border-white/15 text-center font-mono-num text-base font-bold text-white placeholder:font-sans placeholder:text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9]"
              />
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200 text-center">
              {errorMsg}
            </div>
          )}

          {/* Step 3: Show "✓ حفظ الخزنة" mark & button once password matches */}
          {isPasswordMatched && selectedName && (
            <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3 space-y-2.5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>تم تأكيد كلمة مرور {selectedName} — علامة حفظ الخزنة مفعّلة</span>
              </div>
              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <Save className="w-4 h-4 shrink-0" />
                <span>حفظ الخزنة</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 text-xs sm:text-sm font-bold transition-colors"
          >
            إلغاء
          </button>
        </form>
      </div>
    </div>
  );
}
