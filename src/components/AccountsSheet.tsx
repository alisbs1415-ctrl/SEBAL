import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronUp,
  Clock,
  DollarSign,
  KeyRound,
  Loader2,
  Printer,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AccountsDollarDenom,
  AccountsRiyalDenom,
  AccountsSheetData,
  HotelRiyalBreakdowns,
  LayoutMode,
  LinkedHotelKey,
} from '../types/hotel';
import {
  ACCOUNTS_DOLLAR_DENOMS,
  ACCOUNTS_RIYAL_DENOMS,
  VAULT_SAVE_STAFF_NAMES,
  formatSavedDateTimeWithDay,
  getTodaySheetDate,
  normalizeDigits,
} from '../utils/roomHelpers';

interface AccountsSheetProps {
  accounts: AccountsSheetData;
  layoutMode?: LayoutMode;
  isGuest?: boolean;
  archiveCount?: number;
  vaultStaffNames?: string[];
  onRefreshVaultStaffNames?: () => Promise<string[]>;
  onVerifyVaultPassword?: (
    staffName: string,
    password: string
  ) => Promise<{ ok: boolean; staffName?: string; error?: string }>;
  onConfirmSaveVault?: (staffName: string) => void;
  openSavePickerSignal?: number;
  onSetRiyalCount: (denom: AccountsRiyalDenom, count: number) => void;
  onSetDollarCount: (denom: AccountsDollarDenom, count: number) => void;
  onUpdateSheet: (
    patch: Partial<
      Pick<
        AccountsSheetData,
        | 'date'
        | 'riyalCounts'
        | 'dollarRate'
        | 'sebalAlmasy'
        | 'sebal'
        | 'sebalPlus'
        | 'insurance'
        | 'accounts'
        | 'signature'
        | 'linkedHotel'
        | 'hotelRiyalBreakdowns'
      >
    >
  ) => void;
  onRequestClear: () => void;
  onPrint?: () => void;
  onSaveArchive?: () => void;
  onOpenArchive?: () => void;
}

function formatNumberClean(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export function useTodayDateString(): string {
  const [today, setToday] = useState(() => getTodaySheetDate());

  useEffect(() => {
    const refresh = () => {
      const next = getTodaySheetDate();
      setToday((prev) => (prev === next ? prev : next));
    };

    refresh();
    const intervalId = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}

function useLiveDateTimeStamp() {
  const [stamp, setStamp] = useState(() => formatSavedDateTimeWithDay(Date.now()));

  useEffect(() => {
    const refresh = () => {
      setStamp(formatSavedDateTimeWithDay(Date.now()));
    };
    refresh();
    const intervalId = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return stamp;
}

export function useAccountsTotals(accounts: AccountsSheetData) {
  return useMemo(() => {
    let riyalTotal = 0;
    for (const d of ACCOUNTS_RIYAL_DENOMS) {
      riyalTotal += d * (accounts.riyalCounts[d] || 0);
    }

    let dollarTotal = 0;
    for (const d of ACCOUNTS_DOLLAR_DENOMS) {
      dollarTotal += d * (accounts.dollarCounts[d] || 0);
    }

    const dollarRate = accounts.dollarRate > 0 ? accounts.dollarRate : 3.72;
    const dollarInSar = Math.round(dollarTotal * dollarRate * 100) / 100;

    // التأمين خاص ولا يدخل ضمن مجموع الحساب
    const accountsTotal =
      Math.round(
        ((accounts.sebalPlus || 0) + (accounts.sebalAlmasy || 0) + (accounts.sebal || 0)) * 100
      ) / 100;

    // مجموع الخزنة = مجموع الريال + مجموع الدولار (بالريال)
    const vaultCashTotal = Math.round((riyalTotal + dollarInSar) * 100) / 100;

    return {
      riyalTotal,
      dollarTotal,
      dollarRate,
      dollarInSar,
      accountsTotal,
      vaultCashTotal,
    };
  }, [accounts]);
}

const LINKED_HOTEL_OPTIONS: ReadonlyArray<{ key: LinkedHotelKey; label: string }> = [
  { key: 'sebalPlus', label: 'سبال بلس' },
  { key: 'sebalAlmasy', label: 'سبال الماسي' },
  { key: 'sebal', label: 'سبال' },
];

function createZeroRiyalCounts(): Record<AccountsRiyalDenom, number> {
  return {
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    5: 0,
    2: 0,
    1: 0,
  };
}

function computeRiyalMapTotal(counts?: Partial<Record<AccountsRiyalDenom, number>>): number {
  if (!counts) return 0;
  let total = 0;
  for (const d of ACCOUNTS_RIYAL_DENOMS) {
    total += d * (counts[d] || 0);
  }
  return total;
}

const ACCOUNTS_FIELD_ORDER: readonly string[] = [
  ...ACCOUNTS_RIYAL_DENOMS.map((d) => `riyal-${d}`),
  ...ACCOUNTS_DOLLAR_DENOMS.map((d) => `dollar-${d}`),
  'left-sebalPlus',
  'left-sebalAlmasy',
  'left-sebal',
  'left-insurance',
  'left-signature',
];

export function AccountsSheet({
  accounts,
  layoutMode = 'mobile',
  isGuest,
  archiveCount = 0,
  vaultStaffNames,
  onRefreshVaultStaffNames,
  onVerifyVaultPassword,
  onConfirmSaveVault,
  openSavePickerSignal = 0,
  onSetRiyalCount,
  onSetDollarCount,
  onUpdateSheet,
  onRequestClear,
  onPrint,
  onSaveArchive,
  onOpenArchive,
}: AccountsSheetProps) {
  const isLaptop = layoutMode === 'laptop';
  const cellBg = isLaptop ? 'bg-[#18232E]' : 'bg-[#161B1A]';
  const mutedCellBg = isLaptop ? 'bg-[#141D26]' : 'bg-[#141918]';
  const warmBarBg = isLaptop ? 'bg-[#352E23]' : 'bg-[#2C2A21]';
  const totals = useAccountsTotals(accounts);
  const todayDate = useTodayDateString();
  const liveStamp = useLiveDateTimeStamp();
  const [rateInput, setRateInput] = useState(String(totals.dollarRate));
  const linkedHotel: LinkedHotelKey | null = accounts.linkedHotel ?? null;
  const [hotelMenuOpen, setHotelMenuOpen] = useState(false);
  const hotelMenuRef = useRef<HTMLDivElement | null>(null);
  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Inline Vault Save inside Signature & Date box
  const [saveStep, setSaveStep] = useState<'closed' | 'names' | 'password'>('closed');
  const [selectedStaffName, setSelectedStaffName] = useState<string | null>(null);
  const [staffPassword, setStaffPassword] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isVerifyingSave, setIsVerifyingSave] = useState(false);
  const [verifiedSavePair, setVerifiedSavePair] = useState<{
    name: string;
    pass: string;
    canonicalName: string;
  } | null>(null);

  const availableStaffNames =
    vaultStaffNames && vaultStaffNames.length > 0 ? vaultStaffNames : [...VAULT_SAVE_STAFF_NAMES];
  const canUseInlineVaultSave = Boolean(onConfirmSaveVault && onVerifyVaultPassword);
  const onRefreshRef = useRef(onRefreshVaultStaffNames);
  onRefreshRef.current = onRefreshVaultStaffNames;

  const openInlineVaultNames = () => {
    if (isGuest) return;
    if (!canUseInlineVaultSave) {
      onSaveArchive?.();
      return;
    }
    setSaveStep('names');
    setSelectedStaffName(null);
    setStaffPassword('');
    setSaveError('');
    setIsVerifyingSave(false);
    setVerifiedSavePair(null);
    void onRefreshRef.current?.();
  };

  const closeInlineVaultSave = () => {
    setSaveStep('closed');
    setSelectedStaffName(null);
    setStaffPassword('');
    setSaveError('');
    setIsVerifyingSave(false);
    setVerifiedSavePair(null);
  };

  useEffect(() => {
    if (openSavePickerSignal > 0 && !isGuest && canUseInlineVaultSave) {
      setSaveStep('names');
      setSelectedStaffName(null);
      setStaffPassword('');
      setSaveError('');
      setIsVerifyingSave(false);
      setVerifiedSavePair(null);
      void onRefreshRef.current?.();
    }
  }, [openSavePickerSignal, isGuest, canUseInlineVaultSave]);

  const normalizedStaffPass = normalizeDigits(staffPassword).trim();

  useEffect(() => {
    if (
      saveStep !== 'password' ||
      !selectedStaffName ||
      !normalizedStaffPass ||
      !onVerifyVaultPassword
    ) {
      setVerifiedSavePair(null);
      setIsVerifyingSave(false);
      return;
    }

    if (
      verifiedSavePair &&
      verifiedSavePair.name === selectedStaffName &&
      verifiedSavePair.pass === normalizedStaffPass
    ) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsVerifyingSave(true);
      try {
        const res = await onVerifyVaultPassword(selectedStaffName, normalizedStaffPass);
        if (cancelled) return;
        if (res.ok) {
          setVerifiedSavePair({
            name: selectedStaffName,
            pass: normalizedStaffPass,
            canonicalName: res.staffName || selectedStaffName,
          });
          setSaveError('');
        } else {
          setVerifiedSavePair(null);
        }
      } finally {
        if (!cancelled) {
          setIsVerifyingSave(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [saveStep, selectedStaffName, normalizedStaffPass, onVerifyVaultPassword, verifiedSavePair]);

  const isInlinePasswordMatched = Boolean(
    selectedStaffName &&
      verifiedSavePair &&
      verifiedSavePair.name === selectedStaffName &&
      verifiedSavePair.pass === normalizedStaffPass
  );

  const handlePickStaffName = (name: string) => {
    setSelectedStaffName(name);
    setSaveStep('password');
    setStaffPassword('');
    setSaveError('');
    setVerifiedSavePair(null);
  };

  const handleConfirmInlineVaultSave = async () => {
    if (!selectedStaffName || !onConfirmSaveVault || !onVerifyVaultPassword) return;
    if (!normalizedStaffPass) {
      setSaveError(`أدخل كلمة مرور ${selectedStaffName}`);
      return;
    }
    if (isInlinePasswordMatched && verifiedSavePair) {
      const targetName = verifiedSavePair.canonicalName;
      closeInlineVaultSave();
      onConfirmSaveVault(targetName);
      return;
    }
    setIsVerifyingSave(true);
    setSaveError('');
    try {
      const res = await onVerifyVaultPassword(selectedStaffName, normalizedStaffPass);
      if (res.ok) {
        const targetName = res.staffName || selectedStaffName;
        closeInlineVaultSave();
        onConfirmSaveVault(targetName);
        return;
      }
      setSaveError(res.error || 'كلمة المرور غير صحيحة');
    } finally {
      setIsVerifyingSave(false);
    }
  };

  useEffect(() => {
    if (!hotelMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (hotelMenuRef.current && !hotelMenuRef.current.contains(e.target as Node)) {
        setHotelMenuOpen(false);
      }
    };
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setHotelMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [hotelMenuOpen]);

  const handleSelectLinkedHotel = (targetHotel: LinkedHotelKey | null) => {
    setHotelMenuOpen(false);
    if (isGuest) return;

    const existingBreakdowns: HotelRiyalBreakdowns = {
      ...(accounts.hotelRiyalBreakdowns || {}),
    };
    const currentCounts: Record<AccountsRiyalDenom, number> = {
      ...createZeroRiyalCounts(),
      ...accounts.riyalCounts,
    };
    const currentTotal = computeRiyalMapTotal(currentCounts);

    if (targetHotel === null) {
      if (linkedHotel && currentTotal > 0) {
        existingBreakdowns[linkedHotel] = currentCounts;
      }
      onUpdateSheet({
        linkedHotel: null,
        hotelRiyalBreakdowns: existingBreakdowns,
      });
      return;
    }

    if (linkedHotel === targetHotel) {
      if (currentTotal > 0) {
        existingBreakdowns[targetHotel] = currentCounts;
        onUpdateSheet({
          hotelRiyalBreakdowns: existingBreakdowns,
          [targetHotel]: currentTotal,
        });
      }
      return;
    }

    // Preserve previous linked hotel's denomination counts if non-zero
    if (linkedHotel) {
      if (currentTotal > 0) {
        existingBreakdowns[linkedHotel] = currentCounts;
      }
    } else if (currentTotal > 0) {
      // First hotel selected after counting Riyals: save breakdown to targetHotel & fill its total
      existingBreakdowns[targetHotel] = currentCounts;
      onUpdateSheet({
        linkedHotel: targetHotel,
        hotelRiyalBreakdowns: existingBreakdowns,
        [targetHotel]: currentTotal,
      });
      return;
    }

    // Load saved breakdown for targetHotel if it exists (> 0); otherwise zero Riyal inputs for a fresh count WITHOUT zeroing the hotel's amount cell
    const savedTarget = existingBreakdowns[targetHotel];
    const savedTargetTotal = computeRiyalMapTotal(savedTarget);

    if (savedTarget && savedTargetTotal > 0) {
      onUpdateSheet({
        linkedHotel: targetHotel,
        riyalCounts: { ...createZeroRiyalCounts(), ...savedTarget },
        hotelRiyalBreakdowns: existingBreakdowns,
        [targetHotel]: savedTargetTotal,
      });
    } else {
      onUpdateSheet({
        linkedHotel: targetHotel,
        riyalCounts: createZeroRiyalCounts(),
        hotelRiyalBreakdowns: existingBreakdowns,
      });
    }
  };

  const handleResetCurrentRiyalCounts = () => {
    setHotelMenuOpen(false);
    if (isGuest) return;
    const nextBreakdowns: HotelRiyalBreakdowns = {
      ...(accounts.hotelRiyalBreakdowns || {}),
    };
    if (linkedHotel) {
      delete nextBreakdowns[linkedHotel];
    }
    onUpdateSheet({
      riyalCounts: createZeroRiyalCounts(),
      hotelRiyalBreakdowns: nextBreakdowns,
    });
  };

  const handleRiyalDenomCountChange = (rDenom: AccountsRiyalDenom, rawCount: number) => {
    const safeCount = Number.isFinite(rawCount) && rawCount >= 0 ? Math.floor(rawCount) : 0;
    const nextCounts: Record<AccountsRiyalDenom, number> = {
      ...createZeroRiyalCounts(),
      ...accounts.riyalCounts,
      [rDenom]: safeCount,
    };
    const nextRiyalTotal = computeRiyalMapTotal(nextCounts);

    if (linkedHotel && !isGuest) {
      const nextBreakdowns: HotelRiyalBreakdowns = {
        ...(accounts.hotelRiyalBreakdowns || {}),
        [linkedHotel]: nextCounts,
      };
      onUpdateSheet({
        riyalCounts: nextCounts,
        hotelRiyalBreakdowns: nextBreakdowns,
        [linkedHotel]: nextRiyalTotal,
      });
    } else {
      onSetRiyalCount(rDenom, safeCount);
    }
  };

  const linkedHotelLabel = linkedHotel
    ? LINKED_HOTEL_OPTIONS.find((opt) => opt.key === linkedHotel)?.label ?? ''
    : '';

  const handleFieldKeyDown = (fieldKey: string, e: KeyboardEvent<HTMLInputElement>) => {
    const idx = ACCOUNTS_FIELD_ORDER.indexOf(fieldKey);
    if (idx === -1) return;

    if (e.key === 'Enter' || e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      if (idx + 1 < ACCOUNTS_FIELD_ORDER.length) {
        e.preventDefault();
        const nextEl = fieldRefs.current[ACCOUNTS_FIELD_ORDER[idx + 1]];
        if (nextEl) {
          nextEl.focus();
          nextEl.select();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.currentTarget.blur();
      }
      return;
    }

    if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
      if (idx > 0) {
        e.preventDefault();
        const prevEl = fieldRefs.current[ACCOUNTS_FIELD_ORDER[idx - 1]];
        if (prevEl) {
          prevEl.focus();
          prevEl.select();
        }
      }
    }
  };

  useEffect(() => {
    const parsed = parseFloat(rateInput);
    if (Number.isNaN(parsed) || Math.abs(parsed - totals.dollarRate) > 0.0001) {
      setRateInput(String(totals.dollarRate));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totals.dollarRate]);

  const hasAnyValue =
    totals.riyalTotal > 0 ||
    totals.dollarTotal > 0 ||
    totals.accountsTotal > 0 ||
    (accounts.insurance || 0) > 0 ||
    accounts.signature.trim().length > 0;

  const editableLeftFields: Array<{
    key: 'sebalPlus' | 'sebalAlmasy' | 'sebal' | 'insurance';
    label: string;
  }> = [
    { key: 'sebalPlus', label: 'سبال بلس' },
    { key: 'sebalAlmasy', label: 'سبال الماسي' },
    { key: 'sebal', label: 'سبال' },
    { key: 'insurance', label: 'التأمين' },
  ];

  const handleNumericFieldChange = (
    key: 'sebalPlus' | 'sebalAlmasy' | 'sebal' | 'insurance',
    rawValue: string
  ) => {
    const clean = normalizeDigits(rawValue).replace(/[^0-9.]/g, '');
    if (clean === '') {
      onUpdateSheet({ [key]: 0 });
      return;
    }
    const parsed = parseFloat(clean);
    onUpdateSheet({ [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 });
  };

  const renderLeftSummaryCells = (rowIdx: number) => {
    // Row indices inside the 9-row body (0..8):
    // 0 -> سبال (idx 2 of editableLeftFields)
    // 1 -> التأمين (idx 3 of editableLeftFields)
    // 2 -> مجموع الحساب (تلقائي: سبال بلس + سبال الماسي + سبال)
    // 3 -> مجموع الخزنة (تلقائي: مجموع الريال + مجموع الدولار)
    // 4..5 -> التوقيع (merged vertically)
    // 6..8 -> blank signature alignment rows matching the grid
    if (rowIdx <= 1) {
      const field = editableLeftFields[rowIdx + 2];
      const val = accounts[field.key] || 0;
      const isInsurance = field.key === 'insurance';
      const isLinked = field.key === linkedHotel;
      return (
        <>
          <td
            title={
              isInsurance
                ? 'التأمين خاص ولا يُحسب ضمن مجموع الحساب'
                : isLinked
                  ? 'مرتبط بمجموع الريال تلقائياً (يمكن التعديل يدوياً)'
                  : undefined
            }
            className={`border border-white/20 ${cellBg} py-1.5 px-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              isInsurance
                ? 'text-amber-300'
                : isLinked
                  ? 'text-[#4BB5A9]'
                  : 'text-slate-200'
            }`}
          >
            {field.label}
          </td>
          <td className={`border border-white/20 ${cellBg} p-0`}>
            <input
              ref={(el) => {
                fieldRefs.current[`left-${field.key}`] = el;
              }}
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              enterKeyHint="next"
              readOnly={isGuest}
              value={val === 0 ? '' : val}
              placeholder="0"
              onChange={(e) => handleNumericFieldChange(field.key, e.target.value)}
              onKeyDown={(e) => handleFieldKeyDown(`left-${field.key}`, e)}
              aria-label={field.label}
              className="w-full h-10 px-1.5 bg-transparent text-center font-mono-num text-sm sm:text-base font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/15 caret-[#4BB5A9]"
            />
          </td>
        </>
      );
    }

    if (rowIdx === 2) {
      return (
        <>
          <td
            title="مجموع الحساب التلقائي = سبال بلس + سبال الماسي + سبال"
            className={`border border-white/20 ${cellBg} py-1.5 px-2 text-xs sm:text-sm font-bold text-teal-300 whitespace-nowrap`}
          >
            مجموع الحساب
          </td>
          <td
            dir="ltr"
            className={`border border-white/20 ${cellBg} py-1.5 px-2 font-mono-num text-sm sm:text-base font-bold text-teal-300`}
          >
            {formatNumberClean(totals.accountsTotal)}
          </td>
        </>
      );
    }

    if (rowIdx === 3) {
      return (
        <>
          <td
            title="مجموع الخزنة = مجموع الريال + مجموع الدولار"
            className={`border border-white/20 ${warmBarBg} py-1.5 px-2 text-xs sm:text-sm font-bold text-white whitespace-nowrap`}
          >
            مجموع الخزنة
          </td>
          <td
            dir="ltr"
            className={`border border-white/20 ${warmBarBg} py-1.5 px-2 font-mono-num text-sm sm:text-base font-bold text-white`}
          >
            {formatNumberClean(totals.vaultCashTotal)}
          </td>
        </>
      );
    }

    if (rowIdx === 4 && saveStep !== 'closed') {
      return (
        <td
          colSpan={2}
          rowSpan={5}
          className={`border border-emerald-400/45 ${mutedCellBg} p-1.5 align-middle print:hidden`}
        >
          {saveStep === 'names' ? (
            <div className="flex flex-col justify-between gap-1.5 h-full">
              <div className="flex items-center justify-between gap-1 px-0.5">
                <span className="text-[10px] font-extrabold text-emerald-300 truncate">
                  اختر الاسم
                </span>
                <button
                  type="button"
                  onClick={closeInlineVaultSave}
                  aria-label="إغلاق"
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {availableStaffNames.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handlePickStaffName(name)}
                    className="min-h-[30px] px-1.5 py-1 rounded-lg bg-[#0B1211] hover:bg-emerald-500/20 border border-white/15 hover:border-emerald-400/60 text-white text-[11px] font-bold truncate transition-colors"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-center gap-1.5">
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setSaveStep('names');
                    setStaffPassword('');
                    setSaveError('');
                    setVerifiedSavePair(null);
                  }}
                  className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-300 hover:text-white"
                >
                  <ArrowRight className="w-3 h-3 text-[#4BB5A9]" />
                  <span>الأسماء</span>
                </button>
                <span className="text-[11px] font-extrabold text-[#4BB5A9] truncate">
                  {selectedStaffName}
                </span>
                <button
                  type="button"
                  onClick={closeInlineVaultSave}
                  aria-label="إلغاء"
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative">
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={staffPassword}
                  onChange={(e) => {
                    setStaffPassword(e.target.value);
                    setSaveError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleConfirmInlineVaultSave();
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      closeInlineVaultSave();
                    }
                  }}
                  placeholder={`كلمة مرور ${selectedStaffName || ''}`}
                  aria-label={`كلمة مرور ${selectedStaffName || ''}`}
                  className="w-full h-8 px-2 rounded-lg bg-[#0B1211] border border-white/20 text-center font-mono-num text-xs font-bold text-white placeholder:font-sans placeholder:text-[10px] placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9]"
                />
                {isVerifyingSave && (
                  <Loader2 className="w-3 h-3 animate-spin text-slate-400 absolute left-1.5 top-1/2 -translate-y-1/2" />
                )}
              </div>

              {saveError && (
                <div className="text-[10px] font-bold text-rose-300 leading-tight">
                  {saveError}
                </div>
              )}

              {isInlinePasswordMatched ? (
                <button
                  type="button"
                  onClick={() => void handleConfirmInlineVaultSave()}
                  className="w-full min-h-[32px] px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>حفظ الخزنة</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleConfirmInlineVaultSave()}
                  disabled={isVerifyingSave || !normalizedStaffPass}
                  className="w-full min-h-[30px] px-2 py-1 rounded-lg bg-teal-600/25 hover:bg-teal-600/40 disabled:opacity-45 border border-teal-400/40 text-teal-200 text-[10px] font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  <KeyRound className="w-3 h-3 shrink-0" />
                  <span>تأكيد</span>
                </button>
              )}
            </div>
          )}
        </td>
      );
    }

    if (rowIdx === 4) {
      return (
        <td
          colSpan={2}
          rowSpan={2}
          className={`border border-white/20 ${mutedCellBg} p-1.5 align-middle`}
        >
          <div className="text-[11px] font-bold text-slate-400 mb-0.5">التوقيع</div>
          <input
            ref={(el) => {
              fieldRefs.current['left-signature'] = el;
            }}
            type="text"
            enterKeyHint="done"
            readOnly={isGuest}
            value={accounts.signature}
            placeholder="التوقيع"
            onChange={(e) => onUpdateSheet({ signature: e.target.value })}
            onKeyDown={(e) => handleFieldKeyDown('left-signature', e)}
            aria-label="التوقيع"
            className="w-full h-8 px-2 bg-transparent text-center text-xs sm:text-sm font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 rounded"
          />
        </td>
      );
    }

    if (rowIdx === 6 && saveStep !== 'closed') {
      return null;
    }

    if (rowIdx === 6) {
      return (
        <td
          colSpan={2}
          rowSpan={3}
          className={`border border-white/20 ${mutedCellBg} p-2 align-middle print:hidden`}
        >
          <div className="flex flex-col items-center justify-center gap-1.5">
            <div className="text-[10px] font-bold text-teal-300 leading-tight">
              {liveStamp.dayName}
            </div>
            <div
              dir="ltr"
              className="font-mono-num text-[11px] font-bold text-slate-200 leading-tight"
            >
              {liveStamp.dateStr}
            </div>
            <div
              dir="ltr"
              className="font-mono-num text-[10px] font-semibold text-sky-300 leading-tight flex items-center gap-1"
            >
              <Clock className="w-3 h-3 shrink-0" />
              <span>{liveStamp.timeStr}</span>
            </div>
            {(canUseInlineVaultSave || onSaveArchive) && (
              <button
                type="button"
                onClick={openInlineVaultNames}
                disabled={isGuest}
                className="w-full min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 disabled:opacity-50 disabled:pointer-events-none border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>حفظ الخزنة</span>
              </button>
            )}
          </div>
        </td>
      );
    }

    return null;
  };

  return (
    <div className="space-y-3.5">
      {/* Clear button matching Vault tab (rendered in side panel on Laptop mode) */}
      {!isLaptop && (
        <button
          type="button"
          onClick={onRequestClear}
          disabled={!hasAnyValue}
          className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors print:hidden"
        >
          <Trash2 className="w-4 h-4 text-rose-400" />
          <span>مسح جدول جرد الخزنة بالكامل</span>
        </button>
      )}

      {/* Single Unified Spreadsheet Card */}
      <div
        className={`rounded-2xl overflow-hidden border ${
          isLaptop ? 'border-white/10 bg-[#151F28] shadow-xl' : 'border-white/15 bg-[#141918]'
        }`}
      >
        {/* Top Action Bar with Archive button right next to Print (both Mobile & Laptop) */}
        <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 print:hidden">
          <h2 className="text-base sm:text-lg font-bold text-teal-400">جرد الخزنة</h2>
          <div className="flex items-center gap-2">
            {onOpenArchive && (
              <button
                type="button"
                onClick={onOpenArchive}
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Archive className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>الأرشيف</span>
                {archiveCount > 0 && (
                  <span className="font-mono-num min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {archiveCount}
                  </span>
                )}
              </button>
            )}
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
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-sky-300" />
              <span>طباعة مباشرة</span>
            </button>
          </div>
        </div>

        {/* Top Bar: Auto Today's Date centered + Compact Dollar Rate editor */}
        <div
          className={`${warmBarBg} py-2.5 px-4 border-b border-white/15 flex flex-wrap items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <Calendar className="w-4 h-4 text-[#4BB5A9]" />
            <span>تاريخ اليوم التلقائي</span>
          </div>

          <div
            dir="ltr"
            className="font-mono-num text-base sm:text-lg font-bold text-white tracking-wide"
          >
            {todayDate}
          </div>

          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-amber-400" />
            <label htmlFor="accounts-rate-input" className="text-xs font-bold text-slate-300">
              سعر الصرف:
            </label>
            <input
              id="accounts-rate-input"
              type="text"
              dir="ltr"
              inputMode="decimal"
              readOnly={isGuest}
              value={rateInput}
              onChange={(e) => {
                const clean = normalizeDigits(e.target.value).replace(/[^0-9.]/g, '');
                setRateInput(clean);
                const parsed = parseFloat(clean);
                if (Number.isFinite(parsed) && parsed > 0) {
                  onUpdateSheet({ dollarRate: parsed });
                }
              }}
              onBlur={() => {
                const parsed = parseFloat(rateInput);
                if (!Number.isFinite(parsed) || parsed <= 0) {
                  setRateInput(String(totals.dollarRate));
                }
              }}
              className="w-16 h-7 px-1.5 rounded-lg bg-[#0B1211] border border-white/15 text-center font-mono-num text-xs font-bold text-amber-300 focus:outline-none focus:border-[#4BB5A9]"
            />
          </div>
        </div>

        {/* Unified Single Table (RTL: Right=ريال | Middle=دولار | Left=الحسابات والملخص) */}
        <div className="overflow-x-auto p-2 sm:p-3">
          <table
            dir="rtl"
            className="w-full min-w-[650px] border-collapse text-center table-fixed"
          >
            <colgroup>
              {/* Riyal (Rightmost 3 cols) */}
              <col className="w-[10%]" />
              <col className="w-[10%]" />
              <col className="w-[13%]" />
              {/* Spacer */}
              <col className="w-[2.5%]" />
              {/* Dollar (Middle 3 cols) */}
              <col className="w-[10%]" />
              <col className="w-[10%]" />
              <col className="w-[13%]" />
              {/* Spacer */}
              <col className="w-[2.5%]" />
              {/* Accounts Summary (Leftmost 2 cols) */}
              <col className="w-[16%]" />
              <col className="w-[13%]" />
            </colgroup>

            <tbody>
              {/* Header Row 0: ريال | spacer | دولار | spacer | سبال بلس */}
              <tr>
                <td
                  colSpan={3}
                  className={`border border-white/20 py-2 text-sm sm:text-base font-bold text-white ${
                    isLaptop
                      ? 'bg-gradient-to-b from-[#3B95EC] to-[#2674C4]'
                      : 'bg-[#2C2A21]'
                  }`}
                >
                  ريال
                </td>
                <td className="border-0" />
                <td
                  colSpan={3}
                  className={`border border-white/20 py-2 text-sm sm:text-base font-bold ${
                    isLaptop
                      ? 'bg-gradient-to-b from-[#E5BC4C] to-[#C28F25] text-[#111827]'
                      : 'bg-[#2C2A21] text-amber-300'
                  }`}
                >
                  دولار
                </td>
                <td className="border-0" />
                <td
                  title={
                    linkedHotel === 'sebalPlus'
                      ? 'مرتبط بمجموع الريال تلقائياً (يمكن التعديل يدوياً)'
                      : undefined
                  }
                  className={`border border-white/20 ${cellBg} py-1.5 px-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
                    linkedHotel === 'sebalPlus' ? 'text-[#4BB5A9]' : 'text-slate-200'
                  }`}
                >
                  {editableLeftFields[0].label}
                </td>
                <td className={`border border-white/20 ${cellBg} p-0`}>
                  <input
                    ref={(el) => {
                      fieldRefs.current['left-sebalPlus'] = el;
                    }}
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    enterKeyHint="next"
                    readOnly={isGuest}
                    value={accounts.sebalPlus === 0 ? '' : accounts.sebalPlus}
                    placeholder="0"
                    onChange={(e) => handleNumericFieldChange('sebalPlus', e.target.value)}
                    onKeyDown={(e) => handleFieldKeyDown('left-sebalPlus', e)}
                    aria-label={editableLeftFields[0].label}
                    className="w-full h-10 px-1.5 bg-transparent text-center font-mono-num text-sm sm:text-base font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/15 caret-[#4BB5A9]"
                  />
                </td>
              </tr>

              {/* Header Row 1: الفئات | العدد | المجموع + الفئات | العدد | المجموع + سبال الماسي */}
              <tr>
                <td className="border border-white/20 bg-[#4BB5A9] py-2 text-xs sm:text-sm font-bold text-white">
                  الفئات
                </td>
                <td className="border border-white/20 bg-[#4BB5A9] py-2 text-xs sm:text-sm font-bold text-white">
                  العدد
                </td>
                <td className="border border-white/20 bg-[#4BB5A9] py-2 text-xs sm:text-sm font-bold text-white">
                  المجموع
                </td>
                <td className="border-0" />
                <td className="border border-white/20 bg-[#4BB5A9] py-2 text-xs sm:text-sm font-bold text-white">
                  الفئات
                </td>
                <td className="border border-white/20 bg-[#4BB5A9] py-2 text-xs sm:text-sm font-bold text-white">
                  العدد
                </td>
                <td className="border border-white/20 bg-[#4BB5A9] py-2 text-xs sm:text-sm font-bold text-white">
                  المجموع
                </td>
                <td className="border-0" />
                <td
                  title={
                    linkedHotel === 'sebalAlmasy'
                      ? 'مرتبط بمجموع الريال تلقائياً (يمكن التعديل يدوياً)'
                      : undefined
                  }
                  className={`border border-white/20 ${cellBg} py-1.5 px-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
                    linkedHotel === 'sebalAlmasy' ? 'text-[#4BB5A9]' : 'text-slate-200'
                  }`}
                >
                  {editableLeftFields[1].label}
                </td>
                <td className={`border border-white/20 ${cellBg} p-0`}>
                  <input
                    ref={(el) => {
                      fieldRefs.current['left-sebalAlmasy'] = el;
                    }}
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    enterKeyHint="next"
                    readOnly={isGuest}
                    value={accounts.sebalAlmasy === 0 ? '' : accounts.sebalAlmasy}
                    placeholder="0"
                    onChange={(e) => handleNumericFieldChange('sebalAlmasy', e.target.value)}
                    onKeyDown={(e) => handleFieldKeyDown('left-sebalAlmasy', e)}
                    aria-label={editableLeftFields[1].label}
                    className="w-full h-10 px-1.5 bg-transparent text-center font-mono-num text-sm sm:text-base font-bold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/15 caret-[#4BB5A9]"
                  />
                </td>
              </tr>

              {/* Body Rows (9 Riyal rows aligned with Dollar & Left Summary rows) */}
              {ACCOUNTS_RIYAL_DENOMS.map((rDenom, idx) => {
                const rCount = accounts.riyalCounts[rDenom] || 0;
                const rSub = rDenom * rCount;

                const dDenom = ACCOUNTS_DOLLAR_DENOMS[idx];
                const dCount = dDenom ? accounts.dollarCounts[dDenom] || 0 : 0;
                const dSub = dDenom ? dDenom * dCount : 0;

                return (
                  <tr key={rDenom}>
                    {/* Riyal cells */}
                    <td className={`border border-white/20 ${cellBg} py-1.5 font-mono-num text-sm sm:text-base font-bold text-[#4BB5A9]`}>
                      {rDenom}
                    </td>
                    <td className={`border border-white/20 ${cellBg} p-0`}>
                      <input
                        ref={(el) => {
                          fieldRefs.current[`riyal-${rDenom}`] = el;
                        }}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        enterKeyHint="next"
                        readOnly={isGuest}
                        value={rCount === 0 ? '' : rCount}
                        placeholder="0"
                        onChange={(e) => {
                          const raw = normalizeDigits(e.target.value);
                          const num = raw === '' ? 0 : parseInt(raw, 10);
                          handleRiyalDenomCountChange(rDenom, Number.isNaN(num) ? 0 : num);
                        }}
                        onKeyDown={(e) => handleFieldKeyDown(`riyal-${rDenom}`, e)}
                        aria-label={`عدد فئة ${rDenom} ريال`}
                        className="w-full h-10 px-1 bg-transparent text-center font-mono-num text-sm sm:text-base font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/15 caret-[#4BB5A9]"
                      />
                    </td>
                    <td className={`border border-white/20 ${cellBg} py-1.5 font-mono-num text-sm sm:text-base font-bold`}>
                      <span className={rSub > 0 ? 'text-white' : 'text-slate-500'}>{rSub}</span>
                    </td>

                    {/* Spacer */}
                    <td className="border-0" />

                    {/* Dollar cells (6 denominations + 3 blank alignment rows) */}
                    {dDenom ? (
                      <>
                        <td className={`border border-white/20 ${cellBg} py-1.5 font-mono-num text-sm sm:text-base font-bold text-amber-300`}>
                          {dDenom}
                        </td>
                        <td className={`border border-white/20 ${cellBg} p-0`}>
                          <input
                            ref={(el) => {
                              fieldRefs.current[`dollar-${dDenom}`] = el;
                            }}
                            type="number"
                            min={0}
                            inputMode="numeric"
                            enterKeyHint="next"
                            readOnly={isGuest}
                            value={dCount === 0 ? '' : dCount}
                            placeholder="0"
                            onChange={(e) => {
                              const raw = normalizeDigits(e.target.value);
                              const num = raw === '' ? 0 : parseInt(raw, 10);
                              onSetDollarCount(dDenom, Number.isNaN(num) ? 0 : num);
                            }}
                            onKeyDown={(e) => handleFieldKeyDown(`dollar-${dDenom}`, e)}
                            aria-label={`عدد فئة ${dDenom} دولار`}
                            className="w-full h-10 px-1 bg-transparent text-center font-mono-num text-sm sm:text-base font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/15 caret-[#4BB5A9]"
                          />
                        </td>
                        <td className={`border border-white/20 ${cellBg} py-1.5 font-mono-num text-sm sm:text-base font-bold`}>
                          <span className={dSub > 0 ? 'text-white' : 'text-slate-500'}>{dSub}</span>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className={`border border-white/20 ${mutedCellBg} h-10`} />
                        <td className={`border border-white/20 ${mutedCellBg} h-10`} />
                        <td className={`border border-white/20 ${mutedCellBg} h-10`} />
                      </>
                    )}

                    {/* Spacer */}
                    <td className="border-0" />

                    {/* Left Summary cells */}
                    {renderLeftSummaryCells(idx)}
                  </tr>
                );
              })}

              {/* Totals Row: مجموع الريال (قابل للاختيار) | spacer | مجموع الدولار */}
              <tr>
                <td
                  colSpan={2}
                  className={`relative border border-white/20 ${warmBarBg} p-0`}
                >
                  <div ref={hotelMenuRef} className="relative w-full h-full">
                    <button
                      type="button"
                      disabled={isGuest}
                      onClick={() => setHotelMenuOpen((prev) => !prev)}
                      aria-expanded={hotelMenuOpen}
                      aria-haspopup="listbox"
                      title="اضغط لاختيار الفندق لترحيل مجموع الريال إليه تلقائياً"
                      className="w-full min-h-[42px] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 hover:bg-white/10 transition-colors cursor-pointer disabled:cursor-default"
                    >
                      <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-white">
                        <span>مجموع الريال</span>
                        {!isGuest && <ChevronUp className="w-3.5 h-3.5 text-[#4BB5A9]" />}
                      </span>
                      {linkedHotelLabel ? (
                        <span className="text-[10px] font-bold text-[#4BB5A9] leading-none">
                          ← {linkedHotelLabel}
                        </span>
                      ) : (
                        !isGuest && (
                          <span className="text-[10px] text-slate-400 leading-none">
                            اضغط لاختيار الفندق
                          </span>
                        )
                      )}
                    </button>

                    {hotelMenuOpen && (
                      <div
                        role="listbox"
                        aria-label="اختيار الفندق لمجموع الريال"
                        className="absolute bottom-full right-0 mb-1.5 w-52 rounded-xl border border-white/20 bg-[#121C1B] shadow-2xl p-1.5 z-40 space-y-1 text-right"
                      >
                        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 border-b border-white/10">
                          حفظ وفرز مجموع الريال إلى:
                        </div>
                        {LINKED_HOTEL_OPTIONS.map((opt) => {
                          const isSelected = linkedHotel === opt.key;
                          const savedBreakdownTotal = computeRiyalMapTotal(
                            accounts.hotelRiyalBreakdowns?.[opt.key]
                          );
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => handleSelectLinkedHotel(opt.key)}
                              className={`w-full px-2.5 py-2 rounded-lg text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                                isSelected
                                  ? 'bg-[#4BB5A9]/20 text-[#4BB5A9] border border-[#4BB5A9]/40'
                                  : 'text-slate-200 hover:bg-white/10'
                              }`}
                            >
                              <span className="truncate">{opt.label}</span>
                              <span className="flex items-center gap-1.5 shrink-0">
                                {savedBreakdownTotal > 0 && (
                                  <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-200">
                                    {formatNumberClean(savedBreakdownTotal)}
                                  </span>
                                )}
                                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                              </span>
                            </button>
                          );
                        })}
                        {(totals.riyalTotal > 0 || linkedHotel) && (
                          <div className="border-t border-white/10 pt-1 mt-1 space-y-1">
                            {totals.riyalTotal > 0 && (
                              <button
                                type="button"
                                onClick={handleResetCurrentRiyalCounts}
                                className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-amber-300 hover:bg-amber-500/15 text-center transition-colors"
                              >
                                تصفير فئات الريال (عدّ جديد)
                              </button>
                            )}
                            {linkedHotel && (
                              <button
                                type="button"
                                onClick={() => handleSelectLinkedHotel(null)}
                                className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-rose-300 hover:bg-rose-500/15 text-center transition-colors"
                              >
                                إلغاء الربط (يدوي فقط)
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </td>
                <td className={`border border-white/20 ${warmBarBg} py-2 font-mono-num text-sm sm:text-base font-bold text-[#4BB5A9]`}>
                  {formatNumberClean(totals.riyalTotal)}
                </td>
                <td className="border-0" />
                <td
                  colSpan={2}
                  className={`border border-white/20 ${warmBarBg} py-2 text-xs sm:text-sm font-bold text-white`}
                >
                  مجموع الدولار
                </td>
                <td className={`border border-white/20 ${warmBarBg} py-2 font-mono-num text-sm sm:text-base font-bold text-amber-300`}>
                  {formatNumberClean(totals.dollarTotal)}
                </td>
                <td className="border-0" />
                <td colSpan={2} className="border-0" />
              </tr>

              {/* Dollar Converted SAR Row right underneath مجموع الدولار */}
              <tr>
                <td colSpan={4} className="border-0" />
                <td
                  colSpan={2}
                  className="border-0 py-1.5 text-[11px] font-semibold text-slate-400"
                >
                  بالريال (× {totals.dollarRate})
                </td>
                <td className={`border border-white/20 ${isLaptop ? 'bg-[#1D2B38]' : 'bg-[#1B2221]'} py-1.5 font-mono-num text-sm sm:text-base font-bold text-[#4BB5A9]`}>
                  {formatNumberClean(totals.dollarInSar)}
                </td>
                <td colSpan={3} className="border-0" />
              </tr>
            </tbody>
          </table>
        </div>

        {/* Mobile-friendly bottom Save strip with Day, Date, Time & Inline Names (hidden on print) */}
        {(canUseInlineVaultSave || onSaveArchive) && (
          <div
            className={`${warmBarBg} px-4 py-2.5 border-t border-white/15 sm:hidden print:hidden`}
          >
            {saveStep === 'closed' ? (
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <span className="font-bold text-teal-300">{liveStamp.dayName}</span>
                  <span className="text-slate-500">·</span>
                  <span dir="ltr" className="font-mono-num font-bold">
                    {liveStamp.dateStr}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span dir="ltr" className="font-mono-num text-sky-300 font-semibold">
                    {liveStamp.timeStr}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={openInlineVaultNames}
                  disabled={isGuest}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 disabled:opacity-50 disabled:pointer-events-none border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>حفظ الخزنة</span>
                </button>
              </div>
            ) : saveStep === 'names' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-300">
                    اختر الاسم لحفظ الخزنة
                  </span>
                  <button
                    type="button"
                    onClick={closeInlineVaultSave}
                    className="px-2 py-1 rounded-lg bg-white/5 text-xs font-bold text-slate-300"
                  >
                    إلغاء
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {availableStaffNames.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handlePickStaffName(name)}
                      className="min-h-[36px] px-2 py-1.5 rounded-xl bg-[#0B1211] hover:bg-emerald-500/20 border border-white/15 text-xs font-bold text-white truncate"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSaveStep('names');
                      setStaffPassword('');
                      setSaveError('');
                      setVerifiedSavePair(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-300"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-[#4BB5A9]" />
                    <span>الأسماء</span>
                  </button>
                  <span className="text-xs font-extrabold text-[#4BB5A9]">
                    {selectedStaffName}
                  </span>
                  <button
                    type="button"
                    onClick={closeInlineVaultSave}
                    className="px-2 py-1 rounded-lg bg-white/5 text-xs font-bold text-slate-300"
                  >
                    إلغاء
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    value={staffPassword}
                    onChange={(e) => {
                      setStaffPassword(e.target.value);
                      setSaveError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleConfirmInlineVaultSave();
                      }
                    }}
                    placeholder={`كلمة مرور ${selectedStaffName || ''}`}
                    className="flex-1 h-10 px-3 rounded-xl bg-[#0B1211] border border-white/20 text-center font-mono-num text-sm font-bold text-white placeholder:font-sans placeholder:text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleConfirmInlineVaultSave()}
                    disabled={isVerifyingSave || !normalizedStaffPass}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      isInlinePasswordMatched
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-teal-600/30 border border-teal-400/50 text-teal-100 disabled:opacity-45'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{isInlinePasswordMatched ? 'حفظ الخزنة' : 'تأكيد'}</span>
                  </button>
                </div>
                {saveError && (
                  <div className="text-xs font-bold text-rose-300 text-center">{saveError}</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Direct Print Action right inside Accounts sheet (mobile mode) */}
      {!isLaptop && (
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
          className="w-full min-h-[48px] px-5 py-3 rounded-full bg-sky-600/20 hover:bg-sky-600/30 border border-sky-400/45 text-sky-200 text-sm font-bold flex items-center justify-center gap-2 transition-colors print:hidden"
        >
          <Printer className="w-4 h-4 text-sky-300" />
          <span>طباعة مباشرة</span>
        </button>
      )}
    </div>
  );
}

/**
 * Clean black-and-white Excel-style print layout mirroring the attached spreadsheet photo.
 */
export function AccountsPrintSheet({
  accounts,
  displayDate,
}: {
  accounts: AccountsSheetData;
  displayDate?: string;
}) {
  const totals = useAccountsTotals(accounts);
  const todayDate = useTodayDateString();
  const shownDate = displayDate || todayDate;

  const leftRows: Array<{ label: string; value: string }> = [
    { label: 'سبال بلس', value: formatNumberClean(accounts.sebalPlus || 0) },
    { label: 'سبال الماسي', value: formatNumberClean(accounts.sebalAlmasy || 0) },
    { label: 'سبال', value: formatNumberClean(accounts.sebal || 0) },
    { label: 'التأمين', value: formatNumberClean(accounts.insurance || 0) },
    { label: 'مجموع الحساب', value: formatNumberClean(totals.accountsTotal) },
    { label: 'مجموع الخزنة', value: formatNumberClean(totals.vaultCashTotal) },
  ];

  return (
    <div dir="rtl" className="w-full bg-white text-black p-2">
      {/* Top centered automatic today's date matching screenshot */}
      <div className="text-center font-mono-num text-xl font-bold mb-3 tracking-wide">
        {shownDate}
      </div>

      {/* Unified RTL spreadsheet table matching the exact column layout */}
      <table className="w-full border-collapse text-center text-sm font-bold text-black">
        <colgroup>
          <col className="w-[10%]" />
          <col className="w-[10%]" />
          <col className="w-[13%]" />
          <col className="w-[3%]" />
          <col className="w-[10%]" />
          <col className="w-[10%]" />
          <col className="w-[13%]" />
          <col className="w-[3%]" />
          <col className="w-[16%]" />
          <col className="w-[12%]" />
        </colgroup>

        <tbody>
          <tr>
            <td colSpan={3} className="border border-black py-1.5 text-base font-bold">
              ريال
            </td>
            <td className="border-0" />
            <td colSpan={3} className="border border-black py-1.5 text-base font-bold">
              دولار
            </td>
            <td className="border-0" />
            <td className="border border-black py-1.5 px-2">{leftRows[0].label}</td>
            <td dir="ltr" className="border border-black py-1.5 px-2 font-mono-num">
              {leftRows[0].value}
            </td>
          </tr>

          <tr>
            <td className="border border-black py-1.5">الفئات</td>
            <td className="border border-black py-1.5">العدد</td>
            <td className="border border-black py-1.5">المجموع</td>
            <td className="border-0" />
            <td className="border border-black py-1.5">الفئات</td>
            <td className="border border-black py-1.5">العدد</td>
            <td className="border border-black py-1.5">المجموع</td>
            <td className="border-0" />
            <td className="border border-black py-1.5 px-2">{leftRows[1].label}</td>
            <td dir="ltr" className="border border-black py-1.5 px-2 font-mono-num">
              {leftRows[1].value}
            </td>
          </tr>

          {ACCOUNTS_RIYAL_DENOMS.map((rDenom, idx) => {
            const rCount = accounts.riyalCounts[rDenom] || 0;
            const rSub = rDenom * rCount;

            const dDenom = ACCOUNTS_DOLLAR_DENOMS[idx];
            const dCount = dDenom ? accounts.dollarCounts[dDenom] || 0 : 0;
            const dSub = dDenom ? dDenom * dCount : 0;

            const leftItem = leftRows[idx + 2];

            return (
              <tr key={rDenom}>
                <td className="border border-black py-1.5 font-mono-num">{rDenom}</td>
                <td className="border border-black py-1.5 font-mono-num">{rCount}</td>
                <td className="border border-black py-1.5 font-mono-num">{rSub}</td>

                <td className="border-0" />

                <td className="border border-black py-1.5 font-mono-num">
                  {dDenom ? dDenom : ''}
                </td>
                <td className="border border-black py-1.5 font-mono-num">
                  {dDenom && dCount > 0 ? dCount : ''}
                </td>
                <td className="border border-black py-1.5 font-mono-num">
                  {dDenom ? dSub : ''}
                </td>

                <td className="border-0" />

                {leftItem ? (
                  <>
                    <td className="border border-black py-1.5 px-2">{leftItem.label}</td>
                    <td dir="ltr" className="border border-black py-1.5 px-2 font-mono-num">
                      {leftItem.value}
                    </td>
                  </>
                ) : idx === 4 ? (
                  <td colSpan={2} rowSpan={2} className="border border-black py-2 px-2 align-middle">
                    <div className="text-xs font-bold mb-1">التوقيع</div>
                    <div className="min-h-[24px] text-sm font-normal">
                      {accounts.signature}
                    </div>
                  </td>
                ) : idx >= 6 ? (
                  <td colSpan={2} className="border border-black py-3 px-2" />
                ) : null}
              </tr>
            );
          })}

          <tr>
            <td colSpan={2} className="border border-black py-2 font-bold">
              مجموع الريال
            </td>
            <td className="border border-black py-2 font-mono-num font-bold">
              {formatNumberClean(totals.riyalTotal)}
            </td>
            <td className="border-0" />
            <td colSpan={2} className="border border-black py-2 font-bold">
              مجموع الدولار
            </td>
            <td className="border border-black py-2 font-mono-num font-bold">
              {formatNumberClean(totals.dollarTotal)}
            </td>
            <td className="border-0" />
            <td colSpan={2} className="border-0" />
          </tr>

          <tr>
            <td colSpan={4} className="border-0" />
            <td colSpan={2} className="border-0 py-1.5 text-xs text-black/70">
              المعادل بالريال (× {totals.dollarRate})
            </td>
            <td className="border border-black py-1.5 font-mono-num font-bold">
              {formatNumberClean(totals.dollarInSar)}
            </td>
            <td colSpan={3} className="border-0" />
          </tr>
        </tbody>
      </table>
    </div>
  );
}
