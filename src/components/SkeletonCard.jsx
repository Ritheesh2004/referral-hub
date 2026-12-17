import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/60">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="h-4 w-28 rounded-md bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-16 rounded-md bg-zinc-100 dark:bg-zinc-800/70" />
        </div>
        <div className="h-5 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <div className="mt-4 space-y-2">
        <div className="h-4 w-full rounded-md bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-4 w-3/4 rounded-md bg-zinc-100 dark:bg-zinc-800/70" />
      </div>

      <div className="mt-5 h-12 w-full rounded-xl bg-zinc-100 dark:bg-zinc-800/80" />

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <div className="h-7 w-24 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        <div className="h-7 w-20 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
      </div>
    </div>
  );
}