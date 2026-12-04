import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/sampleData';
import { PRODUCT_CATEGORIES, ProductCategory } from '../types/store';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { formatINR } from '../utils/india';

const CATEGORY_SHOWCASE: Record<
  ProductCategory,
  { image: string; subtitle: string }
> = {
  Shirts: {
    image: BRAND_ASSETS.shirts,
    subtitle: 'Two-ply Giza cotton & Belgian flax',
  },
  'T-shirts': {
    image: BRAND_ASSETS.tshirts,
    subtitle: '240 GSM Supima & mercerised piqué',
  },
  Trousers: {
    image: BRAND_ASSETS.trousers,
    subtitle: 'Single-pleat wool-linen & compact twill',
  },
  Jeans: {
    image: BRAND_ASSETS.jeans,
    subtitle: '13.5oz shuttle-loom selvedge denim',
  },
  'Ethnic wear': {
    image: BRAND_ASSETS.ethnic,
    subtitle: 'Raw silk kurtas & structured bandhgalas',
  },
};

export const HomePage: React.FC = () => {
  const { products, navigate, settings } = useStore();
  const [collectionTab, setCollectionTab] = useState<'featured' | 'new'>('featured');

  const showcasedProducts =
    collectionTab === 'featured'
      ? products.filter((p) => p.isFeatured).slice(0, 6)
      : products.filter((p) => p.isNewArrival).slice(0, 6);

  return (
    <div className="bg-[#FAF9F6]">
      {/* 1. Editorial Hero Banner — Single Dominant Focal Anchor */}
      <section className="relative bg-[#171717] text-[#FAF9F6] overflow-hidden">
        <div className="relative min-h-[70vh] md:min-h-[76vh] flex items-end">
          <div className="absolute inset-0">
            <SafeImage
              src={BRAND_ASSETS.hero}
              alt="UV COLLECTION tailored charcoal linen jacket, ivory mandarin shirt, and beige pleated trousers"
              loading="eager"
              className="w-full h-full object-cover object-center"
            />
            {/* Measured contrast scrim for WCAG AA legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/88 via-[#171717]/35 to-[#171717]/15" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/75 via-[#171717]/25 to-transparent" />
          </div>

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-18 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm text-[#E9E2D6] tracking-wide">
                Autumn / Winter Edit · Pan-India Menswear &amp; Bespoke Atelier
              </p>
              <h1
                className="mt-3 font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.06] tracking-tight text-[#FAF9F6]"
                style={{ textWrap: 'balance' }}
              >
                Tailored restraint for the modern Indian wardrobe.
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#E9E2D6]/90 leading-relaxed max-w-xl">
                Breathable Giza cottons, raw selvedge denim, and ceremonial raw silk — crafted for
                lasting drape and delivered across India with Cash on Delivery.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('catalogue', { category: 'All' })}
                  className="inline-flex items-center gap-2.5 bg-[#FAF9F6] text-[#171717] px-6 py-3.5 min-h-[46px] text-xs sm:text-sm font-semibold hover:bg-[#E9E2D6] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Collection
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('custom-request')}
                  className="inline-flex items-center gap-2 border border-[#FAF9F6]/45 text-[#FAF9F6] px-6 py-3.5 min-h-[46px] text-xs sm:text-sm font-medium hover:bg-[#FAF9F6]/10 transition-colors whitespace-nowrap shrink-0"
                >
                  Commission Bespoke
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Storefront Trust Strip Directly Below Hero */}
        <div className="border-t border-white/12 bg-[#171717]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-[#E9E2D6]/85">
            <div>
              <p className="font-semibold text-[#FAF9F6]">Pan-India Delivery</p>
              <p className="mt-0.5 text-[#E9E2D6]/65">Verified 6-digit PIN coverage</p>
            </div>
            <div>
              <p className="font-semibold text-[#FAF9F6]">Cash on Delivery</p>
              <p className="mt-0.5 text-[#E9E2D6]/65">Pay on doorstep inspection</p>
            </div>
            <div>
              <p className="font-semibold text-[#FAF9F6]">Complimentary Shipping</p>
              <p className="mt-0.5 text-[#E9E2D6]/65 tabular-nums">
                Orders above {formatINR(settings.freeShippingThresholdInr)}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#FAF9F6]">Bespoke Quotations</p>
              <p className="mt-0.5 text-[#E9E2D6]/65">Review price before confirming</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category — 5 Core UV COLLECTION Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD6C9] pb-5">
          <div>
            <p className="text-xs text-[#77766F]">Wardrobe Architecture</p>
            <h2 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium text-[#171717]">
              Explore by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('catalogue', { category: 'All' })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:text-[#77766F] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            View All Garments
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {PRODUCT_CATEGORIES.map((category) => {
            const meta = CATEGORY_SHOWCASE[category];
            const count = products.filter((p) => p.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => navigate('catalogue', { category })}
                className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#E9E2D6]/60">
                  <SafeImage
                    src={meta.image}
                    alt={`${category} collection`}
                    fallbackLabel={category}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="mt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-xl font-semibold text-[#171717] group-hover:underline underline-offset-4">
                      {category}
                    </h3>
                    <span className="text-xs text-[#77766F] tabular-nums">{count}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#77766F] line-clamp-1">{meta.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Collection & New Arrivals — Segmented Switcher */}
      <section className="bg-[#E9E2D6]/35 border-y border-[#DDD6C9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div>
              <p className="text-xs text-[#77766F]">Curated Ready-to-Wear</p>
              <h2 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium text-[#171717]">
                {collectionTab === 'featured' ? 'Featured Signatures' : 'New Arrivals'}
              </h2>
            </div>

            <div className="inline-flex items-center p-1 bg-[#E9E2D6] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setCollectionTab('featured')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  collectionTab === 'featured'
                    ? 'bg-[#171717] text-[#FAF9F6]'
                    : 'text-[#171717]/75 hover:text-[#171717]'
                }`}
              >
                Featured
              </button>
              <button
                type="button"
                onClick={() => setCollectionTab('new')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  collectionTab === 'new'
                    ? 'bg-[#171717] text-[#FAF9F6]'
                    : 'text-[#171717]/75 hover:text-[#171717]'
                }`}
              >
                New Arrivals
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-9 sm:gap-x-7 sm:gap-y-11">
            {showcasedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => navigate('catalogue', { category: 'All' })}
              className="inline-flex items-center gap-2 border border-[#171717] px-7 py-3.5 text-xs font-semibold text-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6] transition-colors whitespace-nowrap"
            >
              Browse Complete Catalogue
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Bespoke Atelier Invitation Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[440px] bg-[#E9E2D6] overflow-hidden">
            <SafeImage
              src={BRAND_ASSETS.ethnic}
              alt="UV COLLECTION bespoke tailoring bandhgala and raw silk kurta"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center lg:pl-4">
            <p className="text-xs text-[#77766F]">UV Bespoke Atelier</p>
            <h2
              className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium text-[#171717] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Cut to your exact measurements, quoted transparently.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#77766F] leading-relaxed">
              Need a wedding bandhgala, custom dress shirt, or tailored trousers in a specific
              fabric? Share your measurements, design instructions, and reference photographs. Our
              master tailors review every request and send a clear ₹ quotation before you confirm.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#DDD6C9] pt-6 text-xs">
              <div>
                <p className="font-semibold text-[#171717]">01. Submit Brief</p>
                <p className="mt-1 text-[#77766F]">Measurements, fabric &amp; reference photos</p>
              </div>
              <div>
                <p className="font-semibold text-[#171717]">02. Review Quote</p>
                <p className="mt-1 text-[#77766F]">Transparent price &amp; tailoring timeline</p>
              </div>
              <div>
                <p className="font-semibold text-[#171717]">03. Approve &amp; Craft</p>
                <p className="mt-1 text-[#77766F]">Confirm order only when satisfied</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('custom-request')}
                className="inline-flex items-center gap-2 bg-[#171717] text-[#FAF9F6] px-6 py-3.5 min-h-[46px] text-xs font-semibold hover:bg-[#2a2a2a] transition-colors whitespace-nowrap"
              >
                Request Custom Garment
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('custom-orders')}
                className="inline-flex items-center gap-2 border border-[#DDD6C9] px-5 py-3.5 min-h-[46px] text-xs font-semibold text-[#171717] hover:border-[#171717] transition-colors whitespace-nowrap"
              >
                View My Quotations
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
