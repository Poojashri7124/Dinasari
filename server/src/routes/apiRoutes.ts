import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { getActivities } from '../controllers/activityController.js';
import { createWorkLog, getWorkLogs } from '../controllers/workLogController.js';
import { getSettings, resetSeed, updateSettings } from '../controllers/settingsController.js';
import { isMongoConnected } from '../config/db.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    storage: isMongoConnected() ? 'mongodb' : 'json-fallback',
    timestamp: new Date().toISOString(),
  });
});

router.get('/tasks', getTasks);
router.post('/tasks', createTask);
router.put('/tasks/:id', updateTask);
router.patch('/tasks/:id/status', updateTaskStatus);
router.delete('/tasks/:id', deleteTask);

router.get('/activities', getActivities);

router.get('/work-logs', getWorkLogs);
router.post('/work-logs', createWorkLog);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

router.post('/seed/reset', resetSeed);

export default router;
