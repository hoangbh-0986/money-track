import { body, query, ValidationChain } from 'express-validator';

export const createTransactionValidation: ValidationChain[] = [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount')
    .matches(/^\d+(\.\d{1,2})?$/)
    .withMessage('Amount must be a decimal with up to 2 decimal places')
    .custom((value) => parseFloat(value) > 0)
    .withMessage('Amount must be greater than 0'),
  body('transactionDate')
    .isISO8601()
    .withMessage('Transaction date must be in YYYY-MM-DD format'),
  body('categoryId').isInt({ min: 1 }).withMessage('Category ID must be a positive integer'),
  body('notes').optional().isLength({ max: 2000 }).withMessage('Notes must be 2000 characters or less'),
];

export const listTransactionsValidation: ValidationChain[] = [
  query('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  query('categoryId').optional().isInt({ min: 1 }).withMessage('Category ID must be a positive integer'),
  query('startDate').optional().isISO8601().withMessage('Start date must be in YYYY-MM-DD format'),
  query('endDate').optional().isISO8601().withMessage('End date must be in YYYY-MM-DD format'),
];
