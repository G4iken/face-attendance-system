const bcrypt = require('bcryptjs');
const { run, get } = require('./db');
require('dotenv').config();

async function initDb() {
  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  await run(`CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    employee_no TEXT UNIQUE NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    department_id INTEGER,
    position TEXT,
    status TEXT DEFAULT 'active',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(department_id) REFERENCES departments(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS face_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER UNIQUE NOT NULL,
    descriptor_json TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(employee_id) REFERENCES employees(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER,
    work_start TEXT DEFAULT '08:00',
    work_end TEXT DEFAULT '17:00',
    active INTEGER DEFAULT 1,
    FOREIGN KEY(employee_id) REFERENCES employees(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS attendance_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    attendance_date TEXT NOT NULL,
    time_in TEXT,
    time_out TEXT,
    total_hours REAL DEFAULT 0,
    status TEXT DEFAULT 'Present',
    late INTEGER DEFAULT 0,
    undertime INTEGER DEFAULT 0,
    overtime INTEGER DEFAULT 0,
    notes TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, attendance_date),
    FOREIGN KEY(employee_id) REFERENCES employees(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`);

  await run(`INSERT OR IGNORE INTO departments (name) VALUES ('General')`);
  await run(`INSERT OR IGNORE INTO system_settings (key, value) VALUES ('work_start', ?)`, [process.env.WORK_START || '08:00']);
  await run(`INSERT OR IGNORE INTO system_settings (key, value) VALUES ('work_end', ?)`, [process.env.WORK_END || '17:00']);

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const exists = await get('SELECT * FROM users WHERE email = ?', [adminEmail]);

  if (!exists) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
    await run(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      ['System Admin', adminEmail, hash, 'admin']
    );
    console.log('Default admin created:', adminEmail);
  }
}

module.exports = { initDb };
