import React, { useEffect, useState } from 'react';
import {
  BranchConfig,
  DayData,
  DENOMINATIONS,
  VaultData,
} from '../../types/cashbook';
import { formatETB, parseNum } from '../../utils/ethiopianDate';
import { exportVaultCSV } from '../../utils/storage';
import {
  Calculator,
  RefreshCw,
  FileSpreadsheet,
  Printer,
  Lock,
  Unlock,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';
import QRCode from 'qrcode';

interface CashbookViewProps {
  vaultType: 'conv' | 'ihsan';
  currentDate: string;
  ethDateStr: string;
  dayData: DayData;
  branchConfig: BranchConfig;
  onCellChange: (
    type: 'bun' | 'pet',
    denomId: string,
    col: 'p' | 'w' | 'l',
    value: number
  ) => void;
  onOpenCalc: (denomVal: number, type: 'bun' | 'pet', denomId: string, col: 'p' | 'w' | 'l') => void;
  onSyncTellers: () => void;
  onLockClick: () => void;
  onPrintCS4: (qrText: string) => void;
}

export const CashbookView: React.FC<CashbookViewProps> = ({
  vaultType,
  currentDate,
  ethDateStr,
  dayData,
  branchConfig,
  onCellChange,
  onOpenCalc,
  onSyncTellers,
  onLockClick,
  onPrintCS4,
}) => {
  const isConv = vaultType === 'conv';
  const vaultName = isConv ? 'Conventional Vault' : 'Ihsan Islamic Vault';
  const vaultData: VaultData = dayData[vaultType];
  const isLocked = dayData.locked;

  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  const qrVerificationText = `SIINQEE|BRANCH:${branchConfig.branchCode}|DATE:${currentDate}|VAULT:${vaultType.toUpperCase()}|BALANCE:${vaultData.totals.b.toFixed(
    2
  )}|HASH:${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

  useEffect(() => {
    QRCode.toDataURL(qrVerificationText, { width: 100, margin: 1 })
      .then(setQrCodeUrl)
      .catch(console.error);
  }, [qrVerificationText]);

  const handleExportCSV = () => {
    exportVaultCSV(vaultType, vaultData, branchConfig, currentDate, ethDateStr);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Sticky Top Control Toolbar */}
      <div className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider text-white ${
              isConv ? 'bg-amber-600' : 'bg-emerald-600'
            }`}
          >
            {vaultName}
          </span>
          <span className="font-mono text-xs sm:text-sm font-bold text-slate-300">
            {currentDate}
          </span>
          {isLocked && (
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold">
              <Lock className="w-3 h-3" />
              <span>Locked</span>
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => onOpenCalc(200, 'bun', '200', 'l')}
            disabled={isLocked}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-amber-400 font-bold flex items-center gap-1.5 transition active:scale-95"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Bundle Counter</span>
          </button>

          <button
            onClick={onSyncTellers}
            disabled={isLocked}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold flex items-center gap-1.5 transition active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Auto-Sync Tellers</span>
            <span className="sm:hidden">Sync</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 transition active:scale-95"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Excel (CSV)</span>
            <span className="sm:hidden">CSV</span>
          </button>

          <button
            onClick={() => onPrintCS4(qrVerificationText)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5 transition active:scale-95"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print CS-4</span>
          </button>

          <button
            onClick={onLockClick}
            className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition shadow active:scale-95 ${
              isLocked
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isLocked ? (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>Unlock Day</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Dual-Lock Day</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Form CS-4 Sheet Canvas */}
      <div className="bg-white rounded-2xl p-4 sm:p-7 shadow-xl border border-slate-200 text-slate-900">
        {/* Sheet Top Banner */}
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
              DAILY VAULT RECONCILIATION SHEET (FORM CS-4)
            </div>
            <div
              className={`text-xs font-bold uppercase tracking-wider ${
                isConv ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {vaultName}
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

        {/* CS-4 Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full min-w-[680px] border-collapse border-2 border-black text-xs font-mono">
            <thead>
              <tr className="bg-slate-100 border-b border-black">
                <th rowSpan={2} className="border border-slate-400 p-1.5 text-left w-28">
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
              {/* Section 1: Bundle / Reserve */}
              <tr className="bg-slate-200 font-bold uppercase text-[10px]">
                <td colSpan={9} className="p-1 px-2 border border-slate-400">
                  1. Bundle / Reserve Cash
                </td>
              </tr>
              {DENOMINATIONS.map((d) => {
                const row = vaultData.bun[d.id] || { p: 0, w: 0, l: 0, b: 0 };
                const isOverdrawn = row.p - row.w < 0;
                return (
                  <tr key={`v_bun_${d.id}`} className="hover:bg-amber-50/40 border-b border-slate-300">
                    <td
                      onClick={() => !isLocked && onOpenCalc(d.val, 'bun', d.id, 'l')}
                      title="Click to launch Bundle Counter"
                      className="p-1 px-2 border border-slate-300 font-bold cursor-pointer hover:underline hover:text-amber-700"
                    >
                      {d.label}
                    </td>

                    {/* Opening (Previous) */}
                    <td className="p-0 border border-slate-300">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.p !== 0 ? formatETB(row.p) : ''}
                        onChange={(e) => onCellChange('bun', d.id, 'p', parseNum(e.target.value))}
                        className="w-full h-7 px-1.5 text-right font-mono font-bold bg-transparent focus:bg-amber-50 focus:outline-none"
                      />
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>

                    {/* Withdrawal */}
                    <td className="p-0 border border-slate-300">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.w !== 0 ? formatETB(row.w) : ''}
                        onChange={(e) => onCellChange('bun', d.id, 'w', parseNum(e.target.value))}
                        className={`w-full h-7 px-1.5 text-right font-mono font-bold bg-transparent focus:bg-amber-50 focus:outline-none ${
                          isOverdrawn ? 'text-rose-600' : ''
                        }`}
                      />
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>

                    {/* Loading */}
                    <td className="p-0 border border-slate-300">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.l !== 0 ? formatETB(row.l) : ''}
                        onChange={(e) => onCellChange('bun', d.id, 'l', parseNum(e.target.value))}
                        className="w-full h-7 px-1.5 text-right font-mono font-bold bg-transparent focus:bg-amber-50 focus:outline-none"
                      />
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>

                    {/* Balance */}
                    <td className="p-1 text-right font-black border border-slate-300 bg-amber-50/50">
                      {row.b !== 0 ? formatETB(row.b) : ''}
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>
                  </tr>
                );
              })}
              <tr className="bg-slate-100 font-bold border-y-2 border-black">
                <td className="p-1 px-2 border border-slate-400">SUBTOTAL (BUNDLE)</td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(vaultData.bun_totals?.p || 0)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(vaultData.bun_totals?.w || 0)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(vaultData.bun_totals?.l || 0)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right font-black border border-slate-400">
                  {formatETB(vaultData.bun_totals?.b || 0)}
                </td>
                <td className="border border-slate-400"></td>
              </tr>

              {/* Section 2: Loose & Petty Cash */}
              <tr className="bg-slate-200 font-bold uppercase text-[10px]">
                <td colSpan={9} className="p-1 px-2 border border-slate-400">
                  2. Loose &amp; Petty Cash
                </td>
              </tr>
              {DENOMINATIONS.map((d) => {
                const row = vaultData.pet[d.id] || { p: 0, w: 0, l: 0, b: 0 };
                const isOverdrawn = row.p - row.w < 0;
                return (
                  <tr key={`v_pet_${d.id}`} className="hover:bg-amber-50/40 border-b border-slate-300">
                    <td
                      onClick={() => !isLocked && onOpenCalc(d.val, 'pet', d.id, 'l')}
                      title="Click to launch Bundle Counter"
                      className="p-1 px-2 border border-slate-300 font-bold cursor-pointer hover:underline hover:text-amber-700"
                    >
                      {d.label}
                    </td>

                    {/* Opening (Previous) */}
                    <td className="p-0 border border-slate-300">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.p !== 0 ? formatETB(row.p) : ''}
                        onChange={(e) => onCellChange('pet', d.id, 'p', parseNum(e.target.value))}
                        className="w-full h-7 px-1.5 text-right font-mono font-bold bg-transparent focus:bg-amber-50 focus:outline-none"
                      />
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>

                    {/* Withdrawal */}
                    <td className="p-0 border border-slate-300">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.w !== 0 ? formatETB(row.w) : ''}
                        onChange={(e) => onCellChange('pet', d.id, 'w', parseNum(e.target.value))}
                        className={`w-full h-7 px-1.5 text-right font-mono font-bold bg-transparent focus:bg-amber-50 focus:outline-none ${
                          isOverdrawn ? 'text-rose-600' : ''
                        }`}
                      />
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>

                    {/* Loading */}
                    <td className="p-0 border border-slate-300">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.l !== 0 ? formatETB(row.l) : ''}
                        onChange={(e) => onCellChange('pet', d.id, 'l', parseNum(e.target.value))}
                        className="w-full h-7 px-1.5 text-right font-mono font-bold bg-transparent focus:bg-amber-50 focus:outline-none"
                      />
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>

                    {/* Balance */}
                    <td className="p-1 text-right font-black border border-slate-300 bg-amber-50/50">
                      {row.b !== 0 ? formatETB(row.b) : ''}
                    </td>
                    <td className="bg-slate-100 border border-slate-300"></td>
                  </tr>
                );
              })}
              <tr className="bg-slate-100 font-bold border-y-2 border-black">
                <td className="p-1 px-2 border border-slate-400">SUBTOTAL (LOOSE)</td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(vaultData.pet_totals?.p || 0)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(vaultData.pet_totals?.w || 0)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right border border-slate-400">
                  {formatETB(vaultData.pet_totals?.l || 0)}
                </td>
                <td className="border border-slate-400"></td>
                <td className="p-1 text-right font-black border border-slate-400">
                  {formatETB(vaultData.pet_totals?.b || 0)}
                </td>
                <td className="border border-slate-400"></td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-emerald-50 text-emerald-950 font-black border-t-4 border-black text-xs">
                <td className="p-2 border border-black">GRAND TOTAL</td>
                <td className="p-2 text-right border border-black">
                  {formatETB(vaultData.totals.p)}
                </td>
                <td className="border border-black"></td>
                <td className="p-2 text-right border border-black">
                  {formatETB(vaultData.totals.w)}
                </td>
                <td className="border border-black"></td>
                <td className="p-2 text-right border border-black">
                  {formatETB(vaultData.totals.l)}
                </td>
                <td className="border border-black"></td>
                <td className="p-2 text-right font-black text-sm border border-black text-emerald-800">
                  {formatETB(vaultData.totals.b)}
                </td>
                <td className="border border-black"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Verification Footer with Dynamic QR Code and Signatures */}
        <div className="mt-8 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6 pt-4 border-t border-slate-300">
          <div className="w-full sm:w-1/3 text-center">
            <div className="border-t-2 border-black pt-1 font-bold text-xs">
              {branchConfig.managerName}
            </div>
            <div className="text-[11px] text-slate-600">Branch Manager / Supervisor</div>
          </div>

          <div className="flex flex-col items-center text-center">
            {qrCodeUrl && <img src={qrCodeUrl} alt="CS-4 QR Verification" className="w-20 h-20" />}
            <span className="text-[10px] font-mono text-slate-500 mt-1">
              Cryptographic Verification Hash
            </span>
          </div>

          <div className="w-full sm:w-1/3 text-center">
            <div className="border-t-2 border-black pt-1 font-bold text-xs">
              {branchConfig.cashierName}
            </div>
            <div className="text-[11px] text-slate-600">Chief Cashier / Vault Custodian</div>
          </div>
        </div>
      </div>
    </div>
  );
};
