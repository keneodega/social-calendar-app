'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import type { Database } from '@/types/database';

type Contact = Database['public']['Tables']['contacts']['Row'] & {
  category: { name: string; color: string } | null;
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  return days === 0 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`;
}

export default function ContactsPage() {
  const { session } = useAuthStore();
  const userId = session?.user?.id ?? '';

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ['contacts', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*, category:categories(*)')
        .eq('user_id', userId)
        .order('last_interaction_at', { ascending: false, nullsFirst: false });
      if (error) throw error;
      return data as Contact[];
    },
    enabled: !!userId,
  });

  return (
    <div className="p-4">
      {isLoading ? (
        <p className="text-slate-500 py-8">Loading contacts...</p>
      ) : contacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-slate-600 text-lg mb-2">No contacts yet</p>
          <p className="text-slate-400 text-sm mb-6">Add contacts to start managing your relationships</p>
          <Link
            href="/contact/add"
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90"
          >
            Add Contact
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {contacts.map((contact) => (
            <li key={contact.id}>
              <Link
                href={`/contact/${contact.id}`}
                className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg shrink-0"
                  style={{ backgroundColor: contact.category?.color ?? '#94a3b8' }}
                >
                  {contact.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900 truncate">{contact.name}</p>
                  <p className="text-xs text-slate-500">{contact.category?.name ?? 'Uncategorized'}</p>
                  <p className="text-xs text-slate-400">
                    Last contact: {contact.last_interaction_at ? formatDate(contact.last_interaction_at) : 'Never'}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
