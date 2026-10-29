import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  TrendingUp,
  User,
  ArrowRight,
  ShieldCheck,
  Check,
  X,
  Clock,
  Sparkles,
} from 'lucide-react';

export const ApprovalQueue: React.FC = () => {
  const {
    invoices,
    transactions,
    approveInvoiceProposal,
    declineInvoiceProposal,
    approveTransactionProposal,
    declineTransactionProposal,
    approveTransaction,
    rejectTransaction,
    isOwner,
  } = useFinance();

  const [filterType, setFilterType] = useState<'all' | 'invoices' | 'transactions' | 'unverified'>('all');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  // 1. Pending Invoice Proposals
  const pendingInvoiceProposals = invoices
    .filter(inv => inv.activeProposal && inv.activeProposal.status === 'pending')
    .map(inv => ({
      id: inv.activeProposal!.id,
      kind: 'invoice_proposal' as const,
      parentInvoice: inv,
      proposal: inv.activeProposal!,
    }));

  // 2. Pending Transaction Proposals
  const pendingTxnProposals = transactions
    .filter(t => t.activeProposal && t.activeProposal.status === 'pending')
    .map(t => ({
      id: t.activeProposal!.id,
      kind: 'transaction_proposal' as const,
      parentTxn: t,
      proposal: t.activeProposal!,
    }));

  // 3. Transactions requiring approval (status === 'pending_approval' with no active proposal or as unapproved entries)
  const unapprovedTransactions = transactions
    .filter(t => t.status === 'pending_approval' && !t.activeProposal)
    .map(t => ({
      id: t.id,
      kind: 'unapproved_transaction' as const,
      txn: t,
    }));

  const allItems = [
    ...pendingInvoiceProposals,
    ...pendingTxnProposals,
    ...unapprovedTransactions,
  ];

  const filteredItems = allItems.filter(item => {
    if (filterType === 'all') return true;
    if (filterType === 'invoices') return item.kind === 'invoice_proposal';
    if (filterType === 'transactions') return item.kind === 'transaction_proposal';
    if (filterType === 'unverified') return item.kind === 'unapproved_transaction';
    return true;
  });

  const handleNoteChange = (id: string, text: string) => {
    setReviewNotes(prev => ({ ...prev, [id]: text }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">
              Owner Decision & Approval Queue
            </h1>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-xs font-mono font-bold rounded">
              {allItems.length} Pending
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Decisions remain strictly in owner hands. Unapproved proposals do not affect current balances or financial exports.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs self-start sm:self-auto">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
              filterType === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({allItems.length})
          </button>
          <button
            onClick={() => setFilterType('invoices')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
              filterType === 'invoices' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Invoices ({pendingInvoiceProposals.length})
          </button>
          <button
            onClick={() => setFilterType('transactions')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
              filterType === 'transactions' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ledger Revisions ({pendingTxnProposals.length})
          </button>
          <button
            onClick={() => setFilterType('unverified')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
              filterType === 'unverified' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending Transactions ({unapprovedTransactions.length})
          </button>
        </div>
      </div>

      {/* Owner authority banner */}
      {!isOwner && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Staff Review Mode (Read Only):</span> You are signed in as an associate. Only the explicitly configured owner can execute approval or decline actions.
          </div>
        </div>
      )}

      {/* Main List */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            Approval Queue is Empty
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            All invoice modifications, transaction adjustments, and bank remittances have been reviewed and approved by the owner.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredItems.map(item => {
            // ITEM TYPE 1: INVOICE PROPOSAL
            if (item.kind === 'invoice_proposal') {
              const { parentInvoice, proposal } = item;
              const note = reviewNotes[proposal.id] || '';

              return (
                <div
                  key={proposal.id}
                  className="bg-white border border-amber-200 rounded-xl overflow-hidden shadow-xs"
                >
                  <div className="bg-amber-50/80 px-6 py-3 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-800" />
                      <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                        Invoice Modification Proposal
                      </span>
                      <span aria-hidden="true" className="text-amber-300">·</span>
                      <span className="text-xs font-mono font-semibold text-slate-800">
                        {parentInvoice.invoiceNumber} ({parentInvoice.clientName})
                      </span>
                    </div>

                    <div className="text-[11px] text-amber-800 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Submitted {formatDateTime(proposal.proposedAt)} by <span className="font-semibold">{proposal.proposedBy}</span>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    {/* Reason */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                      <span className="text-slate-500 block text-[11px] font-medium mb-0.5">
                        Justification / Submitter Note:
                      </span>
                      <p className="text-slate-800 italic">
                        "{proposal.reason}"
                      </p>
                    </div>

                    {/* Diff Table */}
                    <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                      <div className="grid grid-cols-3 bg-slate-50/80 p-2.5 font-semibold text-slate-500 text-[11px] uppercase border-b border-slate-200">
                        <div>Field</div>
                        <div>Current Frozen Value</div>
                        <div>Proposed Value (Pending)</div>
                      </div>

                      {proposal.changes.amount !== undefined && (
                        <div className="grid grid-cols-3 p-3 border-b border-slate-100 items-center">
                          <span className="font-medium text-slate-700">Amount</span>
                          <span className="font-mono text-slate-600 line-through">
                            {formatCurrency(parentInvoice.amount, parentInvoice.currency)}
                          </span>
                          <span className="font-mono font-bold text-emerald-800">
                            {formatCurrency(proposal.changes.amount, parentInvoice.currency)}
                          </span>
                        </div>
                      )}

                      {proposal.changes.dueDate !== undefined && (
                        <div className="grid grid-cols-3 p-3 border-b border-slate-100 items-center">
                          <span className="font-medium text-slate-700">Due Date</span>
                          <span className="font-mono text-slate-600">
                            {formatDate(parentInvoice.dueDate)}
                          </span>
                          <span className="font-mono font-bold text-slate-900">
                            {formatDate(proposal.changes.dueDate)}
                          </span>
                        </div>
                      )}

                      {proposal.changes.status !== undefined && (
                        <div className="grid grid-cols-3 p-3 border-b border-slate-100 items-center">
                          <span className="font-medium text-slate-700">Payment Status</span>
                          <span className="capitalize text-slate-600">
                            {parentInvoice.status}
                          </span>
                          <span className="capitalize font-bold text-emerald-800">
                            {proposal.changes.status}
                          </span>
                        </div>
                      )}

                      {proposal.changes.description !== undefined && (
                        <div className="grid grid-cols-3 p-3 items-center">
                          <span className="font-medium text-slate-700">Description</span>
                          <span className="text-slate-600 truncate pr-2">
                            {parentInvoice.description}
                          </span>
                          <span className="font-medium text-slate-900">
                            {proposal.changes.description}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Owner Action Row */}
                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="Optional owner review note or instructions..."
                          value={note}
                          onChange={(e) => handleNoteChange(proposal.id, e.target.value)}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                        />
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          disabled={!isOwner}
                          onClick={() => declineInvoiceProposal(parentInvoice.id, note)}
                          className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" /> Decline Proposal
                        </button>
                        <button
                          disabled={!isOwner}
                          onClick={() => approveInvoiceProposal(parentInvoice.id, note)}
                          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve & Apply Change
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            // ITEM TYPE 2: TRANSACTION PROPOSAL
            if (item.kind === 'transaction_proposal') {
              const { parentTxn, proposal } = item;
              const note = reviewNotes[proposal.id] || '';

              return (
                <div
                  key={proposal.id}
                  className="bg-white border border-amber-200 rounded-xl overflow-hidden shadow-xs"
                >
                  <div className="bg-amber-50/80 px-6 py-3 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-amber-800" />
                      <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                        Ledger Transaction Revision
                      </span>
                      <span aria-hidden="true" className="text-amber-300">·</span>
                      <span className="text-xs font-mono font-semibold text-slate-800">
                        {parentTxn.reference}
                      </span>
                    </div>

                    <div className="text-[11px] text-amber-800 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Submitted {formatDateTime(proposal.proposedAt)} by <span className="font-semibold">{proposal.proposedBy}</span>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                      <span className="text-slate-500 block text-[11px] font-medium mb-0.5">
                        Accounting Revision Note:
                      </span>
                      <p className="text-slate-800 italic">
                        "{proposal.reason}"
                      </p>
                    </div>

                    {/* Diff Table */}
                    <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                      <div className="grid grid-cols-3 bg-slate-50/80 p-2.5 font-semibold text-slate-500 text-[11px] uppercase border-b border-slate-200">
                        <div>Field</div>
                        <div>Current Value</div>
                        <div>Proposed Revision</div>
                      </div>

                      {proposal.changes.amount !== undefined && (
                        <div className="grid grid-cols-3 p-3 border-b border-slate-100 items-center">
                          <span className="font-medium text-slate-700">Amount</span>
                          <span className="font-mono text-slate-600 line-through">
                            {formatCurrency(parentTxn.amount, parentTxn.currency)}
                          </span>
                          <span className="font-mono font-bold text-emerald-800">
                            {formatCurrency(proposal.changes.amount, parentTxn.currency)}
                          </span>
                        </div>
                      )}

                      {proposal.changes.category !== undefined && (
                        <div className="grid grid-cols-3 p-3 border-b border-slate-100 items-center">
                          <span className="font-medium text-slate-700">Category</span>
                          <span className="text-slate-600">
                            {parentTxn.category}
                          </span>
                          <span className="font-bold text-slate-900">
                            {proposal.changes.category}
                          </span>
                        </div>
                      )}

                      {proposal.changes.description !== undefined && (
                        <div className="grid grid-cols-3 p-3 items-center">
                          <span className="font-medium text-slate-700">Description</span>
                          <span className="text-slate-600 truncate pr-2">
                            {parentTxn.description}
                          </span>
                          <span className="font-medium text-slate-900">
                            {proposal.changes.description}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Owner Action Row */}
                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="Optional owner sign-off note..."
                          value={note}
                          onChange={(e) => handleNoteChange(proposal.id, e.target.value)}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                        />
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          disabled={!isOwner}
                          onClick={() => declineTransactionProposal(parentTxn.id, note)}
                          className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" /> Decline Revision
                        </button>
                        <button
                          disabled={!isOwner}
                          onClick={() => approveTransactionProposal(parentTxn.id, note)}
                          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve & Update Ledger
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            // ITEM TYPE 3: UNAPPROVED TRANSACTION
            if (item.kind === 'unapproved_transaction') {
              const { txn } = item;

              return (
                <div
                  key={txn.id}
                  className="bg-white border border-amber-200 rounded-xl overflow-hidden shadow-xs"
                >
                  <div className="bg-amber-50/80 px-6 py-3 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-amber-800" />
                      <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                        New Transaction Submission (Pending Approval)
                      </span>
                      <span aria-hidden="true" className="text-amber-300">·</span>
                      <span className="text-xs font-mono font-semibold text-slate-800">
                        {txn.reference}
                      </span>
                    </div>

                    <div className="text-[11px] text-amber-800 flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.2 rounded font-mono font-bold uppercase text-[10px] ${
                        txn.type === 'inflow' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-800'
                      }`}>
                        {txn.type}
                      </span>
                      <span aria-hidden="true" className="text-amber-300">·</span>
                      <Clock className="w-3.5 h-3.5" />
                      Dated {formatDate(txn.date)}
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs">
                      <div>
                        <span className="text-slate-500 block text-[11px]">Description</span>
                        <span className="font-semibold text-slate-900">{txn.description}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[11px]">Category & Account</span>
                        <span className="text-slate-700">{txn.category} · {txn.account}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[11px]">Amount</span>
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          {formatCurrency(txn.amount, txn.currency)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                      <button
                        disabled={!isOwner}
                        onClick={() => rejectTransaction(txn.id)}
                        className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" /> Reject Record
                      </button>
                      <button
                        disabled={!isOwner}
                        onClick={() => approveTransaction(txn.id)}
                        className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve Entry
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return null;
          })}
        </div>
      )}
    </div>
  );
};
