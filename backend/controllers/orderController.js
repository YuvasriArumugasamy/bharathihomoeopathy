import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { validateOrderInput } from '../validators/orderValidator.js';
import { getEffectivePrice } from '../utils/productUtils.js';
import { generateOrderNumber } from '../utils/orderUtils.js';
import { sendEventNotification } from './notificationController.js';

const COUPON_RULES = {
  HOMECARE10: { type: 'percent', value: 10, min: 499, max: 200 },
  WELLNESS20: { type: 'percent', value: 20, min: 999, max: 500 },
  FLAT150: { type: 'fixed', value: 150, min: 1200, max: 150 }
};

const ALLOWED_ORDER_STATUSES = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
const ALLOWED_PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

const restoreOrderStock = async (items = []) => {
  for (const item of items) {
    const pid = String(item.product || '');
    if (/^[0-9a-fA-F]{24}$/.test(pid) && item.quantity > 0) {
      await Product.updateOne({ _id: pid }, { $inc: { stock: item.quantity } }).catch(() => {});
    }
  }
};

export const createOrder = async (req, res, next) => {
  const decrementedItems = [];
  const rollbackStock = async () => {
    for (const dec of decrementedItems) {
      await Product.updateOne({ _id: dec.productId }, { $inc: { stock: dec.quantity } }).catch(() => {});
    }
  };

  try {
    const { isValid, errors } = validateOrderInput(req.body);
    if (!isValid) return res.status(400).json({ success: false, message: errors.join(', ') });

    const {
      shippingAddress,
      paymentMethod = 'COD',
      notes = '',
      couponCode = '',
      items: directItems,
      guestEmail,
      guestName,
      guestPhone
    } = req.body;

    let itemsSource = [];

    if (Array.isArray(directItems) && directItems.length > 0) {
      itemsSource = directItems;
    } else if (req.user) {
      const cart = await Cart.findOne({ user: req.user._id });
      if (cart && cart.items.length > 0) {
        itemsSource = cart.items;
      }
    }

    if (!itemsSource || itemsSource.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty. Add products before placing order.' });
    }

    const orderItems = [];
    let calculatedSubtotal = 0;

    for (const item of itemsSource) {
      const productId = String(item.product || item.id || item._id || '').trim();
      const quantity = Number(item.quantity || 1);

      if (!Number.isInteger(quantity) || quantity < 1) {
        await rollbackStock();
        return res.status(400).json({ success: false, message: 'Order items must have a valid positive quantity.' });
      }

      if (!/^[0-9a-fA-F]{24}$/.test(productId)) {
        await rollbackStock();
        return res.status(400).json({ success: false, message: 'Each order item must reference a valid catalog product.' });
      }

      const product = await Product.findOne({ _id: productId, isActive: true });
      if (!product) {
        await rollbackStock();
        return res.status(400).json({ success: false, message: 'A product in your cart is no longer available.' });
      }

      if (product.stock < quantity) {
        await rollbackStock();
        return res.status(400).json({ success: false, message: `Only ${product.stock} units of ${product.name} are available.` });
      }

      const stockUpdate = await Product.updateOne(
        { _id: product._id, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } }
      );
      if (stockUpdate.modifiedCount !== 1) {
        await rollbackStock();
        return res.status(409).json({ success: false, message: `${product.name} stock changed. Please refresh your cart.` });
      }
      decrementedItems.push({ productId: product._id, quantity });

      const name = product.name;
      const sku = product.sku || item.sku || '';
      const image = (product.images && product.images[0]) || item.image || '';
      const price = getEffectivePrice(product);
      const itemSubtotal = price * quantity;
      calculatedSubtotal += itemSubtotal;

      orderItems.push({
        product: product._id,
        name,
        sku,
        size: item.size || '',
        image,
        quantity,
        price,
        itemSubtotal
      });
    }

    const country = (shippingAddress.country || 'India').trim().toLowerCase();
    const state = (shippingAddress.state || '').trim().toLowerCase();
    const freeShippingThreshold = 1000;
    const shippingCharge = calculatedSubtotal >= freeShippingThreshold ? 0
      : country !== 'india' ? 250
      : state.includes('tamil nadu') || state === 'tn' ? 22 : 50;
    const subtotal = calculatedSubtotal;

    // Validate coupon server-side instead of trusting client-supplied discount amounts.
    const normalizedCoupon = String(couponCode || '').trim().toUpperCase();
    let safeDiscount = 0;
    const rule = COUPON_RULES[normalizedCoupon];
    if (rule && subtotal >= rule.min) {
      safeDiscount = rule.type === 'percent'
        ? Math.min(rule.max, Math.round((subtotal * rule.value) / 100))
        : rule.value;
    }
    safeDiscount = Math.min(subtotal, Math.max(0, safeDiscount));

    const taxAmount = Math.round(subtotal * 0.05 * 100) / 100;
    const totalAmount = Math.round((subtotal + shippingCharge + taxAmount - safeDiscount) * 100) / 100;

    let order = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        order = await Order.create({
          user: req.user ? req.user._id : null,
          guestId: req.body.guestId || '',
          guestEmail: guestEmail || shippingAddress?.email || (req.user ? req.user.email : ''),
          guestName: guestName || shippingAddress?.fullName || (req.user ? req.user.name : ''),
          guestPhone: guestPhone || shippingAddress?.phone || (req.user ? req.user.phone : ''),
          orderNumber: generateOrderNumber(),
          items: orderItems,
          shippingAddress,
          subtotal,
          shippingCharge,
          taxAmount,
          discount: safeDiscount,
          totalAmount,
          paymentMethod,
          paymentStatus: 'pending',
          orderStatus: 'pending',
          notes
        });
        break;
      } catch (createErr) {
        if (createErr?.code === 11000 && attempt < 2) continue;
        throw createErr;
      }
    }

    // Clear cart if user had one
    if (req.user) {
      const cart = await Cart.findOne({ user: req.user._id });
      if (cart) {
        cart.items = [];
        cart.subtotal = 0;
        cart.totalItems = 0;
        await cart.save().catch(() => {});
      }
    }

    // Online orders are announced only after payment verification. COD orders
    // can be announced as soon as they are created.
    const onlinePaymentMethods = new Set(['razorpay', 'online', 'upi', 'card', 'netbanking', 'wallet']);
    if (!onlinePaymentMethods.has(String(order.paymentMethod || '').trim().toLowerCase())) {
      sendEventNotification({
        title: '🛍️ New Order Received',
        message: `Order #${order.orderNumber || order._id} placed by ${order.shippingAddress?.fullName || 'Patient'} - ₹${order.totalAmount}`,
        type: 'order',
        link: '/admin/orders',
        data: {
          orderId: String(order._id),
          orderNumber: String(order.orderNumber || ''),
          amount: String(order.totalAmount || 0),
          eventId: `order-${order._id}`
        }
      }).catch(err => console.warn('Order push notification error:', err?.message));
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully and recorded in MongoDB',
      data: order
    });
  } catch (error) {
    await rollbackStock();
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required to view orders.' });
    }

    const userEmail = (req.user.email || '').trim().toLowerCase();
    const query = {
      $or: [
        { user: req.user._id },
        ...(userEmail ? [{ guestEmail: userEmail }, { 'shippingAddress.email': userEmail }] : [])
      ]
    };

    const orders = await Order.find(query).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required to view order details.' });
    }

    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const order = await Order.findOne(isMongoId ? { _id: req.params.id } : { orderNumber: req.params.id });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Security check: only the owner or an admin can view the order
    const isAdmin = req.user.role === 'admin';
    const isOwner = order.user && order.user.toString() === req.user._id.toString();
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const trackOrder = async (req, res, next) => {
  try {
    const orderNumber = String(req.body.orderNumber || '').trim();
    const suppliedPhone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
    if (!orderNumber || suppliedPhone.length !== 10) {
      return res.status(400).json({ success: false, message: 'Enter the order ID and registered 10-digit phone number.' });
    }

    const order = await Order.findOne({ orderNumber }).populate('user', 'phone');
    const savedPhone = String(
      order?.shippingAddress?.phone || order?.guestPhone || order?.user?.phone || ''
    ).replace(/\D/g, '').slice(-10);

    // Return the same response for an unknown order and a phone mismatch.
    if (!order || !savedPhone || savedPhone !== suppliedPhone) {
      return res.status(404).json({ success: false, message: 'No matching order found. Check the order ID and registered phone number.' });
    }

    const data = order.toObject();
    res.status(200).json({
      success: true,
      data: {
        orderId: order.orderNumber,
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        orderStatus: order.orderStatus ? order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1) : 'Pending',
        paymentStatus: order.paymentStatus ? order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1) : 'Pending',
        paymentMethod: order.paymentMethod,
        totalAmount: order.totalAmount,
        courierPartner: order.courierPartner || '',
        courier: order.courierPartner || '',
        trackingNumber: order.trackingNumber || '',
        trackingUrl: order.trackingUrl || (order.trackingNumber ? 'https://www.tpcindia.com/' : ''),
        items: (data.items || []).map(item => ({ name: item.name, quantity: item.quantity })),
        shippingAddress: {
          fullName: order.shippingAddress?.fullName || '',
          addressLine1: order.shippingAddress?.addressLine1 || '',
          city: order.shippingAddress?.city || '',
          state: order.shippingAddress?.state || '',
          postalCode: order.shippingAddress?.postalCode || '',
          phone: order.shippingAddress?.phone || order.guestPhone || ''
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const cancelMyOrder = async (req, res, next) => {
  try {
    const id = req.params.id;
    const order = await Order.findOne(/^[0-9a-fA-F]{24}$/.test(id) ? { _id: id } : { orderNumber: id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!order.user || order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    if (!['pending', 'confirmed'].includes(String(order.orderStatus).toLowerCase())) {
      return res.status(400).json({ success: false, message: 'This order can no longer be cancelled.' });
    }
    order.orderStatus = 'cancelled';
    await order.save();
    await restoreOrderStock(order.items);
    res.status(200).json({ success: true, message: 'Order cancelled successfully', data: order });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrders = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.status) query.orderStatus = req.query.status;
    if (req.query.paymentStatus) query.paymentStatus = req.query.paymentStatus;

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const enriched = orders.map(o => {
      const obj = o.toObject();
      obj.id = obj._id;
      obj.orderId = obj.orderNumber;
      obj.total = obj.totalAmount;
      obj.customer = {
        name: obj.shippingAddress?.fullName || obj.user?.name || 'Walk-in / Online Patient',
        phone: obj.shippingAddress?.phone || obj.user?.phone || '+91 98765 43210',
        email: obj.shippingAddress?.email || obj.user?.email || 'patient@drbharathi.com',
        city: obj.shippingAddress?.city || 'Chennai'
      };
      // Capitalize status for frontend UI components
      obj.orderStatus = obj.orderStatus ? (obj.orderStatus.charAt(0).toUpperCase() + obj.orderStatus.slice(1)) : 'Pending';
      obj.paymentStatus = obj.paymentStatus ? (obj.paymentStatus.charAt(0).toUpperCase() + obj.paymentStatus.slice(1)) : 'Pending';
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

export const updateOrderStatus = async (req, res, next) => {
  try {
    const rawStatus = (req.body.orderStatus || req.body.status || '').toLowerCase();
    if (!ALLOWED_ORDER_STATUSES.includes(rawStatus)) {
      return res.status(400).json({ success: false, message: `Invalid order status: ${rawStatus}` });
    }

    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const order = await Order.findOne(isMongoId ? { _id: req.params.id } : { orderNumber: req.params.id });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const wasCancelled = String(order.orderStatus).toLowerCase() === 'cancelled';
    order.orderStatus = rawStatus;
    if (rawStatus === 'delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'paid';
    }

    await order.save();

    if (rawStatus === 'cancelled' && !wasCancelled) {
      await restoreOrderStock(order.items);
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to ${rawStatus}`,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const updatePaymentStatus = async (req, res, next) => {
  try {
    const rawPayment = (req.body.paymentStatus || '').toLowerCase();
    if (!ALLOWED_PAYMENT_STATUSES.includes(rawPayment)) {
      return res.status(400).json({ success: false, message: `Invalid payment status: ${rawPayment}` });
    }

    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const order = await Order.findOne(isMongoId ? { _id: req.params.id } : { orderNumber: req.params.id });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.paymentStatus = rawPayment;
    await order.save();

    res.status(200).json({
      success: true,
      message: `Payment status updated to ${rawPayment}`,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderTracking = async (req, res, next) => {
  try {
    const courierPartner = String(req.body.courierPartner || req.body.courier || 'The Professional Couriers').trim();
    const trackingNumber = String(req.body.trackingNumber || '').trim().toUpperCase();
    const isTpc = courierPartner.toLowerCase().includes('professional');
    const trackingUrl = String(
      req.body.trackingUrl || (isTpc || trackingNumber ? 'https://www.tpcindia.com/' : '')
    ).trim();

    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const order = await Order.findOne(isMongoId ? { _id: req.params.id } : { orderNumber: req.params.id });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.courierPartner = courierPartner;
    order.trackingNumber = trackingNumber;
    order.trackingUrl = trackingUrl;
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Tracking details saved successfully',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const clearAllOrders = async (req, res, next) => {
  try {
    const result = await Order.deleteMany({});
    res.status(200).json({
      success: true,
      message: 'All orders cleared from Cloud database',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const order = await Order.findOneAndDelete(isMongoId ? { _id: req.params.id } : { orderNumber: req.params.id });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(200).json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    next(error);
  }
};
