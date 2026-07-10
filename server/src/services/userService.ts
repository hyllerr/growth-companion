import { IUser, IChild } from '../types';
import { hashPassword, comparePassword as comparePasswordUtil } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AppError } from '../middleware/error';
import {
  createRecord,
  findOne,
  findById,
  updateById,
  find,
  deleteById,
} from './dbService';

export const registerUser = async (
  phone: string,
  password: string,
  nickname: string
): Promise<{ user: IUser; token: string }> => {
  const existingUser = await findOne<IUser>('users', { phone });
  if (existingUser) {
    throw new AppError('该手机号已被注册', 400);
  }

  const hashedPassword = await hashPassword(password);

  const user = await createRecord<IUser>('users', {
    phone,
    password: hashedPassword,
    nickname,
  });

  const token = generateToken({
    userId: user.id,
    phone: user.phone,
  });

  const userWithoutPassword = { ...user };
  delete userWithoutPassword.password;

  return { user: userWithoutPassword, token };
};

export const loginUser = async (
  phone: string,
  password: string
): Promise<{ user: IUser; token: string }> => {
  const user = await findOne<IUser>('users', { phone });
  if (!user || !user.password) {
    throw new AppError('手机号或密码错误', 401);
  }

  const isPasswordValid = await comparePasswordUtil(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('手机号或密码错误', 401);
  }

  const token = generateToken({
    userId: user.id,
    phone: user.phone,
  });

  const userWithoutPassword = { ...user };
  delete userWithoutPassword.password;

  return { user: userWithoutPassword, token };
};

export const getUserById = async (userId: string): Promise<IUser | undefined> => {
  const user = await findById<IUser>('users', userId);
  if (user) {
    delete user.password;
  }
  return user;
};

export const updateUser = async (
  userId: string,
  updateData: Partial<IUser>
): Promise<IUser | undefined> => {
  if (updateData.password) {
    updateData.password = await hashPassword(updateData.password);
  }

  const updated = await updateById<IUser>('users', userId, updateData);
  if (updated) {
    delete updated.password;
  }
  return updated;
};

export const updateChildInfo = async (
  userId: string,
  childInfo: {
    childName?: string;
    childAge?: number;
    childGender?: 'boy' | 'girl';
  }
): Promise<IUser | undefined> => {
  const updated = await updateById<IUser>('users', userId, childInfo);
  if (updated) {
    delete updated.password;
  }
  return updated;
};

export const getChildren = async (userId: string): Promise<IChild[]> => {
  return find<IChild>('children', { userId });
};

export const addChild = async (
  userId: string,
  data: Omit<IChild, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<IChild> => {
  return createRecord<IChild>('children', { userId, ...data });
};

export const updateChild = async (
  childId: string,
  data: Partial<Omit<IChild, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<IChild | undefined> => {
  return updateById<IChild>('children', childId, data);
};

export const deleteChild = async (childId: string): Promise<boolean> => {
  return deleteById<IChild>('children', childId);
};
