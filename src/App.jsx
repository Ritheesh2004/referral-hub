import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Database } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  DEMO_REFERRALS,
  getStoredVotes,
  saveStoredVote,
} from './lib/utils';
import Navbar from './components/Navbar';
import SearchFilterBar from './components/SearchFilterBar';
import ReferralCard from './components/ReferralCard';
import SkeletonCard from './components/SkeletonCard';
import EmptyState from './components/EmptyState';
import SubmitModal from './components/SubmitModal';
import ToastContainer from './components/ToastContainer';

export default function App() {
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [userVotes, setUserVotes] = useState(() => getStoredVotes());
  const [toasts, setToasts] = useState([]);
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  const pushToast = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const handleToggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    localStorage.setItem('refdrop_theme', nextDark ? 'dark' : 'light');
  };

  useEffect(() => {
    let active = true;

    async function fetchReferrals() {
      setLoading(true);

      if (!isSupabaseConfigured) {
        setTimeout(() => {
          if (active) {
            setReferrals(DEMO_REFERRALS);
            setLoading(false);
          }
        }, 350);
        return;
      }

      const { data, error } = await supabase
        .from('referrals')
        .select('*')
        .order('created_at', { ascending: false });

      if (!active) return;

      if (error) {
        pushToast('Failed to load referral codes.', 'error');
      } else {
        setReferrals(data || []);
      }
      setLoading(false);
    }

    fetchReferrals();

    if (!isSupabaseConfigured) return () => { active = false; };

    const channel = supabase
      .channel('public-referrals-feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'referrals' },
        (payload) => {
          setReferrals((prev) => {
            if (prev.some((item) => item.id === payload.new.id)) return prev;
            return [payload.new, ...prev];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [pushToast]);
 const handleSubmitReferral = async (payload) => {
    if (!isSupabaseConfigured) {
      const localItem = {
        ...payload,
        id: `demo-${Date.now()}`,
        worked_count: 0,
        expired_count: 0,
        approved: false,
        created_at: new Date().toISOString(),
      };
      setReferrals((prev) => [localItem, ...prev]);
      pushToast('Submitted! Open /admin (password: admin123) to approve.');
      return { error: null };
    }

    // Do not chain .select() because RLS hides unapproved rows from public SELECT
    const { error } = await supabase.from('referrals').insert([payload]);

    if (error) {
      if (error.code === '23505') {
        return { error: 'That referral code already exists for this app.' };
      }
      return { error: error.message || 'Unable to submit code. Please try again.' };
    }

    pushToast('Submitted for review! It will appear once approved.');
    return { error: null };
  };

  const handleVote = async (referralId, type) => {
    const countKey = type === 'worked' ? 'worked_count' : 'expired_count';
    const rpcName = type === 'worked' ? 'increment_worked' : 'increment_expired';

    setReferrals((prev) =>
      prev.map((item) =>
        item.id === referralId
          ? { ...item, [countKey]: item[countKey] + 1 }
          : item
      )
    );
    setUserVotes(saveStoredVote(referralId, type));

    if (!isSupabaseConfigured) {
      pushToast(type === 'worked' ? 'Thanks for verifying!' : 'Flagged as expired.');
      return;
    }

    const { data: updatedCount, error } = await supabase.rpc(rpcName, {
      referral_id: referralId,
    });

    if (error) {
      setReferrals((prev) =>
        prev.map((item) =>
          item.id === referralId
            ? { ...item, [countKey]: Math.max(0, item[countKey] - 1) }
            : item
        )
      );
      pushToast('Could not record vote.', 'error');
      return;
    }

    if (typeof updatedCount === 'number') {
      setReferrals((prev) =>
        prev.map((item) =>
          item.id === referralId ? { ...item, [countKey]: updatedCount } : item
        )
      );
    }

    pushToast(type === 'worked' ? 'Marked as worked!' : 'Flagged as expired.');
  };

  const filteredReferrals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = referrals.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        item.app_name.toLowerCase().includes(q) ||
        item.reward_headline.toLowerCase().includes(q) ||
        (item.code && item.code.toLowerCase().includes(q)) ||
        (item.notes && item.notes.toLowerCase().includes(q))
      );
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'most_worked') {
        return b.worked_count - a.worked_count;
      }
      if (sortBy === 'az') {
        return a.app_name.localeCompare(b.app_name);
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [referrals, searchQuery, selectedCategory, sortBy]);

  const hasFilters = Boolean(searchQuery.trim() || selectedCategory !== 'All');

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onOpenSubmit={() => setIsSubmitOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            Verified referral codes, shared by the community.
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
            Copy working invite codes in one click, save on apps you actually use,
            and upvote deals that still work.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-xs text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200">
            <Database className="h-4 w-4 shrink-0" />
            <span>
              <strong>Preview Mode:</strong> Add{' '}
              <code className="font-mono font-semibold">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code className="font-mono">.env.local</code> to enable persistent public storage.
            </span>
          </div>
        )}

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          resultCount={filteredReferrals.length}
        />

        <section className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : filteredReferrals.length === 0 ? (
            <EmptyState
              hasFilters={hasFilters}
              onResetFilters={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              onOpenSubmit={() => setIsSubmitOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredReferrals.map((referral) => (
                <ReferralCard
                  key={referral.id}
                  referral={referral}
                  userVotes={userVotes[referral.id]}
                  onVote={handleVote}
                  onCopied={pushToast}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-zinc-200/80 py-6 text-center text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
        RefDrop — Built with React, Tailwind CSS & Supabase.
      </footer>

      <SubmitModal
        isOpen={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
        onSubmit={handleSubmitReferral}
        existingReferrals={referrals}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}