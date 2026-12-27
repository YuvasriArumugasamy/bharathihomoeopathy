// Register click handling before loading Firebase Messaging so the SDK does not replace it.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || event.notification.data?.link || "/admin/notifications";
  const urlToOpen = new URL(target, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          client.navigate?.(urlToOpen);
          return client.focus();
        }
      }
      return clients.openWindow ? clients.openWindow(urlToOpen) : undefined;
    })
  );
});

// Firebase Cloud Messaging Service Worker
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

// Initialize Firebase in the service worker
firebase.initializeApp({
  apiKey: "AIzaSyDmRSGf8QmlTd25U6AAltyeT3M_8y4FMWQ",
  authDomain: "bharathi-homoeopathy-clinic.firebaseapp.com",
  projectId: "bharathi-homoeopathy-clinic",
  storageBucket: "bharathi-homoeopathy-clinic.firebasestorage.app",
  messagingSenderId: "321280159922",
  appId: "1:321280159922:web:163fa0417b0abc8e3299ab",
  measurementId: "G-1CFVD5NQP3"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Received background message: ", payload);

  // FCM automatically displays notification payloads while the page is in the background.
  // Avoid showing a second copy; this handler only displays data-only messages.
  if (payload.notification) return;

  const notificationTitle = payload.data?.title || "Dr. Bharathi's Homeo Care";
  const notificationOptions = {
    body: payload.data?.body || payload.data?.message || "You have a new update regarding your consultation or order.",
    icon: "/logo.png",
    badge: "/favicon.png",
    data: { ...payload.data, url: payload.data?.url || payload.data?.link || "/admin/notifications" }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
