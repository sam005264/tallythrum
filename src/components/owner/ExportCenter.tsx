import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  exportApprovedInvoicesToCSV,
  exportApprovedTransactionsToCSV,
  downloadCSV,
  formatCurrency,
} from '../../utils/formatters';
import { Download, FileSpreadsheet, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export const ExportCenter: React.FC = () => {
  const { invoices, transactions } = useFinance();

  // Strict Approved Filters
  const approvedInvoices = invoices; // All invoices exported in their approved state (pending proposals omitted)
  const approvedTxns = transactions.filter(t => t.status === 'approved');
  const unapprovedTxnCount = transactions.filter(t => t.status !== 'approved').length;
  const pendingInvoiceProposalCount = invoices.filter(i => i.activeProposal?.status === 'pending').length;

  const handleExportInvoices = () => {
    const csv = exportApprovedInvoicesToCSV(approvedInvoices);
    downloadCSV(`tallythrum_approved_invoices_${new Date().toISOString().split('T')[0]}.csv`, csv);
  };

  const handleExportTransactions = () => {
    const csv = exportApprovedTransactionsToCSV(approvedTxns);
    downloadCSV(`tallythrum_approved_ledger_${new Date().toISOString().split('T')[0]}.csv`, csv);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          CSV Export & Audit Archive
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Download certified CSV spreadsheets of approved invoices and cleared transaction records.
        </p>
      </div>

      {/* Strict Accounting Guarantee Banner */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
          <ShieldCheck className="w-4 h-4" />
          Audit Integrity Rule (Roadmap #4)
        </div>
        <p className="text-sm font-medium text-white mb-2">
          Exports must not include pending, rejected, or unapproved changes as if they were final records.
        </p>
        <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
          Tallythrum guarantees that CSV exports reflect solely approved, finalized accounting positions. Any proposed modifications currently sitting in the Approval Queue are strictly omitted from exported files.
        </p>
      </div>

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export 1: Invoices */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono text-slate-500">
                {approvedInvoices.length} Verified Invoices
              </span>
            </div>

            <h2 className="text-base font-bold text-slate-900 mb-1">
              Approved Invoices Dataset
            </h2>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Complete invoice records including client details, issue/due dates, amounts, currencies, and settlement status.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600 space-y-1 mb-6">
              <div className="flex justify-between">
                <span>Total Invoices Included:</span>
                <span className="font-semibold text-slate-900">{approvedInvoices.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Pending Proposals Omitted:</span>
                <span className="font-semibold text-amber-700">{pendingInvoiceProposalCount} pending</span>
              </div>
              <div className="flex justify-between">
                <span>Multi-Currency Coverage:</span>
                <span className="font-mono text-emerald-800 font-semibold">USD · EUR · GBP · NGN · SGD</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleExportInvoices}
            className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download Approved Invoices (CSV)
          </button>
        </div>

        {/* Export 2: Ledger Transactions */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono text-slate-500">
                {approvedTxns.length} Cleared Entries
              </span>
            </div>

            <h2 className="text-base font-bold text-slate-900 mb-1">
              Approved Transaction Ledger Dataset
            </h2>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Full accounting ledger of all approved inflows and disbursements across Nigerian bank operating accounts.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600 space-y-1 mb-6">
              <div className="flex justify-between">
                <span>Approved Entries Exported:</span>
                <span className="font-semibold text-slate-900">{approvedTxns.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Unapproved / Rejected Entries Excluded:</span>
                <span className="font-semibold text-rose-700">{unapprovedTxnCount} unapproved</span>
              </div>
              <div className="flex justify-between">
                <span>Integrity Assurance:</span>
                <span className="text-emerald-800 font-medium">100% Owner Verified</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleExportTransactions}
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download Approved Ledger (CSV)
          </button>
        </div>
      </div>
    </div>
  );
};
