import { useEffect, useState } from 'react';
import api from '../../lib/api';
import Card from '../../components/Card';

export default function TeachersListPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/teachers')
      .then(({ data }) => setTeachers(data.teachers))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load teachers'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink">Teachers</h1>
        <p className="text-sm text-muted">{teachers.length} total</p>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <Card className="overflow-hidden p-0">
        {loading ? (
          <p className="p-6 text-sm text-muted">Loading teachers…</p>
        ) : teachers.length === 0 ? (
          <p className="p-6 text-sm text-muted">No teachers found.</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Designation</th>
                <th className="px-5 py-3">Courses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-ink">{t.user.name}</td>
                  <td className="px-5 py-3 text-muted">{t.user.email}</td>
                  <td className="px-5 py-3 text-muted">{t.department}</td>
                  <td className="px-5 py-3 text-muted">{t.designation || '—'}</td>
                  <td className="px-5 py-3 text-muted">
                    {t.courses.length === 0 ? '—' : t.courses.map((c) => c.code).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </Card>
    </div>
  );
}