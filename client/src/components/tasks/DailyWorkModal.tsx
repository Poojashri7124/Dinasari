import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Task, WorkLogFormValues } from '../../types';
import { getTodayISO } from '../../utils/dateUtils';
import { ValidationErrors, validateWorkLogForm } from '../../utils/validation';

interface DailyWorkModalProps {
  open: boolean;
  tasks: Task[];
  initialTask: Task | null;
  defaultPerson: string;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: WorkLogFormValues) => Promise<void>;
}

export function DailyWorkModal({
  open,
  tasks,
  initialTask,
  defaultPerson,
  submitting,
  onClose,
  onSubmit,
}: DailyWorkModalProps) {
  const activeTasks = tasks.filter((t) => t.status !== 'Completed');

  const [values, setValues] = useState<WorkLogFormValues>({
    taskId: '',
    person: defaultPerson,
    date: getTodayISO(),
    hoursSpent: 2,
    progressAfter: 50,
    note: '',
  });
  const [errors, setErrors] = useState<ValidationErrors<WorkLogFormValues>>({});

  useEffect(() => {
    if (open) {
      const target = initialTask ?? activeTasks[0] ?? tasks[0];
      setValues({
        taskId: target ? target.id : '',
        person: target ? target.assignedTo : defaultPerson,
        date: getTodayISO(),
        hoursSpent: 2,
        progressAfter: target ? Math.min(100, target.progress + 15) : 25,
        note: '',
      });
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialTask]);

  if (!open) return null;

  const handleTaskSelect = (taskId: string) => {
    const found = tasks.find((t) => t.id === taskId);
    setValues({
      ...values,
      taskId,
      person: found?.assignedTo ?? values.person,
      progressAfter: found ? Math.min(100, found.progress + 15) : values.progressAfter,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateWorkLogForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    await onSubmit(values);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Log Daily Work Progress
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Record hours worked today and update task completion percentage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Task *
            </label>
            <select
              value={values.taskId}
              onChange={(e) => handleTaskSelect(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.progress}%)
                </option>
              ))}
            </select>
            {errors.taskId && <p className="mt-1 text-xs text-rose-600">{errors.taskId}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Person *
              </label>
              <input
                type="text"
                value={values.person}
                onChange={(e) => setValues({ ...values, person: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.person && <p className="mt-1 text-xs text-rose-600">{errors.person}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Date *
              </label>
              <input
                type="date"
                value={values.date}
                onChange={(e) => setValues({ ...values, date: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Hours Spent *
              </label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                max="24"
                value={values.hoursSpent}
                onChange={(e) =>
                  setValues({ ...values, hoursSpent: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.hoursSpent && (
                <p className="mt-1 text-xs text-rose-600">{errors.hoursSpent}</p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Updated Task Progress
              </label>
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {values.progressAfter}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={values.progressAfter}
              onChange={(e) =>
                setValues({ ...values, progressAfter: Number(e.target.value) })
              }
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Work Note
            </label>
            <textarea
              rows={2}
              value={values.note}
              onChange={(e) => setValues({ ...values, note: e.target.value })}
              placeholder="What was accomplished today?"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? 'Logging...' : 'Save Work Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
