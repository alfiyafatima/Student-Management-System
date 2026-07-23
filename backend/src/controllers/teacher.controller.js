const prisma = require('../config/prisma');

// ADMIN only — list all teachers
async function getAllTeachers(req, res, next) {
  try {
    const teachers = await prisma.teacher.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        courses: { select: { id: true, name: true, code: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ teachers });
  } catch (err) {
    next(err);
  }
}

// ADMIN, or the TEACHER themself
async function getTeacherById(req, res, next) {
  try {
    const { id } = req.params;

    const teacher = await prisma.teacher.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        courses: true,
      },
    });

    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });

    if (req.user.role === 'TEACHER' && teacher.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ teacher });
  } catch (err) {
    next(err);
  }
}

// ADMIN only
async function updateTeacher(req, res, next) {
  try {
    const { id } = req.params;
    const { department, designation } = req.body;

    const teacher = await prisma.teacher.update({
      where: { id },
      data: { department, designation },
    });

    res.json({ teacher });
  } catch (err) {
    next(err);
  }
}

// ADMIN only
async function deleteTeacher(req, res, next) {
  try {
    const { id } = req.params;
    // Courses taught by this teacher have teacherId set to null (onDelete: SetNull),
    // they are not deleted — admin can reassign them afterward.
    await prisma.teacher.delete({ where: { id } });
    res.json({ message: 'Teacher deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllTeachers, getTeacherById, updateTeacher, deleteTeacher };