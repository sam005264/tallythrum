import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatDateTime } from '../../utils/formatters';
import {
  Mail,
  ShieldCheck,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Server,
  Key,
  Send,
  Clock,
} from 'lucide-react';

export const OutboundEmailSettings: React.FC = () => {
  const { emailConfig, updateEmailConfig, isOwner, currentUser, invoices } = useFinance();

  const [senderName, setSenderName] = useState(emailConfig.senderName);
  const [senderEmail, setSenderEmail] = useState(emailConfig.senderEmail);
  const [smtpHost, setSmtpHost] = useState(emailConfig.smtpHost);
  const [smtpPort, setSmtpPort] = useState(emailConfig.smtpPort);
  const [authorizedConsent, setAuthorizedConsent] = useState(emailConfig.isAuthorizedByOwner);
  const [authSignature, setAuthSignature] = useState(emailConfig.authSignature || currentUser?.name || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Aggregate all reminders across invoices
  const allReminders = invoices.flatMap(inv => inv.reminders);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;

    updateEmailConfig({
      senderName: senderName.trim(),
      senderEmail: senderEmail.trim(),
      smtpHost: smtpHost.trim(),
      smtpPort: Number(smtpPort),
      isAuthorizedByOwner: authorizedConsent,
      authorizedAt: authorizedConsent ? new Date().toISOString() : undefined,
      authSignature: authSignature.trim(),
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleRevoke = () => {
    if (!isOwner) return;
    setAuthorizedConsent(false);
    updateEmailConfig({
      isAuthorizedByOwner: false,
      authorizedAt: undefined,
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Payment Reminder & Outbound Email Configuration
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Owner authorization prerequisite for dispatching client payment reminders.
        </p>
      </div>

      {/* Prerequisite Status Banner */}
      {emailConfig.isConfigured && emailConfig.isAuthorizedByOwner ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <Unlock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                Outbound Reminder Dispatcher Authorized & Active
              </h2>
              <p className="text-xs text-emerald-800 mt-0.5">
                Authorized by <span className="font-semibold">{emailConfig.authSignature}</span> on {formatDateTime(emailConfig.authorizedAt)}. Reminders can now be scheduled from any active invoice.
              </p>
            </div>
          </div>

          <button
            onClick={handleRevoke}
            className="px-3.5 py-1.5 border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            Revoke Sending Access
          </button>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
              Prerequisite Gate: Reminders Locked
            </h2>
            <p className="text-xs text-amber-800 mt-1 leading-relaxed">
              Payment reminders are strictly not available until the owner provides approved outbound-email sending access. In accordance with Tallythrum product rules, no reminders can be dispatched or scheduled until this configuration is verified and signed below.
            </p>
          </div>
        </div>
      )}

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Email dispatcher settings updated and authorized by owner.</span>
        </div>
      )}

      {/* Configuration Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
        <div className="border-b border-slate-200 pb-4 mb-6">
          <h2 className="text-sm font-bold text-slate-900">
            Verified Sender & SMTP Gateway Settings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure the verified company mailbox that clients will see when receiving payment notices.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sender Organization Name *
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
              />
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Displayed as email sender in client mail clients
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Verified Sender Email Address *
              </label>
              <input
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
              />
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Must be an approved domain mailbox (e.g. billing@oasisadvisory.ng)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Outbound SMTP / Relay Host *
              </label>
              <input
                type="text"
                required
                value={smtpHost}
                onChange={(e) => setSmtpHost(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                SMTP Port *
              </label>
              <input
                type="number"
                required
                value={smtpPort}
                onChange={(e) => setSmtpPort(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
              />
            </div>
          </div>

          {/* Owner Authorization Agreement */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-800" /> Owner Authorization Protocol
            </h3>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={authorizedConsent}
                onChange={(e) => setAuthorizedConsent(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-emerald-800 focus:ring-emerald-800 h-4 w-4"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                I hereby certify as the designated firm owner that I authorize Tallythrum to dispatch outbound payment reminder communications to client email contacts. I confirm that sending credentials have been verified and comply with Nigerian commercial billing standards.
              </span>
            </label>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Owner Signature / Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Samuel Arinde"
                value={authSignature}
                onChange={(e) => setAuthSignature(e.target.value)}
                className="w-full sm:w-80 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-serif"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={!isOwner}
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" /> Save & Authorize Sending Access
            </button>
          </div>
        </form>
      </div>

      {/* Dispatched Reminders Audit Trail */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              Reminder Dispatch Log
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {allReminders.length} reminder{allReminders.length === 1 ? '' : 's'} recorded
          </span>
        </div>

        {allReminders.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No reminders have been dispatched yet. After authorizing sending access, open any unpaid invoice in the Invoice Workspace to schedule a reminder.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {allReminders.map(rem => (
              <div key={rem.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      {rem.invoiceNumber}
                    </span>
                    <span className="font-semibold text-slate-700 capitalize">
                      {rem.templateType.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    To: <span className="font-mono">{rem.recipientEmail}</span> · {formatDateTime(rem.sentAt)}
                  </div>
                  {rem.customNote && (
                    <div className="text-[11px] text-slate-600 mt-1 italic">
                      "{rem.customNote}"
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-mono font-semibold rounded">
                    {rem.deliveryStatus}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                    {rem.log}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
