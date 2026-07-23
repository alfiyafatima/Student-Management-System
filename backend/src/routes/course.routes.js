const express = require('express');
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/course.controller');
const { authMiddleware, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getAllCourses); // any logged-in role can browse
router.get('/:id', getCourseById);
router.post('/', requireRole('ADMIN'), createCourse);
router.patch('/:id', requireRole('ADMIN'), updateCourse);
router.delete('/:id', requireRole('ADMIN'), deleteCourse);

module.exports = router;