import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { assets } from '../../assets';
import { SectionHeader } from './SectionHeader';

const GALLERY_ITEMS = [
  {
    id: 'clinic-night',
    src: assets.clinicNight,
    title: 'Bharathi Homoeopathy Clinic',
    subtitle: 'Melapalayam & Palayamkottai, Tirunelveli',
    spanClass: 'md:col-span-2 lg:col-span-2 aspect-[16/10]'
  },
  {
    id: 'doctor-desk',
    src: assets.doctorClinicDesk,
    title: 'Dr. K. Lakshmi Bharathi, BHMS',
    subtitle: 'Lead Consultant Homoeopath',
    spanClass: 'aspect-[4/5] md:aspect-auto'
  },
  {
    id: 'clinic-poster',
    src: assets.clinicPoster,
    title: 'Treatments & Clinic Timings',
    subtitle: 'Chronic, Women, Child & Skin Care',
    spanClass: 'aspect-[4/5] md:aspect-auto'
  },
  {
    id: 'doctor-consultation',
    src: assets.doctorConsultation,
    title: 'Personalized Case Taking',
    subtitle: 'Dedicated Individual Attention',
    spanClass: 'aspect-[4/5] md:aspect-[4/4]'
  },
  {
    id: 'clinic-reception',
    src: assets.clinicReception,
    title: 'Patient Consultation & Reception',
    subtitle: 'Warm & Welcoming Clinic Desk',
    spanClass: 'md:col-span-2 lg:col-span-2 aspect-[16/10]'
  },
  {
    id: 'medicine-cabinet',
    src: assets.clinicCabinet,
    title: 'Authentic Homeopathic Dispensary',
    subtitle: '200+ Classical Remedies in Stock',
    spanClass: 'aspect-[4/5] md:aspect-[4/4]'
  },
  {
    id: 'nurse-baby',
    src: assets.clinicNurseBaby,
    title: 'Gentle Pediatric & Family Care',
    subtitle: 'Safe Remedies for Infants & Mothers',
    spanClass: 'aspect-[4/5] md:aspect-[4/4]'
  }
];

export const ClinicGallerySection = () => {
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_ITEMS.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="w-full flex justify-center">
        <SectionHeader title="Inside Our Clinic & Care" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {GALLERY_ITEMS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            className={`group relative rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/90 shadow-[0_8px_28px_rgba(15,23,42,0.08)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.16)] transition-all duration-300 cursor-pointer text-left min-h-[240px] sm:min-h-[270px] ${item.spanClass}`}
          >
            <img
              src={item.src}
              alt={item.title}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                item.id === 'doctor-desk' || item.id === 'doctor-consultation' || item.id === 'nurse-baby'
                  ? 'object-top'
                  : 'object-center'
              }`}
            />

            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-300" />

            {/* Zoom badge */}
            <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-slate-800 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <ZoomIn className="w-4 h-4" />
            </span>

            {/* Caption */}
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
              <h3 className="text-sm sm:text-base font-extrabold leading-tight drop-shadow-sm">
                {item.title}
              </h3>
              <p className="text-[11px] text-white/85 font-medium mt-0.5 line-clamp-1">
                {item.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Full-size Lightbox Modal */}
      {selectedIndex !== null && GALLERY_ITEMS[selectedIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={GALLERY_ITEMS[selectedIndex].title}
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 text-slate-900 hover:bg-white shadow-lg flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex((selectedIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
            }}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 z-10 w-10 h-10 rounded-full bg-white/95 text-slate-900 hover:bg-white shadow-lg flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full max-h-[88vh] rounded-3xl bg-white p-2 sm:p-3 shadow-2xl overflow-hidden flex flex-col items-center"
          >
            <img
              src={GALLERY_ITEMS[selectedIndex].src}
              alt={GALLERY_ITEMS[selectedIndex].title}
              className="max-w-full max-h-[75vh] object-contain rounded-2xl"
            />
            <div className="pt-2.5 pb-1 text-center px-3">
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                {GALLERY_ITEMS[selectedIndex].title}
              </h4>
              <p className="text-xs text-slate-500 font-medium">
                {GALLERY_ITEMS[selectedIndex].subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex((selectedIndex + 1) % GALLERY_ITEMS.length);
            }}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 z-10 w-10 h-10 rounded-full bg-white/95 text-slate-900 hover:bg-white shadow-lg flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  );
};

export default ClinicGallerySection;
