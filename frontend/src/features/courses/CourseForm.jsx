import { useState } from 'react';
import api from '../../lib/api';

export default function CourseForm({ teachers, onCreated, onClose }) {
  const [form, setForm] = useState({ name: '', code: '', department: '', semester: '', teacherId: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: form.name,
        code: form.code,
        department: form.department,
        semester: Number(form.semester),
        teacherId: form.teacherId || null,
      };
      const { data } = await api.post('/courses', payload);
      onCreated(data.course);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create course');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
      <form onSubmit={handleSubmit} className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-semibold text-ink">New Course</h2>

        {error && <p className="mb-3 text-sm text-danger">{error}</p>}

        <label className="mb-1 block text-sm font-medium text-ink">Course name</label>
        <input
          name="name"
          required
          value={form.name}
          onChange={handleChange}
          className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        />

        <label className="mb-1 block text-sm font-medium text-ink">Course code</label>
        <input
          name="code"
          required
          value={form.code}
          onChange={handleChange}
          className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        />

        <label className="mb-1 block text-sm font-medium text-ink">Department</label>
        <input
          name="department"
          required
          value={form.department}
          onChange={handleChange}
          className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        />

        <label className="mb-1 block text-sm font-medium text-ink">Semester</label>
        <input
          type="number"
          name="semester"
          required
          min={1}
          max={8}
          value={form.semester}
          onChange={handleChange}
          className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        />

        <label className="mb-1 block text-sm font-medium text-ink">Assign teacher (optional)</label>
        <select
          name="teacherId"
          value={form.teacherId}
          onChange={handleChange}
          className="mb-5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
        >
          <option value="">— Unassigned —</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.user.name} ({t.department})
            </option>
          ))}
        </select>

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
            {saving ? 'Creating…' : 'Create course'}
          </button>
        </div>
      </form>
    </div>
  );
}