const { z } = require('zod');
const prisma = require('../config/prisma');
const { teacherOwnsEnrollment, studentOwnsEnrollment } = require('../utils/ownership');

const markSchema = z.object({
  enrollmentId: z.string().uuid(),
  date: z.string(), // ISO date string, e.g. "2026-06-22"
  status: z.enum(['PRESENT', 'ABSENT', 'LATE']),
});

// TEACHER only — mark attendance for a student enrolled in their own course
async function markAttendance(req, res, next) {
  try {
    const data = markSchema.parse(req.body);

    const owns = await teacherOwnsEnrollment(req.user.id, data.enrollmentId);
    if (!owns) {
      return res.status(403).json({ error: 'You do not teach this course' });
    }

    const attendance = await prisma.attendance.upsert({
      where: {
        enrollmentId_date: { enrollmentId: data.enrollmentId, date: new Date(data.date) },
      },
      update: { status: data.status },
      create: {
        enrollmentId: data.enrollmentId,
        date: new Date(data.date),
        status: data.status,
      },
    });

    res.status(201).json({ attendance });
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors });
    next(err);
  }
}

// TEACHER (own course), ADMIN, or STUDENT (their own enrollment) — view attendance
async function getAttendanceForEnrollment(req, res, next) {
  try {
    const { enrollmentId } = req.params;

    if (req.user.role === 'TEACHER') {
      const owns = await teacherOwnsEnrollment(req.user.id, enrollmentId);
      if (!owns) return res.status(403).json({ error: 'Forbidden' });
    }

    if (req.user.role === 'STUDENT') {
      const owns = await studentOwnsEnrollment(req.user.id, enrollmentId);
      if (!owns) return res.status(403).json({ error: 'Forbidden' });
    }

    const records = await prisma.attendance.findMany({
      where: { enrollmentId },
      orderBy: { date: 'asc' },
    });

    res.json({ attendance: records });
  } catch (err) {
    next(err);
  }
}

// ADMIN only — bulk view for a whole course (reporting use case)
async function getAttendanceForCourse(req, res, next) {
  try {
    const { courseId } = req.params;

    const records = await prisma.attendance.findMany({
      where: { enrollment: { courseId } },
      include: {
        enrollment: {
          include: { student: { select: { rollNo: true, user: { select: { name: true } } } } },
        },
      },
      orderBy: { date: 'asc' },
    });

    res.json({ attendance: records });
  } catch (err) {
    next(err);
  }
}

module.exports = { markAttendance, getAttendanceForEnrollment, getAttendanceForCourse };