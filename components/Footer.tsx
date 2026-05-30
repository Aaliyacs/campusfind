import React from 'react';
import { GraduationCap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-brand-600 dark:text-brand-400" />
          <span className="text-zinc-950 dark:text-zinc-50 font-bold tracking-tight">CampusFind</span>
        </div>
        <p className="text-sm">
          © {new Date().getFullYear()} CampusFind. Empowering students in college discovery.
        </p>
        <div className="flex gap-6 text-sm">
          <a href="#" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Contact Support</a>
        </div>
      </div>
    </footer>
  );
}
