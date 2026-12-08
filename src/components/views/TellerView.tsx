import React from 'react';
import { TellerRecord } from '../../types/cashbook';
import { formatETB, parseNum } from '../../utils/ethiopianDate';
import { UserPlus, Printer, Trash2, ArrowUpRight, ArrowDownLeft, Users } from 'lucide-react';

interface TellerViewProps {
  tellers: TellerRecord[];
  isLocked: boolean;
  onUpdateTeller: (index: number, field: 'advance' | 'turnin', val: number) => void;
  onRemoveTeller: (index: number) => void;
  onOpenAddModal: () => void;
  onPrintSlip: (teller: TellerRecord) => void;
}

export const TellerView: React.FC<TellerViewProps> = ({
  tellers,
  isLocked,
  onUpdateTeller,
  onRemoveTeller,
  onOpenAddModal,
  onPrintSlip,
}) => {
  const totalAdvance = tellers.reduce((acc, t) => acc + (t.advance || 0), 0);
  const totalTurnin = tellers.reduce((acc, t) => acc + (t.turnin || 0), 0);
  const netPosition = totalAdvance - totalTurnin;

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Teller &amp; ATM Cash Clearing Register
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Daily vault disbursement and turn-in reconciliation per cashier till and ATM cassette.
          </p>
        </div>
        <button
          onClick={onOpenAddModal}
          disabled={isLocked}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shadow active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register Terminal</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">
            Total Morning Advances
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-rose-400 mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-4 h-4 text-rose-400" />
            <span>{formatETB(totalAdvance)} ETB</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Disbursed to counters &amp; ATMs</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">
            Total Evening Turn-Ins
          </span>
          <div className="font-mono text-lg sm:text-xl font-bold text-emerald-400 mt-1 flex items-center gap-1">
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
            <span>{formatETB(totalTurnin)} ETB</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Returned into main vault</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[11px] font-bold uppercase text-slate-400 block">
            Net Clearing Balance
          </span>
          <div
            className={`font-mono text-lg sm:text-xl font-black mt-1 ${
              netPosition >= 0 ? 'text-amber-400' : 'text-rose-400'
            }`}
          >
            {formatETB(netPosition)} ETB
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Vault net cash movement</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-300 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">Terminal / Teller ID</th>
                <th className="p-3">Operator Name</th>
                <th className="p-3 text-right">Morning Advance (ETB)</th>
                <th className="p-3 text-right">Evening Turn-In (ETB)</th>
                <th className="p-3 text-right">Net Position</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {tellers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-xs">
                    No active teller or ATM terminals registered for this date.
                  </td>
                </tr>
              ) : (
                tellers.map((t, idx) => {
                  const net = (t.advance || 0) - (t.turnin || 0);
                  return (
                    <tr key={`${t.id}_${idx}`} className="hover:bg-slate-800/50 transition">
                      <td className="p-3 font-mono font-bold text-amber-400">{t.id}</td>
                      <td className="p-3 font-medium text-white">{t.name}</td>
                      <td className="p-3 text-right">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          disabled={isLocked}
                          value={t.advance === 0 ? '' : t.advance}
                          placeholder="0.00"
                          onChange={(e) =>
                            onUpdateTeller(idx, 'advance', parseNum(e.target.value))
                          }
                          className="w-28 text-right bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 font-mono text-white focus:outline-none focus:border-amber-500"
                        />
                      </td>
                      <td className="p-3 text-right">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          disabled={isLocked}
                          value={t.turnin === 0 ? '' : t.turnin}
                          placeholder="0.00"
                          onChange={(e) =>
                            onUpdateTeller(idx, 'turnin', parseNum(e.target.value))
                          }
                          className="w-28 text-right bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 font-mono text-white focus:outline-none focus:border-amber-500"
                        />
                      </td>
                      <td
                        className={`p-3 text-right font-mono font-bold ${
                          net < 0 ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {formatETB(net)} ETB
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => onPrintSlip(t)}
                            title="Print Cash Handover Slip"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          {!isLocked && (
                            <button
                              onClick={() => onRemoveTeller(idx)}
                              title="Delete terminal"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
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
