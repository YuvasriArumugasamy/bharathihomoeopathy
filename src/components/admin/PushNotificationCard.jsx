import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { api } from '../../utils/api';
import { registerAdminPush } from '../../services/adminPush';

export default function PushNotificationCard() {
  const { showToast } = useToast();
  const [permission, setPermission] = useState('default');
  const [loading, setLoading] = useState(false);

  const checkPermission = () => {
    setPermission(typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported');
  };

  useEffect(() => {
    checkPermission();
  }, []);

  const handleEnableAlerts = async () => {
    if (permission === 'unsupported') {
      showToast('Push notifications are not supported in this browser.', 'error');
      return;
    }

    try {
      setLoading(true);
      const result = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
      setPermission(result);

      if (result !== 'granted') {
        showToast(result === 'denied'
          ? 'Notifications are blocked. Allow them in your phone browser settings, then try again.'
          : 'Please allow notifications to receive clinic alerts.', 'warning');
        return;
      }

      await registerAdminPush();
      window.dispatchEvent(new Event('fcm-permission-updated'));
      showToast('This phone is registered for admin push notifications. Use Test Notification to check delivery.', 'success');
    } catch (error) {
      console.error('Error enabling admin push notifications:', error);
      showToast(error.message || 'Could not enable push notifications.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    if (Notification.permission !== 'granted') {
      showToast('Enable Alerts first, then test the phone notification.', 'warning');
      return;
    }

    try {
      setLoading(true);
      const { registration } = await registerAdminPush();
      const response = await api.post('/notifications/send', {
        title: 'Push Notification Test',
        body: 'Admin phone push alerts are connected.',
        data: { url: '/admin/notifications' },
      });

      if (response?.result?.successCount > 0) {
        showToast('Server test push sent. Check the phone notification banner.', 'success');
      } else {
        await registration.showNotification('Local Notification Test', {
          body: 'Phone permission and banner work. Server push needs Firebase Admin credentials.',
          icon: '/logo.png',
          badge: '/favicon.png',
          tag: `clinic-test-${Date.now()}`,
        });
        showToast(response?.message || 'Local test shown; server push is not configured yet.', 'warning');
      }
    } catch (error) {
      console.error('Test notification error:', error);
      showToast(error.message || 'Could not send a test notification.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const permissionBadge = permission === 'granted'
    ? <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800"><CheckCircle2 className="h-3.5 w-3.5" />Granted</span>
    : permission === 'denied'
      ? <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-100 px-3 py-1 text-xs font-black text-rose-800"><AlertCircle className="h-3.5 w-3.5" />Blocked in browser</span>
      : permission === 'unsupported'
        ? <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-black text-slate-700">Not supported</span>
        : <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-black text-amber-800"><Bell className="h-3.5 w-3.5" />Needs permission</span>;

  return (
    <section className="flex flex-col items-start justify-between gap-5 rounded-[2rem] border border-orange-200 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-100/60 p-4 shadow-sm sm:p-7 md:flex-row md:items-center">
      <div className="w-full flex-1 space-y-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg"><BellRing className="h-5 w-5" /></div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">Admin Phone Push Notifications</h3>
            <p className="mt-1 text-xs text-slate-600">Get phone alerts for new enquiries, appointments, and orders, including while the app is open.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-bold text-slate-700">Permission:</span>{permissionBadge}</div>
      </div>
      <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <button type="button" onClick={handleEnableAlerts} disabled={loading || permission === 'unsupported'} className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          <Bell className="h-4 w-4" />{permission === 'granted' ? 'Register This Phone' : 'Enable Alerts'}
        </button>
        <button type="button" onClick={handleTestNotification} disabled={loading || permission !== 'granted'} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          <Sparkles className="h-4 w-4 text-amber-300" />Test Notification
        </button>
      </div>
    </section>
  );
}
