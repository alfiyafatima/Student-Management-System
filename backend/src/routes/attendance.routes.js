const express = require('express');
const {
  markAttendance,
  getAttendanceForEnrollment,
  getAttendanceForCourse,
} = require('../controllers/attendance.controller');
const { authMiddleware, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole('TEACHER'), markAttendance);
router.get('/enrollment/:enrollmentId', requireRole('ADMIN', 'TEACHER', 'STUDENT'), getAttendanceForEnrollment);
router.get('/course/:courseId', requireRole('ADMIN'), getAttendanceForCourse);

module.exports = router;