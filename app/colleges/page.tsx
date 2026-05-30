'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { College } from '@/types';
import { CollegesGrid } from '@/components/CollegesGrid';
import { CollegeSkeleton } from '@/components/CollegeSkeleton';
import { Search, SlidersHorizontal, MapPin, DollarSign, Star, RotateCcw } from 'lucide-react';

function CollegesPageContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  // State
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [maxFees, setMaxFees] = useState<number>(500000);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('rating-desc');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalColleges, setTotalColleges] = useState<number>(0);

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400); // 400ms debounce
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch colleges
  const fetchColleges = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (selectedLocations.length > 0) params.set('location', selectedLocations.join(','));
      if (maxFees) params.set('maxFees', maxFees.toString());
      if (minRating > 0) params.set('minRating', minRating.toString());
      params.set('page', page.toString());
      params.set('limit', '6');

      const res = await fetch(`/api/colleges?${params.toString()}`);
      const data = await res.json();

      if (res.ok) {
        if (page === 1) {
          setColleges(data.colleges);
        } else {
          setColleges((prev) => [...prev, ...data.colleges]);
        }
        setTotalPages(data.totalPages);
        setTotalColleges(data.total);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, [debouncedSearch, selectedLocations, maxFees, minRating, page]);

  // Handle location toggle
  const toggleLocation = (loc: string) => {
    setSelectedLocations((prev) =>
      prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]
    );
    setPage(1);
  };

  // Reset all filters
  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setSelectedLocations([]);
    setMaxFees(500000);
    setMinRating(0);
    setPage(1);
  };

  // Sort colleges locally
  const getSortedColleges = () => {
    const sorted = [...colleges];
    if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'fees-asc') {
      sorted.sort((a, b) => a.fees - b.fees);
    } else if (sortBy === 'fees-desc') {
      sorted.sort((a, b) => b.fees - a.fees);
    } else if (sortBy === 'pkg-desc') {
      sorted.sort((a, b) => b.averagePackage - a.averagePackage);
    }
    return sorted;
  };

  const locationsList = ['Mumbai', 'Delhi', 'Pilani', 'Vellore', 'Karnataka', 'Hyderabad', 'Rajasthan', 'Tamil Nadu'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight">
          Discover Colleges
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
          Explore and filter {totalColleges} colleges matching your career ambitions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 rounded-2xl p-5 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <h3 className="font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2 text-sm">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </h3>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-zinc-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
          </div>

          {/* Location Filters */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              Location
            </h4>
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
              {locationsList.map((loc) => (
                <label key={loc} className="flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedLocations.includes(loc)}
                    onChange={() => toggleLocation(loc)}
                    className="w-4 h-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span>{loc}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Fees Limit */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" />
              Max Annual Fees
            </h4>
            <div className="space-y-2">
              <input
                type="range"
                min="30000"
                max="500000"
                step="10000"
                value={maxFees}
                onChange={(e) => {
                  setMaxFees(parseInt(e.target.value));
                  setPage(1);
                }}
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-brand-600"
              />
              <div className="flex justify-between text-xs text-zinc-500 font-semibold">
                <span>₹30K</span>
                <span className="text-brand-600 dark:text-brand-400 font-bold">
                  ₹{(maxFees / 100000).toFixed(2)} Lakhs
                </span>
                <span>₹5L</span>
              </div>
            </div>
          </div>

          {/* Rating Filters */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
              <Star className="w-3.5 h-3.5" />
              Minimum Rating
            </h4>
            <div className="space-y-2">
              {[4.5, 4.0, 3.5, 0].map((rating) => (
                <label key={rating} className="flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 font-medium cursor-pointer">
                  <input
                    type="radio"
                    name="rating"
                    checked={minRating === rating}
                    onChange={() => {
                      setMinRating(rating);
                      setPage(1);
                    }}
                    className="w-4 h-4 border-zinc-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span>{rating === 0 ? 'Any Rating' : `${rating.toFixed(1)} & Above`}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Colleges List & Search Result */}
        <div className="lg:col-span-9 space-y-6">
          {/* Search bar & Sort */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-zinc-50 dark:bg-zinc-900/20 p-4 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <div className="relative w-full sm:max-w-md">
              <span className="absolute inset-y-0 left-3 flex items-center text-zinc-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by college name..."
                className="w-full pl-10 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-950 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm rounded-xl"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label htmlFor="sort-by" className="text-xs text-zinc-400 font-semibold whitespace-nowrap uppercase tracking-wider">
                Sort By
              </label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="py-2 px-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 w-full sm:w-auto"
              >
                <option value="rating-desc">Highest Rated</option>
                <option value="fees-asc">Fees: Low to High</option>
                <option value="fees-desc">Fees: High to Low</option>
                <option value="pkg-desc">Placement: Avg Package</option>
              </select>
            </div>
          </div>

          {/* Colleges Listing */}
          {colleges.length > 0 ? (
            <div className="space-y-8">
              <CollegesGrid colleges={getSortedColleges()} />

              {/* Load More Button */}
              {page < totalPages && (
                <div className="flex justify-center pt-4">
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={loading}
                    className="py-3 px-6 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 font-bold text-sm text-zinc-800 dark:text-zinc-200 active:scale-98 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Loading...' : 'Load More Colleges'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <CollegeSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl space-y-4">
                  <p className="text-zinc-500 dark:text-zinc-400 font-medium">
                    No colleges found matching your criteria.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="py-2.5 px-5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition-all"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CollegesPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-zinc-500">
        Loading Colleges Discovery...
      </div>
    }>
      <CollegesPageContent />
    </Suspense>
  );
}
