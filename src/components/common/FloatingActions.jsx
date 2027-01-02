import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Share2, X } from 'lucide-react';

export const FloatingActions = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Hide on Shop page and Product Details pages
  if (
    location.pathname === '/shop' ||
    location.pathname.startsWith('/shop') ||
    location.pathname.startsWith('/product')
  ) {
    return null;
  }

  // Fan-out positions in a clean quarter-circle arc (up & left from bottom-right)
  const actions = [
    {
      id: 'call',
      label: 'Call Now',
      href: 'tel:+919025854711',
      target: '_self',
      iconClass: 'fa-solid fa-phone',
      circleBg: 'bg-gradient-to-tr from-[#0284c7] to-[#2563eb] text-white shadow-[0_8px_20px_rgba(37,99,235,0.45)]',
      openTransform: 'translate(0px, -84px) scale(1)',
      delay: '0ms'
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: `https://wa.me/919025854711?text=${encodeURIComponent("Hello Dr. Bharathi's Homeo Care! I would like to enquire about a consultation / homeopathic medicines.")}`,
      target: '_blank',
      iconClass: 'fa-brands fa-whatsapp',
      circleBg: 'bg-gradient-to-tr from-[#16a34a] to-[#25D366] text-white shadow-[0_8px_20px_rgba(37,211,102,0.45)]',
      openTransform: 'translate(-62px, -58px) scale(1)',
      delay: '55ms'
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/_drbharathi',
      target: '_blank',
      iconClass: 'fa-brands fa-instagram',
      circleBg: 'bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-[0_8px_20px_rgba(220,39,67,0.45)]',
      openTransform: 'translate(-84px, 4px) scale(1)',
      delay: '110ms'
    }
  ];

  return (
    <div
      ref={containerRef}
      aria-label="Quick contact links"
      className="fixed bottom-24 right-4 lg:bottom-7 lg:right-7 z-50 w-14 h-14 flex items-center justify-center"
    >
      {/* Subtle outer pulsing halo ring (closed state) */}
      {!isOpen && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-emerald-500/25 animate-ping pointer-events-none"
          style={{ animationDuration: '2.6s' }}
        />
      )}

      {/* Soft ambient glow ring (open state) */}
      <span
        aria-hidden="true"
        className={`absolute -inset-3 rounded-full bg-emerald-300/35 blur-md pointer-events-none transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Radial Fan-out Action Buttons */}
      {actions.map((action) => (
        <a
          key={action.id}
          href={action.href}
          target={action.target}
          rel={action.target === '_blank' ? 'noopener noreferrer' : undefined}
          title={action.label}
          aria-label={action.label}
          tabIndex={isOpen ? 0 : -1}
          onClick={() => setIsOpen(false)}
          style={{
            transform: isOpen ? action.openTransform : 'translate(0px, 0px) scale(0.4)',
            transitionDelay: isOpen ? action.delay : '0ms'
          }}
          className={`absolute w-12 h-12 rounded-full flex items-center justify-center text-lg transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:brightness-110 active:scale-95 ${
            action.circleBg
          } ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
          <i className={action.iconClass}></i>
        </a>
      ))}

      {/* Main Circular Trigger Button (Share / Close X) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close contact menu' : 'Open quick contact menu'}
        className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center text-white cursor-pointer transition-all duration-300 active:scale-95 bg-gradient-to-br from-[#10a370] via-[#0b845b] to-[#065239] ${
          isOpen
            ? 'ring-[3.5px] ring-[#d9f99d]/85 shadow-[0_0_26px_rgba(16,185,129,0.6)] rotate-90'
            : 'ring-[5px] ring-emerald-500/20 shadow-[0_10px_28px_rgba(6,82,57,0.45)] hover:scale-105'
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6 -rotate-90 transition-transform duration-300" strokeWidth={2.5} />
        ) : (
          <Share2 className="w-6 h-6 -ml-0.5 transition-transform duration-300" strokeWidth={2.3} />
        )}
      </button>
    </div>
  );
};
