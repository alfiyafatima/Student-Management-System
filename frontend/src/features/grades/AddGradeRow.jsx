import { useState } from 'react';
import api from '../../lib/api';

const EXAM_TYPES = ['QUIZ', 'MIDTERM', 'FINAL', 'ASSIGNMENT'];

export default function AddGradeRow({ enrollment }) {
  const [examType, setExamType] = useState('QUIZ');
  const [marks, setMarks] = useState('');
  const [maxMarks, setMaxMarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleAdd = async () => {
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await api.post('/grades', {
        enrollmentId: enrollment.id,
        examType,
        marks: Number(marks),
        maxMarks: Number(maxMarks),
      });
      setSaved(true);
      setMarks('');
      setMaxMarks('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add grade');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{enrollment.student.user.name}</p>
        <p className="text-xs text-muted">{enrollment.student.rollNo}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
      <select
        value={examType}
        onChange={(e) => setExamType(e.target.value)}
        className="rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-brand-700"
      >
        {EXAM_TYPES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>

      <input
        type="number"
        placeholder="Marks"
        value={marks}
        onChange={(e) => setMarks(e.target.value)}
        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-brand-700"
      />
      <span className="text-xs text-muted">/</span>
      <input
        type="number"
        placeholder="Max"
        value={maxMarks}
        onChange={(e) => setMaxMarks(e.target.value)}
        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-brand-700"
      />

      <button
        onClick={handleAdd}
        disabled={saving || !marks || !maxMarks}
        className="rounded-lg bg-brand-900 px-3 py-1 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {saving ? '…' : 'Add'}
      </button>

      {saved && <span className="text-xs text-success">Saved</span>}
      {error && <span className="text-xs text-danger">{error}</span>}
      </div>
    </div>
  );
}