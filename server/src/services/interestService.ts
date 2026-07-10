import { IInterestRecord } from '../types';
import { generateWorkComment } from './aiService';
import {
  createRecord,
  find,
  findById,
  updateById,
  deleteById,
} from './dbService';

export const createWork = async (
  userId: string,
  data: {
    childId?: string;
    imageUrl: string;
    title: string;
    category: string;
  }
): Promise<IInterestRecord> => {
  const aiResult = await generateWorkComment(data.imageUrl, data.title, data.category);

  return createRecord<IInterestRecord>('interestRecords', {
    userId,
    childId: data.childId,
    imageUrl: data.imageUrl,
    title: data.title,
    category: data.category,
    aiComment: aiResult.aiComment,
    tags: aiResult.tags,
  });
};

export const getWorks = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
  category?: string,
  childId?: string
): Promise<{ works: IInterestRecord[]; total: number; page: number; limit: number }> => {
  let works = await find<IInterestRecord>('interestRecords', { userId });
  
  if (childId) {
    works = works.filter(w => w.childId === childId);
  }
  if (category) {
    works = works.filter(w => w.category === category);
  }

  works.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = works.length;
  const skip = (page - 1) * limit;
  const paginatedWorks = works.slice(skip, skip + limit);

  return { works: paginatedWorks, total, page, limit };
};

export const getWorkById = async (
  userId: string,
  workId: string
): Promise<IInterestRecord | undefined> => {
  const work = await findById<IInterestRecord>('interestRecords', workId);
  if (work && work.userId === userId) {
    return work;
  }
  return undefined;
};

export const updateWork = async (
  userId: string,
  workId: string,
  updateData: Partial<IInterestRecord>
): Promise<IInterestRecord | undefined> => {
  const work = await findById<IInterestRecord>('interestRecords', workId);
  if (!work || work.userId !== userId) {
    return undefined;
  }
  return updateById<IInterestRecord>('interestRecords', workId, updateData);
};

export const deleteWork = async (
  userId: string,
  workId: string
): Promise<boolean> => {
  const work = await findById<IInterestRecord>('interestRecords', workId);
  if (!work || work.userId !== userId) {
    return false;
  }
  return deleteById<IInterestRecord>('interestRecords', workId);
};

export const getWorkStatistics = async (
  userId: string,
  startDate: Date,
  endDate: Date,
  childId?: string
): Promise<{
  total: number;
  byCategory: Record<string, number>;
}> => {
  let works = await find<IInterestRecord>('interestRecords', { userId });
  
  if (childId) {
    works = works.filter(w => w.childId === childId);
  }
  
  works = works.filter(w => {
    const createdAt = new Date(w.createdAt);
    return createdAt >= startDate && createdAt <= endDate;
  });

  const byCategory: Record<string, number> = {};

  works.forEach((work) => {
    byCategory[work.category] = (byCategory[work.category] || 0) + 1;
  });

  return {
    total: works.length,
    byCategory,
  };
};
