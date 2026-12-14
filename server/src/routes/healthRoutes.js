import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/', (_req, res) => {
  const dbState = READY_STATE_LABELS[mongoose.connection.readyState] || 'unknown';
  res.json({
    success: true,
    data: {
      status: 'ok',
      database: dbState,
      uptimeSeconds: Math.round(process.uptime()),
    },
  });
});

export default router;
