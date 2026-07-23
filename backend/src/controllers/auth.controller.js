const bcrypt = require('bcryptjs');
const { z } = require('zod');
const prisma = require('../config/prisma');
const { generateToken, setAuthCookie, clearAuthCookie } = require('../utils/token');

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['ADMIN', 'TEACHER', 'STUDENT']),
  // role-specific fields — required depending on role, validated below
  rollNo: z.string().optional(),
  department: z.string().optional(),
  semester: z.number().int().optional(),
  designation: z.string().optional(),
});

async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash,
          role: data.role,
        },
      });

      if (data.role === 'STUDENT') {
        if (!data.rollNo || !data.department || data.semester == null) {
          throw Object.assign(new Error('rollNo, department, and semester are required for students'), { statusCode: 400 });
        }
        await tx.student.create({
          data: {
            userId: newUser.id,
            rollNo: data.rollNo,
            department: data.department,
            semester: data.semester,
          },
        });
      }

      if (data.role === 'TEACHER') {
        if (!data.department) {
          throw Object.assign(new Error('department is required for teachers'), { statusCode: 400 });
        }
        await tx.teacher.create({
          data: {
            userId: newUser.id,
            department: data.department,
            designation: data.designation,
          },
        });
      }

      return newUser;
    });

    const token = generateToken({ id: user.id, role: user.role });
    setAuthCookie(res, token);

    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors });
    }
    next(err);
  }
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken({ id: user.id, role: user.role });
    setAuthCookie(res, token);

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors });
    }
    next(err);
  }
}

function logout(req, res) {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
}

async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        student: true,
        teacher: true,
      },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, me };
