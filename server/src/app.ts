import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import config from './config';
import { connectDatabase } from './config/database';
import { requestLoggerMiddleware } from './middleware/logger';
import { notFoundHandler, errorHandler } from './middleware/error';
import userRoutes from './routes/user';
import studyRoutes from './routes/study';
import sportsRoutes from './routes/sports';
import interestRoutes from './routes/interest';
import moodRoutes from './routes/mood';
import reportRoutes from './routes/report';
import chatRoutes from './routes/chat';
import { startWeeklyReportTask } from './tasks/weeklyReport';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLoggerMiddleware);

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '服务运行正常',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/users', userRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/sports', sportsRoutes);
app.use('/api/interest', interestRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/chat', chatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    app.listen(config.port, () => {
      console.log(`服务器运行在 http://localhost:${config.port}`);
      console.log(`健康检查: http://localhost:${config.port}/health`);
    });

    startWeeklyReportTask();
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
};

startServer();

export default app;
