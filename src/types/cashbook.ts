export interface Denomination {
  id: string;
  label: string;
  val: number;
}

export const DENOMINATIONS: Denomination[] = [
  { id: '200', label: '200', val: 200 },
  { id: '100', label: '100', val: 100 },
  { id: '50', label: '50', val: 50 },
  { id: '10', label: '10', val: 10 },
  { id: '5', label: '5', val: 5 },
  { id: '1', label: '1', val: 1 },
  { id: 'coin1', label: 'Coins 1.00', val: 1 },
  { id: '0.5', label: '0.50', val: 0.5 },
  { id: '0.25', label: '0.25', val: 0.25 },
  { id: '0.1', label: '0.10', val: 0.1 },
  { id: '0.05', label: '0.05', val: 0.05 },
  { id: '0.01', label: '0.01', val: 0.01 },
];

export interface RowData {
  p: number; // Previous (Opening)
  w: number; // Withdrawal (To Teller)
  l: number; // Loading (From Teller)
  b: number; // Balance (Reserve + Ret)
}

export interface Totals {
  p: number;
  w: number;
  l: number;
  b: number;
}

export interface VaultData {
  bun: Record<string, RowData>;
  pet: Record<string, RowData>;
  bun_totals?: Totals;
  pet_totals?: Totals;
  totals: Totals;
}

export interface TellerRecord {
  id: string;
  name: string;
  advance: number;
  turnin: number;
}

export interface FXRate {
  name: string;
  rate: number;
}

export interface UnfitRecord {
  fit: number;
  counter: number;
  unfit: number;
}

export interface DayData {
  locked: boolean;
  authorizedBy: string;
  gl: {
    debit: number;
    credit: number;
  };
  conv: VaultData;
  ihsan: VaultData;
  tellers: TellerRecord[];
  fx: Record<string, number>;
  unfit: Record<string, UnfitRecord>;
}

export interface BranchConfig {
  branchName: string;
  branchCode: string;
  district: string;
  insuranceLimit: number;
  cashierName: string;
  managerName: string;
  managerPin: string;
}

export interface AuditLogEntry {
  timestamp: string;
  user: string;
  scope: string;
  action: string;
  oldVal: string;
  newVal: string;
}

export type ViewTab = 'home' | 'conv' | 'ihsan' | 'teller' | 'unfit' | 'fx' | 'audit' | 'history';
