const express = require('express');
const {
  createEnrollment,
  getEnrollmentsForCourse,
  getEnrollmentsForStudent,
  deleteEnrollment,
} = require('../controllers/enrollment.controller');
const { authMiddleware, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole('ADMIN'), createEnrollment);
router.get('/course/:courseId', requireRole('ADMIN', 'TEACHER'), getEnrollmentsForCourse);
router.get('/student/:studentId', requireRole('ADMIN', 'STUDENT'), getEnrollmentsForStudent);
router.delete('/:id', requireRole('ADMIN'), deleteEnrollment);

module.exports = router;