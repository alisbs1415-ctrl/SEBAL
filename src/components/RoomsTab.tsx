import { useMemo, useRef, useState } from 'react';
import {
  Banknote,
  Camera,
  CheckCircle2,
  ClipboardPaste,
  ImagePlus,
  Keyboard,
  Loader2,
  Trash2,
} from 'lucide-react';
import type { DenominationValue, RoomItem, RoomStatus, RoomType, VaultCounts } from '../types/hotel';
import {
  DENOMINATIONS,
  ROOM_TYPES,
  ROOM_TYPE_FULL_LABELS,
  ROOM_TYPE_LABELS,
  formatCurrencySAR,
  normalizeDigits,
  parseRoomNumbersFromText,
  parseTypedRoomsFromText,
} from '../utils/roomHelpers';
import { ConfirmModal } from './ConfirmModal';

interface RoomsTabProps {
  vault: VaultCounts;
  rooms: RoomItem[];
  sessionToken?: string | null;
  isGuest?: boolean;
  onSetVaultCount: (denomination: DenominationValue, count: number) => void;
  onClearVault: () => void;
  onAddRooms: (
    numbers: string[],
    type: RoomType,
    status: RoomStatus
  ) => { addedCount: number; skippedNumbers: string[] };
  onAddBatchExtractedRooms: (
    entries: Array<{ number: string; type: RoomType }>,
    status: RoomStatus,
    companyId?: string
  ) => { addedCount: number; skippedNumbers: string[] };
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

type InputMode = 'manual' | 'camera' | 'paste';

interface ExtractedRoomEntry {
  number: string;
  type: RoomType;
}

export function RoomsTab({
  vault,
  rooms,
  sessionToken,
  isGuest,
  onSetVaultCount,
  onClearVault,
  onAddRooms,
  onAddBatchExtractedRooms,
  onNotify,
}: RoomsTabProps) {
  const [confirmClearVault, setConfirmClearVault] = useState(false);

  const [inputMode, setInputMode] = useState<InputMode>('manual');
  const [roomNumberInput, setRoomNumberInput] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [selectedType, setSelectedType] = useState<RoomType>('4');

  // Camera / Image upload extraction state
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [extractedEntries, setExtractedEntries] = useState<ExtractedRoomEntry[]>([]);

  // Vault totals
  const vaultSummary = useMemo(() => {
    let totalPieces = 0;
    let totalAmount = 0;
    for (const denom of DENOMINATIONS) {
      const count = vault[denom] || 0;
      totalPieces += count;
      totalAmount += denom * count;
    }
    return { totalPieces, totalAmount };
  }, [vault]);

  // Room counters
  const roomStats = useMemo(() => {
    const available = rooms.filter((r) => r.status === 'available');
    const departed = rooms.filter((r) => r.status === 'departed');

    const countByType = (list: RoomItem[]) => ({
      '3': list.filter((r) => r.type === '3').length,
      '4': list.filter((r) => r.type === '4').length,
      '5': list.filter((r) => r.type === '5').length,
      '6': list.filter((r) => r.type === '6').length,
    });

    return {
      availableCount: available.length,
      departedCount: departed.length,
      availableByType: countByType(available),
      departedByType: countByType(departed),
    };
  }, [rooms]);

  const parsedTypedFromPaste = useMemo(
    () => parseTypedRoomsFromText(pasteText, selectedType),
    [pasteText, selectedType]
  );

  const parsedFromManual = useMemo(
    () => parseRoomNumbersFromText(roomNumberInput),
    [roomNumberInput]
  );

  const existingNumberSet = useMemo(
    () => new Set(rooms.map((r) => r.number.toUpperCase())),
    [rooms]
  );

  const activeNumbers =
    inputMode === 'paste'
      ? parsedTypedFromPaste.map((p) => p.number)
      : inputMode === 'camera' && extractedEntries.length > 0
        ? extractedEntries.map((e) => e.number)
        : parsedFromManual;

  const cycleExtractedType = (idx: number) => {
    setExtractedEntries((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const nextIdx = (ROOM_TYPES.indexOf(item.type) + 1) % ROOM_TYPES.length;
        return { ...item, type: ROOM_TYPES[nextIdx] };
      })
    );
  };

  const handleSubmitAvailableRooms = () => {
    // Mode 1: Paste with per-room type classification
    if (inputMode === 'paste') {
      if (parsedTypedFromPaste.length === 0) {
        onNotify('يرجى لصق نص يحتوي على أرقام غرف.', 'amber');
        return;
      }
      const { addedCount, skippedNumbers } = onAddBatchExtractedRooms(
        parsedTypedFromPaste,
        'available'
      );
      if (addedCount > 0) {
        const skipMsg =
          skippedNumbers.length > 0
            ? ` (تم تخطي ${skippedNumbers.length} لوجودها مسبقاً)`
            : '';
        onNotify(
          `تمت إضافة ${addedCount} ${addedCount === 1 ? 'غرفة' : 'غرف'} إلى الغرف المتاحة حسب تصنيفها${skipMsg}`,
          'teal'
        );
        setPasteText('');
      } else {
        onNotify(
          `جميع الأرقام المدخلة مسجلة بالفعل (${skippedNumbers.join('، ')})`,
          'amber'
        );
      }
      return;
    }

    // Mode 2: Camera / Image with per-room extracted classification
    if (inputMode === 'camera' && extractedEntries.length > 0) {
      const { addedCount, skippedNumbers } = onAddBatchExtractedRooms(
        extractedEntries,
        'available'
      );
      if (addedCount > 0) {
        const skipMsg =
          skippedNumbers.length > 0
            ? ` (تم تخطي ${skippedNumbers.length} لوجودها مسبقاً)`
            : '';
        onNotify(
          `تمت إضافة ${addedCount} غرفة إلى الغرف المتاحة حسب تصنيفها${skipMsg}`,
          'teal'
        );
        setExtractedEntries([]);
        setImagePreviewUrl('');
        setRoomNumberInput('');
      } else {
        onNotify(
          `جميع الغرف المستخرجة مسجلة بالفعل (${skippedNumbers.join('، ')})`,
          'amber'
        );
      }
      return;
    }

    // Mode 3: Manual entry (or manually typed numbers in camera fallback)
    const numbers = parseRoomNumbersFromText(roomNumberInput);
    if (numbers.length === 0) {
      onNotify('يرجى إدخال رقم غرفة واحد على الأقل.', 'amber');
      return;
    }

    const { addedCount, skippedNumbers } = onAddRooms(numbers, selectedType, 'available');
    if (addedCount > 0) {
      const skipMsg =
        skippedNumbers.length > 0
          ? ` (تم تخطي ${skippedNumbers.length} لوجودها مسبقاً)`
          : '';
      onNotify(
        `تمت إضافة ${addedCount} ${addedCount === 1 ? 'غرفة' : 'غرف'} إلى الغرف المتاحة${skipMsg}`,
        'teal'
      );
      setRoomNumberInput('');
    } else {
      onNotify(
        `جميع الأرقام المدخلة مسجلة بالفعل (${skippedNumbers.join('، ')})`,
        'amber'
      );
    }
  };

  const handleCameraOrImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError('');
    setExtractedEntries([]);

    const mimeType = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setImagePreviewUrl(dataUrl);
      setIsAnalyzingImage(true);
      if (isGuest) {
        setCameraError('وضع الضيف للمشاهدة فقط — سجّل الدخول لتحليل الصور.');
        setIsAnalyzingImage(false);
        return;
      }
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        };
        if (sessionToken) {
          headers.Authorization = `Bearer ${sessionToken}`;
        }
        const res = await fetch('/api/extract-rooms', {
          method: 'POST',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setCameraError(data.error || 'تعذر قراءة الصورة.');
          return;
        }
        const rawList: ExtractedRoomEntry[] = Array.isArray(data.rooms) ? data.rooms : [];
        const seen = new Set<string>();
        const list: ExtractedRoomEntry[] = rawList
          .map((item) => ({
            number: normalizeDigits(String(item.number || '')).trim().toUpperCase(),
            type: (ROOM_TYPES.includes(item.type) ? item.type : '4') as RoomType,
          }))
          .filter((item) => {
            if (!item.number || seen.has(item.number)) return false;
            seen.add(item.number);
            return true;
          })
          .sort((a, b) => a.number.localeCompare(b.number, 'en', { numeric: true }));

        setExtractedEntries(list);
        if (list.length > 0) {
          onNotify(`تم استخراج وفرز ${list.length} غرفة من الصورة حسب نوعها بنجاح.`, 'teal');
        } else {
          setCameraError('لم يتم العثور على أرقام غرف واضحة في الصورة.');
        }
      } catch {
        setCameraError('حدث خطأ أثناء الاتصال بالخادم لقراءة الصورة.');
      } finally {
        setIsAnalyzingImage(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Section: Vault Cash Inventory matching screenshot design */}
      <section className="space-y-3.5">
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-3 px-8 py-2.5 rounded-2xl border border-[#4BB5A9]/45 bg-[#122422] shadow-sm">
            <span className="w-1 h-5 rounded-full bg-[#4BB5A9]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-100">جرد الخزنة</h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmClearVault(true)}
          disabled={vaultSummary.totalPieces === 0}
          className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#222424] hover:bg-[#2B2D2D] disabled:opacity-50 disabled:pointer-events-none text-rose-300 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Trash2 className="w-4 h-4 text-rose-400" />
          <span>مسح الجدول بالكامل</span>
        </button>

        <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#141918]">
          <div className="bg-[#2C2A21] py-2.5 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-slate-200 border-b border-white/10">
            <Banknote className="w-4 h-4 text-amber-400 shrink-0" />
            <span>العملة: ريال سعودي (ر.س)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-center">
              <thead>
                <tr className="bg-[#4BB5A9] text-white text-sm sm:text-base font-bold">
                  <th className="py-3 px-4 w-1/3">الفئة ▾</th>
                  <th className="py-3 px-4 w-1/3">العدد</th>
                  <th className="py-3 px-4 w-1/3">الناتج</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {DENOMINATIONS.map((denom) => {
                  const count = vault[denom] || 0;
                  const subtotal = denom * count;
                  return (
                    <tr key={denom} className="bg-[#161B1A] hover:bg-white/[0.02] transition-colors">
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span className="font-mono-num text-lg font-bold text-[#4BB5A9]">
                          {denom}
                        </span>{' '}
                        <span className="text-xs text-slate-300">ر.س</span>
                      </td>

                      <td className="p-0 border-x border-white/10">
                        <input
                          type="number"
                          min={0}
                          inputMode="numeric"
                          value={count === 0 ? '' : count}
                          placeholder="0"
                          onChange={(e) => {
                            const raw = normalizeDigits(e.target.value);
                            const num = raw === '' ? 0 : parseInt(raw, 10);
                            onSetVaultCount(denom, Number.isNaN(num) ? 0 : num);
                          }}
                          aria-label={`عدد أوراق فئة ${denom} ريال`}
                          className="w-full h-12 px-2 bg-transparent text-center font-mono-num text-lg font-semibold text-white placeholder:text-slate-600 focus:outline-none focus:bg-[#4BB5A9]/10 caret-[#4BB5A9]"
                        />
                      </td>

                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-mono-num text-lg font-bold ${
                            subtotal > 0 ? 'text-white' : 'text-slate-500'
                          }`}
                        >
                          {formatCurrencySAR(subtotal)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-[#2C2A21] border-t border-white/15">
                  <td className="py-3.5 px-4 text-base font-bold text-white whitespace-nowrap">
                    المجموع
                  </td>
                  <td className="py-3.5 px-4 font-mono-num text-lg font-bold text-white border-x border-white/10 whitespace-nowrap">
                    {formatCurrencySAR(vaultSummary.totalPieces)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="font-mono-num text-lg font-bold text-[#4BB5A9]">
                      {formatCurrencySAR(vaultSummary.totalAmount)} ر.س
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom Section: Add / Manual Rooms */}
      <section className="space-y-5">
        <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-lg font-bold text-teal-400">إضافة / غرف يدوي</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                أضف غرفة واحدة أو مجموعة غرف عبر الإدخال اليدوي أو الكاميرا/الصورة أو اللصق مع الفرز التلقائي
              </p>
            </div>
          </div>

          {/* Input Mode Segmented Bar */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0B1211] border border-white/10 rounded-xl mt-4">
            <button
              type="button"
              onClick={() => setInputMode('manual')}
              className={`min-h-[42px] px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                inputMode === 'manual'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Keyboard className="w-4 h-4" />
              <span>يدوي</span>
            </button>
            <button
              type="button"
              onClick={() => setInputMode('camera')}
              className={`min-h-[42px] px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                inputMode === 'camera'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>كاميرا / صورة</span>
            </button>
            <button
              type="button"
              onClick={() => setInputMode('paste')}
              className={`min-h-[42px] px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                inputMode === 'paste'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ClipboardPaste className="w-4 h-4" />
              <span>لصق نص</span>
            </button>
          </div>

          {/* Input Controls by Mode */}
          <div className="mt-4 space-y-4">
            {inputMode === 'manual' && (
              <div>
                <label htmlFor="manual-room-input" className="block text-xs font-semibold text-slate-300 mb-2">
                  رقم الغرفة (أو عدة أرقام مفصولة بمسافة أو فاصلة)
                </label>
                <input
                  id="manual-room-input"
                  type="text"
                  inputMode="text"
                  value={roomNumberInput}
                  onChange={(e) => setRoomNumberInput(normalizeDigits(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSubmitAvailableRooms();
                    }
                  }}
                  placeholder="مثال: 101 أو 101, 102, 103"
                  className="w-full h-12 px-4 rounded-xl bg-[#0B1211] border border-white/10 text-slate-100 font-mono-num text-base placeholder:font-sans placeholder:text-sm placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>
            )}

            {inputMode === 'camera' && (
              <div className="space-y-3">
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraOrImageFile}
                  className="hidden"
                />
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCameraOrImageFile}
                  className="hidden"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={isAnalyzingImage}
                    className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#0B1211] hover:bg-teal-500/10 border border-teal-500/40 text-teal-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4 shrink-0" />
                    <span>التقاط بالكاميرا</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    disabled={isAnalyzingImage}
                    className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#0B1211] hover:bg-sky-500/10 border border-sky-500/40 text-sky-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <ImagePlus className="w-4 h-4 shrink-0" />
                    <span>رفع صورة</span>
                  </button>
                </div>

                {imagePreviewUrl && (
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0B1211] max-h-44 flex items-center justify-center">
                    <img
                      src={imagePreviewUrl}
                      alt="معاينة صورة الغرف"
                      className="max-h-44 object-contain"
                    />
                  </div>
                )}

                {isAnalyzingImage && (
                  <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30 text-xs text-teal-300 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري قراءة أرقام الغرف وتصنيف كل غرفة من الصورة...</span>
                  </div>
                )}

                {cameraError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                    {cameraError}
                  </div>
                )}

                {extractedEntries.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#0B1211] border border-teal-500/30 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                      <span className="text-xs font-bold text-teal-300">
                        تم فرز {extractedEntries.length} غرفة حسب النوع (اضغط على أي غرفة لتعديل نوعها):
                      </span>
                    </div>
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pl-1">
                      {ROOM_TYPES.map((rt) => {
                        const groupItems = extractedEntries
                          .map((item, idx) => ({ item, idx }))
                          .filter(({ item }) => item.type === rt);
                        if (groupItems.length === 0) return null;
                        return (
                          <div
                            key={rt}
                            className="rounded-xl bg-[#121C1B] border border-white/10 p-2.5 space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-sky-300">{ROOM_TYPE_LABELS[rt]}</span>
                              <span className="font-mono-num text-slate-300">
                                ({groupItems.length})
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {groupItems.map(({ item, idx }) => {
                                const isDup = existingNumberSet.has(item.number.toUpperCase());
                                return (
                                  <button
                                    key={`${item.number}_${idx}`}
                                    type="button"
                                    onClick={() => cycleExtractedType(idx)}
                                    title={
                                      isDup
                                        ? 'مسجلة مسبقاً · اضغط لتغيير النوع'
                                        : 'اضغط لتغيير النوع'
                                    }
                                    className={`px-2.5 py-1 rounded-lg border text-xs font-mono-num font-bold transition-colors ${
                                      isDup
                                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                                        : 'bg-[#0B1211] border-white/15 hover:border-sky-400/50 text-white'
                                    }`}
                                  >
                                    {item.number}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {inputMode === 'paste' && (
              <div className="space-y-3">
                <label htmlFor="paste-room-textarea" className="block text-xs font-semibold text-slate-300">
                  ألصق قائمة الغرف (مثل: 101 سداسي، 108 خماسي، 109 رباعي) للفرز التلقائي
                </label>
                <textarea
                  id="paste-room-textarea"
                  rows={4}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="مثال:&#10;101 سداسي&#10;108 خماسي&#10;109 رباعي"
                  className="w-full p-3 rounded-xl bg-[#0B1211] border border-white/10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-500 resize-none"
                />
                {parsedTypedFromPaste.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#0B1211] border border-white/10 space-y-2">
                    <div className="text-xs text-slate-300 font-semibold">
                      تم فرز ({parsedTypedFromPaste.length}) غرفة:
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 max-h-40 overflow-y-auto">
                      {parsedTypedFromPaste.map((entry) => {
                        const isDup = existingNumberSet.has(entry.number);
                        return (
                          <span
                            key={entry.number}
                            className={`px-2 py-0.5 rounded-md border text-xs flex items-center gap-1.5 ${
                              isDup
                                ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                                : 'border-sky-500/30 bg-sky-500/10 text-sky-200'
                            }`}
                            title={isDup ? 'مسجلة مسبقاً' : 'جديدة'}
                          >
                            <span className="font-mono-num font-bold">{entry.number}</span>
                            <span className="text-[11px] text-teal-300">
                              {ROOM_TYPE_LABELS[entry.type]}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Duplicate hint */}
            {activeNumbers.some((n) => existingNumberSet.has(n)) && (
              <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
                تنبيه: الأرقام التالية مسجلة مسبقاً وسيتم تخطيها:{' '}
                <span className="font-mono-num font-semibold">
                  {activeNumbers.filter((n) => existingNumberSet.has(n)).join('، ')}
                </span>
              </div>
            )}

            {/* Room Type Selector (used for manual input or pasted lines without explicit type) */}
            <div>
              <span className="block text-xs font-semibold text-slate-300 mb-2">
                نوع الغرفة {inputMode === 'paste' ? '(الافتراضي إذا لم يُذكر في النص)' : ''}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ROOM_TYPES.map((rt) => {
                  const active = selectedType === rt;
                  return (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => setSelectedType(rt)}
                      className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-300 shadow-sm'
                          : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20'
                      }`}
                    >
                      {ROOM_TYPE_FULL_LABELS[rt]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Single Primary Action Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleSubmitAvailableRooms}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>+ إضافة الغرف المتاحة</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Counters Below Entry */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-400">الغرف المتاحة</span>
              <span className="font-mono-num text-2xl font-bold text-teal-400">
                {roomStats.availableCount}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/5 pt-2">
              {ROOM_TYPES.map((t, idx) => (
                <span key={t} className="whitespace-nowrap">
                  {idx > 0 && <span className="ml-2 text-slate-600">·</span>}
                  {ROOM_TYPE_LABELS[t]}:{' '}
                  <span className="font-mono-num text-slate-200 font-semibold">
                    {roomStats.availableByType[t]}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-400">الغرف غير جاهزة</span>
              <span className="font-mono-num text-2xl font-bold text-rose-400">
                {roomStats.departedCount}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/5 pt-2">
              {ROOM_TYPES.map((t, idx) => (
                <span key={t} className="whitespace-nowrap">
                  {idx > 0 && <span className="ml-2 text-slate-600">·</span>}
                  {ROOM_TYPE_LABELS[t]}:{' '}
                  <span className="font-mono-num text-slate-200 font-semibold">
                    {roomStats.departedByType[t]}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ConfirmModal
        isOpen={confirmClearVault}
        title="مسح جدول جرد الخزنة"
        description="سيتم تصفير جميع أعداد الفئات النقدية في الخزنة. هل تريد المتابعة؟"
        confirmLabel="نعم، تصفير الخزنة"
        onConfirm={() => {
          onClearVault();
          onNotify('تم تصفير جدول جرد الخزنة بالكامل.', 'amber');
        }}
        onCancel={() => setConfirmClearVault(false)}
      />
    </div>
  );
}
