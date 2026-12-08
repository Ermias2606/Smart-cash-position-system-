import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, CheckCircle, X, Share2, PlusSquare } from 'lucide-react';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showInfoGuide, setShowInfoGuide] = useState(false);

  // If already running in standalone PWA mode
  if (isInstalled) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
        <CheckCircle className="w-3.5 h-3.5" />
        <span>Installed PWA</span>
      </div>
    );
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowInfoGuide(true);
    }
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        title="Install Siinqee Cash App to your device for offline use"
        className={`flex items-center gap-2 rounded-lg font-bold transition-all shadow-sm ${
          compact
            ? 'px-2.5 py-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white active:scale-95'
            : 'px-3.5 py-2 text-xs sm:text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-amber-900/30 active:scale-95'
        }`}
      >
        <Download className="w-4 h-4 animate-bounce" />
        <span>Install App</span>
      </button>

      {/* iOS Safari Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-white animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
                <Smartphone className="w-5 h-5" />
                <span>Install on iOS Safari</span>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-xs sm:text-sm text-slate-300">
              <div className="flex items-start gap-3 bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-white">Step 1</div>
                  <div>Tap the <strong className="text-amber-400">Share</strong> icon in the Safari navigation bar at bottom.</div>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                  <PlusSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-white">Step 2</div>
                  <div>Scroll down the share sheet and tap <strong className="text-amber-400">Add to Home Screen</strong>.</div>
                </div>
              </div>

              <div className="text-xs text-slate-400 text-center">
                The Siinqee Cash App will appear on your home screen and work completely offline without internet connection.
              </div>
            </div>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-amber-600 hover:bg-amber-700 py-2.5 text-xs sm:text-sm font-bold text-white transition shadow"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Generic Browser / Desktop Guide */}
      {showInfoGuide && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-white animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
                <Download className="w-5 h-5" />
                <span>Install Siinqee PWA</span>
              </div>
              <button
                onClick={() => setShowInfoGuide(false)}
                className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs sm:text-sm text-slate-300">
              <p>
                To install this app on your mobile phone or desktop:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300">
                <li><strong className="text-white">Android Chrome:</strong> Tap the browser menu (<strong className="text-amber-400">⋮</strong>) and select <strong className="text-white">Install App</strong> or <strong className="text-white">Add to Home screen</strong>.</li>
                <li><strong className="text-white">Desktop Chrome/Edge:</strong> Click the install icon (<strong className="text-amber-400">⊕</strong>) in the address bar.</li>
                <li><strong className="text-white">iPhone Safari:</strong> Tap Share (<strong className="text-amber-400">⎋</strong>) and select <strong className="text-white">Add to Home Screen</strong>.</li>
              </ul>
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 font-medium">
                ⚡ Once installed, this app operates 100% offline with full multi-vault accounting and local data encryption.
              </div>
            </div>
            <button
              onClick={() => setShowInfoGuide(false)}
              className="mt-5 w-full rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 text-xs sm:text-sm font-bold text-white transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
