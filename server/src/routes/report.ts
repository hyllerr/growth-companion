import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { successResponse, errorResponse } from '../utils/response';
import * as reportService from '../services/reportService';

const router = Router();

router.post('/generate', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const date = req.body.date ? new Date(req.body.date) : undefined;
    const report = await reportService.generateWeeklyReportForUser(req.user.id, date);
    successResponse(res, report, '生成周报成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await reportService.getWeeklyReports(req.user.id, page, limit);
    successResponse(res, result, '获取周报列表成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.get('/latest', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const report = await reportService.getLatestWeeklyReport(req.user.id);
    if (!report) {
      errorResponse(res, '暂无周报', undefined, 404);
      return;
    }

    successResponse(res, report, '获取最新周报成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const report = await reportService.getWeeklyReportById(req.user.id, req.params.id as string);
    if (!report) {
      errorResponse(res, '周报不存在', undefined, 404);
      return;
    }

    successResponse(res, report, '获取周报详情成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.get('/date/:date', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const date = new Date(req.params.date as string);
    const report = await reportService.getWeeklyReportByDate(req.user.id, date);
    if (!report) {
      errorResponse(res, '该周暂无周报', undefined, 404);
      return;
    }

    successResponse(res, report, '获取周报成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

export default router;
