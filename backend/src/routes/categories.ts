import { Router, Request, Response, NextFunction } from 'express';
import { CategoryService } from '../services/CategoryService.js';

const router = Router();
const categoryService = new CategoryService();

// GET /api/categories - List all categories
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const type = req.query.type as 'income' | 'expense' | undefined;
    const categories = await categoryService.findAll(type);

    res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
});

export default router;
