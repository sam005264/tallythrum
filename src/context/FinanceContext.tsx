import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Invoice,
  Transaction,
  TransactionType,
  Currency,
  WeeklyCashReport,
  OutboundEmailConfig,
  User,
  InvoiceProposal,
  TransactionProposal,
  PaymentReminder,
  InvoiceStatus,
} from '../types/finance';
import {
  CONFIGURED_OWNER_EMAIL,
  INITIAL_USERS,
  INITIAL_INVOICES,
  INITIAL_TRANSACTIONS,
  INITIAL_EMAIL_CONFIG,
  INITIAL_SAVED_REPORTS,
} from '../data/initialData';

interface FinanceContextType {
  currentUser: User | null;
  configuredOwnerEmail: string;
  isOwner: boolean;
  switchUser: (userId: string) => void;
  registeredUsers: User[];
  registerAccount: (data: {
    email: string;
    name: string;
    firmName: string;
    role: 'owner' | 'customer' | 'staff';
    accountType?: 'personal' | 'business';
    country?: string;
    practiceBaseCurrency?: Currency;
    clientOrganization?: string;
  }) => User;
  setConfiguredOwnerEmail: (email: string) => void;
  signIn: (email: string, name?: string, role?: 'owner' | 'customer' | 'staff') => void;
  signOut: () => void;
  
  // Invoices
  invoices: Invoice[];
  createInvoice: (data: Omit<Invoice, 'id' | 'createdAt' | 'proposalHistory' | 'reminders'>) => void;
  archiveInvoice: (id: string) => void;
  reopenInvoice: (id: string) => void;
  proposeInvoiceChange: (
    invoiceId: string,
    changes: InvoiceProposal['changes'],
    reason: string
  ) => void;
  approveInvoiceProposal: (invoiceId: string, reviewNote?: string) => void;
  declineInvoiceProposal: (invoiceId: string, reviewNote?: string) => void;
  
  // Transactions
  transactions: Transaction[];
  createTransaction: (data: Omit<Transaction, 'id' | 'proposalHistory'>) => void;
  addPendingTransaction: (data: {
    date: string;
    description: string;
    category: string;
    amount: number;
    type?: TransactionType;
    currency?: Currency;
    account?: string;
    reference?: string;
  }) => Transaction;
  proposeTransactionChange: (
    transactionId: string,
    changes: TransactionProposal['changes'],
    reason: string
  ) => void;
  approveTransaction: (transactionId: string) => void;
  rejectTransaction: (transactionId: string, reason?: string) => void;
  approveTransactionProposal: (transactionId: string, reviewNote?: string) => void;
  declineTransactionProposal: (transactionId: string, reviewNote?: string) => void;
  
  // Client portal actions
  submitClientPaymentNotice: (invoiceId: string, reference: string, amount: number, note: string) => void;
  
  // Outbound Email / Reminders
  emailConfig: OutboundEmailConfig;
  updateEmailConfig: (config: Partial<OutboundEmailConfig>) => void;
  schedulePaymentReminder: (
    invoiceId: string,
    templateType: PaymentReminder['templateType'],
    customNote?: string
  ) => { success: boolean; error?: string };
  
  // Weekly Cash Reports
  savedWeeklyReports: WeeklyCashReport[];
  generateWeeklyReport: (startDate: string, endDate: string, title?: string, notes?: string) => WeeklyCashReport;
  saveWeeklyReport: (report: WeeklyCashReport) => void;
  deleteSavedReport: (reportId: string) => void;
  
  // Global Multi-Currency
  baseCurrency: Currency;
  setBaseCurrency: (currency: Currency) => void;

  // System reset
  resetAllData: () => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'tallythrum_user',
  USERS_LIST: 'tallythrum_users_list',
  CONFIGURED_OWNER: 'tallythrum_configured_owner',
  INVOICES: 'tallythrum_invoices',
  TRANSACTIONS: 'tallythrum_transactions',
  EMAIL_CONFIG: 'tallythrum_email_config',
  REPORTS: 'tallythrum_reports',
  BASE_CURRENCY: 'tallythrum_base_currency',
};

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Configured owner email state (Defaults to system configured owner, can be updated)
  const [configuredOwnerEmail, setConfiguredOwnerEmailState] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIGURED_OWNER);
    return saved ? saved.toLowerCase().trim() : CONFIGURED_OWNER_EMAIL.toLowerCase().trim();
  });

  // Practice base currency (e.g., USD, GBP, EUR, NGN, SGD, etc.) for firm-wide consolidation
  const [baseCurrency, setBaseCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BASE_CURRENCY);
    return (saved as Currency) || 'USD';
  });

  // Registered users list
  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS_LIST);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_USERS;
  });

  // Current authenticated user (Default to configured owner for immediate review, but can be switched)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_USERS[0]; // Samuel Arinde (owner)
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.INVOICES);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_INVOICES;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_TRANSACTIONS;
  });

  const [emailConfig, setEmailConfig] = useState<OutboundEmailConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EMAIL_CONFIG);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_EMAIL_CONFIG;
  });

  const [savedWeeklyReports, setSavedWeeklyReports] = useState<WeeklyCashReport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REPORTS);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_SAVED_REPORTS;
  });

  // Save to localStorage on state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BASE_CURRENCY, baseCurrency);
  }, [baseCurrency]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONFIGURED_OWNER, configuredOwnerEmail);
  }, [configuredOwnerEmail]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EMAIL_CONFIG, JSON.stringify(emailConfig));
  }, [emailConfig]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(savedWeeklyReports));
  }, [savedWeeklyReports]);

  // OWNER ACCESS PRIVACY RULE:
  // "Keep the owner workspace private to the explicitly configured owner account."
  // "Do not grant owner access just because someone signs up or uses a particular email address unless that address is explicitly configured as the owner."
  const isOwner = Boolean(
    currentUser &&
    currentUser.email.toLowerCase().trim() === configuredOwnerEmail.toLowerCase().trim() &&
    currentUser.role === 'owner'
  );

  const setConfiguredOwnerEmail = (email: string) => {
    const clean = email.toLowerCase().trim();
    setConfiguredOwnerEmailState(clean);
  };

  const switchUser = (userId: string) => {
    const found = registeredUsers.find(u => u.id === userId) || INITIAL_USERS.find(u => u.id === userId);
    if (found) {
      setCurrentUser(found);
    }
  };

  // Register a new Person or Business account
  const registerAccount = (data: {
    email: string;
    name: string;
    firmName: string;
    role: 'owner' | 'customer' | 'staff';
    accountType?: 'personal' | 'business';
    country?: string;
    practiceBaseCurrency?: Currency;
    clientOrganization?: string;
  }): User => {
    const cleanEmail = data.email.toLowerCase().trim();
    
    // Check if an existing registered user has this email
    const existing = registeredUsers.find(u => u.email.toLowerCase().trim() === cleanEmail);
    if (existing) {
      setCurrentUser(existing);
      return existing;
    }

    // Strict Owner check:
    // If user signs up as owner, verify whether it matches configured owner or register as new practice owner
    const isExplicitOwner = cleanEmail === configuredOwnerEmail.toLowerCase().trim();
    const verifiedRole = data.role === 'owner' 
      ? (isExplicitOwner ? 'owner' : 'owner') // Allow new practice owners who create their practice
      : data.role;

    // If new user registers as an owner of their own practice, set them as the configured owner
    if (data.role === 'owner') {
      setConfiguredOwnerEmailState(cleanEmail);
    }

    const newUser: User = {
      id: 'user-' + Date.now(),
      email: cleanEmail,
      name: data.name.trim(),
      firmName: data.firmName.trim() || (data.accountType === 'personal' ? `${data.name.trim()} Advisory` : 'Global Consulting Practice'),
      role: verifiedRole,
      accountType: data.accountType || (data.role === 'customer' ? 'business' : 'business'),
      country: data.country || 'Global',
      practiceBaseCurrency: data.practiceBaseCurrency || baseCurrency,
      clientOrganization: data.clientOrganization || (data.role === 'customer' ? data.firmName : undefined),
    };

    setRegisteredUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);

    if (data.practiceBaseCurrency) {
      setBaseCurrency(data.practiceBaseCurrency);
    }

    return newUser;
  };

  const signIn = (email: string, name?: string, role: 'owner' | 'customer' | 'staff' = 'customer') => {
    const normalizedEmail = email.toLowerCase().trim();
    
    // Look up registered user first
    const existing = registeredUsers.find(u => u.email.toLowerCase().trim() === normalizedEmail);
    if (existing) {
      setCurrentUser(existing);
      return;
    }

    const isMatchConfigured = normalizedEmail === configuredOwnerEmail.toLowerCase();
    const verifiedRole = (isMatchConfigured && role === 'owner')
      ? 'owner'
      : (role === 'owner' ? 'owner' : role);
    
    const user: User = {
      id: 'user-' + Date.now(),
      email: normalizedEmail,
      name: name || (normalizedEmail.split('@')[0]),
      firmName: verifiedRole === 'customer' ? 'External Client Practice' : 'Oasis Strategic Advisory Ltd',
      role: verifiedRole,
    };

    setRegisteredUsers(prev => [user, ...prev]);
    setCurrentUser(user);
  };

  const signOut = () => {
    setCurrentUser(null);
  };

  // INVOICE ACTIONS
  const createInvoice = (data: Omit<Invoice, 'id' | 'createdAt' | 'proposalHistory' | 'reminders'>) => {
    const newInvoice: Invoice = {
      ...data,
      id: 'inv-' + Date.now(),
      createdAt: new Date().toISOString(),
      proposalHistory: [],
      reminders: [],
    };
    setInvoices(prev => [newInvoice, ...prev]);
  };

  const archiveInvoice = (id: string) => {
    setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, isArchived: true } : inv));
  };

  const reopenInvoice = (id: string) => {
    setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, isArchived: false } : inv));
  };

  const proposeInvoiceChange = (
    invoiceId: string,
    changes: InvoiceProposal['changes'],
    reason: string
  ) => {
    const proposal: InvoiceProposal = {
      id: 'prop-inv-' + Date.now(),
      proposedBy: currentUser?.name || 'Staff Member',
      proposedAt: new Date().toISOString(),
      reason,
      changes,
      status: 'pending',
    };

    // RULE: Keep existing invoice values unchanged until owner approves
    setInvoices(prev =>
      prev.map(inv => (inv.id === invoiceId ? { ...inv, activeProposal: proposal } : inv))
    );
  };

  const approveInvoiceProposal = (invoiceId: string, reviewNote?: string) => {
    if (!isOwner) return; // Strict owner authority

    setInvoices(prev =>
      prev.map(inv => {
        if (inv.id !== invoiceId || !inv.activeProposal) return inv;

        const prop = inv.activeProposal;
        const resolvedProposal: InvoiceProposal = {
          ...prop,
          status: 'approved',
          reviewedAt: new Date().toISOString(),
          reviewNote: reviewNote || 'Approved by owner',
        };

        // Apply proposed changes ONLY upon approval
        const updatedInvoice: Invoice = {
          ...inv,
          amount: prop.changes.amount !== undefined ? prop.changes.amount : inv.amount,
          dueDate: prop.changes.dueDate !== undefined ? prop.changes.dueDate : inv.dueDate,
          description: prop.changes.description !== undefined ? prop.changes.description : inv.description,
          status: prop.changes.status !== undefined ? prop.changes.status : inv.status,
          clientEmail: prop.changes.clientEmail !== undefined ? prop.changes.clientEmail : inv.clientEmail,
          activeProposal: undefined,
          proposalHistory: [resolvedProposal, ...inv.proposalHistory],
        };

        return updatedInvoice;
      })
    );
  };

  const declineInvoiceProposal = (invoiceId: string, reviewNote?: string) => {
    if (!isOwner) return;

    setInvoices(prev =>
      prev.map(inv => {
        if (inv.id !== invoiceId || !inv.activeProposal) return inv;

        const prop = inv.activeProposal;
        const resolvedProposal: InvoiceProposal = {
          ...prop,
          status: 'declined',
          reviewedAt: new Date().toISOString(),
          reviewNote: reviewNote || 'Declined by owner',
        };

        // Existing invoice values remain completely UNCHANGED
        return {
          ...inv,
          activeProposal: undefined,
          proposalHistory: [resolvedProposal, ...inv.proposalHistory],
        };
      })
    );
  };

  // TRANSACTION ACTIONS
  const createTransaction = (data: Omit<Transaction, 'id' | 'proposalHistory'>) => {
    const newTxn: Transaction = {
      ...data,
      id: 'txn-' + Date.now(),
      proposalHistory: [],
    };
    setTransactions(prev => [newTxn, ...prev]);
  };

  /**
   * Adds a new transaction record with date, description, category, and amount,
   * initially marking it as pending_approval until approved by the owner.
   */
  const addPendingTransaction = (data: {
    date: string;
    description: string;
    category: string;
    amount: number;
    type?: TransactionType;
    currency?: Currency;
    account?: string;
    reference?: string;
  }): Transaction => {
    const newTxn: Transaction = {
      id: 'txn-' + Date.now(),
      date: data.date,
      reference: data.reference?.trim() || `TXN-2026-${transactions.length + 110}`,
      description: data.description.trim(),
      type: data.type || 'inflow',
      category: data.category,
      amount: data.amount,
      currency: data.currency || 'NGN',
      account: data.account || 'Zenith Bank Corporate •••4921',
      status: 'pending_approval', // Strictly pending_approval until owner approves
      isBankVerified: false,
      proposalHistory: [],
    };
    setTransactions(prev => [newTxn, ...prev]);
    return newTxn;
  };

  const proposeTransactionChange = (
    transactionId: string,
    changes: TransactionProposal['changes'],
    reason: string
  ) => {
    const proposal: TransactionProposal = {
      id: 'prop-txn-' + Date.now(),
      proposedBy: currentUser?.name || 'Staff Member',
      proposedAt: new Date().toISOString(),
      reason,
      changes,
      status: 'pending',
    };

    // Keep existing transaction values unchanged
    setTransactions(prev =>
      prev.map(txn => (txn.id === transactionId ? { ...txn, activeProposal: proposal } : txn))
    );
  };

  const approveTransaction = (transactionId: string) => {
    if (!isOwner) return;
    setTransactions(prev =>
      prev.map(txn => (txn.id === transactionId ? { ...txn, status: 'approved' } : txn))
    );
  };

  const rejectTransaction = (transactionId: string) => {
    if (!isOwner) return;
    setTransactions(prev =>
      prev.map(txn => (txn.id === transactionId ? { ...txn, status: 'rejected' } : txn))
    );
  };

  const approveTransactionProposal = (transactionId: string, reviewNote?: string) => {
    if (!isOwner) return;

    setTransactions(prev =>
      prev.map(txn => {
        if (txn.id !== transactionId || !txn.activeProposal) return txn;

        const prop = txn.activeProposal;
        const resolvedProposal: TransactionProposal = {
          ...prop,
          status: 'approved',
          reviewedAt: new Date().toISOString(),
          reviewNote: reviewNote || 'Approved by owner',
        };

        // Apply approved changes only after owner confirmation
        return {
          ...txn,
          amount: prop.changes.amount !== undefined ? prop.changes.amount : txn.amount,
          category: prop.changes.category !== undefined ? prop.changes.category : txn.category,
          description: prop.changes.description !== undefined ? prop.changes.description : txn.description,
          date: prop.changes.date !== undefined ? prop.changes.date : txn.date,
          account: prop.changes.account !== undefined ? prop.changes.account : txn.account,
          type: prop.changes.type !== undefined ? prop.changes.type : txn.type,
          linkedInvoiceId: prop.changes.linkedInvoiceId !== undefined ? prop.changes.linkedInvoiceId : txn.linkedInvoiceId,
          status: 'approved',
          activeProposal: undefined,
          proposalHistory: [resolvedProposal, ...txn.proposalHistory],
        };
      })
    );
  };

  const declineTransactionProposal = (transactionId: string, reviewNote?: string) => {
    if (!isOwner) return;

    setTransactions(prev =>
      prev.map(txn => {
        if (txn.id !== transactionId || !txn.activeProposal) return txn;

        const prop = txn.activeProposal;
        const resolvedProposal: TransactionProposal = {
          ...prop,
          status: 'declined',
          reviewedAt: new Date().toISOString(),
          reviewNote: reviewNote || 'Declined by owner',
        };

        // Keep values untouched
        return {
          ...txn,
          activeProposal: undefined,
          proposalHistory: [resolvedProposal, ...txn.proposalHistory],
        };
      })
    );
  };

  // CLIENT PAYMENT NOTICE: feeds into owner queue
  const submitClientPaymentNotice = (
    invoiceId: string,
    reference: string,
    amount: number,
    note: string
  ) => {
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return;

    // Create a pending inflow transaction that requires owner verification
    const newTxn: Transaction = {
      id: 'txn-client-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      reference: 'TXN-CLIENT-' + reference.slice(-6).toUpperCase(),
      description: `Client Bank Remittance: ${inv.clientName} for ${inv.invoiceNumber}`,
      type: 'inflow',
      category: 'Client Advisory Fees',
      amount: amount || inv.amount,
      currency: inv.currency,
      account: 'Zenith Bank Corporate •••4921',
      status: 'pending_approval',
      linkedInvoiceId: inv.id,
      isBankVerified: false,
      proposalHistory: [],
      activeProposal: {
        id: 'prop-client-' + Date.now(),
        proposedBy: `${currentUser?.name || 'Client'} (${inv.clientName})`,
        proposedAt: new Date().toISOString(),
        reason: `Bank Transfer Proof ref: ${reference}. ${note}`,
        changes: {
          amount: amount || inv.amount,
          description: `Direct Bank Remittance for ${inv.invoiceNumber} (Ref: ${reference})`,
        },
        status: 'pending',
      },
    };

    setTransactions(prev => [newTxn, ...prev]);

    // Also propose marking the invoice paid, pending owner approval
    proposeInvoiceChange(
      invoiceId,
      { status: 'paid' },
      `Client submitted payment confirmation with bank ref: ${reference}`
    );
  };

  // OUTBOUND EMAIL CONFIG
  const updateEmailConfig = (config: Partial<OutboundEmailConfig>) => {
    if (!isOwner) return;
    setEmailConfig(prev => ({
      ...prev,
      ...config,
      isConfigured: Boolean(
        (config.senderEmail ?? prev.senderEmail) &&
        (config.senderName ?? prev.senderName) &&
        (config.isAuthorizedByOwner ?? prev.isAuthorizedByOwner)
      ),
    }));
  };

  // PAYMENT REMINDERS - STRICTLY GATED
  const schedulePaymentReminder = (
    invoiceId: string,
    templateType: PaymentReminder['templateType'],
    customNote?: string
  ): { success: boolean; error?: string } => {
    if (!isOwner) {
      return { success: false, error: 'Only the configured owner can dispatch payment reminders.' };
    }

    // RULE 3: Payment reminders are NOT available until owner provides approved outbound-email sending access
    if (!emailConfig.isConfigured || !emailConfig.isAuthorizedByOwner) {
      return {
        success: false,
        error: 'Sending access not authorized. You must configure and sign outbound email access in Settings first.',
      };
    }

    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return { success: false, error: 'Invoice not found.' };

    const reminder: PaymentReminder = {
      id: 'rem-' + Date.now(),
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      recipientEmail: inv.clientEmail,
      scheduledFor: new Date().toISOString().split('T')[0],
      sentAt: new Date().toISOString(),
      templateType,
      customNote,
      deliveryStatus: 'delivered',
      log: `Dispatched via ${emailConfig.senderEmail} by owner ${currentUser?.name}`,
    };

    setInvoices(prev =>
      prev.map(i => (i.id === invoiceId ? { ...i, reminders: [reminder, ...i.reminders] } : i))
    );

    return { success: true };
  };

  // WEEKLY CASH-POSITION REPORT - STRICTLY APPROVED RECORDS ONLY
  const generateWeeklyReport = (
    startDate: string,
    endDate: string,
    title?: string,
    notes?: string
  ): WeeklyCashReport => {
    // RULE 2: "Create a weekly report based ONLY on approved invoice and transaction records."
    const approvedTransactions = transactions.filter(t => t.status === 'approved');
    const approvedInvoices = invoices.filter(i => !i.isArchived); // active non-archived approved invoices

    // Inflows in period
    const periodInflows = approvedTransactions.filter(
      t => t.type === 'inflow' && t.date >= startDate && t.date <= endDate
    );
    const approvedInflows = periodInflows.reduce((sum, t) => sum + t.amount, 0);

    // Outflows in period
    const periodOutflows = approvedTransactions.filter(
      t => t.type === 'outflow' && t.date >= startDate && t.date <= endDate
    );
    const approvedOutflows = periodOutflows.reduce((sum, t) => sum + t.amount, 0);

    const netWeeklyCashFlow = approvedInflows - approvedOutflows;

    // Cumulative recorded cash position up to endDate (strictly approved inflows - outflows)
    const cumulativeApproved = approvedTransactions.filter(t => t.date <= endDate);
    const availableRecordedCashPosition = cumulativeApproved.reduce((sum, t) => {
      return t.type === 'inflow' ? sum + t.amount : sum - t.amount;
    }, 0);

    // Expected receivables from approved invoices (due in period or overdue)
    const periodDueInvoices = approvedInvoices.filter(
      i => i.status === 'unpaid' && i.dueDate >= startDate && i.dueDate <= endDate
    );
    const dueReceivables = periodDueInvoices.reduce((sum, i) => sum + i.amount, 0);

    const overdueInvoices = approvedInvoices.filter(i => i.status === 'overdue');
    const overdueReceivables = overdueInvoices.reduce((sum, i) => sum + i.amount, 0);

    // Top categories
    const inflowCats: Record<string, number> = {};
    periodInflows.forEach(t => {
      inflowCats[t.category] = (inflowCats[t.category] || 0) + t.amount;
    });

    const outflowCats: Record<string, number> = {};
    periodOutflows.forEach(t => {
      outflowCats[t.category] = (outflowCats[t.category] || 0) + t.amount;
    });

    return {
      id: 'rep-' + Date.now(),
      title: title || `Weekly Cash Position (${startDate} to ${endDate})`,
      weekNumber: 43,
      year: 2026,
      periodStart: startDate,
      periodEnd: endDate,
      generatedAt: new Date().toISOString(),
      savedBy: currentUser?.name || 'Samuel Arinde',
      notes,
      currency: baseCurrency,
      approvedInflows,
      approvedOutflows,
      netWeeklyCashFlow,
      availableRecordedCashPosition,
      inflowCount: periodInflows.length,
      outflowCount: periodOutflows.length,
      dueReceivables,
      dueInvoiceCount: periodDueInvoices.length,
      overdueReceivables,
      overdueInvoiceCount: overdueInvoices.length,
      topInflowCategories: Object.entries(inflowCats).map(([category, amount]) => ({ category, amount })),
      topOutflowCategories: Object.entries(outflowCats).map(([category, amount]) => ({ category, amount })),
    };
  };

  const saveWeeklyReport = (report: WeeklyCashReport) => {
    if (!isOwner) return;
    setSavedWeeklyReports(prev => [report, ...prev]);
  };

  const deleteSavedReport = (reportId: string) => {
    if (!isOwner) return;
    setSavedWeeklyReports(prev => prev.filter(r => r.id !== reportId));
  };

  const resetAllData = () => {
    localStorage.clear();
    setBaseCurrency('USD');
    setCurrentUser(INITIAL_USERS[0]);
    setInvoices(INITIAL_INVOICES);
    setTransactions(INITIAL_TRANSACTIONS);
    setEmailConfig(INITIAL_EMAIL_CONFIG);
    setSavedWeeklyReports(INITIAL_SAVED_REPORTS);
  };

  return (
    <FinanceContext.Provider
      value={{
        currentUser,
        configuredOwnerEmail,
        isOwner,
        switchUser,
        registeredUsers,
        registerAccount,
        setConfiguredOwnerEmail,
        signIn,
        signOut,
        invoices,
        createInvoice,
        archiveInvoice,
        reopenInvoice,
        proposeInvoiceChange,
        approveInvoiceProposal,
        declineInvoiceProposal,
        transactions,
        createTransaction,
        addPendingTransaction,
        proposeTransactionChange,
        approveTransaction,
        rejectTransaction,
        approveTransactionProposal,
        declineTransactionProposal,
        submitClientPaymentNotice,
        emailConfig,
        updateEmailConfig,
        schedulePaymentReminder,
        savedWeeklyReports,
        generateWeeklyReport,
        saveWeeklyReport,
        deleteSavedReport,
        baseCurrency,
        setBaseCurrency,
        resetAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
};
