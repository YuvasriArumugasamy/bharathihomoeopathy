import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  ShieldCheck, 
  Heart, 
  Sparkles, 
  Clock, 
  Award, 
  Users, 
  Smile, 
  Leaf, 
  DollarSign, 
  Calendar,
  Layers,
  Activity,
  Check,
  FileText,
  UserCheck,
  Trophy,
  Pill,
  SmilePlus,
  ChevronRight,
  Landmark,
  BadgeCheck
} from 'lucide-react';
import { assets } from '../assets';
import animoCoverRingMp4 from '../assets/animo-cover-ring-vertical-960p.mp4';
import { SectionHeader } from '../components/common/SectionHeader';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { ClinicGallerySection } from '../components/common/ClinicGallerySection';

export const About = () => {
  const whyChooseUs = [
    {
      title: "Natural & Safe",
      desc: "Treatments with natural remedies with no harmful side effects.",
      icon: <Leaf className="w-6 h-6 text-emerald-600" />,
      bg: "bg-emerald-50"
    },
    {
      title: "Expert Care",
      desc: "Expertise in treating all age groups with personalized care.",
      icon: <UserCheck className="w-6 h-6 text-sky-600" />,
      bg: "bg-sky-50"
    },
    {
      title: "Holistic Approach",
      desc: "Focus on the root cause for long-lasting relief and wellness.",
      icon: <FileText className="w-6 h-6 text-indigo-600" />,
      bg: "bg-indigo-50"
    },
    {
      title: "Time & Attention",
      desc: "We listen, understand and provide the best possible solutions.",
      icon: <Clock className="w-6 h-6 text-amber-600" />,
      bg: "bg-amber-50"
    },
    {
      title: "Affordable Care",
      desc: "Quality homeopathic treatment at an affordable cost.",
      icon: <DollarSign className="w-6 h-6 text-teal-600" />,
      bg: "bg-teal-50"
    },
    {
      title: "Trusted & Reliable",
      desc: "Thousands of patients trust us for their better health.",
      icon: <ShieldCheck className="w-6 h-6 text-blue-600" />,
      bg: "bg-blue-50"
    }
  ];

  const certifications = [
    {
      name: "National Commission for Homeopathy",
      tag: "Statutory",
      subtitle: "Recognized Regulatory Standards",
      icon: Landmark,
      ringGradient: "from-[#0b344d] to-[#1e5c84]",
      topBar: "from-[#0b344d] via-[#18587c] to-amber-500",
      tagClass: "bg-sky-50 text-[#0b344d] border-sky-200/80"
    },
    {
      name: "The Homeopathic Medical Association of India",
      tag: "National",
      subtitle: "Registered Medical Member",
      icon: Award,
      ringGradient: "from-amber-500 to-orange-600",
      topBar: "from-amber-500 via-orange-500 to-rose-500",
      tagClass: "bg-amber-50 text-amber-700 border-amber-200/80"
    },
    {
      name: "Tamil Nadu Homeopathic Medical Association",
      tag: "State",
      subtitle: "Active State Chapter Member",
      icon: Leaf,
      ringGradient: "from-emerald-600 to-teal-600",
      topBar: "from-emerald-500 via-teal-500 to-[#0b344d]",
      tagClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80"
    },
    {
      name: "Homeopathy For All, Health For All",
      tag: "Mission",
      subtitle: "Accessible Natural Healing",
      icon: Heart,
      ringGradient: "from-rose-500 to-amber-500",
      topBar: "from-rose-500 via-amber-500 to-emerald-500",
      tagClass: "bg-rose-50 text-rose-700 border-rose-200/80"
    },
    {
      name: "Quality Care You Can Trust",
      tag: "Standard",
      subtitle: "Verified Dispensary & Ethics",
      icon: ShieldCheck,
      ringGradient: "from-teal-600 to-[#0b344d]",
      topBar: "from-teal-500 via-[#0b344d] to-amber-500",
      tagClass: "bg-teal-50 text-teal-800 border-teal-200/80"
    }
  ];

  const videoContainerRef = useRef(null);
  const [loadVideo, setLoadVideo] = useState(false);

  useEffect(() => {
    if (!videoContainerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0] && entries[0].isIntersecting) {
          setLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    observer.observe(videoContainerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-16 pb-12 w-full max-w-full overflow-x-hidden">
      
      {/* 1. Hero Banner with Herbal Remedy Background Image */}
      <section className="relative bg-slate-900 text-white py-10 sm:py-20 lg:py-24 pb-14 sm:pb-20 overflow-hidden border-b border-white/10 min-h-[340px] sm:min-h-[420px] flex items-center">
        
        {/* Background Image: Screenshot 2026-09-02 100844.png */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src={assets.aboutBg}
            alt="Natural Homeopathy Remedies Background"
            className="w-full h-full object-cover object-center opacity-100"
          />
          {/* Contrast Scrim Overlay for ultra-clear readability on mobile */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b1727]/95 via-[#0f3e5c]/85 to-black/70 backdrop-brightness-[0.9]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <ScrollReveal direction="left" duration={850} className="max-w-2xl space-y-3 sm:space-y-4">
            
            {/* Breadcrumb Pill */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs text-sky-100 font-semibold shadow-sm">
              <Link to="/" className="hover:text-amber-300 transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/60" />
              <span className="text-amber-300 font-bold">About Us</span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
              About <span className="text-[#fb923c] font-serif italic inline-block transition-transform duration-300 hover:scale-110">Us</span>
            </h1>

            {/* Description */}
            <p className="text-xs sm:text-base text-white/95 font-bold leading-relaxed max-w-xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              Dedicated to your health, healing, and well-being through the power of authentic constitutional homeopathy.
            </p>

            {/* Action Badges Strip - Compact horizontal layout on mobile */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1 sm:pt-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-black/50 backdrop-blur-md rounded-xl border border-white/20 text-[11px] sm:text-xs font-bold text-white shadow-md hover:border-emerald-400/50 transition-colors">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
                <span>100,000+ Happy Clients</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-black/50 backdrop-blur-md rounded-xl border border-white/20 text-[11px] sm:text-xs font-bold text-white shadow-md hover:border-amber-400/50 transition-colors">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
                <span>75,000+ Successful Cases</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-black/50 backdrop-blur-md rounded-xl border border-white/20 text-[11px] sm:text-xs font-bold text-white shadow-md hover:border-sky-400/50 transition-colors">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 shrink-0" />
                <span>100% Pure Homeopathy</span>
              </div>
            </div>

            {/* CTA Buttons - Solid high-contrast colors on mobile */}
            <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4">
              <Link
                to="/appointment"
                className="btn-gradient-orange w-full sm:w-auto text-center"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </Link>
              <Link
                to="/shop"
                className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-100 text-[#0b1727] font-black text-xs uppercase tracking-wider rounded-full shadow-xl hover:scale-105 transition-all text-center border-2 border-white flex items-center justify-center gap-2"
              >
                Explore Shop
              </Link>
            </div>

          </ScrollReveal>
        </div>

      </section>

      {/* 2. Welcome to Dr. Bharathi's Homeo Care */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 p-6 sm:p-10 lg:p-12 shadow-[0_15px_45px_rgba(15,23,42,0.08)] relative overflow-hidden">
          {/* Top Accent Gradient Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brandOrange-500 via-amber-400 to-[#0b344d]" />
          
          {/* Animated Video Showcase Card with Lazy Loading */}
          <div ref={videoContainerRef} className="lg:col-span-5 rounded-3xl overflow-hidden aspect-[4/5] bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 shadow-2xl border-2 border-white ring-4 ring-slate-100 relative group flex items-center justify-center">
            {loadVideo ? (
              <video
                src={animoCoverRingMp4}
                autoPlay
                loop
                muted
                playsInline
                preload="none"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white/80 animate-pulse">
                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                  <Sparkles className="w-8 h-8 text-amber-300" />
                </div>
                <h4 className="text-lg font-bold text-white mb-1">Dr. Bharathi's Clinic</h4>
                <p className="text-xs text-amber-200/80 font-medium">Holistic Healing & Natural Wellness</p>
              </div>
            )}
          </div>

          {/* Right Column Details */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/60 text-[#e05a1e] text-[10px] font-black uppercase tracking-widest">
                <Sparkles className="w-3 h-3 text-[#e05a1e]" />
                <span>WELCOME TO</span>
              </span>
              
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-snug">
                Dr. Bharathi’s <span className="bg-gradient-to-r from-[#ff4e50] via-[#f97316] to-[#f9d423] bg-clip-text text-transparent">Homeo Care</span>
              </h2>
            </div>

            {/* Description Glass Box */}
            <div className="bg-slate-50/80 p-4 sm:p-5 rounded-2xl border border-slate-200/80 space-y-2.5">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                At Dr. Bharathi’s Homeo Care, we believe in the power of natural healing. Our mission is to provide safe, effective and personalized homeopathic treatment for you and your family.
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                With years of experience in treating acute and chronic disorders, Dr. Bharathi is committed to helping you achieve optimal health and a better quality of life through holistic care.
              </p>
            </div>

            {/* 3 Feature Micro-Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              {/* Card 1 */}
              <div className="bg-gradient-to-br from-orange-50/80 to-amber-50/40 p-3.5 rounded-2xl border border-orange-200/60 flex items-center gap-3 shadow-2xs hover:shadow-md transition-all">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff4e50] to-[#f97316] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <UserCheck className="w-4.5 h-4.5" />
                </div>
                <span className="text-xs font-black text-slate-900 leading-tight">Experienced Homeopathic Doctor</span>
              </div>

              {/* Card 2 */}
              <div className="bg-gradient-to-br from-sky-50/80 to-blue-50/40 p-3.5 rounded-2xl border border-sky-200/60 flex items-center gap-3 shadow-2xs hover:shadow-md transition-all">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Users className="w-4.5 h-4.5" />
                </div>
                <span className="text-xs font-black text-slate-900 leading-tight">Personalized Treatments</span>
              </div>

              {/* Card 3 */}
              <div className="bg-gradient-to-br from-emerald-50/80 to-teal-50/40 p-3.5 rounded-2xl border border-emerald-200/60 flex items-center gap-3 shadow-2xs hover:shadow-md transition-all">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Leaf className="w-4.5 h-4.5" />
                </div>
                <span className="text-xs font-black text-slate-900 leading-tight">Holistic & Natural Healing</span>
              </div>
            </div>

            {/* CTA Action */}
            <div className="pt-2">
              <Link
                to="/appointment"
                className="btn-gradient-orange inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">BOOK YOUR CONSULTATION</span>
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 4. Live Counter Metrics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#236888] text-white rounded-3xl p-8 sm:p-10 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center shadow-xl">
          
          <div className="flex flex-col items-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#d9f99d] flex items-center justify-center text-[#14532d] mb-1 shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-2xl sm:text-4xl font-extrabold text-white">100,000+</span>
            <p className="text-xs text-slate-200 font-semibold">Happy Clients</p>
          </div>

          <div className="flex flex-col items-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#d9f99d] flex items-center justify-center text-[#14532d] mb-1 shadow-sm">
              <Award className="w-6 h-6" />
            </div>
            <span className="text-2xl sm:text-4xl font-extrabold text-white">75,000+</span>
            <p className="text-xs text-slate-200 font-semibold">Successful Cases</p>
          </div>

          <div className="flex flex-col items-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white mb-1">
              <Pill className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-2xl sm:text-4xl font-extrabold text-white">200+</span>
            <p className="text-xs text-slate-200 font-semibold">Homeopathic Medicines</p>
          </div>

          <div className="flex flex-col items-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white mb-1">
              <Trophy className="w-6 h-6 text-yellow-400" />
            </div>
            <span className="text-2xl sm:text-4xl font-extrabold text-white">100%</span>
            <p className="text-xs text-slate-200 font-semibold">Natural & Safe Treatment</p>
          </div>

        </div>
      </section>

      {/* 5. Why Choose Dr. Bharathi's Homeo Care? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <SectionHeader title="Why Choose Dr. Bharathi’s Homeo Care?" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {whyChooseUs.map((card, i) => {
            const cardGradients = [
              'from-emerald-500 to-teal-400 shadow-emerald-500/25 ring-emerald-500/10',
              'from-[#0b344d] to-[#18587c] shadow-[#0b344d]/25 ring-sky-500/10',
              'from-purple-600 to-indigo-500 shadow-purple-500/25 ring-purple-500/10',
              'from-orange-500 to-amber-400 shadow-orange-500/25 ring-amber-500/10',
              'from-teal-500 to-emerald-400 shadow-teal-500/25 ring-teal-500/10',
              'from-blue-600 to-sky-500 shadow-blue-500/25 ring-blue-500/10'
            ];
            const gradientClass = cardGradients[i % cardGradients.length];

            return (
              <div 
                key={i} 
                className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-[0_10px_35px_rgba(15,23,42,0.06)] hover:shadow-2xl hover:shadow-orange-500/10 hover:-translate-y-1.5 hover:border-brandOrange-400/60 transition-all duration-300 group relative overflow-hidden flex flex-col justify-between"
              >
                {/* Top Accent Gradient Line on Hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brandOrange-500 via-amber-400 to-[#0b344d] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div>
                  {/* Icon Pod */}
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${gradientClass} text-white flex items-center justify-center shadow-md ring-4 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 mb-4`}>
                    {React.cloneElement(card.icon, { className: "w-6 h-6 text-white" })}
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-brandOrange-600 transition-colors leading-tight mb-2">
                    {card.title}
                  </h3>

                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </section>

      {/* 6. Meet Dr. Bharathi Section (Editorial Profile Card) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" duration={750}>
          <div className="relative bg-white/95 backdrop-blur-xl rounded-[2rem] border border-slate-200/90 p-6 sm:p-10 lg:p-12 shadow-[0_20px_50px_-20px_rgba(11,52,77,0.18)] overflow-hidden">
            {/* Top Brand Accent Bar */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#0b344d] via-brandOrange-500 to-amber-400" />

            {/* Soft Ambient Glows */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-100/50 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-100/50 blur-3xl" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Layered Doctor Portrait */}
              <div className="lg:col-span-5 relative mx-auto w-full max-w-sm lg:max-w-none">
                {/* Decorative Offset Frame */}
                <div className="absolute -inset-2 rounded-[1.75rem] bg-gradient-to-br from-[#0b344d]/15 via-amber-400/20 to-brandOrange-500/20 -rotate-2 pointer-events-none" />

                <div className="relative rounded-3xl overflow-hidden aspect-[4/5] bg-slate-100 shadow-xl border-4 border-white">
                  <img
                    src={assets.bharathi}
                    alt="Dr. K. Lakshmi Bharathi - Qualified Homeopathic Doctor"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0b1727]/85 via-[#0b1727]/35 to-transparent pointer-events-none" />

                  {/* Top-Right Experience Pill */}
                  <div className="absolute top-3.5 right-3.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-md border border-amber-200/80 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-brandOrange-500" />
                    <span className="text-[11px] font-black text-[#0b1727]">10+ Yrs Exp</span>
                  </div>

                  {/* Bottom-Left Credential Overlay */}
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white">
                    <div>
                      <p className="text-xs font-black tracking-wide">Dr. K. Lakshmi Bharathi</p>
                      <p className="text-[10.5px] font-semibold text-amber-300">B.H.M.S. • Consultant Homoeopath</p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shadow-md shrink-0">
                      <BadgeCheck className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Editorial Bio & Highlights */}
              <div className="lg:col-span-7 space-y-5">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[10.5px] font-black text-brandOrange-600 uppercase tracking-widest">
                    <Sparkles className="w-3.5 h-3.5" />
                    Lead Consultant Homoeopath
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0b1727] tracking-tight leading-tight">
                    Meet Dr. K. Lakshmi Bharathi
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold italic text-[#0b344d]/80 border-l-3 border-brandOrange-500 pl-3">
                    &ldquo;Gentle, root-cause homeopathic healing tailored for every individual and family.&rdquo;
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Dr. Bharathi is a dedicated homeopathic practitioner with over 10 years of clinical experience in treating acute and chronic conditions naturally, focusing on safe, personalized care for lasting wellness.
                </p>

                {/* 2x2 Highlight Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-sky-100 text-[#0b344d] flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">B.H.M.S. Qualified</p>
                      <p className="text-[11px] text-slate-500">Bachelor of Homeopathic Medicine &amp; Surgery</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-orange-100 text-brandOrange-600 flex items-center justify-center shrink-0">
                      <Heart className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">Specialized Care</p>
                      <p className="text-[11px] text-slate-500">Women&apos;s Health, Child Care, Skin, Allergy &amp; Stress</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Leaf className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">Holistic Approach</p>
                      <p className="text-[11px] text-slate-500">Constitutional &amp; patient-centric remedies</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
                    <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">All Age Groups</p>
                      <p className="text-[11px] text-slate-500">Safe, gentle care from infants to seniors</p>
                    </div>
                  </div>
                </div>

                {/* CTA + Doctor Signature Row */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to="/appointment"
                      className="btn-gradient-orange inline-flex items-center gap-2 shadow-lg shadow-orange-500/25"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book Appointment</span>
                    </Link>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold text-[#0b344d] bg-sky-50 hover:bg-sky-100 border border-sky-200/80 transition-colors"
                    >
                      <span>Contact Clinic</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="text-right">
                    <img
                      src={assets.doctorSignature}
                      alt="Dr. K. Lakshmi Bharathi Signature"
                      className="h-9 object-contain ml-auto"
                    />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Dr. K. Lakshmi Bharathi, B.H.M.S.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 7. Inside Our Clinic & Care Gallery */}
      <ClinicGallerySection />

      {/* 8. Certifications & Member Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          title="Certifications & Member"
          subtitle="Accredited credentials, medical associations & clinical quality standards"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {certifications.map((cert, idx) => {
            const IconComponent = cert.icon;
            return (
              <ScrollReveal
                key={idx}
                direction="up"
                delay={idx * 70}
                duration={650}
                className="h-full"
              >
                <div className="group relative h-full bg-white/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 p-5 pt-6 shadow-[0_8px_28px_-12px_rgba(11,52,77,0.14)] hover:shadow-[0_18px_40px_-14px_rgba(11,52,77,0.28)] hover:-translate-y-1.5 hover:border-amber-400/70 transition-all duration-300 overflow-hidden flex flex-col items-center text-center justify-between gap-3.5">
                  {/* Top Accent Ribbon */}
                  <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${cert.topBar}`} />

                  {/* Subtle Corner Seal Watermark */}
                  <div className="pointer-events-none absolute -bottom-5 -right-5 w-20 h-20 rounded-full border-2 border-dashed border-slate-200/70 opacity-60 group-hover:rotate-45 transition-transform duration-700" />

                  {/* Top Tag Pill */}
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-widest border ${cert.tagClass}`}>
                    <BadgeCheck className="w-3 h-3" />
                    {cert.tag}
                  </span>

                  {/* Layered Crest Seal Emblem */}
                  <div className="relative flex items-center justify-center my-0.5">
                    <div className="w-[70px] h-[70px] rounded-full border border-dashed border-amber-400/60 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                      <div className={`w-14 h-14 rounded-2xl rotate-3 group-hover:rotate-0 bg-gradient-to-br ${cert.ringGradient} text-white flex items-center justify-center shadow-lg transition-transform duration-300`}>
                        <IconComponent className="w-6 h-6 -rotate-3 group-hover:rotate-0 transition-transform duration-300" />
                      </div>
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="space-y-1 relative z-10">
                    <h4 className="text-xs sm:text-[12.5px] font-black text-[#0b1727] tracking-tight leading-snug uppercase">
                      {cert.name}
                    </h4>
                    <p className="text-[11px] font-medium text-slate-500 leading-snug">
                      {cert.subtitle}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

    </div>
  );
};
