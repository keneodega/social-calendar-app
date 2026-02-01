'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

type Message = { role: 'user' | 'assistant'; content: string };

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setIsLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const { data, error } = await supabase.functions.invoke('relationship-coach', {
        body: { message: trimmed, userId: session?.user?.id },
      });
      if (error) throw error;
      const reply = (data as { reply?: string })?.reply ?? 'Sorry, I could not generate a response.';
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex-1 overflow-auto p-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <h2 className="text-xl font-semibold text-slate-900 mb-3">Relationship Coach</h2>
            <p className="text-slate-600 max-w-sm">
              Ask me anything about maintaining relationships, starting conversations, or
              strengthening your connections. I&apos;m here to help!
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {messages.map((msg, i) => (
              <li
                key={i}
                className={`max-w-[85%] p-3.5 rounded-2xl ${
                  msg.role === 'user'
                    ? 'ml-auto bg-primary text-primary-foreground'
                    : 'mr-auto bg-white border border-slate-200 text-slate-900'
                }`}
              >
                <p className="text-[15px] whitespace-pre-wrap">{msg.content}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="p-4 bg-white border-t border-slate-200 flex items-end gap-3">
        <textarea
          placeholder="Ask for relationship advice..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
          maxLength={500}
          disabled={isLoading}
          rows={2}
          className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
        />
        <button
          type="button"
          onClick={sendMessage}
          disabled={!input.trim() || isLoading}
          className="px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-60 shrink-0"
        >
          {isLoading ? (
            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
          ) : (
            'Send'
          )}
        </button>
      </div>
    </div>
  );
}
