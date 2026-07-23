import { useState } from 'react';
import api from '../../lib/api';
import Badge from '../../components/Badge';

const STATUSES = ['PRESENT', 'ABSENT', 'LATE'];

export default function MarkAttendanceRow({ enrollment }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('PRESENT');
  const [saving, setSaving] = useState(false);
  const [lastMarked, setLastMarked] = useState(null);
  const [error, setError] = useState('');

  const handleMark = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.post('/attendance', {
        enrollmentId: enrollment.id,
        date,
        status,
      });
      setLastMarked(data.attendance);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to mark attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{enrollment.student.user.name}</p>
        <p className="text-xs text-muted">{enrollment.student.rollNo}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-brand-700"
      />

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-brand-700"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <button
        onClick={handleMark}
        disabled={saving}
        className="rounded-lg bg-brand-900 px-3 py-1 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {saving ? '…' : 'Mark'}
      </button>

      {lastMarked && <Badge value={lastMarked.status} />}
      {error && <span className="text-xs text-danger">{error}</span>}
      </div>
    </div>
  );
}