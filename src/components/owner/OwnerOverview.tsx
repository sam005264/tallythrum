import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle,
  FileText,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

interface OwnerOverviewProps {
  onNavigate: (view: string) => void;
}

export const OwnerOverview: React.FC<OwnerOverviewProps> = ({ onNavigate }) => {
  const { invoices, transactions, baseCurrency, currentUser, configuredOwnerEmail } = useFinance();

  // Strict Calculation: Based ONLY on approved records
  const approvedTxns = transactions.filter(t => t.status === 'approved');
  const activeInvoices = invoices.filter(i => !i.isArchived);

  // Group approved inflows by transaction currency
  const inflowsByCurrency: Record<string, number> = {};
  approvedTxns.filter(t => t.type === 'inflow').forEach(t => {
    inflowsByCurrency[t.currency] = (inflowsByCurrency[t.currency] || 0) + t.amount;
  });

  const outflowsByCurrency: Record<string, number> = {};
  approvedTxns.filter(t => t.type === 'outflow').forEach(t => {
    outflowsByCurrency[t.currency] = (outflowsByCurrency[t.currency] || 0) + t.amount;
  });

  const totalApprovedInflows = approvedTxns
    .filter(t => t.type === 'inflow')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalApprovedOutflows = approvedTxns
    .filter(t => t.type === 'outflow')
    .reduce((sum, t) => sum + t.amount, 0);

  // Available recorded cash position = sum of approved inflows - outflows
  const recordedAvailableCash = totalApprovedInflows - totalApprovedOutflows;

  // Pipeline estimates: unpaid approved invoices
  const unpaidInvoices = activeInvoices.filter(i => i.status === 'unpaid');
  const dueReceivables = unpaidInvoices.reduce((sum, i) => sum + i.amount, 0);

  const overdueInvoices = activeInvoices.filter(i => i.status === 'overdue');
  const overdueReceivables = overdueInvoices.reduce((sum, i) => sum + i.amount, 0);

  // Count pending items requiring owner approval
  const pendingInvoices = invoices.filter(i => i.activeProposal?.status === 'pending');
  const pendingTxns = transactions.filter(
    t => t.status === 'pending_approval' || t.activeProposal?.status === 'pending'
  );
  const totalPending = pendingInvoices.length + pendingTxns.length;

  return (
    <div className="space-y-8">
      {/* Top Banner / Truth Notice */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
            <ShieldCheck className="w-4 h-4" />
            Executive Financial Operations · Worldwide Practice
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
              {currentUser?.firmName || 'Oasis Strategic Advisory Ltd'}
            </h1>
            <span className="px-2.5 py-1 bg-emerald-950/80 border border-emerald-600/40 text-emerald-300 text-xs font-mono font-medium rounded-md mb-2">
              Base: {baseCurrency}
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Multi-currency treasury ledger spanning operating accounts worldwide. Ledger figures reflect verified internal accounting entries approved by the firm principal ({configuredOwnerEmail}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigate('owner-invoices-new')}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            + Create Invoice
          </button>
          <button
            onClick={() => onNavigate('owner-reports')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Weekly Cash Report
          </button>
        </div>
      </div>

      {/* Pending Approval Alert Bar */}
      {totalPending > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-900">
                {totalPending} Financial Decision{totalPending > 1 ? 's' : ''} Awaiting Owner Approval
              </p>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Existing invoice and transaction values remain frozen until you review and confirm them.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('owner-queue')}
            className="px-3.5 py-1.5 bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Open Approval Queue ({totalPending})
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Recorded Cash Position ({baseCurrency})</span>
            <Wallet className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(recordedAvailableCash, baseCurrency)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1">
            <span>Approved Ledger Balance</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-800 font-medium">Cleared</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Approved Inflows ({baseCurrency})</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(totalApprovedInflows, baseCurrency)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {approvedTxns.filter(t => t.type === 'inflow').length} verified client settlements
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Approved Outflows ({baseCurrency})</span>
            <ArrowUpRight className="w-4 h-4 text-slate-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(totalApprovedOutflows, baseCurrency)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {approvedTxns.filter(t => t.type === 'outflow').length} cleared operating expenses
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Pipeline Due Receivables</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(dueReceivables, baseCurrency)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {unpaidInvoices.length} active unpaid invoices
          </div>
        </div>
      </div>

      {/* Multi-Currency Treasury Breakdown Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Treasury Inflows by Invoiced Currency
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              (Multi-Currency Native)
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            Settled across designated clearing routes
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {Object.entries(inflowsByCurrency).map(([curr, amount]) => (
            <div key={curr} className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
              <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase">
                {curr} Inflows
              </span>
              <span className="text-sm font-bold text-slate-900 tabular-nums block mt-0.5">
                {formatCurrency(amount, curr as any)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Layout: Urgent Invoices & Recent Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Active Invoices needing attention */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-700" />
              <h2 className="text-sm font-semibold text-slate-900">
                Active Client Invoices
              </h2>
            </div>
            <button
              onClick={() => onNavigate('owner-invoices')}
              className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
            >
              View All ({activeInvoices.length}) <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {activeInvoices.slice(0, 4).map(inv => (
              <div
                key={inv.id}
                onClick={() => onNavigate(`owner-invoice-detail:${inv.id}`)}
                className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {inv.invoiceNumber}
                    </span>
                    <span className="text-xs font-medium text-slate-700">
                      {inv.clientName}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Due: {formatDate(inv.dueDate)} · {inv.description}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-bold text-xs text-slate-900 tabular-nums">
                    {formatCurrency(inv.amount, inv.currency)}
                  </div>
                  <div className="text-[11px]">
                    {inv.status === 'paid' ? (
                      <span className="text-emerald-700 font-medium">Settled</span>
                    ) : inv.status === 'overdue' ? (
                      <span className="text-rose-700 font-semibold">Overdue</span>
                    ) : (
                      <span className="text-amber-700 font-medium">Unpaid</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recent Ledger Activity */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-700" />
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Transaction Entries
              </h2>
            </div>
            <button
              onClick={() => onNavigate('owner-ledger')}
              className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
            >
              View Ledger ({transactions.length}) <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {transactions.slice(0, 4).map(txn => (
              <div
                key={txn.id}
                onClick={() => onNavigate('owner-ledger')}
                className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">
                      {formatDate(txn.date)}
                    </span>
                    <span className="text-xs font-medium text-slate-800">
                      {txn.description}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {txn.category} · {txn.account}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`font-bold text-xs tabular-nums ${
                      txn.type === 'inflow' ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {txn.type === 'inflow' ? '+' : '-'} {formatCurrency(txn.amount, txn.currency)}
                  </div>
                  <div className="text-[11px]">
                    {txn.status === 'approved' ? (
                      <span className="text-emerald-700">Approved</span>
                    ) : txn.status === 'pending_approval' ? (
                      <span className="text-amber-700 font-semibold">Pending Review</span>
                    ) : (
                      <span className="text-rose-700">Rejected</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
