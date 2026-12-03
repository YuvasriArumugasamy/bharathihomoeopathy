import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  MessageCircle,
  Leaf,
  ShieldCheck,
  UserCheck,
  Truck,
  CreditCard,
  ChevronRight,
  Tag
} from 'lucide-react';
import { assets } from '../assets';
import { SectionHeader } from '../components/common/SectionHeader';
import { ScrollReveal } from '../components/common/ScrollReveal';
import CustomPhoneInput from '../components/common/CustomPhoneInput';
import { useToast } from '../context/ToastContext';
import { enquiryService } from '../services/enquiryService';
import { CLINIC_GOOGLE_MAPS_URL } from '../data/adminSettingsData';

export const Contact = () => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.message) {
      showToast('Please fill in required fields', 'warning');
      return;
    }
    try {
      await enquiryService.submitEnquiry(formData);
      setSubmitted(true);
      showToast('Your message has been sent to Dr. Bharathi’s clinic desk!', 'success');
    } catch (err) {
      showToast('Failed to submit message: ' + err.message, 'error');
    }
  };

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

      {/* 2. Main 2-Column Contact Info + Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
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

          {/* Right: Enquiry Form Card */}
          <ScrollReveal direction="right" className="lg:col-span-7">
            <div className="bg-white/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-[0_15px_45px_rgba(15,23,42,0.08)] relative">
            {/* Top Accent Gradient Line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brandOrange-500 via-amber-400 to-[#0b344d] rounded-t-3xl" />

            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4.5 text-xs">
                
                {/* Header Title */}
                <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100 mb-2">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#0b344d] to-[#18587c] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#0b344d]/25 ring-4 ring-sky-500/10">
                    <Send className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      Send Us a Message
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Our clinic desk will reply within 24 hours
                    </p>
                  </div>
                </div>

                {/* Name & Phone Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Your Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative group/input">
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-orange-50 border border-orange-200/60 text-brandOrange-600 flex items-center justify-center pointer-events-none group-focus-within/input:bg-[#f97316] group-focus-within/input:text-white group-focus-within/input:border-[#f97316] transition-all duration-200 shadow-2xs">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200/90 rounded-2xl focus:outline-none focus:border-brandOrange-500 focus:ring-4 focus:ring-brandOrange-500/10 transition-all duration-300 text-xs sm:text-[13px] text-slate-900 font-bold placeholder-slate-400 shadow-2xs hover:border-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <CustomPhoneInput
                      country="in"
                      value={formData.phone}
                      onChange={(phone) => setFormData({ ...formData, phone })}
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>
                </div>

                {/* Email & Subject Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <div className="relative group/input">
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-purple-50 border border-purple-200/60 text-purple-600 flex items-center justify-center pointer-events-none group-focus-within/input:bg-purple-600 group-focus-within/input:text-white group-focus-within/input:border-purple-600 transition-all duration-200 shadow-2xs">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200/90 rounded-2xl focus:outline-none focus:border-brandOrange-500 focus:ring-4 focus:ring-brandOrange-500/10 transition-all duration-300 text-xs sm:text-[13px] text-slate-900 font-bold placeholder-slate-400 shadow-2xs hover:border-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-slate-900 uppercase tracking-wider mb-1.5">
                      Subject
                    </label>
                    <div className="relative group/input">
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-teal-50 border border-teal-200/60 text-teal-600 flex items-center justify-center pointer-events-none group-focus-within/input:bg-teal-500 group-focus-within/input:text-white group-focus-within/input:border-teal-500 transition-all duration-200 shadow-2xs">
                        <Tag className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. Remedy Consultation"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200/90 rounded-2xl focus:outline-none focus:border-brandOrange-500 focus:ring-4 focus:ring-brandOrange-500/10 transition-all duration-300 text-xs sm:text-[13px] text-slate-900 font-bold placeholder-slate-400 shadow-2xs hover:border-slate-300"
                      />
                    </div>
                  </div>
                </div>

                {/* Message Textarea */}
                <div>
                  <label className="block text-[11px] font-black text-slate-900 uppercase tracking-wider mb-1.5">
                    Your Message <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group/input">
                    <textarea
                      rows={4}
                      required
                      placeholder="How can Dr. Bharathi’s care team help you?"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full p-4 bg-white border border-slate-200/90 rounded-2xl focus:outline-none focus:border-brandOrange-500 focus:ring-4 focus:ring-brandOrange-500/10 transition-all duration-300 text-xs sm:text-[13px] text-slate-900 font-bold placeholder-slate-400 shadow-2xs hover:border-slate-300"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="btn-gradient-orange w-full sm:w-auto shadow-lg shadow-orange-500/30 hover:scale-105 transition-transform duration-200 px-8 py-3.5 rounded-2xl"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-10 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-navy-950">Message Sent!</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Thank you for contacting Dr. Bharathi’s Homeo Care. Our clinic desk will reply within 24 hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-bold text-brandOrange-600 hover:underline"
                >
                  Send Another Message
                </button>
              </div>
            )}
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
