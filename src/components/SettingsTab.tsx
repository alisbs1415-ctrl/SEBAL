import { useMemo, useRef, useState } from 'react';
import {
  Download,
  LogOut,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppState } from '../types/hotel';
import { DENOMINATIONS, formatCurrencySAR, isRoomUnavailable } from '../utils/roomHelpers';
import { ConfirmModal } from './ConfirmModal';
import { PWAInstallButton } from './PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsTabProps {
  state: AppState;
  theme: 'dark' | 'light';
  onChangeTheme: (theme: 'dark' | 'light') => void;
  isGuest?: boolean;
  authUsername?: string;
  onLogout: () => void;
  onResetDistributions: () => void;
  onResetAvailable: () => void;
  onResetDeparted: () => void;
  onResetAll: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; error?: string };
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

type ResetActionId = 'distributions' | 'available' | 'departed' | 'all' | null;

export function SettingsTab({
  state,
  theme,
  onChangeTheme,
  isGuest,
  authUsername,
  onLogout,
  onResetDistributions,
  onResetAvailable,
  onResetDeparted,
  onResetAll,
  onImportBackup,
  onNotify,
}: SettingsTabProps) {
  const [pendingReset, setPendingReset] = useState<ResetActionId>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const { isInstalled } = usePWAInstall();

  const stats = useMemo(() => {
    const distributed = state.rooms.filter((r) => r.status === 'distributed').length;
    const available = state.rooms.filter((r) => r.status === 'available').length;
    const departed = state.rooms.filter((r) => isRoomUnavailable(r)).length;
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
      title: 'مسح الغرف غير المتاحة',
      description: 'سيتم حذف جميع الغرف غير المتاحة وإزالة علامة عدم الإتاحة نهائياً.',
      confirmLabel: 'حذف الغرف غير المتاحة',
      run: onResetDeparted,
      msg: 'تم مسح جميع الغرف غير المتاحة.',
    },
    all: {
      title: 'حذف الغرف والتوزيع فقط',
      description:
        'سيتم حذف جميع الغرف والشركات والتوزيعات فقط، ولن يتم مسح الأرشيفات المحفوظة في خاص المدير.',
      confirmLabel: 'حذف الغرف والتوزيع',
      run: onResetAll,
      msg: 'تم حذف الغرف والتوزيعات مع الإبقاء على أرشيف خاص المدير.',
    },
  };

  return (
    <div className="space-y-6">
      {/* Theme Appearance Switcher */}
      <section className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-teal-400">مظهر التطبيق</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            التبديل بين الوضع الداكن والوضع الفاتح لراحة العين
          </p>
        </div>

        <div
          role="group"
          aria-label="اختيار المظهر"
          className="grid grid-cols-2 gap-2.5 sm:w-auto w-full"
        >
          <button
            type="button"
            onClick={() => {
              if (theme !== 'dark') {
                onChangeTheme('dark');
                onNotify('تم التبديل إلى الوضع الداكن.', 'teal');
              }
            }}
            aria-pressed={theme === 'dark'}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              theme === 'dark'
                ? 'bg-[#49B3A7]/20 border-[#49B3A7] text-teal-300'
                : 'bg-[#0B1211] border-white/15 text-slate-300 hover:border-white/30'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>الوضع الداكن</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (theme !== 'light') {
                onChangeTheme('light');
                onNotify('تم التبديل إلى الوضع الفاتح.', 'teal');
              }
            }}
            aria-pressed={theme === 'light'}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              theme === 'light'
                ? 'bg-[#49B3A7]/20 border-[#49B3A7] text-teal-300'
                : 'bg-[#0B1211] border-white/15 text-slate-300 hover:border-white/30'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>الوضع الفاتح</span>
          </button>
        </div>
      </section>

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
            <div className="text-xs text-slate-400">الغرف غير المتاحة</div>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Backup, Install & Account */}
        <section className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-teal-400">النسخ الاحتياطي والحساب</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                <div className="text-xs font-bold text-slate-200">مسح الغرف غير المتاحة</div>
                <div className="text-[11px] text-slate-400">حذف كل الغرف غير المتاحة</div>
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
                <div className="text-[11px] text-rose-300/75">
                  حذف الغرف والتوزيع فقط (دون مسح أرشيف خاص المدير)
                </div>
              </div>
              <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
            </button>
          </div>
        </section>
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
