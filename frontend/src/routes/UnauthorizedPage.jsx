import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 text-center">
      <ShieldAlert size={40} className="text-danger" />
      <h1 className="text-xl font-semibold text-ink">Access denied</h1>
      <p className="text-sm text-muted">You don't have permission to view this page.</p>
      <Link to="/dashboard" className="mt-2 text-sm font-medium text-brand-700 hover:underline">
        Back to dashboard
      </Link>
    </div>
  );
}
