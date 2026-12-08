import React, { useState } from 'react';
import { X, Settings, Building2, Save } from 'lucide-react';
import { BranchConfig } from '../../types/cashbook';

interface BranchConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BranchConfig;
  onSave: (newConfig: BranchConfig) => void;
}

export const BranchConfigModal: React.FC<BranchConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
}) => {
  const [formData, setFormData] = useState<BranchConfig>({ ...config });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl text-white animate-in zoom-in-95 duration-150 my-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-base sm:text-lg">
            <Building2 className="w-5 h-5" />
            <span>Branch Profile &amp; Risk Parameters</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Branch Name</label>
              <input
                type="text"
                value={formData.branchName}
                onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Branch Code</label>
              <input
                type="text"
                value={formData.branchCode}
                onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">District / Region</label>
            <input
              type="text"
              value={formData.district}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="bg-amber-950/30 p-3 rounded-xl border border-amber-500/30">
            <label className="text-amber-400 font-semibold block mb-1">
              Vault Insurance Holding Limit (ETB)
            </label>
            <input
              type="number"
              min="0"
              value={formData.insuranceLimit}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  insuranceLimit: Math.max(0, parseFloat(e.target.value) || 0),
                })
              }
              required
              className="w-full bg-slate-950 border border-amber-600/50 rounded-lg px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-amber-400"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              If physical cash exceeds this threshold, the system triggers an emergency cash evacuation order.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 font-semibold block mb-1">
                Chief Cashier / Custodian
              </label>
              <input
                type="text"
                value={formData.cashierName}
                onChange={(e) => setFormData({ ...formData, cashierName: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-slate-400 font-semibold block mb-1">
                Branch Manager / Supervisor
              </label>
              <input
                type="text"
                value={formData.managerName}
                onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">Supervisor Lock PIN</label>
            <input
              type="password"
              value={formData.managerPin}
              onChange={(e) => setFormData({ ...formData, managerPin: e.target.value })}
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-2.5 pt-3">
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
              <Save className="w-4 h-4" />
              <span>Save Parameters</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
