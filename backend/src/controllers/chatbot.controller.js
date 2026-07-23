const prisma = require('../config/prisma');

const GROQ_BASE = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

// ─────────────────────────────────────────────
// TOOL DEFINITIONS
// ─────────────────────────────────────────────

const STUDENT_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'getMyEnrollments',
      description: 'Get all courses the student is currently enrolled in',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getMyAttendance',
      description: 'Get attendance records for the student, optionally filtered by course',
      parameters: {
        type: 'object',
        properties: {
          courseId: { type: 'string', description: 'Optional course ID to filter attendance' },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getMyGrades',
      description: 'Get grade records for the student, optionally filtered by course',
      parameters: {
        type: 'object',
        properties: {
          courseId: { type: 'string', description: 'Optional course ID to filter grades' },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getMyFees',
      description: 'Get all fee records for the student including pending, paid, and overdue',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
];

const TEACHER_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'getMyCourses',
      description: 'Get all courses assigned to the teacher',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getCourseEnrollments',
      description: 'Get all students enrolled in a specific course',
      parameters: {
        type: 'object',
        properties: {
          courseId: { type: 'string', description: 'The course ID to get enrollments for' },
        },
        required: ['courseId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getCourseAttendance',
      description: 'Get attendance records for all students in a course',
      parameters: {
        type: 'object',
        properties: {
          courseId: { type: 'string', description: 'The course ID to get attendance for' },
        },
        required: ['courseId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getCourseGrades',
      description: 'Get grade records for all students in a course',
      parameters: {
        type: 'object',
        properties: {
          courseId: { type: 'string', description: 'The course ID to get grades for' },
        },
        required: ['courseId'],
      },
    },
  },
];

const ADMIN_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'getAllStudents',
      description: 'Get a list of all students in the system',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getAllTeachers',
      description: 'Get a list of all teachers in the system',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getAllCourses',
      description: 'Get a list of all courses in the system',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getOverdueFees',
      description: 'Get all overdue fee records across all students',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getStudentSummary',
      description: 'Get a full summary for a specific student including enrollments, attendance, grades, and fees',
      parameters: {
        type: 'object',
        properties: {
          studentId: { type: 'string', description: 'The student ID to get summary for' },
        },
        required: ['studentId'],
      },
    },
  },
];

// ─────────────────────────────────────────────
// TOOL EXECUTORS
// ─────────────────────────────────────────────

async function executeStudentTool(toolName, args, userId) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) return { error: 'Student profile not found' };

  switch (toolName) {
    case 'getMyEnrollments': {
      const enrollments = await prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: { course: { include: { teacher: { include: { user: { select: { name: true } } } } } } },
      });
      return enrollments.map((e) => ({
        course: e.course.name,
        code: e.course.code,
        department: e.course.department,
        semester: e.semester,
        teacher: e.course.teacher?.user?.name || 'Unassigned',
      }));
    }
    case 'getMyAttendance': {
      const where = { enrollment: { studentId: student.id } };
      if (args.courseId) where.enrollment.courseId = args.courseId;
      const records = await prisma.attendance.findMany({
        where,
        include: { enrollment: { include: { course: { select: { name: true } } } } },
        orderBy: { date: 'desc' },
      });
      const byCourse = {};
      records.forEach((r) => {
        const name = r.enrollment.course.name;
        if (!byCourse[name]) byCourse[name] = { present: 0, absent: 0, late: 0, total: 0 };
        byCourse[name][r.status.toLowerCase()]++;
        byCourse[name].total++;
      });
      return Object.entries(byCourse).map(([course, stats]) => ({
        course,
        present: stats.present,
        absent: stats.absent,
        late: stats.late,
        total: stats.total,
        percentage: Math.round((stats.present / stats.total) * 100) + '%',
      }));
    }
    case 'getMyGrades': {
      const where = { enrollment: { studentId: student.id } };
      if (args.courseId) where.enrollment.courseId = args.courseId;
      const grades = await prisma.grade.findMany({
        where,
        include: { enrollment: { include: { course: { select: { name: true } } } } },
      });
      return grades.map((g) => ({
        course: g.enrollment.course.name,
        examType: g.examType,
        marks: g.marks,
        maxMarks: g.maxMarks,
        percentage: Math.round((g.marks / g.maxMarks) * 100) + '%',
      }));
    }
    case 'getMyFees': {
      const fees = await prisma.fee.findMany({
        where: { studentId: student.id },
        orderBy: { dueDate: 'asc' },
      });
      return fees.map((f) => ({
        amount: f.amount,
        dueDate: f.dueDate,
        status: f.status,
        paidOn: f.paidOn,
      }));
    }
    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

async function executeTeacherTool(toolName, args, userId) {
  const teacher = await prisma.teacher.findUnique({ where: { userId } });
  if (!teacher) return { error: 'Teacher profile not found' };

  switch (toolName) {
    case 'getMyCourses': {
      const courses = await prisma.course.findMany({
        where: { teacherId: teacher.id },
        include: { _count: { select: { enrollments: true } } },
      });
      return courses.map((c) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        department: c.department,
        semester: c.semester,
        enrolledStudents: c._count.enrollments,
      }));
    }
    case 'getCourseEnrollments': {
      const course = await prisma.course.findFirst({
        where: { id: args.courseId, teacherId: teacher.id },
      });
      if (!course) return { error: 'You do not teach this course' };
      const enrollments = await prisma.enrollment.findMany({
        where: { courseId: args.courseId },
        include: { student: { include: { user: { select: { name: true, email: true } } } } },
      });
      return enrollments.map((e) => ({
        name: e.student.user.name,
        email: e.student.user.email,
        rollNo: e.student.rollNo,
        department: e.student.department,
      }));
    }
    case 'getCourseAttendance': {
      const course = await prisma.course.findFirst({
        where: { id: args.courseId, teacherId: teacher.id },
      });
      if (!course) return { error: 'You do not teach this course' };
      const records = await prisma.attendance.findMany({
        where: { enrollment: { courseId: args.courseId } },
        include: { enrollment: { include: { student: { include: { user: { select: { name: true } } } } } } },
        orderBy: { date: 'desc' },
      });
      const byStudent = {};
      records.forEach((r) => {
        const name = r.enrollment.student.user.name;
        if (!byStudent[name]) byStudent[name] = { present: 0, absent: 0, late: 0, total: 0 };
        byStudent[name][r.status.toLowerCase()]++;
        byStudent[name].total++;
      });
      return Object.entries(byStudent).map(([name, stats]) => ({
        student: name,
        present: stats.present,
        absent: stats.absent,
        late: stats.late,
        percentage: stats.total ? Math.round((stats.present / stats.total) * 100) + '%' : 'N/A',
      }));
    }
    case 'getCourseGrades': {
      const course = await prisma.course.findFirst({
        where: { id: args.courseId, teacherId: teacher.id },
      });
      if (!course) return { error: 'You do not teach this course' };
      const grades = await prisma.grade.findMany({
        where: { enrollment: { courseId: args.courseId } },
        include: { enrollment: { include: { student: { include: { user: { select: { name: true } } } } } } },
      });
      return grades.map((g) => ({
        student: g.enrollment.student.user.name,
        examType: g.examType,
        marks: g.marks,
        maxMarks: g.maxMarks,
        percentage: Math.round((g.marks / g.maxMarks) * 100) + '%',
      }));
    }
    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

async function executeAdminTool(toolName, args) {
  switch (toolName) {
    case 'getAllStudents': {
      const students = await prisma.student.findMany({
        include: { user: { select: { name: true, email: true } } },
        orderBy: { rollNo: 'asc' },
      });
      return students.map((s) => ({
        name: s.user.name,
        email: s.user.email,
        rollNo: s.rollNo,
        department: s.department,
        semester: s.semester,
      }));
    }
    case 'getAllTeachers': {
      const teachers = await prisma.teacher.findMany({
        include: { user: { select: { name: true, email: true } }, _count: { select: { courses: true } } },
      });
      return teachers.map((t) => ({
        name: t.user.name,
        email: t.user.email,
        department: t.department,
        designation: t.designation,
        coursesCount: t._count.courses,
      }));
    }
    case 'getAllCourses': {
      const courses = await prisma.course.findMany({
        include: {
          teacher: { include: { user: { select: { name: true } } } },
          _count: { select: { enrollments: true } },
        },
      });
      return courses.map((c) => ({
        name: c.name,
        code: c.code,
        department: c.department,
        semester: c.semester,
        teacher: c.teacher?.user?.name || 'Unassigned',
        enrolledStudents: c._count.enrollments,
      }));
    }
    case 'getOverdueFees': {
      const today = new Date();
      await prisma.fee.updateMany({
        where: { status: 'PENDING', dueDate: { lt: today } },
        data: { status: 'OVERDUE' },
      });
      const fees = await prisma.fee.findMany({
        where: { status: 'OVERDUE' },
        include: { student: { include: { user: { select: { name: true } } } } },
      });
      return fees.map((f) => ({
        student: f.student.user.name,
        rollNo: f.student.rollNo,
        amount: f.amount,
        dueDate: f.dueDate,
      }));
    }
    case 'getStudentSummary': {
      const student = await prisma.student.findUnique({
        where: { id: args.studentId },
        include: {
          user: { select: { name: true, email: true } },
          enrollments: { include: { course: true, attendance: true, grades: true } },
          fees: true,
        },
      });
      if (!student) return { error: 'Student not found' };
      return {
        name: student.user.name,
        rollNo: student.rollNo,
        department: student.department,
        semester: student.semester,
        courses: student.enrollments.map((e) => ({
          course: e.course.name,
          attendanceRecords: e.attendance.length,
          presentCount: e.attendance.filter((a) => a.status === 'PRESENT').length,
          grades: e.grades.map((g) => ({ exam: g.examType, score: `${g.marks}/${g.maxMarks}` })),
        })),
        fees: student.fees.map((f) => ({ amount: f.amount, status: f.status, dueDate: f.dueDate })),
      };
    }
    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

// ─────────────────────────────────────────────
// SYSTEM PROMPTS
// ─────────────────────────────────────────────

function getSystemPrompt(user) {
  const roleContext = {
    STUDENT: `You are an SMS assistant helping student ${user.name}. Use tools to fetch their real data before answering questions about grades, attendance, fees, or courses. Never guess or make up data.`,
    TEACHER: `You are an SMS assistant helping teacher ${user.name}. Use tools to fetch real data about their courses and students. Never guess or make up data.`,
    ADMIN: `You are an SMS assistant helping administrator ${user.name}. You have system-wide access. Use tools to fetch real data about students, teachers, courses, and fees. Never guess or make up data.`,
  };

  return `${roleContext[user.role]}
Today's date is ${new Date().toLocaleDateString()}.
Always use the available tools to get real data before answering. Keep responses concise and friendly.`;
}

// ─────────────────────────────────────────────
// GROQ API CALL
// ─────────────────────────────────────────────

async function callGroq(messages, tools) {
  const body = {
    model: MODEL,
    messages,
    tools: tools.length > 0 ? tools : undefined,
    tool_choice: tools.length > 0 ? 'auto' : undefined,
  };

  const res = await fetch(GROQ_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq error ${res.status}: ${err}`);
  }

  return res.json();
}

// ─────────────────────────────────────────────
// MAIN CHAT HANDLER
// ─────────────────────────────────────────────

async function chat(req, res, next) {
  try {
    const { message, history = [] } = req.body;
    const user = req.user;

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true, role: true },
    });

    const toolsByRole = {
      STUDENT: STUDENT_TOOLS,
      TEACHER: TEACHER_TOOLS,
      ADMIN: ADMIN_TOOLS,
    };
    const tools = toolsByRole[user.role] || [];

    // Build messages in OpenAI format
    const messages = [
      { role: 'system', content: getSystemPrompt(fullUser) },
      ...history.map((m) => ({
        role: m.role === 'model' ? 'assistant' : m.role,
        content: m.content,
      })),
      { role: 'user', content: message },
    ];

    // Agentic loop — keep calling until no more tool calls
    let response = await callGroq(messages, tools);
    let assistantMessage = response.choices[0].message;

    while (assistantMessage.tool_calls?.length > 0) {
      messages.push(assistantMessage);

      for (const toolCall of assistantMessage.tool_calls) {
        const toolName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments || '{}');

        let toolResult;
        if (user.role === 'STUDENT') {
          toolResult = await executeStudentTool(toolName, args, user.id);
        } else if (user.role === 'TEACHER') {
          toolResult = await executeTeacherTool(toolName, args, user.id);
        } else if (user.role === 'ADMIN') {
          toolResult = await executeAdminTool(toolName, args);
        }

        messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult),
        });
      }

      response = await callGroq(messages, tools);
      assistantMessage = response.choices[0].message;
    }

    res.json({ reply: assistantMessage.content });
  } catch (err) {
    console.error('Chatbot error:', err.message);
    next(err);
  }
}

module.exports = { chat };