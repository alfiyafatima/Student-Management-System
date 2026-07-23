import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import Card from '../../components/Card';
import CourseForm from './CourseForm';
import { Plus } from 'lucide-react';

export default function CoursesListPage() {
  const { user } = useSelector((state) => state.auth);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api
      .get('/courses')
      .then(({ data }) => setCourses(data.courses))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load courses'))
      .finally(() => setLoading(false));

    if (user?.role === 'ADMIN') {
      api.get('/teachers').then(({ data }) => setTeachers(data.teachers)).catch(() => {});
    }
  }, [user]);

  // Server already scopes results by role (admin: all, teacher: own courses,
  // student: enrolled courses) — no client-side filtering needed.
  const visibleCourses = courses;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">
            {user?.role === 'TEACHER' ? 'My Courses' : 'Courses'}
          </h1>
          <p className="text-sm text-muted">{visibleCourses.length} total</p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <Plus size={16} /> New Course
          </button>
        )}
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-sm text-muted">Loading courses…</p>
        ) : visibleCourses.length === 0 ? (
          <p className="text-sm text-muted">No courses found.</p>
        ) : (
          visibleCourses.map((c) => (
            <Card key={c.id}>
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-ink">{c.name}</h3>
                  <p className="text-xs text-muted">{c.code}</p>
                </div>
                <span className="rounded-md bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-900">
                  Sem {c.semester}
                </span>
              </div>
              <p className="mb-3 text-sm text-muted">{c.department}</p>
              <p className="mb-3 text-xs text-muted">
                Teacher: {c.teacher?.user?.name || 'Unassigned'}
              </p>
              <Link
                to={`/courses/${c.id}`}
                className="text-sm font-medium text-brand-700 hover:underline"
              >
                View details →
              </Link>
            </Card>
          ))
        )}
      </div>

      {showForm && (
        <CourseForm
          teachers={teachers}
          onCreated={(course) => setCourses((prev) => [...prev, course])}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}