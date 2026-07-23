import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import Card from '../../components/Card';
import { Search } from 'lucide-react';

export default function StudentsListPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api
      .get('/students')
      .then(({ data }) => setStudents(data.students))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load students'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter(
    (s) =>
      s.user.name.toLowerCase().includes(query.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(query.toLowerCase()) ||
      s.department.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Students</h1>
          <p className="text-sm text-muted">{students.length} total</p>
        </div>
        <div className="relative sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, roll no, department…"
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <Card className="overflow-hidden p-0">
        {loading ? (
          <p className="p-6 text-sm text-muted">Loading students…</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-muted">No students found.</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Roll No</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Semester</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-ink">
                    <Link to={`/students/${s.id}`} className="hover:text-brand-700 hover:underline">
                      {s.rollNo}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-ink">{s.user.name}</td>
                  <td className="px-5 py-3 text-muted">{s.user.email}</td>
                  <td className="px-5 py-3 text-muted">{s.department}</td>
                  <td className="px-5 py-3 text-muted">{s.semester}</td>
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