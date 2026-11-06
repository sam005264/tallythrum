import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { ShieldCheck, FileText, ArrowRight, Lock, CheckCircle, Scale, Building2, ChevronRight, UserPlus } from 'lucide-react';
import { AuthModal } from './AuthModal';

interface PublicLandingProps {
  onNavigate: (view: string) => void;
}

export const PublicLanding: React.FC<PublicLandingProps> = ({ onNavigate }) => {
  const { isOwner, currentUser, switchUser } = useFinance();
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-slate-200">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-3">
            Financial Operations for Advisory & Consulting Practices Worldwide
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15] mb-6">
            Private financial clarity. Owner-controlled decisions. Everywhere.
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed mb-8">
            Tallythrum gives boutique consultancy and advisory firm principals sovereign command over their invoices, multi-currency ledger, and weekly cash positions across London, New York, Lagos, Singapore, Zurich, and beyond. No silent automations. No unverified estimates masquerading as bank balances.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => onNavigate(isOwner ? 'owner-overview' : 'owner-workspace')}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              Open Owner Workspace <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowRegisterModal(true)}
              className="px-5 py-3 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              <Building2 className="w-4 h-4" /> Create Account (Person / Business)
            </button>
            <button
              onClick={() => onNavigate('customer-portal')}
              className="px-5 py-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
            >
              Client Payment Portal
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span>Global Multi-Currency (USD · EUR · GBP · NGN · SGD · AED · CHF)</span>
            <span aria-hidden="true">·</span>
            <span>Zero-Automation Integrity</span>
            <span aria-hidden="true">·</span>
            <span>Owner Authorization Protocol</span>
          </div>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-slate-200">
        <div className="mb-12 max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-3">
            Built for small professional practices that demand precision
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Standard accounting apps guess bank reconciliations and silently modify records. Tallythrum ensures every invoice change, payment record, and cash outflow requires the explicit sign-off of the practice principal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1 */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 mb-2">
              01. Sovereign Approval Queue
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              When an associate adjusts an invoice amount or a client uploads proof of transfer, existing records remain frozen. Changes sit in a visible proposal queue until the owner approves them.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center mb-4">
              <Scale className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 mb-2">
              02. Honest Cash Position
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Weekly cash reports are calculated exclusively from verified, approved records. We rigorously separate confirmed ledger funds from expected receivables so you never budget on phantom balances.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 mb-2">
              03. Strict Owner Privacy
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Customer accounts can only view their own designated invoices and bank remittance details. Only the verified owner can access financial ledgers, approve proposals, or review cash flow reports.
            </p>
          </div>
        </div>
      </section>

      {/* Guided Walkthrough / Quick Test Personas */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Experience Tallythrum in action
            </h2>
            <p className="text-xs text-slate-600">
              Select any role below to test how owner privacy gates, proposal queues, and client invoicing interact in real time:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => {
                switchUser('user-owner-1');
                onNavigate('owner-overview');
              }}
              className="text-left p-4 rounded-xl border border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 transition-colors group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-emerald-900">Configured Owner</span>
                <ChevronRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="text-sm font-bold text-slate-900">Samuel Arinde</div>
              <div className="text-xs text-slate-500 font-mono mt-0.5">samuelarinde14@gmail.com</div>
              <div className="text-xs text-slate-600 mt-2">
                Full access: approve proposals, view cash reports, manage transaction ledger, schedule reminders.
              </div>
            </button>

            <button
              onClick={() => {
                switchUser('user-client-1');
                onNavigate('customer-portal');
              }}
              className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition-colors group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-blue-900">Customer Account</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="text-sm font-bold text-slate-900">Dr. Chioma Eze</div>
              <div className="text-xs text-slate-500 font-mono mt-0.5">Kora Health Technologies Ltd</div>
              <div className="text-xs text-slate-600 mt-2">
                Restricted to viewing own invoices and submitting bank transfer payment notices. Blocked from owner records.
              </div>
            </button>

            <button
              onClick={() => {
                switchUser('user-staff-1');
                onNavigate('owner-invoices');
              }}
              className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition-colors group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">Staff Associate</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="text-sm font-bold text-slate-900">Tolu Adeleke</div>
              <div className="text-xs text-slate-500 font-mono mt-0.5">Associate Consultant</div>
              <div className="text-xs text-slate-600 mt-2">
                Can draft proposed adjustments to invoices or transactions, but cannot approve them.
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 px-4 text-center text-xs text-slate-500">
        <p>Tallythrum — Financial Operations System for Independent Advisory & Professional Services Worldwide.</p>
        <p className="mt-1 text-slate-400">Global Multi-Currency · Private Owner Sovereignty · Audit Integrity</p>
      </footer>

      <AuthModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        initialMode="register"
        onSuccess={() => {
          onNavigate('owner-overview');
        }}
      />
    </div>
  );
};
