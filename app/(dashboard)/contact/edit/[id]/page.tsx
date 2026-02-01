'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useForm, Controller, type Resolver } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

const editContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  preferredCheckInDays: z.coerce.number().min(1, 'Min 1 day').max(365, 'Max 365 days'),
  categoryId: z.string().optional(),
});

type EditContactForm = z.infer<typeof editContactSchema>;

export default function EditContactPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { session } = useAuthStore();
  const userId = session?.user?.id ?? '';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialized = useRef(false);

  const { data: contact, isLoading } = useQuery({
    queryKey: ['contact', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*, category:categories(*)')
        .eq('id', id)
        .eq('user_id', userId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id && !!userId,
  });

  const { data: categories = [] } = useQuery({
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

  const updateMutation = useMutation({
    mutationFn: async (data: EditContactForm) => {
      const { error } = await supabase
        .from('contacts')
        .update({
          name: data.name,
          category_id: data.categoryId || null,
          preferred_check_in_days: data.preferredCheckInDays,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact', id] });
      queryClient.invalidateQueries({ queryKey: ['contacts', userId] });
      router.back();
    },
    onError: (err) => window.alert(err instanceof Error ? err.message : 'Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('contacts').delete().eq('id', id).eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', userId] });
      router.replace('/contacts');
    },
    onError: (err) => window.alert(err instanceof Error ? err.message : 'Failed to delete'),
  });

  const { control, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<EditContactForm>({
    resolver: zodResolver(editContactSchema) as Resolver<EditContactForm>,
  });

  const selectedCategoryId = watch('categoryId');

  useEffect(() => {
    if (contact && !initialized.current) {
      initialized.current = true;
      const c = contact as { name: string; preferred_check_in_days: number; category_id?: string };
      reset({
        name: c.name,
        preferredCheckInDays: c.preferred_check_in_days,
        categoryId: c.category_id ?? categories[0]?.id ?? '',
      });
    }
  }, [contact?.id, categories, reset, contact]);

  if (isLoading || !contact) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const onSubmit = (data: EditContactForm) => {
    setIsSubmitting(true);
    updateMutation.mutate(data, { onSettled: () => setIsSubmitting(false) });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      deleteMutation.mutate();
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-900">Edit Contact</h2>
        <Link href={`/contact/${id}`} className="text-primary font-medium text-sm">Cancel</Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Name</label>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <input
                {...field}
                placeholder="Contact name"
                className={`w-full px-4 py-3 rounded-xl border bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary ${errors.name ? 'border-red-500' : 'border-slate-200'}`}
              />
            )}
          />
          {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Category</label>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat: { id: string; name: string; color: string }) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setValue('categoryId', cat.id)}
                  className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-colors ${
                    selectedCategoryId === cat.id
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                  style={selectedCategoryId !== cat.id ? { borderColor: cat.color } : undefined}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Preferred check-in (days)</label>
          <Controller
            control={control}
            name="preferredCheckInDays"
            render={({ field }) => (
              <input
                {...field}
                type="number"
                min={1}
                max={365}
                placeholder="7"
                value={field.value || 7}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value, 10) : 0)}
                className={`w-full px-4 py-3 rounded-xl border bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary ${errors.preferredCheckInDays ? 'border-red-500' : 'border-slate-200'}`}
              />
            )}
          />
          {errors.preferredCheckInDays && (
            <p className="mt-1 text-sm text-red-500">{errors.preferredCheckInDays.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-70"
        >
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <button
        type="button"
        onClick={handleDelete}
        disabled={deleteMutation.isPending}
        className="w-full py-4 mt-4 text-red-500 font-semibold"
      >
        Delete Contact
      </button>
    </div>
  );
}
