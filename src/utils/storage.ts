import {
  BranchConfig,
  DayData,
  DENOMINATIONS,
  FXRate,
  AuditLogEntry,
  VaultData,
  Totals,
} from '../types/cashbook';
import { formatETB } from './ethiopianDate';

export const DEFAULT_CONFIG: BranchConfig = {
  branchName: 'Finfinnee Main Branch',
  branchCode: '1010',
  district: 'Central Finfinnee',
  insuranceLimit: 12000000,
  cashierName: 'Chala Gemechu',
  managerName: 'Senaida Berhanu',
  managerPin: '1234',
};

export const DEFAULT_FX_RATES: Record<string, FXRate> = {
  USD: { name: 'US Dollar', rate: 125.5 },
  EUR: { name: 'Euro', rate: 136.2 },
  GBP: { name: 'British Pound', rate: 162.8 },
  SAR: { name: 'Saudi Riyal', rate: 33.4 },
  AED: { name: 'UAE Dirham', rate: 34.15 },
  CAD: { name: 'Canadian Dollar', rate: 91.3 },
};

export function createBlankVault(): VaultData {
  const bun: Record<string, { p: number; w: number; l: number; b: number }> = {};
  const pet: Record<string, { p: number; w: number; l: number; b: number }> = {};

  DENOMINATIONS.forEach((d) => {
    bun[d.id] = { p: 0, w: 0, l: 0, b: 0 };
    pet[d.id] = { p: 0, w: 0, l: 0, b: 0 };
  });

  return {
    bun,
    pet,
    bun_totals: { p: 0, w: 0, l: 0, b: 0 },
    pet_totals: { p: 0, w: 0, l: 0, b: 0 },
    totals: { p: 0, w: 0, l: 0, b: 0 },
  };
}

export function createBlankDay(rates = DEFAULT_FX_RATES): DayData {
  const fx: Record<string, number> = {};
  Object.keys(rates).forEach((k) => {
    fx[k] = 0;
  });

  const unfit: DayData['unfit'] = {};
  DENOMINATIONS.forEach((d) => {
    unfit[d.id] = { fit: 0, counter: 0, unfit: 0 };
  });

  return {
    locked: false,
    authorizedBy: '',
    gl: { debit: 0, credit: 0 },
    conv: createBlankVault(),
    ihsan: createBlankVault(),
    tellers: [
      { id: 'TLR-01', name: 'Abebe Bikila', advance: 0, turnin: 0 },
      { id: 'ATM-01', name: 'Lobby ATM Terminal', advance: 0, turnin: 0 },
    ],
    fx,
    unfit,
  };
}

export function calculateVaultTotals(vault: VaultData): VaultData {
  const bunTot: Totals = { p: 0, w: 0, l: 0, b: 0 };
  const petTot: Totals = { p: 0, w: 0, l: 0, b: 0 };

  Object.values(vault.bun).forEach((row) => {
    bunTot.p += row.p || 0;
    bunTot.w += row.w || 0;
    bunTot.l += row.l || 0;
    bunTot.b += row.b || 0;
  });

  Object.values(vault.pet).forEach((row) => {
    petTot.p += row.p || 0;
    petTot.w += row.w || 0;
    petTot.l += row.l || 0;
    petTot.b += row.b || 0;
  });

  const gr: Totals = {
    p: bunTot.p + petTot.p,
    w: bunTot.w + petTot.w,
    l: bunTot.l + petTot.l,
    b: bunTot.b + petTot.b,
  };

  return {
    ...vault,
    bun_totals: bunTot,
    pet_totals: petTot,
    totals: gr,
  };
}

const STORAGE_KEYS = {
  DB: 'siinqee_v8_db',
  CFG: 'siinqee_v8_cfg',
  FX: 'siinqee_v8_fx_rates',
  AUDIT: 'siinqee_v8_audit',
};

export function loadBranchConfig(): BranchConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CFG);
    if (raw) return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load branch config', e);
  }
  return DEFAULT_CONFIG;
}

export function saveBranchConfig(cfg: BranchConfig) {
  localStorage.setItem(STORAGE_KEYS.CFG, JSON.stringify(cfg));
}

export function loadFXRates(): Record<string, FXRate> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FX);
    if (raw) return { ...DEFAULT_FX_RATES, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load FX rates', e);
  }
  return DEFAULT_FX_RATES;
}

export function saveFXRates(rates: Record<string, FXRate>) {
  localStorage.setItem(STORAGE_KEYS.FX, JSON.stringify(rates));
}

export function loadAuditLog(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUDIT);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load audit log', e);
  }
  return [];
}

export function saveAuditLog(log: AuditLogEntry[]) {
  localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(log));
}

export function loadDB(): Record<string, DayData> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DB);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Recalculate totals on load
      Object.keys(parsed).forEach((k) => {
        if (parsed[k].conv) parsed[k].conv = calculateVaultTotals(parsed[k].conv);
        if (parsed[k].ihsan) parsed[k].ihsan = calculateVaultTotals(parsed[k].ihsan);
      });
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load DB', e);
  }
  return {};
}

export function saveDB(db: Record<string, DayData>) {
  localStorage.setItem(STORAGE_KEYS.DB, JSON.stringify(db));
}

export function carryForwardBalances(
  db: Record<string, DayData>,
  targetDate: string
): DayData {
  const current = db[targetDate] || createBlankDay();
  const pastDates = Object.keys(db)
    .filter((d) => d < targetDate && db[d].locked)
    .sort((a, b) => b.localeCompare(a));

  if (pastDates.length > 0) {
    const lastData = db[pastDates[0]];
    (['conv', 'ihsan'] as const).forEach((v) => {
      (['bun', 'pet'] as const).forEach((t) => {
        DENOMINATIONS.forEach((d) => {
          const oldBal = lastData[v]?.[t]?.[d.id]?.b || 0;
          if (!current[v][t][d.id]) {
            current[v][t][d.id] = { p: 0, w: 0, l: 0, b: 0 };
          }
          current[v][t][d.id].p = oldBal;
          current[v][t][d.id].b =
            Math.round(
              (oldBal - (current[v][t][d.id].w || 0) + (current[v][t][d.id].l || 0)) * 100
            ) / 100;
        });
      });
      current[v] = calculateVaultTotals(current[v]);
    });
  }

  return current;
}

export function exportVaultCSV(
  vaultName: string,
  vaultData: VaultData,
  branchConfig: BranchConfig,
  dateStr: string,
  ethDateStr: string
) {
  const lines: string[] = [
    `SIINQEE BANK (S.C) - ${vaultName.toUpperCase()} VAULT CS-4 RECONCILIATION SHEET`,
    `Branch:,${branchConfig.branchName} (${branchConfig.branchCode})`,
    `District:,${branchConfig.district}`,
    `Date:,${dateStr} (${ethDateStr})`,
    '',
    'Denomination,Opening (Previous),Withdrawal (To Teller),Loading (From Teller),Closing Balance',
  ];

  lines.push('1. BUNDLE / RESERVE CASH');
  DENOMINATIONS.forEach((d) => {
    const r = vaultData.bun[d.id] || { p: 0, w: 0, l: 0, b: 0 };
    lines.push(
      `"${d.label}",${r.p.toFixed(2)},${r.w.toFixed(2)},${r.l.toFixed(2)},${r.b.toFixed(2)}`
    );
  });
  if (vaultData.bun_totals) {
    lines.push(
      `SUBTOTAL - BUNDLE,${vaultData.bun_totals.p.toFixed(2)},${vaultData.bun_totals.w.toFixed(
        2
      )},${vaultData.bun_totals.l.toFixed(2)},${vaultData.bun_totals.b.toFixed(2)}`
    );
  }
  lines.push('');

  lines.push('2. LOOSE & PETTY CASH');
  DENOMINATIONS.forEach((d) => {
    const r = vaultData.pet[d.id] || { p: 0, w: 0, l: 0, b: 0 };
    lines.push(
      `"${d.label}",${r.p.toFixed(2)},${r.w.toFixed(2)},${r.l.toFixed(2)},${r.b.toFixed(2)}`
    );
  });
  if (vaultData.pet_totals) {
    lines.push(
      `SUBTOTAL - LOOSE,${vaultData.pet_totals.p.toFixed(2)},${vaultData.pet_totals.w.toFixed(
        2
      )},${vaultData.pet_totals.l.toFixed(2)},${vaultData.pet_totals.b.toFixed(2)}`
    );
  }
  lines.push('');

  const gr = vaultData.totals;
  lines.push(
    `GRAND TOTAL,${gr.p.toFixed(2)},${gr.w.toFixed(2)},${gr.l.toFixed(2)},${gr.b.toFixed(2)}`
  );

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Siinqee_${vaultName}_CS4_${dateStr}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
