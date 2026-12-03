import mongoose, { Schema, Document } from 'mongoose';
import { TaskPriority, TaskStatus } from '../types/index.js';

export interface ITaskDocument extends Document {
  title: string;
  description: string;
  assignedTo: string;
  startDate: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITaskDocument>(
  {
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    assignedTo: { type: String, required: true, trim: true },
    startDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    status: { type: String, enum: ['Not Started', 'In Progress', 'Completed'], default: 'Not Started' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true }
);

export const TaskModel = mongoose.model<ITaskDocument>('Task', TaskSchema);
