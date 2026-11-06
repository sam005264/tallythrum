/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Header } from './components/Header';
import { PublicLanding } from './components/PublicLanding';
import { CustomerDashboard } from './components/CustomerDashboard';
import { AccessDenied } from './components/AccessDenied';
import { OwnerOverview } from './components/owner/OwnerOverview';
import { InvoiceWorkspace } from './components/owner/InvoiceWorkspace';
import { TransactionLedger } from './components/owner/TransactionLedger';
import { ApprovalQueue } from './components/owner/ApprovalQueue';
import { WeeklyCashReport } from './components/owner/WeeklyCashReport';
import { OutboundEmailSettings } from './components/owner/OutboundEmailSettings';
import { ExportCenter } from './components/owner/ExportCenter';
import {
  LayoutDashboard,
  FileText,
  TrendingUp,
  CheckCircle2,
  Calendar,
  Mail,
  Download,
  ShieldCheck,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

function AppContent() {
  const { isOwner, currentUser, invoices, transactions, resetAllData } = useFinance();
  const [currentView, setCurrentView] = useState<string>('owner-overview');

  // Count pending approvals
  const pendingInvoices = invoices.filter(i => i.activeProposal?.status === 'pending').length;
  const pendingTxns = transactions.filter(
    t => t.status === 'pending_approval' || t.activeProposal?.status === 'pending'
  ).length;
  const totalPending = pendingInvoices + pendingTxns;

  // Extract invoice detail id if navigating to detail
  const isInvoiceDetail = currentView.startsWith('owner-invoice-detail:');
  const invoiceDetailId = isInvoiceDetail ? currentView.split(':')[1] : undefined;

  // Check if current view is an owner-restricted view
  const isOwnerView = currentView.startsWith('owner-') || currentView === 'owner-workspace';

  const ownerNavItems = [
    { id: 'owner-overview', label: 'Financial Overview', icon: LayoutDashboard },
    { id: 'owner-invoices', label: 'Invoices', icon: FileText },
    { id: 'owner-ledger', label: 'Transaction Ledger', icon: TrendingUp },
    {
      id: 'owner-queue',
      label: 'Approval Queue',
      icon: CheckCircle2,
      badge: totalPending > 0 ? totalPending : undefined,
    },
    { id: 'owner-reports', label: 'Weekly Cash Report', icon: Calendar },
    { id: 'owner-settings', label: 'Email & Reminders', icon: Mail },
    { id: 'owner-exports', label: 'CSV Exports', icon: Download },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans">
      {/* Top Bar */}
      <Header currentView={currentView} onNavigate={setCurrentView} />

      {/* Main Content Router */}
      <main className="flex-1">
        {currentView === 'landing' ? (
          <PublicLanding onNavigate={setCurrentView} />
        ) : currentView === 'customer-portal' ? (
          <CustomerDashboard />
        ) : isOwnerView && !isOwner ? (
          /* OWNER ACCESS AND PRIVACY RULE ENFORCEMENT */
          <AccessDenied onNavigate={setCurrentView} />
        ) : (
          /* OWNER WORKSPACE */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Sub-nav horizontal pills / segmented bar for owner modules */}
            <div className="mb-6 bg-white border border-slate-200 rounded-xl p-1.5 flex items-center gap-1 overflow-x-auto shadow-xs">
              {ownerNavItems.map(item => {
                const Icon = item.icon;
                const isActive =
                  currentView === item.id ||
                  (item.id === 'owner-invoices' && (isInvoiceDetail || currentView === 'owner-invoices-new'));

                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className={`px-1.5 py-0.2 text-[10px] font-mono font-bold rounded ${
                        isActive ? 'bg-amber-400 text-slate-950' : 'bg-amber-100 text-amber-900'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* View Panels */}
            {currentView === 'owner-overview' && (
              <OwnerOverview onNavigate={setCurrentView} />
            )}

            {(currentView === 'owner-invoices' || isInvoiceDetail || currentView === 'owner-invoices-new') && (
              <InvoiceWorkspace
                onNavigate={setCurrentView}
                selectedInvoiceId={invoiceDetailId}
              />
            )}

            {currentView === 'owner-ledger' && (
              <TransactionLedger onNavigate={setCurrentView} />
            )}

            {currentView === 'owner-queue' && (
              <ApprovalQueue />
            )}

            {currentView === 'owner-reports' && (
              <WeeklyCashReport />
            )}

            {currentView === 'owner-settings' && (
              <OutboundEmailSettings />
            )}

            {currentView === 'owner-exports' && (
              <ExportCenter />
            )}
          </div>
        )}
      </main>

      {/* Subtle Bottom Utility Bar with Currency Switcher & Audit Reset */}
      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6 lg:px-8 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-800" />
            <span className="font-semibold text-slate-800">Tallythrum</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Global Private Finance Operations</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-400">Owner Sovereign Approval Model</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Global Practice Base Currency Selector */}
            <div className="flex items-center gap-2 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium">Practice Base:</span>
              <CurrencySelectorCompact />
            </div>

            <button
              onClick={() => {
                if (window.confirm('Reset all demo records back to initial Oasis Strategic Advisory global state?')) {
                  resetAllData();
                  setCurrentView('owner-overview');
                }
              }}
              className="hover:text-slate-900 flex items-center gap-1 transition-colors text-slate-400 hover:text-slate-600"
              title="Reset state to initial pristine demo data"
            >
              <RotateCcw className="w-3 h-3" /> Reset Demo State
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CurrencySelectorCompact() {
  const { baseCurrency, setBaseCurrency } = useFinance();
  return (
    <select
      value={baseCurrency}
      onChange={(e) => setBaseCurrency(e.target.value as any)}
      className="bg-transparent font-mono font-semibold text-emerald-900 text-xs border-none focus:outline-hidden cursor-pointer"
      title="Select global currency for financial reporting"
    >
      <option value="USD">USD ($) · US Dollar</option>
      <option value="EUR">EUR (€) · Euro</option>
      <option value="GBP">GBP (£) · British Pound</option>
      <option value="NGN">NGN (₦) · Nigerian Naira</option>
      <option value="CAD">CAD ($) · Canadian Dollar</option>
      <option value="AUD">AUD ($) · Australian Dollar</option>
      <option value="SGD">SGD ($) · Singapore Dollar</option>
      <option value="AED">AED (د.إ) · UAE Dirham</option>
      <option value="CHF">CHF (CHF) · Swiss Franc</option>
      <option value="JPY">JPY (¥) · Japanese Yen</option>
      <option value="ZAR">ZAR (R) · South African Rand</option>
    </select>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
}
