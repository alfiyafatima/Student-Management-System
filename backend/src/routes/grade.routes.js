const express = require('express');
const {
  addGrade,
  updateGrade,
  getGradesForEnrollment,
  deleteGrade,
} = require('../controllers/grade.controller');
const { authMiddleware, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole('TEACHER'), addGrade);
router.patch('/:id', requireRole('TEACHER'), updateGrade);
router.delete('/:id', requireRole('TEACHER'), deleteGrade);
router.get('/enrollment/:enrollmentId', requireRole('ADMIN', 'TEACHER', 'STUDENT'), getGradesForEnrollment);

module.exports = router;