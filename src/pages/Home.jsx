
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Sparkles,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Leaf,
  Heart,
  Truck,
  CreditCard,
  UserCheck,
  Award,
  Check,
  Phone
} from 'lucide-react';
import { assets } from '../assets';
import { api } from '../utils/api';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/shop/ProductCard';
import { CategoryCoverflowCarousel } from '../components/home/CategoryCoverflowCarousel';
import { GoogleReviewsCarousel } from '../components/home/GoogleReviewsCarousel';
import { ClinicGallerySection } from '../components/common/ClinicGallerySection';
import { SectionHeader } from '../components/common/SectionHeader';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { filterLegacySeedCategories } from '../utils/categoryDefaults';

export const Home = () => {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [addedItems, setAddedItems] = useState({});
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const handleAdd = (product) => {
    addToCart(product, 1);
    setAddedItems(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [product.id]: false }));
    }, 1200);
  };

  // Dynamically load active categories directly managed by Admin
  const [adminCategories, setAdminCategories] = useState(() => {
    try {
      const raw = localStorage.getItem('admin_categories_store');
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return filterLegacySeedCategories(parsed).filter(c => c && c.name && (c.status === 'Active' || !c.status) && c.name.toLowerCase() !== 'kjds');
        }
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    let isMounted = true;
    api.get('/categories')
      .then(response => {
        if (!isMounted || !Array.isArray(response?.data)) return;
        setAdminCategories(filterLegacySeedCategories(response.data).filter(category =>
          category && category.name && category.isActive !== false &&
          (category.status === 'Active' || !category.status) && category.name.toLowerCase() !== 'kjds'
        ));
      })
      .catch(error => console.warn('Could not load homepage categories:', error.message));

    const handleCatSync = () => {
      try {
        const raw = localStorage.getItem('admin_categories_store');
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setAdminCategories(filterLegacySeedCategories(parsed).filter(c => c && c.name && (c.status === 'Active' || !c.status) && c.name.toLowerCase() !== 'kjds'));
            return;
          }
        }
      } catch {}
      setAdminCategories([]);
    };

    window.addEventListener('drBharathiCategoriesUpdated', handleCatSync);
    window.addEventListener('storage', handleCatSync);

    return () => {
      isMounted = false;
      window.removeEventListener('drBharathiCategoriesUpdated', handleCatSync);
      window.removeEventListener('storage', handleCatSync);
    };
  }, []);

  // Dynamically load live active products from the shared catalog API
  const [products, setProducts] = useState([]);
  const [heroVideoReady, setHeroVideoReady] = useState(false);

  useEffect(() => {
    let idleId;
    let timerId;
    const enableVideo = () => setHeroVideoReady(true);
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(enableVideo, { timeout: 600 });
    } else {
      timerId = window.setTimeout(enableVideo, 200);
    }
    return () => {
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadProducts = async (force = false) => {
      try {
        const catalog = await productService.getAllProducts({ force });
        if (!cancelled) setProducts(Array.isArray(catalog) ? catalog : []);
      } catch {
        // Keep current list on transient error
      }
    };
    loadProducts();
    const handleSync = () => loadProducts(true);
    window.addEventListener('drBharathiProductsUpdated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      cancelled = true;
      window.removeEventListener('drBharathiProductsUpdated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const bestSellerProducts = useMemo(() => {
    return (products || []).filter(p => Boolean(p.isBestSeller) && p.status !== 'Draft');
  }, [products]);

  const testimonials = [
    {
      name: "Lakshmi R.",
      city: "Tirunelveli",
      concern: "Chronic Skin Allergy",
      comment: "Dr. Bharathi is an excellent doctor. Her treatment is very effective and without any side effects. I feel much better now.",
      rating: 5
    },
    {
      name: "Siva Kumar",
      city: "Palayamkottai",
      concern: "Gastric & Digestive Care",
      comment: "Very good experience. She listens patiently and gives proper guidance. Best homeopathy clinic in Tirunelveli.",
      rating: 5
    },
    {
      name: "Priya M.",
      city: "Melapalayam",
      concern: "PCOD & Hormonal Care",
      comment: "Natural treatment with great results. Highly recommended for all age groups.",
      rating: 5
    },
    {
      name: "Rajesh K.",
      city: "Tirunelveli",
      concern: "Chronic Sinusitis",
      comment: "Remarkable relief for chronic sinusitis within weeks of starting constitutional homeopathy. Very caring doctor.",
      rating: 5
    },
    {
      name: "Ananya S.",
      city: "Tenkasi",
      concern: "Child Recurrent Cold",
      comment: "Safe medicines for kids with wonderful results for immunity and recurring cold. Grateful to Dr. Bharathi!",
      rating: 5
    },
    {
      name: "Mohammed Farooq",
      city: "Melapalayam",
      concern: "Kidney Wellness",
      comment: "Holistic treatment that really addresses the root cause of the issue. Truly professional and genuine clinic.",
      rating: 5
    },
    {
      name: "Kavitha Murugan",
      city: "Sankarankovil",
      concern: "Joint Pain & Arthritis",
      comment: "Suffered severe knee joint stiffness for over two years. Dr. Bharathi's constitutional remedy gave me pain-free movement without painkillers.",
      rating: 5
    },
    {
      name: "Karthik Narayanan",
      city: "Tirunelveli Town",
      concern: "Hair Fall & Dandruff",
      comment: "Excellent scalp care treatment. Hair fall reduced significantly within 45 days. Genuine homeopathic clinic with individualized care.",
      rating: 5
    },
    {
      name: "Dr. Meenakshi S.",
      city: "Madurai",
      concern: "Migraine & Stress",
      comment: "Being a healthcare professional, I appreciate Dr. Bharathi's clinical precision. My recurring migraines have reduced drastically.",
      rating: 5
    },
    {
      name: "Subramanian V.",
      city: "Tuticorin",
      concern: "Bronchial Wheezing",
      comment: "Great improvement in breathing allergy during winter seasons. Clean consultation, gentle medicines, and excellent follow-up support.",
      rating: 5
    },
    {
      name: "Divya Bharathi",
      city: "Tenkasi",
      concern: "Thyroid Care & Energy",
      comment: "Energy levels improved tremendously after regular treatment. Very compassionate doctor who explains the healing process clearly.",
      rating: 5
    },
    {
      name: "Arunachalam P.",
      city: "Vallam",
      concern: "Sciatica & Back Pain",
      comment: "Tried various treatments for lower back pain. Homeopathy at Dr. Bharathi Care gave permanent relief. Highly trustworthy doctor.",
      rating: 5
    }
  ];

  const blogCards = [
    {
      title: "Boost Your Immunity Naturally with Homeopathy",
      tag: "HEALTH TIPS",
      date: "20 May 2025",
      image: assets.p1
    },
    {
      title: "Homeopathy for Stress and Anxiety Relief",
      tag: "WELLNESS",
      date: "15 May 2025",
      image: assets.p2
    },
    {
      title: "Natural Care for Your Child's Healthy Growth",
      tag: "CHILD CARE",
      date: "10 May 2025",
      image: assets.p3
    },
    {
      title: "Homeopathy Treatment for Allergy and Sinusitis",
      tag: "ALLERGY",
      date: "05 May 2025",
      image: assets.p4
    }
  ];

  return (
    <div className="space-y-16 pb-12 w-full max-w-full overflow-x-hidden">

      {/* 1. Hero Section with Cinema Scrim and High-Contrast Typography */}
      <section className="relative min-h-[500px] sm:min-h-[520px] lg:min-h-[540px] flex items-center justify-center border-b border-slate-200 overflow-hidden pt-20 pb-14 sm:py-20 bg-[#0d2230]">

        {/* Background Video (deferred until idle so initial paint is instant) */}
        {heroVideoReady && assets.bgVideo1 && (
          <video
            src={assets.bgVideo1}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          />
        )}

        {/* Cinema Contrast Scrim Overlay for ultra-clear text & button visibility */}
        <div className="absolute inset-0 bg-black/55 sm:bg-black/45 backdrop-brightness-[0.9] pointer-events-none" />

        {/* High-Contrast Hero Typography directly over video */}
        <div className="max-w-3xl mx-auto px-6 sm:px-6 lg:px-8 relative z-10 text-center space-y-6 pt-10 sm:pt-0">

          <div className="space-y-3.5">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.2] sm:leading-[1.15] drop-shadow-[0_6px_24px_rgba(0,0,0,1)]">
              Natural Healing.<br />
              <span className="text-[#ff9d3b] font-serif italic font-extrabold drop-shadow-[0_6px_24px_rgba(0,0,0,1)]">
                Healthy Living.
              </span>
            </h1>

            <p className="text-sm sm:text-lg md:text-xl text-white font-extrabold max-w-xl mx-auto leading-relaxed pt-1 drop-shadow-[0_3px_14px_rgba(0,0,0,1)]">
              Safe, gentle and effective homeopathic solutions for you and your family.
            </p>
          </div>

          {/* Action CTA Buttons - Ultra High Contrast & Super Clear Sunset Gradient */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 pt-3 max-w-xs sm:max-w-none mx-auto">
            <Link
              to="/shop"
              className="btn-gradient-orange w-full sm:w-auto text-center"
            >
              <i className="fa-solid fa-cart-shopping text-sm" />
              <span>Shop Now</span>
            </Link>
            <Link
              to="/appointment"
              className="w-full sm:w-auto px-9 py-3.5 bg-white hover:bg-slate-100 text-[#0b1727] font-black text-xs sm:text-sm uppercase tracking-wider rounded-full shadow-[0_8px_25px_rgba(255,255,255,0.4)] hover:scale-105 transition-all duration-200 text-center border-2 border-white flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4 text-brandOrange-500" />
              <span>Book Appointment</span>
            </Link>
          </div>

        </div>

      </section>

      {/* 2. Five Trust Badges Card Strip with Ultra-Premium Glassmorphic Aesthetics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 shadow-[0_15px_45px_rgba(15,23,42,0.08)] p-3 sm:p-4 lg:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-0 lg:divide-x lg:divide-slate-100">

          {/* Badge 1: 100% Natural */}
          <div className="group flex items-center gap-3.5 p-3.5 rounded-2xl hover:bg-emerald-50/60 hover:shadow-xs transition-all duration-300 cursor-pointer lg:px-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/25 ring-4 ring-emerald-500/10 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
              <Leaf className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs sm:text-[13px] text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                100% Natural
              </h4>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
                Safe & gentle homeopathic care
              </p>
            </div>
          </div>

          {/* Badge 2: No Side Effects */}
          <div className="group flex items-center gap-3.5 p-3.5 rounded-2xl hover:bg-sky-50/60 hover:shadow-xs transition-all duration-300 cursor-pointer lg:px-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-[#0b344d] to-[#18587c] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#0b344d]/25 ring-4 ring-sky-500/10 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs sm:text-[13px] text-slate-900 group-hover:text-[#0b344d] transition-colors leading-snug">
                No Side Effects
              </h4>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
                Non-toxic & highly effective
              </p>
            </div>
          </div>

          {/* Badge 3: Expert Doctors */}
          <div className="group flex items-center gap-3.5 p-3.5 rounded-2xl hover:bg-purple-50/60 hover:shadow-xs transition-all duration-300 cursor-pointer lg:px-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-500/25 ring-4 ring-purple-500/10 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
              <UserCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs sm:text-[13px] text-slate-900 group-hover:text-purple-700 transition-colors leading-snug">
                Expert Doctors
              </h4>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
                Experienced specialists
              </p>
            </div>
          </div>

          {/* Badge 4: Fast & Safe Delivery */}
          <div className="group flex items-center gap-3.5 p-3.5 rounded-2xl hover:bg-amber-50/60 hover:shadow-xs transition-all duration-300 cursor-pointer lg:px-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 text-white flex items-center justify-center shrink-0 shadow-md shadow-orange-500/25 ring-4 ring-amber-500/10 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
              <Truck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs sm:text-[13px] text-slate-900 group-hover:text-orange-600 transition-colors leading-snug">
                Fast & Safe Delivery
              </h4>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
                On all orders above ₹999
              </p>
            </div>
          </div>

          {/* Badge 5: Secure Payments */}
          <div className="group flex items-center gap-3.5 p-3.5 rounded-2xl hover:bg-rose-50/60 hover:shadow-xs transition-all duration-300 cursor-pointer lg:px-4 col-span-1 sm:col-span-2 lg:col-span-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-500/25 ring-4 ring-rose-500/10 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
              <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-xs sm:text-[13px] text-slate-900 group-hover:text-rose-600 transition-colors leading-snug">
                Secure Payments
              </h4>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
                100% safe & encrypted
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Shop by Category Section with 3D Coverflow Carousel (Only displayed if Admin has created categories) */}
      {adminCategories && adminCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

          {/* Section Heading */}
          <SectionHeader title="Shop by Category" />

          {/* Dynamic 3D Coverflow Category Cards from Admin */}
          <CategoryCoverflowCarousel categories={adminCategories} />

          <div className="text-center pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#0b344d] to-[#18587c] hover:from-[#18587c] hover:to-[#0b344d] text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-[#0b344d]/20 hover:scale-105 transition-all duration-200"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </Link>
          </div>

        </section>
      )}

      {/* 4. Best Sellers Section (Only displayed when Admin has marked products as Best Seller) */}
      {bestSellerProducts && bestSellerProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

          <SectionHeader title="Best Sellers" />
          <div className="flex justify-end -mt-4 mb-2 pr-4 relative z-10">
            <Link
              to="/best-sellers"
              className="text-xs font-bold text-[#0b1727] hover:text-[#e05a1e] transition-colors flex items-center gap-1"
            >
              <span>View All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Grid Products */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 items-stretch">
            {bestSellerProducts.map((prod, idx) => (
              <ScrollReveal key={prod.id || prod._id || prod.sku} direction="up" delay={idx * 60} className="h-full">
                <ProductCard product={prod} />
              </ScrollReveal>
            ))}
          </div>

        </section>
      )}

      {/* 5. Three Promo Banners Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Banner 1: Flat 10% OFF */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#e0f2fe] to-[#bae6fd] border border-blue-100 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <Sparkles className="w-10 h-10 text-blue-500 mb-4 opacity-80 group-hover:scale-110 transition-transform" />
            <div className="space-y-3 z-10">
              <span className="inline-block px-3 py-1 bg-white/50 rounded-full text-[10px] font-black uppercase tracking-widest text-[#e05a1e]">
                Flat 10% OFF
              </span>
              <h3 className="text-2xl font-black text-[#0b1727] leading-tight">
                On All Medicines
              </h3>
            </div>
            <div className="pt-6 z-10 w-full">
              <Link
                to="/shop"
                className="btn-gradient-orange w-full sm:w-auto text-center"
              >
                Shop Now
              </Link>
            </div>
          </div>

          {/* Banner 2: Book Appointment */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#e8effe] to-[#d8e4fd] border border-indigo-100 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <Calendar className="w-10 h-10 text-indigo-500 mb-4 opacity-80 group-hover:scale-110 transition-transform" />
            <div className="space-y-3 z-10">
              <span className="inline-block px-3 py-1 bg-white/50 rounded-full text-[10px] font-black uppercase tracking-widest text-[#e05a1e]">
                Book Appointment
              </span>
              <h3 className="text-2xl font-black text-[#0b1727] leading-tight">
                Consult with<br />Dr. Bharathi
              </h3>
            </div>
            <div className="pt-6 z-10 w-full">
              <Link
                to="/appointment"
                className="btn-gradient-orange w-full sm:w-auto text-center"
              >
                Book Now
              </Link>
            </div>
          </div>

          {/* Banner 3: Combo Offers */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#e6f4f8] to-[#ccecf4] border border-cyan-100 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <Award className="w-10 h-10 text-cyan-600 mb-4 opacity-80 group-hover:scale-110 transition-transform" />
            <div className="space-y-3 z-10">
              <span className="inline-block px-3 py-1 bg-white/50 rounded-full text-[10px] font-black uppercase tracking-widest text-[#e05a1e]">
                Combo Offers
              </span>
              <h3 className="text-2xl font-black text-[#0b1727] leading-tight">
                Save More on<br />Healthier Choices
              </h3>
            </div>
            <div className="pt-6 z-10 w-full">
              <Link
                to="/shop"
                className="btn-gradient-orange w-full sm:w-auto text-center"
              >
                Explore Now
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 6. About Dr. Bharathi & Quick Consultation Box (Signature Editorial Card) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" duration={750}>
          <div className="relative bg-white/95 backdrop-blur-xl rounded-[2rem] border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_-20px_rgba(11,52,77,0.18)] overflow-hidden">
            {/* Top Brand Accent Bar */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#0b344d] via-brandOrange-500 to-amber-400" />

            {/* Soft Ambient Glows */}
            <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-amber-100/45 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-sky-100/45 blur-3xl" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
              {/* Left: Layered Doctor Portrait */}
              <div className="lg:col-span-4 relative mx-auto w-full max-w-xs lg:max-w-none">
                <div className="absolute -inset-2 rounded-[1.75rem] bg-gradient-to-br from-[#0b344d]/15 via-amber-400/20 to-brandOrange-500/20 -rotate-2 pointer-events-none" />
                <div className="relative rounded-3xl overflow-hidden aspect-[4/5] bg-slate-100 shadow-xl border-4 border-white">
                  <img
                    src={assets.bharathi}
                    alt="Dr. K. Lakshmi Bharathi - Qualified Homeopathic Doctor"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b1727]/85 via-[#0b1727]/35 to-transparent pointer-events-none" />

                  {/* Top-Right Experience Pill */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md shadow-md border border-amber-200/80 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-brandOrange-500" />
                    <span className="text-[10.5px] font-black text-[#0b1727]">10+ Yrs Exp</span>
                  </div>

                  {/* Bottom Name Overlay */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white">
                    <div>
                      <p className="text-xs font-black tracking-wide">Dr. K. Lakshmi Bharathi</p>
                      <p className="text-[10px] font-semibold text-amber-300">B.H.M.S. • Consultant Homoeopath</p>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shadow-md shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Middle: Editorial Bio & 2x2 Highlights */}
              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[10px] font-black text-brandOrange-600 uppercase tracking-widest">
                    <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                    About Dr. Bharathi
                  </span>
                  <h3 className="text-2xl sm:text-[26px] font-extrabold text-[#0b1727] tracking-tight leading-snug">
                    Personalized Care for a Healthier Tomorrow
                  </h3>
                </div>

                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  Dr. Bharathi is a dedicated homeopathic practitioner with over 10 years of experience in treating acute and chronic conditions naturally—delivering safe, root-cause healing for every family.
                </p>

                {/* 2x2 Credential Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-sky-100 text-[#0b344d] flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
                      B.H.M.S. Qualified Doctor
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-orange-100 text-brandOrange-600 flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
                      All Age Groups Care
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Leaf className="w-4 h-4" />
                    </div>
                    <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
                      Personalized Holistic Care
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                      <Heart className="w-4 h-4" />
                    </div>
                    <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
                      Patient-Centric Approach
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-black text-[#0b344d] bg-sky-50 hover:bg-[#0b344d] hover:text-white border border-sky-200 transition-all"
                  >
                    <span>Know More About Us</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <img
                    src={assets.doctorSignature}
                    alt="Dr. K. Lakshmi Bharathi Signature"
                    className="h-8 object-contain opacity-90"
                  />
                </div>
              </div>

              {/* Right: Premium Gradient Consultation Card */}
              <div className="lg:col-span-3 relative bg-gradient-to-br from-[#0b344d] via-[#13496b] to-[#0c2d42] text-white p-6 rounded-3xl shadow-xl border border-white/10 overflow-hidden flex flex-col justify-between gap-4 text-center">
                <div className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-amber-400/15 blur-2xl" />

                <div className="relative z-10 space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brandOrange-500 to-amber-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-orange-500/30">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-extrabold leading-snug">
                    Take the First Step Towards Better Health
                  </h4>
                  <p className="text-[11.5px] text-sky-100/80 leading-relaxed">
                    Book your consultation today for gentle, lasting natural recovery.
                  </p>
                </div>

                <div className="relative z-10 space-y-2 text-left text-xs text-sky-50 bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/10">
                  <p className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Easy Online Booking</span>
                  </p>
                  <p className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Flexible Clinic Timings</span>
                  </p>
                  <p className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Trusted by Thousands</span>
                  </p>
                </div>

                <Link
                  to="/appointment"
                  className="relative z-10 btn-gradient-orange w-full py-3 rounded-2xl text-xs font-black shadow-lg shadow-orange-500/30 inline-flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Appointment</span>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 7. Inside Our Clinic & Care Gallery */}
      <ClinicGallerySection />

      {/* 8. Patient Google Reviews Screenshot Carousel */}
      <GoogleReviewsCarousel />

    </div>
  );
};
