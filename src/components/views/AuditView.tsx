import React from 'react';
import { AuditLogEntry } from '../../types/cashbook';
import { ShieldCheck, Trash2 } from 'lucide-react';

interface AuditViewProps {
  logs: AuditLogEntry[];
  onClearLogs: () => void;
}

export const AuditView: React.FC<AuditViewProps> = ({ logs, onClearLogs }) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Tamper-Evident Action Audit Journal
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Sequential cryptographic tracking log of all cell entries, dual-control locks, and rate updates.
          </p>
        </div>
        <button
          onClick={onClearLogs}
          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-bold text-xs flex items-center gap-1.5 transition active:scale-95"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Logs</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-300 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Operator</th>
                <th className="p-3">Scope / Target</th>
                <th className="p-3">Action</th>
                <th className="p-3 text-right">Previous Value</th>
                <th className="p-3 text-right">New Recorded Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200 font-mono">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-xs font-sans">
                    No audit records recorded yet. All changes will be logged here.
                  </td>
                </tr>
              ) : (
                logs.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/50 transition">
                    <td className="p-3 text-slate-400">{item.timestamp}</td>
                    <td className="p-3 font-sans font-semibold text-white">{item.user}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-bold">
                        {item.scope}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300 font-sans">{item.action}</td>
                    <td className="p-3 text-right text-slate-500">{item.oldVal}</td>
                    <td className="p-3 text-right text-amber-400 font-bold">{item.newVal}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
