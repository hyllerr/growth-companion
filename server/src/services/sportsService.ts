import { ISportsRecord } from '../types';
import {
  createRecord,
  find,
  findById,
  updateById,
  deleteById,
} from './dbService';

export const createSportsRecord = async (
  userId: string,
  data: {
    childId?: string;
    type: string;
    duration: number;
    count?: number;
    note?: string;
    recordDate: Date;
  }
): Promise<ISportsRecord> => {
  return createRecord<ISportsRecord>('sportsRecords', {
    userId,
    childId: data.childId,
    type: data.type,
    duration: data.duration,
    count: data.count,
    note: data.note,
    recordDate: data.recordDate.toISOString(),
  });
};

export const getSportsRecords = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
  type?: string,
  startDate?: Date,
  endDate?: Date,
  childId?: string
): Promise<{ records: ISportsRecord[]; total: number; page: number; limit: number }> => {
  let records = await find<ISportsRecord>('sportsRecords', { userId });
  
  if (childId) {
    records = records.filter(r => r.childId === childId);
  }
  if (type) {
    records = records.filter(r => r.type === type);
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

export const getSportsRecordById = async (
  userId: string,
  recordId: string
): Promise<ISportsRecord | undefined> => {
  const record = await findById<ISportsRecord>('sportsRecords', recordId);
  if (record && record.userId === userId) {
    return record;
  }
  return undefined;
};

export const updateSportsRecord = async (
  userId: string,
  recordId: string,
  updateData: Partial<ISportsRecord>
): Promise<ISportsRecord | undefined> => {
  const record = await findById<ISportsRecord>('sportsRecords', recordId);
  if (!record || record.userId !== userId) {
    return undefined;
  }
  return updateById<ISportsRecord>('sportsRecords', recordId, updateData);
};

export const deleteSportsRecord = async (
  userId: string,
  recordId: string
): Promise<boolean> => {
  const record = await findById<ISportsRecord>('sportsRecords', recordId);
  if (!record || record.userId !== userId) {
    return false;
  }
  return deleteById<ISportsRecord>('sportsRecords', recordId);
};

export const getSportsStatistics = async (
  userId: string,
  startDate: Date,
  endDate: Date,
  childId?: string
): Promise<{
  totalDuration: number;
  totalCount: number;
  byType: Record<string, { duration: number; count: number }>;
  days: number;
}> => {
  let records = await find<ISportsRecord>('sportsRecords', { userId });
  
  if (childId) {
    records = records.filter(r => r.childId === childId);
  }
  
  records = records.filter(r => {
    const recordDate = new Date(r.recordDate);
    return recordDate >= startDate && recordDate <= endDate;
  });

  const byType: Record<string, { duration: number; count: number }> = {};
  let totalDuration = 0;
  let totalCount = 0;
  const dateSet = new Set<string>();

  records.forEach((record) => {
    totalDuration += record.duration;
    totalCount += record.count || 0;
    dateSet.add(new Date(record.recordDate).toISOString().split('T')[0]);

    if (!byType[record.type]) {
      byType[record.type] = { duration: 0, count: 0 };
    }
    byType[record.type].duration += record.duration;
    byType[record.type].count += record.count || 0;
  });

  return {
    totalDuration,
    totalCount,
    byType,
    days: dateSet.size,
  };
};
