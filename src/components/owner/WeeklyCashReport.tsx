import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDate, formatDateTime, exportWeeklyReportToCSV, downloadCSV } from '../../utils/formatters';
import { WeeklyCashReport as IWeeklyCashReport } from '../../types/finance';
import {
  Calendar,
  Save,
  Download,
  Trash2,
  FileText,
  ShieldCheck,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  AlertCircle,
  FolderOpen,
  CheckCircle2,
} from 'lucide-react';

export const WeeklyCashReport: React.FC = () => {
  const {
    generateWeeklyReport,
    saveWeeklyReport,
    savedWeeklyReports,
    deleteSavedReport,
    isOwner,
    currentUser,
  } = useFinance();

  // Date range selectors (Default to current week)
  const [startDate, setStartDate] = useState('2026-10-19');
  const [endDate, setEndDate] = useState('2026-10-25');
  const [reportTitle, setReportTitle] = useState('Week 43 Strategic Cash Position');
  const [reportNotes, setReportNotes] = useState('');

  // Currently viewed report (either live generated or reopened from saved archive)
  const [activeReport, setActiveReport] = useState<IWeeklyCashReport>(() =>
    generateWeeklyReport('2026-10-19', '2026-10-25', 'Week 43 Strategic Cash Position')
  );

  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const rep = generateWeeklyReport(startDate, endDate, reportTitle, reportNotes);
    setActiveReport(rep);
  };

  const handleSave = () => {
    if (!isOwner) return;
    saveWeeklyReport({
      ...activeReport,
      notes: reportNotes || activeReport.notes,
      title: reportTitle || activeReport.title,
      savedBy: currentUser?.name || 'Samuel Arinde',
    });
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 2500);
  };

  const handleReopen = (report: IWeeklyCashReport) => {
    setActiveReport(report);
    setStartDate(report.periodStart);
    setEndDate(report.periodEnd);
    setReportTitle(report.title);
    setReportNotes(report.notes || '');
  };

  const handleExportCSV = () => {
    const csv = exportWeeklyReportToCSV(activeReport);
    downloadCSV(`tallythrum_cash_report_${activeReport.periodStart}_to_${activeReport.periodEnd}.csv`, csv);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Weekly Cash-Position Report
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Strictly derived from approved invoices and cleared ledger transactions. Unapproved items are excluded by design.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Report (CSV)
          </button>
          {isOwner && (
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Report Snapshot
            </button>
          )}
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Report snapshot archived successfully. You can reopen it anytime below.</span>
        </div>
      )}

      {/* Date Range Generator Filter */}
      <form onSubmit={handleGenerate} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Period Start Date
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Period End Date
            </label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Report Title
            </label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
            />
          </div>

          <div>
            <button
              type="submit"
              className="w-full py-2 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Recalculate Position
            </button>
          </div>
        </div>
      </form>

      {/* Report Canvas */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8 shadow-xs">
        {/* Report Top Meta */}
        <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono text-emerald-800 font-semibold uppercase tracking-wider block">
              Official Accounting Snapshot
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {activeReport.title}
            </h2>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
              <span>Period: {formatDate(activeReport.periodStart)} – {formatDate(activeReport.periodEnd)}</span>
              <span aria-hidden="true">·</span>
              <span>Compiled: {formatDateTime(activeReport.generatedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>Sign-off: {activeReport.savedBy}</span>
            </div>
          </div>

          {/* Audit Disclaimer Badge */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 max-w-sm text-[11px] text-slate-600">
            <span className="font-semibold text-slate-800 flex items-center gap-1 mb-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" /> Recorded Accounting Truth
            </span>
            Derived exclusively from approved firm records. Excludes unapproved proposals. Does not represent an automated bank feed balance.
          </div>
        </div>

        {/* SECTION 1: RECORDED ACCOUNTING TRUTH (CASH MOVEMENT) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              1. Cleared Financial Movement (Approved Ledger Truth)
            </h3>
            <span className="text-xs font-mono font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Reporting Currency: {activeReport.currency || 'USD'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] text-slate-500 block">Available Recorded Cash</span>
              <span className="text-xl font-bold text-slate-900 tabular-nums block mt-1">
                {formatCurrency(activeReport.availableRecordedCashPosition, activeReport.currency)}
              </span>
              <span className="text-[10px] text-emerald-700 font-medium mt-1 block">
                Net cumulative approved balance
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] text-slate-500 block">Arrived Inflows (This Week)</span>
              <span className="text-xl font-bold text-emerald-800 tabular-nums block mt-1">
                +{formatCurrency(activeReport.approvedInflows, activeReport.currency)}
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block">
                {activeReport.inflowCount} cleared client payment{activeReport.inflowCount === 1 ? '' : 's'}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] text-slate-500 block">Disbursed Outflows (This Week)</span>
              <span className="text-xl font-bold text-slate-800 tabular-nums block mt-1">
                -{formatCurrency(activeReport.approvedOutflows, activeReport.currency)}
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block">
                {activeReport.outflowCount} operating disbursement{activeReport.outflowCount === 1 ? '' : 's'}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] text-slate-500 block">Net Weekly Cash Flow</span>
              <span className={`text-xl font-bold tabular-nums block mt-1 ${
                activeReport.netWeeklyCashFlow >= 0 ? 'text-emerald-800' : 'text-rose-700'
              }`}>
                {activeReport.netWeeklyCashFlow >= 0 ? '+' : ''}{formatCurrency(activeReport.netWeeklyCashFlow, activeReport.currency)}
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block">
                Net delta for current period
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 2: PIPELINE ESTIMATES (DUE / RECEIVABLES) - CLEARLY DISTINGUISHED */}
        <div className="border-t border-slate-200 pt-6">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
              2. Expected Receivables Pipeline (Pending Invoicing — Not Cash in Bank)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-amber-900 font-semibold">
                  Approved Unpaid Invoices Due This Period
                </span>
                <span className="text-xs font-mono text-amber-800">
                  {activeReport.dueInvoiceCount} invoice{activeReport.dueInvoiceCount === 1 ? '' : 's'}
                </span>
              </div>
              <span className="text-2xl font-bold text-slate-900 tabular-nums block mt-1">
                {formatCurrency(activeReport.dueReceivables, activeReport.currency)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1 block">
                Expected client settlements scheduled for current period.
              </span>
            </div>

            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-rose-900 font-semibold">
                  Overdue Invoices Requiring Follow-Up
                </span>
                <span className="text-xs font-mono text-rose-800">
                  {activeReport.overdueInvoiceCount} invoice{activeReport.overdueInvoiceCount === 1 ? '' : 's'}
                </span>
              </div>
              <span className="text-2xl font-bold text-rose-800 tabular-nums block mt-1">
                {formatCurrency(activeReport.overdueReceivables, activeReport.currency)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1 block">
                Past due date. Check payment reminders and client follow-ups.
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 3: CATEGORICAL BREAKDOWNS */}
        <div className="border-t border-slate-200 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div>
            <h4 className="font-semibold text-slate-900 mb-2">
              Inflows by Category (Recorded)
            </h4>
            {activeReport.topInflowCategories.length === 0 ? (
              <p className="text-slate-400 italic">No inflows recorded during this week.</p>
            ) : (
              <div className="space-y-2">
                {activeReport.topInflowCategories.map(cat => (
                  <div key={cat.category} className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-600">{cat.category}</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatCurrency(cat.amount, activeReport.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="font-semibold text-slate-900 mb-2">
              Disbursements by Category (Recorded)
            </h4>
            {activeReport.topOutflowCategories.length === 0 ? (
              <p className="text-slate-400 italic">No disbursements recorded during this week.</p>
            ) : (
              <div className="space-y-2">
                {activeReport.topOutflowCategories.map(cat => (
                  <div key={cat.category} className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-600">{cat.category}</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatCurrency(cat.amount, activeReport.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Principal Notes */}
        <div className="border-t border-slate-200 pt-6">
          <label className="block text-xs font-semibold text-slate-900 mb-1">
            Principal Executive Commentary & Annotations
          </label>
          <textarea
            rows={2}
            placeholder="Add weekly strategic context (e.g. Tax provision allocated, client retainer signed)..."
            value={reportNotes}
            onChange={(e) => setReportNotes(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
          />
        </div>
      </div>

      {/* SAVED WEEKLY REPORTS ARCHIVE (Reopen after leaving page or signing in again) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-emerald-800" />
            <h3 className="text-sm font-semibold text-slate-900">
              Saved Weekly Reports Archive
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {savedWeeklyReports.length} saved snapshot{savedWeeklyReports.length === 1 ? '' : 's'}
          </span>
        </div>

        {savedWeeklyReports.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No saved reports yet. Click "Save Report Snapshot" above to preserve a permanent record.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {savedWeeklyReports.map(rep => (
              <div
                key={rep.id}
                className="p-5 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {rep.title}
                    </span>
                    <span className="text-xs text-slate-500">
                      ({formatDate(rep.periodStart)} – {formatDate(rep.periodEnd)})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Saved by <span className="font-medium text-slate-700">{rep.savedBy}</span> on {formatDateTime(rep.generatedAt)}
                    {rep.notes && <span className="italic ml-2">"{rep.notes}"</span>}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right text-xs">
                    <span className="text-slate-500 text-[10px] block">Net Weekly Delta</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatCurrency(rep.netWeeklyCashFlow)}
                    </span>
                  </div>

                  <button
                    onClick={() => handleReopen(rep)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-md transition-colors"
                  >
                    Reopen Snapshot
                  </button>

                  {isOwner && (
                    <button
                      onClick={() => deleteSavedReport(rep.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete saved report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
