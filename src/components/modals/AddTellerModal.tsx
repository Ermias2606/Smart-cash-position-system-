import React, { useState } from 'react';
import { X, UserPlus, Check } from 'lucide-react';
import { TellerRecord } from '../../types/cashbook';

interface AddTellerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (teller: TellerRecord) => void;
}

export const AddTellerModal: React.FC<AddTellerModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [advance, setAdvance] = useState<number>(0);
  const [turnin, setTurnin] = useState<number>(0);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !name.trim()) return;
    onAdd({
      id: id.trim().toUpperCase(),
      name: name.trim(),
      advance,
      turnin,
    });
    setId('');
    setName('');
    setAdvance(0);
    setTurnin(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl text-white animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
            <UserPlus className="w-5 h-5" />
            <span>Register Teller / ATM Terminal</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="text-slate-400 font-semibold block mb-1">
              Terminal / Teller Identifier
            </label>
            <input
              type="text"
              placeholder="e.g. TLR-03 or ATM-02"
              value={id}
              onChange={(e) => setId(e.target.value)}
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">
              Operator / Custodian Name
            </label>
            <input
              type="text"
              placeholder="e.g. Chaltu Kebede"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">
              Morning Advance / Loading (ETB)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={advance === 0 ? '' : advance}
              placeholder="0.00"
              onChange={(e) => setAdvance(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">
              Evening Turn-In / Returned (ETB)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={turnin === 0 ? '' : turnin}
              placeholder="0.00"
              onChange={(e) => setTurnin(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 font-bold text-slate-950 flex items-center justify-center gap-1.5 transition shadow"
            >
              <Check className="w-4 h-4" />
              <span>Save Record</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
