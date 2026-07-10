import { Router, Response } from 'express';
import Joi from 'joi';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { successResponse, errorResponse } from '../utils/response';
import * as moodService from '../services/moodService';

const router = Router();

const createMoodSchema = Joi.object({
  childId: Joi.string().optional(),
  mood: Joi.string().optional(),
  moodScore: Joi.number().min(1).max(10).optional(),
  content: Joi.string().optional(),
  recordDate: Joi.date().optional(),
});

const updateMoodSchema = Joi.object({
  mood: Joi.string().optional(),
  moodScore: Joi.number().min(1).max(10).optional(),
  content: Joi.string().optional(),
});

router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = createMoodSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const recordDate = value.recordDate ? new Date(value.recordDate) : new Date();
    const record = await moodService.createMoodRecord(req.user.id, {
      ...value,
      recordDate,
    });
    successResponse(res, record, '记录心情成功');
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
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
    const childId = req.query.childId as string | undefined;

    const result = await moodService.getMoodRecords(
      req.user.id,
      page,
      limit,
      startDate,
      endDate,
      childId
    );
    successResponse(res, result, '获取心情记录成功');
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

    const record = await moodService.getMoodRecordById(req.user.id, req.params.id as string);
    if (!record) {
      errorResponse(res, '心情记录不存在', undefined, 404);
      return;
    }

    successResponse(res, record, '获取心情记录成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = updateMoodSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const record = await moodService.updateMoodRecord(req.user.id, req.params.id as string, value);
    if (!record) {
      errorResponse(res, '心情记录不存在', undefined, 404);
      return;
    }

    successResponse(res, record, '更新心情记录成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const result = await moodService.deleteMoodRecord(req.user.id, req.params.id as string);
    if (!result) {
      errorResponse(res, '心情记录不存在', undefined, 404);
      return;
    }

    successResponse(res, null, '删除心情记录成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.get('/statistics/overview', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const startDate = new Date(req.query.startDate as string || new Date().setDate(new Date().getDate() - 30));
    const endDate = new Date(req.query.endDate as string || new Date());
    const childId = req.query.childId as string | undefined;

    const statistics = await moodService.getMoodStatistics(req.user.id, startDate, endDate, childId);
    successResponse(res, statistics, '获取心情统计成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

export default router;
