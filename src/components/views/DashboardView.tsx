import React, { useMemo } from 'react';
import {
  BranchConfig,
  DayData,
  DENOMINATIONS,
  FXRate,
  VaultData,
} from '../../types/cashbook';
import { formatETB, parseNum } from '../../utils/ethiopianDate';
import {
  AlertTriangle,
  TrendingUp,
  PieChart as PieIcon,
  FileText,
  FileSpreadsheet,
  Coins,
  ShieldAlert,
} from 'lucide-react';

interface DashboardViewProps {
  currentDate: string;
  ethDateStr: string;
  dayData: DayData;
  branchConfig: BranchConfig;
  fxRates: Record<string, FXRate>;
  onGLChange: (field: 'debit' | 'credit', val: number) => void;
  onOpenEvacuation: () => void;
  onOpenDiscrepancy: () => void;
  past7Days: { date: string; total: number }[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentDate,
  ethDateStr,
  dayData,
  branchConfig,
  fxRates,
  onGLChange,
  onOpenEvacuation,
  onOpenDiscrepancy,
  past7Days,
}) => {
  const convBal = dayData.conv?.totals?.b || 0;
  const ihsanBal = dayData.ihsan?.totals?.b || 0;

  // Calculate FX Desk Total in ETB
  const fxTotalETB = useMemo(() => {
    let tot = 0;
    if (dayData.fx) {
      Object.keys(dayData.fx).forEach((code) => {
        const bal = dayData.fx[code] || 0;
        const rate = fxRates[code]?.rate || 1;
        tot += bal * rate;
      });
    }
    return tot;
  }, [dayData.fx, fxRates]);

  const grandPhysicalETB = convBal + ihsanBal;
  const totalVaultAndFX = grandPhysicalETB + fxTotalETB;
  const isLimitExceeded = grandPhysicalETB > branchConfig.insuranceLimit;
  const excessAmount = grandPhysicalETB - branchConfig.insuranceLimit;

  // GL Calculations
  const prevOpening =
    (dayData.conv?.totals?.p || 0) + (dayData.ihsan?.totals?.p || 0);
  const glClosing = prevOpening + (dayData.gl.debit || 0) - (dayData.gl.credit || 0);
  const glVariance = grandPhysicalETB - glClosing;
  const hasVariance = Math.abs(glVariance) > 0.01;

  // Build Consolidated Grand Totals Table
  const consolidated = useMemo(() => {
    const buildSection = (type: 'bun' | 'pet') => {
      return DENOMINATIONS.map((d) => {
        const cRow = dayData.conv?.[type]?.[d.id] || { p: 0, w: 0, l: 0, b: 0 };
        const iRow = dayData.ihsan?.[type]?.[d.id] || { p: 0, w: 0, l: 0, b: 0 };
        return {
          id: d.id,
          label: d.label,
          p: cRow.p + iRow.p,
          w: cRow.w + iRow.w,
          l: cRow.l + iRow.l,
          b: cRow.b + iRow.b,
        };
      });
    };

    const bunRows = buildSection('bun');
    const petRows = buildSection('pet');

    const bunTot = bunRows.reduce(
      (acc, r) => ({
        p: acc.p + r.p,
        w: acc.w + r.w,
        l: acc.l + r.l,
        b: acc.b + r.b,
      }),
      { p: 0, w: 0, l: 0, b: 0 }
    );

    const petTot = petRows.reduce(
      (acc, r) => ({
        p: acc.p + r.p,
        w: acc.w + r.w,
        l: acc.l + r.l,
        b: acc.b + r.b,
      }),
      { p: 0, w: 0, l: 0, b: 0 }
    );

    const grandTot = {
      p: bunTot.p + petTot.p,
      w: bunTot.w + petTot.w,
      l: bunTot.l + petTot.l,
      b: bunTot.b + petTot.b,
    };

    return { bunRows, petRows, bunTot, petTot, grandTot };
  }, [dayData.conv, dayData.ihsan]);

  // Donut chart calculations
  const donutShares = useMemo(() => {
    const total = totalVaultAndFX || 1;
    const convPct = (convBal / total) * 100;
    const ihsanPct = (ihsanBal / total) * 100;
    const fxPct = (fxTotalETB / total) * 100;
    return { convPct, ihsanPct, fxPct };
  }, [convBal, ihsanBal, fxTotalETB, totalVaultAndFX]);

  // Bar chart max for 7 days
  const maxTrend = useMemo(() => {
    const maxVal = Math.max(...past7Days.map((d) => d.total), grandPhysicalETB, 1);
    return maxVal;
  }, [past7Days, grandPhysicalETB]);

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Insurance Limit Exceeded Warning */}
      {isLimitExceeded && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl bg-rose-500/15 border-2 border-rose-500/50 text-rose-200">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold text-white text-sm sm:text-base">
                VAULT INSURANCE LIMIT EXCEEDED
              </div>
              <div className="text-xs text-rose-300 mt-0.5">
                Physical Cash is <strong className="text-white">ETB {formatETB(grandPhysicalETB)}</strong>,
                exceeding policy limit of{' '}
                <strong className="text-white">ETB {formatETB(branchConfig.insuranceLimit)}</strong> by{' '}
                <strong className="text-rose-400 font-bold">ETB {formatETB(excessAmount)}</strong>.
              </div>
            </div>
          </div>
          <button
            onClick={onOpenEvacuation}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Generate Cash Evacuation Order</span>
          </button>
        </div>
      )}

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Conventional Vault */}
        <div className="bg-slate-900/90 border-t-4 border-amber-500 p-4 rounded-xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
              Conventional Vault
            </span>
            <div className="font-mono text-xl sm:text-2xl font-black text-amber-400 mt-1">
              {formatETB(convBal)}
            </div>
          </div>
          <div className="text-[11px] text-slate-500 mt-2 font-medium">ETB Physical Cash</div>
        </div>

        {/* Ihsan Islamic Vault */}
        <div className="bg-slate-900/90 border-t-4 border-emerald-500 p-4 rounded-xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
              Ihsan Islamic Vault
            </span>
            <div className="font-mono text-xl sm:text-2xl font-black text-emerald-400 mt-1">
              {formatETB(ihsanBal)}
            </div>
          </div>
          <div className="text-[11px] text-emerald-500/80 mt-2 font-medium">
            Sharia-Compliant Balance
          </div>
        </div>

        {/* Foreign Currency FX Desk */}
        <div className="bg-slate-900/90 border-t-4 border-sky-500 p-4 rounded-xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
              Foreign Currency (FX) Desk
            </span>
            <div className="font-mono text-xl sm:text-2xl font-black text-sky-400 mt-1">
              {formatETB(fxTotalETB)}
            </div>
          </div>
          <div className="text-[11px] text-sky-400/80 mt-2 font-medium">
            ETB Equivalent Valuation
          </div>
        </div>

        {/* Grand Total */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950/70 border border-amber-500/30 p-4 rounded-xl shadow-lg flex flex-col justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-amber-300 block">
              Total Cash Position (Grand)
            </span>
            <div className="font-mono text-xl sm:text-2xl font-black text-amber-300 mt-1">
              {formatETB(totalVaultAndFX)}
            </div>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-medium">
            All Vaults &amp; Desks Combined
          </div>
        </div>
      </div>

      {/* Analytics: Donut & 7-Day Trend Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Composition Chart */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 pb-2 border-b border-slate-800">
            <PieIcon className="w-4 h-4 text-amber-500" />
            <span>Vault Holdings Composition</span>
          </div>
          <div className="flex flex-col items-center justify-center py-2">
            {/* SVG Ring Donut */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#1e293b" strokeWidth="16" />
                {/* Conventional */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#d97706"
                  strokeWidth="16"
                  strokeDasharray={`${(donutShares.convPct * 238.76) / 100} 238.76`}
                  strokeDashoffset="0"
                />
                {/* Ihsan */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="16"
                  strokeDasharray={`${(donutShares.ihsanPct * 238.76) / 100} 238.76`}
                  strokeDashoffset={`-${(donutShares.convPct * 238.76) / 100}`}
                />
                {/* FX */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#0284c7"
                  strokeWidth="16"
                  strokeDasharray={`${(donutShares.fxPct * 238.76) / 100} 238.76`}
                  strokeDashoffset={`-${((donutShares.convPct + donutShares.ihsanPct) * 238.76) / 100}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Total</span>
                <span className="text-xs font-mono font-bold text-white px-2 truncate max-w-[110px]">
                  {formatETB(totalVaultAndFX)}
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full grid grid-cols-1 gap-1.5 mt-3 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Conventional</span>
                </span>
                <span className="font-mono text-slate-400">
                  {donutShares.convPct.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>Ihsan Islamic</span>
                </span>
                <span className="font-mono text-slate-400">
                  {donutShares.ihsanPct.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                  <span>FX Desk</span>
                </span>
                <span className="font-mono text-slate-400">
                  {donutShares.fxPct.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Trend Chart */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>7-Day Vault Balance Trend (ETB)</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 lowercase">past entries</span>
          </div>

          <div className="h-44 flex items-end gap-2 pt-4 px-2">
            {past7Days.length === 0 ? (
              <div className="w-full text-center text-xs text-slate-500 py-10">
                Daily reconciliation records will populate the trend chart automatically.
              </div>
            ) : (
              past7Days.map((item) => {
                const heightPct = Math.max(6, Math.min(100, (item.total / maxTrend) * 100));
                const isCurrent = item.date === currentDate;
                return (
                  <div key={item.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                    <div className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition truncate max-w-full">
                      {formatETB(item.total)}
                    </div>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-md transition-all ${
                        isCurrent
                          ? 'bg-amber-500 shadow-md shadow-amber-500/20'
                          : 'bg-slate-700 hover:bg-slate-600'
                      }`}
                    />
                    <span className="text-[10px] font-mono text-slate-400 mt-1">
                      {item.date.slice(5)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* CONSOLIDATED GRAND TOTAL CS-4 SUMMARY SHEET */}
      <div className="bg-white rounded-2xl p-4 sm:p-7 shadow-xl border border-slate-200 text-slate-900">
        {/* Sheet Header */}
        <div className="border-b-2 border-black pb-3 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2">
          <div>
            <div className="text-2xl font-black text-amber-600 font-sans tracking-tight">
              Siinqee
            </div>
            <div className="text-xs uppercase font-bold text-slate-600">
              SIINQEE BANK (S.C)
            </div>
          </div>
          <div className="text-center sm:text-center w-full sm:w-auto">
            <div className="text-sm sm:text-base font-extrabold uppercase tracking-wide">
              CONSOLIDATED GRAND TOTAL CASH POSITION
            </div>
            <div className="text-xs font-bold text-slate-700">
              (CONVENTIONAL + IHSAN ISLAMIC VAULT COMBINED)
            </div>
          </div>
          <div className="text-left sm:text-right text-xs font-semibold">
            <div>
              Date:{' '}
              <span className="font-mono font-bold border-b border-black px-1">
                {currentDate}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">{ethDateStr}</div>
          </div>
        </div>

        {/* Responsive Table Wrapper */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full min-w-[620px] border-collapse border-2 border-black text-xs font-mono">
            <thead>
              <tr className="bg-slate-100 border-b border-black">
                <th rowSpan={2} className="border border-slate-400 p-1.5 text-left w-24">
                  Denom (ETB)
                </th>
                <th colSpan={2} className="border border-slate-400 p-1.5 text-center">
                  Previous (Opening)
                </th>
                <th colSpan={2} className="border border-slate-400 p-1.5 text-center">
                  Withdrawal (To Teller)
                </th>
                <th colSpan={2} className="border border-slate-400 p-1.5 text-center">
                  Loading (From Teller)
                </th>
                <th colSpan={2} className="border border-slate-400 p-1.5 text-center bg-amber-50">
                  Balance (Reserve+Ret)
                </th>
              </tr>
              <tr className="bg-slate-50 border-b border-black text-[11px]">
                <th className="border border-slate-400 p-1">Birr</th>
                <th className="border border-slate-400 p-1 w-3">c</th>
                <th className="border border-slate-400 p-1">Birr</th>
                <th className="border border-slate-400 p-1 w-3">c</th>
                <th className="border border-slate-400 p-1">Birr</th>
                <th className="border border-slate-400 p-1 w-3">c</th>
                <th className="border border-slate-400 p-1 bg-amber-50">Birr</th>
                <th className="border border-slate-400 p-1 w-3 bg-amber-50">c</th>
              </tr>
            </thead>
            <tbody>
              {/* Section 1 */}
              <tr className="bg-slate-200 font-bold uppercase text-[10px]">
                <td colSpan={9} className="p-1 px-2 border border-slate-400">
                  1. Bundle / Reserve Cash
                </td>
              </tr>
              {consolidated.bunRows.map((r) => (
                <tr key={`h_bun_${r.id}`} className="hover:bg-slate-50 border-b border-slate-300">
                  <td className="p-1 px-2 border border-slate-300 font-bold">{r.label}</td>
                  <td className="p-1 text-right border border-slate-300">
                    {r.p !== 0 ? formatETB(r.p) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                  <td className="p-1 text-right border border-slate-300">
                    {r.w !== 0 ? formatETB(r.w) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                  <td className="p-1 text-right border border-slate-300">
                    {r.l !== 0 ? formatETB(r.l) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                  <td className="p-1 text-right font-bold border border-slate-300 bg-amber-50/50">
                    {r.b !== 0 ? formatETB(r.b) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold border-y-2 border-black">
                <td className="p-1 px-2 border border-slate-400">SUBTOTAL (BUNDLE)</td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(consolidated.bunTot.p)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(consolidated.bunTot.w)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(consolidated.bunTot.l)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right font-black border border-slate-400">
                  {formatETB(consolidated.bunTot.b)}
                </td>
                <td className="border border-slate-400"></td>
              </tr>

              {/* Section 2 */}
              <tr className="bg-slate-200 font-bold uppercase text-[10px]">
                <td colSpan={9} className="p-1 px-2 border border-slate-400">
                  2. Loose &amp; Petty Cash
                </td>
              </tr>
              {consolidated.petRows.map((r) => (
                <tr key={`h_pet_${r.id}`} className="hover:bg-slate-50 border-b border-slate-300">
                  <td className="p-1 px-2 border border-slate-300 font-bold">{r.label}</td>
                  <td className="p-1 text-right border border-slate-300">
                    {r.p !== 0 ? formatETB(r.p) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                  <td className="p-1 text-right border border-slate-300">
                    {r.w !== 0 ? formatETB(r.w) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                  <td className="p-1 text-right border border-slate-300">
                    {r.l !== 0 ? formatETB(r.l) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                  <td className="p-1 text-right font-bold border border-slate-300 bg-amber-50/50">
                    {r.b !== 0 ? formatETB(r.b) : ''}
                  </td>
                  <td className="p-1 bg-slate-100 border border-slate-300"></td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold border-y-2 border-black">
                <td className="p-1 px-2 border border-slate-400">SUBTOTAL (LOOSE)</td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(consolidated.petTot.p)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(consolidated.petTot.w)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(consolidated.petTot.l)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right font-black border border-slate-400">
                  {formatETB(consolidated.petTot.b)}
                </td>
                <td className="border border-slate-400"></td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-emerald-50 text-emerald-950 font-black border-t-4 border-black text-xs">
                <td className="p-2 border border-black">GRAND TOTAL</td>
                <td className="p-2 text-right border border-black">
                  {formatETB(consolidated.grandTot.p)}
                </td>
                <td className="border border-black"></td>
                <td className="p-2 text-right border border-black">
                  {formatETB(consolidated.grandTot.w)}
                </td>
                <td className="border border-black"></td>
                <td className="p-2 text-right border border-black">
                  {formatETB(consolidated.grandTot.l)}
                </td>
                <td className="border border-black"></td>
                <td className="p-2 text-right font-black text-sm border border-black text-emerald-800">
                  {formatETB(consolidated.grandTot.b)}
                </td>
                <td className="border border-black"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* GL Reconciliation & Signatures Panel */}
        <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-end justify-between gap-6 pt-4 border-t border-slate-300">
          {/* Signatures */}
          <div className="flex-1 flex flex-col justify-end gap-10 py-2">
            <div>
              <div className="border-t-2 border-black pt-1 text-xs font-bold font-sans">
                {branchConfig.managerName}
              </div>
              <div className="text-[11px] text-slate-600 font-sans">
                Branch Manager / Supervisor Sign-off
              </div>
            </div>
            <div>
              <div className="border-t-2 border-black pt-1 text-xs font-bold font-sans">
                {branchConfig.cashierName}
              </div>
              <div className="text-[11px] text-slate-600 font-sans">
                Chief Cashier / Vault Custodian Sign-off
              </div>
            </div>
          </div>

          {/* GL Reconciliation Box */}
          <div className="w-full md:w-96 border-2 border-slate-800 rounded-xl p-4 bg-amber-50/40">
            <h4 className="text-xs font-extrabold text-center uppercase tracking-wider pb-2 border-b border-slate-300">
              General Ledger (GL) Position
            </h4>

            <div className="space-y-2 mt-3 text-xs font-mono">
              <div className="flex justify-between items-center py-1 border-b border-dotted border-slate-300">
                <span className="text-slate-600">Previous Opening (Auto):</span>
                <span className="font-bold">{formatETB(prevOpening)}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-dotted border-slate-300">
                <span className="text-emerald-700 font-semibold">(+) Debit (Cash Received):</span>
                <input
                  type="number"
                  step="any"
                  disabled={dayData.locked}
                  value={dayData.gl.debit === 0 ? '' : dayData.gl.debit}
                  placeholder="0.00"
                  onChange={(e) => onGLChange('debit', parseFloat(e.target.value) || 0)}
                  className="w-28 text-right bg-white border border-slate-400 rounded px-2 py-1 font-bold text-slate-900 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="flex justify-between items-center py-1 border-b border-dotted border-slate-300">
                <span className="text-rose-700 font-semibold">(-) Credit (Cash Disbursed):</span>
                <input
                  type="number"
                  step="any"
                  disabled={dayData.locked}
                  value={dayData.gl.credit === 0 ? '' : dayData.gl.credit}
                  placeholder="0.00"
                  onChange={(e) => onGLChange('credit', parseFloat(e.target.value) || 0)}
                  className="w-28 text-right bg-white border border-slate-400 rounded px-2 py-1 font-bold text-slate-900 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="flex justify-between items-center py-1 border-t-2 border-black font-bold">
                <span>= GL Closing Balance:</span>
                <span>{formatETB(glClosing)}</span>
              </div>

              <div className="flex justify-between items-center py-1 bg-slate-100 px-2 rounded font-bold">
                <span>Physical Vault Count:</span>
                <span>{formatETB(grandPhysicalETB)}</span>
              </div>

              <div
                className={`flex justify-between items-center p-2 rounded-lg border font-bold ${
                  hasVariance
                    ? 'bg-rose-100 border-rose-400 text-rose-800'
                    : 'bg-emerald-100 border-emerald-400 text-emerald-800'
                }`}
              >
                <span>Variance (Discrepancy):</span>
                <span className="text-sm">{formatETB(glVariance)}</span>
              </div>
            </div>

            {hasVariance && (
              <button
                onClick={onOpenDiscrepancy}
                className="w-full mt-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Generate Cash Over/Short Slip</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
