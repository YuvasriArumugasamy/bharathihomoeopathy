import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { TopContactBar } from '../components/common/TopContactBar';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { FloatingActions } from '../components/common/FloatingActions';
import { MobileBottomBar } from '../components/common/MobileBottomBar';
import { useAuth } from '../context/AuthContext';
import { assets } from '../assets';

const AuthModal = lazy(() => import('../components/auth/AuthModal').then(m => ({ default: m.AuthModal })));
const CountryModal = lazy(() => import('../components/common/CountryModal').then(m => ({ default: m.CountryModal })));
const TrackOrderModal = lazy(() => import('../components/common/TrackOrderModal').then(m => ({ default: m.TrackOrderModal })));
const SymptomGuideModal = lazy(() => import('../components/common/SymptomGuideModal').then(m => ({ default: m.SymptomGuideModal })));

export const MainLayout = () => {
  const location = useLocation();
  const { isAuthModalOpen } = useAuth();
  const isShopPage = location.pathname === '/shop' || location.pathname.startsWith('/shop');
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [symptomGuideMounted, setSymptomGuideMounted] = useState(false);
  const [countryModalMounted, setCountryModalMounted] = useState(() => !localStorage.getItem('user_country'));

  useEffect(() => {
    const handleOpenTrack = () => setTrackOrderOpen(true);
    const handleOpenSymptom = () => setSymptomGuideMounted(true);
    const handleOpenCountry = () => setCountryModalMounted(true);

    window.addEventListener('open_track_order', handleOpenTrack);
    window.addEventListener('open_symptom_guide', handleOpenSymptom);
    window.addEventListener('open_country_modal', handleOpenCountry);
    return () => {
      window.removeEventListener('open_track_order', handleOpenTrack);
      window.removeEventListener('open_symptom_guide', handleOpenSymptom);
      window.removeEventListener('open_country_modal', handleOpenCountry);
    };
  }, []);

  return (
    <div 
      className="min-h-screen flex flex-col w-full pb-16 lg:pb-0 print:pb-0 print:bg-white print:min-h-0"
      style={{ 
        backgroundImage: `url(${assets.paperBg})`, 
        backgroundSize: 'cover', 
        backgroundPosition: 'center'
      }}
    >
      <div className="print:hidden">
        <Suspense fallback={null}>
          {countryModalMounted && <CountryModal initialOpen={Boolean(localStorage.getItem('user_country'))} />}
          {symptomGuideMounted && <SymptomGuideModal initialOpen />}
          {trackOrderOpen && (
            <TrackOrderModal 
              isOpen={trackOrderOpen} 
              onClose={() => setTrackOrderOpen(false)} 
            />
          )}
        </Suspense>

        {/* Top Bar that scrolls away */}
        <TopContactBar />
      </div>

      {/* Main Navbar - Hidden in print */}
      <header className={`w-full bg-white z-50 shadow-sm print:hidden ${isShopPage ? 'relative sm:sticky sm:top-0' : 'sticky top-0'}`}>
        <Navbar />
      </header>

      {/* Page Content */}
      <main className="flex-1 w-full print:p-0 print:m-0 print:bg-white">
        <Outlet />
      </main>

      <div className="print:hidden">
        {/* Footer */}
        <Footer />

        {/* Fixed Right-side Quick Actions (Call, WhatsApp, Instagram) */}
        <FloatingActions />

        {/* Fixed Mobile Bottom Navigation Bar (Phone & Tablet) */}
        <MobileBottomBar />

        {/* Global Patient Auth Popup Modal (Register / Sign In) */}
        {isAuthModalOpen && (
          <Suspense fallback={null}>
            <AuthModal />
          </Suspense>
        )}
      </div>
    </div>
  );
};

export default MainLayout;
