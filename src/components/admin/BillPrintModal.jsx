import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, FileText, Receipt, ShieldCheck, MessageCircle } from 'lucide-react';
import { assets } from '../../assets';

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const formatCurrency = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}`;

const formatFollowUp = (dateStr) => {
  if (!dateStr) return '';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const buildThermalReceiptHtml = (bill, widthMm) => {
  const createdAt = bill.createdAt ? new Date(bill.createdAt) : new Date();
  const dateStr = createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const items = Array.isArray(bill.items) ? bill.items : [];
  const is58 = widthMm === 58;

  const itemRows = items.map((item) => {
    const qty = Number(item.quantity || 1);
    const rate = Number(item.unitPrice ?? item.price ?? 0);
    const lineTotal = Number(item.lineTotal ?? qty * rate);
    const meta = [item.size, item.sku].filter(Boolean).join(' • ');
    const dosageHtml = item.dosage ? `<div class="item-meta">Dosage: ${escapeHtml(item.dosage)}</div>` : '';
    return `
      <tr>
        <td colspan="3" class="item-name">${escapeHtml(item.name)}${meta ? `<div class="item-meta">${escapeHtml(meta)}</div>` : ''}${dosageHtml}</td>
      </tr>
      <tr class="item-nums">
        <td>${qty} x ${rate.toFixed(2)}</td>
        <td></td>
        <td class="right">${lineTotal.toFixed(2)}</td>
      </tr>
    `;
  }).join('');

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(bill.billNumber || 'Clinic Receipt')}</title>
  <style>
    @page {
      size: ${widthMm}mm auto;
      margin: 2mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: ${is58 ? '2mm' : '3mm'};
      width: ${widthMm}mm;
      font-family: 'Courier New', Courier, monospace;
      font-size: ${is58 ? '10px' : '11.5px'};
      line-height: 1.35;
      color: #000;
      background: #fff;
    }
    .center { text-align: center; }
    .right { text-align: right; }
    .bold { font-weight: 700; }
    .clinic-name {
      font-size: ${is58 ? '12.5px' : '14px'};
      font-weight: 800;
      margin: 0;
      text-transform: uppercase;
    }
    .sub {
      font-size: ${is58 ? '9px' : '10px'};
      margin: 2px 0;
    }
    .dash {
      border-top: 1px dashed #000;
      margin: 6px 0;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      font-size: ${is58 ? '9.5px' : '10.5px'};
      margin: 1.5px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      text-align: left;
      font-size: ${is58 ? '9.5px' : '10.5px'};
      border-bottom: 1px dashed #000;
      padding-bottom: 3px;
    }
    .item-name {
      padding-top: 4px;
      font-weight: 700;
    }
    .item-meta {
      font-weight: 400;
      font-size: ${is58 ? '8.5px' : '9.5px'};
    }
    .item-nums td {
      padding-bottom: 3px;
      font-size: ${is58 ? '9.5px' : '10.5px'};
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      margin: 2px 0;
      font-size: ${is58 ? '10px' : '11px'};
    }
    .grand-total {
      font-size: ${is58 ? '13px' : '15px'};
      font-weight: 800;
      border-top: 1px dashed #000;
      border-bottom: 1px dashed #000;
      padding: 4px 0;
      margin: 4px 0;
    }
    .footer {
      text-align: center;
      font-size: ${is58 ? '9px' : '10px'};
      margin-top: 6px;
    }
  </style>
</head>
<body>
  <div class="center">
    <p class="clinic-name">Dr. Bharathi's Homeo Care</p>
    <p class="sub">Municipality Complex, 143, Nethaji Rd</p>
    <p class="sub">Melapalayam, Tirunelveli - 627005</p>
    <p class="sub">Ph: +91 90258 54711</p>
  </div>

  <div class="dash"></div>

  <div class="meta-row"><span class="bold">Bill No:</span><span class="bold">${escapeHtml(bill.billNumber)}</span></div>
  <div class="meta-row"><span>Date:</span><span>${escapeHtml(dateStr)} ${escapeHtml(timeStr)}</span></div>
  <div class="meta-row"><span>Patient:</span><span class="bold">${escapeHtml(bill.patientName || 'Walk-in Patient')}</span></div>
  ${(bill.patientAge || bill.patientGender) ? `<div class="meta-row"><span>Age/Gender:</span><span>${escapeHtml([bill.patientAge, bill.patientGender].filter(Boolean).join(' / '))}</span></div>` : ''}
  ${bill.patientPhone ? `<div class="meta-row"><span>Phone:</span><span>${escapeHtml(bill.patientPhone)}</span></div>` : ''}
  ${bill.followUpDate ? `<div class="meta-row"><span>Follow-up:</span><span class="bold">${escapeHtml(formatFollowUp(bill.followUpDate))}</span></div>` : ''}
  ${bill.status === 'Cancelled' ? `<div class="center bold" style="margin-top:4px;">*** CANCELLED BILL ***</div>` : ''}

  <div class="dash"></div>

  <table>
    <thead>
      <tr>
        <th>Item / Qty x Rate</th>
        <th></th>
        <th class="right">Amt (Rs)</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows}
    </tbody>
  </table>

  <div class="dash"></div>

  <div class="total-row"><span>Subtotal:</span><span>Rs. ${Number(bill.subtotal || 0).toFixed(2)}</span></div>
  ${Number(bill.discountAmount || 0) > 0 ? `<div class="total-row"><span>Discount:</span><span>- Rs. ${Number(bill.discountAmount).toFixed(2)}</span></div>` : ''}
  <div class="total-row grand-total"><span>NET TOTAL:</span><span>Rs. ${Number(bill.totalAmount || 0).toFixed(2)}</span></div>

  <div class="meta-row"><span>Payment:</span><span class="bold">${escapeHtml(bill.paymentMethod || 'Cash')} (${escapeHtml(bill.paymentStatus || 'Paid')})</span></div>
  ${Number(bill.balanceDue || 0) > 0 ? `<div class="meta-row"><span>Paid:</span><span>Rs. ${Number(bill.amountPaid || 0).toFixed(2)}</span></div><div class="meta-row"><span class="bold">Balance Due:</span><span class="bold">Rs. ${Number(bill.balanceDue || 0).toFixed(2)}</span></div>` : ''}
  ${bill.notes ? `<div class="sub" style="margin-top:4px;">Note: ${escapeHtml(bill.notes)}</div>` : ''}

  <div class="dash"></div>

  <div style="text-align:center; margin: 6px 0 4px;">
    <img src="${escapeHtml(assets.doctorSignature)}" alt="Dr. K. Lakshmi Bharathi Signature" style="max-width: ${is58 ? '28mm' : '36mm'}; max-height: ${is58 ? '11mm' : '14mm'}; object-fit: contain; display: block; margin: 0 auto 2px;" />
    <div style="border-top: 1px solid #333; width: ${is58 ? '30mm' : '38mm'}; margin: 0 auto 2px;"></div>
    <div style="font-size: ${is58 ? '8.5px' : '9.5px'}; font-weight: 700;">Authorized Signature</div>
  </div>

  <div class="footer">
    <p style="margin:2px 0;">Thank you for visiting Dr. Bharathi's Homeo Care!</p>
    <p style="margin:2px 0;">Get well soon • Natural &amp; Gentle Healing</p>
  </div>
</body>
</html>`;
};

export const BillPrintModal = ({ bill, isOpen, onClose }) => {
  const [printMode, setPrintMode] = useState('a4'); // 'a4' | '80mm' | '58mm'

  if (!isOpen || !bill) return null;

  const createdAt = bill.createdAt ? new Date(bill.createdAt) : new Date();
  const billDate = createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const billTime = createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const items = Array.isArray(bill.items) ? bill.items : [];

  const handlePrint = () => {
    if (printMode === 'a4') {
      const originalTitle = document.title;
      const safeBillNum = (bill.billNumber || 'BILL').replace(/[^a-zA-Z0-9_-]/g, '');
      const cleanPatient = (bill.patientName || '').replace(/[^a-zA-Z0-9]/g, '');
      document.title = cleanPatient ? `Bharathi_Bill_${safeBillNum}_${cleanPatient}` : `Bharathi_Bill_${safeBillNum}`;

      setTimeout(() => window.print(), 120);
      setTimeout(() => {
        document.title = originalTitle;
      }, 2500);
      return;
    }

    const widthMm = printMode === '58mm' ? 58 : 80;
    const html = buildThermalReceiptHtml(bill, widthMm);
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow?.document;
    if (!frameDoc) {
      document.body.removeChild(iframe);
      return;
    }

    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1500);
    }, 200);
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = String(bill.patientPhone || '').replace(/\D/g, '');
    const phoneWithCode = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const itemLines = items.map((item, idx) =>
      `${idx + 1}. ${item.name} x ${item.quantity} = ₹${Number(item.lineTotal ?? item.quantity * item.unitPrice).toFixed(2)}${item.dosage ? ` (${item.dosage})` : ''}`
    ).join('\n');

    const msg = [
      `*Dr. Bharathi's Homeo Care*`,
      `Bill No: *${bill.billNumber}* (${billDate})`,
      `Patient: ${bill.patientName}`,
      ``,
      `*Items:*`,
      itemLines,
      ``,
      Number(bill.discountAmount || 0) > 0 ? `Discount: -₹${Number(bill.discountAmount).toFixed(2)}` : null,
      `*Total Payable: ₹${Number(bill.totalAmount || 0).toFixed(2)}*`,
      `Payment: ${bill.paymentMethod} (${bill.paymentStatus})`,
      Number(bill.balanceDue || 0) > 0 ? `Paid: ₹${Number(bill.amountPaid || 0).toFixed(2)} | Balance Due: ₹${Number(bill.balanceDue).toFixed(2)}` : null,
      bill.followUpDate ? `Next Follow-up: ${formatFollowUp(bill.followUpDate)}` : null,
      ``,
      `Municipality complex, 143, Nethaji Rd, Melapalayam, Tirunelveli`
    ].filter((line) => line !== null).join('\n');

    const url = phoneWithCode
      ? `https://wa.me/${phoneWithCode}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-navy-950/75 backdrop-blur-sm print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-3xl max-h-[96vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto print:max-h-none print:shadow-none print:border-none print:rounded-none">

        {/* Top Control Bar (Hidden in Print) */}
        <div className="bg-slate-900 text-white px-3.5 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5 shrink-0 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] sm:text-xs font-black text-slate-300 uppercase tracking-wider">
              Clinic Bill
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-black font-mono bg-brandOrange-500/20 text-brandOrange-400 border border-brandOrange-500/30">
              {bill.billNumber}
            </span>
          </div>

          {/* Print Format Switcher */}
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              type="button"
              onClick={() => setPrintMode('a4')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                printMode === 'a4'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>A4 PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setPrintMode('80mm')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                printMode === '80mm'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>80mm</span>
            </button>
            <button
              type="button"
              onClick={() => setPrintMode('58mm')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                printMode === '58mm'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>58mm</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              title="Share Bill on WhatsApp"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] sm:text-xs font-black transition-all cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-brandOrange-500 hover:bg-brandOrange-600 text-white rounded-xl text-[11px] sm:text-xs font-black shadow-md shadow-brandOrange-500/30 transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{printMode === 'a4' ? 'Print A4 PDF' : `Print ${printMode}`}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-all cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="overflow-y-auto flex-1 bg-slate-50/70 p-3.5 sm:p-6 print:p-0 print:bg-white print:overflow-visible">
          {printMode === 'a4' ? (
            <div className="bg-white p-5 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs font-serif text-slate-900 space-y-5 print:border-none print:shadow-none print:p-0 print:m-0 print:space-y-3 invoice-print-container">

              {/* Clinic Letterhead */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b-2 border-brandOrange-500/30 pb-4 print:pb-2">
                <div className="flex items-center gap-3">
                  <img
                    src={assets.logo}
                    alt="Dr. Bharathi's Homeo Care"
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-brandOrange-500/40 shadow-xs shrink-0"
                  />
                  <div>
                    <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                      Dr. Bharathi’s Homeo Care
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-sans">
                      Municipality complex, 143, Nethaji Rd, Melapalayam, Tirunelveli - 627005
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-brandOrange-600 font-bold font-sans">
                      Regd Clinic Lic No: HOM-TN-2016-8941
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right font-sans text-[11px] sm:text-xs text-slate-600 space-y-0.5">
                  <p className="font-bold text-slate-900">Dr. Bharathi, B.H.M.S.</p>
                  <p>Ph: +91 90258 54711</p>
                  <p className="text-slate-500">bharathihomoeopathy246@gmail.com</p>
                </div>
              </div>

              {/* Patient & Bill Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans text-xs bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200/80 print:bg-white print:p-2.5">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Billed To (Patient)</span>
                  <p className="font-bold text-slate-900 text-sm">{bill.patientName || 'Walk-in Patient'}</p>
                  {bill.patientPhone && <p className="text-slate-600">Phone: {bill.patientPhone}</p>}
                  {(bill.patientAge || bill.patientGender) && (
                    <p className="text-slate-600">
                      {[bill.patientAge ? `Age: ${bill.patientAge}` : '', bill.patientGender].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>

                <div className="space-y-1 sm:text-right">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Clinic Bill Details</span>
                  <p className="font-mono font-black text-slate-900 text-sm">{bill.billNumber}</p>
                  <p className="text-slate-600">Date: {billDate} • {billTime}</p>
                  {bill.followUpDate && (
                    <p className="text-slate-700 font-semibold">
                      Next Follow-up: <span className="text-brandOrange-600 font-bold">{formatFollowUp(bill.followUpDate)}</span>
                    </p>
                  )}
                  <p className="text-slate-600">
                    Payment: <strong className="text-slate-800">{bill.paymentMethod}</strong>{' '}
                    <span className={`font-bold ${bill.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      ({bill.paymentStatus})
                    </span>
                  </p>
                  {bill.status === 'Cancelled' && (
                    <span className="inline-block px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-black text-[10px] uppercase">
                      Cancelled
                    </span>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto border border-slate-200/80 rounded-xl print:border-slate-300">
                <table className="w-full text-left font-sans text-xs">
                  <thead className="bg-slate-100/90 text-slate-600 border-b border-slate-200">
                    <tr className="text-[10px] font-black uppercase tracking-wider">
                      <th className="py-2.5 px-3 text-center">#</th>
                      <th className="py-2.5 px-3">Medicine / Consultation Description</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Rate</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 print:divide-slate-200">
                    {items.map((item, idx) => {
                      const qty = Number(item.quantity || 1);
                      const rate = Number(item.unitPrice ?? item.price ?? 0);
                      const lineTotal = Number(item.lineTotal ?? qty * rate);
                      return (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <p className="font-bold text-slate-900">{item.name}</p>
                            {(item.size || item.sku || item.itemType === 'service') && (
                              <p className="text-[10px] text-slate-400">
                                {item.itemType === 'service' ? 'Clinical Consultation / Service' : [item.size, item.sku].filter(Boolean).join(' • ')}
                              </p>
                            )}
                            {item.dosage && (
                              <p className="text-[10.5px] font-semibold text-teal-700 mt-0.5">
                                Dosage: {item.dosage}
                              </p>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold text-slate-800">{qty}</td>
                          <td className="py-2.5 px-3 text-right text-slate-600">{formatCurrency(rate)}</td>
                          <td className="py-2.5 px-3 text-right font-black text-slate-900 whitespace-nowrap">{formatCurrency(lineTotal)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Summary Footer */}
              <div className="pt-3 border-t-2 border-slate-200 flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-start gap-4 font-sans">
                <div className="space-y-1.5 text-xs text-slate-500 max-w-sm">
                  <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                    <ShieldCheck className="w-4 h-4 text-brandOrange-500" />
                    <span>Dr. Bharathi’s Dispensary Bill</span>
                  </div>
                  {bill.notes && (
                    <p className="text-[11px] text-slate-600 bg-amber-50/60 px-2.5 py-1.5 rounded-lg border border-amber-200/60">
                      <strong>Notes:</strong> {bill.notes}
                    </p>
                  )}
                  <p className="text-[10.5px] leading-relaxed text-slate-400">
                    Store homeopathic remedies away from direct sunlight, camphor, coffee, and strong aromatics.
                  </p>
                </div>

                <div className="w-full sm:w-64 space-y-1.5 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 print:bg-white print:border-slate-300">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-semibold">{formatCurrency(bill.subtotal)}</span>
                  </div>
                  {Number(bill.discountAmount || 0) > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount:</span>
                      <span className="font-bold">- {formatCurrency(bill.discountAmount)}</span>
                    </div>
                  )}
                  <div className="pt-1.5 border-t border-slate-200 flex justify-between items-baseline font-black text-base text-slate-900 font-serif">
                    <span>Net Total:</span>
                    <span className="text-brandOrange-600 font-sans text-lg">{formatCurrency(bill.totalAmount)}</span>
                  </div>
                  {Number(bill.balanceDue || 0) > 0 && (
                    <div className="pt-1.5 border-t border-dashed border-slate-200 space-y-1 text-[11px]">
                      <div className="flex justify-between text-slate-600">
                        <span>Amount Paid:</span>
                        <span className="font-bold text-emerald-700">{formatCurrency(bill.amountPaid || 0)}</span>
                      </div>
                      <div className="flex justify-between text-amber-700 font-black">
                        <span>Balance Due:</span>
                        <span>{formatCurrency(bill.balanceDue)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Signature */}
              <div className="pt-4 border-t border-dashed border-slate-200 flex flex-col sm:flex-row justify-between items-center sm:items-end gap-3 font-sans text-xs">
                <div className="text-[10.5px] text-slate-400">
                  <p>Thank you for choosing Dr. Bharathi’s Homeo Care.</p>
                  <p>Support: +91 90258 54711</p>
                </div>
                <div className="text-center space-y-1">
                  <div className="w-36 h-12 border-b border-slate-400 mx-auto flex items-end justify-center pb-1">
                    <img
                      src={assets.doctorSignature}
                      alt="Dr. K. Lakshmi Bharathi Signature"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <p className="font-bold text-slate-800 text-[11px]">Authorized Signature</p>
                </div>
              </div>
            </div>
          ) : (
            /* Thermal 80mm / 58mm Live Preview */
            <div className="flex justify-center py-2">
              <div
                style={{ width: printMode === '58mm' ? '235px' : '315px' }}
                className="bg-white border border-slate-300 shadow-md p-4 font-mono text-slate-900 text-[11px] leading-snug rounded-lg"
              >
                <div className="text-center space-y-0.5">
                  <p className="font-black text-xs uppercase tracking-tight">Dr. Bharathi's Homeo Care</p>
                  <p className="text-[10px] text-slate-600">Municipality Complex, 143, Nethaji Rd</p>
                  <p className="text-[10px] text-slate-600">Melapalayam, Tirunelveli - 627005</p>
                  <p className="text-[10px] text-slate-600">Ph: +91 90258 54711</p>
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5" />

                <div className="space-y-0.5 text-[10.5px]">
                  <div className="flex justify-between">
                    <span>Bill No:</span>
                    <span className="font-bold">{bill.billNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span>{billDate} {billTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Patient:</span>
                    <span className="font-bold">{bill.patientName || 'Walk-in Patient'}</span>
                  </div>
                  {(bill.patientAge || bill.patientGender) && (
                    <div className="flex justify-between">
                      <span>Age/Gender:</span>
                      <span>{[bill.patientAge, bill.patientGender].filter(Boolean).join(' / ')}</span>
                    </div>
                  )}
                  {bill.patientPhone && (
                    <div className="flex justify-between">
                      <span>Phone:</span>
                      <span>{bill.patientPhone}</span>
                    </div>
                  )}
                  {bill.followUpDate && (
                    <div className="flex justify-between">
                      <span>Follow-up:</span>
                      <span className="font-bold">{formatFollowUp(bill.followUpDate)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5" />

                <div className="space-y-1.5">
                  <div className="flex justify-between font-bold text-[10px] border-b border-dashed border-slate-300 pb-1">
                    <span>Item / Qty x Rate</span>
                    <span>Amt</span>
                  </div>
                  {items.map((item, idx) => {
                    const qty = Number(item.quantity || 1);
                    const rate = Number(item.unitPrice ?? item.price ?? 0);
                    const lineTotal = Number(item.lineTotal ?? qty * rate);
                    return (
                      <div key={idx} className="space-y-0.5 text-[10.5px]">
                        <p className="font-bold leading-tight">{item.name}</p>
                        {item.dosage && <p className="text-[9.5px] text-slate-600">Dosage: {item.dosage}</p>}
                        <div className="flex justify-between text-slate-700">
                          <span>{qty} x ₹{rate.toFixed(2)}</span>
                          <span className="font-bold text-slate-900">₹{lineTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5" />

                <div className="space-y-1 text-[10.5px]">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{Number(bill.subtotal || 0).toFixed(2)}</span>
                  </div>
                  {Number(bill.discountAmount || 0) > 0 && (
                    <div className="flex justify-between">
                      <span>Discount:</span>
                      <span>- ₹{Number(bill.discountAmount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-sm border-y border-dashed border-slate-500 py-1.5 my-1">
                    <span>NET TOTAL:</span>
                    <span>₹{Number(bill.totalAmount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span>Payment:</span>
                    <span className="font-bold">{bill.paymentMethod} ({bill.paymentStatus})</span>
                  </div>
                  {Number(bill.balanceDue || 0) > 0 && (
                    <>
                      <div className="flex justify-between text-[10px]">
                        <span>Paid:</span>
                        <span>₹{Number(bill.amountPaid || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-bold">
                        <span>Balance Due:</span>
                        <span>₹{Number(bill.balanceDue || 0).toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5" />

                <div className="flex flex-col items-center my-2">
                  <img
                    src={assets.doctorSignature}
                    alt="Dr. K. Lakshmi Bharathi Signature"
                    className="h-9 max-w-[120px] object-contain"
                  />
                  <div className="w-28 border-t border-slate-500 mt-0.5 pt-0.5 text-center text-[9.5px] font-bold text-slate-800">
                    Authorized Signature
                  </div>
                </div>

                <div className="text-center text-[9.5px] text-slate-600 space-y-0.5">
                  <p className="font-bold">Thank you for visiting!</p>
                  <p>Natural &amp; Gentle Homeopathic Healing</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default BillPrintModal;
