import { Router, Request, Response } from 'express';
import * as svc from '../services/decisionService';

const router = Router();

// GET /api/decisions/project/:name  — must come before /:id
router.get('/project/:name', (req: Request, res: Response) => {
  const decisions = svc.getDecisionsByProject(req.params.name);
  res.json(decisions);
});

// GET /api/decisions
router.get('/', (_req: Request, res: Response) => {
  res.json(svc.getAllDecisions());
});

// GET /api/decisions/:id
router.get('/:id', (req: Request, res: Response) => {
  const decision = svc.getDecisionById(req.params.id);
  if (!decision) {
    res.status(404).json({ error: 'Decision not found' });
    return;
  }
  res.json(decision);
});

// POST /api/decisions
router.post('/', (req: Request, res: Response) => {
  const { project, title } = req.body;
  if (!project || !title) {
    res.status(400).json({ error: 'project and title are required' });
    return;
  }
  const decision = svc.createDecision(req.body);
  res.status(201).json(decision);
});

// PUT /api/decisions/:id
router.put('/:id', (req: Request, res: Response) => {
  const decision = svc.updateDecision(req.params.id, req.body);
  if (!decision) {
    res.status(404).json({ error: 'Decision not found' });
    return;
  }
  res.json(decision);
});

// DELETE /api/decisions/:id
router.delete('/:id', (req: Request, res: Response) => {
  const deleted = svc.deleteDecision(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Decision not found' });
    return;
  }
  res.status(204).send();
});

export default router;
