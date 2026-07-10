import { Response } from 'express';
import { ApiResponse } from '../types';

export const successResponse = <T>(
  res: Response,
  data?: T,
  message: string = '操作成功'
): void => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
  };
  res.status(200).json(response);
};

export const errorResponse = (
  res: Response,
  message: string = '操作失败',
  error?: string,
  statusCode: number = 400
): void => {
  const response: ApiResponse = {
    success: false,
    message,
    error,
  };
  res.status(statusCode).json(response);
};

export const notFoundResponse = (
  res: Response,
  message: string = '资源未找到'
): void => {
  errorResponse(res, message, undefined, 404);
};

export const unauthorizedResponse = (
  res: Response,
  message: string = '未授权访问'
): void => {
  errorResponse(res, message, undefined, 401);
};

export const serverErrorResponse = (
  res: Response,
  message: string = '服务器内部错误'
): void => {
  errorResponse(res, message, undefined, 500);
};
