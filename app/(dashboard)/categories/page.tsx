'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

const CATEGORY_COLORS = ['#6366f1', '#ef4444', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { session } = useAuthStore();
  const userId = session?.user?.id ?? '';
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
        .order('name');
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!userId,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('categories').insert({
        user_id: userId,
        name: name.trim(),
        color,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', userId] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editingId) return;
      const { error } = await supabase
        .from('categories')
        .update({ name: name.trim(), color, updated_at: new Date().toISOString() })
        .eq('id', editingId)
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', userId] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('categories').delete().eq('id', id).eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories', userId] }),
  });

  const openModal = (cat?: { id: string; name: string; color: string }) => {
    if (cat) {
      setEditingId(cat.id);
      setName(cat.name);
      setColor(cat.color);
    } else {
      setEditingId(null);
      setName('');
      setColor(CATEGORY_COLORS[Math.floor(Math.random() * CATEGORY_COLORS.length)]);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setName('');
  };

  const handleSave = () => {
    if (!name.trim()) return;
    if (editingId) updateMutation.mutate();
    else createMutation.mutate();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this category? Contacts in it will become uncategorized.')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-4">
      <p className="text-slate-600 text-sm mb-4">Organize contacts by relationship type</p>
      {isLoading ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <ul className="space-y-3 mb-20">
          {categories.map((cat: { id: string; name: string; color: string }) => (
            <li
              key={cat.id}
              className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm"
            >
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
              <span className="flex-1 font-medium text-slate-900">{cat.name}</span>
              <button
                type="button"
                onClick={() => openModal(cat)}
                className="text-primary font-medium text-sm"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat.id)}
                className="text-red-500 font-medium text-sm"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => openModal()}
        className="fixed bottom-24 left-4 right-4 py-4 rounded-xl bg-primary text-primary-foreground font-semibold"
      >
        + Add Category
      </button>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h3>
            <input
              type="text"
              placeholder="Category name (e.g. Family, Friends)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary mb-4"
            />
            <p className="text-sm font-semibold text-slate-900 mb-2">Color</p>
            <div className="flex gap-3 mb-6">
              {CATEGORY_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 rounded-full shrink-0 ${color === c ? 'ring-2 ring-offset-2 ring-slate-900' : ''}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!name.trim() || createMutation.isPending || updateMutation.isPending}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-70"
              >
                {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
