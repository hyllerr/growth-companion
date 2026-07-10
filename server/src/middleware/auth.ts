import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { unauthorizedResponse } from '../utils/response';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    phone: string;
  };
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      unauthorizedResponse(res, '缺少认证令牌');
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded) {
      unauthorizedResponse(res, '认证令牌无效或已过期');
      return;
    }

    req.user = {
      id: decoded.userId,
      phone: decoded.phone,
    };

    next();
  } catch (error) {
    unauthorizedResponse(res, '认证失败');
  }
};
