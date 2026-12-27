import crypto from 'crypto';
import { getRazorpayInstance, getRazorpayKeyId, getRazorpayKeySecret } from '../config/razorpay.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { validateCreatePaymentOrder, validateVerifyPayment } from '../validators/paymentValidator.js';
import { sendEventNotification } from './notificationController.js';

export const getAdminPaymentRecords = async (_req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(1000);

    const data = orders.map(order => ({
      id: String(order._id),
      paymentId: order.razorpayPaymentId || order.razorpayOrderId || 'Not recorded',
      orderId: order.orderNumber || String(order._id),
      customerName: order.shippingAddress?.fullName || order.user?.name || order.guestName || 'Patient',
      amount: Number(order.totalAmount) || 0,
      paymentMethod: String(order.paymentMethod || '').toLowerCase() === 'cod' ? 'COD' : 'Razorpay',
      paymentStatus: order.paymentStatus ? order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1) : 'Pending',
      createdAt: order.createdAt
    }));

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const createRazorpayOrder = async (req, res, next) => {
  try {
    const razorpayInstance = getRazorpayInstance();
    if (!razorpayInstance) {
      return res.status(503).json({
        success: false,
        message: 'Server payment setup is incomplete. Configure RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET or LIVE_API_KEY/LIVE_KEY_SECRET in the backend environment.'
      });
    }
    const { isValid, errors } = validateCreatePaymentOrder(req.body);
    if (!isValid) return res.status(400).json({ success: false, message: errors.join(', ') });

    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required to initiate payment' });
    }

    const existingOrder = await Order.findById(orderId);
    if (!existingOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify order ownership unless the caller is an admin.
    const isAdmin = req.user?.role === 'admin';
    if (!isAdmin && existingOrder.user && existingOrder.user.toString() !== req.user?._id?.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to pay for this order' });
    }

    if (existingOrder.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    const amountInPaise = Math.round(existingOrder.totalAmount * 100);
    const orderNumber = existingOrder.orderNumber;
    const enforcedCurrency = 'INR';

    if (amountInPaise < 100) {
      return res.status(400).json({ success: false, message: 'Payment amount must be at least ₹1.00' });
    }

    const options = {
      amount: amountInPaise,
      currency: enforcedCurrency,
      receipt: String(orderNumber).slice(0, 40),
      payment_capture: 1
    };

    const rzpOrder = await razorpayInstance.orders.create(options);

    // Save payment record
    await Payment.create({
      order: existingOrder._id,
      user: req.user ? req.user._id : existingOrder.user || undefined,
      razorpayOrderId: rzpOrder.id,
      amount: existingOrder.totalAmount,
      currency: enforcedCurrency,
      status: 'created'
    });
    existingOrder.razorpayOrderId = rzpOrder.id;
    await existingOrder.save();

    res.status(200).json({
      success: true,
      data: {
        id: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        orderNumber,
        key: getRazorpayKeyId()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { isValid, errors } = validateVerifyPayment(req.body);
    if (!isValid) return res.status(400).json({ success: false, message: errors.join(', ') });

    const razorpay_order_id = req.body.razorpay_order_id || req.body.orderId;
    const razorpay_payment_id = req.body.razorpay_payment_id || req.body.paymentId;
    const razorpay_signature = req.body.razorpay_signature || req.body.signature;

    const secret = getRazorpayKeySecret();
    if (!secret) {
      return res.status(503).json({ success: false, message: 'Server payment setup is missing its Razorpay secret.' });
    }

    if (razorpay_signature) {
      const body = razorpay_order_id + '|' + razorpay_payment_id;

      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body.toString())
        .digest();
      if (!/^[0-9a-f]{64}$/i.test(razorpay_signature)) {
        return res.status(400).json({ success: false, message: 'Payment verification failed: Invalid signature format' });
      }
      const suppliedSignature = Buffer.from(razorpay_signature, 'hex');
      const isAuthentic = expectedSignature.length === suppliedSignature.length &&
        crypto.timingSafeEqual(expectedSignature, suppliedSignature);

      if (!isAuthentic) {
        return res.status(400).json({ success: false, message: 'Payment verification failed: Signature mismatch' });
      }
    } else {
      return res.status(400).json({ success: false, message: 'Razorpay signature is required' });
    }

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment order not found.' });
    const order = await Order.findById(payment.order);
    if (!order) return res.status(404).json({ success: false, message: 'Associated order not found.' });
    if (payment.status === 'captured' && payment.razorpayPaymentId !== razorpay_payment_id) {
      return res.status(409).json({ success: false, message: 'Payment order has already been used.' });
    }
    const isNewlyPaid = order.paymentStatus !== 'paid';
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.status = 'captured';
    await payment.save();
    order.paymentStatus = 'paid';
    order.orderStatus = 'confirmed';
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    if (isNewlyPaid) {
      sendEventNotification({
        title: 'Payment Received - New Order',
        message: `Payment received for order #${order.orderNumber || order._id} from ${order.shippingAddress?.fullName || order.guestName || 'Patient'} - INR ${order.totalAmount}`,
        type: 'order',
        link: '/admin/orders',
        data: {
          orderId: String(order._id),
          orderNumber: String(order.orderNumber || ''),
          amount: String(order.totalAmount || 0),
          paymentStatus: 'paid'
        }
      }).catch(err => console.warn('Paid order push notification error:', err?.message));
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and captured successfully',
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        paymentStatus: 'paid'
      }
    });
  } catch (error) {
    next(error);
  }
};
