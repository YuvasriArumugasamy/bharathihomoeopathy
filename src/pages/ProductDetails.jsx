import { resolveProductImage } from '../utils/productStorage';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Check, 
  Heart, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  ChevronDown, 
  Share2, 
  ChevronRight,
  Package,
  Leaf,
  Plus,
  Minus,
  X,
  ZoomIn
} from 'lucide-react';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/shop/ProductCard';
import { ProductSkeleton } from '../components/common/ProductSkeleton';
import { ErrorState } from '../components/common/ErrorState';
import { SectionHeader } from '../components/common/SectionHeader';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { useCurrency } from '../utils/currencyUtils';
import { demoProducts } from '../data/products';

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const { format: formatPrice } = useCurrency();

  const [product, setProduct] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    if (showImageModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showImageModal]);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const [data, allItems] = await Promise.all([
          productService.getProductById(id),
          productService.getAllProducts().catch(() => [])
        ]);
        setProduct(data);
        setCatalogProducts(Array.isArray(allItems) ? allItems : []);
        const opts = Array.isArray(data?.sizes)
          ? [...new Set(data.sizes.map(s => String(s).trim()).filter(Boolean))]
          : (data?.size ? [String(data.size).trim()] : []);
        setSelectedSize(data?.size || opts[0] || '');
        setSelectedImage(data.image || (data.images && data.images[0]) || '');
        document.title = `${data.name} | Dr. Bharathi’s Homeo Care`;
      } catch (err) {
        setError(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <ProductSkeleton />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <ErrorState
          title="Product not found"
          message="The requested remedy or formulation may have been moved or is currently unavailable."
          onRetry={() => navigate('/shop')}
        />
      </div>
    );
  }

  const productId = product.id || product._id;
  const productCategory = typeof product.category === 'object'
    ? (product.category?.name || '')
    : (product.category || '');
  const isWishlisted = isInWishlist(productId);

  const displayPrice = product.salePrice || product.price;
  const originalPrice = product.originalPrice || product.price;
  const hasDiscount = originalPrice > displayPrice;
  const discountPercent = product.discount || (hasDiscount ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) : 0);
  const priceDisplay = formatPrice(displayPrice);

  const imagesList = product.images && product.images.length > 0 ? product.images : [product.image];
  const sizeOptions = Array.isArray(product?.sizes)
    ? [...new Set(product.sizes.map(s => String(s).trim()).filter(Boolean))]
    : (product?.size ? [String(product.size).trim()] : []);
  const activeSize = sizeOptions.includes(selectedSize) ? selectedSize : (sizeOptions[0] || '');

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      showToast('Product is currently out of stock', 'warning');
      return;
    }
    setIsAdding(true);
    addToCart({ ...product, ...(activeSize ? { size: activeSize } : {}) }, quantity);
    setTimeout(() => {
      setIsAdding(false);
    }, 600);
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) return;
    addToCart({ ...product, ...(activeSize ? { size: activeSize } : {}) }, quantity);
    navigate('/checkout');
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product);
  };

  const handleShareProduct = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: product.shortDescription || product.name,
        url: window.location.href,
      }).catch(() => {});
    }
  };

  const relatedProducts = catalogProducts
    .filter(p => String(p.id || p._id) !== String(productId) && p.category === productCategory)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10 w-full overflow-x-hidden">
      
      {/* Breadcrumb Navigation Bar */}
      <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-white/80 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-2xs w-fit flex-wrap">
        <Link to="/" className="hover:text-brandOrange-600 font-semibold transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
        <Link to="/shop" className="hover:text-brandOrange-600 font-semibold transition-colors">Shop</Link>
        <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
        <Link to={`/shop?category=${encodeURIComponent(productCategory)}`} className="hover:text-brandOrange-600 font-semibold transition-colors">{productCategory}</Link>
        <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
        <span className="text-slate-900 font-extrabold truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Presentation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        
        {/* Left Gallery Card */}
        <ScrollReveal direction="left" className="lg:col-span-6 space-y-4">
          <div 
            onClick={() => setShowImageModal(true)}
            className="aspect-square bg-white/95 backdrop-blur-2xl rounded-3xl overflow-hidden border border-slate-200/90 p-3 shadow-[0_15px_45px_rgba(15,23,42,0.08)] relative group flex items-center justify-center cursor-zoom-in"
          >
            <img
              src={selectedImage || resolveProductImage(product)}
              alt={product.name}
              onError={(e) => {
                const fallback = resolveProductImage(product);
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="w-full h-full object-contain object-center rounded-2xl transition-all duration-300 group-hover:scale-[1.03] p-2"
            />

            {/* Hover Zoom Hint Badge */}
            <div className="absolute bottom-4 right-4 z-20 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Click to enlarge</span>
            </div>
            
            {/* Corner Ribbon Discount Badge */}
            {hasDiscount && (
              <span className="absolute top-5 left-5 z-20 bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 text-white text-[11px] font-black px-3.5 py-1.5 rounded-2xl shadow-lg flex items-center gap-1">
                <i className="fa-solid fa-fire text-amber-300 text-xs animate-pulse" />
                <span>{discountPercent}% OFF</span>
              </span>
            )}

            {/* Top Right Floating Action Buttons Stack (Share + Wishlist) */}
            <div className="absolute top-5 right-5 z-20 flex flex-col gap-2.5" onClick={(e) => e.stopPropagation()}>
              {/* Share Button */}
              <button
                type="button"
                onClick={handleShareProduct}
                title="Share Product"
                aria-label="Share Product"
                className="w-10 h-10 rounded-2xl bg-white/90 backdrop-blur-md hover:bg-white text-slate-700 hover:text-brandOrange-600 flex items-center justify-center transition-all shadow-md border border-slate-200/80 active:scale-95 cursor-pointer group/share"
              >
                <Share2 className="w-4 h-4 text-slate-700 group-hover/share:text-brandOrange-600 transition-colors" />
              </button>

              {/* Wishlist Heart Button */}
              <button
                type="button"
                onClick={handleWishlistToggle}
                title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                aria-label="Wishlist"
                className="w-10 h-10 rounded-2xl bg-white/90 backdrop-blur-md hover:bg-white flex items-center justify-center transition-all shadow-md border border-slate-200/80 active:scale-95 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isWishlisted
                      ? 'text-rose-500 fill-rose-500'
                      : 'text-slate-700 hover:text-rose-500'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Thumbnails */}
          {imagesList.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {imagesList.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-16 h-16 rounded-2xl overflow-hidden border-2 shrink-0 transition-all p-0.5 bg-white ${
                    selectedImage === img ? 'border-brandOrange-500 ring-4 ring-brandOrange-500/20 shadow-sm' : 'border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <img src={img} alt={`${product.name} thumbnail ${idx}`} className="w-full h-full object-contain rounded-xl p-0.5" />
                </button>
              ))}
            </div>
          )}
        </ScrollReveal>

        {/* Right Product Buy Section Card */}
        <ScrollReveal direction="right" className="lg:col-span-6 bg-white/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-[0_15px_45px_rgba(15,23,42,0.08)] space-y-6 relative overflow-hidden">
          {/* Top Accent Gradient Line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brandOrange-500 via-amber-400 to-[#0b344d]" />

          <div>
            <span className="px-3 py-1 bg-orange-50 text-[#e05a1e] text-[10px] font-black uppercase tracking-wider rounded-full border border-orange-200/60 inline-block mb-2.5">
              {productCategory}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              {product.name}
            </h1>
            {product.sku && (
              <p className="text-xs text-slate-400 font-mono mt-1">Dispensary SKU: {product.sku}</p>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-slate-100 text-xs">
            <span className={`font-extrabold px-3 py-1 rounded-xl text-[11px] border ${
              product.stock > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' : 'bg-rose-50 text-rose-700 border-rose-200/60'
            }`}>
              {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
            </span>
          </div>

          {/* Pricing Row */}
          <div className="flex flex-wrap items-baseline gap-3 bg-slate-50/70 p-4 rounded-2xl border border-slate-100">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-3xl sm:text-4xl font-black text-slate-900">{priceDisplay.primary}</span>
            </div>
            {hasDiscount && (
              <span className="text-lg text-slate-400 line-through font-bold">₹{originalPrice}</span>
            )}
            <span className="text-xs text-slate-500 font-medium ml-auto">(Includes all applicable taxes)</span>
          </div>

          {/* Short Excerpt */}
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            {product.shortDescription || product.description}
          </p>

          {/* Strength & Pack Size Selector */}
          {sizeOptions.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[11px] font-black uppercase tracking-wider text-slate-500">
                Strength / Pack Size
              </span>
              <div className="flex flex-wrap gap-2">
                {sizeOptions.map((opt) => {
                  const isActive = activeSize === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedSize(opt)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0b344d] text-white border-[#0b344d] shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-brandOrange-400 hover:text-brandOrange-600'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Action Buttons */}
          <div className="space-y-3.5 pt-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              
              {/* Stepper */}
              <div className="flex items-center border border-slate-200/90 rounded-2xl overflow-hidden bg-slate-50/80 p-1 shrink-0 justify-between sm:justify-start">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-xl text-slate-700 hover:bg-white hover:shadow-xs flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-black text-slate-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-xl text-slate-700 hover:bg-white hover:shadow-xs flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart CTA */}
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || isAdding}
                className="flex-1 flex items-center justify-center gap-2.5 py-3.5 px-6 text-xs sm:text-sm font-black text-white bg-[#0b344d] hover:bg-[#104363] rounded-2xl transition-all duration-200 shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {product.stock <= 0 ? (
                  <span>Out of Stock</span>
                ) : isAdding ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-cart-shopping text-sm"></i>
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

            </div>

            {/* Buy Now Direct Button */}
            {product.stock > 0 ? (
              <button
                onClick={handleBuyNow}
                className="w-full py-4 px-6 text-xs sm:text-sm font-black text-white bg-gradient-to-r from-brandOrange-500 via-amber-500 to-brandOrange-600 hover:scale-[1.02] active:scale-95 rounded-2xl shadow-lg shadow-brandOrange-500/25 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-bolt text-amber-200" />
                <span>Buy Now with Instant Checkout</span>
              </button>
            ) : (
              <div className="w-full py-3.5 px-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs text-center">
                This homeopathic remedy is currently out of stock. Contact clinic reception for emergency dispensary compounding.
              </div>
            )}
          </div>

          {/* Delivery & Trust Micro-Cards (4 Badges) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3 bg-slate-50/70 p-2.5 rounded-2xl border border-slate-100">
              <div className="w-7 h-7 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[11.5px] font-bold text-slate-700">Certified Pharmacopoeial Grade</span>
            </div>

            <div className="flex items-center gap-3 bg-slate-50/70 p-2.5 rounded-2xl border border-slate-100">
              <div className="w-7 h-7 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Truck className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[11.5px] font-bold text-slate-700">Dispatched in 24-48 Hours</span>
            </div>

            <div className="flex items-center gap-3 bg-slate-50/70 p-2.5 rounded-2xl border border-slate-100">
              <div className="w-7 h-7 rounded-xl bg-teal-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Leaf className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[11.5px] font-bold text-slate-700">100% Pure Natural Medium</span>
            </div>

            <div className="flex items-center gap-3 bg-slate-50/70 p-2.5 rounded-2xl border border-slate-100">
              <div className="w-7 h-7 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Package className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[11.5px] font-bold text-slate-700">Tamper-Proof Amber Packaging</span>
            </div>
          </div>

        </ScrollReveal>

      </div>

      {/* Product Information */}
      <div className="bg-white/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-[0_15px_45px_rgba(15,23,42,0.08)] space-y-6">
        
        <div className="flex items-center gap-6 border-b border-slate-100 text-xs sm:text-sm font-black overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('description')}
            className={`pb-3.5 transition-colors relative cursor-pointer whitespace-nowrap ${activeTab === 'description' ? 'text-brandOrange-600' : 'text-slate-400 hover:text-slate-700'}`}
          >
            <span>Formulation Description</span>
            {activeTab === 'description' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brandOrange-500 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`pb-3.5 transition-colors relative cursor-pointer whitespace-nowrap ${activeTab === 'storage' ? 'text-brandOrange-600' : 'text-slate-400 hover:text-slate-700'}`}
          >
            <span>Care & Storage</span>
            {activeTab === 'storage' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brandOrange-500 rounded-full" />
            )}
          </button>

        </div>

        {activeTab === 'description' && (
          <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            <p className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100">{product.description || product.shortDescription}</p>
            {product.ingredients && product.ingredients.length > 0 && (
              <div className="pt-2">
                <h4 className="font-extrabold text-slate-900 mb-3 text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandOrange-500" />
                  <span>Key Ingredients / Dilution Source:</span>
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200/80 font-bold text-slate-800 text-xs">
                      <div className="w-2 h-2 rounded-full bg-brandOrange-500" />
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'storage' && (
          <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/60 text-amber-900 space-y-2">
              <p className="font-bold">
                {product.storageInfo || "Store in a cool, dry place away from direct sunlight, camphor, and strong magnetic devices."}
              </p>
              <p className="text-xs text-amber-800">
                Always replace the cap securely after dispensing. Do not touch globules directly with bare hands; use the bottle cap.
              </p>
            </div>
          </div>
        )}


      </div>

      {/* Complementary Formulations */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-4">
          <SectionHeader
            title="Complementary Formulations"
            subtitle="Recommended remedy combinations for enhanced therapeutic efficacy"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* FULLSCREEN IMAGE LIGHTBOX MODAL (100% Covered using React Portal, Matching Image 2 Reference) */}
      {showImageModal && createPortal(
        <div 
          onClick={() => setShowImageModal(false)}
          className="fixed top-0 left-0 w-screen h-screen bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-fadeIn cursor-pointer"
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, width: '100vw', height: '100vh', zIndex: 9999999 }}
        >
          {/* Top Control Bar */}
          <div className="absolute top-5 right-5 z-[10000000] flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowImageModal(false)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-lg"
              title="Close Preview"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Centered Image Container */}
          <div 
            className="relative max-w-4xl max-h-[90vh] w-full flex items-center justify-center p-2 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white rounded-xl p-3 sm:p-6 shadow-2xl max-h-[85vh] flex items-center justify-center overflow-hidden">
              <img
                src={selectedImage || product.image}
                alt={product.name}
                className="max-h-[80vh] max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};
