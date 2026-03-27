export interface AppSettings {
  defaultProject: string;
  defaultAuthor: string;
  defaultStatus: 'Draft' | 'Accepted' | 'Superseded';
}

const KEY = 'dis:settings';

const DEFAULTS: AppSettings = {
  defaultProject: '',
  defaultAuthor: '',
  defaultStatus: 'Draft',
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(KEY, JSON.stringify(settings));
}
