import { useState } from 'react';
import { loadSettings, saveSettings, AppSettings } from '../services/settings';

const inputClass =
  'w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400';

export default function Settings() {
  const [form, setForm] = useState<AppSettings>(loadSettings);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveSettings(form);
    setSaved(true);
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Settings</h1>
      <p className="text-sm text-gray-500 mb-6">
        Defaults are pre-filled in the New Decision form. Stored in your browser.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Default project</label>
          <input
            className={inputClass}
            value={form.defaultProject}
            onChange={(e) => set('defaultProject', e.target.value)}
            placeholder="my-project"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Default author</label>
          <input
            className={inputClass}
            value={form.defaultAuthor}
            onChange={(e) => set('defaultAuthor', e.target.value)}
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Default status</label>
          <select
            className={inputClass}
            value={form.defaultStatus}
            onChange={(e) =>
              set('defaultStatus', e.target.value as AppSettings['defaultStatus'])
            }
          >
            <option>Draft</option>
            <option>Accepted</option>
            <option>Superseded</option>
          </select>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700"
          >
            Save settings
          </button>
          {saved && <span className="text-sm text-green-600">Saved!</span>}
        </div>
      </form>
    </div>
  );
}
