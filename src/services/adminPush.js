import { api } from '../utils/api';
import { app, VAPID_KEY } from './firebase';
import { getMessaging, getToken, isSupported } from 'firebase/messaging';

export const registerAdminPush = async () => {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
    throw new Error('This browser does not support web push notifications.');
  }
  if (Notification.permission !== 'granted') {
    throw new Error('Allow notifications in your browser to enable alerts.');
  }

  if (!(await isSupported())) throw new Error('Push notifications are not supported in this browser.');

  const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  await navigator.serviceWorker.ready;
  const messaging = getMessaging(app);
  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
  if (!token) throw new Error('Could not register this phone for push notifications.');

  await api.post('/notifications/fcm-token', { token });
  localStorage.setItem('fcm_token', token);
  return { token, messaging, registration };
};
