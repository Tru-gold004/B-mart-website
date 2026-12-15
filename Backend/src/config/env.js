import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(backendRoot, '.env') });

export const env = {
  backendRoot,
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET || 'bmart_dev_secret_change_in_production',
  dbPath: path.resolve(backendRoot, process.env.DB_PATH || './database/bmart.db'),
  uploadDir: path.resolve(backendRoot, process.env.UPLOAD_DIR || './uploads'),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  catalogAssetsDir: path.resolve(backendRoot, '..', 'Frontend', 'src', 'assets', 'Img'),
};
