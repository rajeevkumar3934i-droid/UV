import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCT_CATEGORIES, ProductCategory } from '../types/store';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';
type PriceRange = 'all' | 'under-2500' | '2500-5000' | 'above-5000';

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36'];

const COLOUR_FAMILIES = [
  { id: 'All', label: 'All Colours', hex: '' },
  { id: 'ivory', label: 'Ivory / Ecru', hex: '#FAF9F6', keywords: ['ivory', 'ecru', 'chalk', 'oatmeal'] },
  { id: 'charcoal', label: 'Charcoal / Black', hex: '#1C1C1C', keywords: ['charcoal', 'obsidian', 'midnight', 'ink', 'graphite'] },
  { id: 'beige', label: 'Beige / Sand', hex: '#D8CCB8', keywords: ['beige', 'sand', 'sandstone', 'taupe'] },
  { id: 'olive', label: 'Olive / Sage', hex: '#69725C', keywords: ['olive', 'sage', 'khaki'] },
  { id: 'indigo', label: 'Indigo / Navy', hex: '#25354B', keywords: ['indigo', 'navy', 'slate', 'blue'] },
  { id: 'stone', label: 'Stone / Brown', hex: '#77766F', keywords: ['stone', 'espresso', 'brown'] },
];

export const CataloguePage: React.FC = () => {
  const {
    products,
    catalogueCategory,
    setCatalogueCategory,
    catalogueSearch,
    setCatalogueSearch,
  } = useStore();

  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColourFamily, setSelectedColourFamily] = useState<string>('All');
  const [selectedPrice, setSelectedPrice] = useState<PriceRange>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = catalogueSearch.trim().toLowerCase();

    const list = products.filter((product) => {
      if (catalogueCategory !== 'All' && product.category !== catalogueCategory) {
        return false;
      }
      if (query) {
        const haystack =
          `${product.name} ${product.category} ${product.fabric} ${product.sku} ${product.colours
            .map((c) => c.name)
            .join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (selectedSize !== 'All') {
        if (!product.sizes.includes(selectedSize)) return false;
        if (inStockOnly && (product.stockBySize[selectedSize] ?? 0) <= 0) return false;
      }
      if (inStockOnly) {
        const total = Object.values(product.stockBySize).reduce((s, n) => s + n, 0);
        if (total <= 0) return false;
      }
      if (selectedColourFamily !== 'All') {
        const family = COLOUR_FAMILIES.find((f) => f.id === selectedColourFamily);
        const keywords = family?.keywords ?? [];
        const hasColourMatch = product.colours.some((c) =>
          keywords.some((kw) => c.name.toLowerCase().includes(kw))
        );
        if (!hasColourMatch) return false;
      }
      if (selectedPrice === 'under-2500' && product.priceInr >= 2500) return false;
      if (
        selectedPrice === '2500-5000' &&
        (product.priceInr < 2500 || product.priceInr > 5000)
      ) {
        return false;
      }
      if (selectedPrice === 'above-5000' && product.priceInr <= 5000) return false;

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceInr - b.priceInr);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceInr - a.priceInr);
    else if (sortBy === 'newest') {
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else {
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return sorted;
  }, [
    products,
    catalogueCategory,
    catalogueSearch,
    selectedSize,
    selectedColourFamily,
    selectedPrice,
    inStockOnly,
    sortBy,
  ]);

  const hasActiveFilters =
    catalogueCategory !== 'All' ||
    catalogueSearch.trim() !== '' ||
    selectedSize !== 'All' ||
    selectedColourFamily !== 'All' ||
    selectedPrice !== 'all' ||
    inStockOnly;

  const resetFilters = () => {
    setCatalogueCategory('All');
    setCatalogueSearch('');
    setSelectedSize('All');
    setSelectedColourFamily('All');
    setSelectedPrice('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#DDD6C9]">
        <div>
          <p className="text-xs text-[#77766F]">
            UV COLLECTION · Ready-to-Wear
          </p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-5xl font-medium text-[#171717]">
            {catalogueCategory === 'All' ? 'Complete Catalogue' : catalogueCategory}
          </h1>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search
              className="w-4 h-4 text-[#77766F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={catalogueSearch}
              onChange={(e) => setCatalogueSearch(e.target.value)}
              placeholder="Search shirts, selvedge, silk..."
              aria-label="Search garments"
              className="w-full pl-10 pr-8 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm text-[#171717] placeholder:text-[#77766F] focus:outline-none focus:border-[#171717]"
            />
            {catalogueSearch && (
              <button
                type="button"
                onClick={() => setCatalogueSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#77766F] hover:text-[#171717]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 min-h-[44px] border border-[#DDD6C9] bg-white text-xs font-semibold text-[#171717] whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Filters
          </button>
        </div>
      </div>

      {/* Category Filter Strip & Sort Control */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#DDD6C9]">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {(['All', ...PRODUCT_CATEGORIES] as Array<'All' | ProductCategory>).map((cat) => {
            const active = catalogueCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCatalogueCategory(cat)}
                className={`px-3.5 py-2 min-h-[40px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#171717] text-[#FAF9F6]'
                    : 'bg-[#E9E2D6]/50 text-[#171717] hover:bg-[#E9E2D6]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4 text-xs">
          <span className="text-[#77766F] tabular-nums">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'garment' : 'garments'}
          </span>

          <label className="flex items-center gap-2 text-[#77766F]">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-white border border-[#DDD6C9] px-3 py-2 min-h-[40px] text-xs font-medium text-[#171717] focus:outline-none focus:border-[#171717]"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {/* Main Grid with Refine Sidebar */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 space-y-7 ${
            showFiltersMobile ? 'block pb-6 border-b border-[#DDD6C9]' : 'hidden lg:block'
          }`}
        >
          {/* Size Filter */}
          <div>
            <h2 className="font-sans text-xs font-semibold text-[#171717] tracking-wide">
              Size
            </h2>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSize('All')}
                className={`py-2 text-xs font-medium border transition-colors ${
                  selectedSize === 'All'
                    ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                    : 'bg-white text-[#171717] border-[#DDD6C9] hover:border-[#171717]'
                }`}
              >
                All
              </button>
              {ALL_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(selectedSize === sz ? 'All' : sz)}
                  className={`py-2 text-xs font-medium border transition-colors tabular-nums ${
                    selectedSize === sz
                      ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                      : 'bg-white text-[#171717] border-[#DDD6C9] hover:border-[#171717]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Colour Filter */}
          <div className="pt-5 border-t border-[#DDD6C9]">
            <h2 className="font-sans text-xs font-semibold text-[#171717] tracking-wide">
              Colour Palette
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {COLOUR_FAMILIES.map((fam) => {
                const active = selectedColourFamily === fam.id;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    onClick={() =>
                      setSelectedColourFamily(active && fam.id !== 'All' ? 'All' : fam.id)
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 border text-xs transition-colors ${
                      active
                        ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                        : 'bg-white text-[#171717] border-[#DDD6C9] hover:border-[#171717]'
                    }`}
                  >
                    {fam.hex && (
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: fam.hex }}
                      />
                    )}
                    <span>{fam.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Filter */}
          <div className="pt-5 border-t border-[#DDD6C9]">
            <h2 className="font-sans text-xs font-semibold text-[#171717] tracking-wide">
              Price Range (INR)
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              {[
                { id: 'all' as const, label: 'All Prices' },
                { id: 'under-2500' as const, label: 'Under ₹2,500' },
                { id: '2500-5000' as const, label: '₹2,500 – ₹5,000' },
                { id: 'above-5000' as const, label: 'Above ₹5,000' },
              ].map((opt) => (
                <label key={opt.id} className="flex items-center gap-2.5 cursor-pointer py-1">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={selectedPrice === opt.id}
                    onChange={() => setSelectedPrice(opt.id)}
                    className="accent-[#171717]"
                  />
                  <span className="text-[#171717] tabular-nums">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="pt-5 border-t border-[#DDD6C9]">
            <label className="flex items-center gap-2.5 text-xs text-[#171717] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#171717] w-4 h-4"
              />
              <span>In stock &amp; ready to ship only</span>
            </label>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="w-full py-2.5 px-4 border border-[#171717] text-xs font-semibold text-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6] transition-colors"
            >
              Reset All Filters
            </button>
          )}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-[#E9E2D6]/35 border border-[#DDD6C9] p-10 text-center">
              <p className="font-editorial text-2xl text-[#171717]">
                No garments match your current selection
              </p>
              <p className="mt-2 text-sm text-[#77766F]">
                Try clearing a size or price filter, or explore another category.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 bg-[#171717] text-[#FAF9F6] text-xs font-semibold hover:bg-[#2a2a2a] transition-colors"
              >
                Show All Garments
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-11">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
