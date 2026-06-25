import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import db from '../src/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const sql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');

try {
  db.exec(sql);
  console.log('Database schema initialized successfully.');
} catch (err) {
  console.error('Database init failed:', err.message || err);
  process.exit(1);
} finally {
  db.close();
}
