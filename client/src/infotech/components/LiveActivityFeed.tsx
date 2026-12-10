import { useCallback, useEffect, useState } from 'react';
import type { SealedLiveQuery } from '@neon/realtime/client';
import { useLiveQuery } from '@neon/realtime-react';
import { Activity } from 'lucide-react';
import { getApi } from '../utils/api';
import { realtimeClient } from '../realtime';

interface LiveRow {
  id: number | string;
  kind: string;
  message: string;
  created_at: string | Date;
}

const KIND_LABEL: Record<string, string> = {
  demo: 'Demo',
  contact: 'Brief',
  career: 'Career',
};

function formatTime(value: LiveRow['created_at']) {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#1B1F1E] border border-white/10 p-5 sm:p-6">
      {children}
    </div>
  );
}

function Rows({
  sealed,
  refreshQuery,
}: {
  sealed: SealedLiveQuery<LiveRow>;
  refreshQuery: () => Promise<SealedLiveQuery<LiveRow>>;
}) {
  const { data, status, error } = useLiveQuery(sealed, { refreshQuery });

  const dotClass =
    status === 'error'
      ? 'bg-red-500'
      : status === 'live'
        ? 'bg-[#B9EF82]'
        : 'bg-amber-500';

  return (
    <Shell>
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <Activity className="w-4 h-4 text-[#B9EF82]" />
          <h3 className="text-sm font-bold text-white">Live desk activity</h3>
          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-white/40">
          {status}
        </span>
      </div>

      {status === 'error' && (
        <p className="pt-4 text-xs text-red-600" role="alert">
          Live updates stopped: {error.message}
        </p>
      )}

      {data === undefined && status !== 'error' && (
        <p className="pt-4 text-xs text-white/45">Connecting to live updates…</p>
      )}

      {data && data.length === 0 && (
        <p className="pt-4 text-xs text-white/45">
          No activity yet. New enquiries appear here the moment they land.
        </p>
      )}

      {data && data.length > 0 && (
        <ul className="divide-y divide-white/10">
          {data.map((row) => (
            <li key={row.id} className="flex items-start gap-3 py-3 first:pt-4 last:pb-0">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#B9EF82] shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.06] text-white/60">
                    {KIND_LABEL[row.kind] || row.kind}
                  </span>
                  <span className="text-[11px] text-white/40 tabular-nums">
                    {formatTime(row.created_at)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-white/75 truncate">{row.message}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

function Feed({ token }: { token: string }) {
  const [sealed, setSealed] = useState<SealedLiveQuery<LiveRow> | null>(null);
  const [sealError, setSealError] = useState<string | null>(null);

  const fetchSealed = useCallback(async () => {
    const res = await getApi<SealedLiveQuery<LiveRow>>(
      '/admin/realtime/live-activity',
      token
    );
    if (!res.data) throw new Error('The server did not return a live query.');
    return res.data;
  }, [token]);

  useEffect(() => {
    let cancelled = false;
    fetchSealed().then(
      (query) => {
        if (!cancelled) setSealed(query);
      },
      (err: unknown) => {
        if (!cancelled) {
          setSealError(err instanceof Error ? err.message : 'Could not open live updates.');
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [fetchSealed]);

  if (sealError) {
    return (
      <Shell>
        <p className="text-xs text-red-600" role="alert">
          Live updates unavailable: {sealError}
        </p>
      </Shell>
    );
  }

  if (!sealed) {
    return (
      <Shell>
        <p className="text-xs text-white/45">Connecting to live updates…</p>
      </Shell>
    );
  }

  return <Rows sealed={sealed} refreshQuery={fetchSealed} />;
}

export default function LiveActivityFeed({ token }: { token: string }) {
  if (!realtimeClient) {
    return (
      <Shell>
        <p className="text-xs text-white/45">
          Realtime is not configured. Add VITE_NEON_REALTIME_URL to the client env.
        </p>
      </Shell>
    );
  }

  return <Feed token={token} />;
}
