'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { College } from '@/types';
import { CollegesGrid } from '@/components/CollegesGrid';
import { LayoutDashboard, User, Heart, BarChart3, GraduationCap, Mail } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // State
  const [savedColleges, setSavedColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const fetchSavedColleges = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await fetch('/api/save-college');
      const data = await res.json();
      if (res.ok && data.savedColleges) {
        setSavedColleges(data.savedColleges);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchSavedColleges();
    }
  }, [session]);

  if (status === 'loading' || (status === 'authenticated' && loading)) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-zinc-500 animate-pulse space-y-4">
        <LayoutDashboard className="w-12 h-12 text-brand-600 animate-spin mx-auto" />
        <p className="font-semibold">Loading student dashboard...</p>
      </div>
    );
  }

  if (!session) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight flex items-center gap-2">
          <LayoutDashboard className="w-8 h-8 text-brand-600 dark:text-brand-400" />
          Student Dashboard
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
          Manage your saved universities, view profile information, and organize comparisons.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Card */}
        <aside className="lg:col-span-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-2xl border-2 border-brand-500/20 uppercase shadow-inner">
              {session.user?.name ? session.user.name.slice(0, 2) : <User className="w-8 h-8" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">{session.user?.name}</h2>
              <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-1 uppercase tracking-wider">
                Student Account
              </p>
            </div>
          </div>

          <div className="border-t border-zinc-100 dark:border-zinc-800 pt-5 space-y-4">
            <div className="flex items-center gap-3 text-sm font-semibold">
              <Mail className="w-4 h-4 text-zinc-400 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Email Address</p>
                <p className="text-zinc-900 dark:text-zinc-100 truncate mt-0.5">{session.user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm font-semibold">
              <GraduationCap className="w-4 h-4 text-zinc-400 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Status</p>
                <p className="text-zinc-900 dark:text-zinc-100 truncate mt-0.5">Active</p>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4 border-t border-zinc-100 dark:border-zinc-800 pt-5 text-center">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-900/50">
              <Heart className="w-4 h-4 text-rose-500 mx-auto" />
              <p className="text-[10px] text-zinc-400 font-bold uppercase mt-1.5">Saved</p>
              <p className="text-lg font-black text-zinc-900 dark:text-zinc-100 mt-0.5">{savedColleges.length}</p>
            </div>
            <Link
              href="/compare"
              className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-900/50 hover:border-brand-300 transition-all block"
            >
              <BarChart3 className="w-4 h-4 text-brand-500 mx-auto" />
              <p className="text-[10px] text-zinc-400 font-bold uppercase mt-1.5">Compare</p>
              <p className="text-xs font-bold text-brand-600 dark:text-brand-400 mt-1">Open Table</p>
            </Link>
          </div>
        </aside>

        {/* Saved Colleges list */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-center pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <h3 className="font-bold text-zinc-950 dark:text-zinc-50 text-base">
              Saved Colleges ({savedColleges.length})
            </h3>
            <Link href="/colleges" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
              Discover More Colleges
            </Link>
          </div>

          {savedColleges.length > 0 ? (
            <CollegesGrid colleges={savedColleges} />
          ) : (
            <div className="p-12 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl space-y-4">
              <Heart className="w-10 h-10 text-rose-500 mx-auto animate-pulse" />
              <p className="text-zinc-500 dark:text-zinc-400 font-semibold">
                Your saved colleges list is empty.
              </p>
              <p className="text-xs text-zinc-400">
                Explore the college listing page and click the heart icon to save colleges to your dashboard.
              </p>
              <Link
                href="/colleges"
                className="inline-block py-2.5 px-5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition-all"
              >
                Find Colleges
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
