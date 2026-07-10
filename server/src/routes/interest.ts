import { Router, Response } from 'express';
import Joi from 'joi';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';
import { successResponse, errorResponse } from '../utils/response';
import * as interestService from '../services/interestService';

const router = Router();

const createWorkSchema = Joi.object({
  childId: Joi.string().optional(),
  title: Joi.string().required().messages({
    'any.required': '作品标题不能为空',
  }),
  category: Joi.string().required().messages({
    'any.required': '作品分类不能为空',
  }),
  imageUrl: Joi.string().optional(),
});

const updateWorkSchema = Joi.object({
  title: Joi.string().optional(),
  category: Joi.string().optional(),
  tags: Joi.array().items(Joi.string()).optional(),
});

router.post('/', authMiddleware, uploadSingle('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = createWorkSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    let imageUrl = value.imageUrl;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    if (!imageUrl) {
      errorResponse(res, '请上传作品图片', undefined, 400);
      return;
    }

    const work = await interestService.createWork(req.user.id, {
      ...value,
      imageUrl,
    });
    successResponse(res, work, '上传作品成功');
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
    const category = req.query.category as string | undefined;
    const childId = req.query.childId as string | undefined;

    const result = await interestService.getWorks(req.user.id, page, limit, category, childId);
    successResponse(res, result, '获取作品列表成功');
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

    const work = await interestService.getWorkById(req.user.id, req.params.id as string);
    if (!work) {
      errorResponse(res, '作品不存在', undefined, 404);
      return;
    }

    successResponse(res, work, '获取作品详情成功');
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

    const { error, value } = updateWorkSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const work = await interestService.updateWork(req.user.id, req.params.id as string, value);
    if (!work) {
      errorResponse(res, '作品不存在', undefined, 404);
      return;
    }

    successResponse(res, work, '更新作品成功');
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

    const result = await interestService.deleteWork(req.user.id, req.params.id as string);
    if (!result) {
      errorResponse(res, '作品不存在', undefined, 404);
      return;
    }

    successResponse(res, null, '删除作品成功');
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

    const statistics = await interestService.getWorkStatistics(req.user.id, startDate, endDate, childId);
    successResponse(res, statistics, '获取作品统计成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

export default router;
