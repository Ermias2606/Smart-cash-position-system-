import React from 'react';
import { DayData } from '../../types/cashbook';
import { formatETB, gregorianToEthiopian } from '../../utils/ethiopianDate';
import { History, FolderOpen, Lock, Unlock } from 'lucide-react';

interface HistoryViewProps {
  db: Record<string, DayData>;
  onSelectDate: (dateStr: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ db, onSelectDate }) => {
  const dates = Object.keys(db).sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-amber-500" />
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            Archived Daily Reconciliations
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Past vault sessions, GL variances, supervisor lock records, and historical books.
        </p>
      </div>

      {/* Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-300 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">Date (G.C / E.C)</th>
                <th className="p-3 text-right">Conventional Vault</th>
                <th className="p-3 text-right">Ihsan Islamic Vault</th>
                <th className="p-3 text-right">Grand Total (ETB)</th>
                <th className="p-3 text-right">GL Variance</th>
                <th className="p-3 text-center">Lock Status</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200 font-mono">
              {dates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 text-xs font-sans">
                    No historical archives found.
                  </td>
                </tr>
              ) : (
                dates.map((d) => {
                  const item = db[d];
                  const cBal = item?.conv?.totals?.b || 0;
                  const iBal = item?.ihsan?.totals?.b || 0;
                  const total = cBal + iBal;
                  const prev = (item?.conv?.totals?.p || 0) + (item?.ihsan?.totals?.p || 0);
                  const glClosing = prev + (item?.gl?.debit || 0) - (item?.gl?.credit || 0);
                  const variance = total - glClosing;
                  const ethDate = gregorianToEthiopian(d);

                  return (
                    <tr key={d} className="hover:bg-slate-800/50 transition">
                      <td className="p-3 font-sans">
                        <span className="font-mono font-bold text-white block">{d}</span>
                        <span className="text-[11px] text-slate-400 font-sans">{ethDate}</span>
                      </td>
                      <td className="p-3 text-right text-amber-400">{formatETB(cBal)}</td>
                      <td className="p-3 text-right text-emerald-400">{formatETB(iBal)}</td>
                      <td className="p-3 text-right font-black text-white">{formatETB(total)}</td>
                      <td
                        className={`p-3 text-right font-bold ${
                          Math.abs(variance) > 0.01 ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {formatETB(variance)}
                      </td>
                      <td className="p-3 text-center font-sans">
                        {item.locked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
                            <Lock className="w-3 h-3" />
                            <span>Locked</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-bold">
                            <Unlock className="w-3 h-3" />
                            <span>Open</span>
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-center font-sans">
                        <button
                          onClick={() => onSelectDate(d)}
                          className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1 mx-auto transition active:scale-95"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Open</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
