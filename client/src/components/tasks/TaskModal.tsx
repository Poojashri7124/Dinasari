import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Task, TaskFormValues, TaskPriority, TaskStatus } from '../../types';
import { getTodayISO } from '../../utils/dateUtils';
import { ValidationErrors, validateTaskForm } from '../../utils/validation';

interface TaskModalProps {
  open: boolean;
  editingTask: Task | null;
  defaultAssignee: string;
  teamMembers: string[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}

export function TaskModal({
  open,
  editingTask,
  defaultAssignee,
  teamMembers,
  submitting,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const today = getTodayISO();

  const buildInitial = (): TaskFormValues =>
    editingTask
      ? {
          title: editingTask.title,
          description: editingTask.description,
          assignedTo: editingTask.assignedTo,
          startDate: editingTask.startDate,
          dueDate: editingTask.dueDate,
          priority: editingTask.priority,
          status: editingTask.status,
          progress: editingTask.progress,
        }
      : {
          title: '',
          description: '',
          assignedTo: defaultAssignee,
          startDate: today,
          dueDate: today,
          priority: 'Medium',
          status: 'Not Started',
          progress: 0,
        };

  const [values, setValues] = useState<TaskFormValues>(buildInitial);
  const [errors, setErrors] = useState<ValidationErrors<TaskFormValues>>({});

  useEffect(() => {
    if (open) {
      setValues(buildInitial());
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingTask]);

  if (!open) return null;

  const handleStatusChange = (status: TaskStatus) => {
    let nextProgress = values.progress;
    if (status === 'Completed') nextProgress = 100;
    else if (status === 'Not Started') nextProgress = 0;
    else if (status === 'In Progress' && (values.progress === 0 || values.progress === 100)) {
      nextProgress = 25;
    }
    setValues({ ...values, status, progress: nextProgress });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateTaskForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    await onSubmit(values);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 id="task-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {editingTask
                ? 'Update task details, timeline, and work progress.'
                : 'Fill out the task details to add it to the tracker.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Task Title *
            </label>
            <input
              id="task-title"
              type="text"
              value={values.title}
              onChange={(e) => {
                setValues({ ...values, title: e.target.value });
                if (errors.title) setErrors({ ...errors, title: undefined });
              }}
              placeholder="e.g., Finalize Q4 release checklist"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-white ${
                errors.title
                  ? 'border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-desc"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Description
            </label>
            <textarea
              id="task-desc"
              rows={3}
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
              placeholder="Outline deliverables, dependencies, or acceptance criteria..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Assigned Person */}
          <div>
            <label
              htmlFor="task-assignee"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Assigned Person *
            </label>
            <input
              id="task-assignee"
              list="team-member-options"
              value={values.assignedTo}
              onChange={(e) => {
                setValues({ ...values, assignedTo: e.target.value });
                if (errors.assignedTo) setErrors({ ...errors, assignedTo: undefined });
              }}
              placeholder="Select or enter a name"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-white ${
                errors.assignedTo
                  ? 'border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
              }`}
            />
            <datalist id="team-member-options">
              {teamMembers.map((member) => (
                <option key={member} value={member} />
              ))}
            </datalist>
            {errors.assignedTo && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.assignedTo}
              </p>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-start"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Start Date *
              </label>
              <input
                id="task-start"
                type="date"
                value={values.startDate}
                onChange={(e) => {
                  setValues({ ...values, startDate: e.target.value });
                  if (errors.startDate || errors.dueDate) {
                    setErrors({ ...errors, startDate: undefined, dueDate: undefined });
                  }
                }}
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-white ${
                  errors.startDate
                    ? 'border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                }`}
              />
              {errors.startDate && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.startDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-due"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Due Date *
              </label>
              <input
                id="task-due"
                type="date"
                value={values.dueDate}
                onChange={(e) => {
                  setValues({ ...values, dueDate: e.target.value });
                  if (errors.dueDate) setErrors({ ...errors, dueDate: undefined });
                }}
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-white ${
                  errors.dueDate
                    ? 'border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                }`}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.dueDate}
                </p>
              )}
            </div>
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={values.priority}
                onChange={(e) =>
                  setValues({ ...values, priority: e.target.value as TaskPriority })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-status"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Status
              </label>
              <select
                id="task-status"
                value={values.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Progress Slider */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="task-progress"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Progress Percentage
              </label>
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {values.progress}%
              </span>
            </div>
            <input
              id="task-progress"
              type="range"
              min={0}
              max={100}
              step={5}
              value={values.progress}
              onChange={(e) => {
                const p = Number(e.target.value);
                const derivedStatus: TaskStatus =
                  p === 100 ? 'Completed' : p === 0 ? 'Not Started' : 'In Progress';
                setValues({ ...values, progress: p, status: derivedStatus });
              }}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
