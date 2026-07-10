import { IMoodRecord } from '../types';
import { analyzeMood } from './aiService';
import {
  createRecord,
  find,
  findById,
  updateById,
  deleteById,
} from './dbService';

export const createMoodRecord = async (
  userId: string,
  data: {
    childId?: string;
    mood?: string;
    moodScore?: number;
    content?: string;
    recordDate: Date;
  }
): Promise<IMoodRecord> => {
  let mood = data.mood || '平静';
  let moodScore = data.moodScore || 7;
  let keywords: string[] = [];

  if (data.content) {
    const aiResult = await analyzeMood(data.content);
    if (!data.mood) mood = aiResult.mood;
    if (!data.moodScore) moodScore = aiResult.moodScore;
    keywords = aiResult.keywords;
  }

  return createRecord<IMoodRecord>('moodRecords', {
    userId,
    childId: data.childId,
    mood,
    moodScore,
    content: data.content || '',
    keywords,
    recordDate: data.recordDate.toISOString(),
  });
};

export const getMoodRecords = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
  startDate?: Date,
  endDate?: Date,
  childId?: string
): Promise<{ records: IMoodRecord[]; total: number; page: number; limit: number }> => {
  let records = await find<IMoodRecord>('moodRecords', { userId });
  
  if (childId) {
    records = records.filter(r => r.childId === childId);
  }
  if (startDate && endDate) {
    records = records.filter(r => {
      const recordDate = new Date(r.recordDate);
      return recordDate >= startDate && recordDate <= endDate;
    });
  }

  records.sort((a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime());

  const total = records.length;
  const skip = (page - 1) * limit;
  const paginatedRecords = records.slice(skip, skip + limit);

  return { records: paginatedRecords, total, page, limit };
};

export const getMoodRecordById = async (
  userId: string,
  recordId: string
): Promise<IMoodRecord | undefined> => {
  const record = await findById<IMoodRecord>('moodRecords', recordId);
  if (record && record.userId === userId) {
    return record;
  }
  return undefined;
};

export const updateMoodRecord = async (
  userId: string,
  recordId: string,
  updateData: Partial<IMoodRecord>
): Promise<IMoodRecord | undefined> => {
  const record = await findById<IMoodRecord>('moodRecords', recordId);
  if (!record || record.userId !== userId) {
    return undefined;
  }
  return updateById<IMoodRecord>('moodRecords', recordId, updateData);
};

export const deleteMoodRecord = async (
  userId: string,
  recordId: string
): Promise<boolean> => {
  const record = await findById<IMoodRecord>('moodRecords', recordId);
  if (!record || record.userId !== userId) {
    return false;
  }
  return deleteById<IMoodRecord>('moodRecords', recordId);
};

export const getMoodStatistics = async (
  userId: string,
  startDate: Date,
  endDate: Date,
  childId?: string
): Promise<{
  averageScore: number;
  moodDistribution: Record<string, number>;
  topKeywords: string[];
  totalRecords: number;
}> => {
  let records = await find<IMoodRecord>('moodRecords', { userId });
  
  if (childId) {
    records = records.filter(r => r.childId === childId);
  }
  
  records = records.filter(r => {
    const recordDate = new Date(r.recordDate);
    return recordDate >= startDate && recordDate <= endDate;
  });

  if (records.length === 0) {
    return {
      averageScore: 0,
      moodDistribution: {},
      topKeywords: [],
      totalRecords: 0,
    };
  }

  const totalScore = records.reduce((sum, record) => sum + record.moodScore, 0);
  const averageScore = totalScore / records.length;

  const moodDistribution: Record<string, number> = {};
  const keywordCount: Record<string, number> = {};

  records.forEach((record) => {
    moodDistribution[record.mood] = (moodDistribution[record.mood] || 0) + 1;
    record.keywords?.forEach((keyword) => {
      keywordCount[keyword] = (keywordCount[keyword] || 0) + 1;
    });
  });

  const topKeywords = Object.entries(keywordCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([keyword]) => keyword);

  return {
    averageScore,
    moodDistribution,
    topKeywords,
    totalRecords: records.length,
  };
};
