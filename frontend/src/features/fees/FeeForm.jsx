import { useState } from 'react';
import api from '../../lib/api';

export default function FeeForm({ students, onCreated, onClose }) {
  const [form, setForm] = useState({ studentId: '', amount: '', dueDate: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data } = await api.post('/fees', {
        studentId: form.studentId,
        amount: Number(form.amount),
        dueDate: form.dueDate,
      });
      onCreated(data.fee);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create fee');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
      <form onSubmit={handleSubmit} className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-semibold text-ink">New Fee Record</h2>

        {error && <p className="mb-3 text-sm text-danger">{error}</p>}

        <label className="mb-1 block text-sm font-medium text-ink">Student</label>
        <select
          name="studentId"
          required
          value={form.studentId}
          onChange={handleChange}
          className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        >
          <option value="">— Select a student —</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.rollNo} — {s.user.name}
            </option>
          ))}
        </select>

        <label className="mb-1 block text-sm font-medium text-ink">Amount (₹)</label>
        <input
          type="number"
          name="amount"
          required
          min={0}
          value={form.amount}
          onChange={handleChange}
          className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        />

        <label className="mb-1 block text-sm font-medium text-ink">Due date</label>
        <input
          type="date"
          name="dueDate"
          required
          value={form.dueDate}
          onChange={handleChange}
          className="mb-5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? 'Creating…' : 'Create fee'}
          </button>
        </div>
      </form>
    </div>
  );
}