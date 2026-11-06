import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Currency } from '../types/finance';
import { AVAILABLE_CURRENCIES } from '../data/initialData';
import {
  User,
  Building2,
  ShieldCheck,
  CheckCircle2,
  X,
  Mail,
  ArrowRight,
  Sparkles,
  Lock,
  Globe,
  Briefcase,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'register';
  initialRole?: 'owner' | 'customer' | 'staff';
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'register',
  initialRole = 'owner',
  onSuccess,
}) => {
  const { registerAccount, signIn, configuredOwnerEmail, setConfiguredOwnerEmail, baseCurrency } = useFinance();

  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  
  // Registration form fields
  const [accountType, setAccountType] = useState<'personal' | 'business'>('business');
  const [role, setRole] = useState<'owner' | 'customer' | 'staff'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [firmName, setFirmName] = useState('');
  const [country, setCountry] = useState('United States');
  const [currency, setCurrency] = useState<Currency>(baseCurrency || 'USD');
  const [isOwnerClaim, setIsOwnerClaim] = useState(true);
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'signin') {
      signIn(cleanEmail, fullName.trim() || undefined, role);
      setSuccessMsg(`Welcome back, ${cleanEmail}!`);
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 700);
      return;
    }

    // Mode is 'register'
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name or lead contact.');
      return;
    }

    if (accountType === 'business' && !firmName.trim()) {
      setErrorMsg('Please enter your company or firm name.');
      return;
    }

    const assignedFirm = accountType === 'business' 
      ? firmName.trim() 
      : (firmName.trim() || `${fullName.trim()} Advisory`);

    registerAccount({
      email: cleanEmail,
      name: fullName.trim(),
      firmName: assignedFirm,
      role: role,
      accountType: accountType,
      country: country,
      practiceBaseCurrency: currency,
      clientOrganization: role === 'customer' ? assignedFirm : undefined,
    });

    setSuccessMsg(`Account created successfully as ${role === 'owner' ? 'Practice Owner' : role === 'customer' ? 'Business Client' : 'Staff Member'}!`);
    setTimeout(() => {
      onClose();
      if (onSuccess) onSuccess();
    }, 800);
  };

  const handleQuickOwnerClaim = () => {
    // Quick one-click configuration to authorize current email as the owner
    if (email.trim()) {
      setConfiguredOwnerEmail(email.trim().toLowerCase());
      setSuccessMsg(`Authorized ${email.trim()} as the practice owner!`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-7 rounded-md bg-emerald-800 text-white flex items-center justify-center font-serif font-bold text-sm">
              T
            </span>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-800">
              Tallythrum Global Access
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            {mode === 'register' ? 'Create Your Account' : 'Sign in to Tallythrum'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {mode === 'register'
              ? 'Join as an independent practice principal, corporate business client, or associate.'
              : 'Access your private workspace, review financial proposals, or settle client invoices.'}
          </p>
        </div>

        {/* Tab Switcher: Register vs Sign In */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Create New Account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              mode === 'signin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Existing Sign In
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              {/* Account Persona Selector: Personal vs Business */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAccountType('business')}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      accountType === 'business'
                        ? 'border-emerald-700 bg-emerald-50/40 ring-1 ring-emerald-700'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <Building2 className={`w-4 h-4 mt-0.5 shrink-0 ${accountType === 'business' ? 'text-emerald-800' : 'text-slate-400'}`} />
                    <div>
                      <div className="text-xs font-bold text-slate-900">Business / Firm</div>
                      <div className="text-[11px] text-slate-500">Practice, Agency, or Corporate</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAccountType('personal')}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      accountType === 'personal'
                        ? 'border-emerald-700 bg-emerald-50/40 ring-1 ring-emerald-700'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <User className={`w-4 h-4 mt-0.5 shrink-0 ${accountType === 'personal' ? 'text-emerald-800' : 'text-slate-400'}`} />
                    <div>
                      <div className="text-xs font-bold text-slate-900">Individual / Person</div>
                      <div className="text-[11px] text-slate-500">Solo Advisor, Consultant, Client</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Platform Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`py-2 px-2.5 rounded-lg border text-center transition-all ${
                      role === 'owner'
                        ? 'border-emerald-700 bg-emerald-800 text-white font-semibold shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs">Practice Owner</div>
                    <div className={`text-[10px] mt-0.5 ${role === 'owner' ? 'text-emerald-200' : 'text-slate-400'}`}>Full Sovereignty</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`py-2 px-2.5 rounded-lg border text-center transition-all ${
                      role === 'customer'
                        ? 'border-blue-700 bg-blue-800 text-white font-semibold shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs">Client Account</div>
                    <div className={`text-[10px] mt-0.5 ${role === 'customer' ? 'text-blue-200' : 'text-slate-400'}`}>Invoices & Wires</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('staff')}
                    className={`py-2 px-2.5 rounded-lg border text-center transition-all ${
                      role === 'staff'
                        ? 'border-slate-700 bg-slate-800 text-white font-semibold shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs">Staff Associate</div>
                    <div className={`text-[10px] mt-0.5 ${role === 'staff' ? 'text-slate-300' : 'text-slate-400'}`}>Proposal Submitter</div>
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {accountType === 'business' ? 'Contact / Principal Name *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Samuel Arinde or Dr. Chioma Eze"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              {/* Company / Business Name */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {accountType === 'business' ? 'Company / Firm Name *' : 'Practice or Brand Name'}
                </label>
                <input
                  type="text"
                  required={accountType === 'business'}
                  placeholder={accountType === 'business' ? 'e.g. Oasis Global Advisory Ltd or Kora Health Inc.' : 'e.g. Independent Advisory Practice'}
                  value={firmName}
                  onChange={(e) => setFirmName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              </div>

              {/* Country & Base Currency */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Country / Headquarters
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                  >
                    <option value="United States">United States (USD)</option>
                    <option value="United Kingdom">United Kingdom (GBP)</option>
                    <option value="European Union">European Union (EUR)</option>
                    <option value="Nigeria">Nigeria (NGN)</option>
                    <option value="Singapore">Singapore (SGD)</option>
                    <option value="United Arab Emirates">UAE (AED)</option>
                    <option value="Switzerland">Switzerland (CHF)</option>
                    <option value="Canada">Canada (CAD)</option>
                    <option value="Australia">Australia (AUD)</option>
                    <option value="South Africa">South Africa (ZAR)</option>
                    <option value="Global">Other / Worldwide</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Operating Base Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
                  >
                    {AVAILABLE_CURRENCIES.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Email Address */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="e.g. samuelarinde14@gmail.com or finance@client.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
              />
            </div>
            {mode === 'register' && role === 'owner' && (
              <p className="text-[11px] text-emerald-800 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                This email will be authorized as the Sovereign Owner with full approval rights.
              </p>
            )}
          </div>

          {mode === 'signin' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Sign in As:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('owner')}
                  className={`py-2 px-2 rounded-lg border text-xs font-medium transition-all ${
                    role === 'owner' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Owner Workspace
                </button>
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`py-2 px-2 rounded-lg border text-xs font-medium transition-all ${
                    role === 'customer' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Client Portal
                </button>
                <button
                  type="button"
                  onClick={() => setRole('staff')}
                  className={`py-2 px-2 rounded-lg border text-xs font-medium transition-all ${
                    role === 'staff' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Staff Associate
                </button>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              {mode === 'register' ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  Create {accountType === 'business' ? 'Business' : 'Personal'} Account
                </>
              ) : (
                <>
                  <ArrowRight className="w-4 h-4" />
                  Sign In to Workspace
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer Note */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>Configured Practice Owner:</span>
          <span className="font-mono text-emerald-900 font-semibold truncate max-w-[200px]">
            {configuredOwnerEmail}
          </span>
        </div>
      </div>
    </div>
  );
};
