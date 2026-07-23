const express = require('express');
const {
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/student.controller');
const { authMiddleware, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware); // all routes below require login

router.get('/', requireRole('ADMIN'), getAllStudents);
router.get('/:id', requireRole('ADMIN', 'STUDENT', 'TEACHER'), getStudentById);
router.patch('/:id', requireRole('ADMIN'), updateStudent);
router.delete('/:id', requireRole('ADMIN'), deleteStudent);

module.exports = router;
