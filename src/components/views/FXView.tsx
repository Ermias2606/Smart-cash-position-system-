import React from 'react';
import { FXRate } from '../../types/cashbook';
import { formatETB, parseNum } from '../../utils/ethiopianDate';
import { Globe2, Edit3, ArrowRightLeft } from 'lucide-react';

interface FXViewProps {
  fxBalances: Record<string, number>;
  fxRates: Record<string, FXRate>;
  isLocked: boolean;
  onUpdateBalance: (code: string, val: number) => void;
  onOpenRatesModal: () => void;
  onQuickEditRate: (code: string) => void;
}

export const FXView: React.FC<FXViewProps> = ({
  fxBalances,
  fxRates,
  isLocked,
  onUpdateBalance,
  onOpenRatesModal,
  onQuickEditRate,
}) => {
  let grandETBEquivalent = 0;

  Object.keys(fxRates).forEach((code) => {
    const bal = fxBalances[code] || 0;
    const r = fxRates[code]?.rate || 1;
    grandETBEquivalent += bal * r;
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Foreign Currency (FX) Desk &amp; Revaluation
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Physical foreign cash holdings revalued at National Bank of Ethiopia indicative buying rates.
          </p>
        </div>
        <button
          onClick={onOpenRatesModal}
          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow active:scale-95"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Update Exchange Rates</span>
        </button>
      </div>

      {/* Grand Total Valuation Card */}
      <div className="bg-gradient-to-r from-sky-950/60 via-slate-900 to-slate-900 border border-sky-500/40 p-4 rounded-xl flex items-center justify-between">
        <div>
          <span className="text-xs uppercase font-bold text-sky-300 block">
            Total FX Vault Holdings Counter-Value
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Aggregated conversion of foreign currencies into ETB
          </span>
        </div>
        <div className="font-mono text-xl sm:text-2xl font-black text-sky-300">
          {formatETB(grandETBEquivalent)} <span className="text-xs text-sky-400">ETB</span>
        </div>
      </div>

      {/* FX Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-300 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">Currency Code</th>
                <th className="p-3">Currency Name</th>
                <th className="p-3 text-right">Physical Foreign Notes</th>
                <th className="p-3 text-right">Indicative Rate (ETB)</th>
                <th className="p-3 text-right">Counter-Value (ETB)</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {Object.keys(fxRates).map((code) => {
                const info = fxRates[code];
                const bal = fxBalances[code] || 0;
                const etbVal = bal * info.rate;

                return (
                  <tr key={code} className="hover:bg-slate-800/50 transition">
                    <td className="p-3 font-mono font-bold text-sky-400 text-sm">{code}</td>
                    <td className="p-3 font-medium text-white">{info.name}</td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        disabled={isLocked}
                        value={bal === 0 ? '' : bal}
                        placeholder="0.00"
                        onChange={(e) => onUpdateBalance(code, parseNum(e.target.value))}
                        className="w-32 text-right bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 font-mono text-white focus:outline-none focus:border-sky-500 font-bold"
                      />
                    </td>
                    <td className="p-3 text-right font-mono text-slate-300">
                      {formatETB(info.rate)} ETB
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-sky-300">
                      {formatETB(etbVal)} ETB
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => onQuickEditRate(code)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 hover:text-white transition flex items-center gap-1 mx-auto"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit Rate</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-slate-950 border-t-2 border-slate-700 text-xs font-black">
              <tr>
                <td colSpan={4} className="p-3 text-white">
                  TOTAL FOREIGN CURRENCY POSITION (ETB)
                </td>
                <td className="p-3 text-right text-sky-300 font-mono text-sm">
                  {formatETB(grandETBEquivalent)} ETB
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
