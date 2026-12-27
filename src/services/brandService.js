import { cloudSyncService } from './cloudSyncService';
import { api } from '../utils/api';

const BRANDS_STORAGE_KEY = 'admin_brands_store';

const sanitizeBrands = (brands) => {
  if (!Array.isArray(brands)) return [];
  return brands.map((b, idx) => {
    const id = b.id || b._id || `brand-${idx + 1}`;
    return {
      ...b,
      id,
      _id: b._id || id,
      name: (b.name || '').trim(),
      status: b.status || (b.isActive === false ? 'Inactive' : 'Active'),
      description: b.description || '',
      image: b.image || b.logo || ''
    };
  });
};

export const getStoredBrands = () => {
  try {
    const raw = localStorage.getItem(BRANDS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return sanitizeBrands(parsed);
      }
    }
  } catch (err) {
    console.warn("Could not read brands from storage:", err.message);
  }
  return [];
};

export const saveStoredBrands = (brands) => {
  try {
    const sanitized = sanitizeBrands(brands);
    localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(sanitized));
    window.dispatchEvent(new CustomEvent('drBharathiBrandsUpdated', { detail: sanitized }));
    window.dispatchEvent(new Event('storage'));
    cloudSyncService.syncBrandsToCloud(sanitized);
  } catch (err) {
    console.warn("Could not save brands to storage:", err.message);
  }
};

export const brandService = {
  getBrands: async () => {
    try {
      const res = await api.get('/brands');
      const list = Array.isArray(res?.data) ? res.data : [];
      if (list.length > 0) saveStoredBrands(list);
      return sanitizeBrands(list);
    } catch {
      return getStoredBrands();
    }
  },

  getAdminBrands: async () => {
    try {
      const res = await api.get('/brands/admin/all');
      const list = Array.isArray(res?.data) ? res.data : [];
      if (list.length > 0) saveStoredBrands(list);
      return sanitizeBrands(list);
    } catch {
      return getStoredBrands();
    }
  },

  createAdminBrand: async (brandData) => {
    try {
      const res = await api.post('/brands', brandData);
      const created = res?.data;
      if (created) {
        const updated = [...getStoredBrands(), created];
        saveStoredBrands(updated);
        return { success: true, data: created };
      }
    } catch (err) {
      if (err?.status) return { success: false, message: err.message };
    }

    const brands = getStoredBrands();
    const generatedId = brandData.id || ('brand-' + Date.now());
    const newBrand = {
      ...brandData,
      id: generatedId,
      _id: brandData._id || generatedId,
      name: (brandData.name || '').trim(),
      status: brandData.status || 'Active',
      description: brandData.description || '',
      image: brandData.image || brandData.logo || '',
      createdAt: new Date().toISOString().slice(0, 10),
      productCount: 0
    };
    saveStoredBrands([...brands, newBrand]);
    return { success: true, data: newBrand };
  },

  updateAdminBrand: async (id, brandData) => {
    if (!id) return { success: false };
    try {
      const res = await api.put(`/brands/${id}`, brandData);
      if (res?.data) {
        const brands = getStoredBrands();
        const updated = brands.map(b => (b._id === id || b.id === id ? { ...b, ...res.data } : b));
        saveStoredBrands(updated);
        return { success: true, data: res.data };
      }
    } catch (err) {
      if (err?.status) return { success: false, message: err.message };
    }

    const brands = getStoredBrands();
    const updated = brands.map(b => {
      const match = (b.id && b.id === id) || (b._id && b._id === id) || (b.slug && b.slug === id) || (b.name && b.name.toLowerCase() === (brandData.name || '').toLowerCase());
      return match ? { ...b, ...brandData, id: b.id || id, _id: b._id || id } : b;
    });
    saveStoredBrands(updated);
    return { success: true, data: brandData };
  },

  deleteAdminBrand: async (id) => {
    if (!id) return { success: false };
    try {
      await api.delete(`/brands/${id}`);
    } catch (err) {
      if (err?.status && err.status !== 404) return { success: false, message: err.message };
    }

    const brands = getStoredBrands();
    const updated = brands.filter(b => {
      const match = (b.id && b.id === id) || (b._id && b._id === id) || (b.slug && b.slug === id);
      return !match;
    });
    saveStoredBrands(updated);
    return { success: true };
  },

  resetToDefaultBrands: () => {
    saveStoredBrands([]);
    return [];
  }
};

export default brandService;
