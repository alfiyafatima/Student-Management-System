const prisma = require('../config/prisma');

/**
 * Returns true if the logged-in teacher (req.user) owns the course
 * that the given enrollment belongs to.
 */
async function teacherOwnsEnrollment(userId, enrollmentId) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: { course: true },
  });
  if (!enrollment) return false;

  const teacher = await prisma.teacher.findUnique({ where: { userId } });
  if (!teacher) return false;

  return enrollment.course.teacherId === teacher.id;
}

/**
 * Returns true if the logged-in teacher (req.user) owns the given course.
 */
async function teacherOwnsCourse(userId, courseId) {
  const teacher = await prisma.teacher.findUnique({ where: { userId } });
  if (!teacher) return false;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return false;

  return course.teacherId === teacher.id;
}

/**
 * Returns true if the logged-in student (req.user) is the student
 * tied to the given enrollment.
 */
async function studentOwnsEnrollment(userId, enrollmentId) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: { student: true },
  });
  if (!enrollment) return false;
  return enrollment.student.userId === userId;
}

module.exports = { teacherOwnsEnrollment, teacherOwnsCourse, studentOwnsEnrollment };