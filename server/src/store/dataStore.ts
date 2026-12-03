import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { isMongoConnected } from '../config/db.js';
import { TaskModel } from '../models/Task.js';
import { ActivityModel } from '../models/Activity.js';
import { WorkLogModel } from '../models/WorkLog.js';
import { SettingsModel } from '../models/Settings.js';
import { buildSeedData } from '../seed/initialData.js';
import {
  ActivityAction,
  ActivityDTO,
  SettingsDTO,
  TaskDTO,
  TaskPriority,
  TaskStatus,
  WorkLogDTO,
} from '../types/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface FileDatabase {
  tasks: TaskDTO[];
  activities: ActivityDTO[];
  workLogs: WorkLogDTO[];
  settings: SettingsDTO;
}

async function readFileDb(): Promise<FileDatabase> {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(raw) as FileDatabase;
  } catch {
    const seed = buildSeedData();
    await writeFileDb(seed);
    return seed;
  }
}

async function writeFileDb(data: FileDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function mapTaskDoc(doc: any): TaskDTO {
  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description ?? '',
    assignedTo: doc.assignedTo,
    startDate: doc.startDate,
    dueDate: doc.dueDate,
    priority: doc.priority,
    status: doc.status,
    progress: doc.progress ?? 0,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function mapActivityDoc(doc: any): ActivityDTO {
  return {
    id: String(doc._id),
    taskId: doc.taskId,
    taskTitle: doc.taskTitle,
    actor: doc.actor,
    action: doc.action,
    details: doc.details,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

function mapWorkLogDoc(doc: any): WorkLogDTO {
  return {
    id: String(doc._id),
    taskId: doc.taskId,
    taskTitle: doc.taskTitle,
    person: doc.person,
    date: doc.date,
    hoursSpent: doc.hoursSpent,
    progressAfter: doc.progressAfter,
    note: doc.note ?? '',
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

function mapSettingsDoc(doc: any): SettingsDTO {
  return {
    id: String(doc._id),
    currentUser: doc.currentUser,
    roleTitle: doc.roleTitle,
    theme: doc.theme,
    dailyTargetHours: doc.dailyTargetHours,
    defaultView: doc.defaultView,
    teamMembers: doc.teamMembers ?? [],
  };
}

export async function ensureSeeded(): Promise<void> {
  if (isMongoConnected()) {
    const taskCount = await TaskModel.countDocuments();
    if (taskCount === 0) {
      const seed = buildSeedData();
      const insertedTasks = await TaskModel.insertMany(
        seed.tasks.map(({ id: _id, ...rest }) => rest)
      );
      await ActivityModel.insertMany(
        seed.activities.map(({ id: _id, taskId, ...rest }) => ({
          ...rest,
          taskId: insertedTasks[0] ? String(insertedTasks[0]._id) : taskId,
        }))
      );
      await WorkLogModel.insertMany(
        seed.workLogs.map(({ id: _id, taskId, ...rest }, idx) => ({
          ...rest,
          taskId: insertedTasks[idx % insertedTasks.length]
            ? String(insertedTasks[idx % insertedTasks.length]._id)
            : taskId,
        }))
      );
      const settingsCount = await SettingsModel.countDocuments();
      if (settingsCount === 0) {
        const { id: _id, ...settingsRest } = seed.settings;
        await SettingsModel.create(settingsRest);
      }
      console.log('[Seed] Initialized MongoDB with sample work tracker data');
    }
    return;
  }

  await readFileDb();
}

export async function resetAllData(): Promise<FileDatabase> {
  const seed = buildSeedData();
  if (isMongoConnected()) {
    await Promise.all([
      TaskModel.deleteMany({}),
      ActivityModel.deleteMany({}),
      WorkLogModel.deleteMany({}),
      SettingsModel.deleteMany({}),
    ]);
    const insertedTasks = await TaskModel.insertMany(
      seed.tasks.map(({ id: _id, ...rest }) => rest)
    );
    const idMap = new Map<string, string>();
    seed.tasks.forEach((t, idx) => {
      if (insertedTasks[idx]) idMap.set(t.id, String(insertedTasks[idx]._id));
    });
    const insertedActs = await ActivityModel.insertMany(
      seed.activities.map(({ id: _id, taskId, ...rest }) => ({
        ...rest,
        taskId: taskId ? idMap.get(taskId) ?? taskId : undefined,
      }))
    );
    const insertedLogs = await WorkLogModel.insertMany(
      seed.workLogs.map(({ id: _id, taskId, ...rest }) => ({
        ...rest,
        taskId: idMap.get(taskId) ?? taskId,
      }))
    );
    const { id: _id, ...settingsRest } = seed.settings;
    const savedSettings = await SettingsModel.create(settingsRest);
    return {
      tasks: insertedTasks.map(mapTaskDoc),
      activities: insertedActs.map(mapActivityDoc),
      workLogs: insertedLogs.map(mapWorkLogDoc),
      settings: mapSettingsDoc(savedSettings),
    };
  }

  await writeFileDb(seed);
  return seed;
}

export const dataStore = {
  async getTasks(): Promise<TaskDTO[]> {
    if (isMongoConnected()) {
      const docs = await TaskModel.find().sort({ createdAt: -1 }).lean();
      return docs.map(mapTaskDoc);
    }
    const db = await readFileDb();
    return [...db.tasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getTaskById(id: string): Promise<TaskDTO | null> {
    if (isMongoConnected()) {
      const doc = await TaskModel.findById(id).lean();
      return doc ? mapTaskDoc(doc) : null;
    }
    const db = await readFileDb();
    return db.tasks.find((t) => t.id === id) ?? null;
  },

  async createTask(input: {
    title: string;
    description: string;
    assignedTo: string;
    startDate: string;
    dueDate: string;
    priority: TaskPriority;
    status: TaskStatus;
    progress: number;
    actor?: string;
  }): Promise<TaskDTO> {
    const normalizedProgress =
      input.status === 'Completed' ? 100 : input.status === 'Not Started' && input.progress === 100 ? 0 : input.progress;

    if (isMongoConnected()) {
      const doc = await TaskModel.create({
        title: input.title,
        description: input.description,
        assignedTo: input.assignedTo,
        startDate: input.startDate,
        dueDate: input.dueDate,
        priority: input.priority,
        status: input.status,
        progress: normalizedProgress,
      });
      const task = mapTaskDoc(doc);
      await this.addActivity({
        taskId: task.id,
        taskTitle: task.title,
        actor: input.actor || input.assignedTo,
        action: 'created',
        details: `Created task assigned to ${task.assignedTo} (${task.priority} priority)`,
      });
      return task;
    }

    const db = await readFileDb();
    const now = new Date().toISOString();
    const task: TaskDTO = {
      id: `task-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title,
      description: input.description,
      assignedTo: input.assignedTo,
      startDate: input.startDate,
      dueDate: input.dueDate,
      priority: input.priority,
      status: input.status,
      progress: normalizedProgress,
      createdAt: now,
      updatedAt: now,
    };
    db.tasks.unshift(task);
    if (!db.settings.teamMembers.includes(task.assignedTo)) {
      db.settings.teamMembers.push(task.assignedTo);
    }
    db.activities.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      taskId: task.id,
      taskTitle: task.title,
      actor: input.actor || task.assignedTo,
      action: 'created',
      details: `Created task assigned to ${task.assignedTo} (${task.priority} priority)`,
      createdAt: now,
    });
    await writeFileDb(db);
    return task;
  },

  async updateTask(
    id: string,
    updates: Partial<{
      title: string;
      description: string;
      assignedTo: string;
      startDate: string;
      dueDate: string;
      priority: TaskPriority;
      status: TaskStatus;
      progress: number;
    }>,
    actor?: string
  ): Promise<TaskDTO | null> {
    const existing = await this.getTaskById(id);
    if (!existing) return null;

    const nextStatus = updates.status ?? existing.status;
    let nextProgress = updates.progress !== undefined ? updates.progress : existing.progress;
    if (updates.status === 'Completed' && updates.progress === undefined) {
      nextProgress = 100;
    } else if (updates.status === 'Not Started' && updates.progress === undefined) {
      nextProgress = 0;
    } else if (updates.progress === 100 && updates.status === undefined) {
      // keep status or promote to Completed
    }

    const action: ActivityAction =
      updates.status && updates.status !== existing.status ? 'status_changed' : 'updated';
    const details =
      action === 'status_changed'
        ? `Changed status from ${existing.status} to ${nextStatus} (${nextProgress}%)`
        : `Updated task details (${nextProgress}% progress)`;

    if (isMongoConnected()) {
      const doc = await TaskModel.findByIdAndUpdate(
        id,
        { ...updates, status: nextStatus, progress: nextProgress },
        { new: true, runValidators: true }
      ).lean();
      if (!doc) return null;
      const updated = mapTaskDoc(doc);
      await this.addActivity({
        taskId: updated.id,
        taskTitle: updated.title,
        actor: actor || updated.assignedTo,
        action,
        details,
      });
      return updated;
    }

    const db = await readFileDb();
    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const now = new Date().toISOString();
    const updated: TaskDTO = {
      ...db.tasks[idx],
      ...updates,
      status: nextStatus,
      progress: nextProgress,
      updatedAt: now,
    };
    db.tasks[idx] = updated;
    if (!db.settings.teamMembers.includes(updated.assignedTo)) {
      db.settings.teamMembers.push(updated.assignedTo);
    }
    db.activities.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      taskId: updated.id,
      taskTitle: updated.title,
      actor: actor || updated.assignedTo,
      action,
      details,
      createdAt: now,
    });
    await writeFileDb(db);
    return updated;
  },

  async deleteTask(id: string, actor?: string): Promise<boolean> {
    const existing = await this.getTaskById(id);
    if (!existing) return false;

    if (isMongoConnected()) {
      await TaskModel.findByIdAndDelete(id);
      await this.addActivity({
        taskId: id,
        taskTitle: existing.title,
        actor: actor || existing.assignedTo,
        action: 'deleted',
        details: `Deleted task "${existing.title}"`,
      });
      return true;
    }

    const db = await readFileDb();
    db.tasks = db.tasks.filter((t) => t.id !== id);
    db.activities.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      taskId: id,
      taskTitle: existing.title,
      actor: actor || existing.assignedTo,
      action: 'deleted',
      details: `Deleted task "${existing.title}"`,
      createdAt: new Date().toISOString(),
    });
    await writeFileDb(db);
    return true;
  },

  async getActivities(limit = 30): Promise<ActivityDTO[]> {
    if (isMongoConnected()) {
      const docs = await ActivityModel.find().sort({ createdAt: -1 }).limit(limit).lean();
      return docs.map(mapActivityDoc);
    }
    const db = await readFileDb();
    return [...db.activities]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  },

  async addActivity(entry: Omit<ActivityDTO, 'id' | 'createdAt'>): Promise<ActivityDTO> {
    if (isMongoConnected()) {
      const doc = await ActivityModel.create(entry);
      return mapActivityDoc(doc);
    }
    const db = await readFileDb();
    const activity: ActivityDTO = {
      ...entry,
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    db.activities.unshift(activity);
    db.activities = db.activities.slice(0, 100);
    await writeFileDb(db);
    return activity;
  },

  async getWorkLogs(): Promise<WorkLogDTO[]> {
    if (isMongoConnected()) {
      const docs = await WorkLogModel.find().sort({ date: -1, createdAt: -1 }).lean();
      return docs.map(mapWorkLogDoc);
    }
    const db = await readFileDb();
    return [...db.workLogs].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  },

  async addWorkLog(input: {
    taskId: string;
    person: string;
    date: string;
    hoursSpent: number;
    progressAfter: number;
    note: string;
  }): Promise<{ workLog: WorkLogDTO; updatedTask: TaskDTO } | null> {
    const task = await this.getTaskById(input.taskId);
    if (!task) return null;

    const derivedStatus: TaskStatus =
      input.progressAfter >= 100
        ? 'Completed'
        : input.progressAfter > 0
        ? 'In Progress'
        : 'Not Started';

    if (isMongoConnected()) {
      const logDoc = await WorkLogModel.create({
        taskId: task.id,
        taskTitle: task.title,
        person: input.person,
        date: input.date,
        hoursSpent: input.hoursSpent,
        progressAfter: input.progressAfter,
        note: input.note,
      });
      const updatedDoc = await TaskModel.findByIdAndUpdate(
        task.id,
        { progress: input.progressAfter, status: derivedStatus },
        { new: true }
      ).lean();
      await this.addActivity({
        taskId: task.id,
        taskTitle: task.title,
        actor: input.person,
        action: 'progress_logged',
        details: `Logged ${input.hoursSpent}h of work and updated progress to ${input.progressAfter}%`,
      });
      return {
        workLog: mapWorkLogDoc(logDoc),
        updatedTask: mapTaskDoc(updatedDoc),
      };
    }

    const db = await readFileDb();
    const now = new Date().toISOString();
    const workLog: WorkLogDTO = {
      id: `log-${crypto.randomUUID().slice(0, 8)}`,
      taskId: task.id,
      taskTitle: task.title,
      person: input.person,
      date: input.date,
      hoursSpent: input.hoursSpent,
      progressAfter: input.progressAfter,
      note: input.note,
      createdAt: now,
    };
    db.workLogs.unshift(workLog);

    const idx = db.tasks.findIndex((t) => t.id === task.id);
    db.tasks[idx] = {
      ...db.tasks[idx],
      progress: input.progressAfter,
      status: derivedStatus,
      updatedAt: now,
    };

    db.activities.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      taskId: task.id,
      taskTitle: task.title,
      actor: input.person,
      action: 'progress_logged',
      details: `Logged ${input.hoursSpent}h of work and updated progress to ${input.progressAfter}%`,
      createdAt: now,
    });

    await writeFileDb(db);
    return { workLog, updatedTask: db.tasks[idx] };
  },

  async getSettings(): Promise<SettingsDTO> {
    if (isMongoConnected()) {
      const doc = await SettingsModel.findOne().lean();
      if (doc) return mapSettingsDoc(doc);
      const { id: _id, ...seedSettings } = buildSeedData().settings;
      const created = await SettingsModel.create(seedSettings);
      return mapSettingsDoc(created);
    }
    const db = await readFileDb();
    return db.settings;
  },

  async updateSettings(updates: Partial<Omit<SettingsDTO, 'id'>>): Promise<SettingsDTO> {
    if (isMongoConnected()) {
      const existing = await SettingsModel.findOne();
      if (!existing) {
        const created = await SettingsModel.create({ ...buildSeedData().settings, ...updates });
        return mapSettingsDoc(created);
      }
      const updated = await SettingsModel.findByIdAndUpdate(existing._id, updates, {
        new: true,
        runValidators: true,
      }).lean();
      return mapSettingsDoc(updated);
    }

    const db = await readFileDb();
    db.settings = { ...db.settings, ...updates };
    await writeFileDb(db);
    return db.settings;
  },
};
