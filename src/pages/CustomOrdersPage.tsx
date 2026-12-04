import React from 'react';
import { Check, Clock, MessageCircle, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildCustomRequestWhatsAppMessage,
  formatINR,
  formatWhatsAppHref,
} from '../utils/india';
import { SafeImage } from '../components/SafeImage';

export const CustomOrdersPage: React.FC = () => {
  const { customOrders, currentCustomer, settings, respondToQuotation, navigate } = useStore();

  const visibleRequests = currentCustomer
    ? customOrders.filter(
        (req) =>
          req.customerId === currentCustomer.id ||
          req.customerEmail.toLowerCase() === currentCustomer.email.toLowerCase()
      )
    : customOrders;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DDD6C9]">
        <div>
          <p className="text-xs text-[#77766F]">UV Bespoke Atelier</p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-5xl font-medium text-[#171717]">
            Custom Orders &amp; Quotations
          </h1>
          <p className="mt-2 text-sm text-[#77766F]">
            Review atelier quotations, approve to start tailoring, or track active commissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('custom-request')}
          className="inline-flex items-center gap-2 bg-[#171717] text-[#FAF9F6] px-5 py-3 min-h-[44px] text-xs font-semibold hover:bg-[#2a2a2a] whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          New Bespoke Request
        </button>
      </div>

      {visibleRequests.length === 0 ? (
        <div className="mt-10 bg-white border border-[#DDD6C9] p-10 text-center">
          <p className="font-editorial text-2xl">No custom clothing requests yet</p>
          <p className="mt-2 text-xs text-[#77766F]">
            Submit your measurements and design brief to receive a bespoke quotation.
          </p>
          <button
            type="button"
            onClick={() => navigate('custom-request')}
            className="mt-5 px-5 py-2.5 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
          >
            Start a Bespoke Request
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-7">
          {visibleRequests.map((req) => (
            <article
              key={req.id}
              className="bg-white border border-[#DDD6C9] p-6 sm:p-8 space-y-6"
            >
              {/* Top Meta Row */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#DDD6C9]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#77766F]">
                    <span className="font-mono font-semibold text-[#171717]">
                      {req.requestNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Submitted{' '}
                      {new Date(req.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>PIN {req.deliveryPincode}</span>
                  </div>
                  <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-medium text-[#171717]">
                    {req.garmentType}
                  </h2>
                  <p className="mt-1 text-xs text-[#77766F]">
                    {req.fabricPreference} · {req.colourPreference}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-[11px] text-[#77766F]">Current Stage</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#171717]">{req.status}</p>
                </div>
              </div>

              {/* Measurements & Instructions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <h3 className="font-sans text-xs font-semibold text-[#171717]">
                      Submitted Measurements (Inches)
                    </h3>
                    <div className="mt-2.5 grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs tabular-nums">
                      {[
                        ['Chest', req.measurements.chest],
                        ['Shoulder', req.measurements.shoulder],
                        ['Waist', req.measurements.waist],
                        ['Sleeve', req.measurements.sleeveLength],
                        ['Length', req.measurements.garmentLength],
                        ['Collar/Ins', req.measurements.collarOrInseam],
                      ].map(([k, v]) => (
                        <div key={k} className="bg-[#FAF9F6] border border-[#DDD6C9] p-2.5">
                          <p className="text-[10px] text-[#77766F]">{k}</p>
                          <p className="mt-0.5 font-mono font-semibold text-[#171717]">{v}&quot;</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-sans text-xs font-semibold text-[#171717]">
                      Design Instructions
                    </h3>
                    <p className="mt-1.5 text-sm text-[#77766F] leading-relaxed">
                      {req.designInstructions}
                    </p>
                  </div>
                </div>

                {req.referenceImages.length > 0 && (
                  <div className="lg:col-span-5">
                    <h3 className="font-sans text-xs font-semibold text-[#171717]">
                      Reference Photographs
                    </h3>
                    <div className="mt-2.5 flex gap-3 overflow-x-auto">
                      {req.referenceImages.map((img, i) => (
                        <div
                          key={i}
                          className="w-24 aspect-[3/4] shrink-0 bg-[#E9E2D6]/50 border border-[#DDD6C9] overflow-hidden"
                        >
                          <SafeImage
                            src={img}
                            alt={`Reference ${i + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Quotation Block & Direct WhatsApp Dispatch */}
              {(() => {
                const waHref = formatWhatsAppHref(
                  settings.whatsappNumber,
                  buildCustomRequestWhatsAppMessage(req)
                );

                return (
                  <>
                    {req.status === 'Pending Review' && (
                      <div className="bg-[#FAF9F6] border border-[#DDD6C9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                        <div className="flex items-start gap-3 text-[#77766F]">
                          <Clock className="w-4 h-4 text-[#171717] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            Send this custom brief directly on WhatsApp to receive your official ₹
                            quotation faster and share any additional reference photos.
                          </span>
                        </div>
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 bg-[#171717] text-[#FAF9F6] px-4 py-2.5 min-h-[42px] text-xs font-semibold hover:bg-[#2a2a2a] transition-colors whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            Send Brief on WhatsApp
                          </a>
                        )}
                      </div>
                    )}

                    {req.quotedPriceInr !== undefined && (
                      <div className="bg-[#E9E2D6]/45 border border-[#171717]/25 p-5 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold text-[#77766F]">
                              Official UV COLLECTION Quotation
                            </p>
                            <p className="mt-1 font-editorial text-3xl font-semibold text-[#171717] tabular-nums">
                              {formatINR(req.quotedPriceInr)}
                            </p>
                          </div>
                          <div className="text-xs text-[#171717] tabular-nums">
                            <span className="text-[#77766F]">Estimated Tailoring Time: </span>
                            <strong>{req.estimatedDays} days</strong> · Cash on Delivery
                          </div>
                        </div>

                        {req.atelierNotes && (
                          <p className="text-xs text-[#171717]/85 leading-relaxed border-t border-[#171717]/10 pt-3">
                            <strong>Atelier Notes:</strong> {req.atelierNotes}
                          </p>
                        )}

                        {req.status === 'Quoted' && (
                          <div className="pt-2 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => respondToQuotation(req.id, 'approve')}
                              className="inline-flex items-center gap-2 bg-[#171717] text-[#FAF9F6] px-5 py-3 min-h-[44px] text-xs font-semibold hover:bg-[#2a2a2a] transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Approve Quotation &amp; Confirm COD Order
                            </button>
                            <button
                              type="button"
                              onClick={() => respondToQuotation(req.id, 'decline')}
                              className="inline-flex items-center gap-2 border border-[#171717]/35 bg-white px-5 py-3 min-h-[44px] text-xs font-semibold text-[#171717] hover:border-[#171717]"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                              Decline Quote
                            </button>
                          </div>
                        )}

                        {req.status === 'Customer Approved' && (
                          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs font-semibold text-[#171717] flex items-center gap-1.5">
                              <Check className="w-4 h-4" aria-hidden="true" />
                              Quotation approved — confirmed for Cash on Delivery.
                            </p>
                            {waHref && (
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 bg-[#171717] text-[#FAF9F6] px-4 py-2.5 min-h-[40px] text-xs font-semibold hover:bg-[#2a2a2a] whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Notify Atelier on WhatsApp
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
