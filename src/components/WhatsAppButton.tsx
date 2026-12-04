import React, { useState } from 'react';
import { MessageCircle, Settings, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatWhatsAppHref } from '../utils/india';

export const WhatsAppButton: React.FC = () => {
  const { settings, navigate, currentView } = useStore();
  const [showConfigNotice, setShowConfigNotice] = useState(false);

  if (currentView === 'admin') return null;

  const waHref = formatWhatsAppHref(
    settings.whatsappNumber,
    'Hello UV COLLECTION, I would like assistance with an order or bespoke tailoring request.'
  );

  return (
    <>
      {waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact UV COLLECTION on WhatsApp"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 inline-flex items-center gap-2.5 bg-[#171717] text-[#FAF9F6] px-4 min-h-[44px] text-xs font-medium border border-[#E9E2D6]/25 shadow-md hover:bg-[#2a2a2a] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 text-[#E9E2D6]" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp Concierge</span>
          <span className="sm:hidden">WhatsApp</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setShowConfigNotice(true)}
          aria-label="Contact UV COLLECTION on WhatsApp"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 inline-flex items-center gap-2.5 bg-[#171717] text-[#FAF9F6] px-4 min-h-[44px] text-xs font-medium border border-[#E9E2D6]/25 shadow-md hover:bg-[#2a2a2a] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 text-[#E9E2D6]" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp Concierge</span>
          <span className="sm:hidden">WhatsApp</span>
        </button>
      )}

      {showConfigNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-config-title"
        >
          <div className="w-full max-w-md bg-[#FAF9F6] text-[#171717] p-6 border border-[#DDD6C9] shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#77766F]">Configurable Store Setting</p>
                <h3 id="wa-config-title" className="mt-1 font-editorial text-2xl font-semibold">
                  WhatsApp Number Not Set Yet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigNotice(false)}
                aria-label="Close WhatsApp notice"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#77766F] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-[#77766F] leading-relaxed">
              No business WhatsApp number is hardcoded into UV COLLECTION. Once you enter your
              official WhatsApp number, this button will open a direct pre-filled chat with your
              customers.
            </p>

            <div className="mt-4 bg-[#E9E2D6]/50 p-3.5 text-xs text-[#171717] space-y-1.5">
              <p className="font-medium">Two ways to configure your number:</p>
              <p className="text-[#77766F]">
                1. Go to <strong>Admin Portal → Store Settings</strong> and enter your 10-digit
                Indian WhatsApp number.
              </p>
              <p className="text-[#77766F]">
                2. Or set <code className="font-mono text-[#171717]">VITE_WHATSAPP_NUMBER</code> in
                your environment variables before deployment.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfigNotice(false)}
                className="px-4 py-2 text-xs font-medium text-[#77766F] hover:text-[#171717]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfigNotice(false);
                  navigate('admin');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#171717] text-[#FAF9F6] text-xs font-medium hover:bg-[#2a2a2a] transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                Open Admin Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
