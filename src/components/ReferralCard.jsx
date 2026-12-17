import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Flag,
  ThumbsUp,
} from 'lucide-react';
import {
  CATEGORY_STYLES,
  copyToClipboard,
  formatRelativeTime,
} from '../lib/utils';

export default function ReferralCard({
  referral,
  userVotes,
  onVote,
  onCopied,
}) {
  const [copied, setCopied] = useState(false);
  const [votingType, setVotingType] = useState(null);

  const hasWorkedVoted = Boolean(userVotes?.worked);
  const hasExpiredVoted = Boolean(userVotes?.expired);
  const maybeExpired =
    referral.expired_count >= 3 && referral.expired_count > referral.worked_count;

  const copyValue = referral.code || referral.referral_url;
  const badgeStyle = CATEGORY_STYLES[referral.category] || CATEGORY_STYLES.Other;

  const handleCopy = async () => {
    if (!copyValue) return;
    try {
      await copyToClipboard(copyValue);
      setCopied(true);
      onCopied(referral.code ? 'Code copied!' : 'Link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onCopied('Could not copy automatically.', 'error');
    }
  };

  const handleVoteClick = async (type) => {
    if (votingType) return;
    if (type === 'worked' && hasWorkedVoted) return;
    if (type === 'expired' && hasExpiredVoted) return;

    setVotingType(type);
    await onVote(referral.id, type);
    setVotingType(null);
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/90 dark:bg-zinc-900/75 dark:hover:border-zinc-700 dark:hover:shadow-black/30">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-white">
              {referral.app_name}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
              Added {formatRelativeTime(referral.created_at)}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${badgeStyle}`}
          >
            {referral.category}
          </span>
        </div>

        <p className="mt-3 text-sm font-medium leading-snug text-zinc-800 dark:text-zinc-200">
          {referral.reward_headline}
        </p>

        {referral.notes && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {referral.notes}
          </p>
        )}

        {maybeExpired && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Flagged as possibly expired</span>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/90 p-2 pl-3 dark:border-zinc-700 dark:bg-zinc-950/70">
          <code className="truncate font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {referral.code || referral.referral_url.replace(/^https?:\/\//i, '')}
          </code>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition active:scale-95 ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{referral.code ? 'Copy Code' : 'Copy Link'}</span>
              </>
            )}
          </button>
        </div>

        {referral.referral_url && (
          <a
            href={referral.referral_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <span>Open Referral Link</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        <div className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          <button
            type="button"
            disabled={hasWorkedVoted || votingType === 'worked'}
            onClick={() => handleVoteClick('worked')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
              hasWorkedVoted
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            <span>Worked</span>
            <span className="ml-0.5 rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] dark:bg-zinc-800">
              {referral.worked_count}
            </span>
          </button>

          <button
            type="button"
            disabled={hasExpiredVoted || votingType === 'expired'}
            onClick={() => handleVoteClick('expired')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
              hasExpiredVoted
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                : 'text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Expired</span>
            {referral.expired_count > 0 && (
              <span className="font-mono text-[11px]">({referral.expired_count})</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}