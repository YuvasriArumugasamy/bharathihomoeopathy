import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingCart, ArrowUpRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { useCurrency } from '../../utils/currencyUtils';
import { resolveProductImage } from '../../utils/productStorage';

export const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const { format: formatPrice } = useCurrency();

  if (!product) return null;

  const productId = product.id || product._id;
  const isWishlisted = isInWishlist(productId);

  const sizeOptions = Array.isArray(product?.sizes)
    ? [...new Set(product.sizes.map(size => String(size).trim()).filter(Boolean))]
    : (product?.size ? [String(product.size).trim()] : []);
  const defaultSize = product?.size || sizeOptions[0] || '';

  const displayPrice = Number(product.offerPrice ?? product.salePrice ?? product.price ?? 0);
  const originalPrice = Number(product.regularPrice ?? product.originalPrice ?? product.price ?? 0);
  const hasDiscount = originalPrice > displayPrice;
  const savingsAmount = hasDiscount ? Math.max(0, Math.round(originalPrice - displayPrice)) : 0;
  const discountPercent = hasDiscount && originalPrice > 0
    ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100)
    : Number(product.discount || 0);

  const priceDisplay = formatPrice(displayPrice);
  const originalPriceDisplay = formatPrice(originalPrice);

  const isOutOfStock = product.stock !== undefined && Number(product.stock) <= 0;
  const ratingValue = Number(product.rating || 4.5);
  const categoryLabel = typeof product.category === 'object'
    ? (product.category?.name || '')
    : (product.category || '');

  const handleAddToCart = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();

    if (isOutOfStock) {
      showToast('This formulation is currently out of stock', 'warning');
      return;
    }

    addToCart({ ...product, ...(defaultSize ? { size: defaultSize } : {}) }, 1);
  };

  const handleBuyNow = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();

    if (isOutOfStock) {
      showToast('This formulation is currently out of stock', 'warning');
      return;
    }

    addToCart({ ...product, ...(defaultSize ? { size: defaultSize } : {}) }, 1);
    navigate('/checkout');
  };

  const handleWishlistToggle = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    toggleWishlist(product);
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Dr. Bharathi's Homeo Care, I'm interested in "${product.name}" (${priceDisplay.primary}). Please share more details.`
  );
  const whatsappUrl = `https://wa.me/919025854711?text=${whatsappMessage}`;

  return (
    <div className="bg-white rounded-[24px] border border-[#dce8e4] hover:border-[#0e4a43]/40 shadow-[0_6px_24px_-8px_rgba(14,74,67,0.12)] hover:shadow-[0_20px_42px_-12px_rgba(14,74,67,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden group h-full w-full p-2">
      {/* Curved Apothecary Studio Image Pedestal */}
      <div className="relative w-full aspect-[4/3] rounded-[18px] rounded-b-[26px] bg-gradient-to-br from-[#eef6f2] via-[#faf8f4] to-[#e4f0eb] overflow-hidden shrink-0">
        {/* Soft decorative radial halo behind product */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0)_68%)] pointer-events-none"
        />

        {/* Subtle Top-Left WhatsApp Floating Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title="Enquire on WhatsApp"
          aria-label={`Enquire about ${product.name} on WhatsApp`}
          className="absolute top-2.5 left-2.5 z-10 w-8 h-8 rounded-full bg-[#25D366] hover:bg-[#1eb858] text-white ring-2 ring-white shadow-[0_4px_12px_rgba(37,211,102,0.38)] flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95"
        >
          <i className="fa-brands fa-whatsapp text-[15px] leading-none"></i>
        </a>

        {/* Top-Right Frosted Floating Action Pill */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1 p-1 rounded-full bg-white/85 backdrop-blur-md border border-white shadow-[0_4px_14px_rgba(14,74,67,0.12)]">
          <button
            type="button"
            onClick={handleWishlistToggle}
            title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label="Wishlist"
            className="w-7 h-7 rounded-full hover:bg-[#f0f7f4] flex items-center justify-center transition-all cursor-pointer active:scale-90"
          >
            <Heart
              className={`w-3.5 h-3.5 stroke-[2.2] ${
                isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-[#0e4a43]'
              }`}
            />
          </button>

          <span className="w-4 h-px bg-slate-200/80 mx-auto" aria-hidden="true" />

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            title={isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            aria-label="Add to Cart"
            className={`w-7 h-7 rounded-full hover:bg-[#f0f7f4] flex items-center justify-center transition-all ${
              isOutOfStock ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer active:scale-90'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5 stroke-[2.2] text-[#0e4a43]" />
          </button>
        </div>

        {/* Discount Pill tucked cleanly at bottom-left */}
        {hasDiscount && discountPercent > 0 && (
          <div className="absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#d95d24] to-[#f59e0b] text-white text-[10px] font-black tracking-wide shadow-[0_3px_10px_rgba(217,93,36,0.35)]">
            {discountPercent}% OFF
          </div>
        )}

        <Link
          to={`/product/${productId}`}
          className="relative z-[1] w-full h-full flex items-center justify-center p-3"
        >
          <img
            src={resolveProductImage(product)}
            alt={product.name}
            onError={(e) => {
              const fallback = resolveProductImage(product);
              if (e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
            className={`w-full h-full object-contain mix-blend-multiply group-hover:scale-108 group-hover:-translate-y-1 transition-all duration-500 ease-out drop-shadow-[0_10px_14px_rgba(14,74,67,0.12)] ${
              isOutOfStock ? 'opacity-40 grayscale-[45%]' : ''
            }`}
            loading="lazy"
          />
        </Link>

        {isOutOfStock && (
          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 z-10 py-1.5 bg-rose-600/90 text-white text-[10px] font-black tracking-widest text-center uppercase rounded-full shadow-md pointer-events-none">
            Out of Stock
          </div>
        )}
      </div>

      {/* Editorial Body */}
      <div className="flex-1 flex flex-col justify-between px-2 pt-3 pb-1.5 gap-2.5">
        <div className="space-y-1.5">
          {/* Category + Rating Micro-Row */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#156b61] truncate">
              {categoryLabel || 'Homeopathy'}
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/70 text-[10px] font-bold text-amber-800 shrink-0">
              <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
              {ratingValue.toFixed(1)}
            </span>
          </div>

          {/* Product Title */}
          <Link
            to={`/product/${productId}`}
            className="block font-bold text-[13.5px] sm:text-[15px] text-[#0f2b27] line-clamp-2 min-h-[2.5em] leading-snug hover:text-[#0e4a43] transition-colors"
          >
            {product.name}
          </Link>

          {defaultSize && (
            <span className="inline-block text-[10px] font-semibold text-slate-500 bg-slate-100/90 px-2 py-0.5 rounded-md">
              Pack: {defaultSize}
            </span>
          )}
        </div>

        {/* Dashed Apothecary Divider + Price + Signature CTA */}
        <div className="pt-2 border-t border-dashed border-[#d7e5e0] space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-1.5">
              <span className="font-black text-base sm:text-lg text-[#0f2b27] tracking-tight">
                {priceDisplay.primary}
              </span>
              {hasDiscount && (
                <span className="text-[11px] sm:text-xs text-slate-400 line-through font-medium">
                  {originalPriceDisplay.primary}
                </span>
              )}
            </div>

            {hasDiscount && savingsAmount > 0 && (
              <span className="text-[9.5px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                Save ₹{savingsAmount}
              </span>
            )}
          </div>

          {/* Unique Full-Width Pill Buy Now CTA */}
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            className={`w-full py-2 pl-4 pr-2 rounded-full text-xs sm:text-[13px] font-bold flex items-center justify-between transition-all duration-300 ${
              isOutOfStock
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed justify-center pr-4'
                : 'bg-gradient-to-r from-[#0e4a43] to-[#156b61] hover:from-[#0a3833] hover:to-[#0f524a] text-white shadow-[0_6px_16px_-4px_rgba(14,74,67,0.45)] hover:shadow-[0_10px_22px_-4px_rgba(14,74,67,0.55)] cursor-pointer active:scale-[0.98]'
            }`}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <ShoppingCart className="w-3.5 h-3.5 stroke-[2.3]" />
                  <span>Buy Now</span>
                </span>
                <span className="w-6 h-6 rounded-full bg-white text-[#0e4a43] flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.6]" />
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
