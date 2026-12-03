import mongoose, { Schema } from 'mongoose';
const SettingsSchema = new Schema({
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
export const SettingsModel = mongoose.model('Settings', SettingsSchema);
