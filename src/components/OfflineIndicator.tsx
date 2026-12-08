import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff, Wifi, HardDrive } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 pointer-events-auto">
      {!isOnline ? (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-600 text-white text-xs font-bold shadow-lg shadow-amber-900/30 border border-amber-400/40 animate-pulse">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Offline Mode (Local Storage Active)</span>
        </div>
      ) : (
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-emerald-400 text-[11px] font-medium border border-slate-700/50 shadow">
          <Wifi className="w-3 h-3 text-emerald-400" />
          <HardDrive className="w-3 h-3 text-slate-400" />
          <span className="text-slate-300">Offline Ready</span>
        </div>
      )}
    </div>
  );
};
