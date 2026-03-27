import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { Decision, DecisionStatus } from '../types/decision';
import ExportButton from '../components/ExportButton';

const STATUS_COLORS: Record<DecisionStatus, string> = {
  Draft: 'bg-yellow-100 text-yellow-800',
  Accepted: 'bg-green-100 text-green-800',
  Superseded: 'bg-gray-100 text-gray-600',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
        {title}
      </h3>
      <div className="text-sm text-gray-800 whitespace-pre-wrap">{children}</div>
    </div>
  );
}

export default function DecisionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.decisions.get(id)
      .then(setDecision)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!decision) return;
    if (!confirm(`Delete ${decision.id}?`)) return;
    await api.decisions.delete(decision.id);
    navigate('/');
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!decision) return <p className="text-gray-500">Not found.</p>;

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-sm text-gray-400">{decision.id}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[decision.status]}`}>
              {decision.status}
            </span>
            {decision.ai_suggested && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">
                AI suggested
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{decision.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {decision.project} · {decision.author || 'Unknown author'} ·{' '}
            Created {decision.date_created.slice(0, 10)} ·{' '}
            Updated {decision.date_updated.slice(0, 10)}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <ExportButton decision={decision} />
          <Link
            to={`/edit/${decision.id}`}
            className="px-3 py-1.5 border rounded text-sm hover:bg-gray-50"
          >
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="px-3 py-1.5 border border-red-200 text-red-600 rounded text-sm hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="bg-white border rounded-lg divide-y">
        {decision.context && (
          <div className="px-5 py-4">
            <Section title="Context">{decision.context}</Section>
          </div>
        )}
        {decision.decision && (
          <div className="px-5 py-4">
            <Section title="Decision">{decision.decision}</Section>
          </div>
        )}
        {decision.alternatives.length > 0 && (
          <div className="px-5 py-4">
            <Section title="Alternatives considered">
              <ul className="list-disc list-inside space-y-1">
                {decision.alternatives.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </Section>
          </div>
        )}
        {decision.consequences && (
          <div className="px-5 py-4">
            <Section title="Consequences">{decision.consequences}</Section>
          </div>
        )}
        {decision.outcome && (
          <div className="px-5 py-4">
            <Section title="Outcome">{decision.outcome}</Section>
          </div>
        )}
        {decision.lesson && (
          <div className="px-5 py-4">
            <Section title="Lesson learned">{decision.lesson}</Section>
          </div>
        )}
        {decision.superseded_by && (
          <div className="px-5 py-4">
            <Section title="Superseded by">
              <Link to={`/decisions/${decision.superseded_by}`} className="text-indigo-600 hover:underline">
                {decision.superseded_by}
              </Link>
            </Section>
          </div>
        )}
        {(decision.ai_suggested || decision.ai_notes) && (
          <div className="px-5 py-4 bg-purple-50">
            <Section title="AI metadata">
              <div className="space-y-1">
                <p>Suggested by AI: {decision.ai_suggested ? 'Yes' : 'No'}</p>
                <p>AI suggestion accepted: {decision.ai_accepted ? 'Yes' : 'No'}</p>
                {decision.ai_notes && <p>Notes: {decision.ai_notes}</p>}
              </div>
            </Section>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Link to="/" className="text-sm text-indigo-600 hover:underline">
          ← Back to decisions
        </Link>
      </div>
    </div>
  );
}
