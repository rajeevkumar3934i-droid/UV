import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'footer' | 'inline';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'inline' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const buttonClasses =
    variant === 'footer'
      ? 'inline-flex items-center gap-2 border border-[#E9E2D6]/35 px-4 py-2.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#FAF9F6] hover:text-[#171717] transition-colors whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-2 border border-[#171717] px-4 py-2 text-xs font-medium text-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6] transition-colors whitespace-nowrap shrink-0';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={buttonClasses}>
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        Install UV App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={buttonClasses}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        {isIOS ? 'Add to Home Screen' : 'Install App'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm bg-[#FAF9F6] text-[#171717] p-6 border border-[#DDD6C9] shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#77766F]">Progressive Web App</p>
                <h3 id="pwa-guide-title" className="mt-1 font-editorial text-2xl font-semibold">
                  Install UV COLLECTION
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close installation guide"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#77766F] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#171717]/85 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#77766F] mt-0.5">01.</span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline" /> Share</strong> icon in Safari&apos;s bottom toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#77766F] mt-0.5">02.</span>
                  <span>Scroll down and choose <strong>Add to Home Screen</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#77766F] mt-0.5">03.</span>
                  <span>Tap <strong>Add</strong> to launch UV COLLECTION in standalone app mode.</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-[#171717]/85 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#77766F] mt-0.5">01.</span>
                  <span>Open your browser menu (Chrome, Edge, or Android browser).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#77766F] mt-0.5">02.</span>
                  <span>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#77766F] mt-0.5">03.</span>
                  <span>Once deployed over HTTPS, one-tap native install prompts activate automatically.</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full py-2.5 px-4 bg-[#171717] text-[#FAF9F6] text-xs font-medium hover:bg-[#2b2b2b] transition-colors"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 bg-[#171717] text-[#FAF9F6] px-4 py-2.5 text-xs border border-[#E9E2D6]/25 shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E9E2D6]" aria-hidden="true" />
      <span>Offline mode — viewing cached storefront data</span>
    </div>
  );
};
