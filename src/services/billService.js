import { api } from '../utils/api';
import { productService } from './productService';

const BILLS_STORAGE_KEY = 'admin_bills_store';

export const getStoredBills = () => {
  try {
    const raw = localStorage.getItem(BILLS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage read errors
  }
  return [];
};

const saveStoredBills = (bills) => {
  try {
    localStorage.setItem(BILLS_STORAGE_KEY, JSON.stringify(bills.slice(0, 200)));
  } catch {
    // ignore quota errors
  }
};

export const billService = {
  getStoredBills,

  getBills: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.paymentMethod && params.paymentMethod !== 'All') query.set('paymentMethod', params.paymentMethod);

    const qs = query.toString();
    const res = await api.get(`/bills${qs ? `?${qs}` : ''}`);
    const list = Array.isArray(res?.data) ? res.data : [];
    if (!qs) saveStoredBills(list);
    return list;
  },

  createBill: async (payload) => {
    const res = await api.post('/bills', payload);
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || 'Failed to generate bill');
    }
    if (Array.isArray(res.updatedProducts) && res.updatedProducts.length > 0) {
      productService.applyStockUpdates(res.updatedProducts);
    }
    const existing = getStoredBills();
    saveStoredBills([res.data, ...existing.filter(b => (b._id || b.id) !== (res.data._id || res.data.id))]);
    return res;
  },

  cancelBill: async (billId) => {
    const res = await api.patch(`/bills/${encodeURIComponent(billId)}/cancel`, {});
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || 'Failed to cancel bill');
    }
    if (Array.isArray(res.updatedProducts) && res.updatedProducts.length > 0) {
      productService.applyStockUpdates(res.updatedProducts);
    }
    const existing = getStoredBills();
    saveStoredBills(existing.map(b => (b._id || b.id) === billId ? res.data : b));
    return res;
  },

  markBillPaid: async (billId, paymentMethod) => {
    const res = await api.patch(`/bills/${encodeURIComponent(billId)}/pay`, { paymentMethod });
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || 'Failed to mark bill as paid');
    }
    const existing = getStoredBills();
    saveStoredBills(existing.map(b => (b._id || b.id) === billId ? res.data : b));
    return res;
  },

  deleteBill: async (billId) => {
    const res = await api.delete(`/bills/${encodeURIComponent(billId)}`);
    if (!res?.success) {
      throw new Error(res?.message || 'Failed to delete bill');
    }
    const existing = getStoredBills();
    saveStoredBills(existing.filter(b => (b._id || b.id) !== billId));
    return res;
  }
};

export default billService;
