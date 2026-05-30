'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function HeroSearch() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/colleges?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/colleges');
    }
  };

  return (
    <form onSubmit={handleSearch} className="w-full max-w-2xl relative">
      <div className="relative flex items-center">
        <span className="absolute inset-y-0 left-4 flex items-center text-zinc-400">
          <Search className="w-5 h-5" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search colleges by name or location..."
          className="w-full pl-12 pr-28 sm:pr-32 py-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 text-sm sm:text-base shadow-lg transition-all"
        />
        <button
          type="submit"
          className="absolute right-2 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition-all"
        >
          Search
        </button>
      </div>
    </form>
  );
}
