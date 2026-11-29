import { useState, useRef, useEffect, type FC, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Bot, User as UserIcon } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useStudentStore } from '@/stores/studentStore';
import { cn, formatCurrency } from '@/lib/utils';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  'Check my attendance',
  'Pending fees status',
  'Upcoming exams',
  'Active assignments',
];

export const AIAssistant: FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { attendance, academics, fees, assignments, exams } = useStudentStore();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hi! I am NEXORA AI. Ask me about your attendance, fees, exams, CGPA, or assignments.',
      timestamp: 'Just now',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const generateReply = (query: string): string => {
    const q = query.toLowerCase();

    if (q.includes('attendance')) {
      return `Your overall attendance is ${attendance.overall}% (${attendance.present}/${attendance.total} classes attended). Keep it above 75% to stay eligible for semester exams.`;
    }
    if (q.includes('fee') || q.includes('payment') || q.includes('due')) {
      return fees.remaining > 0
        ? `You have ${formatCurrency(fees.remaining)} remaining out of ${formatCurrency(fees.total)}. Paid so far: ${formatCurrency(fees.paid)}.`
        : `All your fees (${formatCurrency(fees.total)}) are fully paid!`;
    }
    if (q.includes('exam') || q.includes('test')) {
      const nextExam = exams[0];
      return nextExam
        ? `You have ${exams.length} scheduled exams. Next up: ${nextExam.name} on ${nextExam.date} (${nextExam.startTime} - ${nextExam.endTime}).`
        : 'No upcoming exams are currently scheduled.';
    }
    if (q.includes('assignment') || q.includes('homework')) {
      const activeCount = assignments.filter((a) => a.status === 'active').length;
      return `You currently have ${activeCount} active assignment(s). Visit the Assignments page to view deadlines and submit your work.`;
    }
    if (q.includes('cgpa') || q.includes('grade') || q.includes('academic')) {
      return `Your current CGPA is ${academics.cgpa.toFixed(2)} with ${academics.totalCredits}/${academics.requiredCredits} credits earned.`;
    }

    return `I'm here to help, ${user.displayName}! You can ask me about your attendance (${attendance.overall}%), CGPA (${academics.cgpa.toFixed(2)}), fees, exams, or assignments.`;
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: generateReply(trimmed),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[340px] sm:w-[380px] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-2xl shadow-black/25"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-dark)] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">NEXORA AI Assistant</p>
                  <p className="text-[11px] text-white/80">Smart Campus Copilot</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white transition-colors"
                aria-label="Close AI Assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="max-h-72 overflow-y-auto p-4 space-y-3 bg-[var(--color-background)]/50"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex items-start gap-2',
                    msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row',
                  )}
                >
                  <div
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs',
                      msg.sender === 'assistant'
                        ? 'bg-[var(--color-primary)]/15 text-[var(--color-primary)]'
                        : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)]',
                    )}
                  >
                    {msg.sender === 'assistant' ? (
                      <Bot className="h-3.5 w-3.5" />
                    ) : (
                      <UserIcon className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div
                    className={cn(
                      'max-w-[78%] rounded-xl px-3 py-2 text-xs leading-relaxed',
                      msg.sender === 'assistant'
                        ? 'bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text-primary)]'
                        : 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]',
                    )}
                  >
                    <p>{msg.text}</p>
                    <span
                      className={cn(
                        'mt-1 block text-[10px]',
                        msg.sender === 'assistant'
                          ? 'text-[var(--color-text-secondary)]'
                          : 'opacity-75',
                      )}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Prompts */}
            <div className="flex flex-wrap gap-1.5 border-t border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]/50 hover:text-[var(--color-primary)] transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[var(--color-border)] bg-[var(--color-card)] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask NEXORA AI..."
                className="flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:border-[var(--color-primary)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-dark)] disabled:opacity-50 transition-colors"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-white shadow-lg shadow-[var(--color-primary)]/35 hover:shadow-xl transition-shadow"
        aria-label="Toggle NEXORA AI Assistant"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
      </motion.button>
    </div>
  );
};

export default AIAssistant;
