import mongoose, { Schema } from 'mongoose';
const ActivitySchema = new Schema({
    taskId: { type: String },
    taskTitle: { type: String, required: true },
    actor: { type: String, required: true },
    action: {
        type: String,
        enum: ['created', 'updated', 'status_changed', 'progress_logged', 'deleted'],
        required: true,
    },
    details: { type: String, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });
export const ActivityModel = mongoose.model('Activity', ActivitySchema);
