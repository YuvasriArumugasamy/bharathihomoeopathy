import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const NavIcon = ({ id }) => {
  switch (id) {
    case 'home':
      return (
        <svg viewBox="0 0 40 36" className="w-7 h-6 sm:w-8 sm:h-7 drop-shadow-[0_2px_3px_rgba(11,37,69,0.28)]" aria-hidden="true">
          <defs>
            <linearGradient id="mb-navy-home" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4f82" />
              <stop offset="100%" stopColor="#071e3d" />
            </linearGradient>
            <linearGradient id="mb-orange-win" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffbc3d" />
              <stop offset="100%" stopColor="#f26b1d" />
            </linearGradient>
          </defs>
          {/* Side bushes */}
          <circle cx="5.5" cy="29.5" r="3.2" fill="#4caf50" />
          <circle cx="34.5" cy="29.5" r="3.2" fill="#4caf50" />
          {/* House body */}
          <rect x="8.5" y="16" width="23" height="16.5" rx="2" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
          {/* Windows */}
          <rect x="12" y="19" width="6.5" height="5.2" rx="1" fill="url(#mb-orange-win)" />
          <rect x="21.5" y="19" width="6.5" height="5.2" rx="1" fill="url(#mb-orange-win)" />
          {/* Door */}
          <rect x="17" y="25.5" width="6" height="7" rx="1" fill="url(#mb-orange-win)" />
          {/* Roof */}
          <path d="M20 3.5L3.5 16.5C2.8 17.1 3.2 18.2 4.1 18.2H35.9C36.8 18.2 37.2 17.1 36.5 16.5L20 3.5Z" fill="url(#mb-navy-home)" />
          <path d="M20 5.5L6.5 16.2" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'about':
      return (
        <svg viewBox="0 0 38 36" className="w-7 h-6 sm:w-8 sm:h-7 drop-shadow-[0_2px_3px_rgba(11,37,69,0.22)]" aria-hidden="true">
          <defs>
            <linearGradient id="mb-navy-about" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4f82" />
              <stop offset="100%" stopColor="#071e3d" />
            </linearGradient>
          </defs>
          <circle cx="19" cy="18" r="15.5" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
          <circle cx="19" cy="13.2" r="5.3" fill="url(#mb-navy-about)" />
          <path d="M8.5 29.2C8.5 23.4 13.1 19.8 19 19.8C24.9 19.8 29.5 23.4 29.5 29.2C26.9 31.8 23.2 33.4 19 33.4C14.8 33.4 11.1 31.8 8.5 29.2Z" fill="url(#mb-navy-about)" />
          <ellipse cx="17.2" cy="11.4" rx="1.6" ry="1.1" fill="rgba(255,255,255,0.32)" />
        </svg>
      );

    case 'appointment':
      return (
        <svg viewBox="0 0 40 36" className="w-7 h-6 sm:w-8 sm:h-7 drop-shadow-[0_2px_3px_rgba(11,37,69,0.26)]" aria-hidden="true">
          <defs>
            <linearGradient id="mb-navy-cal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4f82" />
              <stop offset="100%" stopColor="#071e3d" />
            </linearGradient>
            <linearGradient id="mb-orange-clk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffc23c" />
              <stop offset="100%" stopColor="#f26b1d" />
            </linearGradient>
          </defs>
          <rect x="4" y="6.5" width="25" height="23.5" rx="4" fill="#ffffff" stroke="url(#mb-navy-cal)" strokeWidth="2.2" />
          <path d="M4 11C4 8.5 6 6.5 8.5 6.5H24.5C27 6.5 29 8.5 29 11V14H4V11Z" fill="url(#mb-navy-cal)" />
          <rect x="9.5" y="3.5" width="3" height="6" rx="1.5" fill="url(#mb-navy-cal)" />
          <rect x="20.5" y="3.5" width="3" height="6" rx="1.5" fill="url(#mb-navy-cal)" />
          {/* Calendar grid dots */}
          <rect x="8.5" y="17.5" width="4" height="3.2" rx="0.8" fill="#0b2d56" opacity="0.85" />
          <rect x="14.5" y="17.5" width="4" height="3.2" rx="0.8" fill="#0b2d56" opacity="0.85" />
          <rect x="8.5" y="22.8" width="4" height="3.2" rx="0.8" fill="#0b2d56" opacity="0.85" />
          <rect x="14.5" y="22.8" width="4" height="3.2" rx="0.8" fill="#0b2d56" opacity="0.85" />
          {/* Orange Clock Badge */}
          <circle cx="28" cy="24.5" r="8" fill="url(#mb-orange-clk)" stroke="#ffffff" strokeWidth="1.6" />
          <circle cx="28" cy="24.5" r="5.3" fill="#fff7ed" />
          <path d="M28 21.5V24.8L30.4 26" stroke="#ea580c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'cart':
      return (
        <svg viewBox="0 0 40 36" className="w-7 h-6 sm:w-8 sm:h-7 drop-shadow-[0_2px_3px_rgba(11,37,69,0.28)]" aria-hidden="true">
          <defs>
            <linearGradient id="mb-navy-cart" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4f82" />
              <stop offset="100%" stopColor="#071e3d" />
            </linearGradient>
          </defs>
          <path d="M4.5 7.5H9.2L12.6 23.2H29.8L33 12H11.2" fill="none" stroke="url(#mb-navy-cart)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11.6 12.2H32.2L29.5 22.8H13.4L11.6 12.2Z" fill="url(#mb-navy-cart)" opacity="0.9" />
          <line x1="15.5" y1="15.2" x2="29.5" y2="15.2" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="16" y1="18.6" x2="28.5" y2="18.6" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="15.5" cy="28.8" r="2.8" fill="url(#mb-navy-cart)" />
          <circle cx="27.2" cy="28.8" r="2.8" fill="url(#mb-navy-cart)" />
        </svg>
      );

    case 'contact':
      return (
        <svg viewBox="0 0 40 36" className="w-7 h-6 sm:w-8 sm:h-7 drop-shadow-[0_2px_3px_rgba(11,37,69,0.28)]" aria-hidden="true">
          <defs>
            <linearGradient id="mb-navy-head" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4f82" />
              <stop offset="100%" stopColor="#071e3d" />
            </linearGradient>
            <linearGradient id="mb-orange-ear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffc23c" />
              <stop offset="100%" stopColor="#f26b1d" />
            </linearGradient>
          </defs>
          <path d="M9.5 18.5C9.5 11.4 14.2 6.2 20 6.2C25.8 6.2 30.5 11.4 30.5 18.5" fill="none" stroke="url(#mb-navy-head)" strokeWidth="3.6" strokeLinecap="round" />
          {/* Left earcup */}
          <rect x="6.5" y="15.5" width="6.2" height="11" rx="3" fill="url(#mb-orange-ear)" />
          <rect x="9.8" y="16.5" width="3.6" height="9" rx="1.8" fill="url(#mb-navy-head)" />
          {/* Right earcup */}
          <rect x="27.3" y="15.5" width="6.2" height="11" rx="3" fill="url(#mb-orange-ear)" />
          <rect x="26.6" y="16.5" width="3.6" height="9" rx="1.8" fill="url(#mb-navy-head)" />
          {/* Mic boom */}
          <path d="M30 25.5C29.5 29.5 26 30.8 21.5 30.8" fill="none" stroke="url(#mb-navy-head)" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="17.2" y="29" width="5.5" height="3.6" rx="1.8" fill="url(#mb-navy-head)" />
        </svg>
      );

    case 'account':
      return (
        <svg viewBox="0 0 40 36" className="w-7 h-6 sm:w-8 sm:h-7 drop-shadow-[0_2px_3px_rgba(11,37,69,0.28)]" aria-hidden="true">
          <defs>
            <linearGradient id="mb-navy-acc" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e4f82" />
              <stop offset="100%" stopColor="#071e3d" />
            </linearGradient>
            <linearGradient id="mb-orange-gear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffc23c" />
              <stop offset="100%" stopColor="#f26b1d" />
            </linearGradient>
          </defs>
          <circle cx="17.5" cy="11.5" r="5.5" fill="url(#mb-navy-acc)" />
          <path d="M6.8 29.5C6.8 23 11.4 18.8 17.5 18.8C21 18.8 24 20.1 25.9 22.4V29.5H6.8Z" fill="url(#mb-navy-acc)" />
          <ellipse cx="15.7" cy="9.7" rx="1.6" ry="1.1" fill="rgba(255,255,255,0.3)" />
          {/* Orange gear badge */}
          <g transform="translate(27.5, 23.5)">
            <circle cx="0" cy="0" r="6.2" fill="url(#mb-orange-gear)" stroke="#ffffff" strokeWidth="1.2" />
            <path d="M0 -8V-6M0 6V8M-8 0H-6M6 0H8M-5.6 -5.6L-4.2 -4.2M4.2 4.2L5.6 5.6M-5.6 5.6L-4.2 4.2M4.2 -4.2L5.6 -5.6" stroke="#f26b1d" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="0" cy="0" r="2.6" fill="#ffffff" />
          </g>
        </svg>
      );

    default:
      return null;
  }
};

export const MobileBottomBar = () => {
  const location = useLocation();
  const pathname = location.pathname;
  const { totalItems } = useCart();
  const { user, patientUser, openAuthModal } = useAuth();
  const activePatient = patientUser || (user?.role !== 'admin' ? user : null);
  const isPatientLoggedIn = !!activePatient;

  const navItems = [
    { id: 'home', label: 'Home', path: '/', isExact: true },
    { id: 'about', label: 'About', path: '/about' },
    { id: 'appointment', label: 'Book', path: '/appointment' },
    { id: 'shop', label: 'Shop', path: '/shop', isSpecial: true },
    { id: 'cart', label: 'Cart', path: '/cart', isCart: true },
    { id: 'contact', label: 'Contact', path: '/contact' },
    {
      id: 'account',
      label: isPatientLoggedIn ? (activePatient?.name?.split(' ')[0] || 'Account') : 'Account',
      path: isPatientLoggedIn ? '/my-account' : '/login',
      isAccount: true,
      onClick: !isPatientLoggedIn
        ? (e) => {
            e.preventDefault();
            if (typeof openAuthModal === 'function') {
              openAuthModal('login');
            }
          }
        : undefined
    }
  ];

  const isItemActive = (item) =>
    item.isExact ? pathname === item.path : item.path ? pathname.startsWith(item.path) : false;

  const renderStandardItem = (item, showLeftDivider = false) => {
    const isActive = isItemActive(item);
    return (
      <React.Fragment key={item.id}>
        {showLeftDivider && (
          <span className="h-9 w-px bg-slate-200/80 shrink-0" aria-hidden="true" />
        )}
        <Link
          to={item.path}
          onClick={(e) => {
            if (item.onClick) {
              item.onClick(e);
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="group relative flex flex-col items-center justify-center flex-1 min-w-0 py-1 transition-transform duration-200 active:scale-95"
        >
          <div className={`relative flex items-center justify-center transition-transform duration-200 ${isActive ? '-translate-y-0.5 scale-105' : 'group-hover:-translate-y-0.5'}`}>
            <NavIcon id={item.id} />
            {item.isCart && (
              <span
                className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 bg-gradient-to-b from-[#ffac2e] to-[#f26419] text-white font-black text-[10px] rounded-full flex items-center justify-center border-[1.5px] border-white shadow-[0_2px_6px_rgba(242,100,25,0.45)]"
                aria-label={`${totalItems} items in cart`}
              >
                {totalItems}
              </span>
            )}
          </div>

          <span
            className={`mt-0.5 px-1.5 sm:px-2 py-[2px] rounded-full text-[9px] sm:text-[10px] font-extrabold leading-tight tracking-tight text-white shadow-[0_2px_4px_rgba(7,30,61,0.3)] truncate max-w-[54px] sm:max-w-[64px] transition-all duration-200 ${
              isActive
                ? 'bg-gradient-to-b from-[#174878] to-[#061a36] ring-1 ring-orange-300/60'
                : 'bg-gradient-to-b from-[#133b66] to-[#071f3f] group-hover:from-[#1b5086]'
            }`}
          >
            {item.label}
          </span>

          {/* Glowing orange active underline */}
          <span
            className={`mt-0.5 h-[3px] rounded-full transition-all duration-300 ${
              isActive
                ? 'w-7 bg-gradient-to-r from-[#ff9f1c] via-[#ff6b1a] to-[#ff9f1c] shadow-[0_0_8px_rgba(255,107,26,0.75)] opacity-100'
                : 'w-0 opacity-0'
            }`}
            aria-hidden="true"
          />
        </Link>
      </React.Fragment>
    );
  };

  const shopItem = navItems[3];
  const isShopActive = isItemActive(shopItem);

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-1.5 sm:px-3 pb-[max(0.4rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="relative max-w-lg mx-auto pointer-events-auto">
        {/* Outer Navy Bottom Rim & Orange Corner Shoulder Accents */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-0.5 -bottom-[3px] top-1 rounded-[28px] bg-gradient-to-r from-[#ff8c1a] via-[#072146] to-[#ff8c1a] p-[2px] shadow-[0_6px_22px_rgba(7,30,61,0.35)]"
        >
          <div className="w-full h-full rounded-[26px] bg-[#072146]" />
        </div>

        {/* Main Glossy White Pill Surface */}
        <div className="relative flex items-center justify-between bg-gradient-to-b from-[#ffffff] via-[#f8fafc] to-[#eef2f7] rounded-[26px] border border-white px-1 sm:px-2 pt-1.5 pb-1 shadow-[inset_0_2px_6px_rgba(255,255,255,0.95)]">
          {/* Left 3 Items */}
          <div className="flex items-center flex-1 justify-around min-w-0">
            {renderStandardItem(navItems[0], false)}
            {renderStandardItem(navItems[1], true)}
            {renderStandardItem(navItems[2], true)}
          </div>

          {/* Center Floating Shop Hero Button */}
          <div className="relative shrink-0 w-[68px] sm:w-[76px] flex justify-center">
            <Link
              to={shopItem.path}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Shop Remedies"
              className="group relative -mt-8 flex flex-col items-center focus:outline-none"
            >
              {/* Decorative Orange Burst Rays (top-left & top-right) */}
              <svg
                viewBox="0 0 92 26"
                className="w-[78px] sm:w-[86px] h-5 -mb-2.5 pointer-events-none"
                aria-hidden="true"
              >
                <path d="M16 20L8 12" stroke="#ff8a00" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M23 12L19 4" stroke="#ffa81a" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M76 20L84 12" stroke="#ff8a00" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M69 12L73 4" stroke="#ffa81a" strokeWidth="2.8" strokeLinecap="round" />
              </svg>

              {/* Outer Glowing Orange Halo Ring */}
              <div
                className={`p-[3.5px] rounded-full bg-gradient-to-b from-[#ffc23c] via-[#ff7b14] to-[#e8560a] shadow-[0_6px_20px_rgba(242,100,25,0.5)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95 ${
                  isShopActive ? 'ring-2 ring-amber-300/80 shadow-[0_8px_24px_rgba(255,123,20,0.68)]' : ''
                }`}
              >
                {/* Inner Crisp White Ring */}
                <div className="p-[2px] rounded-full bg-white">
                  {/* Deep Glossy Navy Circle */}
                  <div className="w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-full bg-gradient-to-b from-[#174b80] via-[#0c2d57] to-[#05172e] flex flex-col items-center justify-center shadow-[inset_0_3px_8px_rgba(255,255,255,0.28)]">
                    {/* White Shopping Bag with Orange Heart */}
                    <svg viewBox="0 0 32 30" className="w-6 h-6 sm:w-7 sm:h-7 -mt-0.5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)]" aria-hidden="true">
                      <path
                        d="M11 10V7.5C11 4.7 13.2 2.5 16 2.5C18.8 2.5 21 4.7 21 7.5V10"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <rect x="4.5" y="9.5" width="23" height="18" rx="4" fill="#f8fafc" />
                      <path
                        d="M16 23.2C16 23.2 10.6 19.8 10.6 16C10.6 14.3 11.9 13 13.6 13C14.6 13 15.5 13.5 16 14.3C16.5 13.5 17.4 13 18.4 13C20.1 13 21.4 14.3 21.4 16C21.4 19.8 16 23.2 16 23.2Z"
                        fill="#ff7b14"
                      />
                    </svg>
                    <span className="text-[10px] sm:text-[11px] font-black text-white leading-none tracking-wide -mt-0.5 drop-shadow-sm">
                      Shop
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Right 3 Items */}
          <div className="flex items-center flex-1 justify-around min-w-0">
            {renderStandardItem(navItems[4], false)}
            {renderStandardItem(navItems[5], true)}
            {renderStandardItem(navItems[6], true)}
          </div>
        </div>
      </div>
    </nav>
  );
};
