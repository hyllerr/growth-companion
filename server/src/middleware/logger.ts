import morgan from 'morgan';
import { Request, Response } from 'express';

morgan.token('body', (req: Request) => {
  if (req.method === 'GET') return '';
  const body = { ...req.body };
  if (body.password) body.password = '***';
  return JSON.stringify(body);
});

export const requestLogger = morgan(
  ':method :url :status :response-time ms - :res[content-length] :body'
);

export const requestLoggerMiddleware = morgan('dev');
