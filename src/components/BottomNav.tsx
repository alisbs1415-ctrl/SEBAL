import { BedDouble, Building2, Settings, Table2 } from 'lucide-react';
import type { TabId } from '../types/hotel';

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof BedDouble }> = [
  { id: 'rooms', label: 'الغرف', icon: BedDouble },
  { id: 'distribution', label: 'التوزيع', icon: Building2 },
  { id: 'tables', label: 'الجداول', icon: Table2 },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-0 inset-x-0 z-40 h-16 bg-[#0B1211]/85 backdrop-blur-xl border-t border-white/10"
    >
      <div className="max-w-3xl mx-auto h-full grid grid-cols-4 items-center px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-teal-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div
                className={`px-3 py-1 rounded-lg transition-colors ${
                  isActive ? 'bg-teal-500/15' : 'bg-transparent'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.8} />
              </div>
              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
