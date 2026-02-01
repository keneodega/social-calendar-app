'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ContactDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { session } = useAuthStore();
  const userId = session?.user?.id ?? '';
  const [showLogForm, setShowLogForm] = useState(false);

  const { data: contact, isLoading } = useQuery({
    queryKey: ['contact', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*, category:categories(*), interactions(*, conversation_summaries(*))')
        .eq('id', id)
        .eq('user_id', userId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id && !!userId,
  });

  const logInteractionMutation = useMutation({
    mutationFn: async (notes: string) => {
      const { data, error } = await supabase
        .from('interactions')
        .insert({
          contact_id: id,
          occurred_at: new Date().toISOString(),
          type: 'manual',
          notes,
        })
        .select()
        .single();
      if (error) throw error;

      await supabase
        .from('contacts')
        .update({ last_interaction_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq('id', id);

      if (notes.trim()) {
        try {
          const { data: summaryData } = await supabase.functions.invoke('summarize-conversation', {
            body: { notes, interactionId: data.id },
          });
          const payload = summaryData as { summary?: string; topics?: string[] } | null;
          if (payload?.summary) {
            await supabase.from('conversation_summaries').insert({
              interaction_id: data.id,
              summary: payload.summary,
              topics: payload.topics ?? [],
            });
          }
        } catch {
          // Summarization is optional
        }
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact', id] });
      queryClient.invalidateQueries({ queryKey: ['contacts', userId] });
      setShowLogForm(false);
    },
    onError: (err) => window.alert(err instanceof Error ? err.message : 'Failed to log'),
  });

  if (isLoading || !contact) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const interactions = (contact as { interactions?: Array<{ id: string; occurred_at: string; notes?: string; conversation_summaries?: Array<{ summary: string }> }> })?.interactions ?? [];
  const category = (contact as { category?: { name: string; color: string } })?.category;
  const contactName = (contact as { name: string }).name;
  const lastInteractionAt = (contact as { last_interaction_at: string | null }).last_interaction_at;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="text-center mb-6">
        <div
          className="w-18 h-18 rounded-full flex items-center justify-center text-white font-semibold text-2xl mx-auto mb-3"
          style={{ width: 72, height: 72, backgroundColor: category?.color ?? '#94a3b8' }}
        >
          {contactName.charAt(0).toUpperCase()}
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{contactName}</h2>
        <p className="text-slate-500 text-sm">{category?.name ?? 'Uncategorized'}</p>
        <p className="text-slate-400 text-xs mt-1">
          Last contact: {lastInteractionAt ? formatDate(lastInteractionAt) : 'Never'}
        </p>
      </div>

      <div className="space-y-3 mb-6">
        <Link
          href={`/contact/edit/${id}`}
          className="block w-full py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-center"
        >
          Edit Contact
        </Link>
        <button
          type="button"
          onClick={() => setShowLogForm(true)}
          className="block w-full py-4 rounded-xl bg-slate-100 text-slate-900 font-semibold"
        >
          Log Interaction
        </button>
      </div>

      {showLogForm && (
        <LogInteractionForm
          onSubmit={(notes) => logInteractionMutation.mutate(notes)}
          onCancel={() => setShowLogForm(false)}
          isLoading={logInteractionMutation.isPending}
        />
      )}

      <h3 className="text-lg font-semibold text-slate-900 mb-3">Past Interactions</h3>
      {interactions.length === 0 ? (
        <p className="text-slate-500 text-sm">No interactions logged yet</p>
      ) : (
        <ul className="space-y-3">
          {interactions.map((i) => (
            <li key={i.id} className="p-4 bg-white rounded-xl border-l-4 border-primary shadow-sm">
              <p className="text-xs font-semibold text-primary">{formatDate(i.occurred_at)}</p>
              {i.notes && <p className="text-slate-900 text-sm mt-1">{i.notes}</p>}
              {i.conversation_summaries?.[0] && (
                <p className="text-slate-500 text-sm mt-1 italic">{i.conversation_summaries[0].summary}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LogInteractionForm({
  onSubmit,
  onCancel,
  isLoading,
}: {
  onSubmit: (notes: string) => void;
  onCancel: () => void;
  isLoading: boolean;
}) {
  const [notes, setNotes] = useState('');
  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200 mb-6">
      <label className="block text-sm font-semibold text-slate-900 mb-2">Notes (optional)</label>
      <textarea
        placeholder="What did you talk about?"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={3}
        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <div className="flex gap-3 mt-3">
        <button type="button" onClick={onCancel} className="flex-1 py-2 text-slate-600 font-medium">
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onSubmit(notes)}
          disabled={isLoading}
          className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-70"
        >
          {isLoading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
}
