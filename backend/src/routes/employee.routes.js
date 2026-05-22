const router = require('express').Router();
const { run, get, all } = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const employees = await all(`
      SELECT e.*, d.name as department_name,
      CASE WHEN fp.id IS NULL THEN 0 ELSE 1 END AS has_face
      FROM employees e
      LEFT JOIN departments d ON d.id = e.department_id
      LEFT JOIN face_profiles fp ON fp.employee_id = e.id
      ORDER BY e.created_at DESC
    `);
    res.json({ employees });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireRole('admin'), async (req, res, next) => {
  try {
    const {
      employee_no,
      first_name,
      last_name,
      department_name = 'General',
      position = ''
    } = req.body;

    if (!employee_no || !first_name || !last_name) {
      return res.status(400).json({ message: 'employee_no, first_name, and last_name are required' });
    }

    await run('INSERT OR IGNORE INTO departments (name) VALUES (?)', [department_name]);
    const dept = await get('SELECT id FROM departments WHERE name = ?', [department_name]);

    const result = await run(`
      INSERT INTO employees (employee_no, first_name, last_name, department_id, position)
      VALUES (?, ?, ?, ?, ?)
    `, [employee_no, first_name, last_name, dept.id, position]);

    await run('INSERT INTO schedules (employee_id, work_start, work_end) VALUES (?, ?, ?)', [
      result.id,
      process.env.WORK_START || '08:00',
      process.env.WORK_END || '17:00'
    ]);

    const employee = await get('SELECT * FROM employees WHERE id = ?', [result.id]);
    res.status(201).json({ employee });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ message: 'Employee number already exists' });
    }
    next(err);
  }
});

router.put('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const { employee_no, first_name, last_name, department_name = 'General', position = '', status = 'active' } = req.body;
    await run('INSERT OR IGNORE INTO departments (name) VALUES (?)', [department_name]);
    const dept = await get('SELECT id FROM departments WHERE name = ?', [department_name]);

    await run(`
      UPDATE employees
      SET employee_no = ?, first_name = ?, last_name = ?, department_id = ?, position = ?, status = ?
      WHERE id = ?
    `, [employee_no, first_name, last_name, dept.id, position, status, req.params.id]);

    const employee = await get('SELECT * FROM employees WHERE id = ?', [req.params.id]);
    res.json({ employee });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    await run('DELETE FROM face_profiles WHERE employee_id = ?', [req.params.id]);
    await run('DELETE FROM schedules WHERE employee_id = ?', [req.params.id]);
    await run('DELETE FROM employees WHERE id = ?', [req.params.id]);
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
