import React, { useState } from 'react';
import { Product } from '../types/store';
import { formatINR } from '../utils/india';
import { SafeImage } from './SafeImage';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate } = useStore();
  const [activeColourIdx, setActiveColourIdx] = useState(0);

  const activeColour = product.colours[activeColourIdx] ?? product.colours[0];
  const previewSrc = activeColour?.image || product.images[0];
  const previewFilter = activeColour?.previewFilter;

  const totalStock = Object.values(product.stockBySize).reduce((sum, n) => sum + n, 0);
  const stockNote =
    totalStock === 0 ? 'Sold Out' : totalStock <= 8 ? 'Limited Stock' : null;

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => navigate('product', { productId: product.id })}
        className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E9E2D6]/55 transition-transform duration-200 ease-out group-hover:-translate-y-0.5">
          <SafeImage
            src={previewSrc}
            alt={`${product.name} in ${activeColour?.name ?? 'signature finish'}`}
            fallbackLabel={product.name}
            style={previewFilter ? { filter: previewFilter } : undefined}
            className="w-full h-full object-cover transition-all duration-300 ease-out group-hover:scale-[1.03]"
          />
          {stockNote && (
            <span className="absolute top-3 left-3 bg-[#FAF9F6]/92 px-2.5 py-1 text-[11px] font-medium text-[#171717]">
              {stockNote}
            </span>
          )}
        </div>

        <div className="mt-3.5 space-y-1.5">
          {/* Clean Unboxed Metadata — Zero Static Pill Enclosures */}
          <div className="flex items-center gap-1.5 text-xs text-[#77766F]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activeColour?.name ?? product.fit}</span>
          </div>

          <h3 className="font-sans text-[15px] font-semibold text-[#171717] leading-snug group-hover:underline underline-offset-4 decoration-[#77766F]">
            {product.name}
          </h3>
        </div>
      </button>

      <div className="mt-1.5 flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-[15px] font-semibold text-[#171717]">
            {formatINR(product.priceInr)}
          </span>
          {product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr && (
            <span className="text-xs text-[#77766F] line-through">
              {formatINR(product.compareAtPriceInr)}
            </span>
          )}
        </div>

        {/* Interactive Colour Preview Swatches */}
        <div className="flex items-center gap-1.5" role="group" aria-label={`Preview colours for ${product.name}`}>
          {product.colours.slice(0, 4).map((colour, idx) => {
            const isSelected = idx === activeColourIdx;
            return (
              <button
                key={colour.name}
                type="button"
                title={`Preview ${colour.name}`}
                aria-label={`Preview ${product.name} in ${colour.name}`}
                aria-pressed={isSelected}
                onClick={() => setActiveColourIdx(idx)}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  isSelected
                    ? 'border-[#171717] ring-1 ring-[#171717] ring-offset-1 ring-offset-[#FAF9F6] scale-105'
                    : 'border-[#171717]/25 hover:scale-110'
                }`}
                style={{ backgroundColor: colour.hex }}
              />
            );
          })}
        </div>
      </div>
    </article>
  );
};
