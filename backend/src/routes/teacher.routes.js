const express = require('express');
const {
  getAllTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
} = require('../controllers/teacher.controller');
const { authMiddleware, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', requireRole('ADMIN'), getAllTeachers);
router.get('/:id', requireRole('ADMIN', 'TEACHER'), getTeacherById);
router.patch('/:id', requireRole('ADMIN'), updateTeacher);
router.delete('/:id', requireRole('ADMIN'), deleteTeacher);

module.exports = router;