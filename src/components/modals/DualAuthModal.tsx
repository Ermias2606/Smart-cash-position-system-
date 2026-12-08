import React, { useState } from 'react';
import { X, Lock, ShieldCheck, AlertCircle } from 'lucide-react';

interface DualAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (pin: string) => boolean;
  managerName: string;
}

export const DualAuthModal: React.FC<DualAuthModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  managerName,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onConfirm(pin);
    if (!success) {
      setError(true);
    } else {
      setPin('');
      setError(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-2xl text-white animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
            <Lock className="w-5 h-5" />
            <span>Supervisor Dual-Control</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Branch policy requires authentication from Branch Manager or Operations Supervisor{' '}
            <strong className="text-amber-400 font-semibold">{managerName}</strong> to lock the
            daily vault books.
          </p>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">
              Supervisor Security PIN
            </label>
            <input
              type="password"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError(false);
              }}
              placeholder="Enter Supervisor PIN"
              className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2.5 text-center text-xl tracking-widest font-mono text-white focus:outline-none ${
                error
                  ? 'border-rose-500 ring-2 ring-rose-500/30'
                  : 'border-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30'
              }`}
            />
            {error && (
              <div className="flex items-center gap-1.5 mt-2 text-rose-400 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Invalid Supervisor PIN. Please check credentials.</span>
              </div>
            )}
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-xs text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-xs text-white flex items-center justify-center gap-1.5 transition shadow-lg shadow-emerald-950"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Authorize &amp; Lock</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
