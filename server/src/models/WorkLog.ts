import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkLogDocument extends Document {
  taskId: string;
  taskTitle: string;
  person: string;
  date: string;
  hoursSpent: number;
  progressAfter: number;
  note: string;
  createdAt: Date;
}

const WorkLogSchema = new Schema<IWorkLogDocument>(
  {
    taskId: { type: String, required: true },
    taskTitle: { type: String, required: true },
    person: { type: String, required: true },
    date: { type: String, required: true },
    hoursSpent: { type: Number, required: true, min: 0.25, max: 24 },
    progressAfter: { type: Number, required: true, min: 0, max: 100 },
    note: { type: String, default: '', trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const WorkLogModel = mongoose.model<IWorkLogDocument>('WorkLog', WorkLogSchema);
