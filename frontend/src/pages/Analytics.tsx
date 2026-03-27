import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { AnalyticsSummary } from '../types/decision';

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white border rounded-lg px-5 py-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-700 w-28 shrink-0">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-3">
        <div className={`h-3 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-medium text-gray-700 w-8 text-right">{value}</span>
    </div>
  );
}

const STATUS_COLORS: Record<string, string> = {
  Draft: 'bg-yellow-400',
  Accepted: 'bg-green-500',
  Superseded: 'bg-gray-400',
};

export default function Analytics() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.analytics.summary()
      .then(setSummary)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!summary) return null;

  const { byProject, byStatus, aiStats } = summary;
  const maxProject = Math.max(...byProject.map((p) => p.count), 1);
  const maxStatus = Math.max(...byStatus.map((s) => s.count), 1);
  const aiRatio =
    aiStats.ai_suggested > 0
      ? Math.round((aiStats.ai_accepted / aiStats.ai_suggested) * 100)
      : 0;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total decisions" value={aiStats.total} />
        <StatCard label="AI suggested" value={aiStats.ai_suggested} />
        <StatCard label="AI accepted" value={aiStats.ai_accepted} />
        <StatCard label="AI accept rate" value={aiStats.ai_suggested > 0 ? `${aiRatio}%` : '—'} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">By project</h2>
          {byProject.length === 0 ? (
            <p className="text-sm text-gray-400">No data</p>
          ) : (
            <div className="space-y-3">
              {byProject.map((p) => (
                <Bar key={p.project} label={p.project} value={p.count} max={maxProject} color="bg-indigo-500" />
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border rounded-lg px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">By status</h2>
          {byStatus.length === 0 ? (
            <p className="text-sm text-gray-400">No data</p>
          ) : (
            <div className="space-y-3">
              {byStatus.map((s) => (
                <Bar
                  key={s.status}
                  label={s.status}
                  value={s.count}
                  max={maxStatus}
                  color={STATUS_COLORS[s.status] ?? 'bg-blue-400'}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
