export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface TaskDTO {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  startDate: string; // YYYY-MM-DD
  dueDate: string;   // YYYY-MM-DD
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;  // 0..100
  createdAt: string;
  updatedAt: string;
}

export type ActivityAction =
  | 'created'
  | 'updated'
  | 'status_changed'
  | 'progress_logged'
  | 'deleted';

export interface ActivityDTO {
  id: string;
  taskId?: string;
  taskTitle: string;
  actor: string;
  action: ActivityAction;
  details: string;
  createdAt: string;
}

export interface WorkLogDTO {
  id: string;
  taskId: string;
  taskTitle: string;
  person: string;
  date: string; // YYYY-MM-DD
  hoursSpent: number;
  progressAfter: number;
  note: string;
  createdAt: string;
}

export interface SettingsDTO {
  id: string;
  currentUser: string;
  roleTitle: string;
  theme: 'light' | 'dark';
  dailyTargetHours: number;
  defaultView: 'table' | 'grid';
  teamMembers: string[];
}
