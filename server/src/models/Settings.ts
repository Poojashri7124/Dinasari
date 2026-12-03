import mongoose, { Schema, Document } from 'mongoose';

export interface ISettingsDocument extends Document {
  currentUser: string;
  roleTitle: string;
  theme: 'light' | 'dark';
  dailyTargetHours: number;
  defaultView: 'table' | 'grid';
  teamMembers: string[];
}

const SettingsSchema = new Schema<ISettingsDocument>({
  currentUser: { type: String, default: 'Alex Morgan' },
  roleTitle: { type: String, default: 'Product Engineering Lead' },
  theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  dailyTargetHours: { type: Number, default: 6, min: 1, max: 16 },
  defaultView: { type: String, enum: ['table', 'grid'], default: 'table' },
  teamMembers: {
    type: [String],
    default: ['Alex Morgan', 'Priya Nair', 'Liam Chen', 'Sofia Alvarez', 'Marcus Reed'],
  },
});

export const SettingsModel = mongoose.model<ISettingsDocument>('Settings', SettingsSchema);
