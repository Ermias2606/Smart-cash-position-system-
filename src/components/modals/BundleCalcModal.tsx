import React, { useState, useEffect } from 'react';
import { X, Calculator, Plus, Check } from 'lucide-react';
import { formatETB } from '../../utils/ethiopianDate';
import { DENOMINATIONS } from '../../types/cashbook';

interface BundleCalcModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (totalValue: number) => void;
  initialDenomVal?: number;
}

export const BundleCalcModal: React.FC<BundleCalcModalProps> = ({
  isOpen,
  onClose,
  onApply,
  initialDenomVal = 200,
}) => {
  const [denomVal, setDenomVal] = useState<number>(initialDenomVal);
  const [bundles, setBundles] = useState<number>(0);
  const [packets, setPackets] = useState<number>(0);
  const [loose, setLoose] = useState<number>(0);

  useEffect(() => {
    setDenomVal(initialDenomVal);
    setBundles(0);
    setPackets(0);
    setLoose(0);
  }, [initialDenomVal, isOpen]);

  if (!isOpen) return null;

  // 1 Bundle = 1,000 notes; 1 Packet = 100 notes; Loose = single notes
  const totalNotes = bundles * 1000 + packets * 100 + loose;
  const computedTotal = totalNotes * denomVal;

  const handleApply = () => {
    onApply(computedTotal);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl text-white animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-base sm:text-lg">
            <Calculator className="w-5 h-5 text-amber-400" />
            <span>Bundle &amp; Piece Counter</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Denomination Picker Chips */}
        <div className="mt-4">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
            Select Denomination
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
            {DENOMINATIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDenomVal(d.val)}
                className={`py-1.5 px-2 text-xs font-bold rounded-lg transition-all ${
                  denomVal === d.val
                    ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
        <div className="mt-5 space-y-3.5">
          {/* Bundles */}
          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-amber-300">
                Bundles (1,000 notes each)
              </span>
              <span className="text-[11px] text-slate-400">
                = {(bundles * 1000).toLocaleString()} notes
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={bundles === 0 ? '' : bundles}
                placeholder="0"
                onChange={(e) => setBundles(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-base font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              <div className="flex gap-1">
                {[1, 5, 10].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => setBundles((b) => b + inc)}
                    className="px-2 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-[11px] font-bold text-amber-300"
                  >
                    +{inc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Packets */}
          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-amber-300">
                Packets (100 notes each)
              </span>
              <span className="text-[11px] text-slate-400">
                = {(packets * 100).toLocaleString()} notes
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={packets === 0 ? '' : packets}
                placeholder="0"
                onChange={(e) => setPackets(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-base font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              <div className="flex gap-1">
                {[1, 5].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => setPackets((p) => p + inc)}
                    className="px-2 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-[11px] font-bold text-amber-300"
                  >
                    +{inc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Loose Pieces */}
          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-amber-300">Loose Pieces / Single Notes</span>
              <span className="text-[11px] text-slate-400">= {loose} notes</span>
            </div>
            <input
              type="number"
              min="0"
              value={loose === 0 ? '' : loose}
              placeholder="0"
              onChange={(e) => setLoose(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-base font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Computed Result Box */}
        <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-br from-amber-950/60 via-amber-900/40 to-slate-900 border border-amber-500/40">
          <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
            Computed Value (Denom: ETB {denomVal})
          </div>
          <div className="flex items-baseline justify-between mt-1">
            <span className="font-mono text-2xl font-black text-amber-300">
              {formatETB(computedTotal)} <span className="text-xs text-amber-400">ETB</span>
            </span>
            <span className="text-xs text-slate-300 font-medium">
              {totalNotes.toLocaleString()} pieces
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2.5 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-xs sm:text-sm text-slate-300 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 font-bold text-xs sm:text-sm text-slate-950 flex items-center justify-center gap-1.5 transition shadow-lg shadow-amber-900/30 active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>Apply To Cell</span>
          </button>
        </div>
      </div>
    </div>
  );
};
