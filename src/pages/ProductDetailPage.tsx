import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, MapPin, MessageCircle, Ruler, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildProductEnquiryWhatsAppMessage,
  formatINR,
  formatWhatsAppHref,
  validateIndianPincode,
} from '../utils/india';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';
import { PincodeValidationResult } from '../types/store';

interface GallerySlide {
  id: string;
  src: string;
  filter?: string;
  colourName?: string;
  colourHex?: string;
  label: string;
}

export const ProductDetailPage: React.FC = () => {
  const { products, selectedProductId, navigate, addToCart, settings } = useStore();

  const product = products.find((p) => p.id === selectedProductId) ?? products[0];

  const [selectedSize, setSelectedSize] = useState<string>(
    product?.sizes[1] ?? product?.sizes[0] ?? 'M'
  );
  const [selectedColour, setSelectedColour] = useState<string>(
    product?.colours[0]?.name ?? ''
  );
  const [manualSlideId, setManualSlideId] = useState<string | null>(null);
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState<PincodeValidationResult | null>(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstInStock =
      product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) ?? product.sizes[0] ?? '';
    setSelectedSize(firstInStock);
    setSelectedColour(product.colours[0]?.name ?? '');
    setManualSlideId(null);
  }, [product?.id]);

  // Build unified colour-aware gallery slides
  const gallerySlides: GallerySlide[] = useMemo(() => {
    if (!product) return [];
    const slides: GallerySlide[] = product.colours.map((c, idx) => ({
      id: `colour-${idx}-${c.name}`,
      src: c.image || product.images[0],
      filter: c.previewFilter,
      colourName: c.name,
      colourHex: c.hex,
      label: c.name,
    }));

    // Append any additional lookbook images not already covered by colourways
    product.images.forEach((img, idx) => {
      const alreadyShown = slides.some((s) => s.src === img && !s.filter);
      if (!alreadyShown) {
        slides.push({
          id: `extra-${idx}`,
          src: img,
          label: `Lookbook View ${idx + 1}`,
        });
      }
    });

    return slides;
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="font-editorial text-3xl">Garment not found</p>
        <button
          type="button"
          onClick={() => navigate('catalogue')}
          className="mt-4 px-5 py-2.5 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
        >
          Return to Catalogue
        </button>
      </div>
    );
  }

  const activeColourObj =
    product.colours.find((c) => c.name === selectedColour) ?? product.colours[0];

  const activeSlide =
    (manualSlideId ? gallerySlides.find((s) => s.id === manualSlideId) : null) ??
    gallerySlides.find((s) => s.colourName === activeColourObj?.name) ??
    gallerySlides[0];

  const sizeStock = product.stockBySize[selectedSize] ?? 0;
  const isSelectedSizeAvailable = sizeStock > 0;
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  const handleColourSelect = (colourName: string) => {
    setSelectedColour(colourName);
    setManualSlideId(null); // Immediately show the selected colour's garment preview
  };

  const handleSlideClick = (slide: GallerySlide) => {
    if (slide.colourName) {
      setSelectedColour(slide.colourName);
      setManualSlideId(null);
    } else {
      setManualSlideId(slide.id);
    }
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setPincodeResult(validateIndianPincode(pincodeInput));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-28 md:pb-16">
      {/* Breadcrumb Back Navigation */}
      <div className="flex items-center justify-between gap-4 pb-6 text-xs text-[#77766F]">
        <button
          type="button"
          onClick={() => navigate('catalogue', { category: product.category })}
          className="inline-flex items-center gap-1.5 text-[#171717] hover:text-[#77766F] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to {product.category}
        </button>
        <span className="font-mono text-[11px]">{product.sku}</span>
      </div>

      {/* Contiguous Purchase Module: Sticky Gallery Left + Sticky Purchase Panel Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Colour-Reactive Product Imagery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] w-full bg-[#E9E2D6]/55 overflow-hidden">
            <SafeImage
              key={activeSlide?.id}
              src={activeSlide?.src}
              alt={`${product.name} — ${activeSlide?.label ?? selectedColour}`}
              loading="eager"
              fallbackLabel={product.name}
              style={activeSlide?.filter ? { filter: activeSlide.filter } : undefined}
              className="w-full h-full object-cover transition-all duration-300 ease-out"
            />
            {activeColourObj && (
              <div className="absolute bottom-3.5 left-3.5 bg-[#FAF9F6]/92 backdrop-blur-xs px-3 py-1.5 border border-[#DDD6C9] flex items-center gap-2 text-xs text-[#171717]">
                <span
                  className="w-3 h-3 rounded-full border border-[#171717]/25 shrink-0"
                  style={{ backgroundColor: activeColourObj.hex }}
                />
                <span className="font-medium">
                  {activeSlide?.colourName ? activeSlide.colourName : activeSlide?.label}
                </span>
              </div>
            )}
          </div>

          {gallerySlides.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {gallerySlides.map((slide) => {
                const isActive = activeSlide?.id === slide.id;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => handleSlideClick(slide)}
                    className={`text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]`}
                  >
                    <div
                      className={`aspect-[3/4] overflow-hidden border transition-all ${
                        isActive
                          ? 'border-[#171717] ring-1 ring-[#171717]'
                          : 'border-[#DDD6C9] opacity-75 group-hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={slide.src}
                        alt={`${product.name} — ${slide.label}`}
                        style={slide.filter ? { filter: slide.filter } : undefined}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p
                      className={`mt-1.5 text-[11px] truncate ${
                        isActive ? 'text-[#171717] font-semibold' : 'text-[#77766F]'
                      }`}
                    >
                      {slide.label}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="border-b border-[#DDD6C9] pb-5">
            <div className="flex items-center gap-2 text-xs text-[#77766F]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.fit}</span>
            </div>

            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#171717] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#171717]">
                {formatINR(product.priceInr)}
              </span>
              {product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr && (
                <span className="text-sm text-[#77766F] line-through">
                  {formatINR(product.compareAtPriceInr)}
                </span>
              )}
              <span className="text-xs text-[#77766F]">Inclusive of all taxes</span>
            </div>
          </div>

          {/* Interactive Colour Selection (Updates Preview Immediately) */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171717]">Colour</span>
              <span className="text-[#171717] font-medium">{selectedColour}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              {product.colours.map((colour) => {
                const active = selectedColour === colour.name;
                return (
                  <button
                    key={colour.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleColourSelect(colour.name)}
                    className={`inline-flex items-center gap-2 px-3 py-2 min-h-[40px] border text-xs transition-colors ${
                      active
                        ? 'border-[#171717] bg-[#E9E2D6]/55 text-[#171717] font-semibold'
                        : 'border-[#DDD6C9] bg-white text-[#77766F] hover:border-[#171717] hover:text-[#171717]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#171717]/25 shrink-0"
                      style={{ backgroundColor: colour.hex }}
                    />
                    <span>{colour.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection + Stock Availability */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171717]">Select Size</span>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="inline-flex items-center gap-1 text-[#77766F] hover:text-[#171717] underline underline-offset-4"
              >
                <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                Size Guide
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {product.sizes.map((size) => {
                const count = product.stockBySize[size] ?? 0;
                const active = selectedSize === size;
                const out = count <= 0;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={out}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 min-h-[44px] border text-xs font-semibold tabular-nums transition-colors ${
                      out
                        ? 'border-[#DDD6C9] bg-[#E9E2D6]/25 text-[#77766F]/55 line-through cursor-not-allowed'
                        : active
                          ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                          : 'bg-white text-[#171717] border-[#DDD6C9] hover:border-[#171717]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 text-xs text-[#77766F] tabular-nums">
              {isSelectedSizeAvailable
                ? sizeStock <= 4
                  ? `Only ${sizeStock} pieces remaining in size ${selectedSize} — ready for dispatch`
                  : `In stock (${sizeStock} units available in size ${selectedSize})`
                : `Size ${selectedSize} is currently out of stock`}
            </p>
          </div>

          {/* Primary Purchase Action */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              disabled={!isSelectedSizeAvailable}
              onClick={() => addToCart(product.id, selectedSize, selectedColour, 1)}
              className="w-full py-3.5 px-6 min-h-[48px] bg-[#171717] text-[#FAF9F6] text-sm font-semibold hover:bg-[#2a2a2a] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              {isSelectedSizeAvailable
                ? `Add to Bag · ${formatINR(product.priceInr)}`
                : 'Currently Sold Out'}
            </button>

            {(() => {
              const waHref = formatWhatsAppHref(
                settings.whatsappNumber,
                buildProductEnquiryWhatsAppMessage({
                  productName: product.name,
                  sku: product.sku,
                  size: selectedSize,
                  colour: selectedColour,
                  priceInr: product.priceInr,
                })
              );
              return waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-5 min-h-[44px] border border-[#171717] bg-[#FAF9F6] text-xs font-semibold text-[#171717] hover:bg-[#E9E2D6]/60 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Quick Order / Enquire on WhatsApp
                </a>
              ) : null;
            })()}

            <button
              type="button"
              onClick={() => navigate('custom-request')}
              className="w-full py-3 px-5 min-h-[44px] border border-[#DDD6C9] bg-white text-xs font-semibold text-[#171717] hover:border-[#171717] transition-colors"
            >
              Prefer Custom Measurements? Request Bespoke Version
            </button>
          </div>

          {/* Pan-India PIN Code Delivery & COD Checker */}
          <div className="border-t border-[#DDD6C9] pt-5">
            <p className="text-xs font-semibold text-[#171717] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#77766F]" aria-hidden="true" />
              Check Pan-India Delivery &amp; Cash on Delivery
            </p>
            <form onSubmit={handlePincodeCheck} className="mt-2.5 flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN (e.g. 400001)"
                className="flex-1 px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-xs font-mono text-[#171717] placeholder:font-sans placeholder:text-[#77766F] focus:outline-none focus:border-[#171717]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 min-h-[44px] border border-[#171717] text-xs font-semibold text-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6] transition-colors whitespace-nowrap"
              >
                Verify PIN
              </button>
            </form>

            {pincodeResult && (
              <div
                className={`mt-2.5 p-3 text-xs leading-relaxed ${
                  pincodeResult.isValid
                    ? 'bg-[#E9E2D6]/55 text-[#171717]'
                    : 'bg-red-50 text-red-900 border border-red-200'
                }`}
              >
                <p className="font-medium flex items-center gap-1.5">
                  {pincodeResult.isValid && <Check className="w-3.5 h-3.5 shrink-0" />}
                  {pincodeResult.message}
                </p>
                {pincodeResult.region && (
                  <p className="mt-0.5 text-[#77766F]">{pincodeResult.region}</p>
                )}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 text-xs text-[#77766F]">
              <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                Free shipping above {formatINR(settings.freeShippingThresholdInr)} · Standard{' '}
                {formatINR(settings.standardShippingFeeInr)} · Cash on Delivery across India
              </span>
            </div>
          </div>

          {/* Garment Description & Craft Details */}
          <div className="border-t border-[#DDD6C9] pt-5 space-y-3 text-sm text-[#171717]/85 leading-relaxed">
            <p>{product.description}</p>
            <dl className="pt-2 space-y-2 text-xs border-t border-[#DDD6C9]/70">
              <div className="flex justify-between gap-4">
                <dt className="text-[#77766F]">Fabric</dt>
                <dd className="text-right font-medium text-[#171717]">{product.fabric}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#77766F]">Silhouette</dt>
                <dd className="text-right font-medium text-[#171717]">{product.fit}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#77766F]">Care</dt>
                <dd className="text-right font-medium text-[#171717]">{product.care}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Related Garments */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#DDD6C9]">
          <h2 className="font-editorial text-3xl font-medium text-[#171717]">
            More from {product.category}
          </h2>
          <div className="mt-7 grid grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Buy Bar (above Bottom Nav) */}
      <div className="md:hidden fixed bottom-14 inset-x-0 z-20 bg-[#FAF9F6]/95 backdrop-blur-md border-t border-[#DDD6C9] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-[#77766F] truncate">
            Size {selectedSize} · {selectedColour}
          </p>
          <p className="text-sm font-semibold text-[#171717] tabular-nums">
            {formatINR(product.priceInr)}
          </p>
        </div>
        <button
          type="button"
          disabled={!isSelectedSizeAvailable}
          onClick={() => addToCart(product.id, selectedSize, selectedColour, 1)}
          className="px-5 py-2.5 min-h-[42px] bg-[#171717] text-[#FAF9F6] text-xs font-semibold disabled:opacity-45 whitespace-nowrap shrink-0"
        >
          {isSelectedSizeAvailable ? 'Add to Bag' : 'Sold Out'}
        </button>
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-title"
        >
          <div className="w-full max-w-lg bg-[#FAF9F6] border border-[#DDD6C9] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#77766F]">UV COLLECTION Tailoring Standards</p>
                <h3 id="size-guide-title" className="mt-1 font-editorial text-2xl font-semibold">
                  Garment Size Guide (Inches)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                aria-label="Close size guide"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#77766F] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[#171717] text-[#171717]">
                    <th className="py-2 pr-3 font-semibold">Size</th>
                    <th className="py-2 px-3 font-semibold">Chest</th>
                    <th className="py-2 px-3 font-semibold">Shoulder</th>
                    <th className="py-2 px-3 font-semibold">Waist</th>
                    <th className="py-2 pl-3 font-semibold">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD6C9] text-[#171717]/85">
                  {[
                    ['S / 30', '38"', '17.0"', '30"', '28.5"'],
                    ['M / 32', '40"', '17.8"', '32"', '29.0"'],
                    ['L / 34', '42"', '18.5"', '34"', '29.8"'],
                    ['XL / 36', '44"', '19.2"', '36"', '30.5"'],
                    ['XXL', '46"', '20.0"', '38"', '31.2"'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="py-2.5 pr-3 font-semibold text-[#171717]">{row[0]}</td>
                      <td className="py-2.5 px-3">{row[1]}</td>
                      <td className="py-2.5 px-3">{row[2]}</td>
                      <td className="py-2.5 px-3">{row[3]}</td>
                      <td className="py-2.5 pl-3">{row[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-[#77766F]">
              Between sizes? Use our Bespoke Request form to order a garment tailored to your exact
              measurements.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
