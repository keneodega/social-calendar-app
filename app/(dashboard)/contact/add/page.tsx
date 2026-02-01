'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, Controller, type Resolver } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

const addContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  preferredCheckInDays: z.coerce.number().min(1, 'Min 1 day').max(365, 'Max 365 days'),
  categoryId: z.string().optional(),
});

type AddContactForm = z.infer<typeof addContactSchema>;

export default function AddContactPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { session } = useAuthStore();
  const userId = session?.user?.id ?? '';
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const { control, handleSubmit, formState: { errors }, watch, setValue } = useForm<AddContactForm>({
    resolver: zodResolver(addContactSchema) as Resolver<AddContactForm>,
    defaultValues: { name: '', preferredCheckInDays: 7, categoryId: '' },
  });

  const selectedCategoryId = watch('categoryId');

  useEffect(() => {
    if (categories.length > 0 && !selectedCategoryId) {
      setValue('categoryId', categories[0].id);
    }
  }, [categories, selectedCategoryId, setValue]);

  const onSubmit = async (data: AddContactForm) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('contacts').insert({
        user_id: userId,
        name: data.name,
        category_id: data.categoryId || null,
        preferred_check_in_days: data.preferredCheckInDays,
      });
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ['contacts', userId] });
      router.back();
    } catch (err: unknown) {
      window.alert(err instanceof Error ? err.message : 'Failed to add contact');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-900">Add Contact</h2>
        <Link href="/contacts" className="text-primary font-medium text-sm">Cancel</Link>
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
                autoFocus
                className={`w-full px-4 py-3 rounded-xl border bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary ${errors.name ? 'border-red-500' : 'border-slate-200'}`}
              />
            )}
          />
          {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Category</label>
          {categories.length === 0 ? (
            <p className="text-slate-500 text-sm">No categories yet. Contact will be uncategorized.</p>
          ) : (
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
          {isSubmitting ? 'Adding...' : 'Add Contact'}
        </button>
      </form>
    </div>
  );
}
