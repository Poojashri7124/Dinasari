import mongoose, { Schema, Document } from 'mongoose';
import { ActivityAction } from '../types/index.js';

export interface IActivityDocument extends Document {
  taskId?: string;
  taskTitle: string;
  actor: string;
  action: ActivityAction;
  details: string;
  createdAt: Date;
}

const ActivitySchema = new Schema<IActivityDocument>(
  {
    taskId: { type: String },
    taskTitle: { type: String, required: true },
    actor: { type: String, required: true },
    action: {
      type: String,
      enum: ['created', 'updated', 'status_changed', 'progress_logged', 'deleted'],
      required: true,
    },
    details: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ActivityModel = mongoose.model<IActivityDocument>('Activity', ActivitySchema);
