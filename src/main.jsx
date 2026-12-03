import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App';
import './index.css';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { initializeErrorHandlers } from './utils/errorHandler';
import { reloadForFreshAssets } from './utils/lazyRetry';

// Initialize global error handlers
initializeErrorHandlers();

// Automatically recover if a newly deployed build invalidates cached Vite chunks.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  reloadForFreshAssets();
});

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '968192588862-u9i40gh2jtkqgen53e3s0jk1h6o421hh.apps.googleusercontent.com';

// Wake up Render backend server if it's sleeping (Free tier auto-sleeps after 15 mins)
const API_URL = import.meta.env.VITE_API_URL;
if (API_URL && API_URL.includes('render.com')) {
  // Silent ping to wake the server - don't block UI rendering
  fetch(API_URL, { method: 'HEAD' }).catch(() => {
    // Retry once after 5 seconds if initial ping fails
    setTimeout(() => fetch(API_URL, { method: 'HEAD' }).catch(() => {}), 5000);
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <CartProvider>
              <WishlistProvider>
                <App />
              </WishlistProvider>
            </CartProvider>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
