const { z } = require('zod');
const prisma = require('../config/prisma');
const { teacherOwnsEnrollment, studentOwnsEnrollment } = require('../utils/ownership');

const gradeSchema = z
  .object({
    enrollmentId: z.string().uuid(),
    examType: z.enum(['QUIZ', 'MIDTERM', 'FINAL', 'ASSIGNMENT']),
    marks: z.number().min(0),
    maxMarks: z.number().positive(),
  })
  .refine((data) => data.marks <= data.maxMarks, {
    message: 'marks cannot exceed maxMarks',
    path: ['marks'],
  });

// TEACHER only — enter a grade for a student in their own course
async function addGrade(req, res, next) {
  try {
    const data = gradeSchema.parse(req.body);

    const owns = await teacherOwnsEnrollment(req.user.id, data.enrollmentId);
    if (!owns) {
      return res.status(403).json({ error: 'You do not teach this course' });
    }

    const grade = await prisma.grade.create({ data });
    res.status(201).json({ grade });
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors });
    next(err);
  }
}

// TEACHER (own course) — update a grade they entered
async function updateGrade(req, res, next) {
  try {
    const { id } = req.params;
    const { marks, maxMarks } = req.body;

    const existing = await prisma.grade.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Grade not found' });

    const owns = await teacherOwnsEnrollment(req.user.id, existing.enrollmentId);
    if (!owns) return res.status(403).json({ error: 'Forbidden' });

    const grade = await prisma.grade.update({
      where: { id },
      data: { marks, maxMarks },
    });

    res.json({ grade });
  } catch (err) {
    next(err);
  }
}

// TEACHER (own course), ADMIN, or STUDENT (their own enrollment)
async function getGradesForEnrollment(req, res, next) {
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

    const grades = await prisma.grade.findMany({
      where: { enrollmentId },
      orderBy: { createdAt: 'asc' },
    });

    res.json({ grades });
  } catch (err) {
    next(err);
  }
}

// TEACHER (own course) — delete a grade
async function deleteGrade(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await prisma.grade.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Grade not found' });

    const owns = await teacherOwnsEnrollment(req.user.id, existing.enrollmentId);
    if (!owns) return res.status(403).json({ error: 'Forbidden' });

    await prisma.grade.delete({ where: { id } });
    res.json({ message: 'Grade deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { addGrade, updateGrade, getGradesForEnrollment, deleteGrade };