import React from 'react';
import { Plus, SearchX } from 'lucide-react';

export default function EmptyState({ hasFilters, onResetFilters, onOpenSubmit }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        <SearchX className="h-6 w-6" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-white">
        {hasFilters ? 'No matching referral codes' : 'No referral codes yet'}
      </h3>

      <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        {hasFilters
          ? 'Try a different keyword or clear your category filter to browse all community deals.'
          : 'Be the first to share a working referral code or invite link with the community.'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="h-10 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            Reset filters
          </button>
        )}

        <button
          type="button"
          onClick={onOpenSubmit}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          <span>Submit a Code</span>
        </button>
      </div>
    </div>
  );
}