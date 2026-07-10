import { Router, Response } from 'express';
import Joi from 'joi';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';
import { successResponse, errorResponse } from '../utils/response';
import * as studyService from '../services/studyService';

const router = Router();

const createStudySchema = Joi.object({
  childId: Joi.string().optional(),
  subject: Joi.string().required().messages({
    'any.required': '学科不能为空',
  }),
  questionText: Joi.string().optional(),
  imageUrl: Joi.string().optional(),
});

const updateStudySchema = Joi.object({
  subject: Joi.string().optional(),
  questionText: Joi.string().optional(),
  mastered: Joi.boolean().optional(),
});

router.post('/', authMiddleware, uploadSingle('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = createStudySchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    let imageUrl = value.imageUrl;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const record = await studyService.createStudyRecord(req.user.id, {
      ...value,
      imageUrl,
    });
    successResponse(res, record, '创建学习记录成功');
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
    const subject = req.query.subject as string | undefined;
    const childId = req.query.childId as string | undefined;

    const result = await studyService.getStudyRecords(req.user.id, page, limit, subject, childId);
    successResponse(res, result, '获取学习记录成功');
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

    const record = await studyService.getStudyRecordById(req.user.id, req.params.id as string);
    if (!record) {
      errorResponse(res, '学习记录不存在', undefined, 404);
      return;
    }

    successResponse(res, record, '获取学习记录成功');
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

    const { error, value } = updateStudySchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const record = await studyService.updateStudyRecord(req.user.id, req.params.id as string, value);
    if (!record) {
      errorResponse(res, '学习记录不存在', undefined, 404);
      return;
    }

    successResponse(res, record, '更新学习记录成功');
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

    const result = await studyService.deleteStudyRecord(req.user.id, req.params.id as string);
    if (!result) {
      errorResponse(res, '学习记录不存在', undefined, 404);
      return;
    }

    successResponse(res, null, '删除学习记录成功');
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

    const statistics = await studyService.getStudyStatistics(req.user.id, startDate, endDate, childId);
    successResponse(res, statistics, '获取学习统计成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

export default router;
