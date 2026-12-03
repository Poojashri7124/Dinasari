import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './store/hooks';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus,
} from './store/tasksSlice';
import { fetchActivities } from './store/activitiesSlice';
import { fetchWorkLogs, logDailyWork } from './store/workLogsSlice';
import { fetchSettings } from './store/settingsSlice';
import { Task, TaskFormValues, TaskStatus, WorkLogFormValues } from './types';
import { AppLayout } from './components/layout/AppLayout';
import { TaskModal } from './components/tasks/TaskModal';
import { DailyWorkModal } from './components/tasks/DailyWorkModal';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { DashboardPage } from './pages/DashboardPage';
import { AllTasksPage } from './pages/AllTasksPage';
import { MyTasksPage } from './pages/MyTasksPage';
import { CompletedTasksPage } from './pages/CompletedTasksPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector((s) => s.tasks.items);
  const mutating = useAppSelector((s) => s.tasks.mutating);
  const loggingWork = useAppSelector((s) => s.workLogs.submitting);
  const { currentUser, teamMembers } = useAppSelector((s) => s.settings.data);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [workModalOpen, setWorkModalOpen] = useState(false);
  const [workTargetTask, setWorkTargetTask] = useState<Task | null>(null);

  const loadAllData = useCallback(() => {
    dispatch(fetchTasks());
    dispatch(fetchActivities(30));
    dispatch(fetchWorkLogs());
    dispatch(fetchSettings());
  }, [dispatch]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleOpenLogWork = (task?: Task) => {
    setWorkTargetTask(task ?? null);
    setWorkModalOpen(true);
  };

  const handleTaskSubmit = async (values: TaskFormValues) => {
    if (editingTask) {
      const res = await dispatch(
        updateTask({
          id: editingTask.id,
          updates: { ...values, actor: currentUser },
        })
      );
      if (updateTask.fulfilled.match(res)) {
        setTaskModalOpen(false);
        dispatch(fetchActivities(30));
      }
    } else {
      const res = await dispatch(createTask({ ...values, actor: currentUser }));
      if (createTask.fulfilled.match(res)) {
        setTaskModalOpen(false);
        dispatch(fetchActivities(30));
      }
    }
  };

  const handleStatusChange = async (task: Task, status: TaskStatus) => {
    const nextProgress =
      status === 'Completed'
        ? 100
        : status === 'Not Started'
        ? 0
        : task.progress === 0 || task.progress === 100
        ? 25
        : task.progress;

    const res = await dispatch(
      updateTaskStatus({
        id: task.id,
        status,
        progress: nextProgress,
        actor: currentUser,
      })
    );
    if (updateTaskStatus.fulfilled.match(res)) {
      dispatch(fetchActivities(30));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    const res = await dispatch(deleteTask({ id: deletingTask.id, actor: currentUser }));
    if (deleteTask.fulfilled.match(res)) {
      setDeletingTask(null);
      dispatch(fetchActivities(30));
    }
  };

  const handleWorkLogSubmit = async (values: WorkLogFormValues) => {
    const res = await dispatch(logDailyWork(values));
    if (logDailyWork.fulfilled.match(res)) {
      setWorkModalOpen(false);
      dispatch(fetchActivities(30));
    }
  };

  return (
    <BrowserRouter>
      <AppLayout onNewTask={handleOpenNewTask} onLogWork={() => handleOpenLogWork()}>
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                onEditTask={handleOpenEditTask}
                onLogWork={handleOpenLogWork}
                onRetry={loadAllData}
              />
            }
          />
          <Route
            path="/tasks"
            element={
              <AllTasksPage
                onNewTask={handleOpenNewTask}
                onEditTask={handleOpenEditTask}
                onDeleteTask={setDeletingTask}
                onStatusChange={handleStatusChange}
                onLogWork={handleOpenLogWork}
                onRetry={loadAllData}
              />
            }
          />
          <Route
            path="/my-tasks"
            element={
              <MyTasksPage
                onNewTask={handleOpenNewTask}
                onEditTask={handleOpenEditTask}
                onDeleteTask={setDeletingTask}
                onStatusChange={handleStatusChange}
                onLogWork={handleOpenLogWork}
                onRetry={loadAllData}
              />
            }
          />
          <Route
            path="/completed"
            element={
              <CompletedTasksPage
                onEditTask={handleOpenEditTask}
                onDeleteTask={setDeletingTask}
                onStatusChange={handleStatusChange}
                onRetry={loadAllData}
              />
            }
          />
          <Route path="/reports" element={<ReportsPage onRetry={loadAllData} />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>

      <TaskModal
        open={taskModalOpen}
        editingTask={editingTask}
        defaultAssignee={currentUser}
        teamMembers={teamMembers}
        submitting={mutating}
        onClose={() => setTaskModalOpen(false)}
        onSubmit={handleTaskSubmit}
      />

      <DailyWorkModal
        open={workModalOpen}
        tasks={tasks}
        initialTask={workTargetTask}
        defaultPerson={currentUser}
        submitting={loggingWork}
        onClose={() => setWorkModalOpen(false)}
        onSubmit={handleWorkLogSubmit}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Task"
        description={
          deletingTask
            ? `Are you sure you want to delete "${deletingTask.title}"? This action cannot be undone.`
            : ''
        }
        loading={mutating}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </BrowserRouter>
  );
}

export default App;
