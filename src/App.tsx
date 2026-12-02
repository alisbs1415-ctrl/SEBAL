import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DistributionTab } from './components/DistributionTab';
import type { CroquisMode } from './components/HotelCroquisSheet';
import { LaptopHeader } from './components/LaptopHeader';
import { LaptopSidebar } from './components/LaptopSidebar';
import { LoginScreen } from './components/LoginScreen';
import { ManagerPinModal } from './components/ManagerPinModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RoomActionModal } from './components/RoomActionModal';
import { RoomsTab } from './components/RoomsTab';
import { SettingsDeletedArchiveModal } from './components/SettingsDeletedArchiveModal';
import { SettingsTab } from './components/SettingsTab';
import { SettingsTemplatesModal } from './components/SettingsTemplatesModal';
import { TablesTab } from './components/TablesTab';
import { TopBar } from './components/TopBar';
import { useAuth } from './hooks/useAuth';
import { useHotelStore } from './hooks/useHotelStore';
import type {
  FinanceTab,
  LayoutMode,
  ManagerSubTab,
  RoomItem,
  TabId,
  ToastMessage,
} from './types/hotel';
import {
  createEmptyFingerprintDeclaration,
  generateId,
  isRoomUnavailable,
} from './utils/roomHelpers';

const ACTIVE_TAB_KEY = 'sebal_active_tab_v1';
const THEME_STORAGE_KEY = 'sebal_theme_v1';
const LAYOUT_MODE_KEY = 'sebal_layout_mode_v1';

export type AppTheme = 'dark' | 'light';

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

function loadSavedTheme(): AppTheme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function loadSavedLayoutMode(): LayoutMode {
  try {
    return localStorage.getItem(LAYOUT_MODE_KEY) === 'laptop' ? 'laptop' : 'mobile';
  } catch {
    return 'mobile';
  }
}

export default function App() {
  const {
    isAuthenticated,
    isGuest,
    username,
    sessionToken,
    updateReauthNotice,
    vaultStaffNames,
    fetchVaultStaffNames,
    verifyManagerPin,
    verifyTemplatesPin,
    verifyVaultPassword,
    login,
    loginAsGuest,
    logout,
  } = useAuth();

  const syncNotifyRef = useRef<((text: string, tone?: ToastMessage['tone']) => void) | null>(null);
  const shownPermissionErrorRef = useRef(false);

  const handleSyncError = useCallback((code: string, message: string) => {
    if (code === 'PERMISSION_DENIED') {
      if (shownPermissionErrorRef.current) return;
      shownPermissionErrorRef.current = true;
      syncNotifyRef.current?.(message, 'red');
    }
  }, []);

  const {
    state,
    history,
    deletedManagerRecords,
    undoAction,
    deleteHistoryEntry,
    clearHistory,
    setAccountsRiyalCount,
    setAccountsDollarCount,
    updateAccountsSheet,
    clearAccountsSheet,
    updateLeaveRequest,
    clearLeaveRequest,
    updatePurchaseOrder,
    updatePurchaseOrderRow,
    addPurchaseOrderRow,
    removePurchaseOrderRow,
    clearPurchaseOrder,
    updateWorkCommencement,
    clearWorkCommencement,
    updateWorkCompletion,
    clearWorkCompletion,
    updateSalaryDeduction,
    clearSalaryDeduction,
    updateFinalSettlement,
    clearFinalSettlement,
    updateEmployeeProfile,
    clearEmployeeProfile,
    updateDisbursementApproval,
    clearDisbursementApproval,
    updateWorkerTermination,
    clearWorkerTermination,
    updateFingerprintDeclaration,
    clearFingerprintDeclaration,
    updateCustodyReceipt,
    updateCustodyReceiptRow,
    addCustodyReceiptRow,
    removeCustodyReceiptRow,
    clearCustodyReceipt,
    saveManagerRecord,
    loadManagerRecord,
    deleteManagerRecord,
    restoreDeletedManagerRecord,
    purgeDeletedManagerRecord,
    clearDeletedManagerRecords,
    saveAccountsRecord,
    loadAccountsRecord,
    deleteAccountsRecord,
    saveLeaveRecord,
    loadLeaveRecord,
    deleteLeaveRecord,
    saveCustodyRecord,
    loadCustodyRecord,
    deleteCustodyRecord,
    restoreDeletedArchiveItem,
    purgeDeletedArchiveItem,
    clearDeletedArchive,
    addRooms,
    addBatchExtractedRooms,
    updateRoom,
    deleteRoom,
    moveRooms,
    toggleRoomsKey,
    setRoomsUnavailable,
    addCompany,
    renameCompany,
    deleteCompany,
    deleteCompanyPermanently,
    clearTable,
    resetDistributions,
    resetAvailable,
    resetDeparted,
    resetAll,
    setTemplateImage,
    applyTemplateHistoryEntry,
    deleteTemplateHistoryEntry,
    clearTemplateHistory,
    addCertificatePermit,
    renameCertificatePermit,
    deleteCertificatePermit,
    importJsonBackup,
  } = useHotelStore({
    isAuthenticated,
    isGuest,
    sessionToken,
    onSyncError: handleSyncError,
  });

  const [activeTab, setActiveTab] = useState<TabId>(() => loadSavedTab());
  const [activeFinanceTab, setActiveFinanceTab] = useState<FinanceTab>('accounts');
  const [isManagerUnlocked, setIsManagerUnlocked] = useState(false);
  const [pinModalPurpose, setPinModalPurpose] = useState<
    | 'manager_tab'
    | 'settings_deleted_archive'
    | 'settings_templates'
    | 'settings_manager_templates'
    | null
  >(null);
  const [settingsDeletedArchiveOpen, setSettingsDeletedArchiveOpen] = useState(false);
  const [settingsTemplatesOpen, setSettingsTemplatesOpen] = useState(false);
  const [settingsManagerTemplatesOpen, setSettingsManagerTemplatesOpen] = useState(false);
  const [managerSubTab, setManagerSubTab] = useState<ManagerSubTab>('purchase');
  const [croquisMode, setCroquisMode] = useState<CroquisMode>('hajj');
  const [theme, setTheme] = useState<AppTheme>(() => loadSavedTheme());
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(() => loadSavedLayoutMode());
  const [laptopSidebarOpen, setLaptopSidebarOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsManagerUnlocked(false);
      setPinModalPurpose(null);
      setSettingsDeletedArchiveOpen(false);
      setSettingsTemplatesOpen(false);
      setSettingsManagerTemplatesOpen(false);
      setActiveFinanceTab((prev) => (prev === 'manager' ? 'accounts' : prev));
    }
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_TAB_KEY, activeTab);
    } catch {
      // ignore
    }
  }, [activeTab]);

  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_MODE_KEY, layoutMode);
    } catch {
      // ignore
    }
  }, [layoutMode]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    root.style.colorScheme = theme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? '#F3F6F5' : '#0B1211');
    }
  }, [theme]);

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
  syncNotifyRef.current = notify;

  const notifyGuestBlocked = useCallback(() => {
    notify('وضع الضيف للمشاهدة فقط — سجّل الدخول للتعديل.', 'amber');
  }, [notify]);

  const handleSelectFinanceTab = useCallback(
    (tab: FinanceTab) => {
      if (tab === 'manager' && !isManagerUnlocked) {
        setPinModalPurpose('manager_tab');
        return;
      }
      setActiveFinanceTab(tab);
      setActiveTab('rooms');
    },
    [isManagerUnlocked]
  );

  const availableCount = useMemo(
    () => state.rooms.filter((r) => r.status === 'available').length,
    [state.rooms]
  );

  const departedCount = useMemo(
    () => state.rooms.filter((r) => isRoomUnavailable(r)).length,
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
    return (
      <LoginScreen
        onLogin={login}
        onGuestLogin={loginAsGuest}
        updateNotice={updateReauthNotice}
      />
    );
  }

  const isLaptop = layoutMode === 'laptop';

  const handleUndoAction = (entryId?: string) => {
    if (isGuest) {
      notifyGuestBlocked();
      return;
    }
    const label = undoAction(entryId);
    if (label) {
      notify(`تم التراجع عن: ${label}`, 'teal');
    }
  };

  const handleDeleteHistory = (entryId: string) => {
    if (isGuest) {
      notifyGuestBlocked();
      return;
    }
    deleteHistoryEntry(entryId);
  };

  const handleClearHistoryAll = () => {
    if (isGuest) {
      notifyGuestBlocked();
      return;
    }
    clearHistory();
    notify('تم مسح السجل بالكامل.', 'amber');
  };

  return (
    <div
      className={`min-h-screen text-slate-100 flex print:min-h-0 print:block print:bg-white print:text-black ${
        isLaptop ? 'bg-[#0F161E] flex-row' : 'bg-[#0B1211] flex-col'
      }`}
    >
      {isLaptop && (
        <div className="print:hidden shrink-0">
          <LaptopSidebar
            activeTab={activeTab}
            activeFinanceTab={activeFinanceTab}
            isManagerUnlocked={isManagerUnlocked}
            mobileOpen={laptopSidebarOpen}
            onCloseMobile={() => setLaptopSidebarOpen(false)}
            onSelectFinanceTab={handleSelectFinanceTab}
            onSelectTab={setActiveTab}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col print:block print:flex-none print:m-0 print:p-0">
        <div className="print:hidden">
          {isLaptop ? (
            <LaptopHeader
              layoutMode={layoutMode}
              availableCount={availableCount}
              notReadyCount={departedCount}
              rooms={state.rooms}
              companies={state.companies}
              history={history}
              isGuest={isGuest}
              username={username}
              onOpenSidebar={() => setLaptopSidebarOpen(true)}
              onChangeLayoutMode={setLayoutMode}
              onLogout={logout}
              onUndo={handleUndoAction}
              onDeleteHistoryEntry={handleDeleteHistory}
              onClearHistory={handleClearHistoryAll}
              onNavigate={setActiveTab}
              onOpenRoomModal={(room) => setSelectedRoomId(room.id)}
            />
          ) : (
            <TopBar
              activeTab={activeTab}
              layoutMode={layoutMode}
              availableCount={availableCount}
              notReadyCount={departedCount}
              history={history}
              isGuest={isGuest}
              username={username}
              onChangeLayoutMode={setLayoutMode}
              onLogout={logout}
              onUndo={handleUndoAction}
              onDeleteHistoryEntry={handleDeleteHistory}
              onClearHistory={handleClearHistoryAll}
              onNavigate={setActiveTab}
            />
          )}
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
        </div>

        <main
          className={`flex-1 w-full mx-auto print:block print:flex-none print:p-0 print:m-0 print:max-w-none ${
            isLaptop
              ? 'max-w-[1600px] px-4 sm:px-6 pt-5 pb-10'
              : 'max-w-7xl px-4 sm:px-6 pt-5 pb-24'
          }`}
        >
          {activeTab === 'rooms' && (
            <RoomsTab
              accounts={state.accounts}
              leaveRequest={state.leaveRequest}
              purchaseOrder={state.purchaseOrder}
              workCommencement={state.workCommencement}
              workCompletion={state.workCompletion}
              salaryDeduction={state.salaryDeduction}
              finalSettlement={state.finalSettlement}
              employeeProfile={state.employeeProfile}
              disbursementApproval={state.disbursementApproval}
              workerTermination={state.workerTermination}
              fingerprintDeclaration={
                state.fingerprintDeclaration || createEmptyFingerprintDeclaration()
              }
              custodyReceipt={state.custodyReceipt}
              certificates={state.certificates || []}
              templateImages={state.templateImages || {}}
              managerArchive={state.managerArchive}
              accountsArchive={state.accountsArchive}
              leaveArchive={state.leaveArchive}
              custodyArchive={state.custodyArchive}
              deletedManagerRecords={deletedManagerRecords}
              rooms={state.rooms}
              layoutMode={layoutMode}
              activeFinanceTab={activeFinanceTab}
              onChangeFinanceTab={handleSelectFinanceTab}
              isManagerUnlocked={isManagerUnlocked}
              managerSubTab={managerSubTab}
              onChangeManagerSubTab={setManagerSubTab}
              onRequestManagerUnlock={() => setPinModalPurpose('manager_tab')}
              onLockManager={() => {
                setIsManagerUnlocked(false);
                setActiveFinanceTab('accounts');
                notify('تم قفل قسم خاص المدير.', 'amber');
              }}
              croquisMode={croquisMode}
              onChangeCroquisMode={setCroquisMode}
              sessionToken={sessionToken}
              isGuest={isGuest}
              vaultStaffNames={vaultStaffNames}
              onRefreshVaultStaffNames={fetchVaultStaffNames}
              onVerifyVaultPassword={verifyVaultPassword}
            onSetAccountsRiyalCount={(d, c) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setAccountsRiyalCount(d, c);
            }}
            onSetAccountsDollarCount={(d, c) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setAccountsDollarCount(d, c);
            }}
            onUpdateAccountsSheet={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateAccountsSheet(patch);
            }}
            onClearAccountsSheet={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearAccountsSheet();
            }}
            onUpdateLeaveRequest={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateLeaveRequest(patch);
            }}
            onClearLeaveRequest={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearLeaveRequest();
            }}
            onUpdatePurchaseOrder={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updatePurchaseOrder(patch);
            }}
            onUpdatePurchaseOrderRow={(idx, patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updatePurchaseOrderRow(idx, patch);
            }}
            onAddPurchaseOrderRow={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              addPurchaseOrderRow();
            }}
            onRemovePurchaseOrderRow={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              removePurchaseOrderRow();
            }}
            onClearPurchaseOrder={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearPurchaseOrder();
            }}
            onUpdateWorkCommencement={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateWorkCommencement(patch);
            }}
            onClearWorkCommencement={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearWorkCommencement();
            }}
            onUpdateWorkCompletion={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateWorkCompletion(patch);
            }}
            onClearWorkCompletion={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearWorkCompletion();
            }}
            onUpdateSalaryDeduction={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateSalaryDeduction(patch);
            }}
            onClearSalaryDeduction={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearSalaryDeduction();
            }}
            onUpdateFinalSettlement={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateFinalSettlement(patch);
            }}
            onClearFinalSettlement={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearFinalSettlement();
            }}
            onUpdateEmployeeProfile={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateEmployeeProfile(patch);
            }}
            onClearEmployeeProfile={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearEmployeeProfile();
            }}
            onUpdateDisbursementApproval={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateDisbursementApproval(patch);
            }}
            onClearDisbursementApproval={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearDisbursementApproval();
            }}
            onUpdateWorkerTermination={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateWorkerTermination(patch);
            }}
            onClearWorkerTermination={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearWorkerTermination();
            }}
            onUpdateFingerprintDeclaration={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateFingerprintDeclaration(patch);
            }}
            onClearFingerprintDeclaration={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearFingerprintDeclaration();
            }}
            onUpdateCustodyReceipt={(patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateCustodyReceipt(patch);
            }}
            onUpdateCustodyReceiptRow={(idx, patch) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              updateCustodyReceiptRow(idx, patch);
            }}
            onAddCustodyReceiptRow={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              addCustodyReceiptRow();
            }}
            onRemoveCustodyReceiptRow={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              removeCustodyReceiptRow();
            }}
            onClearCustodyReceipt={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearCustodyReceipt();
            }}
            onSaveManagerRecord={(folder) => {
              if (isGuest) {
                notifyGuestBlocked();
                return null;
              }
              return saveManagerRecord(folder);
            }}
            onLoadManagerRecord={(id) => loadManagerRecord(id)}
            onDeleteManagerRecord={(id) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteManagerRecord(id);
            }}
            onRestoreDeletedManagerRecord={(id) => {
              if (isGuest) {
                notifyGuestBlocked();
                return null;
              }
              return restoreDeletedManagerRecord(id);
            }}
            onPurgeDeletedManagerRecord={(id) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              purgeDeletedManagerRecord(id);
            }}
            onClearDeletedManagerRecords={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              clearDeletedManagerRecords();
            }}
            onSaveAccountsRecord={(savedBy) => {
              if (isGuest) {
                notifyGuestBlocked();
                return null;
              }
              return saveAccountsRecord(savedBy);
            }}
            onLoadAccountsRecord={(id) => loadAccountsRecord(id)}
            onDeleteAccountsRecord={(id) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteAccountsRecord(id);
            }}
            onSaveLeaveRecord={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return null;
              }
              return saveLeaveRecord();
            }}
            onLoadLeaveRecord={(id) => loadLeaveRecord(id)}
            onDeleteLeaveRecord={(id) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteLeaveRecord(id);
            }}
            onSaveCustodyRecord={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return null;
              }
              return saveCustodyRecord();
            }}
            onLoadCustodyRecord={(id) => loadCustodyRecord(id)}
            onDeleteCustodyRecord={(id) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              deleteCustodyRecord(id);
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
            onSetRoomsUnavailable={(ids, unavailable) => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setRoomsUnavailable(ids, unavailable);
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
            theme={theme}
            onChangeTheme={setTheme}
            isGuest={isGuest}
            authUsername={username}
            onLogout={logout}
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
            onRequestOpenDeletedArchive={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setPinModalPurpose('settings_deleted_archive');
            }}
            onRequestOpenTemplatesEditor={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setPinModalPurpose('settings_templates');
            }}
            onRequestOpenManagerTemplatesEditor={() => {
              if (isGuest) {
                notifyGuestBlocked();
                return;
              }
              setPinModalPurpose('settings_manager_templates');
            }}
            onImportBackup={(raw) => {
              if (isGuest) {
                notifyGuestBlocked();
                return { ok: false, error: 'وضع الضيف للمشاهدة فقط.' };
              }
              return importJsonBackup(raw);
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

      {!isLaptop && (
        <div className="print:hidden">
          <BottomNav activeTab={activeTab} onSelect={setActiveTab} />
        </div>
      )}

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

      <ManagerPinModal
        isOpen={pinModalPurpose !== null}
        title={
          pinModalPurpose === 'settings_deleted_archive'
            ? 'أرشيف جميع المحذوفات'
            : pinModalPurpose === 'settings_templates'
              ? 'تعديلات على النماذج والتصاريح'
              : pinModalPurpose === 'settings_manager_templates'
                ? 'تعديل خاص المدير'
                : 'خاص المدير'
        }
        subtitle={
          pinModalPurpose === 'settings_deleted_archive'
            ? 'أدخل نفس كلمة سر خاص المدير للدخول إلى أرشيف المحذوفات'
            : pinModalPurpose === 'settings_templates'
              ? 'أدخل كود الدخول إلى التطبيق للدخول إلى تعديلات النماذج والتصاريح'
              : pinModalPurpose === 'settings_manager_templates'
                ? 'أدخل نفس كلمة سر خاص المدير للدخول إلى تعديل خاص المدير'
                : 'أدخل كلمة السر للدخول إلى طلب الشراء وإقرار مباشرة العمل'
        }
        onVerifyPin={
          pinModalPurpose === 'settings_templates' ? verifyTemplatesPin : verifyManagerPin
        }
        onSuccess={() => {
          const purpose = pinModalPurpose;
          setPinModalPurpose(null);
          if (purpose === 'settings_deleted_archive') {
            setSettingsDeletedArchiveOpen(true);
            notify('تم فتح أرشيف جميع المحذوفات بنجاح.', 'teal');
          } else if (purpose === 'settings_templates') {
            setSettingsTemplatesOpen(true);
            notify('تم فتح قسم تعديلات على النماذج والتصاريح بنجاح.', 'teal');
          } else if (purpose === 'settings_manager_templates') {
            setSettingsManagerTemplatesOpen(true);
            notify('تم فتح قسم تعديل خاص المدير بنجاح.', 'teal');
          } else {
            setIsManagerUnlocked(true);
            setActiveFinanceTab('manager');
            setActiveTab('rooms');
            notify('تم فتح قسم خاص المدير بنجاح.', 'teal');
          }
        }}
        onCancel={() => setPinModalPurpose(null)}
      />

      <SettingsDeletedArchiveModal
        isOpen={settingsDeletedArchiveOpen && !isGuest}
        items={state.deletedArchive || []}
        isGuest={isGuest}
        onClose={() => setSettingsDeletedArchiveOpen(false)}
        onRestoreItem={(itemId) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          const restored = restoreDeletedArchiveItem(itemId);
          if (restored) {
            notify(`تمت استعادة "${restored.title}" بنجاح.`, 'teal');
          }
        }}
        onPurgeItem={(itemId) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          purgeDeletedArchiveItem(itemId);
          notify('تم حذف العنصر نهائياً من أرشيف المحذوفات.', 'amber');
        }}
        onClearFolder={(folder) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          clearDeletedArchive(folder);
          notify('تم تفريغ أرشيف المحذوفات المحدد.', 'amber');
        }}
      />

      <SettingsTemplatesModal
        isOpen={settingsTemplatesOpen && !isGuest}
        mode="general"
        certificates={state.certificates || []}
        templateImages={state.templateImages || {}}
        templateHistory={state.templateHistory || []}
        isGuest={isGuest}
        onClose={() => setSettingsTemplatesOpen(false)}
        onSetTemplateImage={(key, label, url) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          setTemplateImage(key, label, url);
        }}
        onApplyHistoryEntry={(entryId, mode) => {
          if (isGuest) {
            notifyGuestBlocked();
            return null;
          }
          return applyTemplateHistoryEntry(entryId, mode);
        }}
        onDeleteHistoryEntry={(entryId) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          deleteTemplateHistoryEntry(entryId);
        }}
        onClearHistory={() => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          clearTemplateHistory('general');
        }}
        onAddCertificate={(title) => {
          if (isGuest) {
            notifyGuestBlocked();
            return null;
          }
          return addCertificatePermit(title);
        }}
        onRenameCertificate={(id, title) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          renameCertificatePermit(id, title);
        }}
        onDeleteCertificate={(id) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          deleteCertificatePermit(id);
        }}
        onNotify={notify}
      />

      <SettingsTemplatesModal
        isOpen={settingsManagerTemplatesOpen && !isGuest}
        mode="manager"
        certificates={state.certificates || []}
        templateImages={state.templateImages || {}}
        templateHistory={state.templateHistory || []}
        isGuest={isGuest}
        onClose={() => setSettingsManagerTemplatesOpen(false)}
        onSetTemplateImage={(key, label, url) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          setTemplateImage(key, label, url);
        }}
        onApplyHistoryEntry={(entryId, mode) => {
          if (isGuest) {
            notifyGuestBlocked();
            return null;
          }
          return applyTemplateHistoryEntry(entryId, mode);
        }}
        onDeleteHistoryEntry={(entryId) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          deleteTemplateHistoryEntry(entryId);
        }}
        onClearHistory={() => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          clearTemplateHistory('manager');
        }}
        onAddCertificate={(title) => {
          if (isGuest) {
            notifyGuestBlocked();
            return null;
          }
          return addCertificatePermit(title);
        }}
        onRenameCertificate={(id, title) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          renameCertificatePermit(id, title);
        }}
        onDeleteCertificate={(id) => {
          if (isGuest) {
            notifyGuestBlocked();
            return;
          }
          deleteCertificatePermit(id);
        }}
        onNotify={notify}
      />
      </div>
    </div>
  );
}
