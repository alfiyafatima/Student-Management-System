import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import Card from '../../components/Card';
import { Users, GraduationCap, BookOpen, Wallet, CalendarCheck, ClipboardList } from 'lucide-react';

function StatCard({ icon: Icon, label, value, to }) {
  const content = (
    <Card className="flex items-center gap-4">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="text-xl font-semibold text-ink">{value}</p>
      </div>
    </Card>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

function AdminDashboard() {
  const [counts, setCounts] = useState({ students: 0, teachers: 0, courses: 0, overdueFees: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/students'),
      api.get('/teachers'),
      api.get('/courses'),
      api.get('/fees/overdue'),
    ]).then(([students, teachers, courses, fees]) => {
      setCounts({
        students: students.data.students.length,
        teachers: teachers.data.teachers.length,
        courses: courses.data.courses.length,
        overdueFees: fees.data.fees.length,
      });
    });
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={Users} label="Students" value={counts.students} to="/students" />
      <StatCard icon={GraduationCap} label="Teachers" value={counts.teachers} to="/teachers" />
      <StatCard icon={BookOpen} label="Courses" value={counts.courses} to="/courses" />
      <StatCard icon={Wallet} label="Overdue Fees" value={counts.overdueFees} to="/fees" />
    </div>
  );
}

function TeacherDashboard() {
  const [courseCount, setCourseCount] = useState(0);

  useEffect(() => {
    api.get('/courses').then(({ data }) => {
      setCourseCount(data.courses.filter((c) => c.teacher?.user).length);
    });
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <StatCard icon={BookOpen} label="My Courses" value={courseCount} to="/courses" />
      <StatCard icon={CalendarCheck} label="Mark Attendance" value="Go to a course" to="/courses" />
    </div>
  );
}

function StudentDashboard() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard icon={CalendarCheck} label="Attendance" value="View" to="/my-attendance" />
      <StatCard icon={ClipboardList} label="Grades" value="View" to="/my-grades" />
      <StatCard icon={Wallet} label="Fees" value="View" to="/my-fees" />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold text-ink">Welcome back, {user?.name}</h1>
      <p className="mb-6 text-sm text-muted">Here's an overview of your {user?.role.toLowerCase()} account.</p>

      {user?.role === 'ADMIN' && <AdminDashboard />}
      {user?.role === 'TEACHER' && <TeacherDashboard />}
      {user?.role === 'STUDENT' && <StudentDashboard />}
    </div>
  );
}
