import React, { createContext, useContext, useState, useEffect } from 'react';
import { authStorage } from '../utils/authStorage';
import { api } from '../utils/api';
import { customerService } from '../services/customerService';

const AuthContext = createContext(null);

const isCurrentPathAdmin = () => {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.toLowerCase().startsWith('/admin');
};

const isLocalDevelopment = () => import.meta.env.DEV && typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const AuthProvider = ({ children }) => {
  const [patientUser, setPatientUser] = useState(() => authStorage.getPatientUser());
  const [adminUser, setAdminUser] = useState(() => authStorage.getAdminUser());
  const [loading, setLoading] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('register'); // 'register' | 'login'

  const openAuthModal = (tab = 'register') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  useEffect(() => {
    // Remove legacy fake sessions created by older production builds. They are
    // not server-issued credentials and must not keep customers signed in.
    if (!isLocalDevelopment()) {
      const token = authStorage.getPatientToken();
      if (token?.startsWith('patient_token_') || token?.startsWith('patient_jwt_google_')) {
        authStorage.clearPatientAuth();
        setPatientUser(null);
      }
    }

    const syncAuth = () => {
      setPatientUser(authStorage.getPatientUser());
      setAdminUser(authStorage.getAdminUser());
    };

    window.addEventListener('drBharathiPatientAuthUpdated', syncAuth);
    window.addEventListener('drBharathiAdminAuthUpdated', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('drBharathiPatientAuthUpdated', syncAuth);
      window.removeEventListener('drBharathiAdminAuthUpdated', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const login = async (email, password, options = {}) => {
    setLoading(true);
    try {
      const isTryingAdmin = options.isAdminLogin || email.toLowerCase().includes('admin') || isCurrentPathAdmin();
      let adminBackendError = null;

      // Check if backend API is reachable
      try {
        const backendEmail = isTryingAdmin && email.trim().toLowerCase() === 'admin'
          ? 'admin@drbharathi.com'
          : email;
        const res = await api.post('/auth/login', { email: backendEmail, password });
        const loginUser = res?.data?.data?.user || res?.data?.user;
        const loginToken = res?.data?.data?.token || res?.data?.token;
        if (loginUser && loginToken) {
          if (isTryingAdmin && loginUser.role !== 'admin') {
            authStorage.clearAdminAuth();
            setAdminUser(null);
            setLoading(false);
            return { success: false, message: 'This account does not have administrator access.' };
          }
          if (loginUser.role === 'admin') {
            authStorage.setAdminToken(loginToken);
            authStorage.setAdminUser(loginUser);
            setAdminUser(loginUser);
          } else {
            authStorage.setPatientToken(loginToken);
            authStorage.setPatientUser(loginUser);
            setPatientUser(loginUser);
          }
          setLoading(false);
          return { success: true, user: loginUser };
        }
      } catch (backendErr) {
        adminBackendError = backendErr;
        console.warn("Backend login unavailable:", backendErr.message);

        // Local demo sessions are only useful while developing. Never report a
        // production login as successful when the server could not authenticate it.
        if (!isTryingAdmin && isLocalDevelopment() && !backendErr.status) {
          const formattedName = email
            ? email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
            : 'Patient';
          const patientAccount = {
            _id: 'usr-' + Date.now(),
            name: formattedName,
            email,
            role: 'customer',
            phone: ''
          };
          authStorage.setPatientToken('patient_token_' + Date.now());
          authStorage.setPatientUser(patientAccount);
          setPatientUser(patientAccount);
          setLoading(false);
          return { success: true, user: patientAccount };
        }
      }

      // Admin mutations require a server-verified JWT. Do not create a local
      // demo token that the protected Express routes will reject.
      if (isTryingAdmin) {
        authStorage.clearAdminAuth();
        setAdminUser(null);
        setLoading(false);
        return {
          success: false,
          message: adminBackendError?.message || 'The backend did not return a valid administrator session.'
        };
      }

      setLoading(false);
      return {
        success: false,
        message: adminBackendError?.message || 'Unable to sign in. Please check your details and try again.'
      };
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.message || 'Login failed' };
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      try {
        const res = await api.post('/auth/register', {
          ...userData,
          name: userData.name || `${userData.firstName || ''} ${userData.lastName || ''}`.trim()
        });
        const regUser = res?.data?.data?.user || res?.data?.user;
        const regToken = res?.data?.data?.token || res?.data?.token;
        if (regUser && regToken) {
          authStorage.setPatientToken(regToken);
          authStorage.setPatientUser(regUser);
          setPatientUser(regUser);
          try {
            customerService.syncCustomer(userData);
          } catch (e) {
            console.warn("Could not sync customer on register:", e);
          }
          setLoading(false);
          return { success: true, user: regUser };
        }
        setLoading(false);
        return { success: false, message: 'Registration could not be completed. Please try again.' };
      } catch (backendErr) {
        console.warn("Backend register unavailable, proceeding with local registration:", backendErr.message);

        if (!isLocalDevelopment() || backendErr.status) {
          setLoading(false);
          return { success: false, message: backendErr.message || 'Registration failed. Please try again.' };
        }
      }

      const registeredPatient = {
        _id: 'usr-' + Date.now(),
        name: `${userData.firstName} ${userData.lastName || ''}`.trim(),
        email: userData.email,
        phone: userData.phone || '',
        role: 'customer'
      };

      authStorage.setPatientToken('patient_token_' + Date.now());
      authStorage.setPatientUser(registeredPatient);
      setPatientUser(registeredPatient);
      try {
        customerService.syncCustomer(userData);
      } catch (e) {
        console.warn("Could not sync customer on register:", e);
      }
      setLoading(false);
      return { success: true, user: registeredPatient };
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const logout = (explicitScope) => {
    const scope = explicitScope || (isCurrentPathAdmin() ? 'admin' : 'patient');
    if (scope === 'admin') {
      authStorage.clearAdminAuth();
      setAdminUser(null);
    } else {
      authStorage.clearPatientAuth();
      setPatientUser(null);
    }
  };

  const googleLogin = async (credential) => {
    setLoading(true);
    try {
      try {
        const res = await api.post('/auth/google-login', { credential });
        const userObj = res?.data?.data?.user || res?.data?.user;
        const tokenObj = res?.data?.data?.token || res?.data?.token;

        if (userObj && tokenObj) {
          authStorage.setPatientToken(tokenObj);
          authStorage.setPatientUser(userObj);
          setPatientUser(userObj);
          setLoading(false);
          return { success: true, user: userObj };
        }
      } catch (backendErr) {
        console.warn("Backend Google login failed:", backendErr.message);
        setLoading(false);
        return { success: false, message: backendErr.message || 'Google sign-in could not be verified. Please try again.' };
      }

      setLoading(false);
      return { success: false, message: 'Could not resolve Google profile.' };
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.message || 'Google login failed' };
    }
  };

  // Context-aware user resolution
  const user = isCurrentPathAdmin() ? adminUser : patientUser;
  const isAuthenticated = !!(isCurrentPathAdmin() ? adminUser : patientUser);
  const isAdmin = !!(adminUser && adminUser.role === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        patientUser,
        adminUser,
        isAuthenticated,
        isAdmin,
        loading,
        login,
        register,
        logout,
        googleLogin,
        isAuthModalOpen,
        authModalTab,
        setAuthModalTab,
        openAuthModal,
        closeAuthModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
