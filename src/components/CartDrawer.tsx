import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/india';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    setCartDrawerOpen,
    cart,
    products,
    cartSubtotal,
    settings,
    updateCartQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  if (!isCartDrawerOpen) return null;

  const freeShippingRemaining = Math.max(
    0,
    settings.freeShippingThresholdInr - cartSubtotal
  );
  const shippingFee =
    cart.length === 0 || freeShippingRemaining === 0
      ? 0
      : settings.standardShippingFeeInr;
  const estimatedTotal = cartSubtotal + shippingFee;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="flex-1"
        onClick={() => setCartDrawerOpen(false)}
        aria-hidden="true"
      />

      <div className="w-full max-w-md bg-[#FAF9F6] text-[#171717] h-full flex flex-col border-l border-[#DDD6C9] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#DDD6C9] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold">Shopping Bag</h2>
            <p className="text-xs text-[#77766F] tabular-nums">
              {cart.reduce((s, i) => s + i.quantity, 0)} items · Cash on Delivery Pan India
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#77766F] hover:text-[#171717]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Notice */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#E9E2D6]/55 border-b border-[#DDD6C9] text-xs text-[#171717] tabular-nums">
            {freeShippingRemaining === 0
              ? 'Your order qualifies for complimentary Pan-India shipping.'
              : `Add ${formatINR(freeShippingRemaining)} more to unlock complimentary Pan-India shipping.`}
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#DDD6C9]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 text-[#77766F]" strokeWidth={1.5} />
              <p className="mt-4 font-editorial text-2xl text-[#171717]">
                Your bag is empty
              </p>
              <p className="mt-1.5 text-xs text-[#77766F] max-w-xs">
                Explore our shirts, Supima t-shirts, tailored trousers, selvedge denim, and ethnic
                wear.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('catalogue');
                }}
                className="mt-6 px-5 py-2.5 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
              >
                Explore Catalogue
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const matchedColour = product.colours.find(
                (c) => c.name === item.selectedColour
              );
              return (
                <div
                  key={`${item.productId}-${item.selectedSize}-${item.selectedColour}`}
                  className="py-4 first:pt-0 flex gap-4"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('product', { productId: product.id });
                    }}
                    className="w-20 aspect-[3/4] bg-[#E9E2D6]/50 shrink-0 overflow-hidden"
                  >
                    <SafeImage
                      src={matchedColour?.image || product.images[0]}
                      alt={`${product.name} in ${item.selectedColour}`}
                      style={
                        matchedColour?.previewFilter
                          ? { filter: matchedColour.previewFilter }
                          : undefined
                      }
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sans text-sm font-semibold text-[#171717] leading-snug">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(
                              item.productId,
                              item.selectedSize,
                              item.selectedColour
                            )
                          }
                          aria-label={`Remove ${product.name}`}
                          className="text-[#77766F] hover:text-[#171717] p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#77766F]">
                        Size {item.selectedSize} · {item.selectedColour}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#DDD6C9] bg-white">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.selectedSize,
                              item.selectedColour,
                              item.quantity - 1
                            )
                          }
                          className="w-8 h-8 flex items-center justify-center text-[#171717] hover:bg-[#E9E2D6]/50"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.selectedSize,
                              item.selectedColour,
                              item.quantity + 1
                            )
                          }
                          className="w-8 h-8 flex items-center justify-center text-[#171717] hover:bg-[#E9E2D6]/50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#171717] tabular-nums">
                        {formatINR(product.priceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#DDD6C9] bg-white space-y-3">
            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#77766F]">
                <span>Subtotal</span>
                <span className="text-[#171717] font-medium">{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#77766F]">
                <span>Pan-India Shipping</span>
                <span className="text-[#171717] font-medium">
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#171717] pt-2 border-t border-[#DDD6C9]">
                <span>Estimated Total (COD)</span>
                <span>{formatINR(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('checkout');
              }}
              className="w-full py-3.5 px-6 min-h-[48px] bg-[#171717] text-[#FAF9F6] text-xs font-semibold hover:bg-[#2a2a2a] transition-colors"
            >
              Proceed to Cash on Delivery Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
