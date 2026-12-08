import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  AuditLogEntry,
  BranchConfig,
  DayData,
  DENOMINATIONS,
  FXRate,
  TellerRecord,
  ViewTab,
} from './types/cashbook';
import {
  DEFAULT_CONFIG,
  DEFAULT_FX_RATES,
  createBlankDay,
  calculateVaultTotals,
  loadDB,
  saveDB,
  loadBranchConfig,
  saveBranchConfig,
  loadFXRates,
  saveFXRates,
  loadAuditLog,
  saveAuditLog,
  carryForwardBalances,
} from './utils/storage';
import { formatETB, gregorianToEthiopian } from './utils/ethiopianDate';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BundleCalcModal } from './components/modals/BundleCalcModal';
import { DualAuthModal } from './components/modals/DualAuthModal';
import { BranchConfigModal } from './components/modals/BranchConfigModal';
import { AddTellerModal } from './components/modals/AddTellerModal';
import { FXRatesModal } from './components/modals/FXRatesModal';
import { PrintModal, PrintDocPayload } from './components/modals/PrintModal';
import { DashboardView } from './components/views/DashboardView';
import { CashbookView } from './components/views/CashbookView';
import { TellerView } from './components/views/TellerView';
import { UnfitView } from './components/views/UnfitView';
import { FXView } from './components/views/FXView';
import { AuditView } from './components/views/AuditView';
import { HistoryView } from './components/views/HistoryView';

import {
  LayoutDashboard,
  Coins,
  Moon,
  Users,
  ShieldCheck,
  Globe2,
  FileClock,
  History,
  Menu,
  X,
  Settings,
  Download,
  Upload,
  ArrowRight,
  Shield,
  Calendar,
} from 'lucide-react';

export default function App() {
  // --- 1. CORE STATE ---
  const [db, setDb] = useState<Record<string, DayData>>(() => loadDB());
  const [branchConfig, setBranchConfig] = useState<BranchConfig>(() => loadBranchConfig());
  const [fxRates, setFxRates] = useState<Record<string, FXRate>>(() => loadFXRates());
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(() => loadAuditLog());

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [currentDate, setCurrentDate] = useState<string>(todayStr);
  const [activeTab, setActiveTab] = useState<ViewTab>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(false);

  // Active cell for bundle calculator
  const [activeCellTarget, setActiveCellTarget] = useState<{
    denomVal: number;
    type: 'bun' | 'pet';
    denomId: string;
    col: 'p' | 'w' | 'l';
  } | null>(null);

  // Modals state
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isDualAuthOpen, setIsDualAuthOpen] = useState(false);
  const [isBranchConfigOpen, setIsBranchConfigOpen] = useState(false);
  const [isAddTellerOpen, setIsAddTellerOpen] = useState(false);
  const [isFXRatesOpen, setIsFXRatesOpen] = useState(false);
  const [printPayload, setPrintPayload] = useState<PrintDocPayload | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- 2. ENSURE CURRENT DAY EXISTS & SYNC ---
  useEffect(() => {
    setDb((prevDb) => {
      if (!prevDb[currentDate]) {
        const updated = { ...prevDb };
        const newDay = carryForwardBalances(prevDb, currentDate);
        updated[currentDate] = newDay;
        saveDB(updated);
        return updated;
      }
      return prevDb;
    });
  }, [currentDate]);

  const currentDayData = useMemo(() => {
    return db[currentDate] || createBlankDay(fxRates);
  }, [db, currentDate, fxRates]);

  const ethDateStr = useMemo(() => gregorianToEthiopian(currentDate), [currentDate]);

  // --- 3. AUDIT LOG HELPER ---
  const addAuditEntry = (scope: string, action: string, oldVal: string, newVal: string) => {
    const entry: AuditLogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      user: branchConfig.cashierName,
      scope,
      action,
      oldVal,
      newVal,
    };
    const updated = [entry, ...auditLog].slice(0, 300);
    setAuditLog(updated);
    saveAuditLog(updated);
  };

  // --- 4. DATA UPDATE HANDLERS ---
  const handleCellChange = (
    type: 'bun' | 'pet',
    denomId: string,
    col: 'p' | 'w' | 'l',
    value: number
  ) => {
    if (currentDayData.locked) return;
    const vaultKey = activeTab === 'ihsan' ? 'ihsan' : 'conv';
    const oldVal = currentDayData[vaultKey][type][denomId]?.[col] || 0;

    if (oldVal !== value) {
      addAuditEntry(
        `${vaultKey.toUpperCase()}:${denomId}:${col.toUpperCase()}`,
        'CELL_EDIT',
        formatETB(oldVal),
        formatETB(value)
      );
    }

    setDb((prev) => {
      const day = { ...prev[currentDate] };
      const vault = { ...day[vaultKey] };
      const row = { ...(vault[type][denomId] || { p: 0, w: 0, l: 0, b: 0 }) };

      row[col] = value;
      row.b = Math.round((row.p - row.w + row.l) * 100) / 100;

      vault[type] = { ...vault[type], [denomId]: row };
      day[vaultKey] = calculateVaultTotals(vault);

      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });
  };

  const handleApplyCalcResult = (totalValue: number) => {
    if (!activeCellTarget || currentDayData.locked) return;
    handleCellChange(
      activeCellTarget.type,
      activeCellTarget.denomId,
      activeCellTarget.col,
      totalValue
    );
  };

  const handleGLChange = (field: 'debit' | 'credit', val: number) => {
    if (currentDayData.locked) return;
    setDb((prev) => {
      const day = { ...prev[currentDate] };
      day.gl = { ...day.gl, [field]: val };
      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });
  };

  // --- 5. TELLER CLEARING ---
  const handleUpdateTeller = (index: number, field: 'advance' | 'turnin', val: number) => {
    if (currentDayData.locked) return;
    setDb((prev) => {
      const day = { ...prev[currentDate] };
      const tellers = [...(day.tellers || [])];
      tellers[index] = { ...tellers[index], [field]: val };
      day.tellers = tellers;
      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });
  };

  const handleAddTeller = (newTeller: TellerRecord) => {
    setDb((prev) => {
      const day = { ...prev[currentDate] };
      day.tellers = [...(day.tellers || []), newTeller];
      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });
  };

  const handleRemoveTeller = (index: number) => {
    if (currentDayData.locked) return;
    setDb((prev) => {
      const day = { ...prev[currentDate] };
      const tellers = [...(day.tellers || [])];
      tellers.splice(index, 1);
      day.tellers = tellers;
      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });
  };

  const handleSyncTellersToVault = () => {
    if (currentDayData.locked) return;
    const vaultKey = activeTab === 'ihsan' ? 'ihsan' : 'conv';
    const tellers = currentDayData.tellers || [];
    let totAdv = 0;
    let totTurn = 0;
    tellers.forEach((t) => {
      totAdv += t.advance || 0;
      totTurn += t.turnin || 0;
    });

    setDb((prev) => {
      const day = { ...prev[currentDate] };
      const vault = { ...day[vaultKey] };
      const row = { ...(vault.bun['200'] || { p: 0, w: 0, l: 0, b: 0 }) };

      row.w = totAdv;
      row.l = totTurn;
      row.b = Math.round((row.p - row.w + row.l) * 100) / 100;

      vault.bun = { ...vault.bun, ['200']: row };
      day[vaultKey] = calculateVaultTotals(vault);

      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });

    addAuditEntry(
      `${vaultKey.toUpperCase()}:TELLER_SYNC`,
      'SYNC_TELLERS',
      '0',
      `Adv:${totAdv}|Turn:${totTurn}`
    );
  };

  // --- 6. UNFIT CURRENCY ---
  const handleUpdateUnfitCell = (
    denomId: string,
    col: 'fit' | 'counter' | 'unfit',
    val: number
  ) => {
    if (currentDayData.locked) return;
    setDb((prev) => {
      const day = { ...prev[currentDate] };
      const unfit = { ...(day.unfit || {}) };
      unfit[denomId] = {
        ...(unfit[denomId] || { fit: 0, counter: 0, unfit: 0 }),
        [col]: val,
      };
      day.unfit = unfit;
      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });
  };

  // --- 7. FX VAULT ---
  const handleUpdateFXBalance = (code: string, val: number) => {
    if (currentDayData.locked) return;
    setDb((prev) => {
      const day = { ...prev[currentDate] };
      day.fx = { ...(day.fx || {}), [code]: val };
      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });
  };

  const handleSaveFXRates = (updatedRates: Record<string, FXRate>) => {
    setFxRates(updatedRates);
    saveFXRates(updatedRates);
    addAuditEntry('FX_DESK', 'UPDATE_RATES', 'Multiple', 'Updated NBE Rates');
  };

  const handleQuickEditRate = (code: string) => {
    const cur = fxRates[code]?.rate || 1;
    const input = window.prompt(
      `Enter new NBE indicative buying rate for ${code} (${fxRates[code]?.name}):`,
      String(cur)
    );
    if (input !== null) {
      const parsed = parseFloat(input);
      if (!isNaN(parsed) && parsed > 0) {
        const next = {
          ...fxRates,
          [code]: { ...fxRates[code], rate: parsed },
        };
        handleSaveFXRates(next);
      }
    }
  };

  // --- 8. DUAL-CONTROL DAY LOCK ---
  const handleDualControlAuth = (enteredPin: string): boolean => {
    if (enteredPin !== branchConfig.managerPin) {
      return false;
    }

    setDb((prev) => {
      const day = { ...prev[currentDate] };
      day.locked = true;
      day.authorizedBy = branchConfig.managerName;
      const nextDb = { ...prev, [currentDate]: day };
      saveDB(nextDb);
      return nextDb;
    });

    addAuditEntry('DAY_LOCK', 'LOCK_DAY', 'OPEN', `LOCKED_BY_${branchConfig.managerName}`);
    return true;
  };

  const handleUnlockDay = () => {
    const confirmed = window.confirm(
      `Day ${currentDate} is currently LOCKED. Are you sure you want to unlock it for supervisory corrections?`
    );
    if (confirmed) {
      setDb((prev) => {
        const day = { ...prev[currentDate] };
        day.locked = false;
        day.authorizedBy = '';
        const nextDb = { ...prev, [currentDate]: day };
        saveDB(nextDb);
        return nextDb;
      });
      addAuditEntry('DAY_LOCK', 'UNLOCK_DAY', 'LOCKED', 'UNLOCKED');
    }
  };

  // --- 9. BACKUP & RESTORE ---
  const handleExportBackup = () => {
    const payload = {
      app: 'Siinqee Bank Smart Cash Position System',
      version: '8.0-PWA',
      exportDate: new Date().toISOString(),
      config: branchConfig,
      fxRates,
      auditLog,
      db,
    };
    const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', jsonStr);
    dl.setAttribute('download', `Siinqee_Cash_Backup_${currentDate}.json`);
    dl.click();
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (
          window.confirm(
            'Restore database backup? Current records in browser local storage will be replaced.'
          )
        ) {
          if (parsed.db) {
            setDb(parsed.db);
            saveDB(parsed.db);
          }
          if (parsed.config) {
            setBranchConfig(parsed.config);
            saveBranchConfig(parsed.config);
          }
          if (parsed.fxRates) {
            setFxRates(parsed.fxRates);
            saveFXRates(parsed.fxRates);
          }
          if (parsed.auditLog) {
            setAuditLog(parsed.auditLog);
            saveAuditLog(parsed.auditLog);
          }
          alert('Database and parameters restored successfully!');
        }
      } catch (err) {
        alert('Invalid JSON backup file format.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- 10. PRINT VOUCHER HANDLERS ---
  const handleOpenEvacuation = () => {
    const phys = (currentDayData.conv?.totals?.b || 0) + (currentDayData.ihsan?.totals?.b || 0);
    const excess = phys - branchConfig.insuranceLimit;
    setPrintPayload({
      title: 'Cash Evacuation Order',
      type: 'evacuation',
      data: {
        branchName: branchConfig.branchName,
        branchCode: branchConfig.branchCode,
        district: branchConfig.district,
        dateStr: currentDate,
        ethDateStr,
        physETB: formatETB(phys),
        limitETB: formatETB(branchConfig.insuranceLimit),
        excessETB: formatETB(excess),
        cashierName: branchConfig.cashierName,
        managerName: branchConfig.managerName,
      },
    });
  };

  const handleOpenDiscrepancy = () => {
    const phys = (currentDayData.conv?.totals?.b || 0) + (currentDayData.ihsan?.totals?.b || 0);
    const prev = (currentDayData.conv?.totals?.p || 0) + (currentDayData.ihsan?.totals?.p || 0);
    const closing = prev + (currentDayData.gl?.debit || 0) - (currentDayData.gl?.credit || 0);
    const variance = phys - closing;
    setPrintPayload({
      title: 'Cash Discrepancy Memo',
      type: 'discrepancy',
      data: {
        branchName: branchConfig.branchName,
        branchCode: branchConfig.branchCode,
        dateStr: currentDate,
        ethDateStr,
        glClosing: formatETB(closing),
        physETB: formatETB(phys),
        absVariance: formatETB(Math.abs(variance)),
        variance,
        cashierName: branchConfig.cashierName,
        managerName: branchConfig.managerName,
      },
    });
  };

  const handlePrintTellerSlip = (t: TellerRecord) => {
    const net = (t.advance || 0) - (t.turnin || 0);
    setPrintPayload({
      title: 'Teller Clearing Slip',
      type: 'tellerSlip',
      data: {
        teller: t,
        dateStr: currentDate,
        ethDateStr,
        advanceETB: formatETB(t.advance),
        turninETB: formatETB(t.turnin),
        netETB: formatETB(net),
        cashierName: branchConfig.cashierName,
      },
    });
  };

  const handlePrintRepatriation = () => {
    const unfitRows = DENOMINATIONS.map((d) => {
      const u = currentDayData.unfit?.[d.id]?.unfit || 0;
      return { label: d.label, amountETB: formatETB(u), raw: u };
    }).filter((r) => r.raw > 0);

    const totalUnfit = unfitRows.reduce((acc, r) => acc + r.raw, 0);

    setPrintPayload({
      title: 'NBE Repatriation Schedule',
      type: 'unfitSchedule',
      data: {
        branchName: branchConfig.branchName,
        branchCode: branchConfig.branchCode,
        district: branchConfig.district,
        dateStr: currentDate,
        ethDateStr,
        rows: unfitRows,
        totalETB: formatETB(totalUnfit),
        cashierName: branchConfig.cashierName,
        managerName: branchConfig.managerName,
      },
    });
  };

  // Past 7 days calculation for trend chart
  const past7Days = useMemo(() => {
    return Object.keys(db)
      .sort((a, b) => a.localeCompare(b))
      .slice(-7)
      .map((d) => ({
        date: d,
        total: (db[d].conv?.totals?.b || 0) + (db[d].ihsan?.totals?.b || 0),
      }));
  }, [db]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      {/* 1. HERO ONBOARDING OVERLAY */}
      {showLanding && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-lg bg-slate-900/80 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-8 sm:p-10 text-center shadow-2xl space-y-6">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-xl shadow-amber-500/20 flex items-center justify-center">
              <img src="/icon.svg" alt="Siinqee" className="w-16 h-16 drop-shadow" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-amber-400 tracking-tight">
                Siinqee Bank
              </h1>
              <div className="text-xs uppercase tracking-widest text-slate-300 font-bold mt-1">
                Smart Cash Position System
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
              Enterprise Multi-Vault Cash Position, Foreign Currency Desk, Fit/Mutilated Segregation,
              and Teller-Till Clearing Suite for Siinqee Bank (S.C). Operates offline on all devices.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setShowLanding(false)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold text-sm sm:text-base shadow-xl shadow-amber-900/40 flex items-center justify-center gap-2 transition active:scale-95"
              >
                <span>Launch Vault Station</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. TOP HEADER NAVBAR */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 shadow">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden focus:outline-none"
            title="Toggle Navigation Menu"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20 group-hover:scale-105 transition">
              <img src="/icon.svg" alt="Logo" className="w-6 h-6" />
            </div>
            <div>
              <div className="font-extrabold text-white text-sm sm:text-base leading-tight group-hover:text-amber-400 transition flex items-center gap-1.5">
                <span>Siinqee Bank</span>
                <span className="hidden sm:inline px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold border border-amber-500/30">
                  v8.0 PWA
                </span>
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block truncate max-w-[180px]">
                {branchConfig.branchName} ({branchConfig.branchCode})
              </div>
            </div>
          </div>
        </div>

        {/* Center / Right Toolbar: Date & Install */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Global Date Selector */}
          <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-xl px-2 sm:px-3 py-1 shadow-inner">
            <Calendar className="w-3.5 h-3.5 text-amber-500 mr-1.5 shrink-0" />
            <input
              type="date"
              value={currentDate}
              onChange={(e) => e.target.value && setCurrentDate(e.target.value)}
              className="bg-transparent text-xs font-mono font-bold text-white focus:outline-none cursor-pointer"
            />
            <span className="hidden md:inline-block ml-2 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-mono text-[11px] font-semibold border border-amber-500/20">
              {ethDateStr}
            </span>
          </div>

          {/* PWA Install Button (Always Present) */}
          <PWAInstallButton />
        </div>
      </header>

      {/* 3. MAIN WORKSPACE WITH SIDEBAR */}
      <div className="flex-1 flex overflow-hidden">
        {/* SIDEBAR NAVIGATION (Desktop & Mobile Drawer) */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Nav List */}
          <div className="p-3 space-y-1 overflow-y-auto">
            <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Vault Station
            </div>

            <button
              onClick={() => {
                setActiveTab('home');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'home'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-amber-400" />
              <span>Executive Dashboard</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('conv');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'conv'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Coins className="w-4 h-4 text-amber-500" />
              <span>Conventional Vault (CS-4)</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('ihsan');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'ihsan'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Moon className="w-4 h-4 text-emerald-400" />
              <span>Ihsan Islamic Vault (CS-4)</span>
            </button>

            <div className="px-3 pt-3 pb-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Cash Operations
            </div>

            <button
              onClick={() => {
                setActiveTab('teller');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'teller'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4 text-sky-400" />
              <span>Teller &amp; ATM Clearing</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('unfit');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'unfit'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Fit vs. Unfit Cash Desk</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('fx');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'fx'
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Globe2 className="w-4 h-4 text-sky-400" />
              <span>Foreign Currency (FX)</span>
            </button>

            <div className="px-3 pt-3 pb-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Audit &amp; Records
            </div>

            <button
              onClick={() => {
                setActiveTab('audit');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'audit'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileClock className="w-4 h-4 text-amber-400" />
              <span>Tamper Audit Journal</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('history');
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition ${
                activeTab === 'history'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <History className="w-4 h-4 text-slate-400" />
              <span>Historical Archives</span>
            </button>
          </div>

          {/* Sidebar Footer Operations */}
          <div className="p-3 border-t border-slate-800 space-y-1.5 bg-slate-950/60">
            <button
              onClick={() => {
                setIsBranchConfigOpen(true);
                setIsSidebarOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>Branch Profile</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={handleExportBackup}
                title="Download encrypted JSON backup"
                className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold transition"
              >
                <Download className="w-3 h-3 text-emerald-400" />
                <span>Backup</span>
              </button>

              <label className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold cursor-pointer transition">
                <Upload className="w-3 h-3 text-sky-400" />
                <span>Restore</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleImportBackup}
                />
              </label>
            </div>

            <div className="text-[10px] text-slate-500 text-center pt-1 font-mono">
              Enterprise Suite v8.0 PWA
            </div>
          </div>
        </aside>

        {/* Backdrop for mobile drawer */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          />
        )}

        {/* MAIN VIEW CONTENT */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 bg-slate-950">
          {activeTab === 'home' && (
            <DashboardView
              currentDate={currentDate}
              ethDateStr={ethDateStr}
              dayData={currentDayData}
              branchConfig={branchConfig}
              fxRates={fxRates}
              onGLChange={handleGLChange}
              onOpenEvacuation={handleOpenEvacuation}
              onOpenDiscrepancy={handleOpenDiscrepancy}
              past7Days={past7Days}
            />
          )}

          {(activeTab === 'conv' || activeTab === 'ihsan') && (
            <CashbookView
              vaultType={activeTab}
              currentDate={currentDate}
              ethDateStr={ethDateStr}
              dayData={currentDayData}
              branchConfig={branchConfig}
              onCellChange={handleCellChange}
              onOpenCalc={(denomVal, type, denomId, col) => {
                setActiveCellTarget({ denomVal, type, denomId, col });
                setIsCalcOpen(true);
              }}
              onSyncTellers={handleSyncTellersToVault}
              onLockClick={() => {
                if (currentDayData.locked) {
                  handleUnlockDay();
                } else {
                  setIsDualAuthOpen(true);
                }
              }}
              onPrintCS4={(qrText) => {
                setPrintPayload({
                  title: `${activeTab.toUpperCase()} CS-4 Sheet`,
                  type: 'cs4',
                  data: {
                    qrText,
                  },
                });
              }}
            />
          )}

          {activeTab === 'teller' && (
            <TellerView
              tellers={currentDayData.tellers || []}
              isLocked={currentDayData.locked}
              onUpdateTeller={handleUpdateTeller}
              onRemoveTeller={handleRemoveTeller}
              onOpenAddModal={() => setIsAddTellerOpen(true)}
              onPrintSlip={handlePrintTellerSlip}
            />
          )}

          {activeTab === 'unfit' && (
            <UnfitView
              unfitData={currentDayData.unfit || {}}
              isLocked={currentDayData.locked}
              onUpdateCell={handleUpdateUnfitCell}
              onPrintRepatriation={handlePrintRepatriation}
            />
          )}

          {activeTab === 'fx' && (
            <FXView
              fxBalances={currentDayData.fx || {}}
              fxRates={fxRates}
              isLocked={currentDayData.locked}
              onUpdateBalance={handleUpdateFXBalance}
              onOpenRatesModal={() => setIsFXRatesOpen(true)}
              onQuickEditRate={handleQuickEditRate}
            />
          )}

          {activeTab === 'audit' && (
            <AuditView
              logs={auditLog}
              onClearLogs={() => {
                if (window.confirm('Purge audit journal entries?')) {
                  setAuditLog([]);
                  saveAuditLog([]);
                }
              }}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              db={db}
              onSelectDate={(selected) => {
                setCurrentDate(selected);
                setActiveTab('home');
              }}
            />
          )}
        </main>
      </div>

      {/* 4. MODALS */}
      <BundleCalcModal
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
        onApply={handleApplyCalcResult}
        initialDenomVal={activeCellTarget?.denomVal || 200}
      />

      <DualAuthModal
        isOpen={isDualAuthOpen}
        onClose={() => setIsDualAuthOpen(false)}
        onConfirm={handleDualControlAuth}
        managerName={branchConfig.managerName}
      />

      <BranchConfigModal
        isOpen={isBranchConfigOpen}
        onClose={() => setIsBranchConfigOpen(false)}
        config={branchConfig}
        onSave={(newCfg) => {
          setBranchConfig(newCfg);
          saveBranchConfig(newCfg);
          addAuditEntry('BRANCH_CONFIG', 'UPDATE_PROFILE', 'Old Settings', newCfg.branchName);
        }}
      />

      <AddTellerModal
        isOpen={isAddTellerOpen}
        onClose={() => setIsAddTellerOpen(false)}
        onAdd={handleAddTeller}
      />

      <FXRatesModal
        isOpen={isFXRatesOpen}
        onClose={() => setIsFXRatesOpen(false)}
        rates={fxRates}
        onSave={handleSaveFXRates}
      />

      <PrintModal payload={printPayload} onClose={() => setPrintPayload(null)} />

      {/* 5. LIVE OFFLINE CONNECTIVITY INDICATOR */}
      <OfflineIndicator />
    </div>
  );
}
