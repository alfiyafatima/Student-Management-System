import { useState, useEffect } from 'react';
import { Cookie, X, ChevronDown, ChevronUp } from 'lucide-react';

const BROWSER_INSTRUCTIONS = {
  Chrome: {
    steps: [
      'Click the lock icon 🔒 in the address bar',
      'Select "Cookies and site data"',
      'Make sure cookies are set to "Allow"',
    ],
  },
  Firefox: {
    steps: [
      'Click the shield icon in the address bar',
      'Go to "Enhanced Tracking Protection"',
      'Toggle off protection for this site',
    ],
  },
  Safari: {
    steps: [
      'Go to Safari → Settings → Privacy',
      'Uncheck "Prevent cross-site tracking"',
      'Refresh the page',
    ],
  },
  Edge: {
    steps: [
      'Click the lock icon 🔒 in the address bar',
      'Select "Cookies and site data"',
      'Make sure cookies are set to "Allow"',
    ],
  },
};

function detectBrowser() {
  const ua = navigator.userAgent;
  if (ua.includes('Edg/')) return 'Edge';
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Safari')) return 'Safari';
  return 'Chrome'; // default fallback
}

export default function CookieNotice() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const browser = detectBrowser();
  const instructions = BROWSER_INSTRUCTIONS[browser];

  useEffect(() => {
    // Only show if user hasn't acknowledged it before
    const acknowledged = localStorage.getItem('sms_cookie_acknowledged');
    if (!acknowledged) setVisible(true);
  }, []);

  const handleAcknowledge = () => {
    localStorage.setItem('sms_cookie_acknowledged', 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
      <div className="flex items-start gap-3">
        <Cookie size={18} className="mt-0.5 flex-shrink-0 text-warning" />
        <div className="flex-1">
          <p className="font-medium text-ink">Cookies required for login</p>
          <p className="mt-0.5 text-muted">
            This app uses secure cookies for authentication. Please ensure
            third-party cookies are enabled in your browser for this site to work.
          </p>

          {/* Expandable browser instructions */}
          <button
            onClick={() => setExpanded((p) => !p)}
            className="mt-2 flex items-center gap-1 text-xs font-medium text-warning hover:underline"
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            How to enable cookies in {browser}
          </button>

          {expanded && (
            <ol className="mt-2 space-y-1 pl-4">
              {instructions.steps.map((step, i) => (
                <li key={i} className="list-decimal text-xs text-muted">
                  {step}
                </li>
              ))}
            </ol>
          )}

          <button
            onClick={handleAcknowledge}
            className="mt-3 rounded-lg bg-warning px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
          >
            Got it, cookies are enabled
          </button>
        </div>

        <button
          onClick={handleAcknowledge}
          className="flex-shrink-0 rounded-lg p-1 text-muted hover:bg-amber-100"
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}