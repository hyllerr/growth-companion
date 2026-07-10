import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET || 'your-jwt-secret-key-here',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  uploadDir: path.resolve(process.env.UPLOAD_DIR || 'uploads'),
  dataDir: path.resolve(process.env.DATA_DIR || 'data'),
};

export default config;
