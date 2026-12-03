import { Request, Response } from 'express';
import { dataStore } from '../store/dataStore.js';

export async function getActivities(req: Request, res: Response): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 30;
    const activities = await dataStore.getActivities(limit);
    res.json({ activities });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch activities', error: String(err) });
  }
}
