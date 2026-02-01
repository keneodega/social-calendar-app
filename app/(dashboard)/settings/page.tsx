'use client';

import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

export default function SettingsPage() {
  const router = useRouter();
  const { session, setSession } = useAuthStore();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      setSession(null);
      router.replace('/login');
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to sign out');
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Settings</h2>
      <p className="text-slate-500 text-sm mb-6">{session?.user?.email ?? ''}</p>
      <button
        type="button"
        onClick={handleSignOut}
        className="w-full py-4 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600"
      >
        Sign Out
      </button>
    </div>
  );
}
