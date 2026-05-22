const router = require('express').Router();
const { run, get, all } = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { findBestMatch } = require('../utils/face');

router.use(requireAuth);

router.post('/register', requireRole('admin'), async (req, res, next) => {
  try {
    const { employee_id, descriptor } = req.body;

    if (!employee_id || !Array.isArray(descriptor) || descriptor.length < 100) {
      return res.status(400).json({ message: 'employee_id and valid face descriptor are required' });
    }

    const employee = await get('SELECT * FROM employees WHERE id = ?', [employee_id]);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    await run(`
      INSERT INTO face_profiles (employee_id, descriptor_json, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(employee_id)
      DO UPDATE SET descriptor_json = excluded.descriptor_json, updated_at = CURRENT_TIMESTAMP
    `, [employee_id, JSON.stringify(descriptor)]);

    res.json({ message: 'Face profile registered successfully' });
  } catch (err) {
    next(err);
  }
});

router.post('/identify', async (req, res, next) => {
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
      return res.status(404).json({
        message: 'Unknown face',
        distance: match.distance,
        threshold: match.threshold
      });
    }

    res.json({
      message: 'Face recognized',
      employee: {
        id: match.profile.employee_id,
        employee_no: match.profile.employee_no,
        first_name: match.profile.first_name,
        last_name: match.profile.last_name
      },
      distance: match.distance
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
