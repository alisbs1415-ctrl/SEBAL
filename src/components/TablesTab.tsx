import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowRightLeft,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Company, RoomItem, RoomStatus, SortMode } from '../types/hotel';
import {
  FLOORS,
  ROOM_TYPES,
  ROOM_TYPE_LABELS,
  getRoomFloor,
  groupRoomsByType,
  isRoomUnavailable,
  normalizeDigits,
} from '../utils/roomHelpers';
import { exportTableAsPng } from '../utils/exportTable';
import { ConfirmModal } from './ConfirmModal';

interface TablesTabProps {
  rooms: RoomItem[];
  companies: Company[];
  operatorName: string;
  onOpenRoomModal: (room: RoomItem) => void;
  onClearTable: (target: 'available' | 'departed' | string) => void;
  onDeleteCompany: (companyId: string) => void;
  onDeleteCompanyPermanently: (companyId: string) => void;
  onResetDistributions?: () => void;
  onMoveRooms: (roomIds: string[], targetStatus: RoomStatus, companyId?: string) => void;
  onToggleRoomsKey: (roomIds: string[]) => boolean;
  onNotify: (text: string, tone?: 'teal' | 'sky' | 'red' | 'amber') => void;
}

interface TableDescriptor {
  key: string;
  target: 'available' | 'departed' | string;
  companyId?: string;
  title: string;
  subtitle: string;
  accentHex: string;
  rooms: RoomItem[];
  clearDescription: string;
}

type CategoryFilter = 'all' | 'available' | 'companies' | 'departed';

export function TablesTab({
  rooms,
  companies,
  operatorName,
  onOpenRoomModal,
  onClearTable,
  onDeleteCompany,
  onDeleteCompanyPermanently,
  onResetDistributions,
  onMoveRooms,
  onToggleRoomsKey,
  onNotify,
}: TablesTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedKeys, setCollapsedKeys] = useState<Record<string, boolean>>({});
  const [sortModes] = useState<Record<string, SortMode>>({});
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [tableToClear, setTableToClear] = useState<TableDescriptor | null>(null);
  const [printTargetKey, setPrintTargetKey] = useState<string | null>(null);

  // Floor filter per table (null = all floors)
  const [floorFilters, setFloorFilters] = useState<Record<string, number | null>>({});
  const [floorModalTableKey, setFloorModalTableKey] = useState<string | null>(null);

  // Selection mode per table (only visible when double-checkmark button is clicked)
  const [selectionModeKeys, setSelectionModeKeys] = useState<Record<string, boolean>>({});
  const [selectedRoomIdsByTable, setSelectedRoomIdsByTable] = useState<Record<string, string[]>>({});
  const [transferPickerTableKey, setTransferPickerTableKey] = useState<string | null>(null);

  // Inline action dropdown right below table name (تظهر تحت اسم الجدول وتختفي عند الضغط مرة أخرى)
  const [activeHeaderMenuKey, setActiveHeaderMenuKey] = useState<string | null>(null);

  const allAvailableRooms = useMemo(
    () => rooms.filter((r) => r.status === 'available'),
    [rooms]
  );

  const tables = useMemo<TableDescriptor[]>(() => {
    const q = normalizeDigits(searchQuery).trim().toLowerCase();
    const filterBySearch = (list: RoomItem[]) =>
      q ? list.filter((r) => r.number.toLowerCase().includes(q)) : list;

    const list: TableDescriptor[] = [];

    if (categoryFilter === 'all' || categoryFilter === 'available') {
      const available = filterBySearch(allAvailableRooms);
      list.push({
        key: 'available',
        target: 'available',
        title: 'الغرف المتاحة',
        subtitle: 'كشف الغرف غير الموزعة',
        accentHex: '#49B3A7',
        rooms: available,
        clearDescription: 'سيتم حذف جميع الغرف الموجودة في جدول الغرف المتاحة نهائياً.',
      });
    }

    if (categoryFilter === 'all' || categoryFilter === 'companies') {
      for (const comp of companies) {
        const compRooms = filterBySearch(
          rooms.filter((r) => r.status === 'distributed' && r.companyId === comp.id)
        );
        list.push({
          key: `company_${comp.id}`,
          target: comp.id,
          companyId: comp.id,
          title: comp.name,
          subtitle: 'كشف الغرف الموزعة للشركة',
          accentHex: '#49B3A7',
          rooms: compRooms,
          clearDescription: `سيتم إفراغ جدول "${comp.name}" وإرجاع جميع غرفها إلى قائمة الغرف المتاحة.`,
        });
      }
    }

    if (categoryFilter === 'all' || categoryFilter === 'departed') {
      const departed = filterBySearch(rooms.filter((r) => isRoomUnavailable(r)));
      if (departed.length > 0 || categoryFilter === 'departed') {
        list.push({
          key: 'departed',
          target: 'departed',
          title: 'الغرف غير المتاحة',
          subtitle: 'كشف الغرف غير المتاحة',
          accentHex: '#E11D48',
          rooms: departed,
          clearDescription:
            'سيتم إزالة حالة غير متاح وحذف الغرف غير الموزعة من قائمة الغرف غير المتاحة نهائياً.',
        });
      }
    }

    return list;
  }, [rooms, allAvailableRooms, companies, categoryFilter, searchQuery]);

  const floorModalTable = useMemo(
    () => tables.find((t) => t.key === floorModalTableKey) || null,
    [tables, floorModalTableKey]
  );

  const getFilteredRoomsForTable = (table: TableDescriptor) => {
    const selectedFloor = floorFilters[table.key] ?? null;
    if (selectedFloor === null) return table.rooms;
    return table.rooms.filter((r) => getRoomFloor(r.number) === selectedFloor);
  };

  const tableToPrint = useMemo(
    () => tables.find((t) => t.key === printTargetKey) || tables[0] || null,
    [tables, printTargetKey]
  );

  const toggleCollapse = (key: string) => {
    setCollapsedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSelectionMode = (key: string) => {
    setSelectionModeKeys((prev) => {
      const nextVal = !prev[key];
      if (!nextVal) {
        setSelectedRoomIdsByTable((old) => ({ ...old, [key]: [] }));
        if (transferPickerTableKey === key) {
          setTransferPickerTableKey(null);
        }
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const toggleRoomSelection = (tableKey: string, roomId: string) => {
    setSelectedRoomIdsByTable((prev) => {
      const current = prev[tableKey] || [];
      const exists = current.includes(roomId);
      const next = exists ? current.filter((id) => id !== roomId) : [...current, roomId];
      return { ...prev, [tableKey]: next };
    });
  };

  const selectAllVisibleInTable = (tableKey: string, visibleRooms: RoomItem[]) => {
    const current = selectedRoomIdsByTable[tableKey] || [];
    const allSelected =
      visibleRooms.length > 0 && visibleRooms.every((r) => current.includes(r.id));
    setSelectedRoomIdsByTable((prev) => ({
      ...prev,
      [tableKey]: allSelected ? [] : visibleRooms.map((r) => r.id),
    }));
  };

  const handleExportPng = async (table: TableDescriptor) => {
    setExportingKey(`${table.key}_png`);
    const visibleRooms = getFilteredRoomsForTable(table);
    const activeFloor = floorFilters[table.key];
    try {
      await exportTableAsPng({
        title: activeFloor ? `${table.title} - الدور ${activeFloor}` : table.title,
        subtitle: table.subtitle,
        rooms: visibleRooms,
        operatorName,
        sortMode: sortModes[table.key] || 'asc',
        accentHex: table.accentHex,
      });
      onNotify(`تم تصدير جدول "${table.title}" كصورة PNG`, 'teal');
    } catch {
      onNotify('تعذر تصدير الصورة. يرجى المحاولة مرة أخرى.', 'red');
    } finally {
      setExportingKey(null);
    }
  };

  const handlePrintTable = (table: TableDescriptor) => {
    flushSync(() => {
      setPrintTargetKey(table.key);
    });
    window.focus();
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Screen Interactive View */}
      <div className="space-y-6 print:hidden">
        {/* Filter & Search Toolbar */}
        <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'available', label: 'المتاحة' },
                { id: 'companies', label: `الشركات (${companies.length})` },
                { id: 'departed', label: 'غير متاح' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                  categoryFilter === tab.id
                    ? 'bg-teal-600 border-teal-500 text-white'
                    : 'bg-[#0B1211] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(normalizeDigits(e.target.value))}
              placeholder="تصفية برقم الغرفة في الجداول..."
              className="w-full h-10 pr-10 pl-3 rounded-xl bg-[#0B1211] border border-white/10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {/* Tables Stack */}
        {tables.length === 0 ? (
          <div className="bg-[#121C1B] border border-white/10 rounded-2xl p-10 text-center text-sm text-slate-400">
            لا توجد جداول للعرض ضمن الفئة المحددة.
          </div>
        ) : (
          <div className="space-y-6">
            {tables.map((table) => {
              const isCollapsed = Boolean(collapsedKeys[table.key]);
              const activeFloor = floorFilters[table.key] ?? null;
              const visibleRooms = getFilteredRoomsForTable(table);
              const sortMode = sortModes[table.key] || 'asc';
              const grouped = groupRoomsByType(visibleRooms, sortMode);
              const maxRows = Math.max(1, ...ROOM_TYPES.map((rt) => grouped[rt].length));

              const isSelecting = Boolean(selectionModeKeys[table.key]);
              const selectedIds = selectedRoomIdsByTable[table.key] || [];
              const selectedSet = new Set(selectedIds);
              const selectedRoomsList = visibleRooms.filter((r) => selectedSet.has(r.id));
              const totalSelectedBeds = selectedRoomsList.reduce(
                (sum, r) => sum + Number(r.type),
                0
              );
              const avgSelectedBeds =
                selectedRoomsList.length > 0
                  ? (totalSelectedBeds / selectedRoomsList.length).toFixed(2).replace(/\.?0+$/, '')
                  : '0';

              const companyObj = table.companyId
                ? companies.find((c) => c.id === table.companyId) || null
                : null;

              const availableOnActiveFloor =
                activeFloor !== null
                  ? allAvailableRooms.filter((r) => getRoomFloor(r.number) === activeFloor)
                  : [];

              return (
                <article
                  key={table.key}
                  className="bg-[#111817] border border-white/10 rounded-3xl overflow-hidden shadow-lg"
                >
                  {/* Top Teal Header matching Screenshot */}
                  <div className="bg-[#49B3A7] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-2">
                    {/* Right side (RTL start): Title | Room Count Pill */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveHeaderMenuKey((prev) =>
                            prev === table.key ? null : table.key
                          )
                        }
                        aria-expanded={activeHeaderMenuKey === table.key}
                        className="text-base sm:text-xl font-bold text-white hover:underline underline-offset-4 truncate text-right flex items-center gap-1.5"
                        title="اضغط لإظهار أو إخفاء خيارات الجدول"
                      >
                        <span className="truncate">{table.title}</span>
                      </button>

                      <span className="w-px h-5 bg-white/45 shrink-0" aria-hidden="true" />

                      <button
                        type="button"
                        onClick={() => setFloorModalTableKey(table.key)}
                        className="min-h-[36px] px-3.5 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        title="عرض الأدوار من 1 إلى 10 وفرز الجدول حسب الدور"
                      >
                        <span className="font-mono-num">
                          {activeFloor !== null
                            ? `دور ${activeFloor} (${visibleRooms.length})`
                            : `${visibleRooms.length} غرفة`}
                        </span>
                        <span className="text-[10px]">▾</span>
                      </button>
                    </div>

                    {/* Left side (RTL end): Double-check selection & Collapse circular buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSelectionMode(table.key)}
                        aria-pressed={isSelecting}
                        title="تحديد الغرف وعرض عدد الغرف والأسرة والمعدل"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          isSelecting
                            ? 'bg-white text-[#237A70] shadow-sm'
                            : 'bg-white/20 hover:bg-white/30 text-white'
                        }`}
                      >
                        <ListChecks className="w-5 h-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCollapse(table.key)}
                        aria-label={isCollapsed ? 'فتح الجدول' : 'طي الجدول'}
                        className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
                      >
                        {isCollapsed ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Inline Action Bar directly under the table name (no full-screen modal) */}
                  {activeHeaderMenuKey === table.key && (
                    <div className="px-4 py-3 bg-[#0E1B1A] border-b border-[#49B3A7]/35 flex flex-wrap items-center gap-2">
                      {companyObj ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCompany(companyObj.id);
                              onNotify(
                                `تم حذف "${companyObj.name}" وإرجاع غرفها إلى المتاح`,
                                'teal'
                              );
                              setActiveHeaderMenuKey(null);
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                            <span>حذف وإرجاع إلى المتاح</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCompanyPermanently(companyObj.id);
                              onNotify(
                                `تم حذف "${companyObj.name}" وجميع غرفها نهائياً`,
                                'red'
                              );
                              setActiveHeaderMenuKey(null);
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>حذف</span>
                          </button>
                        </>
                      ) : table.target === 'available' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const nonAvailableIds = rooms
                                .filter((r) => r.status !== 'available')
                                .map((r) => r.id);
                              const keyedAvailableIds = rooms
                                .filter((r) => r.status === 'available' && r.hasKey)
                                .map((r) => r.id);
                              if (companies.length > 0 && onResetDistributions) {
                                onResetDistributions();
                              }
                              const departedIds = rooms
                                .filter((r) => r.status === 'departed')
                                .map((r) => r.id);
                              if (departedIds.length > 0) {
                                onMoveRooms(departedIds, 'available');
                              }
                              if (keyedAvailableIds.length > 0) {
                                onToggleRoomsKey(keyedAvailableIds);
                              }
                              if (
                                companies.length > 0 ||
                                nonAvailableIds.length > 0 ||
                                keyedAvailableIds.length > 0
                              ) {
                                onNotify('تم حذف التوزيعات وإرجاع جميع الغرف إلى المتاح', 'teal');
                              } else {
                                onNotify('جميع الغرف في المتاح بالفعل.', 'sky');
                              }
                              setActiveHeaderMenuKey(null);
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                            <span>حذف وإرجاع إلى المتاح</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onClearTable('available');
                              onNotify('تم حذف الغرف المتاحة بالكامل.', 'red');
                              setActiveHeaderMenuKey(null);
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>حذف</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const departedIds = rooms
                                .filter((r) => r.status === 'departed')
                                .map((r) => r.id);
                              const keyedIds = rooms
                                .filter((r) => r.hasKey)
                                .map((r) => r.id);
                              if (departedIds.length > 0) {
                                onMoveRooms(departedIds, 'available');
                              }
                              if (keyedIds.length > 0) {
                                onToggleRoomsKey(keyedIds);
                              }
                              onNotify('تم إرجاع الغرف غير المتاحة إلى المتاح.', 'teal');
                              setActiveHeaderMenuKey(null);
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                            <span>حذف وإرجاع إلى المتاح</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onClearTable('departed');
                              onNotify('تم حذف الغرف غير المتاحة.', 'red');
                              setActiveHeaderMenuKey(null);
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>حذف</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveHeaderMenuKey(null)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        إلغاء
                      </button>
                    </div>
                  )}

                  {/* Active Floor Filter Strip (shows when a floor 1..10 is selected) */}
                  {!isCollapsed && activeFloor !== null && (
                    <div className="px-4 py-2.5 bg-[#0D1F1D] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-slate-200">
                        <span className="font-bold text-[#49B3A7]">
                          فرز الدور {activeFloor}:
                        </span>
                        <span>
                          في الجدول{' '}
                          <span className="font-mono-num font-bold text-white">
                            ({visibleRooms.length})
                          </span>
                        </span>
                        <span className="text-slate-500">·</span>
                        <span>
                          الغرف المتاحة في الدور {activeFloor}:{' '}
                          <span className="font-mono-num font-bold text-sky-300">
                            ({availableOnActiveFloor.length})
                          </span>
                        </span>
                        {availableOnActiveFloor.length > 0 && (
                          <span className="font-mono-num text-slate-300">
                            [{availableOnActiveFloor.map((r) => r.number).join('، ')}]
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFloorFilters((prev) => ({ ...prev, [table.key]: null }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 font-semibold whitespace-nowrap"
                      >
                        عرض كل الأدوار
                      </button>
                    </div>
                  )}

                  {/* Selection Summary Bar — ONLY appears when Double-Checkmark button is pressed */}
                  {!isCollapsed && isSelecting && (
                    <div className="px-4 py-3 bg-[#0E1B1A] border-b border-[#49B3A7]/30 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                        <div>
                          <span className="text-slate-400 ml-1">الغرف:</span>
                          <span className="font-mono-num font-bold text-[#49B3A7]">
                            {selectedRoomsList.length}
                          </span>
                        </div>
                        <span className="text-white/15">|</span>
                        <div>
                          <span className="text-slate-400 ml-1">الأسرة:</span>
                          <span className="font-mono-num font-bold text-sky-300">
                            {totalSelectedBeds}
                          </span>
                        </div>
                        <span className="text-white/15">|</span>
                        <div>
                          <span className="text-slate-400 ml-1">المعدل:</span>
                          <span className="font-mono-num font-bold text-white">
                            {avgSelectedBeds}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => selectAllVisibleInTable(table.key, visibleRooms)}
                          className="min-h-[34px] px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-100 whitespace-nowrap"
                        >
                          {visibleRooms.length > 0 &&
                          visibleRooms.every((r) => selectedSet.has(r.id))
                            ? 'إلغاء تحديد الكل'
                            : 'تحديد الكل'}
                        </button>

                        {selectedRoomsList.length > 0 && table.target !== 'available' && (
                          <button
                            type="button"
                            onClick={() => {
                              onMoveRooms(selectedIds, 'available');
                              setSelectedRoomIdsByTable((prev) => ({
                                ...prev,
                                [table.key]: [],
                              }));
                              onNotify(
                                `تم إرجاع ${selectedRoomsList.length} غرفة إلى المتاح`,
                                'teal'
                              );
                            }}
                            className="min-h-[34px] px-3 rounded-lg bg-teal-600/25 border border-teal-500/40 text-teal-200 text-xs font-bold flex items-center gap-1 whitespace-nowrap"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                            <span>للمتاح</span>
                          </button>
                        )}

                        {selectedRoomsList.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {transferPickerTableKey === table.key ? (
                              <>
                                {companies.filter((c) => c.id !== table.companyId).length === 0 ? (
                                  <span className="text-xs text-amber-300 px-2">
                                    لا توجد شركات أخرى للنقل إليها
                                  </span>
                                ) : (
                                  companies
                                    .filter((c) => c.id !== table.companyId)
                                    .map((targetCompany) => (
                                      <button
                                        key={targetCompany.id}
                                        type="button"
                                        onClick={() => {
                                          onMoveRooms(
                                            selectedIds,
                                            'distributed',
                                            targetCompany.id
                                          );
                                          setSelectedRoomIdsByTable((prev) => ({
                                            ...prev,
                                            [table.key]: [],
                                          }));
                                          setTransferPickerTableKey(null);
                                          onNotify(
                                            `تم نقل ${selectedRoomsList.length} غرفة إلى "${targetCompany.name}"`,
                                            'sky'
                                          );
                                        }}
                                        className="min-h-[34px] px-3 rounded-lg bg-sky-600/25 hover:bg-sky-600/35 border border-sky-400/50 text-sky-200 text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-colors"
                                      >
                                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                                        <span>{targetCompany.name}</span>
                                      </button>
                                    ))
                                )}
                                <button
                                  type="button"
                                  onClick={() => setTransferPickerTableKey(null)}
                                  className="min-h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-300 text-xs font-semibold whitespace-nowrap"
                                >
                                  إلغاء
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setTransferPickerTableKey(table.key)}
                                  className="min-h-[34px] px-3 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-200 text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-colors"
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5" />
                                  <span>نقل</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    const added = onToggleRoomsKey(selectedIds);
                                    setSelectedRoomIdsByTable((prev) => ({
                                      ...prev,
                                      [table.key]: [],
                                    }));
                                    setTransferPickerTableKey(null);
                                    onNotify(
                                      added
                                        ? `تم تحديد ${selectedRoomsList.length} غرفة كغير متاحة 🔑`
                                        : `تم إلغاء حالة غير متاح 🔑 من ${selectedRoomsList.length} غرفة`,
                                      added ? 'red' : 'teal'
                                    );
                                  }}
                                  title="تحديد / إلغاء الغرف كغير متاحة 🔑"
                                  className="min-h-[34px] px-3 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-100 text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-colors"
                                >
                                  <span>🔑</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Collapsible Table Grid Body */}
                  {!isCollapsed && (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-center table-fixed">
                          <thead>
                            <tr className="bg-[#050808] border-b border-white/10">
                              {ROOM_TYPES.map((rt) => (
                                <th
                                  key={rt}
                                  className="py-3.5 px-2 border-l last:border-l-0 border-white/10"
                                >
                                  <div className="text-sm sm:text-base font-bold text-white">
                                    {ROOM_TYPE_LABELS[rt]}
                                  </div>
                                  <div className="font-mono-num text-xs sm:text-sm font-semibold text-slate-300 mt-0.5">
                                    ({grouped[rt].length})
                                  </div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10">
                            {Array.from({ length: maxRows }).map((_, rowIdx) => (
                              <tr key={rowIdx} className="bg-[#141D1C]">
                                {ROOM_TYPES.map((rt) => {
                                  const room = grouped[rt][rowIdx];
                                  if (!room) {
                                    return (
                                      <td
                                        key={rt}
                                        className="h-12 px-2 border-l last:border-l-0 border-white/10"
                                      />
                                    );
                                  }
                                  const checked = isSelecting && selectedSet.has(room.id);
                                  return (
                                    <td
                                      key={rt}
                                      className="p-0 border-l last:border-l-0 border-white/10"
                                    >
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (isSelecting) {
                                            toggleRoomSelection(table.key, room.id);
                                          } else {
                                            onOpenRoomModal(room);
                                          }
                                        }}
                                        className={`w-full h-12 px-2 flex items-center justify-center gap-1 font-mono-num text-base font-bold transition-colors ${
                                          checked
                                            ? 'bg-rose-500/30 text-rose-100 ring-1 ring-inset ring-rose-400'
                                            : room.hasKey
                                              ? 'bg-rose-500/20 text-rose-200 ring-1 ring-inset ring-rose-500/45 hover:bg-rose-500/25'
                                              : 'text-slate-100 hover:bg-white/[0.04]'
                                        }`}
                                      >
                                        {room.hasKey && (
                                          <span className="text-xs leading-none" title="غير متاح (مفتاح)">
                                            🔑
                                          </span>
                                        )}
                                        <span>{room.number}</span>
                                        {checked && (
                                          <Check className="w-3.5 h-3.5 text-rose-200 shrink-0" />
                                        )}
                                      </button>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Footer Pill Buttons matching Screenshot (صورة | سلة الحذف | طباعة) */}
                      <div className="p-4 bg-[#111817] border-t border-white/10 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleExportPng(table)}
                          disabled={exportingKey === `${table.key}_png`}
                          className="flex-1 min-h-[46px] px-4 rounded-full bg-[#182120] hover:bg-[#222E2C] border border-white/15 text-slate-100 text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                        >
                          <ImageIcon className="w-4 h-4 text-slate-300" />
                          <span>
                            {exportingKey === `${table.key}_png` ? 'جاري التصدير...' : 'صورة'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTableToClear(table)}
                          disabled={table.rooms.length === 0}
                          aria-label="إفراغ / حذف الجدول"
                          title="إفراغ / حذف الجدول"
                          className="min-h-[46px] px-5 rounded-full bg-[#182120] hover:bg-rose-500/15 border border-rose-400/35 disabled:opacity-40 disabled:pointer-events-none text-rose-400 flex items-center justify-center transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePrintTable(table)}
                          className="flex-1 min-h-[46px] px-4 rounded-full bg-[#182120] hover:bg-[#222E2C] border border-white/15 text-slate-100 text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                        >
                          <Printer className="w-4 h-4 text-slate-300" />
                          <span>طباعة</span>
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floor Filter & Available Rooms Modal (Floors 1 to 10) */}
      {floorModalTable && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 print:hidden"
          onClick={() => setFloorModalTableKey(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full sm:max-w-lg bg-[#121C1B] border border-white/10 rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-[#49B3A7]" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    الأدوار وفرز جدول "{floorModalTable.title}"
                  </h3>
                  <p className="text-xs text-slate-400">
                    اختر دوراً من 1 إلى 10 لفرز الجدول وعرض الغرف المتاحة فيه
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFloorModalTableKey(null)}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {/* All Floors Option */}
              <button
                type="button"
                onClick={() => {
                  setFloorFilters((prev) => ({ ...prev, [floorModalTable.key]: null }));
                  setFloorModalTableKey(null);
                }}
                className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl border flex items-center justify-between text-xs sm:text-sm font-bold transition-colors ${
                  (floorFilters[floorModalTable.key] ?? null) === null
                    ? 'bg-[#49B3A7]/20 border-[#49B3A7] text-white'
                    : 'bg-[#0B1211] border-white/10 text-slate-200 hover:border-white/25'
                }`}
              >
                <span>جميع الأدوار (الكل)</span>
                <span className="font-mono-num text-sm font-bold text-sky-300">
                  {allAvailableRooms.length}
                </span>
              </button>

              {/* Floors 1 to 10 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FLOORS.map((floorNum) => {
                  const availableOnFloor = allAvailableRooms.filter(
                    (r) => getRoomFloor(r.number) === floorNum
                  ).length;
                  const isSelected = floorFilters[floorModalTable.key] === floorNum;

                  return (
                    <button
                      key={floorNum}
                      type="button"
                      onClick={() => {
                        setFloorFilters((prev) => ({
                          ...prev,
                          [floorModalTable.key]: floorNum,
                        }));
                        setFloorModalTableKey(null);
                      }}
                      className={`min-h-[52px] px-3.5 py-2 rounded-xl border flex items-center justify-between transition-colors ${
                        isSelected
                          ? 'bg-[#49B3A7]/20 border-[#49B3A7] text-white'
                          : 'bg-[#0B1211] border-white/10 text-slate-200 hover:border-white/25'
                      }`}
                    >
                      <span className="text-sm font-bold">الدور {floorNum}</span>
                      <span className="font-mono-num text-sm font-bold text-sky-300">
                        {availableOnFloor}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Print Sheet (plain black & white: ONLY company/table name and room count, no key, no selection, no colors) */}
      {tableToPrint && (
        <section className="hidden print:block bg-white text-black p-4" dir="rtl">
          <div className="border border-black">
            {(() => {
              const activeFloor = floorFilters[tableToPrint.key] ?? null;
              const visibleRooms = getFilteredRoomsForTable(tableToPrint);
              const grouped = groupRoomsByType(
                visibleRooms,
                sortModes[tableToPrint.key] || 'asc'
              );
              const activeRoomTypes = ROOM_TYPES.filter((rt) => grouped[rt].length > 0);
              const maxRows = Math.max(1, ...activeRoomTypes.map((rt) => grouped[rt].length));

              return (
                <>
                  <div className="px-5 py-4 border-b border-black flex items-center justify-between text-black bg-white">
                    <h1 className="text-xl font-bold">
                      {tableToPrint.title}
                      {activeFloor !== null ? ` - الدور ${activeFloor}` : ''}
                    </h1>
                    <div className="text-lg font-bold font-mono-num">
                      {visibleRooms.length} غرفة
                    </div>
                  </div>

                  {activeRoomTypes.length === 0 ? (
                    <div className="py-10 px-4 text-center text-base font-bold text-black bg-white">
                      لا توجد غرف في هذا الجدول
                    </div>
                  ) : (
                    <table className="w-full border-collapse text-center bg-white text-black">
                      <thead>
                        <tr className="border-b border-black text-black text-base font-bold bg-white">
                          {activeRoomTypes.map((rt) => (
                            <th
                              key={rt}
                              style={{ width: `${100 / activeRoomTypes.length}%` }}
                              className="py-3 px-3 border-l last:border-l-0 border-black"
                            >
                              {ROOM_TYPE_LABELS[rt]} ({grouped[rt].length})
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: maxRows }).map((_, rowIdx) => (
                          <tr key={rowIdx} className="border-b last:border-b-0 border-black bg-white">
                            {activeRoomTypes.map((rt) => {
                              const item = grouped[rt][rowIdx];
                              return (
                                <td
                                  key={rt}
                                  className="py-2.5 px-3 border-l last:border-l-0 border-black font-mono-num text-base font-bold text-black bg-white"
                                >
                                  {item ? item.number : ''}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </>
              );
            })()}
          </div>
        </section>
      )}

      <ConfirmModal
        isOpen={Boolean(tableToClear)}
        title={`إفراغ جدول "${tableToClear?.title ?? ''}"`}
        description={tableToClear?.clearDescription ?? ''}
        confirmLabel="تأكيد الإفراغ"
        onConfirm={() => {
          if (tableToClear) {
            onClearTable(tableToClear.target);
            onNotify(`تم إفراغ جدول "${tableToClear.title}"`, 'amber');
          }
        }}
        onCancel={() => setTableToClear(null)}
      />
    </div>
  );
}
