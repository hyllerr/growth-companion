import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { DatabaseSchema } from '../types';

const dbPath = path.join(__dirname, '../..', 'data', 'db.json');

const defaultData: DatabaseSchema = {
  users: [],
  children: [],
  studyRecords: [],
  sportsRecords: [],
  interestRecords: [],
  moodRecords: [],
  healthRecords: [],
  trips: [],
  pets: [],
  petSkins: [],
  dailyTasks: [],
  weeklyGoals: [],
  parentRewards: [],
  holidayPlans: [],
  achievements: [],
  userAchievements: [],
  weeklyReports: [],
  uploads: [],
};

export const db = new Low<DatabaseSchema>(new JSONFile(dbPath), defaultData);

export const connectDatabase = async (): Promise<void> => {
  try {
    await db.read();
    if (!db.data) {
      db.data = defaultData;
    }
    await db.write();
    console.log('lowdb 数据库连接成功');
  } catch (error) {
    console.error('lowdb 数据库连接失败:', error);
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await db.write();
    console.log('lowdb 数据库已保存');
  } catch (error) {
    console.error('lowdb 数据库保存失败:', error);
  }
};
