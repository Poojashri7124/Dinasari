export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  startDate: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormValues {
  title: string;
  description: string;
  assignedTo: string;
  startDate: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
}

export type ActivityAction =
  | 'created'
  | 'updated'
  | 'status_changed'
  | 'progress_logged'
  | 'deleted';

export interface Activity {
  id: string;
  taskId?: string;
  taskTitle: string;
  actor: string;
  action: ActivityAction;
  details: string;
  createdAt: string;
}

export interface WorkLog {
  id: string;
  taskId: string;
  taskTitle: string;
  person: string;
  date: string;
  hoursSpent: number;
  progressAfter: number;
  note: string;
  createdAt: string;
}

export interface WorkLogFormValues {
  taskId: string;
  person: string;
  date: string;
  hoursSpent: number;
  progressAfter: number;
  note: string;
}

export interface Settings {
  id: string;
  currentUser: string;
  roleTitle: string;
  theme: 'light' | 'dark';
  dailyTargetHours: number;
  defaultView: 'table' | 'grid';
  teamMembers: string[];
}

export type SortField = 'dueDate' | 'priority';
export type SortDirection = 'asc' | 'desc';

export interface TaskFilterState {
  search: string;
  status: 'All' | TaskStatus;
  priority: 'All' | TaskPriority;
  assignedTo: 'All' | string;
  sortField: SortField;
  sortDirection: SortDirection;
}
