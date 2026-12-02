import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  FileEdit,
  FileUp,
  Folder,
  FolderOpen,
  FolderPlus,
  History,
  ImagePlus,
  Loader2,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CertificatePermitItem,
  ManagerSubTab,
  TemplateChangeEntry,
} from '../types/hotel';
import {
  prepareTemplateImageDataUrl,
  prepareTemplatePdfDataUrl,
} from '../utils/roomHelpers';

interface SettingsTemplatesModalProps {
  isOpen: boolean;
  mode?: 'general' | 'manager';
  certificates: CertificatePermitItem[];
  templateImages: Record<string, string>;
  templateHistory: TemplateChangeEntry[];
  isGuest?: boolean;
  onClose: () => void;
  onSetTemplateImage: (templateKey: string, templateLabel: string, imageUrl: string) => void;
  onApplyHistoryEntry: (
    entryId: string,
    mode: 'previous' | 'new'
  ) => TemplateChangeEntry | null;
  onDeleteHistoryEntry: (entryId: string) => void;
  onClearHistory: () => void;
  onAddCertificate: (title: string) => CertificatePermitItem | null;
  onRenameCertificate: (id: string, title: string) => void;
  onDeleteCertificate: (id: string) => void;
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

type EditorCategory = 'manager' | 'leave' | 'croquis' | 'custody' | 'certificates';

const MANAGER_OPTIONS: ReadonlyArray<{ key: ManagerSubTab; label: string }> = [
  { key: 'purchase', label: 'طلب الشراء' },
  { key: 'commencement', label: 'إقرار مباشرة العمل' },
  { key: 'completion', label: 'نموذج إنجاز عمل' },
  { key: 'deduction', label: 'إشعار خصم راتب' },
  { key: 'settlement', label: 'إشعار مخالصة نهائية' },
  { key: 'profile', label: 'نموذج تعريف بالموظف' },
  { key: 'disbursement', label: 'نموذج تعميد بالصرف' },
  { key: 'termination', label: 'إشعار إنهاء خدمات عامل' },
  { key: 'fingerprint', label: 'نموذج إقرار إضافة بصمة' },
];

export function SettingsTemplatesModal({
  isOpen,
  mode = 'general',
  certificates,
  templateImages,
  templateHistory,
  isGuest,
  onClose,
  onSetTemplateImage,
  onApplyHistoryEntry,
  onDeleteHistoryEntry,
  onClearHistory,
  onAddCertificate,
  onRenameCertificate,
  onDeleteCertificate,
  onNotify,
}: SettingsTemplatesModalProps) {
  const isManagerMode = mode === 'manager';
  const [activeView, setActiveView] = useState<'editor' | 'history'>('editor');
  const [category, setCategory] = useState<EditorCategory>(isManagerMode ? 'manager' : 'leave');
  const [managerSub, setManagerSub] = useState<ManagerSubTab>('purchase');
  const [croquisSub, setCroquisSub] = useState<'hajj' | 'umrah'>('hajj');
  const [certSubId, setCertSubId] = useState<string>(certificates[0]?.id || '');

  const [uploadingType, setUploadingType] = useState<'image' | 'pdf' | null>(null);
  const [newCertTitle, setNewCertTitle] = useState('');
  const [showAddCert, setShowAddCert] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [editingCertTitle, setEditingCertTitle] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveView('editor');
    setCategory(isManagerMode ? 'manager' : 'certificates');
    setShowAddCert(false);
    setNewCertTitle('');
    setEditingCertId(null);
    if (!certSubId || !certificates.some((c) => c.id === certSubId)) {
      setCertSubId(certificates[0]?.id || '');
    }
  }, [isOpen, isManagerMode, certificates, certSubId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const activeTarget = useMemo(() => {
    if (category === 'manager') {
      const item = MANAGER_OPTIONS.find((m) => m.key === managerSub) || MANAGER_OPTIONS[0];
      return {
        key: `manager:${item.key}`,
        label: `خاص المدير · ${item.label}`,
      };
    }
    if (category === 'leave') {
      return { key: 'leave', label: 'طلب إجازة' };
    }
    if (category === 'croquis') {
      return croquisSub === 'hajj'
        ? { key: 'croquis:hajj', label: 'كروكي الفندق · كروكي الحج' }
        : { key: 'croquis:umrah', label: 'كروكي الفندق · كروكي العمرة' };
    }
    if (category === 'custody') {
      return { key: 'custody', label: 'نموذج استلام عهدة' };
    }
    const cert = certificates.find((c) => c.id === certSubId) || certificates[0];
    if (!cert) {
      return { key: '', label: 'الشهادات والتصاريح' };
    }
    return {
      key: `cert:${cert.id}`,
      label: `الشهادات والتصاريح · ${cert.title}`,
      cert,
    };
  }, [category, managerSub, croquisSub, certificates, certSubId]);

  const handleUploadImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeTarget.key) return;
    if (isGuest) {
      onNotify('وضع الضيف للمشاهدة فقط.', 'amber');
      return;
    }

    setUploadingType('image');
    try {
      const safeDataUrl = await prepareTemplateImageDataUrl(file);
      onSetTemplateImage(activeTarget.key, activeTarget.label, safeDataUrl);
      onNotify(
        `تم رفع الصورة وتطبيقها على "${activeTarget.label}" مباشرة بدون حواف بيضاء.`,
        'teal'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر قراءة الصورة.';
      onNotify(msg, 'red');
    } finally {
      setUploadingType(null);
    }
  };

  const handleUploadPdfFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeTarget.key) return;
    if (isGuest) {
      onNotify('وضع الضيف للمشاهدة فقط.', 'amber');
      return;
    }

    setUploadingType('pdf');
    try {
      const safeDataUrl = await prepareTemplatePdfDataUrl(file);
      onSetTemplateImage(activeTarget.key, activeTarget.label, safeDataUrl);
      onNotify(
        `تم رفع ملف PDF وتطبيقه على "${activeTarget.label}" مباشرة ومطابقاً للطباعة.`,
        'teal'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر قراءة ملف PDF.';
      onNotify(msg, 'red');
    } finally {
      setUploadingType(null);
    }
  };

  const handleRestoreDefault = () => {
    if (!activeTarget.key || !activeCustomUrl || isGuest) return;
    onSetTemplateImage(activeTarget.key, activeTarget.label, '');
    onNotify(`تم إرجاع "${activeTarget.label}" إلى النموذج الافتراضي وحفظ التغيير بالسجل.`, 'sky');
  };

  const handleAddCertSubmit = () => {
    const clean = newCertTitle.trim();
    if (!clean || isGuest) return;
    const created = onAddCertificate(clean);
    if (created) {
      setCertSubId(created.id);
      setNewCertTitle('');
      setShowAddCert(false);
      onNotify(`تمت إضافة "${created.title}" إلى الشهادات والتصاريح.`, 'teal');
    }
  };

  const scopedHistory = useMemo(
    () =>
      templateHistory.filter((entry) =>
        isManagerMode
          ? entry.templateKey.startsWith('manager:')
          : !entry.templateKey.startsWith('manager:')
      ),
    [templateHistory, isManagerMode]
  );

  const customizedCount = useMemo(
    () =>
      Object.keys(templateImages).filter((key) =>
        isManagerMode ? key.startsWith('manager:') : !key.startsWith('manager:')
      ).length,
    [templateImages, isManagerMode]
  );

  if (!isOpen) return null;

  const activeCustomUrl = activeTarget.key ? templateImages[activeTarget.key] || '' : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-templates-modal-title"
    >
      <div
        dir="rtl"
        className="w-full sm:max-w-4xl max-h-[92vh] flex flex-col bg-[#121C1B] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#141918] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                isManagerMode
                  ? 'bg-amber-500/15 border-amber-400/35'
                  : 'bg-teal-500/15 border-teal-400/30'
              }`}
            >
              {isManagerMode ? (
                <ShieldCheck className="w-5 h-5 text-amber-300" />
              ) : (
                <FileEdit className="w-5 h-5 text-[#4BB5A9]" />
              )}
            </div>
            <div className="min-w-0">
              <h3
                id="settings-templates-modal-title"
                className="text-base sm:text-lg font-extrabold text-white truncate"
              >
                {isManagerMode ? 'تعديل خاص المدير' : 'تعديلات على النماذج والتصاريح'}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                رفع صورة أو ملف PDF وتتغير مباشرة في الموقع والطباعة ({customizedCount} مخصص)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top View Switcher: Editor | History Log */}
        <div className="px-4 sm:px-6 pt-3 pb-2 bg-[#0F1716] border-b border-white/10 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveView('editor')}
            className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors ${
              activeView === 'editor'
                ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white'
            }`}
          >
            {isManagerMode ? (
              <ShieldCheck className="w-4 h-4 text-amber-300" />
            ) : (
              <FileEdit className="w-4 h-4 text-[#4BB5A9]" />
            )}
            <span>{isManagerMode ? 'نماذج خاص المدير' : 'تعديل النماذج والتصاريح'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('history')}
            className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors ${
              activeView === 'history'
                ? 'border-sky-400 bg-sky-500/20 text-white'
                : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white'
            }`}
          >
            <History className="w-4 h-4 text-sky-300" />
            <span>سجل حفظ التغيير</span>
            {scopedHistory.length > 0 && (
              <span className="font-mono-num min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                {scopedHistory.length}
              </span>
            )}
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {activeView === 'editor' ? (
            <>
              {/* Main Folders (General mode: Certificates & Permits first, plus Leave, Croquis, Custody folders) */}
              {!isManagerMode && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setCategory('certificates')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                      category === 'certificates'
                        ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                        : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {category === 'certificates' ? (
                        <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      ) : (
                        <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      )}
                      <span className="truncate">الشهادات والتصاريح</span>
                    </span>
                    <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-200 shrink-0">
                      {certificates.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCategory('leave')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                      category === 'leave'
                        ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                        : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {category === 'leave' ? (
                        <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      ) : (
                        <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      )}
                      <span className="truncate">مجلد طلب إجازة</span>
                    </span>
                    {templateImages.leave && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="مخصص" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCategory('croquis')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                      category === 'croquis'
                        ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                        : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {category === 'croquis' ? (
                        <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      ) : (
                        <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      )}
                      <span className="truncate">مجلد كروكي الفندق</span>
                    </span>
                    {(templateImages['croquis:hajj'] || templateImages['croquis:umrah']) && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="مخصص" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCategory('custody')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                      category === 'custody'
                        ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                        : 'border-white/10 bg-[#0B1211] text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {category === 'custody' ? (
                        <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      ) : (
                        <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                      )}
                      <span className="truncate">استلام عهدة</span>
                    </span>
                    {templateImages.custody && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="مخصص" />
                    )}
                  </button>
                </div>
              )}

              {/* Sub-options Bar */}
              {category === 'manager' && (
                <div className="rounded-xl border border-white/10 bg-[#0B1211] p-3 flex flex-wrap gap-1.5">
                  {MANAGER_OPTIONS.map((opt) => {
                    const hasCustom = Boolean(templateImages[`manager:${opt.key}`]);
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setManagerSub(opt.key)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                          managerSub === opt.key
                            ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                            : 'border-white/10 bg-[#141918] text-slate-300 hover:text-white'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {hasCustom && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" title="مخصص" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {category === 'croquis' && (
                <div className="rounded-xl border border-white/10 bg-[#0B1211] p-3 flex flex-wrap gap-2">
                  {[
                    { key: 'hajj' as const, label: 'كروكي الحج' },
                    { key: 'umrah' as const, label: 'كروكي العمرة' },
                  ].map((opt) => {
                    const hasCustom = Boolean(templateImages[`croquis:${opt.key}`]);
                    const isSel = croquisSub === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setCroquisSub(opt.key)}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                          isSel
                            ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                            : 'border-white/10 bg-[#141918] text-slate-300 hover:text-white'
                        }`}
                      >
                        {isSel ? (
                          <FolderOpen className="w-3.5 h-3.5 text-[#4BB5A9]" />
                        ) : (
                          <Folder className="w-3.5 h-3.5 text-[#4BB5A9]" />
                        )}
                        <span>{opt.label}</span>
                        {hasCustom && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" title="مخصص" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {category === 'certificates' && (
                <div className="rounded-xl border border-white/10 bg-[#0B1211] p-3 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {certificates.map((cert) => {
                      const hasCustom = Boolean(templateImages[`cert:${cert.id}`]);
                      const isSel = activeTarget.cert?.id === cert.id;
                      return (
                        <button
                          key={cert.id}
                          type="button"
                          onClick={() => setCertSubId(cert.id)}
                          className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                            isSel
                              ? 'border-[#4BB5A9] bg-[#4BB5A9]/20 text-white'
                              : 'border-white/10 bg-[#141918] text-slate-300 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            {isSel ? (
                              <FolderOpen className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                            ) : (
                              <Folder className="w-4 h-4 text-[#4BB5A9] shrink-0" />
                            )}
                            <span className="truncate">{cert.title}</span>
                          </span>
                          {hasCustom && (
                            <span
                              className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                              title="مرفوع"
                            />
                          )}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setCategory('leave')}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-white/10 bg-[#141918] hover:border-[#4BB5A9]/50 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Folder className="w-4 h-4 text-sky-400 shrink-0" />
                        <span className="truncate">مجلد طلب إجازة</span>
                      </span>
                      {templateImages.leave && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="مرفوع" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setCategory('croquis')}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-white/10 bg-[#141918] hover:border-[#4BB5A9]/50 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="truncate">مجلد كروكي الفندق</span>
                      </span>
                      {(templateImages['croquis:hajj'] || templateImages['croquis:umrah']) && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="مرفوع" />
                      )}
                    </button>

                    {!isGuest && (
                      <button
                        type="button"
                        onClick={() => setShowAddCert((p) => !p)}
                        className="min-h-[40px] px-3 py-2 rounded-xl border border-dashed border-teal-400/50 bg-teal-500/10 hover:bg-teal-500/20 text-teal-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <FolderPlus className="w-4 h-4 shrink-0" />
                        <span>إضافة شهادة / تصريح</span>
                      </button>
                    )}
                  </div>

                  {showAddCert && !isGuest && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                      <input
                        type="text"
                        value={newCertTitle}
                        onChange={(e) => setNewCertTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddCertSubmit();
                        }}
                        placeholder="اسم الشهادة أو التصريح الجديد..."
                        className="flex-1 min-w-[200px] h-9 px-3 rounded-lg bg-[#141918] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4BB5A9]"
                      />
                      <button
                        type="button"
                        onClick={handleAddCertSubmit}
                        className="h-9 px-3.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
                      >
                        إضافة
                      </button>
                    </div>
                  )}

                  {activeTarget.cert && !isGuest && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                      {editingCertId === activeTarget.cert.id ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            value={editingCertTitle}
                            onChange={(e) => setEditingCertTitle(e.target.value)}
                            className="flex-1 h-8 px-2.5 rounded-lg bg-[#141918] border border-white/20 text-xs text-white focus:outline-none focus:border-[#4BB5A9]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingCertTitle.trim()) {
                                onRenameCertificate(
                                  activeTarget.cert!.id,
                                  editingCertTitle.trim()
                                );
                                onNotify('تم تعديل اسم الشهادة/التصريح.', 'teal');
                              }
                              setEditingCertId(null);
                            }}
                            className="h-8 px-2.5 rounded-lg bg-teal-600 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>حفظ</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCertId(activeTarget.cert!.id);
                              setEditingCertTitle(activeTarget.cert!.title);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 font-bold flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5 text-sky-300" />
                            <span>تعديل الاسم</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const targetCert = activeTarget.cert!;
                              onDeleteCertificate(targetCert.id);
                              onNotify(`تم حذف "${targetCert.title}".`, 'amber');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>حذف هذا التصريح</span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Active Template Preview & Upload Controls */}
              {activeTarget.key ? (
                <div className="rounded-2xl border border-white/15 bg-[#0B1211] p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-white">
                        {activeTarget.label}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {activeCustomUrl
                          ? 'الحالة: ملف مخصص نشط (مطابق في العرض والطباعة بدون حواف بيضاء)'
                          : 'الحالة: النموذج الافتراضي المدمج في النظام'}
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        activeCustomUrl
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                          : 'bg-slate-500/15 border-white/15 text-slate-300'
                      }`}
                    >
                      {activeCustomUrl ? 'مخصص نشط' : 'الافتراضي'}
                    </span>
                  </div>

                  {activeCustomUrl ? (
                    <div className="flex items-center justify-center">
                      <div className="w-fit max-w-full rounded-xl overflow-hidden bg-white border border-white/20 shadow-lg">
                        <img
                          src={activeCustomUrl}
                          alt={activeTarget.label}
                          className="max-h-96 w-auto max-w-full block"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-white/15 bg-[#121C1B] py-8 px-4 text-center space-y-1.5">
                      <p className="text-xs sm:text-sm font-bold text-slate-200">
                        يُعرض حالياً التصميم الافتراضي في الموقع لـ ({activeTarget.label}).
                      </p>
                      <p className="text-xs text-slate-400">
                        اختر رفع صورة أو رفع PDF أدناه ليتم تطبيقه مباشرة في الموقع والطباعة بدون
                        حواف بيضاء، مع حفظ النسخة السابقة في سجل التغييرات.
                      </p>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    onChange={(e) => void handleUploadImageFile(e)}
                    className="hidden"
                  />

                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => void handleUploadPdfFile(e)}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={uploadingType !== null || isGuest}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 min-w-[150px] min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      {uploadingType === 'image' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>جاري تجهيز الصورة...</span>
                        </>
                      ) : (
                        <>
                          <ImagePlus className="w-4 h-4" />
                          <span>رفع صورة</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={uploadingType !== null || isGuest}
                      onClick={() => pdfInputRef.current?.click()}
                      className="flex-1 min-w-[150px] min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      {uploadingType === 'pdf' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>جاري تجهيز ملف PDF...</span>
                        </>
                      ) : (
                        <>
                          <FileUp className="w-4 h-4" />
                          <span>رفع PDF</span>
                        </>
                      )}
                    </button>

                    {activeCustomUrl && !isGuest && (
                      <button
                        type="button"
                        onClick={handleRestoreDefault}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>إرجاع النموذج الافتراضي</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#0B1211] p-6 text-center text-xs text-slate-400">
                  أضف شهادة أو تصريحاً أولاً للبدء برفع صورته.
                </div>
              )}
            </>
          ) : (
            /* Change History Log */
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-sky-300">
                  {isManagerMode
                    ? `سجل تغييرات خاص المدير (${scopedHistory.length})`
                    : `سجل تغييرات النماذج والتصاريح (${scopedHistory.length})`}
                </span>
                {scopedHistory.length > 0 && !isGuest && (
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      onNotify('تم تفريغ سجل التغييرات المحدد.', 'amber');
                    }}
                    className="px-3 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold"
                  >
                    تفريغ السجل
                  </button>
                )}
              </div>

              {scopedHistory.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#0B1211] py-12 px-4 text-center space-y-2">
                  <History className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-sm font-bold text-slate-300">
                    لا توجد تغييرات مسجلة بعد.
                  </p>
                  <p className="text-xs text-slate-500">
                    عند رفع أو تغيير أي صورة نموذج أو تصريح سيتم حفظ نسخته القديمة هنا لإمكانية
                    استرجاعها بأي وقت.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scopedHistory.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-2xl border border-white/10 bg-[#0B1211] p-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="text-xs sm:text-sm font-extrabold text-white">
                            {entry.templateLabel}
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-sky-300 font-mono-num">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span>{entry.changedDateStr}</span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{entry.changedTimeStr}</span>
                            </span>
                          </div>
                        </div>

                        {!isGuest && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const applied = onApplyHistoryEntry(entry.id, 'previous');
                                if (applied) {
                                  onNotify(
                                    `تم إرجاع الصورة القديمة لـ "${applied.templateLabel}" مباشرة.`,
                                    'teal'
                                  );
                                }
                              }}
                              className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1.5"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>إرجاع الصورة القديمة</span>
                            </button>

                            {entry.newImageUrl && (
                              <button
                                type="button"
                                onClick={() => {
                                  const applied = onApplyHistoryEntry(entry.id, 'new');
                                  if (applied) {
                                    onNotify(
                                      `تم تطبيق الصورة المحفوظة لـ "${applied.templateLabel}" مباشرة.`,
                                      'sky'
                                    );
                                  }
                                }}
                                className="min-h-[34px] px-3 py-1 rounded-lg bg-teal-600/20 hover:bg-teal-600/35 border border-teal-400/40 text-teal-200 text-xs font-bold"
                              >
                                تطبيق هذه الصورة
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onDeleteHistoryEntry(entry.id)}
                              aria-label="حذف من السجل"
                              className="min-h-[34px] w-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="rounded-xl border border-white/10 bg-[#141918] p-2 space-y-1.5 text-center">
                          <div className="text-[11px] font-bold text-amber-300">
                            الصورة القديمة (قبل التغيير)
                          </div>
                          {entry.previousImageUrl ? (
                            <img
                              src={entry.previousImageUrl}
                              alt="الصورة القديمة"
                              className="h-24 w-auto mx-auto object-contain rounded bg-white p-0.5"
                            />
                          ) : (
                            <div className="h-24 flex items-center justify-center text-[11px] text-slate-400 bg-[#0B1211] rounded">
                              النموذج الافتراضي المدمج
                            </div>
                          )}
                        </div>

                        <div className="rounded-xl border border-white/10 bg-[#141918] p-2 space-y-1.5 text-center">
                          <div className="text-[11px] font-bold text-emerald-300">
                            الصورة الجديدة (بعد التغيير)
                          </div>
                          {entry.newImageUrl ? (
                            <img
                              src={entry.newImageUrl}
                              alt="الصورة الجديدة"
                              className="h-24 w-auto mx-auto object-contain rounded bg-white p-0.5"
                            />
                          ) : (
                            <div className="h-24 flex items-center justify-center text-[11px] text-slate-400 bg-[#0B1211] rounded">
                              تم الإرجاع للافتراضي
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
