import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface AppLayoutProps {
  children: React.ReactNode;
  onNewTask: () => void;
  onLogWork: () => void;
}

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Overview of team workload, task completion, and daily progress',
  },
  '/tasks': {
    title: 'All Tasks',
    subtitle: 'Create, search, filter, sort, and manage all team tasks',
  },
  '/my-tasks': {
    title: 'My Tasks',
    subtitle: 'Focus on tasks assigned directly to your profile',
  },
  '/completed': {
    title: 'Completed Tasks',
    subtitle: 'Archive of finished deliverables and milestones',
  },
  '/reports': {
    title: 'Reports & Analytics',
    subtitle: 'Weekly and monthly progress summaries, completion rates, and workload',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Configure your profile, theme, daily targets, and workspace data',
  },
};

export function AppLayout({ children, onNewTask, onLogWork }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/'];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onNewTask={onNewTask}
          onLogWork={onLogWork}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
