'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

const navItems = [
  { href: '/contacts', label: 'Contacts', icon: '👤' },
  { href: '/calendar', label: 'Calendar', icon: '📅' },
  { href: '/coach', label: 'Coach', icon: '💬' },
  { href: '/categories', label: 'Categories', icon: '📁' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;
    if (!session) {
      router.replace('/login');
    }
  }, [session, isLoading, router]);

  if (isLoading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between shrink-0">
        <h1 className="text-lg font-semibold">Social Calendar</h1>
        <Link
          href="/contact/add"
          className="text-primary-foreground text-2xl font-light hover:opacity-90"
          aria-label="Add contact"
        >
          +
        </Link>
      </header>

      <main className="flex-1 overflow-auto">{children}</main>

      <nav className="bg-white border-t border-slate-200 px-2 py-2 flex justify-around shrink-0">
        {navItems.map(({ href, label, icon }) => {
          const isActive = pathname === href || (href !== '/contacts' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <span className="text-lg">{icon}</span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
