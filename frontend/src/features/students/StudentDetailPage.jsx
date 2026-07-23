import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../lib/api';
import Card from '../../components/Card';
import { ArrowLeft } from 'lucide-react';

export default function StudentDetailPage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/students/${id}`)
      .then(({ data }) => setStudent(data.student))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load student'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!student) return null;

  return (
    <div>
      <Link to="/students" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} /> Back to students
      </Link>

      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-900">
          {student.user.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-ink">{student.user.name}</h1>
          <p className="text-sm text-muted">
            {student.rollNo} • {student.department} • Semester {student.semester}
          </p>
        </div>
      </div>

      <Card>
        <h2 className="mb-3 text-sm font-semibold text-ink">Enrolled Courses</h2>
        {student.enrollments.length === 0 ? (
          <p className="text-sm text-muted">Not enrolled in any courses yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {student.enrollments.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-ink">{e.course.name}</span>
                <span className="text-muted">{e.course.code}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
