import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Transaction, TransactionType, Currency } from '../../types/finance';
import { AVAILABLE_CURRENCIES } from '../../data/initialData';
import { Clock, X, AlertCircle, Building2, Tag, Calendar, FileText, DollarSign, CheckCircle2, Globe } from 'lucide-react';

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (newTxn: Transaction) => void;
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { addPendingTransaction, transactions, baseCurrency } = useFinance();

  // Primary fields explicitly specified: Date, Description, Category, Amount
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Client Advisory Fees');
  const [amount, setAmount] = useState<number | ''>(5000);

  // Supporting operational fields
  const [type, setType] = useState<TransactionType>('inflow');
  const [account, setAccount] = useState('JPMorgan Chase Operating •••2010');
  const [reference, setReference] = useState(`TXN-2026-${transactions.length + 115}`);
  const [currency, setCurrency] = useState<Currency>(baseCurrency || 'USD');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = typeof amount === 'number' ? amount : Number(amount);
    if (!description.trim() || !finalAmount || !date) return;

    const finalCategory = isCustomCategory && customCategory.trim() 
      ? customCategory.trim() 
      : category;

    // RULE: Ensure submissions default to 'pending_approval' status in the global state,
    // ensuring they appear in the Approval Queue rather than the active ledger.
    const createdTxn = addPendingTransaction({
      date,
      description: description.trim(),
      category: finalCategory,
      amount: finalAmount,
      type,
      currency,
      account,
      reference: reference.trim() || `TXN-2026-${Date.now()}`,
    });

    if (onSuccess) {
      onSuccess(createdTxn);
    }

    // Reset and close
    setDescription('');
    setCustomCategory('');
    setIsCustomCategory(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-xl relative animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Record New Transaction
              </h2>
              <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-mono font-bold rounded">
                Status: pending_approval
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Input new transaction details. Submissions route directly to the Approval Queue.
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audit Queue Governance Notice */}
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2.5">
          <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Approval Queue Routing:</span> All new transaction submissions default to <span className="font-mono font-semibold">pending_approval</span> status in global state. This record will appear in the <strong>Approval Queue</strong> for owner sign-off rather than the active ledger.
          </div>
        </div>

        {/* Form with required Date, Description, Category, Amount */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1: Date & Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Transaction Direction *
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const newT = e.target.value as TransactionType;
                  setType(newT);
                  if (newT === 'inflow') {
                    setCategory('Client Advisory Fees');
                  } else {
                    setCategory('Consultant & Subcontractors');
                  }
                }}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
              >
                <option value="inflow">Inflow (Client Settlement / Cash Arrived)</option>
                <option value="outflow">Outflow (Disbursement / Firm Expense)</option>
              </select>
            </div>
          </div>

          {/* Row 2: Description */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
              <FileText className="w-3 h-3 text-slate-400" />
              Description *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Q4 Strategy Engagement Milestone - Kora Health Retainer"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
            />
          </div>

          {/* Row 3: Category & Amount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-slate-400" />
                  Category *
                </label>
                <button
                  type="button"
                  onClick={() => setIsCustomCategory(!isCustomCategory)}
                  className="text-[10px] text-emerald-800 hover:underline"
                >
                  {isCustomCategory ? 'Use Presets' : 'Custom +'}
                </button>
              </div>

              {isCustomCategory ? (
                <input
                  type="text"
                  required
                  placeholder="Type custom category..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                />
              ) : (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
                >
                  {type === 'inflow' ? (
                    <>
                      <option value="Client Advisory Fees">Client Advisory Fees</option>
                      <option value="Retainer Retentions">Retainer Retentions</option>
                      <option value="Client Expense Reimbursements">Client Expense Reimbursements</option>
                      <option value="Workshop & Training Receipts">Workshop & Training Receipts</option>
                      <option value="Other Inflow">Other Operating Inflow</option>
                    </>
                  ) : (
                    <>
                      <option value="Consultant & Subcontractors">Consultant & Subcontractors</option>
                      <option value="Statutory & Regulatory (CAC, Tax)">Statutory & Regulatory (CAC, Tax)</option>
                      <option value="Office & Technology (Internet, Cloud)">Office & Technology (Internet, Cloud)</option>
                      <option value="Workshops & Client Hospitality">Workshops & Hospitality</option>
                      <option value="Professional Licenses & Audit">Professional Licenses & Audit</option>
                      <option value="Other Operating Expense">Other Operating Expense</option>
                    </>
                  )}
                </select>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-slate-400" />
                  Amount *
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="text-[11px] font-mono font-semibold text-emerald-800 bg-slate-100 rounded px-1.5 py-0.5 border border-slate-200"
                >
                  {AVAILABLE_CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                required
                min={1}
                step="any"
                placeholder="e.g. 5000"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono tabular-nums"
              />
            </div>
          </div>

          {/* Row 4: Account & Reference */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                <Building2 className="w-3 h-3 text-slate-400" />
                Operating Account
              </label>
              <select
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800"
              >
                <option value="JPMorgan Chase Operating •••2010">JPMorgan Chase Operating (USD) •••2010</option>
                <option value="Barclays UK Commercial •••9210">Barclays UK Commercial (GBP) •••9210</option>
                <option value="Deutsche Bank Europe •••8801">Deutsche Bank Europe (EUR) •••8801</option>
                <option value="DBS Bank Singapore •••5112">DBS Bank Singapore (SGD) •••5112</option>
                <option value="Zenith Bank Corporate •••4921">Zenith Bank Corporate (NGN) •••4921</option>
                <option value="GTBank Treasury Reserve •••8812">GTBank Treasury Reserve (NGN) •••8812</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reference Code
              </label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-800 font-mono"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Clock className="w-3.5 h-3.5" /> Submit to Approval Queue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
