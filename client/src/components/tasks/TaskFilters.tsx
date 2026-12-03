import { ArrowUpDown, RotateCcw, Search } from 'lucide-react';
import { SortField, TaskFilterState, TaskPriority, TaskStatus } from '../../types';

interface TaskFiltersProps {
  filters: TaskFilterState;
  onChange: (next: TaskFilterState) => void;
  onReset: () => void;
  assignees: string[];
  hideStatusFilter?: boolean;
  hideAssigneeFilter?: boolean;
  totalVisible: number;
}

export function TaskFilters({
  filters,
  onChange,
  onReset,
  assignees,
  hideStatusFilter = false,
  hideAssigneeFilter = false,
  totalVisible,
}: TaskFiltersProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    (!hideStatusFilter && filters.status !== 'All') ||
    filters.priority !== 'All' ||
    (!hideAssigneeFilter && filters.assignedTo !== 'All');

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12">
        {/* Search by title */}
        <div className="relative xl:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search tasks by title..."
            aria-label="Search tasks by title"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:focus:bg-slate-800"
          />
        </div>

        {/* Status Filter */}
        {!hideStatusFilter && (
          <div className="xl:col-span-2">
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) =>
                onChange({ ...filters, status: e.target.value as 'All' | TaskStatus })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
            >
              <option value="All">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        )}

        {/* Priority Filter */}
        <div className="xl:col-span-2">
          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) =>
              onChange({ ...filters, priority: e.target.value as 'All' | TaskPriority })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        {/* Assigned Person Filter */}
        {!hideAssigneeFilter && (
          <div className="xl:col-span-2">
            <select
              aria-label="Filter by assigned person"
              value={filters.assignedTo}
              onChange={(e) => onChange({ ...filters, assignedTo: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
            >
              <option value="All">All Assignees</option>
              {assignees.map((person) => (
                <option key={person} value={person}>
                  {person}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Sort */}
        <div className="flex items-center gap-2 xl:col-span-2">
          <select
            aria-label="Sort tasks by"
            value={filters.sortField}
            onChange={(e) =>
              onChange({ ...filters, sortField: e.target.value as SortField })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
          </select>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                sortDirection: filters.sortDirection === 'asc' ? 'desc' : 'asc',
              })
            }
            title={`Sort ${filters.sortDirection === 'asc' ? 'Descending' : 'Ascending'}`}
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="font-semibold text-slate-700 dark:text-slate-200">{totalVisible}</strong>{' '}
          {totalVisible === 1 ? 'task' : 'tasks'} ({filters.sortDirection === 'asc' ? 'ascending' : 'descending'})
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
