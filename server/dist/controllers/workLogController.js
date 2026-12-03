import { dataStore } from '../store/dataStore.js';
export async function getWorkLogs(_req, res) {
    try {
        const workLogs = await dataStore.getWorkLogs();
        res.json({ workLogs });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch work logs', error: String(err) });
    }
}
export async function createWorkLog(req, res) {
    try {
        const { taskId, person, date, hoursSpent, progressAfter, note = '' } = req.body;
        if (!taskId || typeof taskId !== 'string') {
            res.status(400).json({ message: 'Task selection is required.' });
            return;
        }
        if (!person || typeof person !== 'string' || person.trim().length < 2) {
            res.status(400).json({ message: 'Person name is required.' });
            return;
        }
        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            res.status(400).json({ message: 'Valid date (YYYY-MM-DD) is required.' });
            return;
        }
        const hours = Number(hoursSpent);
        if (Number.isNaN(hours) || hours <= 0 || hours > 24) {
            res.status(400).json({ message: 'Hours spent must be between 0.25 and 24.' });
            return;
        }
        const progress = Number(progressAfter);
        if (Number.isNaN(progress) || progress < 0 || progress > 100) {
            res.status(400).json({ message: 'Progress must be between 0 and 100.' });
            return;
        }
        const result = await dataStore.addWorkLog({
            taskId,
            person: person.trim(),
            date,
            hoursSpent: hours,
            progressAfter: progress,
            note: String(note).trim(),
        });
        if (!result) {
            res.status(404).json({ message: 'Associated task not found.' });
            return;
        }
        res.status(201).json(result);
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to log daily work', error: String(err) });
    }
}
