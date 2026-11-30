import { Fragment } from 'react';
import { Printer } from 'lucide-react';

export type CroquisMode = 'hajj' | 'umrah';

interface HotelCroquisSheetProps {
  mode: CroquisMode;
  onModeChange: (mode: CroquisMode) => void;
  onPrint?: () => void;
}

const FLOORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const ROOM_INDICES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;

// Exact capacities from right (x01) to left (x16) matching the two reference sheets
const HAJJ_CAPACITIES = [7, 5, 5, 5, 5, 5, 3, 6, 6, 3, 5, 5, 6, 6, 5, 7] as const; // Sum = 84
const UMRAH_CAPACITIES = [6, 4, 4, 4, 4, 4, 3, 5, 5, 3, 4, 4, 5, 5, 4, 6] as const; // Sum = 70

const UMRAH_COL_LETTERS = [
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
] as const;

function getRoomNumber(floor: number, idx: number): string {
  return `${floor}${String(idx).padStart(2, '0')}`;
}

export function HotelCroquisSheet({
  mode,
  onModeChange,
  onPrint,
}: HotelCroquisSheetProps) {
  const isHajj = mode === 'hajj';
  const bedsPerFloor = isHajj ? 84 : 70;
  const totalBeds = bedsPerFloor * FLOORS.length;

  return (
    <div className="space-y-3.5">
      {/* Sub-option Switcher: كروكي الحج | كروكي العمرة */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => onModeChange('hajj')}
          aria-pressed={isHajj}
          className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border text-sm sm:text-base font-bold transition-colors shadow-sm ${
            isHajj
              ? 'border-[#4BB5A9]/80 bg-[#122422] text-white'
              : 'border-white/10 bg-[#141918] text-slate-300 hover:border-[#4BB5A9]/40 hover:text-white'
          }`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isHajj ? 'bg-[#4BB5A9]' : 'bg-slate-600'
            }`}
            aria-hidden="true"
          />
          <span>كروكي الحج</span>
        </button>

        <button
          type="button"
          onClick={() => onModeChange('umrah')}
          aria-pressed={!isHajj}
          className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl border text-sm sm:text-base font-bold transition-colors shadow-sm ${
            !isHajj
              ? 'border-amber-400/80 bg-[#2B1E11] text-amber-200'
              : 'border-white/10 bg-[#141918] text-slate-300 hover:border-amber-400/40 hover:text-white'
          }`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              !isHajj ? 'bg-[#F3B773]' : 'bg-slate-600'
            }`}
            aria-hidden="true"
          />
          <span>كروكي العمرة</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="rounded-2xl border border-white/10 bg-[#141918] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span className={isHajj ? 'text-[#4BB5A9]' : 'text-amber-300'}>
          {isHajj ? 'كروكي الحج — فندق سبال بلس' : 'كروكي العمرة — فندق سبال بلس'}
        </span>
        <div className="flex flex-wrap items-center gap-3 text-slate-300">
          <span>
            الأدوار: <span className="font-mono-num text-white">10</span>
          </span>
          <span className="text-slate-600">·</span>
          <span>
            الغرف: <span className="font-mono-num text-white">160</span>
          </span>
          <span className="text-slate-600">·</span>
          <span>
            الأسرة بالدور:{' '}
            <span className="font-mono-num text-[#4BB5A9]">{bedsPerFloor}</span>
          </span>
          <span className="text-slate-600">·</span>
          <span>
            إجمالي الأسرة:{' '}
            <span className="font-mono-num text-[#4BB5A9]">{totalBeds}</span>
          </span>
        </div>
      </div>

      {/* Faithful Croquis Table */}
      <div className="rounded-2xl overflow-hidden border border-white/15 bg-white p-2 sm:p-3">
        <div className="overflow-x-auto">
          {isHajj ? (
            <HajjCroquisTable />
          ) : (
            <UmrahCroquisTable />
          )}
        </div>
      </div>

      {/* Direct Print Action */}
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
        className="w-full min-h-[48px] px-5 py-3 rounded-full bg-sky-600/20 hover:bg-sky-600/30 border border-sky-400/45 text-sky-200 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
      >
        <Printer className="w-4 h-4 text-sky-300" />
        <span>طباعة مباشرة</span>
      </button>
    </div>
  );
}

function HajjCroquisTable({ compact = false }: { compact?: boolean }) {
  const cellPad = compact
    ? 'py-1 px-0.5 text-[11px] leading-tight'
    : 'py-1.5 px-1 text-xs sm:text-[13px]';
  const headerText = compact ? 'text-xs' : 'text-xs sm:text-sm';

  return (
    <table
      dir="rtl"
      data-croquis-table="true"
      className={`w-full ${
        compact ? '' : 'min-w-[820px]'
      } border-collapse text-center font-bold text-black table-fixed bg-white`}
    >
      <colgroup>
        <col className="w-[6.5%]" />
        {ROOM_INDICES.map((idx) => (
          <col key={`hajj-col-${idx}`} className="w-[5.4%]" />
        ))}
        <col className="w-[7.1%]" />
      </colgroup>
      <thead>
        <tr className={`bg-[#E2E4E8] text-black ${headerText}`}>
          <th className="border border-black py-1.5 px-1 font-extrabold">FLOOR</th>
          <th colSpan={16} className="border border-black py-1.5 px-2 text-base sm:text-lg font-extrabold tracking-wide">
            فندق سبال بلس
          </th>
          <th className="border border-black py-1.5 px-1 font-extrabold">عدد الاسرة</th>
        </tr>
      </thead>
      <tbody>
        {FLOORS.map((floor) => (
          <Fragment key={`hajj-f-${floor}`}>
            <tr>
              <td
                rowSpan={2}
                className={`border border-black bg-[#EAECEF] font-mono-num font-extrabold align-middle ${cellPad}`}
              >
                F{floor}
              </td>
              {ROOM_INDICES.map((idx) => (
                <td
                  key={`hajj-rn-${floor}-${idx}`}
                  className={`border border-black bg-white font-mono-num font-extrabold ${cellPad}`}
                >
                  {getRoomNumber(floor, idx)}
                </td>
              ))}
              <td className={`border border-black bg-[#EAECEF] ${cellPad}`}>{'\u00A0'}</td>
            </tr>
            <tr>
              {HAJJ_CAPACITIES.map((cap, i) => (
                <td
                  key={`hajj-cap-${floor}-${i}`}
                  className={`border border-black bg-white font-mono-num font-bold ${cellPad}`}
                >
                  {cap}
                </td>
              ))}
              <td className={`border border-black bg-[#EAECEF] font-mono-num font-extrabold ${cellPad}`}>
                84
              </td>
            </tr>
          </Fragment>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={17} className="border-0 bg-white" />
          <td
            className={`border border-black bg-[#E2E4E8] font-mono-num font-extrabold text-black ${cellPad}`}
          >
            840
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

function UmrahCroquisTable({ compact = false }: { compact?: boolean }) {
  const cellPad = compact
    ? 'py-1 px-0.5 text-[11px] leading-tight'
    : 'py-1 px-1 text-xs sm:text-[13px]';
  return (
    <table
      dir="rtl"
      data-croquis-table="true"
      className={`w-full ${
        compact ? '' : 'min-w-[760px]'
      } border-collapse text-center font-bold text-black table-fixed border border-black`}
    >
      <thead>
        <tr className="bg-[#DF9546] text-black text-[11px]">
          <th className="border border-black py-1.5 px-1 w-[5.5%]">A</th>
          {UMRAH_COL_LETTERS.map((letter) => (
            <th key={letter} className="border border-black py-1.5 px-0.5">
              {letter}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {FLOORS.map((floor) => (
          <Fragment key={`umrah-f-${floor}`}>
            <tr>
              <td className={`border border-black bg-[#F5C68C] font-mono-num ${cellPad}`}>
                F{floor}
              </td>
              {ROOM_INDICES.map((idx) => (
                <td
                  key={`umrah-rn-${floor}-${idx}`}
                  className={`border border-black bg-[#F7CC95] font-mono-num ${cellPad}`}
                >
                  {getRoomNumber(floor, idx)}
                </td>
              ))}
            </tr>
            <tr>
              <td className={`border border-black bg-[#F5C68C] ${cellPad}`}>{'\u00A0'}</td>
              {UMRAH_CAPACITIES.map((cap, i) => (
                <td
                  key={`umrah-cap-${floor}-${i}`}
                  className={`border border-black bg-[#F7CC95] font-mono-num ${cellPad}`}
                >
                  {cap}
                </td>
              ))}
            </tr>
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}

export function HotelCroquisPrintSheet({ mode }: { mode: CroquisMode }) {
  const isHajj = mode === 'hajj';
  return (
    <div dir="rtl" className="croquis-print-page w-full bg-white text-black p-1">
      {!isHajj && (
        <div className="flex items-center justify-between mb-2 px-1">
          <h1 className="text-base font-bold">كروكي العمرة — فندق سبال بلس</h1>
          <span className="text-xs font-bold font-mono-num">
            160 غرفة · 70 سرير/دور · 700 سرير
          </span>
        </div>
      )}
      {isHajj ? <HajjCroquisTable compact /> : <UmrahCroquisTable compact />}
    </div>
  );
}
