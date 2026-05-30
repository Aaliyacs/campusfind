import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { College } from '@/types';
import { HeroSearch } from '@/components/HeroSearch';
import { CollegesGrid } from '@/components/CollegesGrid';
import { PredictorTool } from '@/components/PredictorTool';
import { BookOpen, BarChart3, Heart, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export const revalidate = 60;

export default async function HomePage() {
  let trendingColleges: College[] = [];
  let allColleges: College[] = [];

  try {
    const dbColleges = await prisma.college.findMany({
      orderBy: { rating: 'desc' },
    });

    allColleges = dbColleges.map((c) => ({
      ...c,
      courses: c.courses as any,
    }));

    trendingColleges = allColleges.slice(0, 3);
  } catch (error) {
    console.error('Failed to fetch colleges for homepage:', error);
  }

  return (
    <div className="space-y-20 pb-20 animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-zinc-50 dark:bg-zinc-950 py-20 sm:py-32 border-b border-zinc-200 dark:border-zinc-800 transition-colors">
        {/* Soft colorful gradients for premium feel */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative flex flex-col items-center text-center space-y-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 text-xs font-semibold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 fill-current" />
            Empowering Your Academic Journey
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 max-w-3xl leading-none">
            Find the Perfect College for <span className="text-brand-600 dark:text-brand-400">Your Future</span>
          </h1>

          <p className="text-zinc-500 dark:text-zinc-400 max-w-xl text-base sm:text-lg">
            Discover premier engineering, science, and commerce universities. Compare fees, ratings, placements, and save your favorites in one click.
          </p>

          <HeroSearch />
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:bg-zinc-50 dark:hover:bg-zinc-900 shadow-sm hover:shadow-md transition-all">
            <div className="p-3 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 w-fit mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">Detailed Overviews</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">
              Explore exhaustive lists of courses, annual fee breakdowns, and real-time student reviews for a transparent picture.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:bg-zinc-50 dark:hover:bg-zinc-900 shadow-sm hover:shadow-md transition-all">
            <div className="p-3 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 w-fit mb-4">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">Compare Side-by-Side</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">
              Add up to 3 colleges to compare tuition fees, rating, highest placement packages, and average salary metrics side-by-side.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:bg-zinc-50 dark:hover:bg-zinc-900 shadow-sm hover:shadow-md transition-all">
            <div className="p-3 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 w-fit mb-4">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">Saved Dashboard</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">
              Create an account, save your favorite universities, and build a curated decision dashboard for your college applications.
            </p>
          </div>
        </div>
      </section>

      {/* Trending Colleges Section */}
      {trendingColleges.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight">
                Trending Colleges
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                Highly rated institutions based on student satisfaction and average placement packages.
              </p>
            </div>
            <Link
              href="/colleges"
              className="group hidden sm:flex items-center gap-1.5 text-brand-600 dark:text-brand-400 font-semibold text-sm hover:text-brand-500 transition-colors"
            >
              View all colleges
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <CollegesGrid colleges={trendingColleges} />

          <div className="text-center sm:hidden pt-4">
            <Link
              href="/colleges"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-bold text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              View All Colleges
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* Predictor & Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side Predictor */}
        <div className="lg:col-span-5 w-full order-last lg:order-first">
          {allColleges.length > 0 ? (
            <PredictorTool colleges={allColleges} />
          ) : (
            <div className="p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 rounded-3xl text-center text-zinc-500">
              Admission Predictor loading... (Database seed required)
            </div>
          )}
        </div>

        {/* Right Side Text Info */}
        <div className="lg:col-span-7 space-y-6 lg:pl-8">
          <h2 className="text-3xl sm:text-4xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight leading-tight">
            Not sure if you will get in? Try our <span className="text-brand-600 dark:text-brand-400">Admission Predictor</span>
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Enter your high school 12th board examination percentage score, and our intelligent algorithm matches your score against historic admission requirements and average packages to predict your chances of getting admitted (High, Medium, or Low).
          </p>
          <ul className="space-y-3.5">
            <li className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300 font-medium">
              <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              Accurate predictions matching historic intake percentiles.
            </li>
            <li className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300 font-medium">
              <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              Calculated using top colleges placement standards.
            </li>
            <li className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300 font-medium">
              <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              100% free and instant results, no data sharing required.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
