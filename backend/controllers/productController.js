import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { validateProductInput } from '../validators/productValidator.js';
import { getEffectivePrice, getStockStatus } from '../utils/productUtils.js';
import { isLegacyTestProduct } from '../utils/testCatalogCleanup.js';

const normalizeProductPayload = async (body, existingProduct = null) => {
  const payload = { ...body };
  if (payload.regularPrice != null && payload.price == null) {
    payload.price = Number(payload.regularPrice);
  }
  if (payload.offerPrice != null && payload.salePrice == null) {
    const numericOffer = Number(payload.offerPrice);
    const numericPrice = Number(payload.price ?? payload.regularPrice ?? 0);
    payload.salePrice = (numericOffer === 0 && numericPrice > 0) ? null : numericOffer;
  } else if (payload.salePrice === 0 && Number(payload.price ?? 0) > 0) {
    payload.salePrice = null;
  }
  // Admin's product editor owns one photo. Treat `image` as the source of
  // truth so a stale `images` array cannot restore a previously removed photo.
  if (typeof payload.image === 'string') {
    payload.images = payload.image.trim() ? [payload.image] : [];
  } else if (payload.image && (!payload.images || payload.images.length === 0)) {
    payload.images = [payload.image];
  }

  if (typeof payload.status === 'string') {
    if (payload.status === 'Active') payload.isActive = true;
    else if (payload.status === 'Inactive' || payload.status === 'Draft') payload.isActive = false;
  }

  // If category is a name string instead of ObjectId
  if (payload.category && typeof payload.category === 'string') {
    const categoryQuery = mongoose.Types.ObjectId.isValid(payload.category)
      ? { _id: payload.category, isActive: true }
      : {
          isActive: true,
          $or: [
            { name: { $regex: new RegExp(`^${payload.category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } },
            { slug: payload.category.toLowerCase().replace(/[\s\W-]+/g, '-') }
          ]
        };
    const category = await Category.findOne(categoryQuery);
    if (!category) {
      if (existingProduct?.category) {
        payload.category = existingProduct.category;
      } else {
        const error = new Error('Please select an active category created in Admin Categories');
        error.statusCode = 400;
        throw error;
      }
    } else {
      payload.category = category._id;
    }
  }
  return payload;
};

export const createProduct = async (req, res, next) => {
  try {
    const normalized = await normalizeProductPayload(req.body);
    if (isLegacyTestProduct(normalized)) {
      return res.status(400).json({ success: false, message: 'Test and demo products cannot be added to the catalog.' });
    }
    const { isValid, errors } = validateProductInput(normalized);
    if (!isValid) return res.status(400).json({ success: false, message: errors.join(', ') });

    const { sku, name, slug } = normalized;
    const productSlug = slug ? slug.toLowerCase().trim() : name.toLowerCase().replace(/[\s\W-]+/g, '-');

    const skuExists = await Product.findOne({ sku: sku.trim() });
    if (skuExists) {
      return res.status(400).json({ success: false, message: 'SKU already exists' });
    }

    const slugExists = await Product.findOne({ slug: productSlug });
    if (slugExists) {
      return res.status(400).json({ success: false, message: 'Product slug already exists' });
    }

    const product = await Product.create({
      ...normalized,
      slug: productSlug,
      sku: sku.trim()
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const skip = (page - 1) * limit;

    const query = { isActive: true };

    if (req.query.search) {
      const q = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { shortDescription: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    if (req.query.category) {
      if (mongoose.Types.ObjectId.isValid(req.query.category)) {
        query.category = req.query.category;
      } else {
        const escapedCategory = String(req.query.category).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const matchedCategory = await Category.findOne({
          isActive: true,
          $or: [
            { name: { $regex: new RegExp(`^${escapedCategory}$`, 'i') } },
            { slug: String(req.query.category).trim().toLowerCase() }
          ]
        }).select('_id');
        if (!matchedCategory) {
          return res.status(200).json({
            success: true,
            data: [],
            pagination: { page, limit, total: 0, totalPages: 1 }
          });
        }
        query.category = matchedCategory._id;
      }
    }

    if (req.query.minPrice != null || req.query.maxPrice != null) {
      query.price = {};
      if (req.query.minPrice != null) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice != null) query.price.$lte = Number(req.query.maxPrice);
    }

    if (req.query.featured === 'true') query.isFeatured = true;
    if (req.query.bestSeller === 'true') query.isBestSeller = true;

    // Sorting Whitelist
    let sortOptions = { createdAt: -1 };
    if (req.query.sort === 'priceLow') sortOptions = { price: 1 };
    else if (req.query.sort === 'priceHigh') sortOptions = { price: -1 };
    else if (req.query.sort === 'nameAZ') sortOptions = { name: 1 };
    else if (req.query.sort === 'nameZA') sortOptions = { name: -1 };
    else if (req.query.sort === 'newest') sortOptions = { createdAt: -1 };

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    const enriched = products.map(p => {
      const obj = p.toObject();
      obj.effectivePrice = getEffectivePrice(obj);
      obj.stockStatus = getStockStatus(obj.stock, obj.lowStockThreshold);
      return obj;
    });

    res.status(200).json({
      success: true,
      data: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit) || 8;
    const products = await Product.find({ isActive: true, isFeatured: true })
      .populate('category', 'name slug')
      .limit(limit);

    const enriched = products.map(p => {
      const obj = p.toObject();
      obj.effectivePrice = getEffectivePrice(obj);
      obj.stockStatus = getStockStatus(obj.stock, obj.lowStockThreshold);
      return obj;
    });

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

export const getBestSellers = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit) || 8;
    const products = await Product.find({ isActive: true, isBestSeller: true })
      .populate('category', 'name slug')
      .limit(limit);

    const enriched = products.map(p => {
      const obj = p.toObject();
      obj.effectivePrice = getEffectivePrice(obj);
      obj.stockStatus = getStockStatus(obj.stock, obj.lowStockThreshold);
      return obj;
    });

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const obj = product.toObject();
    obj.effectivePrice = getEffectivePrice(obj);
    obj.stockStatus = getStockStatus(obj.stock, obj.lowStockThreshold);

    res.status(200).json({ success: true, data: obj });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const baseQuery = isMongoId ? { _id: req.params.id } : { $or: [{ sku: req.params.id }, { slug: req.params.id }] };
    const isAdmin = req.user?.role === 'admin';
    const query = isAdmin ? baseQuery : { ...baseQuery, isActive: true };
    const product = await Product.findOne(query).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const obj = product.toObject();
    obj.effectivePrice = getEffectivePrice(obj);
    obj.stockStatus = getStockStatus(obj.stock, obj.lowStockThreshold);

    res.status(200).json({ success: true, data: obj });
  } catch (error) {
    next(error);
  }
};

export const getAdminProducts = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = { name: { $not: /^(?:mn|test(?:\b|[-_\s])|demo(?:\b|[-_\s])|sample(?:\b|[-_\s])|dummy(?:\b|[-_\s]))/i }, slug: { $not: /^(?:mn|test(?:\b|[-_\s])|demo(?:\b|[-_\s])|sample(?:\b|[-_\s])|dummy(?:\b|[-_\s]))/i } };
    if (req.query.status === 'active') query.isActive = true;
    if (req.query.status === 'inactive') query.isActive = false;

    if (req.query.search) {
      const q = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } }
      ];
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const enriched = products.map(p => {
      const obj = p.toObject();
      obj.id = obj._id;
      obj.regularPrice = obj.price;
      obj.offerPrice = getEffectivePrice(obj);
      obj.image = (obj.images && obj.images.length > 0) ? obj.images[0] : '';
      obj.category = (obj.category && obj.category.name) ? obj.category.name : (obj.category || 'General');
      obj.status = obj.isActive ? 'Active' : 'Inactive';
      return obj;
    });

    res.status(200).json({
      success: true,
      data: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const query = isMongoId ? { _id: req.params.id } : { $or: [{ sku: req.params.id }, { slug: req.params.id }] };
    const product = await Product.findOne(query);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const normalized = await normalizeProductPayload(req.body, product);

    if (normalized.sku && normalized.sku !== product.sku) {
      const skuExists = await Product.findOne({ sku: normalized.sku.trim() });
      if (skuExists) {
        return res.status(400).json({ success: false, message: 'SKU already exists' });
      }
    }

    if (normalized.slug && normalized.slug !== product.slug) {
      const slugExists = await Product.findOne({ slug: normalized.slug.toLowerCase().trim() });
      if (slugExists) {
        return res.status(400).json({ success: false, message: 'Product slug already exists' });
      }
    }

    const updated = await Product.findOneAndUpdate(query, normalized, { new: true, runValidators: true });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductStock = async (req, res, next) => {
  try {
    const stock = Number(req.body?.stock);
    if (!Number.isFinite(stock) || stock < 0) {
      return res.status(400).json({ success: false, message: 'Stock must be a non-negative number.' });
    }

    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const query = isMongoId ? { _id: req.params.id } : { $or: [{ sku: req.params.id }, { slug: req.params.id }] };
    const product = await Product.findOneAndUpdate(
      query,
      { $set: { stock, ...(stock > 0 ? { isActive: true } : {}) } },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    res.status(200).json({ success: true, message: 'Product stock updated.', data: product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const query = isMongoId ? { _id: req.params.id } : { $or: [{ sku: req.params.id }, { slug: req.params.id }] };
    const product = await Product.findOneAndDelete(query).select('_id name sku');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
