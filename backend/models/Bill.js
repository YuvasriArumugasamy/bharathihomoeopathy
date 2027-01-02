import mongoose from 'mongoose';

const billItemSchema = new mongoose.Schema({
  itemType: {
    type: String,
    enum: ['medicine', 'service'],
    default: 'medicine'
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    default: null
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  sku: {
    type: String,
    default: '',
    trim: true
  },
  size: {
    type: String,
    default: '',
    trim: true
  },
  dosage: {
    type: String,
    default: '',
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  unitPrice: {
    type: Number,
    required: true,
    min: [0, 'Unit price cannot be negative']
  },
  lineTotal: {
    type: Number,
    required: true,
    min: [0, 'Line total cannot be negative']
  }
}, { _id: false });

const billSchema = new mongoose.Schema({
  billNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  patientName: {
    type: String,
    required: [true, 'Please enter patient name'],
    trim: true
  },
  patientPhone: {
    type: String,
    default: '',
    trim: true
  },
  patientAge: {
    type: String,
    default: '',
    trim: true
  },
  patientGender: {
    type: String,
    enum: ['', 'Male', 'Female', 'Other'],
    default: ''
  },
  followUpDate: {
    type: String,
    default: '',
    trim: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    default: null
  },
  items: {
    type: [billItemSchema],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'A bill must contain at least one item'
    }
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  discountType: {
    type: String,
    enum: ['flat', 'percent'],
    default: 'flat'
  },
  discountValue: {
    type: Number,
    default: 0,
    min: 0
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI', 'Card', 'Split'],
    default: 'Cash'
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Pending'],
    default: 'Paid'
  },
  amountPaid: {
    type: Number,
    default: null,
    min: 0
  },
  balanceDue: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['Completed', 'Cancelled'],
    default: 'Completed',
    index: true
  },
  notes: {
    type: String,
    default: '',
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

billSchema.index({ createdAt: -1 });
billSchema.index({ patientName: 'text', patientPhone: 'text', billNumber: 'text' });

export const Bill = mongoose.model('Bill', billSchema);
export default Bill;
