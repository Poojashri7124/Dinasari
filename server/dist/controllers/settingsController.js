import { dataStore, resetAllData } from '../store/dataStore.js';
export async function getSettings(_req, res) {
    try {
        const settings = await dataStore.getSettings();
        res.json({ settings });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load settings', error: String(err) });
    }
}
export async function updateSettings(req, res) {
    try {
        const { currentUser, roleTitle, theme, dailyTargetHours, defaultView, teamMembers } = req.body;
        const updates = {};
        if (currentUser !== undefined) {
            if (typeof currentUser !== 'string' || currentUser.trim().length < 2) {
                res.status(400).json({ message: 'Current user name must be at least 2 characters.' });
                return;
            }
            updates.currentUser = currentUser.trim();
        }
        if (roleTitle !== undefined)
            updates.roleTitle = String(roleTitle).trim();
        if (theme !== undefined) {
            if (theme !== 'light' && theme !== 'dark') {
                res.status(400).json({ message: 'Theme must be light or dark.' });
                return;
            }
            updates.theme = theme;
        }
        if (dailyTargetHours !== undefined) {
            const h = Number(dailyTargetHours);
            if (Number.isNaN(h) || h < 1 || h > 16) {
                res.status(400).json({ message: 'Daily target hours must be between 1 and 16.' });
                return;
            }
            updates.dailyTargetHours = h;
        }
        if (defaultView !== undefined) {
            if (defaultView !== 'table' && defaultView !== 'grid') {
                res.status(400).json({ message: 'Default view must be table or grid.' });
                return;
            }
            updates.defaultView = defaultView;
        }
        if (Array.isArray(teamMembers)) {
            updates.teamMembers = teamMembers
                .map((m) => String(m).trim())
                .filter((m) => m.length > 0);
        }
        const settings = await dataStore.updateSettings(updates);
        res.json({ settings });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to update settings', error: String(err) });
    }
}
export async function resetSeed(_req, res) {
    try {
        const data = await resetAllData();
        res.json(data);
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to reset sample data', error: String(err) });
    }
}
