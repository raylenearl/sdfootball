import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Mail, RefreshCw, Search, Trash2 } from 'lucide-react';
import {
  deleteNewsletterSubscriber,
  fetchNewsletterSubscribers,
  type NewsletterSubscriberDoc,
} from '../services/newsletterStore';
import {
  dedupeSubscribersByEmail,
  formatSubscribersCsv,
  type NewsletterCadence,
} from '../utils/newsletterValidation';

interface AdminSubscribersPanelProps {
  isAdmin: boolean;
  authReady: boolean;
}

const CADENCE_LABELS: Record<NewsletterCadence, string> = {
  both: 'Weekly + Game-Day',
  weekly: 'Weekly Recap',
  gameday: 'Game-Day Alerts',
};

function formatDateLabel(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function AdminSubscribersPanel({ isAdmin, authReady }: AdminSubscribersPanelProps) {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cadenceFilter, setCadenceFilter] = useState<'ALL' | NewsletterCadence>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadSubscribers = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchNewsletterSubscribers(250);
      setSubscribers(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load subscribers.';
      setErrorMsg(
        /quota exceeded/i.test(msg)
          ? 'Firestore daily read quota exceeded. Try again after midnight Pacific.'
          : 'Unable to load email subscribers right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    void loadSubscribers();
  }, [loadSubscribers]);

  const uniqueSubscribers = useMemo(
    () => dedupeSubscribersByEmail(subscribers),
    [subscribers]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subscribers.filter((sub) => {
      if (cadenceFilter !== 'ALL' && sub.cadence !== cadenceFilter) return false;
      if (q && !sub.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [subscribers, cadenceFilter, searchQuery]);

  const counts = useMemo(() => {
    let both = 0;
    let weekly = 0;
    let gameday = 0;
    for (const s of uniqueSubscribers) {
      if (s.cadence === 'both') both += 1;
      else if (s.cadence === 'weekly') weekly += 1;
      else if (s.cadence === 'gameday') gameday += 1;
    }
    return { total: subscribers.length, unique: uniqueSubscribers.length, both, weekly, gameday };
  }, [subscribers.length, uniqueSubscribers]);

  const handleCopyEmails = async () => {
    const emails = dedupeSubscribersByEmail(filtered)
      .map((s) => s.email)
      .filter(Boolean)
      .join(', ');
    if (!emails) return;
    try {
      await navigator.clipboard.writeText(emails);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg('Clipboard access blocked. Use Export CSV instead.');
    }
  };

  const handleExportCsv = () => {
    const uniqueFiltered = dedupeSubscribersByEmail(filtered);
    if (uniqueFiltered.length === 0) return;
    const csv = formatSubscribersCsv(uniqueFiltered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sdfn-email-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (subscriberId: string) => {
    setDeletingId(subscriberId);
    setErrorMsg(null);
    try {
      await deleteNewsletterSubscriber(subscriberId);
      setSubscribers((prev) => prev.filter((s) => s.subscriberId !== subscriberId));
    } catch {
      setErrorMsg('Unable to remove subscriber. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="espn-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#663333]" aria-hidden="true" />
              <h2 className="text-lg font-bold tracking-tight text-[#151617] font-body">
                Email Subscribers
              </h2>
            </div>
            <p className="text-xs text-[#595c60] mt-0.5">
              Signups from the right rail and footer are stored in Firestore. Export CSV or copy addresses to send updates from your email platform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadSubscribers()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#dcdee0] bg-white hover:bg-[#f2f3f5] text-[#151617] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void handleCopyEmails()}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#dcdee0] bg-white hover:bg-[#f2f3f5] text-[#151617] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Emails'}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-md border border-[#e9eaec] bg-[#fafafa] px-3 py-2">
            <div className="text-[11px] text-[#767a80] font-medium">Unique Emails</div>
            <div className="text-lg font-bold text-[#151617] font-mono-num">{counts.unique}</div>
          </div>
          <div className="rounded-md border border-[#e9eaec] bg-[#fafafa] px-3 py-2">
            <div className="text-[11px] text-[#767a80] font-medium">Weekly + Game-Day</div>
            <div className="text-lg font-bold text-[#151617] font-mono-num">{counts.both}</div>
          </div>
          <div className="rounded-md border border-[#e9eaec] bg-[#fafafa] px-3 py-2">
            <div className="text-[11px] text-[#767a80] font-medium">Weekly Recap</div>
            <div className="text-lg font-bold text-[#151617] font-mono-num">{counts.weekly}</div>
          </div>
          <div className="rounded-md border border-[#e9eaec] bg-[#fafafa] px-3 py-2">
            <div className="text-[11px] text-[#767a80] font-medium">Game-Day Alerts</div>
            <div className="text-lg font-bold text-[#151617] font-mono-num">{counts.gameday}</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter subscribers by cadence">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'both', label: 'Both' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'gameday', label: 'Game-Day' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={cadenceFilter === opt.id}
                onClick={() => setCadenceFilter(opt.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  cadenceFilter === opt.id
                    ? 'bg-[#2b2c2d] text-white'
                    : 'bg-[#f2f3f5] text-[#595c60] hover:text-[#151617]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-[#767a80] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search email address..."
              aria-label="Search subscribers by email"
              className="w-full rounded-md border border-[#dcdee0] bg-white pl-8 pr-3 py-1.5 text-xs text-[#151617] focus:outline-none focus:ring-2 focus:ring-[#663333]/25"
            />
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            {errorMsg}
          </div>
        )}

        {loading && subscribers.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#595c60]">
            Loading subscribers...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#595c60] border border-dashed border-[#dcdee0] rounded-md">
            {subscribers.length === 0
              ? 'No email subscribers yet.'
              : 'No subscribers match this filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#e9eaec] rounded-md">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fafafa] border-b border-[#e9eaec] text-[11px] font-semibold text-[#595c60]">
                <tr>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Preference</th>
                  <th className="px-3 py-2">Source</th>
                  <th className="px-3 py-2">Subscribed</th>
                  <th className="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9eaec]">
                {filtered.map((sub) => (
                  <tr key={sub.subscriberId} className="hover:bg-[#fafafa]">
                    <td className="px-3 py-2 font-medium text-[#151617] break-all">
                      {sub.email}
                    </td>
                    <td className="px-3 py-2 text-[#45484c] whitespace-nowrap">
                      {CADENCE_LABELS[sub.cadence]}
                    </td>
                    <td className="px-3 py-2 text-[#767a80] whitespace-nowrap">
                      {sub.source === 'footer' ? 'Footer' : 'Right Rail'}
                    </td>
                    <td className="px-3 py-2 text-[#767a80] whitespace-nowrap tabular-nums">
                      {formatDateLabel(sub.createdAtIso)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={deletingId === sub.subscriberId}
                        onClick={() => void handleDelete(sub.subscriberId)}
                        aria-label={`Remove subscriber ${sub.email}`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                        {deletingId === sub.subscriberId ? 'Removing...' : 'Remove'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
