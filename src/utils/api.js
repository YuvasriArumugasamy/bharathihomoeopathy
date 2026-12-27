import { authStorage } from './authStorage';

const isLocalhost = typeof window !== 'undefined' && (
  window.location.hostname === 'localhost' || 
  window.location.hostname === '127.0.0.1'
);

const API_BASE_URL = isLocalhost
  ? (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  : 'https://bharathihomoeopathy.onrender.com/api';

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const isCurrentAdminPath = typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/admin');
    const isAdminProtectedEndpoint = endpoint.includes('/admin') || endpoint === '/appointments' || (endpoint.startsWith('/appointments/') && !endpoint.includes('/appointments/my'));

    let token = isCurrentAdminPath ? authStorage.getAdminToken() : authStorage.getToken();

    if (isAdminProtectedEndpoint && (!token || token.startsWith('demo_') || token.startsWith('patient_'))) {
      token = authStorage.getAdminToken();
    }

    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 45000;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: options.signal || controller.signal
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 && endpoint !== '/auth/login') {
          if (isCurrentAdminPath) {
            authStorage.clearAdminAuth();
          } else {
            authStorage.clearPatientAuth();
          }
        }
        const error = new Error(data.message || `Request failed with status ${response.status}`);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (error) {
      if (error?.name === 'AbortError') {
        throw new Error('Request timed out. Server is busy or waking up—please try again.');
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) });
  }

  put(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) });
  }

  patch(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient(API_BASE_URL);
export default api;
