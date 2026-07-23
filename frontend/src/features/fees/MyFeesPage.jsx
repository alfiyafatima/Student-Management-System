import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../lib/api';
import Card from '../../components/Card';
import Badge from '../../components/Badge';

export default function MyFeesPage() {
  const { user } = useSelector((state) => state.auth);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.student?.id) return;

    api
      .get(`/fees/student/${user.student.id}`)
      .then(({ data }) => setFees(data.fees))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load fees'))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (error) return <p className="text-sm text-danger">{error}</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-ink">My Fees</h1>

      <Card className="overflow-hidden p-0">
        {fees.length === 0 ? (
          <p className="p-6 text-sm text-muted">No fee records yet.</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Paid On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fees.map((f) => (
                <tr key={f.id}>
                  <td className="px-5 py-3 text-ink">₹{f.amount.toLocaleString()}</td>
                  <td className="px-5 py-3 text-muted">{new Date(f.dueDate).toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    <Badge value={f.status} />
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {f.paidOn ? new Date(f.paidOn).toLocaleDateString() : '—'}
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