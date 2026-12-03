import { useMemo, useState } from 'react';
import { Task, TaskFilterState, TaskPriority } from '../types';
import { useDebounce } from './useDebounce';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function useTaskFilters(
  tasks: Task[],
  initialOverrides?: Partial<TaskFilterState>
) {
  const [filters, setFilters] = useState<TaskFilterState>({
    search: '',
    status: 'All',
    priority: 'All',
    assignedTo: 'All',
    sortField: 'dueDate',
    sortDirection: 'asc',
    ...initialOverrides,
  });

  const debouncedSearch = useDebounce(filters.search, 180);

  const assignees = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => {
      if (t.assignedTo) set.add(t.assignedTo);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const matched = tasks.filter((task) => {
      if (query && !task.title.toLowerCase().includes(query)) {
        return false;
      }
      if (filters.status !== 'All' && task.status !== filters.status) {
        return false;
      }
      if (filters.priority !== 'All' && task.priority !== filters.priority) {
        return false;
      }
      if (filters.assignedTo !== 'All' && task.assignedTo !== filters.assignedTo) {
        return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      const dir = filters.sortDirection === 'asc' ? 1 : -1;
      if (filters.sortField === 'dueDate') {
        return a.dueDate.localeCompare(b.dueDate) * dir;
      }
      const pDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (pDiff !== 0) return pDiff * dir;
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [tasks, debouncedSearch, filters]);

  const resetFilters = () =>
    setFilters({
      search: '',
      status: 'All',
      priority: 'All',
      assignedTo: 'All',
      sortField: 'dueDate',
      sortDirection: 'asc',
      ...initialOverrides,
    });

  return {
    filters,
    setFilters,
    filteredTasks,
    assignees,
    resetFilters,
  };
}
