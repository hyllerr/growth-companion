import cron from 'node-cron';
import { db } from '../config/database';
import * as reportService from '../services/reportService';

export const startWeeklyReportTask = (): void => {
  cron.schedule('0 0 1 * * 1', async () => {
    console.log('开始生成周报告定时任务...');
    try {
      const users = db.data?.users || [];
      console.log(`找到 ${users.length} 个用户，开始生成周报`);

      for (const user of users) {
        try {
          await reportService.generateWeeklyReportForUser(user.id);
          console.log(`用户 ${user.id} 周报生成成功`);
        } catch (error) {
          console.error(`用户 ${user.id} 周报生成失败:`, error);
        }
      }

      console.log('周报告定时任务完成');
    } catch (error) {
      console.error('周报告定时任务执行失败:', error);
    }
  });

  console.log('周报定时任务已启动：每周一凌晨1点执行');
};
