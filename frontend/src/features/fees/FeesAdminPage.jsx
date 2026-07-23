import { useEffect, useState } from 'react';
import api from '../../lib/api';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import FeeForm from './FeeForm';
import { Plus } from 'lucide-react';

export default function FeesAdminPage() {
  const [tab, setTab] = useState('overdue'); // 'overdue' | 'all'
  const [overdue, setOverdue] = useState([]);
  const [allFees, setAllFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadOverdue = async () => {
    try {
      const { data } = await api.get('/fees/overdue');
      setOverdue(data.fees);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load overdue fees');
    }
  };

  const loadAllFees = async () => {
    try {
      const { data } = await api.get('/fees/all');
      setAllFees(data.fees);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load fees');
    }
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadOverdue(), loadAllFees()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    api.get('/students').then(({ data }) => setStudents(data.students)).catch(() => {});
  }, []);

  const handlePay = async (id) => {
    try {
      await api.patch(`/fees/${id}/pay`);
      // Refresh both lists after marking paid
      await Promise.all([loadOverdue(), loadAllFees()]);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update fee');
    }
  };

  const handleCreated = async () => {
    // Refresh both lists so the new fee appears in All Fees immediately
    // and overdue list updates if the due date was in the past
    await Promise.all([loadOverdue(), loadAllFees()]);
  };

  const TABS = [
    { key: 'overdue', label: `Overdue (${overdue.length})` },
    { key: 'all', label: `All Fees (${allFees.length})` },
  ];

  const FeeTable = ({ fees, showPayButton }) => (
    fees.length === 0 ? (
      <p className="p-6 text-sm text-muted">
        {tab === 'overdue' ? 'No overdue fees. 🎉' : 'No fee records yet.'}
      </p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3">Student</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Due Date</th>
              <th className="px-5 py-3">Status</th>
              {showPayButton && <th className="px-5 py-3"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fees.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 text-ink">
                  {f.student.user.name}{' '}
                  <span className="text-muted">({f.student.rollNo})</span>
                </td>
                <td className="px-5 py-3 text-ink">₹{f.amount.toLocaleString()}</td>
                <td className="px-5 py-3 text-muted">
                  {new Date(f.dueDate).toLocaleDateString()}
                </td>
                <td className="px-5 py-3">
                  <Badge value={f.status} />
                </td>
                {showPayButton && (
                  <td className="px-5 py-3">
                    {f.status !== 'PAID' && (
                      <button
                        onClick={() => handlePay(f.id)}
                        className="rounded-lg border border-success px-3 py-1 text-xs font-medium text-success hover:bg-emerald-50"
                      >
                        Mark Paid
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Fees</h1>
          <p className="text-sm text-muted">Manage student fee records</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          <Plus size={16} /> New Fee
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      {/* Tab switcher */}
      <div className="mb-4 flex gap-2 border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition ${
              tab === t.key
                ? 'border-brand-900 text-brand-900'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden p-0">
        {loading ? (
          <p className="p-6 text-sm text-muted">Loading…</p>
        ) : tab === 'overdue' ? (
          <FeeTable fees={overdue} showPayButton={true} />
        ) : (
          <FeeTable fees={allFees} showPayButton={true} />
        )}
      </Card>

      {showForm && (
        <FeeForm
          students={students}
          onCreated={handleCreated}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}