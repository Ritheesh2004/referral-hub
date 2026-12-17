import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { CATEGORIES, sanitizeUrl } from '../lib/utils';

const INITIAL_FORM = {
  app_name: '',
  category: 'Finance',
  code: '',
  referral_url: '',
  reward_headline: '',
  notes: '',
  website_hp: '',
};

export default function SubmitModal({ isOpen, onClose, onSubmit, existingReferrals }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.website_hp.trim()) {
      setForm(INITIAL_FORM);
      onClose();
      return;
    }

    const appName = form.app_name.trim();
    const code = form.code.trim();
    const rewardHeadline = form.reward_headline.trim();
    const notes = form.notes.trim();

    if (!appName) {
      setError('App or brand name is required.');
      return;
    }

    if (!code && !form.referral_url.trim()) {
      setError('Provide at least a referral code or a referral link.');
      return;
    }

    if (!rewardHeadline) {
      setError('Reward description is required.');
      return;
    }

    if (rewardHeadline.length > 120) {
      setError('Reward description must be 120 characters or fewer.');
      return;
    }

    const { url: sanitizedUrl, error: urlError } = sanitizeUrl(form.referral_url);
    if (urlError) {
      setError(urlError);
      return;
    }

    const isDuplicate = existingReferrals.some((item) => {
      const sameApp = item.app_name.trim().toLowerCase() === appName.toLowerCase();
      if (!sameApp) return false;
      if (code && item.code && item.code.trim().toLowerCase() === code.toLowerCase()) {
        return true;
      }
      if (
        !code &&
        sanitizedUrl &&
        item.referral_url &&
        item.referral_url.trim().toLowerCase() === sanitizedUrl.toLowerCase()
      ) {
        return true;
      }
      return false;
    });

    if (isDuplicate) {
      setError('This referral code or link has already been submitted for this app.');
      return;
    }

    setSubmitting(true);
    const result = await onSubmit({
      app_name: appName,
      category: form.category,
      code: code || null,
      referral_url: sanitizedUrl,
      reward_headline: rewardHeadline,
      notes: notes || null,
    });
    setSubmitting(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setForm(INITIAL_FORM);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl animate-scale-in dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="submit-modal-title"
              className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white"
            >
              Submit a Referral Code
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Share a working code or invite link. It appears live immediately.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="website_hp">Leave this field empty</label>
            <input
              id="website_hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website_hp}
              onChange={handleChange('website_hp')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                App / Brand Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={form.app_name}
                onChange={handleChange('app_name')}
                placeholder="e.g., Wise, Uber Eats"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={handleChange('category')}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Referral Code
              </label>
              <input
                type="text"
                maxLength={64}
                value={form.code}
                onChange={handleChange('code')}
                placeholder="e.g., SAVE20"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 font-mono text-sm text-zinc-900 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Referral Link
              </label>
              <input
                type="text"
                maxLength={500}
                value={form.referral_url}
                onChange={handleChange('referral_url')}
                placeholder="https://example.com/r/you"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>
          <p className="-mt-2 text-[11px] text-zinc-400 dark:text-zinc-500">
            Provide at least a referral code or a referral link (or both).
          </p>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Reward Description <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-mono ${
                  form.reward_headline.length > 105
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-zinc-400'
                }`}
              >
                {form.reward_headline.length}/120
              </span>
            </div>
            <input
              type="text"
              required
              maxLength={120}
              value={form.reward_headline}
              onChange={handleChange('reward_headline')}
              placeholder="e.g., Get $20 off your first order of $25+"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Terms / Notes <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={form.notes}
              onChange={handleChange('notes')}
              placeholder="Minimum spend, region eligibility, or redemption steps..."
              className="w-full resize-none rounded-xl border border-zinc-200 bg-white p-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? 'Publishing...' : 'Publish Code'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}