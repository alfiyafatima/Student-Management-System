import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../lib/api';
import Card from '../../components/Card';
import Badge from '../../components/Badge';

export default function MyAttendancePage() {
  const { user } = useSelector((state) => state.auth);
  const [enrollments, setEnrollments] = useState([]);
  const [attendanceByEnrollment, setAttendanceByEnrollment] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.student?.id) return;

    api
      .get(`/enrollments/student/${user.student.id}`)
      .then(async ({ data }) => {
        setEnrollments(data.enrollments);
        const results = await Promise.all(
          data.enrollments.map((e) => api.get(`/attendance/enrollment/${e.id}`))
        );
        const map = {};
        data.enrollments.forEach((e, idx) => {
          map[e.id] = results[idx].data.attendance;
        });
        setAttendanceByEnrollment(map);
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to load attendance'))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (error) return <p className="text-sm text-danger">{error}</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-ink">My Attendance</h1>

      {enrollments.length === 0 ? (
        <p className="text-sm text-muted">You're not enrolled in any courses yet.</p>
      ) : (
        <div className="space-y-4">
          {enrollments.map((e) => {
            const records = attendanceByEnrollment[e.id] || [];
            const presentCount = records.filter((r) => r.status === 'PRESENT').length;
            const pct = records.length ? Math.round((presentCount / records.length) * 100) : 0;

            return (
              <Card key={e.id}>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-ink">{e.course.name}</h3>
                    <p className="text-xs text-muted">{e.course.code}</p>
                  </div>
                  <span className="text-sm font-semibold text-ink">{pct}% present</span>
                </div>
                {records.length === 0 ? (
                  <p className="text-sm text-muted">No attendance marked yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {records.map((r) => (
                      <div key={r.id} className="flex items-center gap-1 text-xs text-muted">
                        {new Date(r.date).toLocaleDateString()} <Badge value={r.status} />
                      </div>
                    ))}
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
