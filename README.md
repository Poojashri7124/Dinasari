# PulseWork — MERN Work Tracker Application

A modern, responsive Work Tracker web application built with **React**, **TypeScript**, **Tailwind CSS**, **Redux Toolkit**, **React Router**, **Express**, and **MongoDB (Mongoose)**.

## Features

- **Dashboard**: Summary cards (Total, Completed, Pending, Overdue), task completion percentage, daily work tracking bar chart, status distribution donut chart, upcoming deadlines & overdue highlights, tasks-by-status quick view, and recent activity feed.
- **Task Management**: Full CRUD (Add, Edit, Delete, inline status updates, progress percentage slider) with client & server form validation.
- **Work Tracking**: Log daily hours and progress updates per task, highlight overdue tasks with day counts, and monitor upcoming deadlines.
- **Search, Filter & Sort**: Search tasks by title, filter by status, priority, and assigned person, and sort by due date or priority (ascending/descending).
- **Pages**: Dashboard (`/`), All Tasks (`/tasks`), My Tasks (`/my-tasks`), Completed Tasks (`/completed`), Reports (`/reports`), and Settings (`/settings`).
- **UI & Theme**: Responsive sidebar navigation (desktop & mobile drawer), Table & Card Grid views, Light and Dark mode, plus loading, error, and empty states.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm run install:all
   ```

2. **Configure MongoDB (optional)**:
   - By default the server attempts to connect to `MONGO_URI` (defaults to `mongodb://127.0.0.1:27017/work_tracker` — see `server/.env.example`).
   - If MongoDB is not running locally, the server automatically falls back to persistent file storage at `server/data/db.json` so all CRUD operations remain functional and persistent.

3. **Run development servers** (Express API on `http://localhost:5000` + Vite React app on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

4. **Production build**:
   ```bash
   npm run build
   ```
