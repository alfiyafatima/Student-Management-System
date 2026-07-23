import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../lib/api';
import Card from '../../components/Card';

export default function MyGradesPage() {
  const { user } = useSelector((state) => state.auth);
  const [enrollments, setEnrollments] = useState([]);
  const [gradesByEnrollment, setGradesByEnrollment] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.student?.id) return;

    api
      .get(`/enrollments/student/${user.student.id}`)
      .then(async ({ data }) => {
        setEnrollments(data.enrollments);
        const results = await Promise.all(
          data.enrollments.map((e) => api.get(`/grades/enrollment/${e.id}`))
        );
        const map = {};
        data.enrollments.forEach((e, idx) => {
          map[e.id] = results[idx].data.grades;
        });
        setGradesByEnrollment(map);
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to load grades'))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (error) return <p className="text-sm text-danger">{error}</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-ink">My Grades</h1>

      {enrollments.length === 0 ? (
        <p className="text-sm text-muted">You're not enrolled in any courses yet.</p>
      ) : (
        <div className="space-y-4">
          {enrollments.map((e) => {
            const grades = gradesByEnrollment[e.id] || [];
            return (
              <Card key={e.id}>
                <h3 className="mb-3 font-medium text-ink">
                  {e.course.name} <span className="text-xs text-muted">({e.course.code})</span>
                </h3>
                {grades.length === 0 ? (
                  <p className="text-sm text-muted">No grades entered yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-xs uppercase tracking-wide text-muted">
                      <tr>
                        <th className="py-1">Exam</th>
                        <th className="py-1">Score</th>
                        <th className="py-1">%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {grades.map((g) => (
                        <tr key={g.id}>
                          <td className="py-1.5 text-ink">{g.examType}</td>
                          <td className="py-1.5 text-muted">
                            {g.marks} / {g.maxMarks}
                          </td>
                          <td className="py-1.5 text-muted">
                            {Math.round((g.marks / g.maxMarks) * 100)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}