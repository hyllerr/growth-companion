import { IStudyRecord } from '../types';
import { analyzeStudyImage } from './aiService';
import {
  createRecord,
  find,
  findById,
  updateById,
  deleteById,
} from './dbService';

export const createStudyRecord = async (
  userId: string,
  data: {
    childId?: string;
    imageUrl?: string;
    subject: string;
    questionText?: string;
  }
): Promise<IStudyRecord> => {
  let aiResult = {
    questionText: data.questionText || '',
    knowledgePoints: [] as string[],
    aiAnalysis: '',
    practiceQuestions: [] as string[],
  };

  if (data.imageUrl) {
    aiResult = await analyzeStudyImage(data.imageUrl, data.subject);
  }

  return createRecord<IStudyRecord>('studyRecords', {
    userId,
    childId: data.childId,
    imageUrl: data.imageUrl,
    subject: data.subject,
    questionText: data.questionText || aiResult.questionText,
    knowledgePoints: aiResult.knowledgePoints,
    aiAnalysis: aiResult.aiAnalysis,
    practiceQuestions: aiResult.practiceQuestions,
    mastered: false,
  });
};

export const getStudyRecords = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
  subject?: string,
  childId?: string
): Promise<{ records: IStudyRecord[]; total: number; page: number; limit: number }> => {
  let records = await find<IStudyRecord>('studyRecords', { userId });
  
  if (childId) {
    records = records.filter(r => r.childId === childId);
  }
  if (subject) {
    records = records.filter(r => r.subject === subject);
  }

  records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = records.length;
  const skip = (page - 1) * limit;
  const paginatedRecords = records.slice(skip, skip + limit);

  return { records: paginatedRecords, total, page, limit };
};

export const getStudyRecordById = async (
  userId: string,
  recordId: string
): Promise<IStudyRecord | undefined> => {
  const record = await findById<IStudyRecord>('studyRecords', recordId);
  if (record && record.userId === userId) {
    return record;
  }
  return undefined;
};

export const updateStudyRecord = async (
  userId: string,
  recordId: string,
  updateData: Partial<IStudyRecord>
): Promise<IStudyRecord | undefined> => {
  const record = await findById<IStudyRecord>('studyRecords', recordId);
  if (!record || record.userId !== userId) {
    return undefined;
  }
  return updateById<IStudyRecord>('studyRecords', recordId, updateData);
};

export const deleteStudyRecord = async (
  userId: string,
  recordId: string
): Promise<boolean> => {
  const record = await findById<IStudyRecord>('studyRecords', recordId);
  if (!record || record.userId !== userId) {
    return false;
  }
  return deleteById<IStudyRecord>('studyRecords', recordId);
};

export const getStudyStatistics = async (
  userId: string,
  startDate: Date,
  endDate: Date,
  childId?: string
): Promise<{
  total: number;
  bySubject: Record<string, number>;
  masteredCount: number;
}> => {
  let records = await find<IStudyRecord>('studyRecords', { userId });
  
  if (childId) {
    records = records.filter(r => r.childId === childId);
  }
  
  records = records.filter(r => {
    const createdAt = new Date(r.createdAt);
    return createdAt >= startDate && createdAt <= endDate;
  });

  const bySubject: Record<string, number> = {};
  let masteredCount = 0;

  records.forEach((record) => {
    bySubject[record.subject] = (bySubject[record.subject] || 0) + 1;
    if (record.mastered) masteredCount++;
  });

  return {
    total: records.length,
    bySubject,
    masteredCount,
  };
};
