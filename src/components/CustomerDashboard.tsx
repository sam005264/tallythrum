import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Invoice } from '../types/finance';
import { Building2, CreditCard, CheckCircle2, Clock, FileText, Send, AlertCircle, ArrowUpRight } from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const { currentUser, invoices, submitClientPaymentNotice } = useFinance();
  
  // Filter invoices for this client organization or show all client demo invoices
  const clientOrg = currentUser?.clientOrganization || 'Kora Health Technologies Ltd';
  const clientInvoices = invoices.filter(
    inv => inv.clientName.toLowerCase().includes(clientOrg.toLowerCase()) ||
           inv.clientEmail === currentUser?.email
  );

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(
    clientInvoices[0] || null
  );

  // Payment notice modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentRef, setPaymentRef] = useState('');
  const [paidAmount, setPaidAmount] = useState<number>(selectedInvoice?.amount || 0);
  const [payerNote, setPayerNote] = useState('');
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  const handleOpenPaymentModal = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setPaidAmount(invoice.amount);
    setPaymentRef('');
    setPayerNote('');
    setSubmissionSuccess(false);
    setShowPaymentModal(true);
  };

  const handleSubmitNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice || !paymentRef.trim()) return;

    submitClientPaymentNotice(selectedInvoice.id, paymentRef.trim(), paidAmount, payerNote);
    setSubmissionSuccess(true);
    setTimeout(() => {
      setShowPaymentModal(false);
      setSubmissionSuccess(false);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Client Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 mb-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-medium">
              Client Financial Portal
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              {clientOrg}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Authorized billing contact: <span className="font-medium text-slate-700">{currentUser?.email}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2 text-right">
              <span className="text-[11px] text-emerald-800 font-medium block">
                Total Invoiced to Organization
              </span>
              <span className="text-lg font-bold text-emerald-950 tabular-nums">
                {formatCurrency(clientInvoices.reduce((acc, i) => acc + i.amount, 0))}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Client Invoices */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Invoices & Billing Statements
              </h2>
              <span className="text-xs text-slate-500 font-mono">
                {clientInvoices.length} {clientInvoices.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            {clientInvoices.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No invoices found for your organization.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {clientInvoices.map(invoice => {
                  const isSelected = selectedInvoice?.id === invoice.id;
                  const hasPendingNotice = invoice.activeProposal?.status === 'pending';

                  return (
                    <div
                      key={invoice.id}
                      onClick={() => setSelectedInvoice(invoice)}
                      className={`p-6 hover:bg-slate-50 transition-colors cursor-pointer ${
                        isSelected ? 'bg-slate-50/80 border-l-2 border-emerald-800' : ''
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-slate-900 text-sm">
                            {invoice.invoiceNumber}
                          </span>
                          <span className="text-xs text-slate-500">
                            Issued {formatDate(invoice.issueDate)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="text-xs text-slate-500">
                            Due {formatDate(invoice.dueDate)}
                          </span>
                        </div>

                        <div>
                          {invoice.status === 'paid' ? (
                            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                            </span>
                          ) : invoice.status === 'overdue' ? (
                            <span className="text-xs font-semibold text-rose-700 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> Overdue
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-amber-700 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> Awaiting Settlement
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 mb-3">
                        {invoice.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-base font-bold text-slate-900 tabular-nums">
                          {formatCurrency(invoice.amount, invoice.currency)}
                        </span>

                        <div className="flex items-center gap-3">
                          {invoice.status !== 'paid' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenPaymentModal(invoice);
                              }}
                              className="px-3 py-1.5 text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg transition-colors flex items-center gap-1.5"
                            >
                              <Send className="w-3 h-3" />
                              Notify of Transfer
                            </button>
                          )}
                        </div>
                      </div>

                      {hasPendingNotice && (
                        <div className="mt-3 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                          <div>
                            <span className="font-semibold">Payment Notice Submitted:</span> A transfer confirmation is currently pending review by the firm owner. The invoice remains active until verified against the firm ledger.
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Bank Wire Details & Instructions */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex items-center gap-2 mb-4 text-slate-900 font-semibold text-sm">
              <Building2 className="w-4 h-4 text-emerald-800" />
              Practice Remittance & Wire Instructions
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Please execute electronic bank wire or clearing transfers to the designated operating treasury account matching your invoice currency:
            </p>

            {/* Wire instruction options */}
            <div className="space-y-3 mb-4">
              {/* USD / Global Wire */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span className="font-semibold text-slate-900">USD Global Treasury</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded font-bold">USD $</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Bank & Institution</span>
                  <span className="font-medium text-slate-900">JPMorgan Chase Bank, N.A. (New York)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 block text-[10px]">SWIFT / BIC</span>
                    <span className="font-mono font-semibold text-slate-900">CHASUS33</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Fedwire / Routing</span>
                    <span className="font-mono font-semibold text-slate-900">021000021</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Account Number</span>
                  <span className="font-mono font-bold text-slate-900">4492-8819-2010</span>
                </div>
              </div>

              {/* EUR / GBP / SEPA */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span className="font-semibold text-slate-900">EUR & GBP European Wire</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded font-bold">EUR € / GBP £</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Bank Institution</span>
                  <span className="font-medium text-slate-900">Barclays Bank UK / SEPA Gateway</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">IBAN</span>
                  <span className="font-mono font-bold text-slate-900">GB29 BUKB 2000 0055 9210 44</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">SWIFT / BIC</span>
                  <span className="font-mono font-semibold text-slate-900">BUKBGB22</span>
                </div>
              </div>

              {/* NGN / West Africa */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span className="font-semibold text-slate-900">NGN West Africa Clearing</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded font-bold">NGN ₦</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Bank Institution</span>
                  <span className="font-medium text-slate-900">Zenith Bank Plc</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">NUBAN Account Number</span>
                  <span className="font-mono font-bold text-slate-900">1018849210</span>
                </div>
              </div>

              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
                <span className="text-emerald-900 block text-[10px] font-medium">Payment Narration Required:</span>
                <span className="font-mono text-emerald-900 font-bold">
                  {selectedInvoice ? selectedInvoice.invoiceNumber : 'INV-YYYY-XXX'}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 leading-normal">
              Note: Cross-border wires are verified directly against firm statements by the practice principal. Click "Notify of Transfer" after wiring funds to register your reference in the owner queue.
            </div>
          </div>
        </div>
      </div>

      {/* Payment Notice Modal */}
      {showPaymentModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Notify Firm of Bank Remittance
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Submitting for invoice <span className="font-mono font-semibold text-slate-800">{selectedInvoice.invoiceNumber}</span> ({selectedInvoice.currency})
            </p>

            {submissionSuccess ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-900">
                  Notice Submitted to Owner Approval Queue
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  The firm owner will verify the wire against the banking ledger before marking the invoice settled.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitNotice} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Wire Reference / Transaction Hash / SWIFT Ref *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FED-WIRE-9920194, SWIFT-CHASUS33, or ZEN-NIP-998"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
                  />
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Available on your wire advice, bank confirmation receipt, or debit advice
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Amount Paid ({selectedInvoice.currency}) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Remittance Remarks / Payer Details
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Wired from corporate treasury account via JPMorgan Chase"
                    value={payerNote}
                    onChange={(e) => setPayerNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors"
                  >
                    Submit for Owner Verification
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
