import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { Transaction, TransactionType, TransactionProposal, Currency } from '../../types/finance';
import { NewTransactionModal } from './NewTransactionModal';
import {
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Filter,
  CreditCard,
  FileText,
  Clock,
  ChevronRight,
  ShieldCheck,
  Building,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';

interface TransactionLedgerProps {
  onNavigate: (view: string) => void;
}

export const TransactionLedger: React.FC<TransactionLedgerProps> = ({ onNavigate }) => {
  const {
    transactions,
    createTransaction,
    addPendingTransaction,
    proposeTransactionChange,
    approveTransaction,
    rejectTransaction,
    approveTransactionProposal,
    declineTransactionProposal,
    isOwner,
  } = useFinance();

  // Primary Ledger Tab: 'active' (Approved Cleared Ledger) vs 'pending' (Approval Queue items) vs 'all'
  // Ensures pending_approval submissions appear in the Approval Queue rather than the active ledger!
  const [ledgerTab, setLedgerTab] = useState<'active' | 'pending' | 'all'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'inflow' | 'outflow'>('all');
  const [selectedTxnId, setSelectedTxnId] = useState<string | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<{ text: string; reference?: string } | null>(null);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showProposeModal, setShowProposeModal] = useState(false);

  // Proposal Form State
  const [propDesc, setPropDesc] = useState('');
  const [propCategory, setPropCategory] = useState('');
  const [propAmount, setPropAmount] = useState<number>(0);
  const [propDate, setPropDate] = useState('');
  const [propAccount, setPropAccount] = useState('');
  const [propReason, setPropReason] = useState('');

  const selectedTxn = transactions.find(t => t.id === selectedTxnId) || null;

  // Segregate Approved vs Pending
  const approvedTxns = transactions.filter(t => t.status === 'approved');
  const pendingTxns = transactions.filter(t => t.status === 'pending_approval');

  // Filter transactions according to active ledger tab vs pending approval queue
  const filteredTransactions = transactions.filter(t => {
    // Strict isolation: Active ledger tab only displays approved records!
    // Pending approval records appear in the Approval Queue rather than active ledger.
    if (ledgerTab === 'active' && t.status !== 'approved') return false;
    if (ledgerTab === 'pending' && t.status !== 'pending_approval') return false;

    const matchesSearch =
      t.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.account.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' ? true : t.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleOpenPropose = (txn: Transaction) => {
    setPropDesc(txn.description);
    setPropCategory(txn.category);
    setPropAmount(txn.amount);
    setPropDate(txn.date);
    setPropAccount(txn.account);
    setPropReason('');
    setShowProposeModal(true);
  };

  const handleProposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxn || !propReason.trim()) return;

    proposeTransactionChange(
      selectedTxn.id,
      {
        description: propDesc !== selectedTxn.description ? propDesc : undefined,
        category: propCategory !== selectedTxn.category ? propCategory : undefined,
        amount: propAmount !== selectedTxn.amount ? propAmount : undefined,
        date: propDate !== selectedTxn.date ? propDate : undefined,
        account: propAccount !== selectedTxn.account ? propAccount : undefined,
      },
      propReason.trim()
    );

    setShowProposeModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Notification Toast with direct Approval Queue Link */}
      {notificationMsg && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Record Routed to Approval Queue:</span>
              <p className="text-amber-800 mt-0.5">{notificationMsg.text}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <button
              onClick={() => onNavigate('owner-queue')}
              className="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              Open Approval Queue <ExternalLink className="w-3 h-3" />
            </button>
            <button
              onClick={() => setNotificationMsg(null)}
              className="text-amber-700 hover:text-amber-950 text-xs font-semibold px-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Ledger Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Transaction Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Financial movement across Nigerian bank accounts. New submissions default to pending_approval.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-4 h-4" /> Add Record (Pending Approval)
        </button>
      </div>

      {/* Primary Tab Switcher: Active Ledger vs Pending Approval Queue vs All */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            onClick={() => setLedgerTab('active')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              ledgerTab === 'active' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            Active Ledger ({approvedTxns.length})
          </button>
          <button
            onClick={() => setLedgerTab('pending')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              ledgerTab === 'pending' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Pending Approval Queue ({pendingTxns.length})
          </button>
          <button
            onClick={() => setLedgerTab('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              ledgerTab === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Entries ({transactions.length})
          </button>
        </div>

        {/* Search & Type Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reference, description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            {(['all', 'inflow', 'outflow'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setTypeFilter(tf)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                  typeFilter === tf ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tf === 'all' ? 'All Types' : tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Information Banner when Active Ledger has Pending Queue Items */}
      {ledgerTab === 'active' && pendingTxns.length > 0 && (
        <div className="bg-slate-100/90 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0" />
            <span>
              <strong>Active Ledger Integrity:</strong> Showing {approvedTxns.length} approved record(s). {pendingTxns.length} pending submission(s) are held in the <strong>Approval Queue</strong> and excluded from this active ledger.
            </span>
          </div>
          <button
            onClick={() => onNavigate('owner-queue')}
            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 whitespace-nowrap self-start sm:self-auto"
          >
            Review in Approval Queue ({pendingTxns.length}) <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Information Banner when in Pending Queue Tab */}
      {ledgerTab === 'pending' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Pending Submissions:</strong> These records are currently in <span className="font-mono font-semibold">pending_approval</span> status. Once approved by the owner, they move into the active ledger.
            </span>
          </div>
          <button
            onClick={() => onNavigate('owner-queue')}
            className="px-3 py-1 bg-amber-800 hover:bg-amber-900 text-white font-semibold rounded-lg text-xs flex items-center gap-1 whitespace-nowrap self-start sm:self-auto"
          >
            Open Dedicated Approval Queue <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      )}


      {/* Grid: Ledger Table + Details Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs ${
          selectedTxn ? 'lg:col-span-2' : 'lg:col-span-3'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Description & Category</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                      No transactions found matching filters.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map(txn => {
                    const isSelected = selectedTxn?.id === txn.id;
                    const hasProposal = Boolean(txn.activeProposal && txn.activeProposal.status === 'pending');

                    return (
                      <tr
                        key={txn.id}
                        onClick={() => setSelectedTxnId(txn.id)}
                        className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                          isSelected ? 'bg-slate-100/60 font-medium' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                          {formatDate(txn.date)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                          {txn.reference}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">{txn.description}</div>
                          <div className="text-[11px] text-slate-400">
                            {txn.category} · {txn.account}
                          </div>
                        </td>
                        <td className={`py-3.5 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                          txn.type === 'inflow' ? 'text-emerald-700' : 'text-slate-900'
                        }`}>
                          {txn.type === 'inflow' ? '+' : '-'} {formatCurrency(txn.amount, txn.currency)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            {txn.status === 'approved' ? (
                              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                              </span>
                            ) : txn.status === 'pending_approval' ? (
                              <span className="text-amber-700 font-semibold flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> Pending
                              </span>
                            ) : (
                              <span className="text-rose-700 font-semibold flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" /> Rejected
                              </span>
                            )}
                            {hasProposal && (
                              <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[10px] font-mono font-semibold rounded">
                                Proposal
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTxnId(txn.id);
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

        {/* Transaction Detail Panel */}
        {selectedTxn && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 shadow-xs">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[11px] font-mono text-slate-400 block uppercase">
                  Transaction Detail
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedTxn.reference}
                </h2>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  {selectedTxn.description}
                </p>
              </div>

              <button
                onClick={() => setSelectedTxnId(null)}
                className="text-slate-400 hover:text-slate-600 text-xs p-1"
              >
                ✕
              </button>
            </div>

            {/* Current Transaction Values */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Transaction Type</span>
                <span className={`font-semibold uppercase tracking-wider ${
                  selectedTxn.type === 'inflow' ? 'text-emerald-700' : 'text-slate-800'
                }`}>
                  {selectedTxn.type}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Amount</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatCurrency(selectedTxn.amount, selectedTxn.currency)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Accounting Category</span>
                <span className="font-medium text-slate-800">{selectedTxn.category}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Ledger Date</span>
                <span className="font-mono text-slate-800">{formatDate(selectedTxn.date)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Bank / Treasury Account</span>
                <span className="font-mono text-slate-700">{selectedTxn.account}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Approval Status</span>
                <span className="font-bold capitalize text-slate-900">{selectedTxn.status.replace('_', ' ')}</span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-500">
                Data Integrity Notice: Internal accounting ledger record. Not an automated live bank API feed.
              </div>
            </div>

            {/* IF UNAPPROVED TRANSACTION (Pending owner signoff) */}
            {selectedTxn.status === 'pending_approval' && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs space-y-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-900">
                      Unapproved Ledger Entry
                    </span>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      This transaction is not yet approved. In compliance with strict accounting rules, it is excluded from cash-position reports and CSV exports until confirmed.
                    </p>
                  </div>
                </div>

                {isOwner ? (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => approveTransaction(selectedTxn.id)}
                      className="flex-1 py-1.5 px-3 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold rounded-lg transition-colors text-center"
                    >
                      Approve & Clear Entry
                    </button>
                    <button
                      onClick={() => rejectTransaction(selectedTxn.id)}
                      className="flex-1 py-1.5 px-3 bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold rounded-lg transition-colors text-center"
                    >
                      Reject Entry
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 italic">
                    Requires owner account authorization to approve or reject.
                  </p>
                )}
              </div>
            )}

            {/* ACTIVE PENDING PROPOSAL ON THIS TRANSACTION */}
            {selectedTxn.activeProposal && selectedTxn.activeProposal.status === 'pending' && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs space-y-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-900">
                      Pending Transaction Revision Proposal
                    </span>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Proposed by <span className="font-semibold">{selectedTxn.activeProposal.proposedBy}</span> on {formatDateTime(selectedTxn.activeProposal.proposedAt)}
                    </p>
                  </div>
                </div>

                <div className="bg-white/80 p-3 rounded-lg border border-amber-200 space-y-1.5 font-mono text-[11px]">
                  <p className="text-slate-600 font-sans italic mb-2">
                    Reason: "{selectedTxn.activeProposal.reason}"
                  </p>
                  {selectedTxn.activeProposal.changes.amount !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Proposed Amount:</span>
                      <span className="font-bold text-emerald-800">
                        {formatCurrency(selectedTxn.activeProposal.changes.amount)} (Current: {formatCurrency(selectedTxn.amount)})
                      </span>
                    </div>
                  )}
                  {selectedTxn.activeProposal.changes.category !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Proposed Category:</span>
                      <span className="font-bold text-slate-800">
                        {selectedTxn.activeProposal.changes.category}
                      </span>
                    </div>
                  )}
                  {selectedTxn.activeProposal.changes.description !== undefined && (
                    <div className="pt-1">
                      <span className="text-slate-500 block">Proposed Description:</span>
                      <span className="text-slate-800 font-sans">
                        {selectedTxn.activeProposal.changes.description}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-amber-800 font-medium">
                  Rule Enforcement: Proposed accounting adjustments only apply after owner approves.
                </div>

                {isOwner ? (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => approveTransactionProposal(selectedTxn.id)}
                      className="flex-1 py-1.5 px-3 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold rounded-lg transition-colors text-center"
                    >
                      Approve Revision
                    </button>
                    <button
                      onClick={() => declineTransactionProposal(selectedTxn.id)}
                      className="flex-1 py-1.5 px-3 bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold rounded-lg transition-colors text-center"
                    >
                      Decline Revision
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 italic">
                    Requires owner approval to apply reclassification.
                  </p>
                )}
              </div>
            )}

            {/* Action to propose change */}
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => handleOpenPropose(selectedTxn)}
                className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                Propose Accounting Revision / Reclassification
              </button>
            </div>

            {/* Proposal Audit Trail */}
            {selectedTxn.proposalHistory.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-500 text-[11px] font-semibold block mb-2">
                  Revision History ({selectedTxn.proposalHistory.length})
                </span>
                <div className="space-y-2">
                  {selectedTxn.proposalHistory.map(prop => (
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

      {/* NEW TRANSACTION MODAL COMPONENT (Defaults to pending_approval in global state) */}
      <NewTransactionModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={(newTxn) => {
          setSelectedTxnId(newTxn.id);
          setNotificationMsg({
            text: `Transaction ${newTxn.reference} was added with default status 'pending_approval'. It has been placed in the Approval Queue and is excluded from the active ledger until approved.`,
            reference: newTxn.reference,
          });
        }}
      />

      {/* PROPOSE TRANSACTION REVISION MODAL */}
      {showProposeModal && selectedTxn && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Propose Accounting Revision
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Submit an accounting adjustment for <span className="font-mono font-semibold">{selectedTxn.reference}</span>. The record remains unmodified until approved by the owner.
            </p>

            <form onSubmit={handleProposeSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Description
                </label>
                <input
                  type="text"
                  value={propDesc}
                  onChange={(e) => setPropDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Category
                </label>
                <input
                  type="text"
                  value={propCategory}
                  onChange={(e) => setPropCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Proposed Amount (NGN ₦)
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
                  Reason for Revision *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Explain why this reclassification or adjustment is needed for owner signoff..."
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
                  Submit Revision to Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
