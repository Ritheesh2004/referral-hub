export const CATEGORIES = [
  'Finance',
  'Shopping',
  'Food Delivery',
  'Travel',
  'Tech',
  'Crypto',
  'Other',
];

export const CATEGORY_STYLES = {
  Finance:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  Shopping:
    'bg-pink-50 text-pink-700 ring-pink-600/20 dark:bg-pink-500/10 dark:text-pink-300 dark:ring-pink-400/20',
  'Food Delivery':
    'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/20',
  Travel:
    'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20',
  Tech:
    'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20',
  Crypto:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20',
  Other:
    'bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
};

/**
 * Sanitizes and validates an external referral URL.
 * Blocks javascript:, data:, and other unsafe protocols.
 */
export function sanitizeUrl(rawInput) {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return { url: null, error: null };

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return { url: null, error: 'Unsupported or unsafe URL protocol.' };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { url: null, error: 'URL must start with http:// or https://.' };
    }
    if (!parsed.hostname.includes('.')) {
      return { url: null, error: 'Please enter a valid domain name.' };
    }
    return { url: parsed.toString(), error: null };
  } catch {
    return { url: null, error: 'Please enter a valid referral URL.' };
  }
}

/**
 * Copies text to clipboard with an older-browser fallback.
 */
export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return ok;
}

/**
 * Formats ISO timestamps into concise relative strings (e.g. "2h ago").
 */
export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

/**
 * Reads/writes local user votes so each browser can vote once per card.
 */
const VOTES_STORAGE_KEY = 'refdrop_user_votes_v1';

export function getStoredVotes() {
  try {
    return JSON.parse(localStorage.getItem(VOTES_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveStoredVote(referralId, type) {
  const current = getStoredVotes();
  const updated = {
    ...current,
    [referralId]: { ...(current[referralId] || {}), [type]: true },
  };
  localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

/**
 * Fallback sample data used only when Supabase env variables are not set yet.
 */
export const DEMO_REFERRALS = [
  {
    id: 'demo-1',
    app_name: 'Wise',
    category: 'Finance',
    code: 'WISEFREE500',
    referral_url: 'https://wise.com',
    reward_headline: 'Fee-free international transfer up to $500',
    notes: 'Valid for new accounts on your first cross-currency transfer.',
    worked_count: 18,
    expired_count: 0,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 'demo-2',
    app_name: 'Uber Eats',
    category: 'Food Delivery',
    code: 'EATS20NEW',
    referral_url: 'https://www.ubereats.com',
    reward_headline: 'Get $20 off your first order of $25+',
    notes: 'Applies automatically at checkout in supported cities.',
    worked_count: 14,
    expired_count: 1,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
  },
  {
    id: 'demo-3',
    app_name: 'Airbnb',
    category: 'Travel',
    code: null,
    referral_url: 'https://www.airbnb.com',
    reward_headline: 'Save $40 on your first qualifying stay',
    notes: 'Minimum booking of $150 before taxes and fees.',
    worked_count: 9,
    expired_count: 0,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: 'demo-4',
    app_name: 'Notion',
    category: 'Tech',
    code: 'NOTIONPLUS10',
    referral_url: 'https://www.notion.so',
    reward_headline: 'Get $10 credit toward a Plus workspace plan',
    notes: 'Credits apply to monthly or annual workspace upgrades.',
    worked_count: 22,
    expired_count: 0,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
];