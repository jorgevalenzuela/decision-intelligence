import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { loadSettings } from '../services/settings';
import { CreateDecisionInput, DecisionStatus } from '../types/decision';

function emptyForm(): CreateDecisionInput {
  const s = loadSettings();
  return {
    project: s.defaultProject,
    title: '',
    status: s.defaultStatus,
    author: s.defaultAuthor,
    context: '',
    decision: '',
    alternatives: [],
    consequences: '',
    outcome: '',
    lesson: '',
    ai_suggested: false,
    ai_accepted: false,
    ai_notes: '',
    superseded_by: null,
  };
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputClass =
  'w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400';
const textareaClass = `${inputClass} resize-y`;

export default function DecisionForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState<CreateDecisionInput>(emptyForm);
  const [altInput, setAltInput] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.decisions.get(id).then((d) => {
      setForm({
        project: d.project,
        title: d.title,
        status: d.status,
        author: d.author,
        context: d.context,
        decision: d.decision,
        alternatives: d.alternatives,
        consequences: d.consequences,
        outcome: d.outcome,
        lesson: d.lesson,
        ai_suggested: d.ai_suggested,
        ai_accepted: d.ai_accepted,
        ai_notes: d.ai_notes,
        superseded_by: d.superseded_by,
      });
      setLoading(false);
    });
  }, [id]);

  function set<K extends keyof CreateDecisionInput>(key: K, value: CreateDecisionInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function addAlternative() {
    const trimmed = altInput.trim();
    if (!trimmed) return;
    set('alternatives', [...(form.alternatives ?? []), trimmed]);
    setAltInput('');
  }

  function removeAlternative(i: number) {
    set('alternatives', (form.alternatives ?? []).filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (isEdit && id) {
        await api.decisions.update(id, form);
        navigate(`/decisions/${id}`);
      } else {
        const d = await api.decisions.create(form);
        navigate(`/decisions/${d.id}`);
      }
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? `Edit ${id}` : 'New Decision'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Project *">
            <input
              className={inputClass}
              required
              value={form.project}
              onChange={(e) => set('project', e.target.value)}
              placeholder="decision-intelligence"
            />
          </Field>
          <Field label="Author">
            <input
              className={inputClass}
              value={form.author}
              onChange={(e) => set('author', e.target.value)}
              placeholder="Your name"
            />
          </Field>
        </div>

        <Field label="Title *">
          <input
            className={inputClass}
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="Use SQLite for local persistence"
          />
        </Field>

        <Field label="Status">
          <select
            className={inputClass}
            value={form.status}
            onChange={(e) => set('status', e.target.value as DecisionStatus)}
          >
            <option>Draft</option>
            <option>Accepted</option>
            <option>Superseded</option>
          </select>
        </Field>

        <Field label="Context">
          <textarea
            className={textareaClass}
            rows={3}
            value={form.context}
            onChange={(e) => set('context', e.target.value)}
            placeholder="What situation led to this decision?"
          />
        </Field>

        <Field label="Decision">
          <textarea
            className={textareaClass}
            rows={3}
            value={form.decision}
            onChange={(e) => set('decision', e.target.value)}
            placeholder="What was decided?"
          />
        </Field>

        <Field label="Alternatives considered">
          <div className="space-y-2">
            {(form.alternatives ?? []).map((alt, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="flex-1 text-sm bg-gray-50 border rounded px-3 py-1.5">{alt}</span>
                <button
                  type="button"
                  onClick={() => removeAlternative(i)}
                  className="text-red-400 hover:text-red-600 text-sm"
                >
                  ✕
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                className={`${inputClass} flex-1`}
                value={altInput}
                onChange={(e) => setAltInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAlternative())}
                placeholder="Add alternative (press Enter)"
              />
              <button
                type="button"
                onClick={addAlternative}
                className="px-3 py-2 bg-gray-100 border rounded-md text-sm hover:bg-gray-200"
              >
                Add
              </button>
            </div>
          </div>
        </Field>

        <Field label="Consequences">
          <textarea
            className={textareaClass}
            rows={2}
            value={form.consequences}
            onChange={(e) => set('consequences', e.target.value)}
            placeholder="What are the positive/negative consequences?"
          />
        </Field>

        <Field label="Outcome">
          <textarea
            className={textareaClass}
            rows={2}
            value={form.outcome}
            onChange={(e) => set('outcome', e.target.value)}
            placeholder="What actually happened?"
          />
        </Field>

        <Field label="Lesson learned">
          <textarea
            className={textareaClass}
            rows={2}
            value={form.lesson}
            onChange={(e) => set('lesson', e.target.value)}
            placeholder="What would you do differently?"
          />
        </Field>

        <Field label="Superseded by">
          <input
            className={inputClass}
            value={form.superseded_by ?? ''}
            onChange={(e) => set('superseded_by', e.target.value || null)}
            placeholder="DEC-005"
          />
        </Field>

        <div className="border rounded-md p-4 space-y-3 bg-purple-50">
          <p className="text-sm font-medium text-purple-800">AI Metadata</p>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.ai_suggested ?? false}
                onChange={(e) => set('ai_suggested', e.target.checked)}
              />
              AI suggested
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.ai_accepted ?? false}
                onChange={(e) => set('ai_accepted', e.target.checked)}
              />
              AI suggestion accepted
            </label>
          </div>
          <Field label="AI notes">
            <textarea
              className={textareaClass}
              rows={2}
              value={form.ai_notes}
              onChange={(e) => set('ai_notes', e.target.value)}
              placeholder="Notes about AI involvement"
            />
          </Field>
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create decision'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-2 border rounded-md text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
