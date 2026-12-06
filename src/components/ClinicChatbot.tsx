import { useEffect, useRef, useState } from 'react';
import { CalendarCheck2, MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { Lang, TRANSLATIONS } from '../data/translations';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface ClinicChatbotProps {
  lang: Lang;
  onOpenBooking: () => void;
}

export function ClinicChatbot({ lang, onOpenBooking }: ClinicChatbotProps) {
  const t = TRANSLATIONS[lang].chat;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          messages: updatedHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || t.errorFallback);
      }

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const detail = err instanceof Error ? err.message : t.errorFallback;
      setErrorMsg(detail || t.errorFallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([]);
    setErrorMsg('');
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2.5 h-12 px-5 bg-[#09303a] hover:bg-[#0d6e66] text-white text-sm font-semibold rounded-xl shadow-lg border border-[#144c58] transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d6e66]"
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>{t.launcherLabel}</span>
        </button>
      ) : (
        <section
          aria-label={t.title}
          className="w-[calc(100vw-2rem)] sm:w-[400px] h-[520px] max-h-[82vh] bg-white border border-[#d4e3e6] rounded-xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#09303a] text-white flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-semibold text-white truncate">
                {t.title}
              </h3>
              <p className="text-xs text-[#9ec4cb] truncate">{t.subtitle}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label={t.resetAria}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#b8d2d7] hover:text-white hover:bg-[#144c58] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t.closeAria}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#b8d2d7] hover:text-white hover:bg-[#144c58] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f5f9fa]">
            {/* Welcome Message */}
            <div className="bg-white border border-[#d4e3e6] rounded-xl p-3.5 text-sm text-[#0b2329] leading-relaxed max-w-[90%]">
              {t.welcomeMessage}
            </div>

            {/* Starter Prompts when conversation hasn't started */}
            {messages.length === 0 && (
              <div className="flex flex-col items-start gap-2 pt-1">
                {t.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="text-left text-xs font-medium text-[#09303a] bg-[#e8f1f3] hover:bg-[#0d6e66] hover:text-white border border-[#d4e3e6] rounded-lg px-3 py-2 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed max-w-[85%] whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#09303a] text-white'
                      : 'bg-white border border-[#d4e3e6] text-[#0b2329]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#d4e3e6] rounded-xl px-3.5 py-2.5 text-xs text-[#49636a]">
                  {t.thinking}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="bg-[#fdf2f2] border border-[#e5b8b8] rounded-xl px-3.5 py-2.5 text-xs text-[#9e2a2b] leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Booking Shortcut + Disclaimer */}
          <div className="px-4 py-2 bg-white border-t border-[#e8f1f3] flex items-center justify-between gap-2 text-[11px] text-[#49636a]">
            <span className="truncate">{t.disclaimer}</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenBooking();
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#0d6e66] hover:text-[#09303a] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              <span>{t.bookShortcut}</span>
            </button>
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 bg-white border-t border-[#d4e3e6] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              maxLength={1000}
              disabled={isLoading}
              aria-label={t.placeholder}
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#f5f9fa] border border-[#d4e3e6] rounded-lg text-[#062128] placeholder:text-[#688188] focus:outline-none focus:border-[#0d6e66] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label={t.sendAria}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#0d6e66] hover:bg-[#09303a] disabled:bg-[#b8cdd0] text-white transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
