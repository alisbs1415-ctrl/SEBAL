import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  CheckSquare,
  Edit3,
  LogOut,
  Plus,
  Search,
  Square,
  Trash2,
  Undo2,
  Wand2,
} from 'lucide-react';
import type { Company, RoomItem, RoomStatus, RoomType } from '../types/hotel';
import {
  ROOM_TYPES,
  ROOM_TYPE_LABELS,
  groupRoomsByType,
  isRoomUnavailable,
  normalizeDigits,
  sortRooms,
} from '../utils/roomHelpers';
import { ConfirmModal } from './ConfirmModal';

interface DistributionTabProps {
  rooms: RoomItem[];
  companies: Company[];
  onAddCompany: (name: string) => Company | null;
  onRenameCompany: (id: string, name: string) => void;
  onDeleteCompany: (id: string) => void;
  onMoveRooms: (roomIds: string[], targetStatus: RoomStatus, companyId?: string) => void;
  onSetRoomsUnavailable: (roomIds: string[], unavailable: boolean) => void;
  onDeleteRoom: (roomId: string) => void;
  onOpenRoomModal: (room: RoomItem) => void;
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

export function DistributionTab({
  rooms,
  companies,
  onAddCompany,
  onRenameCompany,
  onDeleteCompany,
  onMoveRooms,
  onSetRoomsUnavailable,
  onDeleteRoom,
  onOpenRoomModal,
  onNotify,
}: DistributionTabProps) {
  const [newCompanyName, setNewCompanyName] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(companies[0]?.id || '');
  const [typeFilter, setTypeFilter] = useState<'all' | RoomType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAvailableIds, setSelectedAvailableIds] = useState<Set<string>>(new Set());

  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  // Quick auto-assign count by room type
  const [batchCounts, setBatchCounts] = useState<Record<RoomType, number>>({
    '3': 0,
    '4': 0,
    '5': 0,
    '6': 0,
  });

  useEffect(() => {
    if (companies.length === 0) {
      setSelectedCompanyId('');
    } else if (!companies.some((c) => c.id === selectedCompanyId)) {
      setSelectedCompanyId(companies[0].id);
    }
  }, [companies, selectedCompanyId]);

  const availableRooms = useMemo(
    () => sortRooms(rooms.filter((r) => r.status === 'available'), 'asc'),
    [rooms]
  );

  const distributedRooms = useMemo(
    () => rooms.filter((r) => r.status === 'distributed'),
    [rooms]
  );

  const departedRooms = useMemo(
    () => sortRooms(rooms.filter((r) => isRoomUnavailable(r)), 'asc'),
    [rooms]
  );

  const filteredAvailable = useMemo(() => {
    const q = normalizeDigits(searchQuery).trim().toLowerCase();
    return availableRooms.filter((r) => {
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (q && !r.number.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [availableRooms, typeFilter, searchQuery]);

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === selectedCompanyId) || null,
    [companies, selectedCompanyId]
  );

  const selectedCompanyRooms = useMemo(
    () =>
      selectedCompany
        ? distributedRooms.filter((r) => r.companyId === selectedCompany.id)
        : [],
    [distributedRooms, selectedCompany]
  );

  const groupedCompanyRooms = useMemo(
    () => groupRoomsByType(selectedCompanyRooms, 'asc'),
    [selectedCompanyRooms]
  );

  const handleCreateCompany = () => {
    const clean = newCompanyName.trim();
    if (!clean) {
      onNotify('يرجى إدخال اسم الشركة أو الجهة.', 'amber');
      return;
    }
    const created = onAddCompany(clean);
    if (created) {
      setSelectedCompanyId(created.id);
      setNewCompanyName('');
      onNotify(`تم تفعيل جهة "${created.name}" للتوزيع`, 'teal');
    }
  };

  const toggleSelectRoom = (roomId: string) => {
    setSelectedAvailableIds((prev) => {
      const next = new Set(prev);
      if (next.has(roomId)) next.delete(roomId);
      else next.add(roomId);
      return next;
    });
  };

  const toggleSelectAllFiltered = () => {
    const allSelected =
      filteredAvailable.length > 0 &&
      filteredAvailable.every((r) => selectedAvailableIds.has(r.id));

    if (allSelected) {
      setSelectedAvailableIds((prev) => {
        const next = new Set(prev);
        for (const r of filteredAvailable) next.delete(r.id);
        return next;
      });
    } else {
      setSelectedAvailableIds((prev) => {
        const next = new Set(prev);
        for (const r of filteredAvailable) next.add(r.id);
        return next;
      });
    }
  };

  const handleAssignSelected = () => {
    if (!selectedCompany) {
      onNotify('أنشئ شركة أو جهة أولاً ليتم التوزيع عليها.', 'amber');
      return;
    }
    const ids = Array.from(selectedAvailableIds).filter((id) =>
      availableRooms.some((r) => r.id === id)
    );
    if (ids.length === 0) {
      onNotify('اختر غرفة واحدة على الأقل من الغرف المتاحة.', 'amber');
      return;
    }
    onMoveRooms(ids, 'distributed', selectedCompany.id);
    setSelectedAvailableIds(new Set());
    onNotify(`تم توزيع ${ids.length} غرفة على "${selectedCompany.name}"`, 'sky');
  };

  const handleMarkSelectedDeparted = () => {
    const ids = Array.from(selectedAvailableIds).filter((id) =>
      availableRooms.some((r) => r.id === id)
    );
    if (ids.length === 0) return;
    onSetRoomsUnavailable(ids, true);
    setSelectedAvailableIds(new Set());
    onNotify(`تم تحديد ${ids.length} غرفة كغير متاح للمعرفة مع بقائها في المتاح`, 'red');
  };

  const handleAutoDistributeByCount = () => {
    if (!selectedCompany) {
      onNotify('اختر شركة أو جهة أولاً.', 'amber');
      return;
    }
    const pickedIds: string[] = [];
    for (const rt of ROOM_TYPES) {
      const needed = batchCounts[rt] || 0;
      if (needed <= 0) continue;
      const pool = availableRooms.filter((r) => r.type === rt);
      for (let i = 0; i < Math.min(needed, pool.length); i++) {
        pickedIds.push(pool[i].id);
      }
    }
    if (pickedIds.length === 0) {
      onNotify('حدد عدداً واحداً على الأقل من الغرف المتاحة للتوزيع السريع.', 'amber');
      return;
    }
    onMoveRooms(pickedIds, 'distributed', selectedCompany.id);
    setBatchCounts({ '3': 0, '4': 0, '5': 0, '6': 0 });
    onNotify(`تم توزيع ${pickedIds.length} غرفة تلقائياً على "${selectedCompany.name}"`, 'teal');
  };

  return (
    <div className="space-y-6">
      {/* Live Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-slate-400">الشركات / الجهات</div>
          <div className="font-mono-num text-2xl font-bold text-slate-100 mt-1">
            {companies.length}
          </div>
        </div>
        <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-slate-400">الغرف الموزعة</div>
          <div className="font-mono-num text-2xl font-bold text-sky-400 mt-1">
            {distributedRooms.length}
          </div>
        </div>
        <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-slate-400">الغرف المتاحة</div>
          <div className="font-mono-num text-2xl font-bold text-teal-400 mt-1">
            {availableRooms.length}
          </div>
        </div>
        <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-slate-400">الغرف غير المتاحة</div>
          <div className="font-mono-num text-2xl font-bold text-rose-400 mt-1">
            {departedRooms.length}
          </div>
        </div>
      </div>

      {/* Add / Select Company Bar */}
      <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-teal-400">الشركات والجهات المستلمة</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              أضف شركة أو فريقاً ثم اختره لتوزيع الغرف عليه فوراً
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateCompany();
                }
              }}
              placeholder="اسم شركة / جهة جديدة..."
              className="h-11 px-3.5 rounded-xl bg-[#0B1211] border border-white/10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-500 w-48 sm:w-56"
            />
            <button
              type="button"
              onClick={handleCreateCompany}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة</span>
            </button>
          </div>
        </div>

        {companies.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#0B1211] border border-white/5 text-xs text-slate-400 text-center">
            لا توجد شركات مسجلة حالياً. أضف شركة أعلاه للبدء بتوزيع الغرف.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {companies.map((c) => {
              const count = distributedRooms.filter((r) => r.companyId === c.id).length;
              const isSelected = c.id === selectedCompanyId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCompanyId(c.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-[#0B1211] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <Building2 className={`w-4 h-4 ${isSelected ? 'text-sky-400' : 'text-slate-400'}`} />
                  <span>{c.name}</span>
                  <span className="font-mono-num text-slate-400">({count})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Two-Column Distribution Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Available Pool */}
        <section className="lg:col-span-6 bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-base font-bold text-slate-100">
                الغرف المتاحة للتوزيع{' '}
                <span className="font-mono-num text-teal-400">({availableRooms.length})</span>
              </h3>
            </div>
            {filteredAvailable.length > 0 && (
              <button
                type="button"
                onClick={toggleSelectAllFiltered}
                className="min-h-[38px] px-3 rounded-lg bg-[#0B1211] border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 whitespace-nowrap"
              >
                {filteredAvailable.every((r) => selectedAvailableIds.has(r.id)) ? (
                  <CheckSquare className="w-4 h-4 text-sky-400" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400" />
                )}
                <span>تحديد الظاهر</span>
              </button>
            )}
          </div>

          {/* Filters & Search */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(normalizeDigits(e.target.value))}
                placeholder="بحث برقم الغرفة..."
                className="w-full h-11 pr-10 pl-4 rounded-xl bg-[#0B1211] border border-white/10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap ${
                  typeFilter === 'all'
                    ? 'bg-teal-600 border-teal-500 text-white'
                    : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                الكل ({availableRooms.length})
              </button>
              {ROOM_TYPES.map((rt) => {
                const cnt = availableRooms.filter((r) => r.type === rt).length;
                return (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => setTypeFilter(rt)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap ${
                      typeFilter === rt
                        ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                        : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {ROOM_TYPE_LABELS[rt]} ({cnt})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selectable Room Chips */}
          {filteredAvailable.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 bg-[#0B1211] rounded-xl border border-white/5">
              لا توجد غرف متاحة مطابقة للبحث الحالي.
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
              {filteredAvailable.map((room) => {
                const checked = selectedAvailableIds.has(room.id);
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => toggleSelectRoom(room.id)}
                    className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-right flex flex-col justify-between transition-colors ${
                      checked
                        ? 'bg-sky-500/20 border-sky-400 text-white'
                        : room.hasKey
                          ? 'bg-rose-500/10 border-rose-500/35 text-rose-100 hover:border-rose-400/60'
                          : 'bg-[#0B1211] border-white/10 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-mono-num text-sm font-bold flex items-center gap-1">
                        {room.hasKey && (
                          <span className="text-[11px] leading-none" title="غير متاح (للمعرفة)">
                            🔑
                          </span>
                        )}
                        <span>{room.number}</span>
                      </span>
                      <span
                        className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                          checked ? 'bg-sky-400 border-sky-400' : 'border-slate-500'
                        }`}
                      />
                    </div>
                    <span className="text-[11px] text-slate-400 mt-0.5">
                      {ROOM_TYPE_LABELS[room.type]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Selected Action Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={handleAssignSelected}
              disabled={selectedAvailableIds.size === 0 || !selectedCompany}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <ArrowLeftRight className="w-4 h-4 shrink-0" />
              <span>
                توزيع المحدد ({selectedAvailableIds.size})
                {selectedCompany ? ` إلى ${selectedCompany.name}` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={handleMarkSelectedDeparted}
              disabled={selectedAvailableIds.size === 0}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 disabled:opacity-40 disabled:pointer-events-none text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>غير متاح</span>
            </button>
          </div>

          {/* Quick Auto-Distribute by Count */}
          {selectedCompany && availableRooms.length > 0 && (
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>توزيع تلقائي بالعدد إلى {selectedCompany.name}</span>
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {ROOM_TYPES.map((rt) => {
                  const maxAvail = availableRooms.filter((r) => r.type === rt).length;
                  return (
                    <div key={rt} className="bg-[#0B1211] border border-white/10 rounded-xl p-2 text-center">
                      <div className="text-[11px] text-slate-400 mb-1">
                        {ROOM_TYPE_LABELS[rt]} ({maxAvail})
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={maxAvail}
                        value={batchCounts[rt] === 0 ? '' : batchCounts[rt]}
                        placeholder="0"
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(maxAvail, parseInt(e.target.value || '0', 10) || 0));
                          setBatchCounts((prev) => ({ ...prev, [rt]: val }));
                        }}
                        className="w-full h-8 rounded-lg bg-[#121C1B] border border-white/10 text-center font-mono-num text-sm text-white focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleAutoDistributeByCount}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 text-xs font-bold transition-colors"
              >
                تنفيذ التوزيع التلقائي بالعدد
              </button>
            </div>
          )}
        </section>

        {/* Active Company Rooms & Departed Management */}
        <section className="lg:col-span-6 space-y-6">
          <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-4">
            {selectedCompany ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  {editingCompanyId === selectedCompany.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="h-10 px-3 rounded-xl bg-[#0B1211] border border-sky-400 text-sm text-white flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onRenameCompany(selectedCompany.id, editingName);
                          setEditingCompanyId(null);
                          onNotify('تم تحديث اسم الجهة.', 'teal');
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-teal-600 text-white text-xs font-bold"
                      >
                        حفظ
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-base font-bold text-sky-300">
                        شركة / جهة: {selectedCompany.name}{' '}
                        <span className="font-mono-num text-white">
                          ({selectedCompanyRooms.length})
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        اضغط على أي غرفة لتعديلها أو إرجاعها للمتاح أو نقلها
                      </p>
                    </div>
                  )}

                  {editingCompanyId !== selectedCompany.id && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCompanyId(selectedCompany.id);
                          setEditingName(selectedCompany.name);
                        }}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#0B1211] border border-white/10 text-slate-300 hover:text-white"
                        title="تعديل الاسم"
                        aria-label="تعديل اسم الجهة"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompanyToDelete(selectedCompany)}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:bg-rose-500/20"
                        title="حذف الجهة وإرجاع غرفها للمتاح"
                        aria-label="حذف الجهة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {selectedCompanyRooms.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400 bg-[#0B1211] rounded-xl border border-white/5">
                    لا توجد غرف موزعة على "{selectedCompany.name}" بعد. اختر غرفاً من القائمة المجاورة للتوزيع.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {ROOM_TYPES.map((rt) => {
                      const items = groupedCompanyRooms[rt];
                      return (
                        <div
                          key={rt}
                          className="bg-[#0B1211] border border-white/10 rounded-xl p-3 flex flex-col"
                        >
                          <div className="text-xs font-bold text-sky-300 pb-2 mb-2 border-b border-white/10 flex items-center justify-between">
                            <span>{ROOM_TYPE_LABELS[rt]}</span>
                            <span className="font-mono-num">({items.length})</span>
                          </div>
                          {items.length === 0 ? (
                            <span className="text-xs text-slate-600 text-center py-2">—</span>
                          ) : (
                            <div className="flex flex-col gap-1.5">
                              {items.map((room) => (
                                <button
                                  key={room.id}
                                  type="button"
                                  onClick={() => onOpenRoomModal(room)}
                                  className="min-h-[36px] px-2 rounded-lg bg-[#121C1B] hover:bg-teal-500/15 border border-white/5 hover:border-teal-500/35 font-mono-num text-sm font-semibold text-slate-100 transition-colors"
                                >
                                  {room.number}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="py-10 text-center text-xs text-slate-400">
                أضف شركة أو جهة من الأعلى لعرض وإدارة غرفها الموزعة هنا.
              </div>
            )}
          </div>

          {/* Unavailable Rooms Management */}
          <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <LogOut className="w-4 h-4 text-rose-400" />
                <h3 className="text-sm font-bold text-rose-300">
                  الغرف غير المتاحة <span className="font-mono-num">({departedRooms.length})</span>
                </h3>
              </div>
              {departedRooms.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onSetRoomsUnavailable(
                      departedRooms.map((r) => r.id),
                      false
                    );
                    onNotify('تمت إزالة حالة غير متاح عن جميع الغرف.', 'teal');
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-teal-500/20"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>إرجاع الكل للمتاح</span>
                </button>
              )}
            </div>

            {departedRooms.length === 0 ? (
              <div className="py-5 text-center text-xs text-slate-500">
                لا توجد غرف غير متاحة حالياً.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {departedRooms.map((room) => {
                  const compName =
                    room.status === 'distributed' && room.companyId
                      ? companies.find((c) => c.id === room.companyId)?.name
                      : undefined;
                  return (
                  <div
                    key={room.id}
                    className="inline-flex items-center gap-1 bg-[#0B1211] border border-rose-500/25 rounded-xl px-2.5 py-1.5"
                  >
                    {room.hasKey && (
                      <span className="text-xs leading-none" title="غير متاح (مفتاح)">
                        🔑
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenRoomModal(room)}
                      className="font-mono-num text-sm font-bold text-slate-100 hover:text-teal-300 px-1"
                      title="تعديل / نقل"
                    >
                      {room.number}
                    </button>
                    <span className="text-[11px] text-slate-400">
                      {ROOM_TYPE_LABELS[room.type]}
                    </span>
                    {compName && (
                      <span className="text-[10px] text-sky-300 px-1">
                        ({compName})
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onSetRoomsUnavailable([room.id], false);
                        onNotify(`تمت إزالة حالة غير متاح عن الغرفة ${room.number}`, 'teal');
                      }}
                      className="p-1 text-teal-400 hover:text-teal-300"
                      title="إزالة غير متاح"
                      aria-label={`إزالة غير متاح عن الغرفة ${room.number}`}
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteRoom(room.id);
                        onNotify(`تم حذف الغرفة ${room.number}`, 'red');
                      }}
                      className="p-1 text-rose-400 hover:text-rose-300"
                      title="حذف نهائي"
                      aria-label={`حذف الغرفة ${room.number}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmModal
        isOpen={Boolean(companyToDelete)}
        title={`حذف شركة "${companyToDelete?.name ?? ''}"`}
        description="سيتم حذف هذه الجهة وإعادة جميع غرفها الموزعة تلقائياً إلى قائمة الغرف المتاحة."
        confirmLabel="حذف وإرجاع الغرف"
        onConfirm={() => {
          if (companyToDelete) {
            onDeleteCompany(companyToDelete.id);
            onNotify(`تم حذف "${companyToDelete.name}" وإرجاع غرفها للمتاح.`, 'amber');
          }
        }}
        onCancel={() => setCompanyToDelete(null)}
      />
    </div>
  );
}
