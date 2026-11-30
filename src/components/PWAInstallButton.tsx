import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Install Keepsake app on your device"
        className={`inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-2 min-h-[40px] text-xs' : 'px-3.5 py-2 min-h-[40px] text-xs sm:text-sm'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Install Keepsake app on iPhone or iPad"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DFD7] bg-[#F3EDE7] hover:bg-[#E8DFD7] px-2.5 py-2 min-h-[40px] text-xs font-semibold text-[#1B1418] cursor-pointer active:scale-95 transition-all whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-3.5 h-3.5 text-rose-700 shrink-0" />
          <span className="hidden sm:inline">Install App</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1B1418]/65 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Install Keepsake on iOS"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white border border-[#E8DFD7] p-5 shadow-2xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#1B1418]">
                  Install Keepsake App
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="w-8 h-8 rounded-full bg-[#F3EDE7] flex items-center justify-center text-[#1B1418] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#5C4F56] leading-relaxed">
                Add Keepsake to your Home Screen for full-screen gifting, instant gift tracking, and offline catalog access:
              </p>
              <ol className="space-y-2 text-xs text-[#1B1418] bg-[#FAF7F4] p-3.5 rounded-xl border border-[#E8DFD7]">
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-700 text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1">Share <Share className="w-3 h-3" /></strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-700 text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#1B1418] text-white text-xs font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
