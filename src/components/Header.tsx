import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { INITIAL_USERS, AVAILABLE_CURRENCIES } from '../data/initialData';
import { Currency } from '../types/finance';
import { ShieldCheck, UserCheck, LogOut, ChevronDown, Bell, CheckCircle2, Globe, Download, UserPlus } from 'lucide-react';
import { AuthModal } from './AuthModal';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onNavigate }) => {
  const { currentUser, isOwner, switchUser, signOut, invoices, transactions, baseCurrency, setBaseCurrency, registeredUsers } = useFinance();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register'>('register');

  // Count total pending items needing attention
  const pendingInvoices = invoices.filter(i => i.activeProposal?.status === 'pending').length;
  const pendingTxns = transactions.filter(t => t.status === 'pending_approval' || t.activeProposal?.status === 'pending').length;
  const totalPending = pendingInvoices + pendingTxns;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Wordmark & Global Base Currency */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('landing')}
              className="text-xl font-bold tracking-tight text-slate-900 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
            >
              <span className="w-8 h-8 rounded bg-emerald-800 text-white flex items-center justify-center font-serif font-bold text-lg">
                T
              </span>
              Tallythrum
            </button>
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-200">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-500 font-medium">Global Ops</span>
              
              {/* Quick Base Currency Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded border border-slate-200"
                  title="Practice Base Currency for aggregated reports"
                >
                  <span>Base: {baseCurrency}</span>
                  <ChevronDown className="w-3 h-3 text-slate-500" />
                </button>

                {showCurrencyMenu && (
                  <div className="absolute left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1.5 z-50 text-xs">
                    <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Practice Base Currency
                    </div>
                    {AVAILABLE_CURRENCIES.map(curr => (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => {
                          setBaseCurrency(curr.code as Currency);
                          setShowCurrencyMenu(false);
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-slate-50 ${
                          baseCurrency === curr.code ? 'font-semibold text-emerald-800 bg-emerald-50/50' : 'text-slate-700'
                        }`}
                      >
                        <span>{curr.code} ({curr.symbol})</span>
                        <span className="text-[11px] text-slate-400">{curr.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Zone 2: Concise navigation links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600">
            <button
              onClick={() => onNavigate('landing')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'landing' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Overview
            </button>

            {/* Owner links visible if logged in */}
            {currentUser && (
              <>
                <button
                  onClick={() => onNavigate('owner-invoices')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                    currentView.startsWith('owner-invoices') ? 'text-slate-900 font-semibold' : ''
                  }`}
                >
                  Invoices
                </button>
                <button
                  onClick={() => onNavigate('owner-ledger')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                    currentView === 'owner-ledger' ? 'text-slate-900 font-semibold' : ''
                  }`}
                >
                  Ledger
                </button>
                <button
                  onClick={() => onNavigate('owner-queue')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    currentView === 'owner-queue' ? 'text-slate-900 font-semibold' : ''
                  }`}
                >
                  Approvals
                  {totalPending > 0 && isOwner && (
                    <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-xs font-mono font-semibold rounded">
                      {totalPending}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => onNavigate('owner-reports')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                    currentView === 'owner-reports' ? 'text-slate-900 font-semibold' : ''
                  }`}
                >
                  Cash Reports
                </button>
                <button
                  onClick={() => onNavigate('owner-exports')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                    currentView === 'owner-exports' ? 'text-slate-900 font-semibold' : ''
                  }`}
                >
                  Exports
                </button>
                <button
                  onClick={() => onNavigate('customer-portal')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                    currentView === 'customer-portal' ? 'text-slate-900 font-semibold' : ''
                  }`}
                >
                  Client Portal
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: 1 primary action / Authenticated Persona Switcher */}
          <div className="flex items-center gap-3 shrink-0">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200"
                >
                  <div className="flex flex-col items-start text-left">
                    <span className="font-semibold text-slate-900 leading-tight">
                      {currentUser.name}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono leading-tight">
                      {isOwner ? 'Authorized Owner' : currentUser.role === 'customer' ? 'Client' : 'Staff'}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50">
                      <p className="text-slate-500 text-[11px]">Signed in as:</p>
                      <p className="font-semibold text-slate-900 text-sm truncate">{currentUser.email}</p>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                        {isOwner ? (
                          <span className="text-emerald-700 flex items-center gap-1 font-medium">
                            <ShieldCheck className="w-3.5 h-3.5" /> Owner Authorization Verified
                          </span>
                        ) : (
                          <span className="text-slate-500 font-medium">
                            Role: {currentUser.role === 'customer' ? 'Client Account' : 'Staff Member'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Switch Active Persona
                    </div>

                    {registeredUsers.map(u => (
                      <button
                        key={u.id}
                        onClick={() => {
                          switchUser(u.id);
                          setShowUserMenu(false);
                        }}
                        className={`w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between ${
                          currentUser.id === u.id ? 'bg-slate-50 font-medium text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        <div>
                          <div className="text-slate-800 font-medium">{u.name}</div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1">
                            <span>{u.role === 'owner' ? 'Configured Owner' : u.role === 'customer' ? 'Business Client' : 'Staff'}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[130px]">{u.firmName}</span>
                          </div>
                        </div>
                        {currentUser.id === u.id && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </button>
                    ))}

                    <div className="border-t border-slate-100 mt-1 pt-1 space-y-0.5">
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          setAuthModalMode('register');
                          setShowAuthModal(true);
                        }}
                        className="w-full px-3 py-1.5 text-left text-emerald-800 hover:bg-emerald-50 flex items-center gap-2 font-medium"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> + Create New Account
                      </button>
                      <button
                        onClick={() => {
                          signOut();
                          setShowUserMenu(false);
                          onNavigate('landing');
                        }}
                        className="w-full px-3 py-1.5 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAuthModalMode('signin');
                    setShowAuthModal(true);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthModalMode('register');
                    setShowAuthModal(true);
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Create Account
                </button>
              </div>
            )}

            {/* Quick Create Account Button when signed in */}
            {currentUser && (
              <button
                onClick={() => {
                  setAuthModalMode('register');
                  setShowAuthModal(true);
                }}
                className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 items-center gap-1.5"
                title="Create a personal or business account"
              >
                <UserPlus className="w-3.5 h-3.5 text-slate-500" />
                <span>New Account</span>
              </button>
            )}

            {/* Primary Action Button */}
            {isOwner && (
              <button
                onClick={() => onNavigate('owner-invoices-new')}
                className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                + New Invoice
              </button>
            )}
          </div>
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authModalMode}
        onSuccess={() => {
          onNavigate('owner-overview');
        }}
      />
    </header>
  );
};
