import { Router } from 'express';
import transactionRoutes from './transactions.js';
import categoryRoutes from './categories.js';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
router.use('/transactions', transactionRoutes);
router.use('/categories', categoryRoutes);

export default router;
