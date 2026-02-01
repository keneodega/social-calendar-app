'use client';

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function CalendarPage() {
  const { session } = useAuthStore();
  const userId = session?.user?.id ?? '';

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ['reminders', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reminders')
        .select('*, contact:contacts(name)')
        .eq('user_id', userId)
        .in('status', ['pending', 'scheduled'])
        .order('scheduled_at', { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!userId,
  });

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold text-slate-900 mb-4">Upcoming Check-ins</h2>
      {isLoading ? (
        <p className="text-slate-500">Loading...</p>
      ) : reminders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-slate-600">No scheduled check-ins</p>
          <p className="text-slate-400 text-sm mt-2">
            Add contacts and log interactions to get smart check-in suggestions
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reminders.map((r: { id: string; scheduled_at: string; contact?: { name: string }; status: string }) => (
            <li
              key={r.id}
              className="p-4 bg-white rounded-xl border-l-4 border-primary shadow-sm"
            >
              <p className="text-sm font-semibold text-primary">{formatDate(r.scheduled_at)}</p>
              <p className="font-medium text-slate-900 mt-1">{(r as { contact?: { name: string } }).contact?.name ?? 'Contact'}</p>
              <p className="text-xs text-slate-500 mt-1">{r.status}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
