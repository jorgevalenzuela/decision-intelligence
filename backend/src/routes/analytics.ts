import { Router, Request, Response } from 'express';
import { getAnalyticsSummary } from '../services/decisionService';

const router = Router();

// GET /api/analytics/summary
router.get('/summary', (_req: Request, res: Response) => {
  res.json(getAnalyticsSummary());
});

export default router;
