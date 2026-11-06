export type Currency =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'NGN'
  | 'CAD'
  | 'AUD'
  | 'SGD'
  | 'AED'
  | 'CHF'
  | 'JPY'
  | 'ZAR';

export type InvoiceStatus = 'unpaid' | 'paid' | 'overdue';

export type ProposalStatus = 'pending' | 'approved' | 'declined';

export type TransactionType = 'inflow' | 'outflow';

export interface InvoiceProposal {
  id: string;
  proposedBy: string;
  proposedAt: string;
  reason: string;
  changes: {
    amount?: number;
    dueDate?: string;
    description?: string;
    status?: InvoiceStatus;
    clientEmail?: string;
  };
  status: ProposalStatus;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface PaymentReminder {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  recipientEmail: string;
  scheduledFor: string;
  sentAt?: string;
  templateType: 'courtesy_upcoming' | 'due_today' | 'overdue_escalation';
  customNote?: string;
  deliveryStatus: 'scheduled' | 'sent' | 'delivered' | 'failed';
  log: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  description: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  currency: Currency;
  status: InvoiceStatus;
  isArchived: boolean;
  createdAt: string;
  paidDate?: string;
  paymentReference?: string;
  activeProposal?: InvoiceProposal;
  proposalHistory: InvoiceProposal[];
  reminders: PaymentReminder[];
}

export interface TransactionProposal {
  id: string;
  proposedBy: string;
  proposedAt: string;
  reason: string;
  changes: {
    amount?: number;
    category?: string;
    description?: string;
    date?: string;
    account?: string;
    type?: TransactionType;
    linkedInvoiceId?: string;
  };
  status: ProposalStatus;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface Transaction {
  id: string;
  date: string;
  reference: string;
  description: string;
  type: TransactionType;
  category: string;
  amount: number;
  currency: Currency;
  account: string;
  status: 'approved' | 'pending_approval' | 'rejected';
  linkedInvoiceId?: string;
  isBankVerified: boolean; // default false: "Do not imply a bank-verified balance unless verified"
  activeProposal?: TransactionProposal;
  proposalHistory: TransactionProposal[];
}

export interface WeeklyCashReport {
  id: string;
  title: string;
  weekNumber: number;
  year: number;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  savedBy: string;
  notes?: string;
  currency?: Currency;
  // Recorded truth (strictly approved records)
  approvedInflows: number;
  approvedOutflows: number;
  netWeeklyCashFlow: number;
  availableRecordedCashPosition: number; // approved cumulative inflows - outflows
  inflowCount: number;
  outflowCount: number;
  // Expected receivables (strictly approved unpaid invoices)
  dueReceivables: number;
  dueInvoiceCount: number;
  overdueReceivables: number;
  overdueInvoiceCount: number;
  // Breakdown
  topInflowCategories: { category: string; amount: number }[];
  topOutflowCategories: { category: string; amount: number }[];
}

export interface OutboundEmailConfig {
  isConfigured: boolean;
  senderName: string;
  senderEmail: string;
  smtpHost: string;
  smtpPort: number;
  isAuthorizedByOwner: boolean;
  authorizedAt?: string;
  authSignature?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  firmName: string;
  role: 'owner' | 'customer' | 'staff';
  clientOrganization?: string;
  accountType?: 'personal' | 'business';
  country?: string;
  practiceBaseCurrency?: Currency;
}
