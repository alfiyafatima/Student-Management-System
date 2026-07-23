const prisma = require('../config/prisma');

// ADMIN only — list all students
async function getAllStudents(req, res, next) {
  try {
    const students = await prisma.student.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { rollNo: 'asc' },
    });
    res.json({ students });
  } catch (err) {
    next(err);
  }
}

// ADMIN, or the STUDENT themself
async function getStudentById(req, res, next) {
  try {
    const { id } = req.params;

    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        enrollments: { include: { course: true } },
      },
    });

    if (!student) return res.status(404).json({ error: 'Student not found' });

    // Students can only view their own record
    if (req.user.role === 'STUDENT' && student.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ student });
  } catch (err) {
    next(err);
  }
}

// ADMIN only
async function updateStudent(req, res, next) {
  try {
    const { id } = req.params;
    const { department, semester } = req.body;

    const student = await prisma.student.update({
      where: { id },
      data: { department, semester },
    });

    res.json({ student });
  } catch (err) {
    next(err);
  }
}

// ADMIN only
async function deleteStudent(req, res, next) {
  try {
    const { id } = req.params;
    // Cascade delete (configured in schema) removes related enrollments,
    // attendance, grades, and fees automatically.
    await prisma.student.delete({ where: { id } });
    res.json({ message: 'Student deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllStudents, getStudentById, updateStudent, deleteStudent };
