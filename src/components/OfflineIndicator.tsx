import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-amber-500/15 border-b border-amber-500/35 text-amber-200 px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 print:hidden"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span>
        وضع عدم الاتصال — يمكنك إدارة الغرف والجداول والخزنة بالكامل وتُحفظ بياناتك محلياً على الجهاز
      </span>
    </div>
  );
}
