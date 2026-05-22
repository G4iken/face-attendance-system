const router = require('express').Router();
const { get, all } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { todayDate } = require('../utils/date');

router.use(requireAuth);

router.get('/stats', async (req, res, next) => {
  try {
    const date = todayDate();

    const employees = await get('SELECT COUNT(*) AS count FROM employees WHERE status = "active"');
    const present = await get('SELECT COUNT(*) AS count FROM attendance_logs WHERE attendance_date = ?', [date]);
    const late = await get('SELECT COUNT(*) AS count FROM attendance_logs WHERE attendance_date = ? AND late = 1', [date]);
    const missingTimeout = await get('SELECT COUNT(*) AS count FROM attendance_logs WHERE attendance_date = ? AND time_out IS NULL', [date]);

    const recent = await all(`
      SELECT a.*, e.first_name, e.last_name, e.employee_no
      FROM attendance_logs a
      JOIN employees e ON e.id = a.employee_id
      ORDER BY a.created_at DESC
      LIMIT 10
    `);

    res.json({
      date,
      totalEmployees: employees.count,
      presentToday: present.count,
      absentToday: Math.max(0, employees.count - present.count),
      lateToday: late.count,
      missingTimeout: missingTimeout.count,
      recent
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
