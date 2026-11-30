import { Laptop, Smartphone } from 'lucide-react';
import type { LayoutMode } from '../types/hotel';

interface LayoutModeSwitcherProps {
  layoutMode: LayoutMode;
  onChange: (mode: LayoutMode) => void;
  variant?: 'mobile' | 'laptop';
}

export function LayoutModeSwitcher({
  layoutMode,
  onChange,
  variant = 'mobile',
}: LayoutModeSwitcherProps) {
  const isLaptop = variant === 'laptop';

  return (
    <div
      role="group"
      aria-label="تبديل تصميم العرض بين الجوال واللابتوب"
      className={`inline-flex items-center p-0.5 rounded-lg border shrink-0 ${
        isLaptop
          ? 'bg-[#0F161E] border-white/15'
          : 'bg-[#121C1B] border-white/10'
      }`}
    >
      <button
        type="button"
        onClick={() => onChange('mobile')}
        aria-pressed={layoutMode === 'mobile'}
        title="تصميم الجوال"
        className={`min-h-[34px] px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
          layoutMode === 'mobile'
            ? 'bg-teal-600 text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" />
        <span>جوال</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('laptop')}
        aria-pressed={layoutMode === 'laptop'}
        title="تصميم اللابتوب"
        className={`min-h-[34px] px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
          layoutMode === 'laptop'
            ? 'bg-teal-600 text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Laptop className="w-3.5 h-3.5 shrink-0" />
        <span>لابتوب</span>
      </button>
    </div>
  );
}
