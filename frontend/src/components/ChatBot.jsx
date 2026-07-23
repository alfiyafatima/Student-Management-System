import { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { MessageCircle, X, Send, Loader2, Bot } from 'lucide-react';
import api from '../lib/api';

const WELCOME_BY_ROLE = {
  STUDENT: "Hi! I'm your SMS assistant. Ask me about your grades, attendance, fees, or enrolled courses.",
  TEACHER: "Hi! I'm your SMS assistant. Ask me about your courses, student performance, or attendance records.",
  ADMIN: "Hi! I'm your SMS assistant. Ask me about students, teachers, courses, or fee records.",
};

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-900 text-white">
          <Bot size={14} />
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
          isUser
            ? 'rounded-tr-sm bg-brand-900 text-white'
            : 'rounded-tl-sm bg-slate-100 text-ink'
        }`}
      >
        {msg.content}
      </div>
    </div>
  );
}

export default function ChatBot() {
  const { user } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]); // { role: 'user'|'model', content: string }[]
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom whenever a new message arrives
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, loading]);

  // Focus input when chat opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = { role: 'user', content: text };
    const updatedHistory = [...history, userMessage];

    setHistory(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/chatbot', {
        message: text,
        // Send history excluding the message we just added (backend adds it)
        history: history,
      });

      setHistory([...updatedHistory, { role: 'model', content: data.reply }]);
    } catch (err) {
      setHistory([
        ...updatedHistory,
        {
          role: 'model',
          content: err.response?.data?.error || 'Sorry, something went wrong. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => setHistory([]);

  if (!user) return null;

  const welcome = WELCOME_BY_ROLE[user.role] || "Hi! How can I help you today?";

  return (
    <>
      {/* Chat window */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex w-80 flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6 sm:w-96">
          {/* Header */}
          <div className="flex items-center justify-between rounded-t-2xl bg-brand-900 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                <Bot size={14} className="text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">SMS Assistant</p>
                <p className="text-xs text-white/70">{user.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {history.length > 0 && (
                <button
                  onClick={clearChat}
                  className="rounded-lg px-2 py-1 text-xs text-white/70 hover:bg-white/10 hover:text-white"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" style={{ maxHeight: '380px', minHeight: '200px' }}>
            {/* Welcome message */}
            <div className="flex gap-2">
              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-900 text-white">
                <Bot size={14} />
              </div>
              <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-slate-100 px-3 py-2 text-sm leading-relaxed text-ink">
                {welcome}
              </div>
            </div>

            {history.map((msg, i) => (
              <Message key={i} msg={msg} />
            ))}

            {loading && (
              <div className="flex gap-2">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-900 text-white">
                  <Bot size={14} />
                </div>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-slate-100 px-3 py-2">
                  <Loader2 size={14} className="animate-spin text-muted" />
                  <span className="text-xs text-muted">Thinking…</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Suggested prompts — only shown when no history yet */}
          {history.length === 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-4 py-2">
              {(user.role === 'STUDENT'
                ? ['My attendance?', 'My grades?', 'Any pending fees?']
                : user.role === 'TEACHER'
                ? ['My courses?', 'Class attendance summary?', 'Recent grades?']
                : ['How many students?', 'Overdue fees?', 'All courses?']
              ).map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => { setInput(prompt); inputRef.current?.focus(); }}
                  className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-muted hover:border-brand-700 hover:text-brand-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="flex items-end gap-2 border-t border-slate-200 p-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything…"
              rows={1}
              className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
              style={{ maxHeight: '80px' }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-900 text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Floating trigger button */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="fixed bottom-4 right-4 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-brand-900 text-white shadow-lg transition hover:bg-brand-700 hover:scale-105 sm:right-6"
        aria-label="Toggle chat assistant"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </>
  );
}