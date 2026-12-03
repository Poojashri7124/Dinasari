import { dataStore } from '../store/dataStore.js';
const VALID_PRIORITIES = ['High', 'Medium', 'Low'];
const VALID_STATUSES = ['Not Started', 'In Progress', 'Completed'];
function validateTaskInput(body, isPartial = false) {
    if (!isPartial || body.title !== undefined) {
        if (typeof body.title !== 'string' || body.title.trim().length < 2) {
            return 'Task title must be at least 2 characters long.';
        }
    }
    if (!isPartial || body.assignedTo !== undefined) {
        if (typeof body.assignedTo !== 'string' || body.assignedTo.trim().length < 2) {
            return 'Assigned person is required.';
        }
    }
    if (!isPartial || body.startDate !== undefined) {
        if (typeof body.startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.startDate)) {
            return 'Valid start date (YYYY-MM-DD) is required.';
        }
    }
    if (!isPartial || body.dueDate !== undefined) {
        if (typeof body.dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
            return 'Valid due date (YYYY-MM-DD) is required.';
        }
    }
    if (body.startDate && body.dueDate && body.dueDate < body.startDate) {
        return 'Due date cannot be earlier than start date.';
    }
    if (body.priority !== undefined && !VALID_PRIORITIES.includes(body.priority)) {
        return 'Priority must be High, Medium, or Low.';
    }
    if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
        return 'Status must be Not Started, In Progress, or Completed.';
    }
    if (body.progress !== undefined) {
        const p = Number(body.progress);
        if (Number.isNaN(p) || p < 0 || p > 100) {
            return 'Progress must be a number between 0 and 100.';
        }
    }
    return null;
}
export async function getTasks(_req, res) {
    try {
        const tasks = await dataStore.getTasks();
        res.json({ tasks });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch tasks', error: String(err) });
    }
}
export async function createTask(req, res) {
    try {
        const errorMsg = validateTaskInput(req.body, false);
        if (errorMsg) {
            res.status(400).json({ message: errorMsg });
            return;
        }
        const { title, description = '', assignedTo, startDate, dueDate, priority = 'Medium', status = 'Not Started', progress = status === 'Completed' ? 100 : status === 'In Progress' ? 25 : 0, actor, } = req.body;
        const task = await dataStore.createTask({
            title: title.trim(),
            description: String(description).trim(),
            assignedTo: assignedTo.trim(),
            startDate,
            dueDate,
            priority,
            status,
            progress: Number(progress),
            actor,
        });
        res.status(201).json({ task });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to create task', error: String(err) });
    }
}
export async function updateTask(req, res) {
    try {
        const id = String(req.params.id);
        const existing = await dataStore.getTaskById(id);
        if (!existing) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }
        const mergedDates = {
            ...req.body,
            startDate: req.body.startDate ?? existing.startDate,
            dueDate: req.body.dueDate ?? existing.dueDate,
        };
        const errorMsg = validateTaskInput(mergedDates, true);
        if (errorMsg) {
            res.status(400).json({ message: errorMsg });
            return;
        }
        const updates = {};
        if (req.body.title !== undefined)
            updates.title = String(req.body.title).trim();
        if (req.body.description !== undefined)
            updates.description = String(req.body.description).trim();
        if (req.body.assignedTo !== undefined)
            updates.assignedTo = String(req.body.assignedTo).trim();
        if (req.body.startDate !== undefined)
            updates.startDate = req.body.startDate;
        if (req.body.dueDate !== undefined)
            updates.dueDate = req.body.dueDate;
        if (req.body.priority !== undefined)
            updates.priority = req.body.priority;
        if (req.body.status !== undefined)
            updates.status = req.body.status;
        if (req.body.progress !== undefined)
            updates.progress = Number(req.body.progress);
        const task = await dataStore.updateTask(id, updates, req.body.actor);
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }
        res.json({ task });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to update task', error: String(err) });
    }
}
export async function updateTaskStatus(req, res) {
    try {
        const id = String(req.params.id);
        const { status, progress, actor } = req.body;
        if (!VALID_STATUSES.includes(status)) {
            res.status(400).json({ message: 'Invalid status value' });
            return;
        }
        const updates = { status };
        if (progress !== undefined) {
            const p = Number(progress);
            if (Number.isNaN(p) || p < 0 || p > 100) {
                res.status(400).json({ message: 'Progress must be between 0 and 100' });
                return;
            }
            updates.progress = p;
        }
        const task = await dataStore.updateTask(id, updates, actor);
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }
        res.json({ task });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to update task status', error: String(err) });
    }
}
export async function deleteTask(req, res) {
    try {
        const id = String(req.params.id);
        const actor = typeof req.query.actor === 'string' ? req.query.actor : undefined;
        const deleted = await dataStore.deleteTask(id, actor);
        if (!deleted) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }
        res.json({ deletedId: id });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to delete task', error: String(err) });
    }
}
