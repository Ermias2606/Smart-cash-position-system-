import React, { useState } from 'react';
import { X, RefreshCw, Save } from 'lucide-react';
import { FXRate } from '../../types/cashbook';

interface FXRatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  rates: Record<string, FXRate>;
  onSave: (updatedRates: Record<string, FXRate>) => void;
}

export const FXRatesModal: React.FC<FXRatesModalProps> = ({
  isOpen,
  onClose,
  rates,
  onSave,
}) => {
  const [localRates, setLocalRates] = useState<Record<string, FXRate>>({ ...rates });

  if (!isOpen) return null;

  const handleRateChange = (code: string, newRate: number) => {
    setLocalRates({
      ...localRates,
      [code]: {
        ...localRates[code],
        rate: Math.max(0, newRate),
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localRates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl text-white animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-sky-400 font-bold text-base sm:text-lg">
            <RefreshCw className="w-5 h-5 text-sky-400" />
            <span>Update NBE Indicative FX Rates</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="text-xs text-slate-300">
            Set official National Bank of Ethiopia (NBE) indicative buying rates to revalue foreign physical notes into ETB counter-value.
          </div>

          <div className="space-y-2 mt-2 max-h-[60vh] overflow-y-auto pr-1">
            {Object.keys(localRates).map((code) => {
              const r = localRates[code];
              return (
                <div
                  key={code}
                  className="flex items-center justify-between gap-3 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-sky-300 font-mono text-sm block">
                      {code}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate block">
                      {r.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={r.rate}
                      onChange={(e) =>
                        handleRateChange(code, parseFloat(e.target.value) || 0)
                      }
                      className="w-24 sm:w-28 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-right font-mono text-xs font-bold text-white focus:outline-none focus:border-sky-400"
                    />
                    <span className="text-[11px] text-slate-400 font-mono">ETB</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-xs text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 font-bold text-xs text-white flex items-center justify-center gap-1.5 transition shadow"
            >
              <Save className="w-4 h-4" />
              <span>Apply Rates</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
