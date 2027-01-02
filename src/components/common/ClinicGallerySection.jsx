import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { assets } from '../../assets';
import { SectionHeader } from './SectionHeader';

const GALLERY_ITEMS = [
  {
    id: 'clinic-night',
    src: assets.clinicNight,
    title: 'Bharathi Homoeopathy Clinic',
    subtitle: 'Melapalayam & Palayamkottai, Tirunelveli'
  },
  {
    id: 'doctor-desk',
    src: assets.doctorClinicDesk,
    title: 'Dr. K. Lakshmi Bharathi, BHMS',
    subtitle: 'Lead Consultant Homoeopath'
  },
  {
    id: 'clinic-poster',
    src: assets.clinicPoster,
    title: 'Treatments & Clinic Timings',
    subtitle: 'Chronic, Women, Child & Skin Care'
  },
  {
    id: 'clinic-poster-overview',
    src: assets.clinicPoster2,
    title: 'Clinic Overview & Branches',
    subtitle: 'Palayamkottai & Melapalayam, Tirunelveli'
  },
  {
    id: 'clinic-reception',
    src: assets.clinicReception,
    title: 'Patient Consultation & Reception',
    subtitle: 'Warm & Welcoming Clinic Desk'
  },
  {
    id: 'doctor-consultation',
    src: assets.doctorConsultation,
    title: 'Personalized Case Taking',
    subtitle: 'Dedicated Individual Attention'
  },
  {
    id: 'medicine-cabinet',
    src: assets.clinicCabinet,
    title: 'Authentic Homeopathic Dispensary',
    subtitle: '200+ Classical Remedies in Stock'
  },
  {
    id: 'nurse-baby',
    src: assets.clinicNurseBaby,
    title: 'Gentle Pediatric & Family Care',
    subtitle: 'Safe Remedies for Infants & Mothers'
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

      {/* Responsive Masonry Layout: every image shows 100% uncropped at its natural aspect ratio */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
        {GALLERY_ITEMS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            className="break-inside-avoid w-full group relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-[0_8px_28px_rgba(15,23,42,0.07)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.15)] transition-all duration-300 cursor-pointer text-left block"
          >
            <div className="relative w-full bg-slate-50 overflow-hidden">
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
              />

              {/* Zoom badge */}
              <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 text-slate-800 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <ZoomIn className="w-4 h-4" />
              </span>
            </div>

            {/* Clean caption below image (never overlaps poster text or faces) */}
            <div className="px-4 py-3.5 bg-white border-t border-slate-100">
              <h3 className="text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug group-hover:text-[#0e4a43] transition-colors">
                {item.title}
              </h3>
              <p className="text-[11.5px] text-slate-500 font-medium mt-0.5">
                {item.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Full-size Lightbox Modal (portaled to body so it covers the full screen above navbar) */}
      {selectedIndex !== null && GALLERY_ITEMS[selectedIndex] && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={GALLERY_ITEMS[selectedIndex].title}
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-[9999] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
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
        </div>,
        document.body
      )}
    </section>
  );
};

export default ClinicGallerySection;
