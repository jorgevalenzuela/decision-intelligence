import express from 'express';
import cors from 'cors';
import decisionsRouter from './routes/decisions';
import analyticsRouter from './routes/analytics';

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: 'http://localhost:5174' }));
app.use(express.json());

app.use('/api/decisions', decisionsRouter);
app.use('/api/analytics', analyticsRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Decision Intelligence API running on http://localhost:${PORT}`);
});
