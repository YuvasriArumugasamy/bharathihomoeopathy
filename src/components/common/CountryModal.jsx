import React, { useState, useEffect, useRef } from 'react';
import { X, Globe2, ChevronDown, Check, ArrowRight, ShieldCheck, Sparkles, MapPin, Search } from 'lucide-react';
import modalBg from '../../assets/images/country-modal-bg.webp';
import { countries } from '../../data/countries';

export const CountryModal = ({ initialOpen = false }) => {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [selectedCountry, setSelectedCountry] = useState('India');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Filter countries based on search query
  const filteredCountries = countries.filter((countryName) =>
    countryName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (isDropdownOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchTerm('');
    }
  }, [isDropdownOpen]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
    // Check if country is already selected
    const savedCountry = localStorage.getItem('user_country');
    if (!savedCountry) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            () => {/* Location access granted */},
            () => {/* Location access denied or failed */}
          );
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handleOpenModal = () => setIsOpen(true);
    window.addEventListener('open_country_modal', handleOpenModal);
    return () => window.removeEventListener('open_country_modal', handleOpenModal);
  }, []);

  const handleContinue = () => {
    localStorage.setItem('user_country', selectedCountry);
    window.dispatchEvent(new Event('country_changed'));
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div role="dialog" aria-modal="true" aria-labelledby="country-modal-title" className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row overflow-hidden relative border border-slate-100 animate-in zoom-in-95 duration-300 max-h-[92vh] md:max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        
        {/* Close Button */}
        <button 
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 z-20 w-9 h-9 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-2xs"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Column - Image */}
        <div className="w-full md:w-1/2 bg-slate-900 relative h-[220px] sm:h-[260px] md:h-auto md:min-h-[500px] shrink-0 overflow-hidden">
          <img 
            src={modalBg} 
            alt="World Map Background" 
            className="w-full h-full object-cover object-center rounded-none shadow-none"
          />
        </div>

        {/* Right Column - Luxury Selection Form */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 md:p-10 flex flex-col justify-between bg-white relative">

          {/* Header Section */}
          <div className="space-y-4 pt-2">
            
            {/* Worldwide Delivery Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200/80 text-sky-800 text-xs font-black tracking-wide shadow-2xs">
              <i className="fa-solid fa-earth-americas text-sky-500 text-sm"></i>
              <span>BHARATHI HOMEOPATHY CARE</span>
            </div>

            {/* Main Heading */}
            <h3 id="country-modal-title" className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-sans leading-tight">
              Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-brandOrange-500 via-orange-600 to-amber-500 font-serif italic">Country</span>
            </h3>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              We ship authentic homeopathic remedies & wellness formulations straight to your doorstep worldwide.
            </p>
          </div>

          {/* Selection & Dropdown Form */}
          <div className="space-y-5 my-6">
            <div className="space-y-2">
              <label htmlFor="country" className="flex items-center justify-between text-xs font-black uppercase text-slate-800 tracking-wider">
                <span>Select Your Region</span>
                <span className="text-[10px] text-slate-400 font-semibold normal-case">80+ Countries</span>
              </label>

              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 border-slate-200 hover:border-sky-500/60 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 outline-none transition-all duration-200 bg-white text-left shadow-2xs group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/80 flex items-center justify-center text-sky-600 font-black shrink-0">
                      <i className="fa-solid fa-earth-americas text-sky-500 text-sm"></i>
                    </div>
                    <span className="text-slate-900 font-extrabold text-xs sm:text-sm truncate">{selectedCountry}</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 group-hover:text-brandOrange-500 transition-transform duration-200 shrink-0 ${isDropdownOpen ? 'rotate-180 text-brandOrange-500' : ''}`} />
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute z-50 w-full bottom-full mb-2 bg-white border border-slate-200/90 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-72">
                    {/* Search Input Box */}
                    <div className="p-2.5 border-b border-slate-100 bg-slate-50/90">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Type to search country..."
                          className="w-full pl-8 pr-7 py-2 bg-white border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brandOrange-500 focus:ring-2 focus:ring-orange-500/15 transition-all"
                        />
                        {searchTerm && (
                          <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Filtered Country List */}
                    <ul className="divide-y divide-slate-50 overflow-y-auto max-h-52 custom-scroll py-1">
                      {filteredCountries.length > 0 ? (
                        filteredCountries.map((countryName) => (
                          <li key={countryName}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCountry(countryName);
                                setIsDropdownOpen(false);
                                setSearchTerm('');
                              }}
                              className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-orange-50/70 transition-colors text-xs font-bold cursor-pointer ${
                                selectedCountry === countryName ? 'bg-orange-50 text-brandOrange-600 font-black' : 'text-slate-700'
                              }`}
                            >
                              <span>{countryName}</span>
                              {selectedCountry === countryName && (
                                <Check className="w-4 h-4 text-brandOrange-500 shrink-0" />
                              )}
                            </button>
                          </li>
                        ))
                      ) : (
                        <li className="py-6 text-center text-xs text-slate-400 font-semibold">
                          No matching country found
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Premium Vibrant CTA Button */}
            <button
              onClick={handleContinue}
              className="w-full flex items-center justify-center gap-2.5 py-4 px-6 text-xs sm:text-sm font-black text-white bg-gradient-to-r from-[#ff4e50] via-[#f97316] to-[#f9d423] hover:from-[#f97316] hover:to-[#ff4e50] hover:scale-[1.02] active:scale-95 rounded-2xl shadow-xl shadow-orange-500/30 transition-all duration-200 cursor-pointer uppercase tracking-wider"
            >
              <span>Explore Products & Prices</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Footer Security Note */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-semibold text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>You can change your shipping region anytime from header</span>
          </div>

        </div>
      </div>
    </div>
  );
};
