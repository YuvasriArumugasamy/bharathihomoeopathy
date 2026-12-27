import { api } from '../utils/api';
import { customerService } from './customerService';
import { authStorage } from '../utils/authStorage';

const ORDERS_STORAGE_KEY = 'admin_orders_store';
const LEGACY_PRODUCTS_STORAGE_KEY = 'drBharathiProductsCatalog';

const compactOrdersForStorage = (orders) => orders.map(order => ({
  ...order,
  items: Array.isArray(order.items) ? order.items.map(item => ({
    ...item,
    image: typeof item.image === 'string' && item.image.startsWith('data:') ? '' : item.image,
    images: Array.isArray(item.images)
      ? item.images.filter(image => typeof image === 'string' && !image.startsWith('data:'))
      : item.images
  })) : order.items
}));

/**
 * Normalizes any order ID to a clean, reliable 6-digit number like "842005"
 */
export const formatOrderNumber = (raw) => {
  if (!raw) return String(Math.floor(100000 + Math.random() * 900000));
  const str = String(raw).trim();

  // Already a 6-digit number (e.g. 842005)
  if (/^\d{6}$/.test(str)) {
    return str;
  }

  // DHC-YYYYMMDD-XXXX (e.g. DHC-20260917-4911 -> "844911")
  const dhcMatch = str.match(/DHC-\d{8}-(\d{4})/i);
  if (dhcMatch && dhcMatch[1]) {
    return `84${dhcMatch[1]}`;
  }

  // Extract trailing digits or pad to 6 digits
  const allDigits = str.replace(/\D/g, '');
  if (allDigits.length >= 6) {
    return allDigits.slice(-6);
  }
  if (allDigits.length > 0) {
    return allDigits.padStart(6, '8');
  }

  // Deterministic fallback
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return String(100000 + (Math.abs(hash) % 900000));
};

export const getStoredOrders = () => {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Filter out any leftover demo mock orders and nulls, normalize ID to 6-digit number
        const cleaned = parsed.filter(o => 
          o && typeof o === 'object' &&
          !['ord-1001', 'ord-1002', 'ord-1003'].includes(o.id) && 
          !['894123', '894256', '894389'].includes(o.orderId) && 
          !['894123', '894256', '894389'].includes(o.orderNumber)
        );
        if (cleaned.length !== parsed.length) {
          saveStoredOrders(cleaned, false);
        }
        return cleaned.map(o => {
          const num = formatOrderNumber(o.orderNumber || o.orderId || o.id);
          return {
            ...o,
            originalOrderId: o.originalOrderId || o.orderId || o.orderNumber,
            orderId: num,
            orderNumber: num
          };
        });
      }
    }
  } catch (err) {
    console.warn("Could not read orders from storage:", err.message);
  }
  return [];
};

export const saveStoredOrders = (orders, emitEvents = true) => {
  const compactOrders = compactOrdersForStorage(orders);
  const serialized = JSON.stringify(compactOrders);
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, serialized);
  } catch (err) {
    try {
      // Remove the duplicate product cache left by older app versions, then retry.
      localStorage.removeItem(LEGACY_PRODUCTS_STORAGE_KEY);
      localStorage.setItem(ORDERS_STORAGE_KEY, serialized);
    } catch {
      try {
        // The backend is the source of truth; retain recent local orders if the cache is full.
        localStorage.removeItem(ORDERS_STORAGE_KEY);
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(compactOrders.slice(0, 50)));
      } catch (retryError) {
        console.warn('Could not save orders to local cache:', retryError.message);
      }
    }
  }
  if (emitEvents && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('orders_updated'));
    window.dispatchEvent(new Event('admin_notifications_updated'));
  }
};

/**
 * Filter orders strictly for the current patient / user
 * Ensures real-time data isolation so patients never see other people's orders
 */
export const getUserOrders = (user) => {
  const allOrders = getStoredOrders();
  if (!user) {
    const lastEmail = typeof localStorage !== 'undefined' ? localStorage.getItem('last_checkout_email') : null;
    if (lastEmail) {
      return allOrders.filter(o => {
        const oEmail = (o.userEmail || o.customer?.email || o.shippingAddress?.email || '').trim().toLowerCase();
        return oEmail === lastEmail.trim().toLowerCase();
      });
    }
    return [];
  }

  const userEmail = (user.email || '').trim().toLowerCase();
  const userPhone = (user.phone || '').replace(/\D/g, '');
  const userId = user._id || user.id || '';

  return allOrders.filter(order => {
    // 1. Matched by User ID
    if (userId && order.userId && String(order.userId) === String(userId)) return true;

    // 2. Matched by Email address
    const oEmail = (order.userEmail || order.customer?.email || order.shippingAddress?.email || '').trim().toLowerCase();
    if (userEmail && oEmail && oEmail === userEmail) return true;

    // 3. Matched by Phone number (last 10 digits comparison)
    const oPhone = (order.customer?.phone || order.shippingAddress?.phone || '').replace(/\D/g, '');
    if (userPhone && oPhone && (oPhone.endsWith(userPhone) || userPhone.endsWith(oPhone))) return true;

    return false;
  });
};

export const orderService = {
  getStoredOrders,
  saveStoredOrders,
  createOrder: async (payload) => {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const newOrderNumber = randomNum.toString();

    const newOrder = {
      id: 'ord-' + Date.now(),
      orderId: newOrderNumber,
      orderNumber: newOrderNumber,
      userId: payload.userId || null,
      userEmail: payload.userEmail || payload.shippingAddress?.email || '',
      createdAt: new Date().toISOString(),
      customer: {
        name: payload.shippingAddress?.fullName || 'Online Patient',
        phone: payload.shippingAddress?.phone || '',
        email: payload.shippingAddress?.email || '',
        city: `${payload.shippingAddress?.city || ''}, ${payload.shippingAddress?.state || ''}`.trim()
      },
      items: payload.items || [],
      total: payload.totalAmount || payload.total || 0,
      paymentMethod: payload.paymentMethod || 'ONLINE',
      paymentStatus: payload.paymentStatus || 'Pending',
      orderStatus: 'Pending',
      shippingAddress: payload.shippingAddress || {}
    };

    // The API is the source of truth for checkout. Do not create a local-only
    // order and tell the customer it was placed if the server rejected it.
    const res = await api.post('/orders', payload);
    if (!res?.data?._id) {
      throw new Error(res?.message || 'The order could not be saved. Please try again.');
    }

    const savedOrder = {
      ...newOrder,
      ...res.data,
      id: res.data._id,
      orderId: res.data.orderNumber || newOrder.orderId,
      orderNumber: res.data.orderNumber || newOrder.orderNumber,
      total: Number(res.data.totalAmount ?? res.data.total ?? newOrder.total),
      paymentStatus: res.data.paymentStatus || newOrder.paymentStatus,
      orderStatus: res.data.orderStatus || newOrder.orderStatus
    };
    saveStoredOrders([savedOrder, ...getStoredOrders()]);

    import('./cloudSyncService')
      .then(({ cloudSyncService }) => cloudSyncService.syncOrderToCloud(savedOrder))
      .catch(cErr => console.warn("Cloud sync error:", cErr.message));

    try {
      customerService.syncCustomer({
        name: savedOrder.customer?.name || newOrder.customer.name,
        email: savedOrder.guestEmail || newOrder.customer.email,
        phone: savedOrder.guestPhone || newOrder.customer.phone,
        city: savedOrder.shippingAddress?.city,
        state: savedOrder.shippingAddress?.state
      }, savedOrder.total);
    } catch (custErr) {
      console.warn("Could not sync customer on order:", custErr);
    }

    return {
      success: true,
      message: "Order placed successfully!",
      data: savedOrder
    };
  },

  getMyOrders: async (params = {}) => {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await api.get(`/orders/my-orders?${query}`);
      if (res && res.data && res.data.length > 0) return res;
    } catch {
      // Fallback
    }
    return { success: true, data: getStoredOrders() };
  },

  getMyPatientOrders: async (user) => {
    const localOrders = getUserOrders(user);
    const email = user?.email || (typeof localStorage !== 'undefined' ? localStorage.getItem('last_checkout_email') : '');
    try {
      const res = await api.get(`/orders/my-orders${email ? `?email=${encodeURIComponent(email)}` : ''}`);
      if (res && res.data && Array.isArray(res.data) && res.data.length > 0) {
        const remoteOrders = res.data.filter(Boolean).map(o => {
          const num = formatOrderNumber(o.orderNumber || o.orderId || o.id);
          return {
            ...o,
            id: num,
            orderId: num,
            orderNumber: num,
            total: o.totalAmount || o.total,
            status: o.orderStatus || o.status || 'Pending',
            paymentStatus: o.paymentStatus || 'Pending',
            customer: {
              name: o.shippingAddress?.fullName || o.guestName || user?.name || 'Online Patient',
              phone: o.shippingAddress?.phone || o.guestPhone || user?.phone || '',
              email: o.shippingAddress?.email || o.guestEmail || user?.email || ''
            }
          };
        });

        const mergedMap = new Map();
        [...localOrders, ...remoteOrders].forEach(o => {
          const key = String(o.orderNumber || o.orderId || o.id);
          if (!mergedMap.has(key)) {
            mergedMap.set(key, o);
          }
        });
        return Array.from(mergedMap.values());
      }
    } catch (err) {
      console.warn("Could not fetch patient orders from backend:", err.message);
    }
    return localOrders;
  },

  getMyOrderById: async (id) => {
    try {
      const email = localStorage.getItem('last_checkout_email') || '';
      const res = await api.get(`/orders/${encodeURIComponent(id)}${email ? `?email=${encodeURIComponent(email)}` : ''}`);
      if (res && res.data) return res;
    } catch {
      // Fallback
    }
    const found = getStoredOrders().find(o => o.id === id || o.orderId === id || o.orderNumber === id);
    if (found) return { success: true, data: found };
    throw new Error("Order not found");
  },

  trackOrder: async (orderNumber, phone) => {
    const response = await api.post('/orders/track', { orderNumber, phone });
    if (!response?.success || !response?.data) {
      throw new Error(response?.message || 'Could not find this order.');
    }
    return response.data;
  },

  cancelMyOrder: async (id) => {
    try {
      const res = await api.patch(`/orders/my-orders/${encodeURIComponent(id)}/cancel`, {});
      return res;
    } catch {
      const orders = getStoredOrders().map(o => (o.id === id || o.orderId === id) ? { ...o, orderStatus: 'Cancelled' } : o);
      saveStoredOrders(orders);
      return { success: true, message: 'Order cancelled successfully' };
    }
  },

  // ----------------------------------------------------
  // ADMIN PORTAL ORDERS OPERATIONS
  // ----------------------------------------------------
  getAdminOrders: async () => {
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin')) {
      return getStoredOrders();
    }
    const res = await api.get('/orders/admin/all?limit=1000');
    const payload = res?.data;
    const serverOrders = Array.isArray(payload) ? payload : payload?.data;
    if (Array.isArray(serverOrders)) {
      const remoteOrders = serverOrders.filter(Boolean).map(o => {
        const num = formatOrderNumber(o.orderNumber || o.orderId || o.id);
        return {
          ...o,
          id: o.id || o._id,
          originalOrderId: o.orderId || o.orderNumber || o.id,
          orderId: num,
          orderNumber: num,
          total: o.total || o.totalAmount || 0,
          customer: o.customer || {
            name: o.shippingAddress?.fullName || o.guestName || 'Online Patient',
            phone: o.shippingAddress?.phone || o.guestPhone || '',
            email: o.shippingAddress?.email || o.guestEmail || '',
            city: `${o.shippingAddress?.city || ''}, ${o.shippingAddress?.state || ''}`.trim()
          }
        };
      });
      saveStoredOrders(remoteOrders, false);
      return remoteOrders;
    }
    throw new Error('The server returned an invalid orders response');
  },

  updateAdminOrderStatus: async (id, newStatus) => {
    await api.patch(`/orders/${encodeURIComponent(id)}/status`, { orderStatus: newStatus });
    const orders = getStoredOrders().map(o => (o.id === id || o._id === id || o.orderId === id) ? { ...o, orderStatus: newStatus } : o);
    saveStoredOrders(orders);
    return { success: true, orderStatus: newStatus };
  },

  updateAdminPaymentStatus: async (id, newPaymentStatus) => {
    await api.patch(`/orders/${encodeURIComponent(id)}/payment-status`, { paymentStatus: newPaymentStatus });
    const orders = getStoredOrders().map(o => (o.id === id || o._id === id || o.orderId === id) ? { ...o, paymentStatus: newPaymentStatus } : o);
    saveStoredOrders(orders);
    return { success: true, paymentStatus: newPaymentStatus };
  },

  updateAdminOrderTracking: async (id, { courierPartner, trackingNumber, trackingUrl }) => {
    const res = await api.patch(`/orders/${encodeURIComponent(id)}/tracking`, {
      courierPartner,
      trackingNumber,
      trackingUrl
    });
    const savedCourier = res?.data?.courierPartner || courierPartner;
    const savedTracking = res?.data?.trackingNumber ?? trackingNumber;
    const savedUrl = res?.data?.trackingUrl || trackingUrl || 'https://www.tpcindia.com/';
    const orders = getStoredOrders().map(o =>
      (o.id === id || o._id === id || o.orderId === id)
        ? { ...o, courier: savedCourier, courierPartner: savedCourier, trackingNumber: savedTracking, trackingUrl: savedUrl }
        : o
    );
    saveStoredOrders(orders);
    return { success: true, data: { courierPartner: savedCourier, trackingNumber: savedTracking, trackingUrl: savedUrl } };
  }
};

export default orderService;
