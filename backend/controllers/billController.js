import Bill from '../models/Bill.js';
import Product from '../models/Product.js';
import { getEffectivePrice } from '../utils/productUtils.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const generateBillNumber = async () => {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const prefix = `BHC-${yy}${mm}${dd}`;

  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayCount = await Bill.countDocuments({ createdAt: { $gte: startOfDay } });

  for (let offset = 1; offset <= 25; offset++) {
    const candidate = `${prefix}-${String(todayCount + offset).padStart(3, '0')}`;
    const exists = await Bill.exists({ billNumber: candidate });
    if (!exists) return candidate;
  }

  return `${prefix}-${Date.now().toString().slice(-4)}`;
};

const rollbackDeductions = async (deductedItems) => {
  for (const entry of deductedItems) {
    await Product.updateOne(
      { _id: entry.productId },
      { $inc: { stock: entry.quantity } }
    ).catch(() => {});
  }
};

export const createBill = async (req, res, next) => {
  const deductedItems = [];

  try {
    const {
      patientName = 'Walk-in Patient',
      patientPhone = '',
      patientAge = '',
      patientGender = '',
      followUpDate = '',
      customer = null,
      items: rawItems,
      discountType = 'flat',
      discountValue = 0,
      paymentMethod = 'Cash',
      paymentStatus = 'Paid',
      amountPaid = null,
      notes = ''
    } = req.body;

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Please add at least one item to generate a bill.' });
    }

    const cleanPatientName = String(patientName || '').trim() || 'Walk-in Patient';
    const normalizedItems = [];
    let subtotal = 0;

    for (const rawItem of rawItems) {
      const itemType = rawItem.itemType === 'service' ? 'service' : 'medicine';
      const productId = rawItem.product || rawItem.productId || rawItem.id || null;
      const quantity = Number(rawItem.quantity || 1);

      if (!Number.isInteger(quantity) || quantity < 1) {
        await rollbackDeductions(deductedItems);
        return res.status(400).json({ success: false, message: 'Item quantity must be a whole number of at least 1.' });
      }

      let name = String(rawItem.name || '').trim();
      let sku = String(rawItem.sku || '').trim();
      let size = String(rawItem.size || '').trim();
      let unitPrice = Number(rawItem.unitPrice ?? rawItem.price ?? 0);
      let resolvedProductId = null;

      if (itemType === 'medicine' && productId && OBJECT_ID_REGEX.test(String(productId))) {
        const product = await Product.findById(productId);
        if (!product) {
          await rollbackDeductions(deductedItems);
          return res.status(404).json({ success: false, message: `Selected medicine "${name || productId}" was not found.` });
        }

        if (product.stock < quantity) {
          await rollbackDeductions(deductedItems);
          return res.status(400).json({
            success: false,
            message: `Only ${product.stock} unit(s) of "${product.name}" available in stock.`
          });
        }

        const stockUpdate = await Product.updateOne(
          { _id: product._id, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } }
        );

        if (stockUpdate.modifiedCount !== 1) {
          await rollbackDeductions(deductedItems);
          return res.status(409).json({
            success: false,
            message: `Stock for "${product.name}" changed. Please refresh and try again.`
          });
        }

        deductedItems.push({ productId: product._id, quantity });
        resolvedProductId = product._id;
        name = name || product.name;
        sku = sku || product.sku || '';
        size = size || product.size || '';
        unitPrice = getEffectivePrice(product);
      }

      if (!name) {
        await rollbackDeductions(deductedItems);
        return res.status(400).json({ success: false, message: 'Each bill item must have a valid name.' });
      }

      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        await rollbackDeductions(deductedItems);
        return res.status(400).json({ success: false, message: `Invalid price for "${name}".` });
      }

      const lineTotal = Math.round(unitPrice * quantity * 100) / 100;
      subtotal += lineTotal;

      normalizedItems.push({
        itemType,
        product: resolvedProductId,
        name,
        sku,
        size,
        dosage: String(rawItem.dosage || '').trim(),
        quantity,
        unitPrice,
        lineTotal
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const safeDiscountType = discountType === 'percent' ? 'percent' : 'flat';
    const rawDiscountVal = Math.max(0, Number(discountValue) || 0);
    const computedDiscount = safeDiscountType === 'percent'
      ? Math.round((subtotal * Math.min(100, rawDiscountVal) / 100) * 100) / 100
      : Math.round(rawDiscountVal * 100) / 100;
    const discountAmount = Math.min(subtotal, computedDiscount);
    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

    const billNumber = await generateBillNumber();
    const safeCustomer = customer && OBJECT_ID_REGEX.test(String(customer)) ? customer : null;
    const safeGender = ['Male', 'Female', 'Other'].includes(patientGender) ? patientGender : '';

    const hasExplicitPaid = amountPaid !== undefined && amountPaid !== null && amountPaid !== '';
    const resolvedAmountPaid = hasExplicitPaid
      ? Math.max(0, Math.min(totalAmount, Math.round((Number(amountPaid) || 0) * 100) / 100))
      : (paymentStatus === 'Pending' ? 0 : totalAmount);
    const resolvedBalanceDue = Math.max(0, Math.round((totalAmount - resolvedAmountPaid) * 100) / 100);
    const resolvedPaymentStatus = resolvedBalanceDue > 0
      ? 'Pending'
      : (paymentStatus === 'Pending' && !hasExplicitPaid ? 'Pending' : 'Paid');

    const bill = await Bill.create({
      billNumber,
      patientName: cleanPatientName,
      patientPhone: String(patientPhone || '').trim(),
      patientAge: String(patientAge || '').trim(),
      patientGender: safeGender,
      followUpDate: String(followUpDate || '').trim(),
      customer: safeCustomer,
      items: normalizedItems,
      subtotal,
      discountType: safeDiscountType,
      discountValue: rawDiscountVal,
      discountAmount,
      totalAmount,
      paymentMethod: ['Cash', 'UPI', 'Card', 'Split'].includes(paymentMethod) ? paymentMethod : 'Cash',
      paymentStatus: resolvedPaymentStatus,
      amountPaid: resolvedAmountPaid,
      balanceDue: resolvedBalanceDue,
      status: 'Completed',
      notes: String(notes || '').trim(),
      createdBy: req.user?._id || null
    });

    const affectedIds = deductedItems.map(d => d.productId);
    const updatedProducts = affectedIds.length > 0
      ? await Product.find({ _id: { $in: affectedIds } }).select('_id name sku stock lowStockThreshold')
      : [];

    res.status(201).json({
      success: true,
      message: `Bill ${bill.billNumber} generated and stock updated.`,
      data: bill,
      updatedProducts
    });
  } catch (error) {
    await rollbackDeductions(deductedItems);
    next(error);
  }
};

export const getBills = async (req, res, next) => {
  try {
    const { search, status, paymentMethod } = req.query;
    const query = {};

    if (status && status !== 'All') query.status = status;
    if (paymentMethod && paymentMethod !== 'All') query.paymentMethod = paymentMethod;

    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { billNumber: regex },
        { patientName: regex },
        { patientPhone: regex },
        { 'items.name': regex }
      ];
    }

    const bills = await Bill.find(query).sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: bills.length,
      data: bills
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found.' });
    }

    if (bill.status === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'This bill is already cancelled.' });
    }

    const restoredIds = [];
    for (const item of bill.items || []) {
      if (item.itemType === 'medicine' && item.product && OBJECT_ID_REGEX.test(String(item.product))) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } }
        );
        restoredIds.push(item.product);
      }
    }

    bill.status = 'Cancelled';
    await bill.save();

    const updatedProducts = restoredIds.length > 0
      ? await Product.find({ _id: { $in: restoredIds } }).select('_id name sku stock lowStockThreshold')
      : [];

    res.status(200).json({
      success: true,
      message: `Bill ${bill.billNumber} cancelled and medicine stock restored.`,
      data: bill,
      updatedProducts
    });
  } catch (error) {
    next(error);
  }
};

export const markBillPaid = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found.' });
    }

    if (bill.status === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Cannot mark a cancelled bill as paid.' });
    }

    bill.paymentStatus = 'Paid';
    bill.amountPaid = bill.totalAmount;
    bill.balanceDue = 0;
    if (req.body?.paymentMethod && ['Cash', 'UPI', 'Card', 'Split'].includes(req.body.paymentMethod)) {
      bill.paymentMethod = req.body.paymentMethod;
    }
    await bill.save();

    res.status(200).json({
      success: true,
      message: `Bill ${bill.billNumber} marked as Paid.`,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found.' });
    }

    if (bill.status !== 'Cancelled') {
      for (const item of bill.items || []) {
        if (item.itemType === 'medicine' && item.product && OBJECT_ID_REGEX.test(String(item.product))) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } }
          );
        }
      }
    }

    await bill.deleteOne();

    res.status(200).json({
      success: true,
      message: `Bill ${bill.billNumber} deleted.`
    });
  } catch (error) {
    next(error);
  }
};
