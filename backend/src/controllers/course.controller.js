const { z } = require('zod');
const prisma = require('../config/prisma');

// Scoped by role: ADMIN sees all, TEACHER sees only courses they teach,
// STUDENT sees only courses they're enrolled in.
async function getAllCourses(req, res, next) {
  try {
    let where = {};

    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: req.user.id } });
      // A teacher with no profile yet (shouldn't normally happen) sees nothing rather than erroring.
      where = { teacherId: teacher ? teacher.id : '__none__' };
    }

    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
      where = { enrollments: { some: { studentId: student ? student.id : '__none__' } } };
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        teacher: {
          select: { id: true, user: { select: { name: true } } },
        },
      },
      orderBy: { code: 'asc' },
    });
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

async function getCourseById(req, res, next) {
  try {
    const { id } = req.params;
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        teacher: { select: { id: true, userId: true, user: { select: { name: true } } } },
        enrollments: {
          include: { student: { select: { id: true, userId: true, rollNo: true, user: { select: { name: true } } } } },
        },
      },
    });
    if (!course) return res.status(404).json({ error: 'Course not found' });

    // A teacher may only view courses they teach.
    if (req.user.role === 'TEACHER' && course.teacher?.userId !== req.user.id) {
      return res.status(403).json({ error: 'You do not teach this course' });
    }

    // A student may only view courses they're enrolled in.
    if (req.user.role === 'STUDENT') {
      const isEnrolled = course.enrollments.some((e) => e.student.userId === req.user.id);
      if (!isEnrolled) {
        return res.status(403).json({ error: 'You are not enrolled in this course' });
      }
    }

    // userId was only needed for the ownership checks above — strip it before responding.
    const sanitized = {
      ...course,
      teacher: course.teacher ? { id: course.teacher.id, user: course.teacher.user } : null,
      enrollments: course.enrollments.map((e) => ({
        ...e,
        student: { id: e.student.id, rollNo: e.student.rollNo, user: e.student.user },
      })),
    };

    res.json({ course: sanitized });
  } catch (err) {
    next(err);
  }
}

const courseSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(2),
  department: z.string().min(2),
  semester: z.number().int().positive(),
  teacherId: z.string().uuid().optional().nullable(),
});

// ADMIN only
async function createCourse(req, res, next) {
  try {
    const data = courseSchema.parse(req.body);
    const course = await prisma.course.create({ data });
    res.status(201).json({ course });
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors });
    next(err);
  }
}

// ADMIN only
async function updateCourse(req, res, next) {
  try {
    const { id } = req.params;
    const data = courseSchema.partial().parse(req.body);
    const course = await prisma.course.update({ where: { id }, data });
    res.json({ course });
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors });
    next(err);
  }
}

// ADMIN only
async function deleteCourse(req, res, next) {
  try {
    const { id } = req.params;
    // Cascade delete removes related enrollments (and their attendance/grades).
    await prisma.course.delete({ where: { id } });
    res.json({ message: 'Course deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse };