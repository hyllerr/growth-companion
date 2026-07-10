import { Request, Response, NextFunction } from 'express';
import { serverErrorResponse, errorResponse } from '../utils/response';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const error = new AppError(`找不到 ${req.originalUrl} 这个路由`, 404);
  next(error);
};

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);

  if (err instanceof AppError) {
    errorResponse(res, err.message, undefined, err.statusCode);
    return;
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((val: any) => val.message);
    errorResponse(res, '数据验证失败', errors.join(', '), 400);
    return;
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    errorResponse(res, `${field} 已存在`, undefined, 400);
    return;
  }

  if (err.name === 'JsonWebTokenError') {
    errorResponse(res, '令牌无效', undefined, 401);
    return;
  }

  if (err.name === 'TokenExpiredError') {
    errorResponse(res, '令牌已过期', undefined, 401);
    return;
  }

  serverErrorResponse(res);
};
