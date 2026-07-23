const { z } = require('zod');
const prisma = require('../config/prisma');

const feeSchema = z.object({
  studentId: z.string().uuid(),
  amount: z.number().positive(),
  dueDate: z.string(), // ISO date string
});

// ADMIN only — create a fee record for a student
async function createFee(req, res, next) {
  try {
    const data = feeSchema.parse(req.body);

    const fee = await prisma.fee.create({
      data: {
        studentId: data.studentId,
        amount: data.amount,
        dueDate: new Date(data.dueDate),
      },
    });

    res.status(201).json({ fee });
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors });
    next(err);
  }
}

// ADMIN only — mark a fee as paid
async function markFeePaid(req, res, next) {
  try {
    const { id } = req.params;

    const fee = await prisma.fee.update({
      where: { id },
      data: { status: 'PAID', paidOn: new Date() },
    });

    res.json({ fee });
  } catch (err) {
    next(err);
  }
}

// ADMIN, or the STUDENT themself
async function getFeesForStudent(req, res, next) {
  try {
    const { studentId } = req.params;

    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { id: studentId } });
      if (!student || student.userId !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    const fees = await prisma.fee.findMany({
      where: { studentId },
      orderBy: { dueDate: 'asc' },
    });

    res.json({ fees });
  } catch (err) {
    next(err);
  }
}

// ADMIN only — list all overdue fees (auto-flags PENDING fees past due date)
async function getOverdueFees(req, res, next) {
  try {
    const today = new Date();

    // Flip any PENDING fee past its due date to OVERDUE
    await prisma.fee.updateMany({
      where: { status: 'PENDING', dueDate: { lt: today } },
      data: { status: 'OVERDUE' },
    });

    const overdue = await prisma.fee.findMany({
      where: { status: 'OVERDUE' },
      include: { student: { select: { rollNo: true, user: { select: { name: true } } } } },
      orderBy: { dueDate: 'asc' },
    });

    res.json({ fees: overdue });
  } catch (err) {
    next(err);
  }
}

// ADMIN only
async function deleteFee(req, res, next) {
  try {
    const { id } = req.params;
    await prisma.fee.delete({ where: { id } });
    res.json({ message: 'Fee record deleted' });
  } catch (err) {
    next(err);
  }
}

// ADMIN only — list all fees across all students and statuses
async function getAllFees(req, res, next) {
  try {
    const fees = await prisma.fee.findMany({
      include: {
        student: { select: { rollNo: true, user: { select: { name: true } } } },
      },
      orderBy: { dueDate: 'desc' },
    });
    res.json({ fees });
  } catch (err) {
    next(err);
  }
}

module.exports = { createFee, markFeePaid, getFeesForStudent, getOverdueFees, getAllFees, deleteFee };