import { useEffect, useState } from 'react';
import { ArrowRightLeft, Building2, Check, LogOut, Trash2, X } from 'lucide-react';
import type { Company, RoomItem, RoomStatus, RoomType } from '../types/hotel';
import { ROOM_TYPES, ROOM_TYPE_FULL_LABELS } from '../utils/roomHelpers';

interface RoomActionModalProps {
  room: RoomItem | null;
  companies: Company[];
  onClose: () => void;
  onUpdate: (
    roomId: string,
    patch: Partial<Pick<RoomItem, 'number' | 'type' | 'status' | 'companyId'>>
  ) => { ok: boolean; error?: string };
  onDelete: (roomId: string) => void;
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

export function RoomActionModal({
  room,
  companies,
  onClose,
  onUpdate,
  onDelete,
  onNotify,
}: RoomActionModalProps) {
  const [number, setNumber] = useState('');
  const [type, setType] = useState<RoomType>('4');
  const [status, setStatus] = useState<RoomStatus>('available');
  const [companyId, setCompanyId] = useState<string>('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!room) return;
    setNumber(room.number);
    setType(room.type);
    setStatus(room.status);
    setCompanyId(room.companyId || companies[0]?.id || '');
    setError('');
  }, [room, companies]);

  useEffect(() => {
    if (!room) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [room, onClose]);

  if (!room) return null;

  const handleSave = () => {
    if (status === 'distributed' && !companyId) {
      setError('يرجى اختيار الشركة المستلمة للغرفة أو إضافة شركة من تبويب التوزيع.');
      return;
    }
    const res = onUpdate(room.id, {
      number,
      type,
      status,
      companyId: status === 'distributed' ? companyId : undefined,
    });
    if (!res.ok) {
      setError(res.error || 'تعذر حفظ التعديلات.');
      return;
    }
    onNotify(`تم تحديث بيانات الغرفة ${number.trim().toUpperCase()}`, 'teal');
    onClose();
  };

  const quickMove = (nextStatus: RoomStatus, nextCompanyId?: string) => {
    const res = onUpdate(room.id, {
      status: nextStatus,
      companyId: nextCompanyId,
    });
    if (res.ok) {
      const label =
        nextStatus === 'available'
          ? 'الغرف المتاحة'
          : nextStatus === 'departed'
            ? 'الغرف غير المتاحة'
            : companies.find((c) => c.id === nextCompanyId)?.name || 'الشركة';
      onNotify(`تم نقل الغرفة ${room.number} إلى ${label}`, nextStatus === 'departed' ? 'red' : 'sky');
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
    >
      <div
        className="w-full sm:max-w-lg bg-[#121C1B] border border-white/10 rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-white/15 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h3 id="room-modal-title" className="text-lg font-bold text-teal-400">
              إدارة الغرفة <span className="font-mono-num text-white">{room.number}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              تعديل النوع أو نقل الغرفة بين المتاح والشركات وغير المتاح
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 mt-5">
          {/* Edit Room Number */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              رقم الغرفة
            </label>
            <input
              type="text"
              value={number}
              onChange={(e) => {
                setNumber(e.target.value);
                setError('');
              }}
              className="w-full h-11 px-4 rounded-xl bg-[#0B1211] border border-white/10 text-slate-100 font-mono-num text-base focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Room Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              نوع الغرفة
            </label>
            <div className="grid grid-cols-4 gap-2">
              {ROOM_TYPES.map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setType(rt)}
                  className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                    type === rt
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ROOM_TYPE_FULL_LABELS[rt]}
                </button>
              ))}
            </div>
          </div>

          {/* Destination Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              الحالة / الجهة
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStatus('available')}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                  status === 'available'
                    ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                    : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                الغرف المتاحة
              </button>
              <button
                type="button"
                onClick={() => setStatus('distributed')}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                  status === 'distributed'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                    : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                موزعة لشركة
              </button>
              <button
                type="button"
                onClick={() => setStatus('departed')}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                  status === 'departed'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                غير متاح
              </button>
            </div>

            {status === 'distributed' && (
              <div className="mt-3">
                <select
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#0B1211] border border-white/10 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
                >
                  {companies.length === 0 ? (
                    <option value="">لا توجد شركات مضافة بعد</option>
                  ) : (
                    companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="pt-2 border-t border-white/10">
            <div className="text-xs text-slate-400 mb-2">إجراءات سريعة</div>
            <div className="flex flex-wrap gap-2">
              {room.status !== 'available' && (
                <button
                  type="button"
                  onClick={() => quickMove('available')}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-teal-500/20 transition-colors"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>إرجاع للمتاح</span>
                </button>
              )}
              {room.status !== 'departed' && (
                <button
                  type="button"
                  onClick={() => quickMove('departed')}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-rose-500/20 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>تحويل لغير متاح</span>
                </button>
              )}
              {companies
                .filter((c) => !(room.status === 'distributed' && room.companyId === c.id))
                .slice(0, 3)
                .map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => quickMove('distributed', c.id)}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-sky-500/20 transition-colors"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>نقل إلى {c.name}</span>
                  </button>
                ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Footer Save / Delete */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                onDelete(room.id);
                onNotify(`تم حذف الغرفة ${room.number}`, 'red');
                onClose();
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-500/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>حذف نهائي</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Check className="w-4 h-4" />
                <span>حفظ التغييرات</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
