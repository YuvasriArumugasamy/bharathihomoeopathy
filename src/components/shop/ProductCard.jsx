import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';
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
  const priceDisplay = formatPrice(displayPrice);
  const originalPriceDisplay = formatPrice(originalPrice);

  const isOutOfStock = product.stock !== undefined && Number(product.stock) <= 0;
  const ratingValue = Number(product.rating || 4.5);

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
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.06)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.12)] transition-all duration-300 flex flex-col overflow-hidden group h-full w-full">
      {/* Top Product Image Section */}
      <div className="relative w-full aspect-[4/3] bg-[#f8faf9] overflow-hidden shrink-0">
        {/* Top-Left Circular WhatsApp Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title="Enquire on WhatsApp"
          aria-label={`Enquire about ${product.name} on WhatsApp`}
          className="absolute top-2.5 left-2.5 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#25D366] hover:bg-[#1eb858] text-white shadow-[0_4px_12px_rgba(37,211,102,0.4)] flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <i className="fa-brands fa-whatsapp text-base sm:text-lg leading-none"></i>
        </a>

        {/* Top-Right Action Buttons Stack (Wishlist + Cart) */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5 items-center">
          <button
            type="button"
            onClick={handleWishlistToggle}
            title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label="Wishlist"
            className="w-8 h-8 rounded-lg bg-white/95 hover:bg-white border border-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.12)] flex items-center justify-center transition-all cursor-pointer active:scale-95"
          >
            <Heart
              className={`w-4 h-4 stroke-[2] ${
                isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-[#0e4a43]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            title={isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            aria-label="Add to Cart"
            className={`w-8 h-8 rounded-lg bg-white/95 hover:bg-white border border-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.12)] flex items-center justify-center transition-all ${
              isOutOfStock ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer active:scale-95'
            }`}
          >
            <ShoppingCart className="w-4 h-4 stroke-[2] text-[#0e4a43]" />
          </button>
        </div>

        <Link
          to={`/product/${productId}`}
          className="w-full h-full flex items-center justify-center bg-[#f8faf9]"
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
            className={`w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500 ${
              isOutOfStock ? 'opacity-40 grayscale-[40%]' : ''
            }`}
            loading="lazy"
          />
        </Link>

        {isOutOfStock && (
          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 z-10 py-1.5 bg-rose-600/90 text-white text-[10px] font-black tracking-widest text-center uppercase rounded-lg shadow-sm pointer-events-none">
            Out of Stock
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex-1 flex flex-col justify-between p-3.5 sm:p-4 gap-2.5">
        <div className="space-y-1.5">
          {/* Star Rating */}
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="text-xs font-semibold text-slate-600">
              {ratingValue.toFixed(1)}
            </span>
          </div>

          {/* Product Title */}
          <Link
            to={`/product/${productId}`}
            className="block font-bold text-sm sm:text-[15px] text-slate-900 line-clamp-2 min-h-[2.6em] leading-snug hover:text-[#0e4a43] transition-colors"
          >
            {product.name}
          </Link>

          {/* Price Row */}
          <div className="flex items-baseline gap-2 pt-0.5 flex-wrap">
            <span className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
              {priceDisplay.primary}
            </span>
            {hasDiscount && (
              <span className="text-xs sm:text-sm text-slate-400 line-through font-medium">
                {originalPriceDisplay.primary}
              </span>
            )}
          </div>
        </div>

        {/* Full-Width Buy Now Button */}
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          className={`w-full py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 ${
            isOutOfStock
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-[#0e4a43] hover:bg-[#093530] text-white shadow-sm hover:shadow-md cursor-pointer active:scale-[0.98]'
          }`}
        >
          <ShoppingCart className="w-4 h-4 stroke-[2.2]" />
          <span>{isOutOfStock ? 'Out of Stock' : 'Buy Now'}</span>
        </button>
      </div>
    </div>
  );
};
