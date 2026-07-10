import { Router, Request, Response } from 'express';
import Joi from 'joi';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { successResponse, errorResponse } from '../utils/response';
import * as userService from '../services/userService';

const router = Router();

const registerSchema = Joi.object({
  phone: Joi.string().pattern(/^1[3-9]\d{9}$/).required().messages({
    'string.pattern.base': '手机号格式不正确',
    'any.required': '手机号不能为空',
  }),
  password: Joi.string().min(6).max(20).required().messages({
    'string.min': '密码长度不能少于6位',
    'string.max': '密码长度不能超过20位',
    'any.required': '密码不能为空',
  }),
  nickname: Joi.string().min(2).max(20).required().messages({
    'string.min': '昵称长度不能少于2位',
    'string.max': '昵称长度不能超过20位',
    'any.required': '昵称不能为空',
  }),
});

const loginSchema = Joi.object({
  phone: Joi.string().pattern(/^1[3-9]\d{9}$/).required().messages({
    'string.pattern.base': '手机号格式不正确',
    'any.required': '手机号不能为空',
  }),
  password: Joi.string().required().messages({
    'any.required': '密码不能为空',
  }),
});

const updateUserSchema = Joi.object({
  nickname: Joi.string().min(2).max(20).optional(),
  avatar: Joi.string().optional(),
  childName: Joi.string().optional(),
  childAge: Joi.number().min(0).max(18).optional(),
  childGender: Joi.string().valid('boy', 'girl').optional(),
});

const childSchema = Joi.object({
  name: Joi.string().min(1).max(20).required(),
  age: Joi.number().min(0).max(18).required(),
  gender: Joi.string().valid('boy', 'girl').required(),
  avatar: Joi.string().optional(),
});

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const result = await userService.registerUser(
      value.phone,
      value.password,
      value.nickname
    );
    successResponse(res, result, '注册成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, err.statusCode || 400);
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const result = await userService.loginUser(value.phone, value.password);
    successResponse(res, result, '登录成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, err.statusCode || 400);
  }
});

router.get('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const user = await userService.getUserById(req.user.id);
    if (!user) {
      errorResponse(res, '用户不存在', undefined, 404);
      return;
    }

    successResponse(res, user, '获取用户信息成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.put('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = updateUserSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const user = await userService.updateUser(req.user.id, value);
    successResponse(res, user, '更新用户信息成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.put('/child-info', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const user = await userService.updateChildInfo(req.user.id, req.body);
    successResponse(res, user, '更新孩子信息成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.get('/children', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const children = await userService.getChildren(req.user.id);
    successResponse(res, children, '获取孩子列表成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.post('/children', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = childSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const child = await userService.addChild(req.user.id, value);
    successResponse(res, child, '添加孩子成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.put('/children/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const { error, value } = childSchema.validate(req.body);
    if (error) {
      errorResponse(res, '参数验证失败', error.details[0].message, 400);
      return;
    }

    const child = await userService.updateChild(String(req.params.id), value);
    if (!child) {
      errorResponse(res, '孩子不存在', undefined, 404);
      return;
    }
    successResponse(res, child, '更新孩子信息成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

router.delete('/children/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      errorResponse(res, '用户未认证', undefined, 401);
      return;
    }

    const result = await userService.deleteChild(String(req.params.id));
    if (!result) {
      errorResponse(res, '孩子不存在', undefined, 404);
      return;
    }
    successResponse(res, null, '删除孩子成功');
  } catch (err: any) {
    errorResponse(res, err.message, undefined, 500);
  }
});

export default router;
