import { TaskFormValues, WorkLogFormValues } from '../types';

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export function validateTaskForm(values: TaskFormValues): ValidationErrors<TaskFormValues> {
  const errors: ValidationErrors<TaskFormValues> = {};

  if (!values.title.trim()) {
    errors.title = 'Task title is required.';
  } else if (values.title.trim().length < 3) {
    errors.title = 'Task title must be at least 3 characters.';
  } else if (values.title.trim().length > 160) {
    errors.title = 'Task title cannot exceed 160 characters.';
  }

  if (!values.assignedTo.trim()) {
    errors.assignedTo = 'Please assign this task to someone.';
  }

  if (!values.startDate) {
    errors.startDate = 'Start date is required.';
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date is required.';
  }

  if (values.startDate && values.dueDate && values.dueDate < values.startDate) {
    errors.dueDate = 'Due date must be on or after the start date.';
  }

  if (Number.isNaN(values.progress) || values.progress < 0 || values.progress > 100) {
    errors.progress = 'Progress must be between 0% and 100%.';
  }

  return errors;
}

export function validateWorkLogForm(
  values: WorkLogFormValues
): ValidationErrors<WorkLogFormValues> {
  const errors: ValidationErrors<WorkLogFormValues> = {};

  if (!values.taskId) {
    errors.taskId = 'Select a task to log work against.';
  }
  if (!values.person.trim()) {
    errors.person = 'Team member name is required.';
  }
  if (!values.date) {
    errors.date = 'Work date is required.';
  }
  if (Number.isNaN(values.hoursSpent) || values.hoursSpent <= 0 || values.hoursSpent > 24) {
    errors.hoursSpent = 'Hours spent must be between 0.25 and 24.';
  }
  if (Number.isNaN(values.progressAfter) || values.progressAfter < 0 || values.progressAfter > 100) {
    errors.progressAfter = 'Progress must be between 0 and 100%.';
  }

  return errors;
}
