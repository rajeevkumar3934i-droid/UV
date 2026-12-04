import React, { useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import {
  Product,
  PRODUCT_CATEGORIES,
  ProductCategory,
  ProductColour,
} from '../../types/store';
import { BRAND_ASSETS } from '../../data/sampleData';
import { SafeImage } from '../../components/SafeImage';

interface AdminProductModalProps {
  existingProduct?: Product | null;
  onSave: (product: Omit<Product, 'id' | 'createdAt'>, existingId?: string) => void;
  onClose: () => void;
}

const DEFAULT_SIZES_BY_CAT: Record<ProductCategory, string[]> = {
  Shirts: ['S', 'M', 'L', 'XL', 'XXL'],
  'T-shirts': ['S', 'M', 'L', 'XL', 'XXL'],
  Trousers: ['30', '32', '34', '36'],
  Jeans: ['30', '32', '34', '36'],
  'Ethnic wear': ['S', 'M', 'L', 'XL', 'XXL'],
};

const STUDIO_PRESET_IMAGES = [
  { label: 'Ivory Shirt', src: BRAND_ASSETS.shirts },
  { label: 'Charcoal Shirt', src: BRAND_ASSETS.shirtCharcoal },
  { label: 'Olive Shirt', src: BRAND_ASSETS.shirtOlive },
  { label: 'Charcoal Tee', src: BRAND_ASSETS.tshirts },
  { label: 'Ivory Tee', src: BRAND_ASSETS.tshirtIvory },
  { label: 'Sandstone Polo', src: BRAND_ASSETS.tshirtSandPolo },
  { label: 'Beige Trouser', src: BRAND_ASSETS.trousers },
  { label: 'Charcoal Trouser', src: BRAND_ASSETS.trouserCharcoal },
  { label: 'Indigo Jeans', src: BRAND_ASSETS.jeans },
  { label: 'Stone Ecru Jeans', src: BRAND_ASSETS.jeansEcru },
  { label: 'Ethnic Bandhgala', src: BRAND_ASSETS.ethnic },
  { label: 'Editorial Hero', src: BRAND_ASSETS.hero },
];

export const AdminProductModal: React.FC<AdminProductModalProps> = ({
  existingProduct,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(existingProduct?.name ?? '');
  const [sku, setSku] = useState(
    existingProduct?.sku ?? `UV-${Math.floor(100 + Math.random() * 900)}`
  );
  const [category, setCategory] = useState<ProductCategory>(
    existingProduct?.category ?? 'Shirts'
  );
  const [priceInr, setPriceInr] = useState(String(existingProduct?.priceInr ?? 2990));
  const [compareAtPriceInr, setCompareAtPriceInr] = useState(
    existingProduct?.compareAtPriceInr ? String(existingProduct.compareAtPriceInr) : ''
  );
  const [fabric, setFabric] = useState(
    existingProduct?.fabric ?? '100% Long-Staple Cotton'
  );
  const [fit, setFit] = useState(existingProduct?.fit ?? 'Tailored Fit');
  const [care, setCare] = useState(
    existingProduct?.care ?? 'Cold gentle wash · Steam iron on reverse'
  );
  const [description, setDescription] = useState(existingProduct?.description ?? '');
  const [isFeatured, setIsFeatured] = useState(existingProduct?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(existingProduct?.isNewArrival ?? true);

  const [images, setImages] = useState<string[]>(
    existingProduct?.images?.length ? existingProduct.images : [BRAND_ASSETS.shirts]
  );

  const [colours, setColours] = useState<ProductColour[]>(
    existingProduct?.colours?.length
      ? existingProduct.colours
      : [{ name: 'Warm Ivory', hex: '#FAF9F6' }]
  );
  const [newColourName, setNewColourName] = useState('');
  const [newColourHex, setNewColourHex] = useState('#171717');

  const initialSizes = existingProduct?.sizes ?? DEFAULT_SIZES_BY_CAT[category];
  const [stockBySize, setStockBySize] = useState<Record<string, number>>(() => {
    if (existingProduct?.stockBySize) return { ...existingProduct.stockBySize };
    const map: Record<string, number> = {};
    initialSizes.forEach((s) => {
      map[s] = 8;
    });
    return map;
  });

  const handleCategoryChange = (nextCat: ProductCategory) => {
    setCategory(nextCat);
    if (!existingProduct) {
      const nextStock: Record<string, number> = {};
      DEFAULT_SIZES_BY_CAT[nextCat].forEach((sz) => {
        nextStock[sz] = 8;
      });
      setStockBySize(nextStock);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const addColour = () => {
    if (!newColourName.trim()) return;
    setColours((prev) => [...prev, { name: newColourName.trim(), hex: newColourHex }]);
    setNewColourName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(100, Number(priceInr) || 0);
    const numericCompare = compareAtPriceInr ? Number(compareAtPriceInr) : undefined;
    const sizes = Object.keys(stockBySize);

    onSave(
      {
        sku: sku.trim().toUpperCase(),
        name: name.trim(),
        category,
        description:
          description.trim() ||
          'Crafted by UV COLLECTION for breathability, drape, and lasting comfort.',
        fabric: fabric.trim(),
        fit: fit.trim(),
        care: care.trim(),
        priceInr: numericPrice,
        compareAtPriceInr:
          numericCompare && numericCompare > numericPrice ? numericCompare : undefined,
        sizes,
        colours: colours.length > 0 ? colours : [{ name: 'Charcoal', hex: '#171717' }],
        stockBySize,
        images: images.length > 0 ? images : [BRAND_ASSETS.shirts],
        isFeatured,
        isNewArrival,
      },
      existingProduct?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FAF9F6] border border-[#DDD6C9] shadow-2xl">
        <div className="sticky top-0 z-10 bg-[#FAF9F6] px-6 py-4 border-b border-[#DDD6C9] flex items-center justify-between">
          <div>
            <p className="text-xs text-[#77766F]">Catalogue Inventory</p>
            <h2 id="product-modal-title" className="font-editorial text-2xl font-semibold">
              {existingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#77766F] hover:text-[#171717]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 text-xs">
          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="sm:col-span-2 block">
              <span className="font-semibold text-[#171717]">Product Name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mysore Silk Tailored Kurta"
                className="mt-1.5 w-full px-3.5 py-2.5 bg-white border border-[#DDD6C9] text-sm"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#171717]">SKU *</span>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 bg-white border border-[#DDD6C9] font-mono text-sm uppercase"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="font-semibold text-[#171717]">Category *</span>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                className="mt-1.5 w-full px-3.5 py-2.5 bg-white border border-[#DDD6C9] text-sm"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="font-semibold text-[#171717]">Selling Price (₹ INR) *</span>
              <input
                type="number"
                min={100}
                required
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 bg-white border border-[#DDD6C9] font-mono text-sm"
              />
            </label>

            <label className="block">
              <span className="font-semibold text-[#171717]">Compare MRP (₹ Optional)</span>
              <input
                type="number"
                min={0}
                value={compareAtPriceInr}
                onChange={(e) => setCompareAtPriceInr(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 bg-white border border-[#DDD6C9] font-mono text-sm"
              />
            </label>
          </div>

          {/* Product Photographs */}
          <div className="space-y-3 pt-2 border-t border-[#DDD6C9]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#171717]">Product Photographs</span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#171717] bg-white font-semibold cursor-pointer hover:bg-[#171717] hover:text-[#FAF9F6] transition-colors">
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              {images.map((img, i) => (
                <div
                  key={`${img.slice(0, 32)}-${i}`}
                  className="relative w-20 aspect-[3/4] border border-[#DDD6C9] bg-[#E9E2D6]/40 overflow-hidden"
                >
                  <SafeImage src={img} alt={`Product ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remove photo"
                    className="absolute top-1 right-1 bg-[#171717] text-white p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#77766F]">
              <span>Or add studio preset:</span>
              {STUDIO_PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setImages((prev) => (prev.includes(preset.src) ? prev : [...prev, preset.src]))
                  }
                  className="px-2 py-1 border border-[#DDD6C9] bg-white text-[#171717] hover:border-[#171717]"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sizes & Stock Matrix */}
          <div className="space-y-2.5 pt-2 border-t border-[#DDD6C9]">
            <span className="font-semibold text-[#171717] block">
              Sizes &amp; Stock Inventory
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {Object.entries(stockBySize).map(([sz, qty]) => (
                <label key={sz} className="block bg-white border border-[#DDD6C9] p-2.5">
                  <span className="text-[11px] font-semibold text-[#77766F] block">
                    Size {sz}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={qty}
                    onChange={(e) =>
                      setStockBySize((prev) => ({
                        ...prev,
                        [sz]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="mt-1 w-full font-mono text-sm font-semibold text-[#171717] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Colours */}
          <div className="space-y-2.5 pt-2 border-t border-[#DDD6C9]">
            <span className="font-semibold text-[#171717] block">Colours</span>
            <div className="flex flex-wrap gap-2">
              {colours.map((c, idx) => (
                <span
                  key={`${c.name}-${idx}`}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-white border border-[#DDD6C9]"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                  <button
                    type="button"
                    onClick={() => setColours((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Remove ${c.name}`}
                    className="text-[#77766F] hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={newColourHex}
                onChange={(e) => setNewColourHex(e.target.value)}
                aria-label="Pick colour swatch"
                className="w-10 h-9 border border-[#DDD6C9] bg-white p-0.5 cursor-pointer"
              />
              <input
                type="text"
                value={newColourName}
                onChange={(e) => setNewColourName(e.target.value)}
                placeholder="Add colour name (e.g. Sandstone)"
                className="flex-1 px-3 py-2 bg-white border border-[#DDD6C9]"
              />
              <button
                type="button"
                onClick={addColour}
                className="inline-flex items-center gap-1 px-3 py-2 border border-[#171717] bg-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>

          {/* Fabric, Fit, Description & Visibility */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#DDD6C9]">
            <label className="block">
              <span className="font-semibold text-[#171717]">Fabric</span>
              <input
                type="text"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                className="mt-1.5 w-full px-3 py-2 bg-white border border-[#DDD6C9]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#171717]">Fit</span>
              <input
                type="text"
                value={fit}
                onChange={(e) => setFit(e.target.value)}
                className="mt-1.5 w-full px-3 py-2 bg-white border border-[#DDD6C9]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#171717]">Care</span>
              <input
                type="text"
                value={care}
                onChange={(e) => setCare(e.target.value)}
                className="mt-1.5 w-full px-3 py-2 bg-white border border-[#DDD6C9]"
              />
            </label>
          </div>

          <label className="block">
            <span className="font-semibold text-[#171717]">Product Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full p-3 bg-white border border-[#DDD6C9] text-sm"
            />
          </label>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-[#171717] w-4 h-4"
              />
              <span className="font-medium">Feature on Home Page</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="accent-[#171717] w-4 h-4"
              />
              <span className="font-medium">Show in New Arrivals</span>
            </label>
          </div>

          <div className="pt-4 border-t border-[#DDD6C9] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-[#77766F] hover:text-[#171717]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#171717] text-[#FAF9F6] font-semibold hover:bg-[#2a2a2a]"
            >
              {existingProduct ? 'Save Product Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
