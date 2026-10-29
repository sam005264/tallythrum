import { Currency, Invoice, Transaction, WeeklyCashReport } from '../types/finance';

export function formatCurrency(amount: number, currency: Currency = 'USD'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  
  if (currency === 'NGN') {
    return '₦' + safeAmount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  const isZeroDecimal = currency === 'JPY';
  
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(safeAmount);
  } catch {
    return `${currency} ${safeAmount.toFixed(isZeroDecimal ? 0 : 2)}`;
  }
}

export function formatDate(dateString: string): string {
  if (!dateString) return '—';
  try {
    const [year, month, day] = dateString.split('-');
    if (!year || !month || !day) return dateString;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(isoString?: string): string {
  if (!isoString) return '—';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

/**
 * Generates CSV string for approved invoices only.
 * CRITICAL RULE: Exports must NOT include pending, rejected, or unapproved changes as if they were final records.
 */
export function exportApprovedInvoicesToCSV(invoices: Invoice[]): string {
  // Only export approved state - any pending proposal values are intentionally excluded
  const headers = [
    'Invoice Number',
    'Client Name',
    'Client Email',
    'Issue Date',
    'Due Date',
    'Amount',
    'Currency',
    'Status',
    'Archive Status',
    'Payment Reference',
    'Paid Date'
  ];

  const rows = invoices.map(inv => [
    `"${inv.invoiceNumber.replace(/"/g, '""')}"`,
    `"${inv.clientName.replace(/"/g, '""')}"`,
    `"${(inv.clientEmail || '').replace(/"/g, '""')}"`,
    `"${inv.issueDate}"`,
    `"${inv.dueDate || ''}"`,
    inv.amount.toFixed(2),
    `"${inv.currency}"`,
    `"${inv.status}"`,
    inv.isArchived ? '"Archived"' : '"Active"',
    `"${(inv.paymentReference || '').replace(/"/g, '""')}"`,
    `"${inv.paidDate || ''}"`
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
}

/**
 * Generates CSV string for strictly approved transactions.
 * Filters out pending_approval or rejected transactions.
 */
export function exportApprovedTransactionsToCSV(transactions: Transaction[]): string {
  const approvedOnly = transactions.filter(t => t.status === 'approved');

  const headers = [
    'Transaction Reference',
    'Date',
    'Type',
    'Category',
    'Description',
    'Amount',
    'Currency',
    'Account',
    'Approval Status',
    'Bank Verification Note'
  ];

  const rows = approvedOnly.map(txn => [
    `"${txn.reference.replace(/"/g, '""')}"`,
    `"${txn.date}"`,
    `"${txn.type}"`,
    `"${txn.category.replace(/"/g, '""')}"`,
    `"${txn.description.replace(/"/g, '""')}"`,
    txn.amount.toFixed(2),
    `"${txn.currency}"`,
    `"${txn.account.replace(/"/g, '""')}"`,
    `"Approved & Cleared"`,
    txn.isBankVerified ? '"Bank Feed Verified"' : '"Internal Ledger Record (Not Bank Feed)"'
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
}

/**
 * Generates CSV string for a weekly cash-position report
 */
export function exportWeeklyReportToCSV(report: WeeklyCashReport): string {
  const lines = [
    `"TALLYTHRUM - WEEKLY CASH POSITION REPORT"`,
    `"Report Title","${report.title.replace(/"/g, '""')}"`,
    `"Reporting Period","${report.periodStart} to ${report.periodEnd}"`,
    `"Week Number","Week ${report.weekNumber}, ${report.year}"`,
    `"Generated At","${report.generatedAt}"`,
    `"Approved By / Saved By","${report.savedBy}"`,
    `"Notes","${(report.notes || 'None').replace(/"/g, '""')}"`,
    `""`,
    `"METRIC (RECORDED ACCOUNTING TRUTH)","AMOUNT (${report.currency || 'USD'})"`,
    `"Approved Inflows Recorded",${report.approvedInflows.toFixed(2)}`,
    `"Approved Outflows Recorded",${report.approvedOutflows.toFixed(2)}`,
    `"Net Weekly Cash Flow",${report.netWeeklyCashFlow.toFixed(2)}`,
    `"Cumulative Recorded Available Cash",${report.availableRecordedCashPosition.toFixed(2)}`,
    `""`,
    `"PIPELINE ESTIMATES (NOT CASH IN BANK)","AMOUNT (${report.currency || 'USD'})"`,
    `"Approved Unpaid Invoices Due This Week",${report.dueReceivables.toFixed(2)}`,
    `"Approved Overdue Invoices",${report.overdueReceivables.toFixed(2)}`,
    `""`,
    `"DATA INTEGRITY NOTICE","This report is compiled strictly from approved ledger entries and finalized invoices. Pending, rejected, or unapproved records are excluded by design. Recorded balances represent internal firm records, not live automated bank feeds."`
  ];

  return lines.join('\r\n');
}

export function downloadCSV(filename: string, csvContent: string): void {
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
