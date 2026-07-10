import { IWeeklyReport, IStudyRecord, ISportsRecord, IInterestRecord, IMoodRecord } from '../types';
import { getWeekStart, getWeekEnd } from '../utils/date';
import { generateWeeklyReport } from './aiService';
import {
  createRecord,
  find,
  findById,
} from './dbService';

export const generateWeeklyReportForUser = async (
  userId: string,
  date?: Date
): Promise<IWeeklyReport> => {
  const targetDate = date || new Date();
  const weekStart = getWeekStart(targetDate);
  const weekEnd = getWeekEnd(targetDate);

  const weekStartStr = weekStart.toISOString();
  
  const existingReport = await find<IWeeklyReport>('weeklyReports', { userId }).then(reports => 
    reports.find(r => r.weekStart === weekStartStr)
  );
  
  if (existingReport) {
    return existingReport;
  }

  const [studyData, sportsData, workData, moodData] = await Promise.all([
    find<IStudyRecord>('studyRecords', { userId }).then(records => records.filter(r => {
      const createdAt = new Date(r.createdAt);
      return createdAt >= weekStart && createdAt <= weekEnd;
    })),
    find<ISportsRecord>('sportsRecords', { userId }).then(records => records.filter(r => {
      const recordDate = new Date(r.recordDate);
      return recordDate >= weekStart && recordDate <= weekEnd;
    })),
    find<IInterestRecord>('interestRecords', { userId }).then(records => records.filter(r => {
      const createdAt = new Date(r.createdAt);
      return createdAt >= weekStart && createdAt <= weekEnd;
    })),
    find<IMoodRecord>('moodRecords', { userId }).then(records => records.filter(r => {
      const recordDate = new Date(r.recordDate);
      return recordDate >= weekStart && recordDate <= weekEnd;
    })),
  ]);

  const aiReport = await generateWeeklyReport(studyData, sportsData, workData, moodData);

  return createRecord<IWeeklyReport>('weeklyReports', {
    userId,
    weekStart: weekStartStr,
    weekEnd: weekEnd.toISOString(),
    ...aiReport,
  });
};

export const getWeeklyReports = async (
  userId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ reports: IWeeklyReport[]; total: number; page: number; limit: number }> => {
  let reports = await find<IWeeklyReport>('weeklyReports', { userId });
  
  reports.sort((a, b) => new Date(b.weekStart).getTime() - new Date(a.weekStart).getTime());

  const total = reports.length;
  const skip = (page - 1) * limit;
  const paginatedReports = reports.slice(skip, skip + limit);

  return { reports: paginatedReports, total, page, limit };
};

export const getWeeklyReportById = async (
  userId: string,
  reportId: string
): Promise<IWeeklyReport | undefined> => {
  const report = await findById<IWeeklyReport>('weeklyReports', reportId);
  if (report && report.userId === userId) {
    return report;
  }
  return undefined;
};

export const getLatestWeeklyReport = async (
  userId: string
): Promise<IWeeklyReport | undefined> => {
  const reports = await find<IWeeklyReport>('weeklyReports', { userId });
  if (reports.length === 0) return undefined;
  return reports.sort((a, b) => new Date(b.weekStart).getTime() - new Date(a.weekStart).getTime())[0];
};

export const getWeeklyReportByDate = async (
  userId: string,
  date: Date
): Promise<IWeeklyReport | undefined> => {
  const weekStart = getWeekStart(date);
  const weekStartStr = weekStart.toISOString();
  const reports = await find<IWeeklyReport>('weeklyReports', { userId });
  return reports.find(r => r.weekStart === weekStartStr);
};
