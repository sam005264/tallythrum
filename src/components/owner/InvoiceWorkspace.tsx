import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { Invoice, Currency, InvoiceStatus, InvoiceProposal } from '../../types/finance';
import {
  Search,
  Plus,
  Archive,
  RefreshCw,
  FileText,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Mail,
  Send,
  Calendar,
  DollarSign,
  ArrowRight,
  ShieldAlert,
  ChevronDown,
  History,
  Lock,
} from 'lucide-react';

interface InvoiceWorkspaceProps {
  onNavigate: (view: string) => void;
  selectedInvoiceId?: string;
}

export const InvoiceWorkspace: React.FC<InvoiceWorkspaceProps> = ({ onNavigate, selectedInvoiceId }) => {
  const {
    invoices,
    createInvoice,
    archiveInvoice,
    reopenInvoice,
    proposeInvoiceChange,
    approveInvoiceProposal,
    declineInvoiceProposal,
    emailConfig,
    schedulePaymentReminder,
    isOwner,
  } = useFinance();

  // Tab: Active vs Archived
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unpaid' | 'paid' | 'overdue'>('all');

  // Currently focused invoice for detail view
  const [detailInvoiceId, setDetailInvoiceId] = useState<string | null>(selectedInvoiceId || null);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);

  // New Invoice Form State
  const [newNumber, setNewNumber] = useState(`INV-2026-0${invoices.length + 10}`);
  const [newClient, setNewClient] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newIssueDate, setNewIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDueDate, setNewDueDate] = useState('');
  const [newAmount, setNewAmount] = useState<number>(1500000);
  const [newCurrency, setNewCurrency] = useState<Currency>('NGN');

  // Proposal Form State
  const [propAmount, setPropAmount] = useState<number>(0);
  const [propDueDate, setPropDueDate] = useState('');
  const [propDesc, setPropDesc] = useState('');
  const [propStatus, setPropStatus] = useState<InvoiceStatus>('unpaid');
  const [propReason, setPropReason] = useState('');

  // Reminder Form State
  const [reminderTemplate, setReminderTemplate] = useState<'courtesy_upcoming' | 'due_today' | 'overdue_escalation'>('courtesy_upcoming');
  const [reminderNote, setReminderNote] = useState('');
  const [reminderStatusMsg, setReminderStatusMsg] = useState<{ text: string; error: boolean } | null>(null);

  // Filter invoices
  const filteredInvoices = invoices.filter(inv => {
    const matchesArchive = activeTab === 'active' ? !inv.isArchived : inv.isArchived;
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' ? true : inv.status === statusFilter;
    return matchesArchive && matchesSearch && matchesStatus;
  });

  const detailInvoice = invoices.find(i => i.id === detailInvoiceId) || null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNumber.trim() || !newClient.trim() || !newAmount) return;

    createInvoice({
      invoiceNumber: newNumber.trim(),
      clientName: newClient.trim(),
      clientEmail: newEmail.trim(),
      description: newDesc.trim() || 'Professional Advisory & Consultancy Services',
      issueDate: newIssueDate,
      dueDate: newDueDate || newIssueDate,
      amount: newAmount,
      currency: newCurrency,
      status: 'unpaid',
      isArchived: false,
    });

    setShowCreateModal(false);
    // Reset form
    setNewNumber(`INV-2026-0${invoices.length + 11}`);
    setNewClient('');
    setNewEmail('');
    setNewDesc('');
  };

  const handleOpenProposeModal = (inv: Invoice) => {
    setPropAmount(inv.amount);
    setPropDueDate(inv.dueDate);
    setPropDesc(inv.description);
    setPropStatus(inv.status);
    setPropReason('');
    setShowProposeModal(true);
  };

  const handleProposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailInvoice || !propReason.trim()) return;

    proposeInvoiceChange(
      detailInvoice.id,
      {
        amount: propAmount !== detailInvoice.amount ? propAmount : undefined,
        dueDate: propDueDate !== detailInvoice.dueDate ? propDueDate : undefined,
        description: propDesc !== detailInvoice.description ? propDesc : undefined,
        status: propStatus !== detailInvoice.status ? propStatus : undefined,
      },
      propReason.trim()
    );

    setShowProposeModal(false);
  };

  const handleScheduleReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailInvoice) return;

    const res = schedulePaymentReminder(detailInvoice.id, reminderTemplate, reminderNote);
    if (!res.success) {
      setReminderStatusMsg({ text: res.error || 'Failed to dispatch reminder.', error: true });
    } else {
      setReminderStatusMsg({ text: 'Payment reminder dispatched and logged to invoice audit trail.', error: false });
      setTimeout(() => {
        setShowReminderModal(false);
        setReminderStatusMsg(null);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Invoice Workspace
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage billings, review proposal diffs, and inspect audit records for client accounts.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Invoice
        </button>
      </div>

      {/* Controls Bar: Tabs, Search, Status filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        {/* Active vs Archived segmented control */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'active' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Active Invoices ({invoices.filter(i => !i.isArchived).length})
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'archived' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Archived Invoices ({invoices.filter(i => i.isArchived).length})
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search invoice # or client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            {(['all', 'unpaid', 'paid', 'overdue'] as const).map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                  statusFilter === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Invoices Table + Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table column */}
        <div className={`bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs ${
          detailInvoice ? 'lg:col-span-2' : 'lg:col-span-3'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                      No invoices found matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map(inv => {
                    const isSelected = detailInvoice?.id === inv.id;
                    const hasProposal = Boolean(inv.activeProposal && inv.activeProposal.status === 'pending');

                    return (
                      <tr
                        key={inv.id}
                        onClick={() => setDetailInvoiceId(inv.id)}
                        className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                          isSelected ? 'bg-slate-100/60 font-medium' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">{inv.clientName}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                            {inv.description}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          {formatDate(inv.dueDate)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                          {formatCurrency(inv.amount, inv.currency)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            {inv.status === 'paid' ? (
                              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                              </span>
                            ) : inv.status === 'overdue' ? (
                              <span className="text-rose-700 font-semibold flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> Overdue
                              </span>
                            ) : (
                              <span className="text-amber-700 font-semibold flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> Unpaid
                              </span>
                            )}
                            {hasProposal && (
                              <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[10px] font-mono font-semibold rounded">
                                Proposal
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailInvoiceId(inv.id);
                            }}
                            className="text-xs font-semibold text-emerald-800 hover:text-emerald-900"
                          >
                            Details &rarr;
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Detail Pane */}
        {detailInvoice && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 shadow-xs">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[11px] font-mono text-slate-400 block uppercase">
                  Invoice Record
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  {detailInvoice.invoiceNumber}
                </h2>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  {detailInvoice.clientName}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {detailInvoice.isArchived ? (
                  <button
                    onClick={() => reopenInvoice(detailInvoice.id)}
                    className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Reopen
                  </button>
                ) : (
                  <button
                    onClick={() => archiveInvoice(detailInvoice.id)}
                    className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors flex items-center gap-1"
                  >
                    <Archive className="w-3 h-3" /> Archive
                  </button>
                )}
                <button
                  onClick={() => setDetailInvoiceId(null)}
                  className="text-slate-400 hover:text-slate-600 text-xs p-1"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Current Values Grid */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Amount</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatCurrency(detailInvoice.amount, detailInvoice.currency)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Issue Date</span>
                <span className="font-mono text-slate-800">{formatDate(detailInvoice.issueDate)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Due Date</span>
                <span className="font-mono text-slate-800">{formatDate(detailInvoice.dueDate)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold text-slate-900 capitalize">{detailInvoice.status}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Client Email</span>
                <span className="font-mono text-slate-700">{detailInvoice.clientEmail || 'None provided'}</span>
              </div>
              <div className="py-1">
                <span className="text-slate-500 block mb-1">Description</span>
                <p className="text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {detailInvoice.description}
                </p>
              </div>
            </div>

            {/* ACTIVE PENDING PROPOSAL BANNER (Crucial Rule) */}
            {detailInvoice.activeProposal && detailInvoice.activeProposal.status === 'pending' && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs space-y-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-900">
                      Pending Change Proposal
                    </span>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Submitted by <span className="font-semibold">{detailInvoice.activeProposal.proposedBy}</span> on {formatDateTime(detailInvoice.activeProposal.proposedAt)}
                    </p>
                  </div>
                </div>

                <div className="bg-white/80 p-3 rounded-lg border border-amber-200 space-y-1.5 font-mono text-[11px]">
                  <p className="text-slate-600 font-sans italic mb-2">
                    Reason: "{detailInvoice.activeProposal.reason}"
                  </p>
                  {detailInvoice.activeProposal.changes.amount !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Proposed Amount:</span>
                      <span className="font-bold text-emerald-800">
                        {formatCurrency(detailInvoice.activeProposal.changes.amount)} (Current: {formatCurrency(detailInvoice.amount)})
                      </span>
                    </div>
                  )}
                  {detailInvoice.activeProposal.changes.dueDate !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Proposed Due Date:</span>
                      <span className="font-bold text-slate-800">
                        {formatDate(detailInvoice.activeProposal.changes.dueDate)}
                      </span>
                    </div>
                  )}
                  {detailInvoice.activeProposal.changes.status !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Proposed Status:</span>
                      <span className="font-bold text-slate-800 capitalize">
                        {detailInvoice.activeProposal.changes.status}
                      </span>
                    </div>
                  )}
                  {detailInvoice.activeProposal.changes.description !== undefined && (
                    <div className="pt-1">
                      <span className="text-slate-500 block">Proposed Description:</span>
                      <span className="text-slate-800 font-sans">
                        {detailInvoice.activeProposal.changes.description}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-amber-800 font-medium">
                  Rule Enforcement: Current invoice values remain strictly unchanged until approved.
                </div>

                {isOwner ? (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => approveInvoiceProposal(detailInvoice.id)}
                      className="flex-1 py-1.5 px-3 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold rounded-lg transition-colors text-center"
                    >
                      Approve Proposal
                    </button>
                    <button
                      onClick={() => declineInvoiceProposal(detailInvoice.id)}
                      className="flex-1 py-1.5 px-3 bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold rounded-lg transition-colors text-center"
                    >
                      Decline Proposal
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 italic">
                    Logged in as staff. Owner approval required to apply changes.
                  </p>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => handleOpenProposeModal(detailInvoice)}
                className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                Propose Invoice Adjustment
              </button>

              <button
                onClick={() => setShowReminderModal(true)}
                className="w-full py-2 px-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                Payment Reminder ({detailInvoice.reminders.length} dispatched)
              </button>
            </div>

            {/* Reminder History List */}
            {detailInvoice.reminders.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-500 text-[11px] font-semibold block mb-2">
                  Dispatched Reminders
                </span>
                <div className="space-y-2">
                  {detailInvoice.reminders.map(rem => (
                    <div key={rem.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold text-slate-800 capitalize">
                          {rem.templateType.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-mono font-medium">
                          {rem.deliveryStatus}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        To: {rem.recipientEmail} · {formatDateTime(rem.sentAt)}
                      </div>
                      {rem.customNote && (
                        <div className="text-[11px] text-slate-600 mt-1 italic">
                          "{rem.customNote}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Proposal History */}
            {detailInvoice.proposalHistory.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-500 text-[11px] font-semibold block mb-2">
                  Proposal Audit Trail ({detailInvoice.proposalHistory.length})
                </span>
                <div className="space-y-2">
                  {detailInvoice.proposalHistory.map(prop => (
                    <div key={prop.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px]">
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="font-semibold text-slate-800">{prop.proposedBy}</span>
                        <span className={`font-semibold capitalize ${
                          prop.status === 'approved' ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                          {prop.status}
                        </span>
                      </div>
                      <p className="text-slate-500">{prop.reason}</p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Reviewed: {formatDateTime(prop.reviewedAt)} · {prop.reviewNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE INVOICE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Create New Invoice
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter official invoice parameters. Nigerian Naira (NGN) is default.
            </p>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Invoice Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={newNumber}
                    onChange={(e) => setNewNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Currency *
                  </label>
                  <select
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value as Currency)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                  >
                    <option value="NGN">NGN - Nigerian Naira (₦)</option>
                    <option value="USD">USD - US Dollar ($)</option>
                    <option value="GBP">GBP - British Pound (£)</option>
                    <option value="EUR">EUR - Euro (€)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Client Organization Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lagos Infrastructure Group"
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Client Billing Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="billing@clientfirm.ng"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Amount ({newCurrency}) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={newAmount}
                  onChange={(e) => setNewAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newIssueDate}
                    onChange={(e) => setNewIssueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description / Milestone Scope (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Q4 Executive Strategy Session & Financial Advisory"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors"
                >
                  Create Invoice Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROPOSE INVOICE CHANGE MODAL */}
      {showProposeModal && detailInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Submit Proposed Invoice Change
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Changes will sit in the pending queue until the owner approves them. Existing invoice values will not change until owner confirmation.
            </p>

            <form onSubmit={handleProposeSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Amount ({detailInvoice.currency})
                </label>
                <input
                  type="number"
                  value={propAmount}
                  onChange={(e) => setPropAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Due Date
                </label>
                <input
                  type="date"
                  value={propDueDate}
                  onChange={(e) => setPropDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Payment Status
                </label>
                <select
                  value={propStatus}
                  onChange={(e) => setPropStatus(e.target.value as InvoiceStatus)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Description Update
                </label>
                <textarea
                  rows={2}
                  value={propDesc}
                  onChange={(e) => setPropDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Reason for Proposed Change *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Explain why this adjustment is needed for the owner to review..."
                  value={propReason}
                  onChange={(e) => setPropReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProposeModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Submit Proposal to Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT REMINDER MODAL — STRICTLY GATED BY SENDING ACCESS (Roadmap #3) */}
      {showReminderModal && detailInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Schedule Payment Reminder
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              For invoice <span className="font-mono font-semibold">{detailInvoice.invoiceNumber}</span> ({detailInvoice.clientName})
            </p>

            {/* Check if sending access is configured */}
            {!emailConfig.isConfigured || !emailConfig.isAuthorizedByOwner ? (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs space-y-3">
                <div className="flex items-start gap-2 text-amber-900">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Sending Access Not Configured</span>
                    <p className="text-[11px] text-amber-800 mt-1 leading-relaxed">
                      Payment reminders are strictly not available until the owner provides approved outbound-email sending access. Do not send reminders before the owner has configured and authorized sending.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowReminderModal(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReminderModal(false);
                      onNavigate('owner-settings');
                    }}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
                  >
                    Configure Sending in Settings &rarr;
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleScheduleReminder} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Recipient Client Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={detailInvoice.clientEmail || 'No email specified'}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Reminder Template Type
                  </label>
                  <select
                    value={reminderTemplate}
                    onChange={(e) => setReminderTemplate(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                  >
                    <option value="courtesy_upcoming">Polite Courtesy Notice (Upcoming Milestone)</option>
                    <option value="due_today">Payment Due Today Notice</option>
                    <option value="overdue_escalation">Formal Overdue Follow-up Notice</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Custom Principal Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Kindly ensure your finance desk quotes NUBAN 1018849210..."
                    value={reminderNote}
                    onChange={(e) => setReminderNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600">
                  <span className="font-semibold block text-slate-800 mb-0.5">
                    Authorized Outbound Gateway
                  </span>
                  Sending via verified dispatcher: <span className="font-mono text-emerald-800 font-medium">{emailConfig.senderEmail}</span>
                </div>

                {reminderStatusMsg && (
                  <p className={`text-xs ${reminderStatusMsg.error ? 'text-rose-600' : 'text-emerald-700 font-semibold'}`}>
                    {reminderStatusMsg.text}
                  </p>
                )}

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowReminderModal(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Dispatch Reminder
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
