import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Navigation,
  MessageCircle,
  Leaf,
  ShieldCheck,
  UserCheck,
  Truck,
  CreditCard
} from 'lucide-react';
import { assets } from '../assets';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { CLINIC_GOOGLE_MAPS_URL, CLINIC_GOOGLE_MAPS_EMBED_URL } from '../data/adminSettingsData';

export const Contact = () => {

  return (
    <div className="space-y-12 pb-12 w-full max-w-full overflow-x-hidden">
      
      {/* 1. Contact Hero Banner with Offers Background Image */}
      <section className="relative overflow-hidden min-h-[220px] sm:min-h-[360px] md:min-h-[420px] lg:min-h-[480px] flex items-center justify-center bg-[#f7f4ee] border-b border-slate-200/60 shadow-xs">
        {/* Crystal Clear Background Image with Full Landscape Visibility */}
        <div className="absolute inset-0 z-0">
          <img
            src={assets.offersBg}
            alt="Dr. Bharathi Homeopathy Contact & Support"
            className="w-full h-full object-cover object-center"
            style={{ imageRendering: '-webkit-optimize-contrast' }}
          />
        </div>

        {/* Content Box placed in the exact center with proportional typography */}
        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full py-3 sm:py-8 lg:py-12 flex justify-center text-center">
          <ScrollReveal direction="up" className="w-full max-w-md sm:max-w-lg lg:max-w-xl space-y-1 sm:space-y-2.5 flex flex-col items-center text-center">
            {/* Breadcrumb Tag */}
            <nav className="flex items-center justify-center gap-1.5 text-[9px] sm:text-xs font-bold text-slate-700 bg-white/75 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-amber-200/40">
              <Link to="/" className="hover:text-[#e05a1e] transition-colors">Home</Link>
              <span>&gt;</span>
              <span className="text-[#e05a1e] font-extrabold">Contact Us</span>
            </nav>

            {/* Main Title */}
            <h1 className="text-lg sm:text-3xl lg:text-5xl font-black text-navy-950 tracking-tight leading-tight text-center drop-shadow-xs">
              Contact <span className="text-[#e05a1e] font-serif italic inline-block transition-transform duration-300 hover:scale-110">Us</span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-[10px] sm:text-sm md:text-base font-bold text-navy-950 text-center leading-tight">
              We're Here to Help & Guide You
            </p>
            
            {/* Description */}
            <p className="hidden sm:block text-xs sm:text-sm text-slate-700 font-semibold leading-relaxed text-center max-w-sm sm:max-w-md">
              We are here to answer your questions regarding clinic appointments, homeopathic dilutions, prescription refills, and courier delivery.
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2.5 pt-0.5 sm:pt-1 text-[8px] sm:text-xs font-bold text-navy-950">
              <span className="flex items-center gap-1 bg-white/85 backdrop-blur-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-amber-200/60 shadow-2xs">
                <Phone className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-[#e05a1e] shrink-0" />
                <span>Call & WhatsApp</span>
              </span>
              <span className="flex items-center gap-1 bg-white/85 backdrop-blur-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-amber-200/60 shadow-2xs">
                <Clock className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-[#e05a1e] shrink-0" />
                <span>Mon - Sat Support</span>
              </span>
              <span className="flex items-center gap-1 bg-white/85 backdrop-blur-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-amber-200/60 shadow-2xs">
                <ShieldCheck className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-[#e05a1e] shrink-0" />
                <span>Verified Clinic</span>
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 2. Main 2-Column Contact Info + Clinic Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left: Contact Info Cards */}
          <ScrollReveal direction="left" className="lg:col-span-5 space-y-4">
            
            {/* Address Card */}
            <a
              href={CLINIC_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Open Bharathi Homeopathy Clinic in Google Maps"
              className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-start gap-4 relative overflow-hidden group cursor-pointer"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 text-white flex items-center justify-center shrink-0 shadow-md shadow-orange-500/25 ring-4 ring-orange-500/10 group-hover:scale-110 transition-transform duration-200 mt-0.5">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider group-hover:text-brandOrange-600 transition-colors">Clinic Address</h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed group-hover:text-slate-700 transition-colors">
                  Municipality complex, 143, Nethaji Rd, Melapalayam, Tirunelveli, Tamil Nadu 627005
                </p>
              </div>
            </a>

            {/* Phone & WhatsApp Card */}
            <div className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-start gap-4 relative overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0b344d] to-[#18587c] opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#0b344d] to-[#18587c] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#0b344d]/25 ring-4 ring-sky-500/10 group-hover:scale-110 transition-transform duration-200 mt-0.5">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Phone & WhatsApp</h4>
                <a href="tel:+919025854711" className="text-xs text-slate-900 font-extrabold hover:text-brandOrange-600 block transition-colors">+91 90258 54711</a>
                <a
                  href="https://wa.me/919025854711"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold hover:underline mt-0.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp (+91 90258 54711)</span>
                </a>
              </div>
            </div>

            {/* Email Card */}
            <a
              href="mailto:bharathihomoeopathy246@gmail.com"
              title="Email bharathihomoeopathy246@gmail.com"
              className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-start gap-4 relative overflow-hidden group cursor-pointer"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-500/25 ring-4 ring-purple-500/10 group-hover:scale-110 transition-transform duration-200 mt-0.5">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider group-hover:text-brandOrange-600 transition-colors">Email Enquiries</h4>
                <span className="text-xs text-slate-600 group-hover:text-brandOrange-600 font-medium transition-colors break-all block">bharathihomoeopathy246@gmail.com</span>
              </div>
            </a>

            {/* Consultation Hours Card */}
            <Link
              to="/appointment"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              title="Book an appointment during clinic hours"
              className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-start gap-4 relative overflow-hidden group cursor-pointer"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/25 ring-4 ring-emerald-500/10 group-hover:scale-110 transition-transform duration-200 mt-0.5">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider group-hover:text-emerald-700 transition-colors">Consultation Hours</h4>
                <p className="text-xs text-slate-600 font-semibold">Mon - Sat: 9:30 AM – 1:30 PM, 5:30 PM – 9:30 PM</p>
                <p className="text-xs text-rose-500 font-extrabold">Sunday: Closed</p>
              </div>
            </Link>

          </ScrollReveal>

          {/* Right: Clinic Location Map Card */}
          <ScrollReveal direction="right" className="lg:col-span-7 flex">
            <div className="bg-white/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-[0_15px_45px_rgba(15,23,42,0.08)] relative w-full flex flex-col overflow-hidden">
              {/* Top Accent Gradient Line */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brandOrange-500 via-amber-400 to-[#0b344d] rounded-t-3xl" />

              {/* Header Title */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100 mb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#0b344d] to-[#18587c] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#0b344d]/25 ring-4 ring-sky-500/10">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      Find Our Clinic
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Bharathi Homeopathy Clinic, Melapalayam, Tirunelveli
                    </p>
                  </div>
                </div>

                <a
                  href={CLINIC_GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gradient-orange text-xs shadow-md shadow-orange-500/25 hover:scale-105 transition-transform duration-200 px-4 py-2.5 rounded-2xl inline-flex items-center justify-center gap-2 shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                </a>
              </div>

              {/* Embedded Google Map (Clickable) */}
              <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[420px] rounded-2xl overflow-hidden border border-slate-200/80 shadow-inner bg-slate-100 group/map">
                <iframe
                  title="Bharathi Homeopathy Clinic Location Map"
                  src={CLINIC_GOOGLE_MAPS_EMBED_URL}
                  width="100%"
                  height="100%"
                  className="absolute inset-0 w-full h-full block border-0 pointer-events-none"
                  style={{ border: 0, width: '100%', height: '100%' }}
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  tabIndex={-1}
                />
                <a
                  href={CLINIC_GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open Bharathi Homeopathy Clinic in Google Maps"
                  aria-label="Open Bharathi Homeopathy Clinic in Google Maps"
                  className="absolute inset-0 z-10 cursor-pointer flex items-end justify-center pb-4 bg-slate-900/0 group-hover/map:bg-slate-900/10 transition-colors duration-300"
                >
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md text-xs font-extrabold text-slate-900 shadow-lg border border-slate-200/80 opacity-90 group-hover/map:opacity-100 group-hover/map:scale-105 group-hover/map:text-brandOrange-600 transition-all duration-200">
                    <MapPin className="w-3.5 h-3.5 text-brandOrange-600" />
                    <span>Click to Open in Google Maps</span>
                  </span>
                </a>
              </div>
            </div>
          </ScrollReveal>

        </div>
      </section>

      {/* 3. Five Trust Badges Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

    </div>
  );
};
