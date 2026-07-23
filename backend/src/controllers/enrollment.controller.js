const { z } = require('zod');
const prisma = require('../config/prisma');

const enrollSchema = z.object({
  studentId: z.string().uuid(),
  courseId: z.string().uuid(),
  semester: z.number().int().positive(),
});

// ADMIN only — enroll a student in a course
async function createEnrollment(req, res, next) {
  try {
    const data = enrollSchema.parse(req.body);

    const enrollment = await prisma.enrollment.create({
      data,
      include: { student: true, course: true },
    });

    res.status(201).json({ enrollment });
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors });
    // P2002 = unique constraint violation -> already enrolled
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Student is already enrolled in this course for this semester' });
    }
    next(err);
  }
}

// ADMIN, TEACHER (for their course), or STUDENT (their own enrollments)
async function getEnrollmentsForCourse(req, res, next) {
  try {
    const { courseId } = req.params;

    // A teacher can only view enrollments for courses they teach
    if (req.user.role === 'TEACHER') {
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      const teacher = await prisma.teacher.findUnique({ where: { userId: req.user.id } });
      if (!course || !teacher || course.teacherId !== teacher.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { courseId },
      include: {
        student: { select: { id: true, rollNo: true, user: { select: { name: true } } } },
      },
    });

    res.json({ enrollments });
  } catch (err) {
    next(err);
  }
}

async function getEnrollmentsForStudent(req, res, next) {
  try {
    const { studentId } = req.params;

    // A student can only view their own enrollments
    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { id: studentId } });
      if (!student || student.userId !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { studentId },
      include: { course: true },
    });

    res.json({ enrollments });
  } catch (err) {
    next(err);
  }
}

// ADMIN only
async function deleteEnrollment(req, res, next) {
  try {
    const { id } = req.params;
    // Cascade delete removes related attendance and grades for this enrollment.
    await prisma.enrollment.delete({ where: { id } });
    res.json({ message: 'Enrollment removed' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createEnrollment,
  getEnrollmentsForCourse,
  getEnrollmentsForStudent,
  deleteEnrollment,
};