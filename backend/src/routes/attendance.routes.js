const router = require('express').Router();
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const { run, get, all } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { findBestMatch } = require('../utils/face');
const { todayDate, nowTime, timeToMinutes, computeHours } = require('../utils/date');

router.use(requireAuth);

async function getSchedule(employeeId) {
  const schedule = await get('SELECT * FROM schedules WHERE employee_id = ? AND active = 1', [employeeId]);
  return {
    work_start: schedule?.work_start || process.env.WORK_START || '08:00',
    work_end: schedule?.work_end || process.env.WORK_END || '17:00'
  };
}

router.post('/recognize', async (req, res, next) => {
  try {
    const { descriptor } = req.body;
    if (!Array.isArray(descriptor)) {
      return res.status(400).json({ message: 'Face descriptor is required' });
    }

    const profiles = await all(`
      SELECT fp.*, e.employee_no, e.first_name, e.last_name, e.status
      FROM face_profiles fp
      JOIN employees e ON e.id = fp.employee_id
      WHERE e.status = 'active'
    `);

    const match = findBestMatch(descriptor, profiles);

    if (!match.matched) {
      return res.status(404).json({ message: 'Unknown face. Attendance not recorded.' });
    }

    const employeeId = match.profile.employee_id;
    const date = todayDate();
    const time = nowTime();
    const schedule = await getSchedule(employeeId);

    let log = await get(
      'SELECT * FROM attendance_logs WHERE employee_id = ? AND attendance_date = ?',
      [employeeId, date]
    );

    if (!log) {
      const late = timeToMinutes(time) > timeToMinutes(schedule.work_start) ? 1 : 0;
      const status = late ? 'Late' : 'Present';

      const result = await run(`
        INSERT INTO attendance_logs
        (employee_id, attendance_date, time_in, status, late)
        VALUES (?, ?, ?, ?, ?)
      `, [employeeId, date, time, status, late]);

      log = await get('SELECT * FROM attendance_logs WHERE id = ?', [result.id]);

      return res.json({
        message: `Time In successful for ${match.profile.first_name} ${match.profile.last_name}`,
        action: 'TIME_IN',
        employee: match.profile,
        attendance: log,
        distance: match.distance
      });
    }

    if (log.time_in && !log.time_out) {
      const totalHours = computeHours(log.time_in, time);
      const undertime = timeToMinutes(time) < timeToMinutes(schedule.work_end) ? 1 : 0;
      const overtime = timeToMinutes(time) > timeToMinutes(schedule.work_end) ? 1 : 0;

      await run(`
        UPDATE attendance_logs
        SET time_out = ?, total_hours = ?, undertime = ?, overtime = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [time, totalHours, undertime, overtime, log.id]);

      log = await get('SELECT * FROM attendance_logs WHERE id = ?', [log.id]);

      return res.json({
        message: `Time Out successful for ${match.profile.first_name} ${match.profile.last_name}`,
        action: 'TIME_OUT',
        employee: match.profile,
        attendance: log,
        distance: match.distance
      });
    }

    return res.json({
      message: 'Attendance already completed today',
      action: 'COMPLETED',
      employee: match.profile,
      attendance: log,
      distance: match.distance
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { date, employee_id, department } = req.query;

    const filters = [];
    const params = [];

    if (date) {
      filters.push('a.attendance_date = ?');
      params.push(date);
    }

    if (employee_id) {
      filters.push('a.employee_id = ?');
      params.push(employee_id);
    }

    if (department) {
      filters.push('d.name LIKE ?');
      params.push(`%${department}%`);
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const records = await all(`
      SELECT a.*, e.employee_no, e.first_name, e.last_name, d.name as department_name
      FROM attendance_logs a
      JOIN employees e ON e.id = a.employee_id
      LEFT JOIN departments d ON d.id = e.department_id
      ${where}
      ORDER BY a.attendance_date DESC, a.created_at DESC
    `, params);

    res.json({ records });
  } catch (err) {
    next(err);
  }
});

router.get('/export', async (req, res, next) => {
  try {
    const records = await all(`
      SELECT a.attendance_date, e.employee_no, e.first_name, e.last_name,
      a.time_in, a.time_out, a.total_hours, a.status, a.late, a.undertime, a.overtime
      FROM attendance_logs a
      JOIN employees e ON e.id = a.employee_id
      ORDER BY a.attendance_date DESC
    `);

    const filePath = path.join(__dirname, '../../attendance-export.csv');
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: 'attendance_date', title: 'Date' },
        { id: 'employee_no', title: 'Employee No' },
        { id: 'first_name', title: 'First Name' },
        { id: 'last_name', title: 'Last Name' },
        { id: 'time_in', title: 'Time In' },
        { id: 'time_out', title: 'Time Out' },
        { id: 'total_hours', title: 'Total Hours' },
        { id: 'status', title: 'Status' },
        { id: 'late', title: 'Late' },
        { id: 'undertime', title: 'Undertime' },
        { id: 'overtime', title: 'Overtime' }
      ]
    });

    await csvWriter.writeRecords(records);
    res.download(filePath);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
