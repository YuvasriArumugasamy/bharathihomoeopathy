import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Receipt,
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  CheckCircle2,
  XCircle,
  User,
  Phone,
  Stethoscope,
  Package,
  AlertTriangle,
  IndianRupee,
  Download,
  RefreshCw,
  Boxes,
  Clock,
  Calendar
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { productService } from '../../services/productService';
import { customerService } from '../../services/customerService';
import { billService } from '../../services/billService';
import { exportToCsv } from '../../utils/exportUtils';
import { BillPrintModal } from '../../components/admin/BillPrintModal';

const formatRupees = (val) => `₹${Number(val || 0).toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}`;

export const AdminBilling = () => {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'history'
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bills, setBills] = useState(() => billService.getStoredBills());
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // POS Filters & Service Quick-Add
  const [productSearch, setProductSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'in-stock' | 'low-stock'
  const [serviceName, setServiceName] = useState('');
  const [servicePrice, setServicePrice] = useState('');

  // Current Bill State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [discountType, setDiscountType] = useState('flat'); // 'flat' | 'percent'
  const [discountValue, setDiscountValue] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [amountPaid, setAmountPaid] = useState('');
  const [notes, setNotes] = useState('');

  // History Filters & Print Modal
  const [billSearch, setBillSearch] = useState('');
  const [billStatusFilter, setBillStatusFilter] = useState('All');
  const [billPaymentFilter, setBillPaymentFilter] = useState('All');
  const [previewBill, setPreviewBill] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadAllData = async (forceRefreshProducts = false) => {
    setLoadingData(true);
    try {
      const [catalogRes, customersRes, billsRes] = await Promise.allSettled([
        productService.getAdminProducts({ forceRefresh: forceRefreshProducts }),
        customerService.getAdminCustomers(),
        billService.getBills()
      ]);

      if (catalogRes.status === 'fulfilled' && Array.isArray(catalogRes.value)) {
        setProducts(catalogRes.value);
      }
      if (customersRes.status === 'fulfilled' && Array.isArray(customersRes.value)) {
        setCustomers(customersRes.value);
      }
      if (billsRes.status === 'fulfilled' && Array.isArray(billsRes.value)) {
        setBills(billsRes.value);
      }
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadAllData(true);
  }, []);

  // Keep product stocks synchronized if updated elsewhere
  useEffect(() => {
    const onProductsUpdated = (event) => {
      if (Array.isArray(event?.detail)) {
        setProducts(event.detail);
      }
    };
    window.addEventListener('drBharathiProductsUpdated', onProductsUpdated);
    return () => window.removeEventListener('drBharathiProductsUpdated', onProductsUpdated);
  }, []);

  // Derived KPI metrics
  const metrics = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const completedBills = bills.filter((b) => b.status !== 'Cancelled');
    const todayBills = completedBills.filter((b) => {
      if (!b.createdAt) return false;
      return new Date(b.createdAt).toISOString().slice(0, 10) === todayKey;
    });

    const todayRevenue = todayBills.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const totalRevenue = completedBills.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const lowStockCount = products.filter((p) => {
      const stock = Number(p.stock || 0);
      const threshold = Number(p.lowStockThreshold ?? 5);
      return stock <= threshold;
    }).length;

    return {
      todayRevenue,
      todayCount: todayBills.length,
      totalRevenue,
      totalCount: completedBills.length,
      lowStockCount
    };
  }, [bills, products]);

  // Filter catalog for POS
  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const stock = Number(p.stock || 0);
      const threshold = Number(p.lowStockThreshold ?? 5);
      if (stockFilter === 'in-stock' && stock <= 0) return false;
      if (stockFilter === 'low-stock' && stock > threshold) return false;

      if (!q) return true;
      const name = String(p.name || '').toLowerCase();
      const sku = String(p.sku || '').toLowerCase();
      const cat = String(typeof p.category === 'object' ? (p.category?.name || '') : (p.category || '')).toLowerCase();
      const size = String(p.size || '').toLowerCase();
      return name.includes(q) || sku.includes(q) || cat.includes(q) || size.includes(q);
    });
  }, [products, productSearch, stockFilter]);

  // Filter Bill History
  const filteredBills = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    return bills.filter((bill) => {
      if (billStatusFilter !== 'All' && bill.status !== billStatusFilter) return false;
      if (billPaymentFilter !== 'All' && bill.paymentMethod !== billPaymentFilter) return false;
      if (!q) return true;

      const billNo = String(bill.billNumber || '').toLowerCase();
      const pName = String(bill.patientName || '').toLowerCase();
      const pPhone = String(bill.patientPhone || '').toLowerCase();
      const itemsMatch = Array.isArray(bill.items) && bill.items.some((i) => String(i.name || '').toLowerCase().includes(q));
      return billNo.includes(q) || pName.includes(q) || pPhone.includes(q) || itemsMatch;
    });
  }, [bills, billSearch, billStatusFilter, billPaymentFilter]);

  // Add Medicine to Bill Cart with live stock check
  const handleAddProduct = (product) => {
    const productId = String(product._id || product.id);
    const availableStock = Math.max(0, Number(product.stock || 0));
    if (availableStock <= 0) {
      showToast(`"${product.name}" is out of stock.`, 'warning');
      return;
    }

    const unitPrice = Number(product.offerPrice ?? product.salePrice ?? product.price ?? product.regularPrice ?? 0);

    setCartItems((prev) => {
      const existing = prev.find((item) => item.itemType === 'medicine' && item.productId === productId);
      if (existing) {
        if (existing.quantity + 1 > availableStock) {
          showToast(`Only ${availableStock} unit(s) of "${product.name}" in stock.`, 'warning');
          return prev;
        }
        return prev.map((item) =>
          item.itemType === 'medicine' && item.productId === productId
            ? { ...item, quantity: item.quantity + 1, maxStock: availableStock }
            : item
        );
      }

      return [
        ...prev,
        {
          key: `med-${productId}`,
          itemType: 'medicine',
          productId,
          name: product.name,
          sku: product.sku || '',
          size: product.size || '',
          unitPrice,
          quantity: 1,
          maxStock: availableStock
        }
      ];
    });
  };

  // Add Consultation / Custom Service to Bill Cart
  const handleAddService = (nameOverride, priceOverride) => {
    const name = String(nameOverride ?? serviceName).trim();
    const price = Number(priceOverride ?? servicePrice);
    if (!name) {
      showToast('Enter consultation or service description', 'warning');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      showToast('Enter a valid amount', 'warning');
      return;
    }

    const key = `svc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setCartItems((prev) => [
      ...prev,
      {
        key,
        itemType: 'service',
        productId: null,
        name,
        sku: '',
        size: '',
        unitPrice: price,
        quantity: 1,
        maxStock: Infinity
      }
    ]);

    if (nameOverride === undefined) {
      setServiceName('');
      setServicePrice('');
    }
  };

  const handleUpdateQty = (key, delta) => {
    setCartItems((prev) => prev.map((item) => {
      if (item.key !== key) return item;
      const nextQty = item.quantity + delta;
      if (nextQty < 1) return item;
      if (item.itemType === 'medicine' && nextQty > item.maxStock) {
        showToast(`Maximum available stock for "${item.name}" is ${item.maxStock}.`, 'warning');
        return item;
      }
      return { ...item, quantity: nextQty };
    }));
  };

  const handleUpdatePrice = (key, newPrice) => {
    const parsed = Math.max(0, Number(newPrice) || 0);
    setCartItems((prev) => prev.map((item) => (item.key === key ? { ...item, unitPrice: parsed } : item)));
  };

  const handleUpdateDosage = (key, dosage) => {
    setCartItems((prev) => prev.map((item) => (item.key === key ? { ...item, dosage } : item)));
  };

  const handleRemoveCartItem = (key) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSelectCustomer = (customerId) => {
    setSelectedCustomerId(customerId);
    if (!customerId) return;
    const found = customers.find((c) => String(c._id || c.id) === String(customerId));
    if (found) {
      setPatientName(found.name || '');
      setPatientPhone(found.phone || '');
    }
  };

  // Totals Calculation (Non-GST)
  const subtotal = useMemo(() => (
    Math.round(cartItems.reduce((sum, item) => sum + (Number(item.unitPrice || 0) * Number(item.quantity || 1)), 0) * 100) / 100
  ), [cartItems]);

  const discountAmount = useMemo(() => {
    const raw = Math.max(0, Number(discountValue) || 0);
    if (discountType === 'percent') {
      return Math.min(subtotal, Math.round((subtotal * Math.min(100, raw) / 100) * 100) / 100);
    }
    return Math.min(subtotal, Math.round(raw * 100) / 100);
  }, [subtotal, discountType, discountValue]);

  const netTotal = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  const hasPartialPaid = amountPaid !== '';
  const parsedAmountPaid = hasPartialPaid
    ? Math.max(0, Math.min(netTotal, Math.round((Number(amountPaid) || 0) * 100) / 100))
    : (paymentStatus === 'Pending' ? 0 : netTotal);
  const balanceDue = Math.max(0, Math.round((netTotal - parsedAmountPaid) * 100) / 100);

  const handleResetBill = () => {
    setSelectedCustomerId('');
    setPatientName('');
    setPatientPhone('');
    setPatientAge('');
    setPatientGender('');
    setFollowUpDate('');
    setCartItems([]);
    setDiscountType('flat');
    setDiscountValue('');
    setPaymentMethod('Cash');
    setPaymentStatus('Paid');
    setAmountPaid('');
    setNotes('');
  };

  const handleGenerateBill = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      showToast('Add at least one medicine or consultation item to generate a bill.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        patientName: patientName.trim() || 'Walk-in Patient',
        patientPhone: patientPhone.trim(),
        patientAge: patientAge.trim(),
        patientGender,
        followUpDate,
        customer: selectedCustomerId || null,
        items: cartItems.map((item) => ({
          itemType: item.itemType,
          product: item.productId,
          name: item.name,
          sku: item.sku,
          size: item.size,
          dosage: (item.dosage || '').trim(),
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        discountType,
        discountValue: Number(discountValue) || 0,
        paymentMethod,
        paymentStatus: balanceDue > 0 ? 'Pending' : paymentStatus,
        amountPaid: hasPartialPaid ? parsedAmountPaid : null,
        notes: notes.trim()
      };

      const res = await billService.createBill(payload);
      const createdBill = res.data;

      setBills((prev) => [createdBill, ...prev]);

      if (Array.isArray(res.updatedProducts) && res.updatedProducts.length > 0) {
        const stockMap = new Map(res.updatedProducts.map((p) => [String(p._id || p.id), Number(p.stock ?? 0)]));
        setProducts((prev) => prev.map((p) => {
          const pid = String(p._id || p.id);
          return stockMap.has(pid) ? { ...p, stock: stockMap.get(pid) } : p;
        }));
      }

      handleResetBill();
      setPreviewBill(createdBill);
      showToast(`Bill ${createdBill.billNumber} created & stock deducted!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not generate bill.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBill = async (bill) => {
    const id = bill._id || bill.id;
    if (!id) return;
    if (!window.confirm(`Cancel bill ${bill.billNumber}? Deducted medicine stock will be restored automatically.`)) {
      return;
    }

    setCancellingId(id);
    try {
      const res = await billService.cancelBill(id);
      setBills((prev) => prev.map((b) => ((b._id || b.id) === id ? res.data : b)));

      if (Array.isArray(res.updatedProducts) && res.updatedProducts.length > 0) {
        const stockMap = new Map(res.updatedProducts.map((p) => [String(p._id || p.id), Number(p.stock ?? 0)]));
        setProducts((prev) => prev.map((p) => {
          const pid = String(p._id || p.id);
          return stockMap.has(pid) ? { ...p, stock: stockMap.get(pid) } : p;
        }));
      }

      showToast(`Bill ${bill.billNumber} cancelled and stock restored.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to cancel bill.', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const handleMarkPaid = async (bill) => {
    const id = bill._id || bill.id;
    if (!id) return;
    try {
      const res = await billService.markBillPaid(id, bill.paymentMethod);
      setBills((prev) => prev.map((b) => ((b._id || b.id) === id ? res.data : b)));
      showToast(`Bill ${bill.billNumber} marked as Paid.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update payment status.', 'error');
    }
  };

  const handleExportBills = () => {
    const columns = [
      { label: 'Bill No', accessor: (b) => b.billNumber },
      { label: 'Date', accessor: (b) => b.createdAt ? new Date(b.createdAt).toLocaleString('en-IN') : '' },
      { label: 'Patient Name', accessor: (b) => b.patientName },
      { label: 'Phone', accessor: (b) => b.patientPhone || '' },
      { label: 'Items', accessor: (b) => (b.items || []).map((i) => `${i.name} x${i.quantity}`).join('; ') },
      { label: 'Subtotal', accessor: (b) => b.subtotal },
      { label: 'Discount', accessor: (b) => b.discountAmount || 0 },
      { label: 'Net Total', accessor: (b) => b.totalAmount },
      { label: 'Payment Method', accessor: (b) => b.paymentMethod },
      { label: 'Payment Status', accessor: (b) => b.paymentStatus },
      { label: 'Bill Status', accessor: (b) => b.status }
    ];
    const ok = exportToCsv('Clinic_Billing_Register', columns, filteredBills);
    if (ok) showToast('Billing register exported to CSV!', 'success');
    else showToast('No bills available to export', 'warning');
  };

  return (
    <div className="space-y-6 pb-12 font-sans">

      {/* Hero Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#ff4e50] via-[#f97316] to-[#f9d423] p-6 sm:p-8 rounded-[2.25rem] border border-white/30 shadow-2xl shadow-orange-500/20 text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-black tracking-wide italic text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
              Clinic Billing & Stock POS
            </h1>
            <p className="text-xs sm:text-sm text-white/90 font-semibold mt-1">
              Create clinic bills with automatic stock deduction, A4 PDF &amp; 80mm / 58mm thermal printing
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('pos')}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'pos'
                  ? 'bg-slate-900 text-white shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>New Bill (POS)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-slate-900 text-white shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Bill History ({bills.length})</span>
            </button>
            <Link
              to="/admin/inventory"
              className="px-4 py-2 rounded-2xl text-xs font-black bg-white text-slate-900 hover:bg-slate-100 shadow-md transition-all inline-flex items-center gap-1.5"
            >
              <Boxes className="w-4 h-4 text-brandOrange-600" />
              <span>Manage Stock</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Today&apos;s Collection</span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">{formatRupees(metrics.todayRevenue)}</div>
            <p className="text-[11px] text-slate-500 font-semibold">{metrics.todayCount} bill(s) today</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Total Clinic Billing</span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">{formatRupees(metrics.totalRevenue)}</div>
            <p className="text-[11px] text-slate-500 font-semibold">{metrics.totalCount} active bills</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#0b344d] to-[#18587c] text-white flex items-center justify-center shadow-md">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Catalog Remedies</span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">{products.length}</div>
            <p className="text-[11px] text-slate-500 font-semibold">Live stock synced</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-amber-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-black text-amber-600 uppercase tracking-wider">Low / Out of Stock</span>
            <div className="text-2xl font-black text-amber-600 mt-0.5">{metrics.lowStockCount}</div>
            <p className="text-[11px] text-slate-500 font-semibold">Remedies needing restock</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-md">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {activeTab === 'pos' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

          {/* Left 7 Cols: Medicine Picker + Consultation Quick Add */}
          <div className="xl:col-span-7 space-y-5">

            {/* Quick Consultation / Custom Service Bar */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#0b344d] flex items-center justify-center">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Consultation / Custom Charge</h3>
                    <p className="text-[11px] text-slate-500">Add doctor consultation fee or non-stock service directly to bill</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAddService('Doctor Consultation Fee', 200)}
                    className="px-2.5 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0b344d] text-[11px] font-bold border border-sky-200/70 transition-colors cursor-pointer"
                  >
                    + Consultation ₹200
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddService('Follow-up Consultation', 100)}
                    className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold border border-emerald-200/70 transition-colors cursor-pointer"
                  >
                    + Follow-up ₹100
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  placeholder="e.g. Case Taking / Custom Remedy Mixture"
                  className="sm:col-span-7 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-brandOrange-500"
                />
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={servicePrice}
                  onChange={(e) => setServicePrice(e.target.value)}
                  placeholder="Amount (₹)"
                  className="sm:col-span-3 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-brandOrange-500"
                />
                <button
                  type="button"
                  onClick={() => handleAddService()}
                  className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Medicine Stock Catalog */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search remedy by name, SKU, potency or category..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-brandOrange-500"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'in-stock', label: 'In Stock' },
                    { id: 'low-stock', label: 'Low Stock' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStockFilter(tab.id)}
                      className={`px-3 py-2 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                        stockFilter === tab.id
                          ? 'bg-brandOrange-500 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => loadAllData(true)}
                    title="Refresh live stock"
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {loadingData && products.length === 0 ? (
                <div className="py-12 text-center text-xs font-semibold text-slate-400">
                  Loading dispensary stock catalog...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-12 text-center text-xs font-semibold text-slate-400">
                  No remedies match your filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
                  {filteredProducts.map((product) => {
                    const pid = String(product._id || product.id);
                    const stock = Math.max(0, Number(product.stock || 0));
                    const threshold = Number(product.lowStockThreshold ?? 5);
                    const inCartQty = cartItems.find((i) => i.itemType === 'medicine' && i.productId === pid)?.quantity || 0;
                    const price = Number(product.offerPrice ?? product.salePrice ?? product.price ?? product.regularPrice ?? 0);
                    const isOut = stock <= 0;
                    const isLow = stock > 0 && stock <= threshold;

                    return (
                      <div
                        key={pid}
                        className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          isOut
                            ? 'bg-slate-50/70 border-slate-200/70 opacity-75'
                            : 'bg-white border-slate-200/90 hover:border-brandOrange-400 hover:shadow-sm'
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="text-xs font-black text-slate-900 truncate">{product.name}</p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                            {product.sku && <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{product.sku}</span>}
                            {product.size && <span>{product.size}</span>}
                          </div>
                          <div className="flex items-center gap-2 pt-0.5">
                            <span className="text-xs font-black text-brandOrange-600">{formatRupees(price)}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              isOut
                                ? 'bg-rose-100 text-rose-700'
                                : isLow
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-700'
                            }`}>
                              {isOut ? 'Out of Stock' : `Stock: ${stock}`}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isOut || inCartQty >= stock}
                          onClick={() => handleAddProduct(product)}
                          className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 inline-flex items-center gap-1 transition-all ${
                            isOut || inCartQty >= stock
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              : 'bg-brandOrange-500 hover:bg-brandOrange-600 text-white shadow-sm cursor-pointer'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{inCartQty > 0 ? `Add (${inCartQty})` : 'Add'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Active Bill Builder */}
          <form
            onSubmit={handleGenerateBill}
            className="xl:col-span-5 bg-white/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 shadow-lg p-5 sm:p-6 space-y-5 sticky top-24"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">Current Patient Bill</h2>
                <p className="text-[11px] text-slate-500 font-medium">Non-GST Clinic Invoice • Auto Stock Deduction</p>
              </div>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetBill}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear Bill
                </button>
              )}
            </div>

            {/* Patient Details */}
            <div className="space-y-2.5">
              {customers.length > 0 && (
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleSelectCustomer(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brandOrange-500"
                >
                  <option value="">-- Optional: Select Registered Patient --</option>
                  {customers.map((c) => (
                    <option key={c._id || c.id} value={c._id || c.id}>
                      {c.name} {c.phone ? `(${c.phone})` : ''}
                    </option>
                  ))}
                </select>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-5 relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Patient Name (Walk-in)"
                    className="w-full pl-8 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-brandOrange-500"
                  />
                </div>
                <div className="sm:col-span-3 relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="Phone"
                    className="w-full pl-8 pr-2.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-brandOrange-500"
                  />
                </div>
                <input
                  type="text"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  placeholder="Age"
                  className="sm:col-span-2 px-2.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-brandOrange-500"
                />
                <select
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value)}
                  aria-label="Patient Gender"
                  className="sm:col-span-2 px-2 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-brandOrange-500 cursor-pointer"
                >
                  <option value="">Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Quick Add Medicine Dropdown (works directly inside Bill panel) */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">
                Select Medicine
              </label>
              <select
                value=""
                onChange={(e) => {
                  const chosenId = e.target.value;
                  if (!chosenId) return;
                  const found = products.find((p) => String(p._id || p.id) === chosenId);
                  if (found) handleAddProduct(found);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-brandOrange-500 cursor-pointer"
              >
                <option value="">-- Select Medicine to Add --</option>
                {products
                  .filter((p) => Number(p.stock || 0) > 0)
                  .map((p) => {
                    const pid = String(p._id || p.id);
                    const price = Number(p.offerPrice ?? p.salePrice ?? p.price ?? p.regularPrice ?? 0);
                    return (
                      <option key={pid} value={pid}>
                        {p.name}{p.size ? ` (${p.size})` : ''} — ₹{price} • Stock: {p.stock}
                      </option>
                    );
                  })}
              </select>
            </div>

            {/* Cart Items */}
            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {cartItems.length === 0 ? (
                <div className="py-6 text-center border-2 border-dashed border-slate-200 rounded-2xl text-xs font-semibold text-slate-400">
                  Select a medicine above or add from the left panel
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.key} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium">
                          {item.itemType === 'service'
                            ? 'Consultation / Service'
                            : `Stock left: ${item.maxStock}${item.size ? ` • ${item.size}` : ''}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCartItem(item.key)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.key, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-black text-slate-900">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.key, 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-bold">Rate ₹</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) => handleUpdatePrice(item.key, e.target.value)}
                          className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-right text-slate-900"
                        />
                        <span className="text-xs font-black text-slate-900 min-w-[68px] text-right">
                          {formatRupees(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={item.dosage || ''}
                      onChange={(e) => handleUpdateDosage(item.key, e.target.value)}
                      placeholder="Dosage (e.g. 5 drops 3 times daily)"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200/90 rounded-lg text-[11px] font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-brandOrange-500"
                    />
                  </div>
                ))
              )}
            </div>

            {/* Discount & Payment Options */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Discount
                  </label>
                  <div className="flex">
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value)}
                      className="px-2 py-2 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-xs font-bold text-slate-700"
                    >
                      <option value="flat">₹</option>
                      <option value="percent">%</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-r-xl text-xs font-bold text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Payment Status
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['Paid', 'Pending'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPaymentStatus(st)}
                        className={`py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                          paymentStatus === st
                            ? st === 'Paid'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-amber-500 text-white border-amber-500'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Payment Mode
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {['Cash', 'UPI', 'Card', 'Split'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMethod(mode)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        paymentMethod === mode
                          ? 'bg-[#0b344d] text-white border-[#0b344d] shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Next Follow-up Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-brandOrange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Amount Received (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder={paymentStatus === 'Pending' ? '0.00 (Optional partial)' : `${netTotal.toFixed(2)} (Full)`}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-brandOrange-500"
                  />
                </div>
              </div>

              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional general bill remarks / advice..."
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brandOrange-500"
              />
            </div>

            {/* Totals & Generate */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 font-semibold">
                <span>Subtotal ({cartItems.length} item{cartItems.length === 1 ? '' : 's'})</span>
                <span>{formatRupees(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-xs text-emerald-700 font-bold">
                  <span>Discount</span>
                  <span>- {formatRupees(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-slate-200">
                <span className="text-sm font-black text-slate-900">Net Payable</span>
                <span className="text-2xl font-black text-brandOrange-600">{formatRupees(netTotal)}</span>
              </div>
              {(hasPartialPaid || balanceDue > 0) && (
                <div className="pt-1.5 border-t border-dashed border-slate-200 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600 font-semibold">
                    <span>Amount Received</span>
                    <span className="text-emerald-700 font-bold">{formatRupees(parsedAmountPaid)}</span>
                  </div>
                  {balanceDue > 0 && (
                    <div className="flex justify-between text-amber-700 font-black">
                      <span>Balance Due</span>
                      <span>{formatRupees(balanceDue)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || cartItems.length === 0}
              className="btn-gradient-orange w-full py-3.5 rounded-2xl text-sm font-black shadow-lg shadow-orange-500/30 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{submitting ? 'Generating Bill...' : 'Generate Bill & Print'}</span>
            </button>
          </form>
        </div>
      ) : (
        /* Bill History & Register Tab */
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={billSearch}
                onChange={(e) => setBillSearch(e.target.value)}
                placeholder="Search by Bill No, Patient Name, Phone, or Remedy..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-brandOrange-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={billStatusFilter}
                onChange={(e) => setBillStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
              >
                <option value="All">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <select
                value={billPaymentFilter}
                onChange={(e) => setBillPaymentFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
              >
                <option value="All">All Modes</option>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Split">Split</option>
              </select>

              <button
                type="button"
                onClick={handleExportBills}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200/80 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/90 text-slate-600 border-b border-slate-200">
                <tr className="text-[10px] font-black uppercase tracking-wider">
                  <th className="py-3 px-4">Bill No &amp; Date</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4 text-right">Net Total</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBills.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold">
                      No bills found. Create your first bill in the POS tab.
                    </td>
                  </tr>
                ) : (
                  filteredBills.map((bill) => {
                    const id = bill._id || bill.id;
                    const dt = bill.createdAt ? new Date(bill.createdAt) : new Date();
                    const isCancelled = bill.status === 'Cancelled';

                    return (
                      <tr key={id} className={isCancelled ? 'bg-rose-50/30 opacity-75' : 'hover:bg-slate-50/70'}>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <p className="font-mono font-black text-slate-900">{bill.billNumber}</p>
                          <p className="text-[10.5px] text-slate-500">
                            {dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}{' '}
                            {dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{bill.patientName}</p>
                          {bill.patientPhone && <p className="text-[10.5px] text-slate-500">{bill.patientPhone}</p>}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <p className="text-slate-700 font-medium truncate">
                            {(bill.items || []).map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                          </p>
                          <p className="text-[10px] text-slate-400">{(bill.items || []).length} line item(s)</p>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="font-bold text-slate-800">{bill.paymentMethod}</span>
                          <span className={`block text-[10px] font-extrabold ${
                            bill.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'
                          }`}>
                            {bill.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900 whitespace-nowrap">
                          {formatRupees(bill.totalAmount)}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {bill.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewBill(bill)}
                              title="Print A4 PDF or Thermal Receipt"
                              className="px-2.5 py-1.5 rounded-xl bg-brandOrange-50 hover:bg-brandOrange-100 text-brandOrange-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Print</span>
                            </button>

                            {!isCancelled && bill.paymentStatus === 'Pending' && (
                              <button
                                type="button"
                                onClick={() => handleMarkPaid(bill)}
                                title="Mark as Paid"
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Paid</span>
                              </button>
                            )}

                            {!isCancelled && (
                              <button
                                type="button"
                                disabled={cancellingId === id}
                                onClick={() => handleCancelBill(bill)}
                                title="Cancel Bill & Restore Stock"
                                className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* A4 PDF & Thermal 80mm/58mm Print Modal */}
      <BillPrintModal
        bill={previewBill}
        isOpen={Boolean(previewBill)}
        onClose={() => setPreviewBill(null)}
      />
    </div>
  );
};

export default AdminBilling;
