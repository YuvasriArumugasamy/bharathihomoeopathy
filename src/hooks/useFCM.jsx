import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const playNotificationSound = () => {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (error) {
    console.warn('Notification sound unavailable:', error?.message);
  }
};

export function useFCM() {
  const { adminUser } = useAuth();
  const location = useLocation();

  useEffect(() => {
    let unsubscribe = null;
    let cancelled = false;
    const isAdminPage = location.pathname.toLowerCase().startsWith('/admin');

    if (!adminUser || !isAdminPage) return undefined;

    const initFCM = async () => {
      try {
        if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) return;
        if (Notification.permission !== 'granted') return;

        const [{ onMessage }, { registerAdminPush }] = await Promise.all([
          import('firebase/messaging'),
          import('../services/adminPush')
        ]);
        const { messaging, registration } = await registerAdminPush();
        if (cancelled) return;

        unsubscribe?.();
        unsubscribe = onMessage(messaging, async (payload) => {
          const title = payload.notification?.title || payload.data?.title;
          const body = payload.notification?.body || payload.data?.body || payload.data?.message;
          try {
            await registration.showNotification(title || "Dr. Bharathi's Homeo Care", {
              body: body || 'A new enquiry, appointment, or order has arrived.',
              icon: '/logo.png',
              badge: '/favicon.png',
              tag: payload.data?.eventId || `clinic-${Date.now()}`,
              data: { url: payload.data?.url || payload.data?.link || '/admin/notifications' },
            });
          } catch (error) {
            console.warn('Could not show push notification:', error?.message);
          }

          playNotificationSound();
          window.dispatchEvent(new CustomEvent('fcm_notification_received', { detail: payload }));
          window.dispatchEvent(new Event('orders_updated'));
          window.dispatchEvent(new Event('appointments_updated'));
          window.dispatchEvent(new Event('enquiries_updated'));
        });
      } catch (error) {
        console.warn('FCM init skipped:', error?.message);
      }
    };

    initFCM();
    const handlePermissionUpdate = () => initFCM();
    window.addEventListener('fcm-permission-updated', handlePermissionUpdate);

    return () => {
      cancelled = true;
      window.removeEventListener('fcm-permission-updated', handlePermissionUpdate);
      unsubscribe?.();
    };
  }, [adminUser?._id, location.pathname]);
}

export default useFCM;
