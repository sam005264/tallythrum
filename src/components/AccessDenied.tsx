import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { Lock, ShieldAlert, ArrowRight, UserCheck } from 'lucide-react';

interface AccessDeniedProps {
  onNavigate: (view: string) => void;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({ onNavigate }) => {
  const { currentUser, configuredOwnerEmail, setConfiguredOwnerEmail, switchUser } = useFinance();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
          <ShieldAlert className="w-6 h-6" />
        </div>

        <h2 className="text-xl font-bold text-slate-900 mb-2">
          Access Denied — Owner Authorization Required
        </h2>

        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          The Tallythrum Finance Operations workspace is private to the firm’s explicitly configured owner account. Regular customer or staff accounts are strictly prohibited from viewing internal ledger records, approving proposals, or altering accounting positions.
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-left mb-6 text-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span>Current Signed-in Account:</span>
            <span className="font-mono text-slate-700 font-medium truncate max-w-[180px]">
              {currentUser?.email || 'Unauthenticated'}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-500">
            <span>Authorized Owner Email:</span>
            <span className="font-mono text-emerald-800 font-semibold truncate max-w-[180px]">
              {configuredOwnerEmail}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-500">
            <span>Status:</span>
            <span className="font-medium text-rose-600">Restricted / Unauthorized</span>
          </div>
        </div>

        <div className="space-y-3">
          {currentUser && !currentUser.email.toLowerCase().includes(configuredOwnerEmail.toLowerCase()) && (
            <button
              onClick={() => {
                // Authorize this user's email as the configured owner!
                setConfiguredOwnerEmail(currentUser.email);
                // Also update user's role to owner if staff
                currentUser.role = 'owner';
                onNavigate('owner-overview');
              }}
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <UserCheck className="w-4 h-4" />
              Authorize {currentUser.email} as Practice Owner
            </button>
          )}

          <button
            onClick={() => {
              // Switch to default configured owner account
              switchUser('user-owner-1');
              onNavigate('owner-overview');
            }}
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            Switch to Configured Owner ({configuredOwnerEmail})
          </button>

          <button
            onClick={() => onNavigate('customer-portal')}
            className="w-full py-2.5 px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Go to Customer Portal <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onNavigate('landing')}
            className="w-full py-2 px-4 text-slate-500 hover:text-slate-800 text-xs font-medium transition-colors"
          >
            Return to Introduction Site
          </button>
        </div>
      </div>
    </div>
  );
};
