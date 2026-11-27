import { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DistributionTab } from './components/DistributionTab';
import { LoginScreen } from './components/LoginScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RoomActionModal } from './components/RoomActionModal';
import { RoomsTab } from './components/RoomsTab';
import { SettingsTab } from './components/SettingsTab';
import { TablesTab } from './components/TablesTab';
import { TopBar } from './components/TopBar';
import { useAuth } from './hooks/useAuth';
import { useHotelStore } from './hooks/useHotelStore';
import type { RoomItem, TabId, ToastMessage } from './types/hotel';
import { generateId } from './utils/roomHelpers';

const ACTIVE_TAB_KEY = 'sebal_active_tab_v1';

function loadSavedTab(): TabId {
  try {
    const saved = localStorage.getItem(ACTIVE_TAB_KEY);
    if (
      saved === 'rooms' ||
      saved === 'distribution' ||
      saved === 'tables' ||
      saved === 'settings'
    ) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'rooms';
}

export default function App() {
  const {
    isAuthenticated,
    isGuest,
    username,
    sessionToken,
    needsServerReauth,
    markServerAuthRequired,
    login,
    loginAsGuest,
    logout,
  } = useAuth();

  const {
    state,
    history,
    undoAction,
    setVaultCount,
    clearVault,
    addRooms,
    addBatchExtractedRooms,
    updateRoom,
    deleteRoom,
    moveRooms,
    toggleRoomsKey,
    addCompany,
    renameCompany,
    deleteCompany,
    deleteCompanyPermanently,
    clearTable,
    resetDistributions,
    resetAvailable,
    resetDeparted,
    resetAll,
    setOperatorName,
    importJsonBackup,
  } = useHotelStore({
    isAuthenticated,
    isGuest,
    sessionToken,
    onServerAuthRequired: markServerAuthRequired,
  });

  const [activeTab, setActiveTab] = useState<TabId>(() => loadSavedTab());
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_TAB_KEY, activeTab);
    } catch {
      // ignore
    }
  }, [activeTab]);

  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'teal') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const notifyGuestBlocked = useCallback(() => {
    notify('وضع الضيف للمشاهدة فقط — سجّل الدخول للتعديل.', 'amber');
  }, [notify]);

  const availableCount = useMemo(
    () => state.rooms.filter((r) => r.status === 'available').length,
    [state.rooms]
  );

  const departedCount = useMemo(
    () => state.rooms.filter((r) => r.status === 'departed').length,
    [state.rooms]
  );

  const selectedRoom: RoomItem | null = useMemo(
    () => state.rooms.find((r) => r.id === selectedRoomId) || null,
    [state.rooms, selectedRoomId]
  );

  const toastToneClasses: Record<ToastMessage['tone'], string> = {
    teal: 'bg-[#121C1B] border-teal-500/50 text-teal-200',
    sky: 'bg-[#121C1B] border-sky-500/50 text-sky-200',
    amber: 'bg-[#121C1B] border-amber-500/50 text-amber-200',
    red: 'bg-[#121C1B] border-rose-500/50 text-rose-200',
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={login} onGuestLogin={loginAsGuest} />;
  }

  return (
    <div className="min-h-screen bg-[#0B1211] text-slate-100 flex flex-col print:bg-white print:text-slate-900">
      <div className="print:hidden">
        <TopBar
          activeTab={activeTab}
          availableCount={availableCount}
          notReadyCount={departedCount}
          history={history}
          isGuest={isGuest}
          username={username}
          onLogout={logout}
          onUndo={(entryId) => {
            if (isGuest) {
              notifyGuestBlocked();
              return;
            }
            const label = undoAction(entryId);
            if (label) {
              notify(`تم التراجع عن: ${label}`, 'teal');
            }
          }}
          onNavigate={setActiveTab}
        />
        <OfflineIndicator />
        {isGuest && (
          <div className="bg-sky-500/10 border-b border-sky-500/25 px-4 py-1.5 text-xs text-sky-200 flex items-center justify-center gap-3">
            <span>وضع الضيف (مشاهدة فقط — التعديلات معطلة)</span>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-2.5 py-0.5 rounded-md bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold"
            >
              تسجيل الدخول
            </button>
          </div>
        )}
        {!isGuest && needsServerReauth && (
          <div className="bg-amber-500/15 border-b border-amber-500/35 px-4 py-1.5 text-xs text-amber-200 flex items-center justify-center gap-3">
            <span>أعد تسجيل الدخول لتفعيل المزامنة الفورية بين الأجهزة</span>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-2.5 py-0.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#0B1211] text-[11px] font-bold"
            >
              تأكيد الدخول
            </button>
          </div>
        )}
      </div>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 print:p-0 print:max-w-none">
        {activeTab === 'rooms' && (
          <RoomsTab
            vault={state.vault}
            rooms={state.rooms}
            sessionToken={sessionToken}
            isGuest={isGuest}
            onSetVaultCount={(d, c) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setVaultCount(d, c);
            }}
            onClearVault={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearVault();
            }}
            onAddRooms={(nums, type, status) => {
              if (isGuest) {
                notifyGuestBlocked();
                return { addedCount: 0, skippedNumbers: [] };
              }
              return addRooms(nums, type, status);
            }}
            onAddBatchExtractedRooms={(entries, status, cid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return { addedCount: 0, skippedNumbers: [] };
              }
              return addBatchExtractedRooms(entries, status, cid);
            }}
            onNotify={notify}
          />
        )}

        {activeTab === 'distribution' && (
          <DistributionTab
            rooms={state.rooms}
            companies={state.companies}
            onAddCompany={(name) => {
              if (isGuest) {
                notifyGuestBlocked();
                return null;
              }
              return addCompany(name);
            }}
            onRenameCompany={(cid, name) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              renameCompany(cid, name);
            }}
            onDeleteCompany={(cid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteCompany(cid);
            }}
            onMoveRooms={(ids, status, cid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              moveRooms(ids, status, cid);
            }}
            onDeleteRoom={(rid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteRoom(rid);
            }}
            onOpenRoomModal={(room) => setSelectedRoomId(room.id)}
            onNotify={notify}
          />
        )}

        {activeTab === 'tables' && (
          <TablesTab
            rooms={state.rooms}
            companies={state.companies}
            operatorName={state.settings.operatorName}
            onOpenRoomModal={(room) => setSelectedRoomId(room.id)}
            onClearTable={(target) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearTable(target);
            }}
            onDeleteCompany={(cid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteCompany(cid);
            }}
            onDeleteCompanyPermanently={(cid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteCompanyPermanently(cid);
            }}
            onMoveRooms={(ids, status, cid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              moveRooms(ids, status, cid);
            }}
            onToggleRoomsKey={(ids) => {
              if (isGuest) {
                notifyGuestBlocked();
                return false;
              }
              return toggleRoomsKey(ids);
            }}
            onNotify={notify}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            state={state}
            sessionToken={sessionToken}
            isGuest={isGuest}
            authUsername={username}
            onLogout={logout}
            onSetOperatorName={(name) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setOperatorName(name);
            }}
            onResetDistributions={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              resetDistributions();
            }}
            onResetAvailable={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              resetAvailable();
            }}
            onResetDeparted={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              resetDeparted();
            }}
            onResetAll={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              resetAll();
            }}
            onImportBackup={(raw) => {
              if (isGuest) {
                notifyGuestBlocked();
                return { ok: false, error: 'وضع الضيف للمشاهدة فقط.' };
              }
              return importJsonBackup(raw);
            }}
            onAddCompany={(name) => {
              if (isGuest) {
                notifyGuestBlocked();
                return null;
              }
              return addCompany(name);
            }}
            onAddBatchExtractedRooms={(entries, status, cid) => {
              if (isGuest) {
                notifyGuestBlocked();
                return { addedCount: 0, skippedNumbers: [] };
              }
              return addBatchExtractedRooms(entries, status, cid);
            }}
            onNotify={notify}
          />
        )}
      </main>

      {/* Non-intrusive Toast Feedback */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 left-4 right-4 sm:left-6 sm:right-auto sm:w-96 z-40 flex flex-col gap-2 pointer-events-none print:hidden"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 rounded-xl border shadow-xl text-xs font-semibold backdrop-blur-md ${toastToneClasses[toast.tone]}`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}

      <div className="print:hidden">
        <BottomNav activeTab={activeTab} onSelect={setActiveTab} />
      </div>

      <RoomActionModal
        room={selectedRoom}
        companies={state.companies}
        onClose={() => setSelectedRoomId(null)}
        onUpdate={(roomId, patch) => {
          if (isGuest) {
            notifyGuestBlocked();
            return { ok: false, error: 'وضع الضيف للمشاهدة فقط.' };
          }
          return updateRoom(roomId, patch);
        }}
        onDelete={(roomId) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          deleteRoom(roomId);
        }}
        onNotify={notify}
      />
    </div>
  );
}
