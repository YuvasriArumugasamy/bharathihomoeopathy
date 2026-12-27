import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, ShieldAlert, CheckCircle2, Eye, Ban, X, 
  User, Phone, Mail, MapPin, ShoppingBag, IndianRupee, ShieldCheck, 
  ExternalLink, Sparkles, UserX, UserCheck, Download
} from 'lucide-react';
import { initialAdminCustomers } from '../../data/adminCustomersData';
import { customerService, getStoredCustomers } from '../../services/customerService';
import { useToast } from '../../context/ToastContext';
import { exportToCsv } from '../../utils/exportUtils';

export const AdminCustomers = () => {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState(() => {
    try {
      const data = typeof getStoredCustomers === 'function' ? getStoredCustomers() : [];
      return Array.isArray(data) ? data.filter(Boolean) : [];
    } catch {
      return [];
    }
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await customerService.getAdminCustomers();
        if (Array.isArray(data)) {
          setCustomers(data.filter(Boolean));
        }
      } catch (err) {
        console.warn("Failed to fetch customers:", err.message);
      }
    };
    fetchCustomers();
  }, []);

  // Computed metrics
  const totalPatients = Array.isArray(customers) ? customers.filter(Boolean).length : 0;
  const activePatients = Array.isArray(customers) ? customers.filter(c => c && c.status === 'Active').length : 0;
  const blockedPatients = Array.isArray(customers) ? customers.filter(c => c && (c.status === 'Blocked' || c.status === 'Inactive')).length : 0;
  const totalLifetimeRevenue = Array.isArray(customers) ? customers.reduce((sum, c) => sum + (Number(c?.totalSpent) || 0), 0) : 0;

  const filtered = customers.filter(c => {
    if (!c) return false;
    const matchesStatus = statusFilter === 'All'
      || (statusFilter === 'Blocked' ? (c.status === 'Blocked' || c.status === 'Inactive') : c.status === statusFilter);
    const q = search.toLowerCase().trim();
    const fullName = `${c.firstName || ''} ${c.lastName || ''}`.trim() || c.name || '';
    const email = (c.email || '').toLowerCase();
    const customerId = (c.customerId || c.id || c._id || '').toLowerCase();
    const phone = c.phone || '';

    const matchesSearch = !q || 
      fullName.toLowerCase().includes(q) || 
      email.includes(q) || 
      customerId.includes(q) ||
      phone.includes(q);

    return matchesStatus && matchesSearch;
  });

  const handleToggleBlock = (customer) => {
    const newStatus = customer.status === 'Active' ? 'Inactive' : 'Active';
    customerService.toggleBlockCustomer(customer.id || customer._id);
    setCustomers(prev => prev.map(c => (c.id === customer.id || c._id === customer.id) ? { ...c, status: newStatus } : c));
    if (selectedCustomer && (selectedCustomer.id === customer.id || selectedCustomer._id === customer.id)) {
      setSelectedCustomer(prev => ({ ...prev, status: newStatus }));
    }
    showToast(
      `Patient ${customer.firstName}'s account is now marked as ${newStatus}`, 
      newStatus === 'Active' ? 'success' : 'warning'
    );
  };

  const handleExportCustomers = () => {
    const columns = [
      { label: 'Patient ID', accessor: (c) => c.customerId || c.id },
      { label: 'Name', accessor: (c) => `${c.firstName} ${c.lastName || ''}`.trim() },
      { label: 'Email', accessor: (c) => c.email || '' },
      { label: 'Phone', accessor: (c) => c.phone || '' },
      { label: 'City', accessor: (c) => c.city || '' },
      { label: 'State', accessor: (c) => c.state || 'Tamil Nadu' },
      { label: 'Orders Count', accessor: (c) => c.ordersCount || 0 },
      { label: 'Total Spent (INR)', accessor: (c) => Number(c.totalSpent || 0) },
      { label: 'Account Status', accessor: (c) => c.status || 'Active' },
      { label: 'Joined Date', accessor: (c) => c.joinedDate || '' }
    ];
    const ok = exportToCsv('Patient_Directory', columns, filtered);
    if (ok) {
      showToast('Patient Directory exported to Excel / CSV!', 'success');
    } else {
      showToast('No patients to export', 'warning');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* 1. Hero Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#ff4e50] via-[#f97316] to-[#f9d423] p-6 sm:p-8 lg:p-9 rounded-[2.25rem] border border-white/30 shadow-2xl shadow-orange-500/20 text-white mb-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-amber-300/25 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-center gap-5 text-center sm:text-left">
          <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-black tracking-wide font-sans italic text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
            Patient Directory
          </h1>
        </div>
      </div>

      {/* KPI Overview Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Registered Patients</span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-navy-900">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-navy-950">{totalPatients}</span>
            <span className="text-xs text-slate-400 font-semibold">Profiles</span>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Accounts</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600">{activePatients}</span>
            <span className="text-xs text-emerald-700/80 font-semibold">Verified</span>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Spending</span>
            <div className="w-9 h-9 rounded-xl bg-brandOrange-50 flex items-center justify-center text-brandOrange-600">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-brandOrange-600">
              ₹{totalPatients ? Math.round(totalLifetimeRevenue / totalPatients).toLocaleString('en-IN') : 0}
            </span>
            <span className="text-xs text-brandOrange-700/80 font-semibold">Per Patient</span>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Restricted Accounts</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-600">{blockedPatients}</span>
            <span className="text-xs text-rose-700/80 font-semibold">Blocked</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white/95 backdrop-blur-sm p-5 rounded-[2rem] border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by patient name, email, phone, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs font-medium bg-slate-50/80 border border-slate-200/80 rounded-xl focus:outline-none focus:border-brandOrange-500 focus:bg-white transition-all shadow-inner"
          />
        </div>

        {/* Status Filters & Export */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">Filter:</span>
          {['All', 'Active', 'Blocked'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-smooth cursor-pointer ${
                statusFilter === st
                  ? 'bg-gradient-to-r from-[#ff4e50] via-[#f97316] to-[#f9d423] text-white shadow-md'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-navy-900 border border-slate-200/60'
              }`}
            >
              {st === 'All' ? 'All Patients' : st}
            </button>
          ))}
          <button
            onClick={handleExportCustomers}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs transition-all shadow-xs cursor-pointer ml-auto sm:ml-2"
            title="Export patient directory to Excel / CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Patients Table Container */}
      <div className="bg-white/95 backdrop-blur-sm rounded-[2.25rem] border border-slate-200/90 shadow-[0_4px_25px_-4px_rgba(15,36,56,0.06)] overflow-hidden">
        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[10px] font-black uppercase tracking-wider text-slate-400">
                <th className="py-4 px-6">Patient Profile</th>
                <th className="py-4 px-5">Patient ID</th>
                <th className="py-4 px-5">Phone & City</th>
                <th className="py-4 px-5">Orders Placed</th>
                <th className="py-4 px-5">Lifetime Value</th>
                <th className="py-4 px-5">Account Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <p className="font-bold text-sm text-slate-600">No patient records match your search.</p>
                    <p className="text-xs text-slate-400 mt-1">Try clearing search filters or entering a different query.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((cust, idx) => (
                  <tr 
                    key={cust.id || cust._id || cust.customerId || idx} 
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    {/* Patient Profile */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brandOrange-100 to-amber-100 text-brandOrange-700 flex items-center justify-center font-black text-sm border border-brandOrange-200/60 shadow-2xs">
                          {(cust.firstName || cust.name || 'P')[0]?.toUpperCase() || 'P'}
                        </div>
                        <div>
                          <p className="font-heading font-black text-navy-950 text-sm group-hover:text-brandOrange-600 transition-colors">
                            {cust.firstName || cust.name || 'Patient'} {cust.lastName || ''}
                          </p>
                          <span className="text-slate-400 text-[11px] font-medium block">
                            {cust.email || 'No email registered'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Patient ID */}
                    <td className="py-4 px-5 font-mono font-bold text-slate-500">
                      <span className="bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200 text-[11px]">
                        {cust.customerId || (cust._id ? `PAT-${String(cust._id).slice(-4).toUpperCase()}` : `PAT-${1000 + idx}`)}
                      </span>
                    </td>

                    {/* Phone & Location */}
                    <td className="py-4 px-5 text-slate-600">
                      <p className="font-medium text-navy-900">{cust.phone || 'N/A'}</p>
                      <p className="text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {cust.city || 'Tamil Nadu'}
                      </p>
                    </td>

                    {/* Order Count */}
                    <td className="py-4 px-5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 font-bold text-navy-900 text-xs">
                        <ShoppingBag className="w-3.5 h-3.5 text-brandOrange-500" />
                        <span>{cust.ordersCount || 0} Orders</span>
                      </div>
                    </td>

                    {/* Total Spent */}
                    <td className="py-4 px-5 font-black text-brandOrange-600 text-sm font-display">
                      ₹{(cust.totalSpent || 0).toLocaleString('en-IN')}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                        cust.status === 'Active' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {cust.status === 'Active' ? <CheckCircle2 className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                        <span>{cust.status}</span>
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedCustomer(cust)}
                          className="p-2 text-slate-400 hover:text-navy-950 hover:bg-slate-100 rounded-xl transition-all"
                          title="View Patient Dossier"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleBlock(cust)}
                          className={`p-2 rounded-xl transition-all ${
                            cust.status === 'Active' 
                              ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50' 
                              : 'text-rose-600 bg-rose-50 hover:bg-rose-100'
                          }`}
                          title={cust.status === 'Active' ? 'Block Patient' : 'Unblock Patient'}
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View Card Grid */}
        <div className="md:hidden divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No patients found matching your search.
            </div>
          ) : (
            filtered.map((cust, idx) => (
              <div 
                key={cust.id || cust._id || cust.customerId || idx}
                onClick={() => setSelectedCustomer(cust)}
                className="p-4 space-y-3 hover:bg-slate-50/60 transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brandOrange-100 text-brandOrange-600 font-black flex items-center justify-center text-sm">
                      {(cust.firstName || cust.name || 'P')[0]?.toUpperCase() || 'P'}
                    </div>
                    <div>
                      <h4 className="font-heading font-black text-navy-950 text-sm">
                        {cust.firstName || cust.name || 'Patient'} {cust.lastName || ''}
                      </h4>
                      <span className="font-mono text-[10px] text-slate-400">
                        {cust.customerId || (cust._id ? `PAT-${String(cust._id).slice(-4).toUpperCase()}` : `PAT-${1000 + idx}`)}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                    cust.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {cust.status}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs pt-1">
                  <div>
                    <p className="font-medium text-slate-700 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {cust.phone || 'N/A'}
                    </p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3 text-slate-400" />
                      {cust.email}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Spent</span>
                    <span className="font-black text-slate-900 text-sm font-display block mt-0.5">
                      ₹{(cust.totalSpent || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded mt-1 inline-block">
                      {cust.ordersCount || 0} Orders
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-brandOrange-600 font-bold">
                  <span className="text-slate-400 text-[11px] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {cust.city || 'Tamil Nadu, IN'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    View Full Dossier <Eye className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Patient Profile Centered Modal */}
      {selectedCustomer && (
        <div 
          onClick={() => setSelectedCustomer(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-[2.5rem] p-6 sm:p-8 space-y-6 shadow-2xl shadow-navy-950/30 border border-slate-200/90 animate-in zoom-in-95 duration-200 flex flex-col justify-between"
          >
            
            <div className="space-y-6">
              
              {/* Top Bar */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-brandOrange-50 text-brandOrange-600">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Patient Record</span>
                    <h3 className="font-heading font-black text-navy-950 text-base">Profile Dossier</h3>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedCustomer(null)} 
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Bio */}
              <div className="text-center space-y-3 p-5 bg-gradient-to-b from-slate-50 to-white rounded-[2rem] border border-slate-100">
                <div>
                  <h4 className="font-heading font-black text-xl text-navy-950">
                    {selectedCustomer.firstName || selectedCustomer.name || 'Patient'} {selectedCustomer.lastName || ''}
                  </h4>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {selectedCustomer.customerId || 'PAT-RECORD'} • Joined {selectedCustomer.joinedDate || '2026'}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                    selectedCustomer.status === 'Active' 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {selectedCustomer.status === 'Active' ? 'Active Member' : 'Account Blocked'}
                  </span>
                </div>
              </div>

              {/* Lifetime Metrics Tile */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Remedy Orders</span>
                  <span className="text-xl font-black text-navy-950 mt-1 block">{selectedCustomer.ordersCount || 0}</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Spent</span>
                  <span className="text-xl font-black text-brandOrange-600 mt-1 block">₹{(selectedCustomer.totalSpent || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Contact & Address Details */}
              <div className="bg-slate-50/90 p-5 rounded-[2rem] border border-slate-100 space-y-3.5 text-xs text-slate-700">
                <h5 className="font-bold text-navy-950 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brandOrange-500" />
                  Prescription Shipping Address
                </h5>
                <div className="space-y-2 pt-1 text-slate-600">
                  <p className="flex items-center gap-2 font-medium">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {selectedCustomer.phone || 'Phone not registered'}
                  </p>
                  <p className="flex items-center gap-2 font-medium">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {selectedCustomer.email}
                  </p>
                  <div className="pt-2 border-t border-slate-200/60 leading-relaxed">
                    <p className="font-bold text-navy-900">{selectedCustomer.city || 'Coimbatore, Tamil Nadu'}</p>
                    <p>{selectedCustomer.state || 'Tamil Nadu'}</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <button
                onClick={() => handleToggleBlock(selectedCustomer)}
                className={`w-full py-3 px-4 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  selectedCustomer.status === 'Active'
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200'
                }`}
              >
                <Ban className="w-4 h-4" />
                {selectedCustomer.status === 'Active' ? 'Block Patient Account' : 'Unblock Account Access'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminCustomers;
