import React, { useEffect, useState } from 'react';
import { Check, Database, Moon, RotateCcw, Sun } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { saveSettings, setLocalTheme } from '../store/settingsSlice';
import { resetAllSeedData } from '../store/tasksSlice';
import { api } from '../services/api';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export function SettingsPage() {
  const dispatch = useAppDispatch();
  const { data: settings, saving, error } = useAppSelector((s) => s.settings);

  const [currentUser, setCurrentUser] = useState(settings.currentUser);
  const [roleTitle, setRoleTitle] = useState(settings.roleTitle);
  const [dailyTargetHours, setDailyTargetHours] = useState(settings.dailyTargetHours);
  const [defaultView, setDefaultView] = useState(settings.defaultView);
  const [theme, setTheme] = useState(settings.theme);
  const [teamInput, setTeamInput] = useState(settings.teamMembers.join(', '));
  const [formError, setFormError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [storageMode, setStorageMode] = useState<string>('checking...');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setCurrentUser(settings.currentUser);
    setRoleTitle(settings.roleTitle);
    setDailyTargetHours(settings.dailyTargetHours);
    setDefaultView(settings.defaultView);
    setTheme(settings.theme);
    setTeamInput(settings.teamMembers.join(', '));
  }, [settings]);

  useEffect(() => {
    api
      .getHealth()
      .then((h) => setStorageMode(h.storage === 'mongodb' ? 'MongoDB (Mongoose)' : 'Persistent Local JSON Store (MongoDB fallback)'))
      .catch(() => setStorageMode('Offline / unreachable'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.trim().length < 2) {
      setFormError('Your display name must be at least 2 characters.');
      return;
    }
    if (dailyTargetHours < 1 || dailyTargetHours > 16) {
      setFormError('Daily target hours must be between 1 and 16.');
      return;
    }
    setFormError(null);

    const members = teamInput
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    dispatch(setLocalTheme(theme));
    const result = await dispatch(
      saveSettings({
        currentUser: currentUser.trim(),
        roleTitle: roleTitle.trim(),
        dailyTargetHours: Number(dailyTargetHours),
        defaultView,
        theme,
        teamMembers: members.length > 0 ? members : [currentUser.trim()],
      })
    );
    if (saveSettings.fulfilled.match(result)) {
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2500);
    }
  };

  const handleResetData = async () => {
    setResetting(true);
    await dispatch(resetAllSeedData());
    setResetting(false);
    setConfirmResetOpen(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Profile &amp; Workspace Preferences
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Customize your identity for &ldquo;My Tasks&rdquo;, theme, and work tracking targets.
        </p>

        {(formError || error) && (
          <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            {formError || error}
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Current User Name
            </label>
            <input
              type="text"
              value={currentUser}
              onChange={(e) => setCurrentUser(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Role / Title
            </label>
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Daily Work Target (Hours)
            </label>
            <input
              type="number"
              min={1}
              max={16}
              value={dailyTargetHours}
              onChange={(e) => setDailyTargetHours(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Default Task Layout
            </label>
            <select
              value={defaultView}
              onChange={(e) => setDefaultView(e.target.value as 'table' | 'grid')}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="table">Table View</option>
              <option value="grid">Card Grid View</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Team Members (comma-separated)
          </label>
          <input
            type="text"
            value={teamInput}
            onChange={(e) => setTeamInput(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="mt-5">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Appearance Theme
          </span>
          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setTheme('light');
                dispatch(setLocalTheme('light'));
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                theme === 'light'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="h-4 w-4" />
              Light Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setTheme('dark');
                dispatch(setLocalTheme('dark'));
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                theme === 'dark'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="h-4 w-4" />
              Dark Mode
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {savedToast && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Check className="h-4 w-4" />
              Settings saved
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Backend Storage & Sample Data Reset */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                API Storage &amp; Demo Data
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active backend persistence: <strong>{storageMode}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Sample Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Sample Data?"
        description="This will restore the default sample tasks, work logs, activities, and settings in the database."
        confirmLabel="Reset Data"
        loading={resetting}
        onConfirm={handleResetData}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
