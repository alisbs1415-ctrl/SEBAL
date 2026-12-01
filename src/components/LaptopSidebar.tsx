import {
  Award,
  Building2,
  CalendarDays,
  ClipboardList,
  Landmark,
  Lock,
  Map,
  Settings,
  ShieldCheck,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import type { FinanceTab, TabId } from '../types/hotel';
import { SEBAL_LOGO_URL } from '../utils/roomHelpers';

interface LaptopSidebarProps {
  activeTab: TabId;
  activeFinanceTab: FinanceTab;
  isManagerUnlocked?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectFinanceTab: (tab: FinanceTab) => void;
  onSelectTab: (tab: TabId) => void;
}

export function LaptopSidebar({
  activeTab,
  activeFinanceTab,
  isManagerUnlocked = false,
  mobileOpen,
  onCloseMobile,
  onSelectFinanceTab,
  onSelectTab,
}: LaptopSidebarProps) {
  const navItems: Array<{
    id: string;
    label: string;
    icon: typeof Landmark;
    isActive: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'accounts',
      label: 'جرد الخزنة و اضافة غرف',
      icon: Landmark,
      isActive: activeTab === 'rooms' && activeFinanceTab === 'accounts',
      onClick: () => {
        onSelectFinanceTab('accounts');
        onSelectTab('rooms');
        onCloseMobile();
      },
    },
    {
      id: 'distribution',
      label: 'التوزيع والشركات',
      icon: Building2,
      isActive: activeTab === 'distribution',
      onClick: () => {
        onSelectTab('distribution');
        onCloseMobile();
      },
    },
    {
      id: 'tables',
      label: 'الجداول والتقارير',
      icon: Table2,
      isActive: activeTab === 'tables',
      onClick: () => {
        onSelectTab('tables');
        onCloseMobile();
      },
    },
    {
      id: 'manager',
      label: 'خاص المدير',
      icon: isManagerUnlocked ? ShieldCheck : Lock,
      isActive: activeTab === 'rooms' && activeFinanceTab === 'manager' && isManagerUnlocked,
      onClick: () => {
        onSelectFinanceTab('manager');
        onCloseMobile();
      },
    },
    {
      id: 'leave',
      label: 'طلب إجازة',
      icon: CalendarDays,
      isActive: activeTab === 'rooms' && activeFinanceTab === 'leave',
      onClick: () => {
        onSelectFinanceTab('leave');
        onSelectTab('rooms');
        onCloseMobile();
      },
    },
    {
      id: 'certificates',
      label: 'الشهادات والتصاريح',
      icon: Award,
      isActive: activeTab === 'rooms' && activeFinanceTab === 'certificates',
      onClick: () => {
        onSelectFinanceTab('certificates');
        onSelectTab('rooms');
        onCloseMobile();
      },
    },
    {
      id: 'croquis',
      label: 'كروكي الفندق',
      icon: Map,
      isActive: activeTab === 'rooms' && activeFinanceTab === 'croquis',
      onClick: () => {
        onSelectFinanceTab('croquis');
        onSelectTab('rooms');
        onCloseMobile();
      },
    },
    {
      id: 'custody',
      label: 'نموذج استلام عهدة',
      icon: ClipboardList,
      isActive: activeTab === 'rooms' && activeFinanceTab === 'custody',
      onClick: () => {
        onSelectFinanceTab('custody');
        onSelectTab('rooms');
        onCloseMobile();
      },
    },
    {
      id: 'settings',
      label: 'الإعدادات',
      icon: Settings,
      isActive: activeTab === 'settings',
      onClick: () => {
        onSelectTab('settings');
        onCloseMobile();
      },
    },
  ];

  const sidebarContent = (
    <aside
      aria-label="القائمة الرئيسية"
      className="w-60 h-full bg-[#141D26] border-l border-white/10 flex flex-col justify-between select-none"
    >
      <div>
        {/* Brand Header */}
        <div className="h-14 px-4 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={SEBAL_LOGO_URL}
              alt="شعار فندق سبال بلس"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg bg-white p-0.5 object-contain shrink-0"
            />
            <span className="text-sm font-bold text-white truncate whitespace-nowrap">
              فندق سبال بلس
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            aria-label="إغلاق القائمة"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 transition-colors whitespace-nowrap ${
                  item.isActive
                    ? 'bg-gradient-to-l from-[#1BA890] to-[#148B79] text-white shadow-md shadow-teal-950/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    item.isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Gemini Assistant Button */}
      <div className="p-3 border-t border-white/10">
        <a
          href="https://gemini.google.com/app?hl=ar&pli=1"
          target={typeof window !== 'undefined' && window.self !== window.top ? '_blank' : '_self'}
          rel="noopener noreferrer"
          title="فتح Gemini مباشر وتسجيل الدخول بحساب Google"
          className="w-full min-h-[52px] px-3.5 py-2.5 rounded-xl border border-indigo-400/50 bg-[#182034] hover:bg-indigo-500/20 text-indigo-200 flex flex-col items-center justify-center gap-0.5 transition-colors shadow-sm"
        >
          <span className="text-xs font-bold leading-tight whitespace-nowrap">
            مساعد الذكاء الاصطناعي
          </span>
          <span className="text-xs font-bold inline-flex items-center gap-1 text-indigo-300">
            <span>Gemini</span>
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
          </span>
        </a>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </div>

      {/* Drawer Sidebar for narrower viewports in Laptop mode */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm"
          onClick={onCloseMobile}
        >
          <div className="h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
