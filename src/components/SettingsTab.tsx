import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ImagePlus,
  Loader2,
  LogOut,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import type { AppState, Company, RoomStatus, RoomType } from '../types/hotel';
import {
  DENOMINATIONS,
  ROOM_TYPE_LABELS,
  formatCurrencySAR,
} from '../utils/roomHelpers';
import { ConfirmModal } from './ConfirmModal';
import { PWAInstallButton } from './PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsTabProps {
  state: AppState;
  sessionToken?: string | null;
  isGuest?: boolean;
  authUsername?: string;
  onLogout: () => void;
  onSetOperatorName: (name: string) => void;
  onResetDistributions: () => void;
  onResetAvailable: () => void;
  onResetDeparted: () => void;
  onResetAll: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; error?: string };
  onAddCompany: (name: string) => Company | null;
  onAddBatchExtractedRooms: (
    entries: Array<{ number: string; type: RoomType }>,
    status: RoomStatus,
    companyId?: string
  ) => { addedCount: number; skippedNumbers: string[] };
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

type ResetActionId = 'distributions' | 'available' | 'departed' | 'all' | null;

interface ExtractedRoomEntry {
  number: string;
  type: RoomType;
}

export function SettingsTab({
  state,
  sessionToken,
  isGuest,
  authUsername,
  onLogout,
  onSetOperatorName,
  onResetDistributions,
  onResetAvailable,
  onResetDeparted,
  onResetAll,
  onImportBackup,
  onAddCompany,
  onAddBatchExtractedRooms,
  onNotify,
}: SettingsTabProps) {
  const [operatorInput, setOperatorInput] = useState(state.settings.operatorName);
  const [pendingReset, setPendingReset] = useState<ResetActionId>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const { isInstalled } = usePWAInstall();

  // Gemini image reading states
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState('');
  const [detectedCompany, setDetectedCompany] = useState('');
  const [extractedRooms, setExtractedRooms] = useState<ExtractedRoomEntry[]>([]);
  const [aiNotes, setAiNotes] = useState('');
  const [importTarget, setImportTarget] = useState<string>('available');

  const stats = useMemo(() => {
    const distributed = state.rooms.filter((r) => r.status === 'distributed').length;
    const available = state.rooms.filter((r) => r.status === 'available').length;
    const departed = state.rooms.filter((r) => r.status === 'departed').length;
    const vaultTotal = DENOMINATIONS.reduce(
      (sum, d) => sum + d * (state.vault[d] || 0),
      0
    );
    return {
      companies: state.companies.length,
      distributed,
      available,
      departed,
      vaultTotal,
    };
  }, [state]);

  const handleSaveOperator = () => {
    onSetOperatorName(operatorInput);
    onNotify(`تم تحديث اسم المصرّح إلى: ${operatorInput.trim() || 'ali'}`, 'teal');
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hotel_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('تم تصدير النسخة الاحتياطية JSON بنجاح.', 'teal');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const res = onImportBackup(content);
      if (res.ok) {
        onNotify('تمت استعادة البيانات من النسخة الاحتياطية بنجاح.', 'teal');
      } else {
        onNotify(res.error || 'فشل استيراد الملف.', 'red');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiError('');
    setExtractedRooms([]);
    setDetectedCompany('');
    setAiNotes('');
    setImageMime(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreviewUrl(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAnalyzeImage = async () => {
    if (!imagePreviewUrl) {
      setAiError('يرجى اختيار صورة كشف أو جدول أولاً.');
      return;
    }
    if (isGuest) {
      setAiError('وضع الضيف للمشاهدة فقط — سجّل الدخول لتحليل الصور.');
      return;
    }
    setIsAnalyzing(true);
    setAiError('');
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
          imageBase64: imagePreviewUrl,
          mimeType: imageMime,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'تعذر تحليل الصورة.');
        return;
      }
      const roomsList = Array.isArray(data.rooms) ? data.rooms : [];
      setExtractedRooms(roomsList);
      setDetectedCompany(data.companyName || '');
      setAiNotes(data.notes || '');
      if (data.companyName) {
        setImportTarget('__detected_company__');
      }
      if (roomsList.length === 0) {
        setAiError('لم يتم العثور على أرقام غرف واضحة في الصورة.');
      } else {
        onNotify(`تم استخراج ${roomsList.length} غرفة من الصورة بنجاح.`, 'teal');
      }
    } catch {
      setAiError('حدث خطأ في الاتصال بالخادم أثناء تحليل الصورة.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCommitExtracted = () => {
    if (extractedRooms.length === 0) return;

    let targetStatus: RoomStatus = 'available';
    let targetCompanyId: string | undefined;

    if (importTarget === 'departed') {
      targetStatus = 'departed';
    } else if (importTarget === '__detected_company__' && detectedCompany.trim()) {
      const comp = onAddCompany(detectedCompany.trim());
      if (comp) {
        targetStatus = 'distributed';
        targetCompanyId = comp.id;
      }
    } else if (importTarget !== 'available') {
      targetStatus = 'distributed';
      targetCompanyId = importTarget;
    }

    const { addedCount, skippedNumbers } = onAddBatchExtractedRooms(
      extractedRooms,
      targetStatus,
      targetCompanyId
    );

    if (addedCount > 0) {
      onNotify(
        `تم استيراد ${addedCount} غرفة${
          skippedNumbers.length > 0 ? ` (تخطي ${skippedNumbers.length} مكررة)` : ''
        }`,
        'teal'
      );
      setExtractedRooms([]);
      setImagePreviewUrl('');
      setDetectedCompany('');
      setAiNotes('');
    } else {
      onNotify('جميع الغرف المستخرجة مسجلة مسبقاً في النظام.', 'amber');
    }
  };

  const resetConfig: Record<
    Exclude<ResetActionId, null>,
    { title: string; description: string; confirmLabel: string; run: () => void; msg: string }
  > = {
    distributions: {
      title: 'مسح التوزيعات والشركات',
      description:
        'سيتم حذف جميع الشركات والجهات وإرجاع كافة الغرف الموزعة إلى قائمة الغرف المتاحة.',
      confirmLabel: 'مسح التوزيعات',
      run: onResetDistributions,
      msg: 'تم مسح التوزيعات وإرجاع الغرف للمتاح.',
    },
    available: {
      title: 'مسح الغرف المتاحة',
      description: 'سيتم حذف جميع الغرف المتاحة غير الموزعة نهائياً.',
      confirmLabel: 'حذف الغرف المتاحة',
      run: onResetAvailable,
      msg: 'تم حذف جميع الغرف المتاحة.',
    },
    departed: {
      title: 'مسح الغرف المغادرة',
      description: 'سيتم حذف جميع الغرف المسجلة في قائمة المغادرة نهائياً.',
      confirmLabel: 'حذف الغرف المغادرة',
      run: onResetDeparted,
      msg: 'تم حذف جميع الغرف المغادرة.',
    },
    all: {
      title: 'إعادة تعيين كامل للنظام',
      description:
        'تحذير: سيتم حذف جميع الغرف والشركات والتوزيعات وتصفير جرد الخزنة نهائياً ولا يمكن التراجع عن هذا الإجراء.',
      confirmLabel: 'حذف جميع البيانات نهائياً',
      run: onResetAll,
      msg: 'تمت إعادة تعيين النظام وحذف جميع البيانات.',
    },
  };

  return (
    <div className="space-y-6">
      {/* Data Summary */}
      <section className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-teal-400">ملخص البيانات</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            إحصائيات فورية لجميع الغرف والتوزيعات وجرد الخزنة المحفوظة محلياً
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="bg-[#0B1211] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400">عدد الشركات</div>
            <div className="font-mono-num text-2xl font-bold text-slate-100 mt-1">
              {stats.companies}
            </div>
          </div>
          <div className="bg-[#0B1211] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400">الغرف الموزعة</div>
            <div className="font-mono-num text-2xl font-bold text-sky-400 mt-1">
              {stats.distributed}
            </div>
          </div>
          <div className="bg-[#0B1211] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400">الغرف المتاحة</div>
            <div className="font-mono-num text-2xl font-bold text-teal-400 mt-1">
              {stats.available}
            </div>
          </div>
          <div className="bg-[#0B1211] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400">الغرف المغادرة</div>
            <div className="font-mono-num text-2xl font-bold text-rose-400 mt-1">
              {stats.departed}
            </div>
          </div>
          <div className="bg-[#0B1211] border border-white/10 rounded-xl p-4 col-span-2 sm:col-span-1">
            <div className="text-xs text-slate-400">إجمالي الخزنة</div>
            <div className="font-mono-num text-xl font-bold text-teal-300 mt-1 truncate">
              {formatCurrencySAR(stats.vaultTotal)}{' '}
              <span className="text-xs font-normal text-slate-400">ر.س</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Gemini Vision Image Extraction */}
        <section className="lg:col-span-7 bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-sky-300">
                  قراءة الصور بالذكاء (Gemini)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  ارفع صورة كشف أو جدول غرف لاستخراج أرقام الغرف وأنواعها آلياً
                </p>
              </div>
            </div>
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelect}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B1211] hover:bg-white/5 border border-white/15 text-xs font-bold text-slate-200 flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <ImagePlus className="w-4 h-4 text-sky-400" />
              <span>اختيار صورة الكشف</span>
            </button>

            {imagePreviewUrl && (
              <button
                type="button"
                onClick={handleAnalyzeImage}
                disabled={isAnalyzing}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري التحليل...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>تحليل الصورة واستخراج الغرف</span>
                  </>
                )}
              </button>
            )}
          </div>

          {imagePreviewUrl && (
            <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0B1211] max-h-56 flex items-center justify-center">
              <img
                src={imagePreviewUrl}
                alt="معاينة صورة كشف الغرف"
                className="max-h-56 object-contain"
              />
            </div>
          )}

          {aiError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
              {aiError}
            </div>
          )}

          {extractedRooms.length > 0 && (
            <div className="p-4 rounded-xl bg-[#0B1211] border border-teal-500/30 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-teal-300">
                  تم استخراج {extractedRooms.length} غرفة
                  {detectedCompany ? ` · الجهة المكتشفة: ${detectedCompany}` : ''}
                </div>
                {aiNotes && <div className="text-[11px] text-slate-400">{aiNotes}</div>}
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                {extractedRooms.map((item, idx) => (
                  <div
                    key={`${item.number}_${idx}`}
                    className="px-2.5 py-1 rounded-lg bg-[#121C1B] border border-white/10 text-xs flex items-center gap-1.5"
                  >
                    <span className="font-mono-num font-bold text-slate-100">
                      {item.number}
                    </span>
                    <span className="text-sky-300">{ROOM_TYPE_LABELS[item.type]}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-white/10">
                <select
                  value={importTarget}
                  onChange={(e) => setImportTarget(e.target.value)}
                  className="h-11 px-3 rounded-xl bg-[#121C1B] border border-white/10 text-xs text-slate-100 flex-1 focus:outline-none focus:border-teal-500"
                >
                  <option value="available">استيراد إلى: الغرف المتاحة</option>
                  <option value="departed">استيراد إلى: الغرف المغادرة</option>
                  {detectedCompany && (
                    <option value="__detected_company__">
                      استيراد وتوزيع إلى الجهة المكتشفة ({detectedCompany})
                    </option>
                  )}
                  {state.companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      استيراد وتوزيع إلى: {c.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleCommitExtracted}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>اعتماد وإضافة للنظام</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Operator, Backup & Reset */}
        <div className="lg:col-span-5 space-y-6">
          {/* Operator & JSON Backup */}
          <section className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-teal-400">المصرّح والنسخ الاحتياطي</h2>

            <div>
              <label htmlFor="operator-name-input" className="block text-xs font-semibold text-slate-300 mb-2">
                اسم المستخدم / المصرّح
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="operator-name-input"
                  type="text"
                  value={operatorInput}
                  onChange={(e) => setOperatorInput(e.target.value)}
                  className="h-11 px-3.5 rounded-xl bg-[#0B1211] border border-white/10 text-sm text-slate-100 flex-1 focus:outline-none focus:border-teal-500"
                />
                <button
                  type="button"
                  onClick={handleSaveOperator}
                  className="min-h-[44px] px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>حفظ</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#0B1211] hover:bg-white/5 border border-white/15 text-xs font-bold text-slate-200 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-teal-400" />
                <span>نسخة احتياطية JSON</span>
              </button>

              <input
                ref={jsonInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#0B1211] hover:bg-white/5 border border-white/15 text-xs font-bold text-slate-200 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-sky-400" />
                <span>استعادة ملف JSON</span>
              </button>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  التثبيت والعمل بدون إنترنت
                </span>
                {isInstalled && (
                  <span className="text-[11px] font-bold text-teal-400">
                    مثبّت على الجهاز
                  </span>
                )}
              </div>
              {!isInstalled ? (
                <PWAInstallButton
                  onInstalled={() =>
                    onNotify('تم تثبيت التطبيق على الجهاز بنجاح.', 'teal')
                  }
                />
              ) : (
                <div className="px-3 py-2.5 rounded-xl bg-teal-500/10 border border-teal-500/25 text-xs text-teal-300">
                  التطبيق مثبّت وجاهز للعمل من الشاشة الرئيسية بدون اتصال بالإنترنت.
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                الحساب النشط:{' '}
                <span className="font-bold text-teal-300">
                  {isGuest ? 'ضيف (مشاهدة فقط)' : authUsername || 'SEBAL'}
                </span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#0B1211] hover:bg-rose-500/15 border border-white/15 hover:border-rose-500/35 text-xs font-bold text-rose-300 flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </section>

          {/* Reset Section */}
          <section className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-rose-400">إعادة التعيين</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                جميع عمليات المسح تتطلب تأكيداً صريحاً قبل التنفيذ
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingReset('distributions')}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B1211] hover:bg-white/5 border border-white/10 text-right flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200">مسح التوزيعات</div>
                  <div className="text-[11px] text-slate-400">حذف الشركات وإرجاع الغرف للمتاح</div>
                </div>
                <RotateCcw className="w-4 h-4 text-amber-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setPendingReset('available')}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B1211] hover:bg-white/5 border border-white/10 text-right flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200">مسح الغرف المتاحة</div>
                  <div className="text-[11px] text-slate-400">حذف كل الغرف غير الموزعة</div>
                </div>
                <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setPendingReset('departed')}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B1211] hover:bg-white/5 border border-white/10 text-right flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200">مسح الغرف المغادرة</div>
                  <div className="text-[11px] text-slate-400">حذف كل الغرف المغادرة</div>
                </div>
                <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setPendingReset('all')}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/35 text-right flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="text-xs font-bold text-rose-300">إعادة تعيين كامل</div>
                  <div className="text-[11px] text-rose-300/75">حذف جميع البيانات نهائياً</div>
                </div>
                <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
              </button>
            </div>
          </section>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(pendingReset)}
        title={pendingReset ? resetConfig[pendingReset].title : ''}
        description={pendingReset ? resetConfig[pendingReset].description : ''}
        confirmLabel={pendingReset ? resetConfig[pendingReset].confirmLabel : 'تأكيد'}
        onConfirm={() => {
          if (pendingReset) {
            const cfg = resetConfig[pendingReset];
            cfg.run();
            onNotify(cfg.msg, 'amber');
          }
        }}
        onCancel={() => setPendingReset(null)}
      />
    </div>
  );
}
