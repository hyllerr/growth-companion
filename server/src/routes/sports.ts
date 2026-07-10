import { Router, Response } from 'express';
import Joi from 'joi';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { successResponse, errorResponse } from '../utils/response';
import * as sportsService from '../services/sportsService';

const router = Router();

const createSportsSchema = Joi.object({
  childId: Joi.string().optional(),
  type: Joi.string().required().messages({
    'any.required': '运动类型不能为空',
  }),
  duration: Joi.number().min(1).required().messages({
    'number.min': '运动时长不能少于1分钟',
    'any.required': '运动时长不能为空',
  }),
  count: Joi.number().min(0).optional(),
  note: Joi.string().optional(),
  recordDate: Joi.date().optional(),
});

const updateSportsSchema = Joi.object({
  type: Joi.string().optional(),
  duration: Joi.number().min(1).optional(),
  count: Joi.number().min(0).optional(),
  note: Joi.string().optional(),
  recordDate: Joi.date().optional(),
});

router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = createSportsSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const recordDate = value.recordDate ? new Date(value.recordDate) : new Date();
    const record = await sportsService.createSportsRecord(req.user.id, {
      ...value,
      recordDate,
    });
    successResponse(res, record, '创建运动记录成功');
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
    const type = req.query.type as string | undefined;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
    const childId = req.query.childId as string | undefined;

    const result = await sportsService.getSportsRecords(
      req.user.id,
      page,
      limit,
      type,
      startDate,
      endDate,
      childId
    );
    successResponse(res, result, '获取运动记录成功');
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

    const record = await sportsService.getSportsRecordById(req.user.id, req.params.id as string);
    if (!record) {
      errorResponse(res, '运动记录不存在', undefined, 404);
      return;
    }

    successResponse(res, record, '获取运动记录成功');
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

    const { error, value } = updateSportsSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const record = await sportsService.updateSportsRecord(req.user.id, req.params.id as string, value);
    if (!record) {
      errorResponse(res, '运动记录不存在', undefined, 404);
      return;
    }

    successResponse(res, record, '更新运动记录成功');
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

    const result = await sportsService.deleteSportsRecord(req.user.id, req.params.id as string);
    if (!result) {
      errorResponse(res, '运动记录不存在', undefined, 404);
      return;
    }

    successResponse(res, null, '删除运动记录成功');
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

    const statistics = await sportsService.getSportsStatistics(req.user.id, startDate, endDate, childId);
    successResponse(res, statistics, '获取运动统计成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

export default router;
