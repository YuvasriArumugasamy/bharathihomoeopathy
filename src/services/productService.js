import { api } from '../utils/api';
import { authStorage } from '../utils/authStorage';
import { isLegacyTestProduct } from '../utils/catalogCleanup';
import { getStoredCategories } from './categoryService';

const PRODUCTS_STORAGE_KEY = 'admin_products_store';
const LEGACY_PRODUCTS_STORAGE_KEY = 'drBharathiProductsCatalog';
const ADMIN_PRODUCTS_CACHE_TTL_MS = 60_000;
const PUBLIC_CATALOG_CACHE_TTL_MS = 60_000;
let cachedAdminProducts = null;
let cachedAdminProductsAt = 0;
let adminProductsRequest = null;
let cachedPublicCatalog = null;
let cachedPublicCatalogAt = 0;
let publicCatalogRequest = null;

const resolveOfferPrice = (regularPrice, rawOffer) => {
  const parsed = rawOffer != null ? Number(rawOffer) : regularPrice;
  return (parsed === 0 && regularPrice > 0) ? regularPrice : parsed;
};

const normalizePublicProduct = (product) => {
  const regularPrice = Number(product.price ?? product.regularPrice ?? 0);
  const offerPrice = resolveOfferPrice(regularPrice, product.effectivePrice ?? product.salePrice ?? product.offerPrice);
  const images = Array.isArray(product.images)
    ? product.images.filter(image => typeof image === 'string' && image.trim())
    : [];
  const image = product.image || images[0] || '';
  return {
    ...product,
    id: String(product._id || product.id),
    category: typeof product.category === 'object'
      ? (product.category?.name || '')
      : (product.category || ''),
    images: images.length > 0 ? images : (image ? [image] : []),
    image,
    regularPrice,
    originalPrice: regularPrice,
    offerPrice,
    salePrice: offerPrice,
    price: offerPrice,
    status: product.isActive === false ? 'Inactive' : (product.status || 'Active'),
    stock: Number(product.stock ?? 0),
    ingredients: Array.isArray(product.ingredients) ? product.ingredients : []
  };
};

const syncPublicCatalogStorage = (liveProducts) => {
  try {
    const compactLive = liveProducts.map(product => ({
      ...product,
      image: typeof product.image === 'string' && product.image.startsWith('data:') ? '' : product.image,
      images: Array.isArray(product.images)
        ? product.images.filter(image => typeof image === 'string' && !image.startsWith('data:'))
        : product.images
    }));
    localStorage.setItem(LEGACY_PRODUCTS_STORAGE_KEY, JSON.stringify(compactLive));

    const rawAdmin = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (rawAdmin !== null) {
      const parsedAdmin = JSON.parse(rawAdmin);
      if (Array.isArray(parsedAdmin)) {
        // Remove stale Active/ghost entries that no longer exist in MongoDB, while keeping Draft/Inactive rows.
        const nonPublicRows = parsedAdmin.filter(p => p && (p.status === 'Draft' || p.status === 'Inactive' || p.isActive === false));
        const liveIds = new Set(compactLive.map(p => String(p.id || p._id || '')));
        const merged = [
          ...compactLive,
          ...nonPublicRows.filter(p => !liveIds.has(String(p.id || p._id || '')))
        ];
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(merged));
      }
    } else {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(compactLive));
    }
  } catch {
    // Ignore storage quota errors on compact cache sync
  }
};

const getStoredProducts = () => {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter(product => !isLegacyTestProduct(product));
        if (cleaned.length !== parsed.length) saveStoredProducts(cleaned);
        return cleaned;
      }
    }
  } catch (err) {
    console.warn("Failed to load products from storage:", err.message);
  }
  // Return empty array instead of seed data - admin will create real products
  return [];
};

const saveStoredProducts = (products) => {
  cachedAdminProducts = products;
  cachedAdminProductsAt = Date.now();
  cachedPublicCatalog = null;
  cachedPublicCatalogAt = 0;
  
  // Remove base64 images to save space
  const compactProducts = products.map(product => ({
    ...product,
    image: typeof product.image === 'string' && product.image.startsWith('data:') ? '' : product.image,
    images: Array.isArray(product.images)
      ? product.images.filter(image => typeof image === 'string' && !image.startsWith('data:'))
      : product.images
  }));
  
  // Limit cache to latest 100 products to avoid quota issues
  const limitedProducts = compactProducts.slice(0, 100);
  
  const serialized = JSON.stringify(limitedProducts);
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, serialized);
    // Try to save to legacy key, but don't fail if quota exceeded
    try {
      localStorage.setItem(LEGACY_PRODUCTS_STORAGE_KEY, serialized);
    } catch {
      // Silently ignore legacy storage failure
    }
  } catch (err) {
    console.warn('Could not persist product cache (quota exceeded):', err.message);
    // Try clearing old data and retry
    try {
      localStorage.removeItem(LEGACY_PRODUCTS_STORAGE_KEY);
      localStorage.removeItem('drBharathiProductsCatalog');
      localStorage.setItem(PRODUCTS_STORAGE_KEY, serialized);
    } catch (retryError) {
      console.error('localStorage quota exceeded even after cleanup. Consider reducing cached data.');
    }
  }
  window.dispatchEvent(new CustomEvent('drBharathiProductsUpdated', { detail: products }));
  window.dispatchEvent(new CustomEvent('products_updated', { detail: products }));
  window.dispatchEvent(new Event('storage'));
};

export const getCachedAdminProducts = () => {
  const products = getStoredProducts();
  if (!cachedAdminProducts) {
    cachedAdminProducts = products;
    // Local data should render instantly, but still trigger a live refresh.
    cachedAdminProductsAt = 0;
  }
  return cachedAdminProducts;
};

const getInventoryStockMap = () => {
  try {
    const raw = localStorage.getItem('admin_inventory_store');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const map = {};
        parsed.forEach(item => {
          if (item.productId) map[item.productId] = Number(item.currentStock);
          if (item.sku) map[item.sku] = Number(item.currentStock);
          if (item.id) map[item.id] = Number(item.currentStock);
        });
        return map;
      }
    }
  } catch {
    // ignore
  }
  return {};
};

const ensureSharedCategory = async (categoryValue) => {
  if (!categoryValue || /^[0-9a-fA-F]{24}$/.test(String(categoryValue))) return;
  const categoryName = String(categoryValue).trim();
  if (/^medical--$/i.test(categoryName)) return;
  const remote = await api.get('/categories?minimal=1');
  const remoteCategories = Array.isArray(remote?.data) ? remote.data : [];
  const alreadySaved = remoteCategories.some(category =>
    String(category.name || '').trim().toLowerCase() === categoryName.toLowerCase() ||
    String(category.slug || '').trim().toLowerCase() === categoryName.toLowerCase()
  );
  if (alreadySaved) return;

  const localCategory = getStoredCategories().find(category =>
    String(category.name || '').trim().toLowerCase() === categoryName.toLowerCase() ||
    String(category.slug || '').trim().toLowerCase() === categoryName.toLowerCase()
  );
  const categoryPayload = localCategory || {
    name: categoryName,
    slug: categoryName.toLowerCase().replace(/[\s\W-]+/g, '-'),
    description: '',
    image: ''
  };
  const created = await api.post('/categories', categoryPayload);
  if (!created?.success || !created?.data?._id) {
    throw new Error(created?.message || `Category "${categoryName}" could not be saved to the shared catalog.`);
  }
};

export const productService = {
  // Public customer catalogue with live storage fallback
  getProducts: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      if (params.search) queryParams.append('search', params.search);
      if (params.category && params.category !== 'All Products') queryParams.append('category', params.category);
      if (params.sort) queryParams.append('sort', params.sort);
      if (params.minPrice) queryParams.append('minPrice', params.minPrice);
      if (params.maxPrice) queryParams.append('maxPrice', params.maxPrice);

      const res = await api.get(`/products?${queryParams.toString()}`);
      if (res?.success && Array.isArray(res.data)) {
        // The API is the shared catalog. Do not replace a successful empty
        // response with potentially stale browser-local products.
        const cleaned = res.data
          .filter(product => !isLegacyTestProduct(product))
          .map(normalizePublicProduct);
        return { ...res, data: cleaned };
      }
    } catch (err) {
      // Backend unavailable, seamless local storage fallback
    }

    let products = getStoredProducts().filter(p => p.status === 'Active');

    if (params.search) {
      const q = params.search.toLowerCase();
      products = products.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.shortDescription?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      );
    }

    if (params.category && params.category !== 'All Products' && params.category !== 'all') {
      products = products.filter(p => p.category === params.category);
    }

    if (params.minPrice) products = products.filter(p => (p.offerPrice || p.regularPrice) >= Number(params.minPrice));
    if (params.maxPrice) products = products.filter(p => (p.offerPrice || p.regularPrice) <= Number(params.maxPrice));

    if (params.sort) {
      if (params.sort === 'priceLow' || params.sort === 'price-low') products.sort((a, b) => (a.offerPrice || a.regularPrice) - (b.offerPrice || b.regularPrice));
      else if (params.sort === 'priceHigh' || params.sort === 'price-high') products.sort((a, b) => (b.offerPrice || b.regularPrice) - (a.offerPrice || a.regularPrice));
      else if (params.sort === 'nameAZ' || params.sort === 'name-az') products.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      else if (params.sort === 'nameZA' || params.sort === 'name-za') products.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
    }

    // Normalizing price & live inventory stock fields for store components
    const stockMap = getInventoryStockMap();
    const mapped = products.map(p => {
      const liveStock = stockMap[p.id] !== undefined 
        ? stockMap[p.id] 
        : (stockMap[p.sku] !== undefined ? stockMap[p.sku] : (p.stock !== undefined ? p.stock : 10));
      return {
        ...p,
        stock: liveStock,
        price: p.offerPrice || p.regularPrice,
        originalPrice: p.regularPrice,
        salePrice: p.offerPrice
      };
    });

    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 12;
    const total = mapped.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const paginated = mapped.slice((page - 1) * limit, page * limit);

    return {
      success: true,
      data: paginated,
      pagination: { page, limit, total, totalPages }
    };
  },

  getCachedProducts: () => {
    if (Array.isArray(cachedPublicCatalog) && cachedPublicCatalog.length > 0) {
      return cachedPublicCatalog;
    }
    try {
      const legacyRaw = localStorage.getItem(LEGACY_PRODUCTS_STORAGE_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter(p => p && !isLegacyTestProduct(p) && p.status !== 'Draft' && p.status !== 'Inactive' && p.isActive !== false)
            .map(normalizePublicProduct);
        }
      }
    } catch {
      // ignore storage errors
    }
    return getStoredProducts()
      .filter(p => p && p.status !== 'Draft' && p.status !== 'Inactive' && p.isActive !== false)
      .map(normalizePublicProduct);
  },

  getAllProducts: async ({ force = false } = {}) => {
    if (!force && cachedPublicCatalog && Date.now() - cachedPublicCatalogAt < PUBLIC_CATALOG_CACHE_TTL_MS) {
      return cachedPublicCatalog;
    }

    if (!force && publicCatalogRequest) {
      return publicCatalogRequest;
    }

    const requestPromise = (async () => {
      try {
        const firstRes = await api.get('/products?page=1&limit=50', { timeoutMs: 12000 });
        if (firstRes?.success && Array.isArray(firstRes.data)) {
          const allItems = [...firstRes.data];
          const totalPages = Number(firstRes?.pagination?.totalPages) || 1;
          if (totalPages > 1) {
            const remaining = await Promise.all(
              Array.from({ length: totalPages - 1 }, (_, idx) =>
                api.get(`/products?page=${idx + 2}&limit=50`, { timeoutMs: 12000 })
              )
            );
            remaining.forEach(pageRes => {
              if (pageRes?.success && Array.isArray(pageRes.data)) {
                allItems.push(...pageRes.data);
              }
            });
          }

          const normalized = allItems
            .filter(product => !isLegacyTestProduct(product))
            .map(normalizePublicProduct);
          const byId = new Map(normalized.map(product => [String(product.id || product._id), product]));
          const deduped = [...byId.values()];

          cachedPublicCatalog = deduped;
          cachedPublicCatalogAt = Date.now();
          syncPublicCatalogStorage(deduped);
          return deduped;
        }
      } catch (err) {
        // Fallback only when backend API is unreachable
      }

      return getStoredProducts()
        .filter(p => p && p.status !== 'Draft' && p.status !== 'Inactive' && p.isActive !== false)
        .map(normalizePublicProduct);
    })();

    publicCatalogRequest = requestPromise;
    try {
      return await requestPromise;
    } finally {
      if (publicCatalogRequest === requestPromise) {
        publicCatalogRequest = null;
      }
    }
  },

  getProductById: async (id) => {
    try {
      const res = await api.get(`/products/${id}`);
      if (res?.success && res.data) {
        return {
          ...normalizePublicProduct(res.data),
          id: String(res.data._id || res.data.id || id)
        };
      }
    } catch {
      // Fallback
    }

    const found = getStoredProducts().find(p => p.id === id || p.slug === id || p._id === id);
    if (found) {
      const stockMap = getInventoryStockMap();
      const liveStock = stockMap[found.id] !== undefined 
        ? stockMap[found.id] 
        : (stockMap[found.sku] !== undefined ? stockMap[found.sku] : (found.stock !== undefined ? found.stock : 10));
      return {
        ...found,
        stock: liveStock,
        price: found.offerPrice || found.regularPrice,
        originalPrice: found.regularPrice,
        salePrice: found.offerPrice
      };
    }
    throw new Error("Product not found");
  },

  getFeaturedProducts: async (limit = 8) => {
    try {
      const res = await api.get(`/products/featured?limit=${limit}`);
      if (res?.success && Array.isArray(res.data)) {
        return res.data.filter(product => !isLegacyTestProduct(product)).map(normalizePublicProduct);
      }
    } catch {
      // Fallback
    }
    const stockMap = getInventoryStockMap();
    return getStoredProducts()
      .filter(p => p.isFeatured || p.isBestSeller)
      .slice(0, limit)
      .map(p => ({
        ...p,
        stock: stockMap[p.id] !== undefined ? stockMap[p.id] : (p.stock !== undefined ? p.stock : 10),
        price: p.offerPrice || p.regularPrice,
        originalPrice: p.regularPrice,
        salePrice: p.offerPrice
      }));
  },

  getBestSellers: async (limit = 8) => {
    try {
      const res = await api.get(`/products/bestsellers?limit=${limit}`);
      if (res?.success && Array.isArray(res.data)) {
        return res.data.filter(product => !isLegacyTestProduct(product)).map(normalizePublicProduct);
      }
    } catch {
      // Fallback
    }
    const stockMap = getInventoryStockMap();
    return getStoredProducts()
      .filter(p => p.isBestSeller)
      .slice(0, limit)
      .map(p => ({
        ...p,
        stock: stockMap[p.id] !== undefined ? stockMap[p.id] : (p.stock !== undefined ? p.stock : 10),
        price: p.offerPrice || p.regularPrice,
        originalPrice: p.regularPrice,
        salePrice: p.offerPrice
      }));
  },

  // ----------------------------------------------------
  // ADMIN PORTAL CRUD OPERATIONS
  // ----------------------------------------------------
  getAdminProducts: async (options = {}) => {
    const forceRefresh = Boolean(options?.forceRefresh);
    const localProducts = getStoredProducts();
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin')) {
      return localProducts;
    }
    if (authStorage.isDemoMode()) {
      return localProducts;
    }
    if (!forceRefresh && cachedAdminProducts && Date.now() - cachedAdminProductsAt < ADMIN_PRODUCTS_CACHE_TTL_MS) {
      return cachedAdminProducts;
    }
    if (!adminProductsRequest) {
      adminProductsRequest = (async () => {
        try {
          const res = await api.get('/products/admin/all?limit=1000');
          if (res && Array.isArray(res.data)) {
            const cleaned = res.data
              .filter(product => !isLegacyTestProduct(product))
              .map(product => {
                const regularPrice = Number(product.price ?? product.regularPrice ?? 0);
                const offerPrice = resolveOfferPrice(regularPrice, product.salePrice ?? product.offerPrice);
                return {
                  ...product,
                  id: String(product._id || product.id),
                  regularPrice,
                  offerPrice
                };
              });
            saveStoredProducts(cleaned);
            return cleaned;
          }
        } catch {
          // Backend offline or sleeping, use the persistent local store.
        }
        return localProducts;
      })();
    }
    try {
      return await adminProductsRequest;
    } finally {
      adminProductsRequest = null;
    }
  },

  createAdminProduct: async (productData) => {
    if (isLegacyTestProduct(productData)) {
      throw new Error('Test and demo products cannot be added to the catalog.');
    }
    
    const current = getStoredProducts();
    
    // Create temporary local product immediately for instant UI update
    const tempProduct = {
      ...productData,
      _id: 'temp-' + Date.now(),
      id: 'temp-' + Date.now(),
      category: productData.category,
      regularPrice: Number(productData.regularPrice),
      offerPrice: resolveOfferPrice(
        Number(productData.regularPrice),
        productData.offerPrice
      ),
      stock: Number(productData.stock),
      status: productData.isActive === false ? 'Inactive' : 'Active',
      createdAt: productData.createdAt || new Date().toISOString().slice(0, 10),
      _syncing: true // Flag to show it's being saved to backend
    };
    
    // Save locally first for instant UI feedback
    saveStoredProducts([tempProduct, ...current]);
    
    try {
      // Ensure category exists first
      await ensureSharedCategory(productData.category);
      
      // Use longer timeout for product creation (90 seconds)
      const res = await api.post('/products', productData, { timeoutMs: 90000 });
      
      if (!res?.success || !res?.data?._id) {
        throw new Error(res?.message || 'The product was not saved to the shared catalog.');
      }

      const newProduct = {
        ...res.data,
        ...productData,
        _id: String(res.data._id),
        id: String(res.data._id),
        category: productData.category,
        regularPrice: Number(res.data.price ?? productData.regularPrice),
        offerPrice: resolveOfferPrice(
          Number(res.data.price ?? productData.regularPrice),
          res.data.salePrice ?? productData.offerPrice
        ),
        stock: Number(res.data.stock ?? productData.stock),
        status: res.data.isActive === false ? 'Inactive' : 'Active',
        createdAt: res.data.createdAt || productData.createdAt || new Date().toISOString().slice(0, 10)
      };
      
      console.log('✅ Product saved to backend successfully:', newProduct.name);
      
      // Replace temp product with real backend product
      saveStoredProducts([newProduct, ...current.filter(p => p.id !== tempProduct.id)]);
      return { success: true, data: newProduct };
    } catch (error) {
      console.error('❌ Product backend save failed:', error.message);
      
      // Remove temp product on error
      saveStoredProducts(current.filter(p => p.id !== tempProduct.id));
      
      // Re-throw error so UI can show notification
      throw error;
    }
  },

  updateAdminProduct: async (id, productData) => {
    if (!id) return { success: false, error: 'Product ID required' };
    const current = getStoredProducts();
    const localProduct = current.find(p => (p.id && p.id === id) || (p._id && p._id === id));
    const backendId = /^[0-9a-fA-F]{24}$/.test(id) ? id : (localProduct?.sku || productData.sku || localProduct?.slug || productData.slug);
    await ensureSharedCategory(productData.category);
    let res;
    try {
      res = await api.put(`/products/${encodeURIComponent(backendId)}`, productData);
    } catch (err) {
      // A browser-only legacy row has no Mongo record yet. Publish it once by SKU.
      if (err?.status !== 404) throw err;
      res = await api.post('/products', productData);
    }
    if (!res?.success || !res?.data?._id) throw new Error(res?.message || 'The product update was not saved to the shared catalog.');

    const persisted = {
      ...localProduct,
      ...productData,
      ...res.data,
      id: String(res.data._id),
      _id: String(res.data._id),
      category: productData.category,
      regularPrice: Number(res.data.price ?? productData.regularPrice),
      offerPrice: resolveOfferPrice(
        Number(res.data.price ?? productData.regularPrice),
        res.data.salePrice ?? productData.offerPrice
      ),
      status: res.data.isActive === false ? 'Inactive' : 'Active'
    };
    saveStoredProducts(current.map(p =>
      (p.id && p.id === id) || (p._id && p._id === id) || (p.sku && p.sku === persisted.sku)
        ? persisted
        : p
    ));
    return { success: true, data: persisted };
  },

  restockAdminProduct: async (id, stock) => {
    if (!id) throw new Error('Product ID required.');
    const quantity = Number(stock);
    if (!Number.isFinite(quantity) || quantity < 0) throw new Error('Stock must be a non-negative number.');

    const response = await api.patch(`/products/${encodeURIComponent(id)}/stock`, { stock: quantity });
    if (!response?.success || !response?.data?._id) {
      throw new Error(response?.message || 'The restock was not saved.');
    }

    const current = getStoredProducts();
    const products = current.length ? current : (Array.isArray(cachedAdminProducts) ? cachedAdminProducts : []);
    const savedProduct = products.find(product => String(product.id || product._id) === String(id));
    const persisted = {
      ...savedProduct,
      ...response.data,
      id: String(response.data._id),
      _id: String(response.data._id),
      category: savedProduct?.category || response.data.category,
      regularPrice: Number(response.data.price ?? savedProduct?.regularPrice ?? 0),
      offerPrice: resolveOfferPrice(
        Number(response.data.price ?? savedProduct?.regularPrice ?? 0),
        response.data.salePrice ?? savedProduct?.offerPrice
      ),
      status: response.data.isActive === false ? 'Inactive' : 'Active'
    };
    const updatedProducts = products.some(product => String(product.id || product._id) === String(id))
      ? products.map(product => String(product.id || product._id) === String(id) ? persisted : product)
      : [...products, persisted];
    saveStoredProducts(updatedProducts);
    return persisted;
  },

  applyStockUpdates: (updatedProducts = []) => {
    if (!Array.isArray(updatedProducts) || updatedProducts.length === 0) return;

    const stockById = new Map();
    updatedProducts.forEach(item => {
      const key = String(item._id || item.id || '');
      if (key) stockById.set(key, Math.max(0, Number(item.stock ?? 0)));
    });
    if (stockById.size === 0) return;

    const current = getStoredProducts();
    const products = current.length ? current : (Array.isArray(cachedAdminProducts) ? cachedAdminProducts : []);
    if (products.length > 0) {
      const nextProducts = products.map(product => {
        const key = String(product.id || product._id || '');
        if (!stockById.has(key)) return product;
        return { ...product, stock: stockById.get(key) };
      });
      saveStoredProducts(nextProducts);
    } else {
      cachedAdminProducts = null;
      cachedAdminProductsAt = 0;
      cachedPublicCatalog = null;
      cachedPublicCatalogAt = 0;
    }

    try {
      const rawInv = localStorage.getItem('admin_inventory_store');
      if (rawInv) {
        const parsedInv = JSON.parse(rawInv);
        if (Array.isArray(parsedInv)) {
          const today = new Date().toISOString().slice(0, 10);
          const nextInv = parsedInv.map(row => {
            const key = String(row.productId || row.id || '');
            if (!stockById.has(key)) return row;
            const currentStock = stockById.get(key);
            const reservedStock = Math.max(0, Number(row.reservedStock) || 0);
            return {
              ...row,
              currentStock,
              availableStock: Math.max(0, currentStock - reservedStock),
              lastUpdated: today
            };
          });
          localStorage.setItem('admin_inventory_store', JSON.stringify(nextInv));
        }
      }
    } catch {
      // ignore inventory cache sync error
    }
  },

  deleteAdminProduct: async (id) => {
    if (!id) return { success: false };
    const stored = getStoredProducts();
    const current = stored.length > 0 ? stored : (Array.isArray(cachedAdminProducts) ? cachedAdminProducts : []);
    const target = current.find(p => String(p.id || '') === String(id) || String(p._id || '') === String(id));
    const backendId = /^[0-9a-fA-F]{24}$/.test(String(id)) ? id : (target?.sku || target?.slug || id);

    if (!authStorage.isDemoMode()) {
      try {
        await api.delete(`/products/${encodeURIComponent(backendId)}`);
      } catch (err) {
        if (err?.status !== 404) {
          throw err;
        }
      }
    }

    const updated = current.filter(p => (
      String(p.id || '') !== String(id) &&
      String(p._id || '') !== String(id) &&
      (!target?.sku || p.sku !== target.sku)
    ));
    saveStoredProducts(updated);

    try {
      const rawInv = localStorage.getItem('admin_inventory_store');
      if (rawInv) {
        const parsedInv = JSON.parse(rawInv);
        if (Array.isArray(parsedInv)) {
          const nextInv = parsedInv.filter(row => (
            String(row.productId || '') !== String(id) &&
            String(row.id || '') !== String(id) &&
            (!target?.sku || row.sku !== target.sku)
          ));
          localStorage.setItem('admin_inventory_store', JSON.stringify(nextInv));
        }
      }
    } catch {
      // ignore inventory cache cleanup error
    }

    return { success: true };
  },

  resetProducts: () => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // ignore
    }
    return [];
  }
};

export default productService;
