import React from 'react';
import { WifiOff, RefreshCw, Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWA } from '../../context/PWAContext';

export const PWABanners = () => {
  const {
    isOnline,
    updateAvailable,
    applyUpdate,
    showIOSGuide,
    setShowIOSGuide,
  } = usePWA();

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          className="bg-amber-950 text-amber-100 px-4 py-2 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 border-b border-amber-800/60"
        >
          <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
          <span>You are offline. Cached views remain available, but live updates require a connection.</span>
        </div>
      )}

      {updateAvailable && (
        <div className="bg-primary-950 text-white px-4 py-2.5 text-xs sm:text-sm flex items-center justify-center gap-3 border-b border-primary-800">
          <RefreshCw className="w-4 h-4 text-primary-300 shrink-0" />
          <span>A newer version of SJC Hub is ready.</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="px-3 py-1 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold transition-colors"
          >
            Update Now
          </button>
        </div>
      )}

      {showIOSGuide && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 animate-slide-up">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 p-1.5 flex items-center justify-center">
                  <img src="/pwa-192x192.png" alt="SJC Hub" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Install SJC Hub</h3>
                  <p className="text-xs text-slate-500">Add to your iPhone / iPad home screen</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-slate-600">
              <li className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Tap the <Share className="w-4 h-4 text-primary-600 inline" /> <strong>Share</strong> button in Safari.
                </span>
              </li>
              <li className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Select <PlusSquare className="w-4 h-4 text-primary-600 inline" /> <strong>Add to Home Screen</strong>.
                </span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  );
};

export const InstallAppButton = ({ compact = false, className = '' }) => {
  const { canInstall, promptInstall } = usePWA();

  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={promptInstall}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all cursor-pointer ${
        compact
          ? 'px-3 py-1.5 text-xs rounded-lg bg-accent-50 text-accent-700 hover:bg-accent-100 border border-accent-200/80'
          : 'px-3.5 py-2 text-xs rounded-xl bg-accent-500 hover:bg-accent-600 text-white shadow-sm'
      } ${className}`}
      title="Install SJC Hub as an app"
    >
      <Download className="w-3.5 h-3.5 shrink-0" />
      <span>Install App</span>
    </button>
  );
};
