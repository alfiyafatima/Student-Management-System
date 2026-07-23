const STYLES = {
  PRESENT: 'bg-emerald-50 text-success border-success',
  PAID: 'bg-emerald-50 text-success border-success',
  ABSENT: 'bg-red-50 text-danger border-danger',
  OVERDUE: 'bg-red-50 text-danger border-danger',
  LATE: 'bg-amber-50 text-warning border-warning',
  PENDING: 'bg-amber-50 text-warning border-warning',
  ADMIN: 'bg-brand-100 text-brand-900 border-brand-900',
  TEACHER: 'bg-blue-50 text-blue-700 border-blue-700',
  STUDENT: 'bg-slate-100 text-muted border-slate-400',
};

export default function Badge({ value }) {
  const style = STYLES[value] || 'bg-slate-100 text-muted border-slate-400';
  return (
    <span className={`inline-flex items-center rounded-md border-l-2 px-2 py-0.5 text-xs font-medium ${style}`}>
      {value}
    </span>
  );
}
