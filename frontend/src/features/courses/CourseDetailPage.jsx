import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../lib/api';
import Card from '../../components/Card';
import EnrollStudentForm from '../enrollments/EnrollStudentForm';
import MarkAttendanceRow from '../attendance/MarkAttendanceRow';
import AddGradeRow from '../grades/AddGradeRow';
import { ArrowLeft, Plus } from 'lucide-react';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);

  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [tab, setTab] = useState('roster'); // 'roster' | 'attendance' | 'grades'

  useEffect(() => {
    api
      .get(`/courses/${id}`)
      .then(({ data }) => setCourse(data.course))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load course'))
      .finally(() => setLoading(false));

    if (user?.role === 'ADMIN') {
      api.get('/students').then(({ data }) => setStudents(data.students)).catch(() => {});
    }
  }, [id, user]);

  const refreshCourse = () => {
    api.get(`/courses/${id}`).then(({ data }) => setCourse(data.course));
  };

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!course) return null;

  const isTeacherView = user?.role === 'TEACHER';

  return (
    <div>
      <Link to="/courses" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} /> Back to courses
      </Link>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">{course.name}</h1>
          <p className="text-sm text-muted">
            {course.code} • {course.department} • Semester {course.semester}
          </p>
          <p className="mt-1 text-xs text-muted">
            Taught by {course.teacher?.user?.name || 'Unassigned'}
          </p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowEnrollForm(true)}
            className="flex items-center gap-2 rounded-lg bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <Plus size={16} /> Enroll Student
          </button>
        )}
      </div>

      {isTeacherView && (
        <div className="mb-4 flex gap-2 border-b border-slate-200">
          {['roster', 'attendance', 'grades'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`border-b-2 px-3 py-2 text-sm font-medium capitalize transition ${
                tab === t ? 'border-brand-900 text-brand-900' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <Card>
        {(!isTeacherView || tab === 'roster') && (
          <>
            <h2 className="mb-3 text-sm font-semibold text-ink">Enrolled Students</h2>
            {course.enrollments.length === 0 ? (
              <p className="text-sm text-muted">No students enrolled yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {course.enrollments.map((e) => (
                  <li key={e.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="text-ink">{e.student.user.name}</span>
                    <span className="text-muted">{e.student.rollNo}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {isTeacherView && tab === 'attendance' && (
          <>
            <h2 className="mb-3 text-sm font-semibold text-ink">Mark Attendance</h2>
            {course.enrollments.length === 0 ? (
              <p className="text-sm text-muted">No students enrolled yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {course.enrollments.map((e) => (
                  <MarkAttendanceRow key={e.id} enrollment={e} />
                ))}
              </div>
            )}
          </>
        )}

        {isTeacherView && tab === 'grades' && (
          <>
            <h2 className="mb-3 text-sm font-semibold text-ink">Enter Grades</h2>
            {course.enrollments.length === 0 ? (
              <p className="text-sm text-muted">No students enrolled yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {course.enrollments.map((e) => (
                  <AddGradeRow key={e.id} enrollment={e} />
                ))}
              </div>
            )}
          </>
        )}
      </Card>

      {showEnrollForm && (
        <EnrollStudentForm
          students={students}
          courseId={course.id}
          semester={course.semester}
          onEnrolled={() => refreshCourse()}
          onClose={() => setShowEnrollForm(false)}
        />
      )}
    </div>
  );
}