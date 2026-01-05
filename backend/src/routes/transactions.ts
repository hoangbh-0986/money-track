import { Router, Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { TransactionService } from '../services/TransactionService.js';
import {
  createTransactionValidation,
  listTransactionsValidation,
} from '../middleware/validators/transactionValidator.js';

const router = Router();
const transactionService = new TransactionService();

// POST /api/transactions - Create a new transaction
router.post(
  '/',
  createTransactionValidation,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const transaction = await transactionService.create({
        type: req.body.type,
        amount: parseFloat(req.body.amount),
        transactionDate: new Date(req.body.transactionDate),
        categoryId: parseInt(req.body.categoryId, 10),
        notes: req.body.notes,
      });

      res.status(201).json(transaction);
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/transactions - List transactions with filters
router.get(
  '/',
  listTransactionsValidation,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const transactions = await transactionService.findAll({
        type: req.query.type as 'income' | 'expense' | undefined,
        categoryId: req.query.categoryId ? parseInt(req.query.categoryId as string, 10) : undefined,
        startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
        endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      });

      res.status(200).json(transactions);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
