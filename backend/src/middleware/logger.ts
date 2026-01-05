import { Request, Response, NextFunction } from 'express';

export const logger = (req: Request, _res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.url;
  const ip = req.ip;

  // Log request (exclude sensitive data like amounts, personal notes per constitution)
  console.log(`[${timestamp}] ${method} ${url} - IP: ${ip}`);

  next();
};
