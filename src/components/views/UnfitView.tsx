import React from 'react';
import { DENOMINATIONS, UnfitRecord } from '../../types/cashbook';
import { formatETB, parseNum } from '../../utils/ethiopianDate';
import { Shield, Printer, CheckCircle2, RotateCcw, AlertOctagon } from 'lucide-react';

interface UnfitViewProps {
  unfitData: Record<string, UnfitRecord>;
  isLocked: boolean;
  onUpdateCell: (denomId: string, col: 'fit' | 'counter' | 'unfit', val: number) => void;
  onPrintRepatriation: () => void;
}

export const UnfitView: React.FC<UnfitViewProps> = ({
  unfitData,
  isLocked,
  onUpdateCell,
  onPrintRepatriation,
}) => {
  let totalFit = 0;
  let totalCounter = 0;
  let totalUnfit = 0;

  DENOMINATIONS.forEach((d) => {
    const row = unfitData[d.id] || { fit: 0, counter: 0, unfit: 0 };
    totalFit += row.fit || 0;
    totalCounter += row.counter || 0;
    totalUnfit += row.unfit || 0;
  });

  const grandSegregated = totalFit + totalCounter + totalUnfit;

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Fit vs. Unfit (Mutilated) Currency Inventory
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            National Bank of Ethiopia (NBE) Clean Money Directive compliance &amp; repatriation schedule.
          </p>
        </div>
        <button
          onClick={onPrintRepatriation}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow active:scale-95"
        >
          <Printer className="w-4 h-4" />
          <span>NBE Repatriation Schedule</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl border-l-4 border-l-emerald-500">
          <span className="text-[11px] font-bold uppercase text-slate-400 block flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>ATM-Fit Notes (Clean)</span>
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-emerald-400 mt-1">
            {formatETB(totalFit)} ETB
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Ready for ATM cassette loading</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl border-l-4 border-l-amber-500">
          <span className="text-[11px] font-bold uppercase text-slate-400 block flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            <span>Counter-Fit Notes</span>
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-amber-400 mt-1">
            {formatETB(totalCounter)} ETB
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Teller counter circulation</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl border-l-4 border-l-rose-500">
          <span className="text-[11px] font-bold uppercase text-slate-400 block flex items-center gap-1.5">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
            <span>Mutilated / Soiled (Unfit)</span>
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-rose-400 mt-1">
            {formatETB(totalUnfit)} ETB
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Tagged for Central Bank dispatch</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-300 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">Denomination</th>
                <th className="p-3 text-right">ATM-Fit Notes (Birr)</th>
                <th className="p-3 text-right">Counter-Fit Notes (Birr)</th>
                <th className="p-3 text-right">Mutilated / Unfit (Birr)</th>
                <th className="p-3 text-right">Total Segregated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {DENOMINATIONS.map((d) => {
                const row = unfitData[d.id] || { fit: 0, counter: 0, unfit: 0 };
                const rowTotal = (row.fit || 0) + (row.counter || 0) + (row.unfit || 0);

                return (
                  <tr key={d.id} className="hover:bg-slate-800/50 transition">
                    <td className="p-3 font-bold font-mono text-amber-400">ETB {d.label}</td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        disabled={isLocked}
                        value={row.fit === 0 ? '' : row.fit}
                        placeholder="0.00"
                        onChange={(e) =>
                          onUpdateCell(d.id, 'fit', parseNum(e.target.value))
                        }
                        className="w-28 text-right bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        disabled={isLocked}
                        value={row.counter === 0 ? '' : row.counter}
                        placeholder="0.00"
                        onChange={(e) =>
                          onUpdateCell(d.id, 'counter', parseNum(e.target.value))
                        }
                        className="w-28 text-right bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 font-mono text-amber-400 focus:outline-none focus:border-amber-500"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        disabled={isLocked}
                        value={row.unfit === 0 ? '' : row.unfit}
                        placeholder="0.00"
                        onChange={(e) =>
                          onUpdateCell(d.id, 'unfit', parseNum(e.target.value))
                        }
                        className="w-28 text-right bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 font-mono text-rose-400 focus:outline-none focus:border-rose-500"
                      />
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-white">
                      {formatETB(rowTotal)} ETB
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-slate-950 border-t-2 border-slate-700 text-xs font-black">
              <tr>
                <td className="p-3 text-white">TOTAL SEGREGATED</td>
                <td className="p-3 text-right text-emerald-400 font-mono">
                  {formatETB(totalFit)} ETB
                </td>
                <td className="p-3 text-right text-amber-400 font-mono">
                  {formatETB(totalCounter)} ETB
                </td>
                <td className="p-3 text-right text-rose-400 font-mono">
                  {formatETB(totalUnfit)} ETB
                </td>
                <td className="p-3 text-right text-amber-300 font-mono text-sm">
                  {formatETB(grandSegregated)} ETB
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
