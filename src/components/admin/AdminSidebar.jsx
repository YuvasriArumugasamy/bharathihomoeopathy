import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Layers, 
  Award,
  ShoppingBag, 
  Users, 
  Calendar, 
  Boxes, 
  CreditCard, 
  Star, 
  MessageSquare, 
  Settings,
  Bell, 
  X, 
  LogOut,
  Globe,
  Ruler,
  BookOpen,
  Receipt
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import assets from '../../assets';

export const AdminSidebar = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const handleSignOut = () => {
    setShowSignOutConfirm(false);
    logout('admin');
    navigate('/admin/login', { replace: true });
  };

  const navSections = [
    {
      title: 'Overview',
      items: [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
        { name: 'Website Visitors', path: '/admin/visitors', icon: Globe },
      ]
    },
    {
      title: 'Dispensary & Orders',
      items: [
        { name: 'Products', path: '/admin/products', icon: Package },
        { name: 'Strengths & Packs', path: '/admin/sizes', icon: Ruler },
        { name: 'Categories', path: '/admin/categories', icon: Layers },
        { name: 'Brands', path: '/admin/brands', icon: Award },
        { name: 'Billing / POS', path: '/admin/billing', icon: Receipt },
        { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
        { name: 'Customers', path: '/admin/customers', icon: Users },
        { name: 'Inventory', path: '/admin/inventory', icon: Boxes },
        { name: 'Payments', path: '/admin/payments', icon: CreditCard },
      ]
    },
    {
      title: 'Patient Care',
      items: [
        { name: 'Appointments', path: '/admin/appointments', icon: Calendar },
        { name: 'Enquiries', path: '/admin/enquiries', icon: MessageSquare },
        { name: 'Reviews', path: '/admin/reviews', icon: Star },
      ]
    },
    {
      title: 'Portal & Settings',
      items: [
        { name: 'Blog', path: '/admin/blog', icon: BookOpen },
        { name: 'Settings', path: '/admin/settings', icon: Settings },
        { name: 'Notifications', path: '/admin/notifications', icon: Bell }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#143d52]/80 backdrop-blur-md lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      <aside
        style={{ top: 0, left: 0 }}
        className={`fixed top-0 left-0 z-[100] h-screen w-full lg:w-64 bg-gradient-to-b from-[#1F5975] via-[#246582] to-[#1A4B63] text-white font-sans flex flex-col border-r border-[#194459] shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-5 sm:px-6 border-b border-white/15 shrink-0 bg-[#1A4B63]/80 backdrop-blur-md">
          <Link to="/admin" className="flex items-center gap-3.5 group min-w-0" onClick={() => onClose && onClose()}>
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-white border-2 border-brandOrange-400 shadow-lg ring-2 ring-brandOrange-400/40 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
              <img 
                src={assets.logo} 
                alt="Dr. Bharathi Logo" 
                className="w-full h-full object-cover rounded-full"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
              />
            </div>
            
            <div className="flex flex-col justify-center min-w-0">
              <div className="flex items-baseline font-sans tracking-tight leading-none mb-1">
                <span className="text-amber-300 font-bold italic text-[17px] sm:text-lg mr-1 drop-shadow-xs">Dr.</span>
                <span className="text-white font-black text-[17px] sm:text-lg tracking-tight drop-shadow-xs group-hover:text-amber-100 transition-colors">
                  Bharathi’s
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="h-[1px] w-2.5 bg-gradient-to-r from-transparent to-amber-300/70" />
                <span className="text-[9.5px] font-black uppercase tracking-[0.22em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-amber-200 drop-shadow-xs">
                  HOMEO CARE
                </span>
                <div className="h-[1px] w-2.5 bg-gradient-to-l from-transparent to-amber-300/70" />
              </div>
            </div>
          </Link>

          {/* Close Drawer Button (Mobile Only) */}
          <button 
            onClick={onClose} 
            className="lg:hidden w-10 h-10 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0 shadow-sm"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Navigation Menu with Grouped Sections */}
        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {navSections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-1.5">
              <span className="text-[11px] sm:text-xs font-sans font-bold uppercase tracking-[0.18em] text-amber-300 px-3 py-1.5 block drop-shadow-xs">
                {section.title}
              </span>

              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => onClose && onClose()}
                  className={({ isActive }) =>
                    `group flex items-center justify-between px-3.5 py-2.5 sm:py-3 rounded-2xl text-sm font-extrabold tracking-wide transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#ff4e50] via-[#f97316] to-[#f9d423] text-white shadow-xl shadow-orange-500/35 border border-white/40'
                        : 'text-white hover:text-white hover:bg-white/15 hover:translate-x-1'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                          isActive 
                            ? 'bg-white/30 text-white shadow-inner' 
                            : 'bg-white/15 text-white group-hover:bg-white/25'
                        }`}>
                          <item.icon className="w-4 h-4 stroke-[2.4]" />
                        </div>
                        <span className="truncate text-[14px] sm:text-[14.5px] font-sans font-bold text-white tracking-wide drop-shadow-xs">
                          {item.name}
                        </span>
                      </div>

                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-white shadow-sm shrink-0 animate-pulse" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/15 shrink-0 bg-[#1A4B63]/90 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setShowSignOutConfirm(true)}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:via-rose-500 hover:to-red-600 border border-red-400/40 shadow-lg shadow-red-950/40 hover:shadow-xl hover:shadow-red-950/60 hover:-translate-y-0.5 active:translate-y-0 active:scale-98 transition-all duration-200 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center shrink-0 border border-white/30 group-hover:bg-white/30 transition-colors shadow-inner">
              <LogOut className="w-4 h-4 text-white group-hover:-translate-x-0.5 transition-transform stroke-[2.5]" />
            </div>
            <span className="tracking-wide text-white drop-shadow-sm font-sans font-bold text-[14px]">
              Sign Out Session
            </span>
          </button>
        </div>

      </aside>

      {showSignOutConfirm && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowSignOutConfirm(false)}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="admin-signout-title"
            aria-describedby="admin-signout-description"
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <LogOut className="h-6 w-6" />
            </div>
            <h2 id="admin-signout-title" className="text-lg font-extrabold text-slate-900">
              Sign out?
            </h2>
            <p id="admin-signout-description" className="mt-2 text-sm text-slate-600">
              Are you sure you want to sign out of the admin session?
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowSignOutConfirm(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
              >
                No
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                Yes, Sign Out
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
