import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Decision, DecisionStatus } from '../types/decision';

const STATUS_COLORS: Record<DecisionStatus, string> = {
  Draft: 'bg-yellow-100 text-yellow-800',
  Accepted: 'bg-green-100 text-green-800',
  Superseded: 'bg-gray-100 text-gray-600',
};

export default function DecisionList() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<DecisionStatus | ''>('');

  useEffect(() => {
    api.decisions.list()
      .then(setDecisions)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const projects = [...new Set(decisions.map((d) => d.project))].sort();

  const filtered = decisions.filter((d) => {
    if (projectFilter && d.project !== projectFilter) return false;
    if (statusFilter && d.status !== statusFilter) return false;
    return true;
  });

  async function handleDelete(id: string) {
    if (!confirm(`Delete ${id}?`)) return;
    await api.decisions.delete(id);
    setDecisions((prev) => prev.filter((d) => d.id !== id));
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Decisions</h1>
        <span className="text-sm text-gray-500">{filtered.length} of {decisions.length}</span>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <select
          className="border rounded px-3 py-1.5 text-sm bg-white"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          className="border rounded px-3 py-1.5 text-sm bg-white"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as DecisionStatus | '')}
        >
          <option value="">All statuses</option>
          <option>Draft</option>
          <option>Accepted</option>
          <option>Superseded</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No decisions yet.</p>
          <Link to="/new" className="mt-3 inline-block text-indigo-600 hover:underline">
            Create the first one →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="bg-white border rounded-lg px-5 py-4 flex items-start justify-between gap-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-gray-400">{d.id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[d.status]}`}>
                    {d.status}
                  </span>
                  {d.ai_suggested && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">
                      AI
                    </span>
                  )}
                </div>
                <Link
                  to={`/decisions/${d.id}`}
                  className="font-semibold text-gray-900 hover:text-indigo-700 truncate block"
                >
                  {d.title}
                </Link>
                <p className="text-sm text-gray-500 mt-0.5">
                  {d.project} · {d.author || 'Unknown'} · {d.date_created.slice(0, 10)}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Link
                  to={`/edit/${d.id}`}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(d.id)}
                  className="text-sm text-red-500 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
