'use client';

import React, { useEffect, useState } from 'react';
import { College } from '@/types';
import { formatCurrency, formatPackage } from '@/utils';
import { useToast } from '@/components/Toast';
import { BarChart3, Star, MapPin, Trash2, Plus, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ComparePage() {
  const { showToast } = useToast();

  // State
  const [colleges, setColleges] = useState<College[]>([]); // All colleges
  const [comparedColleges, setComparedColleges] = useState<College[]>([]); // Currently compared
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);

  // Load compare IDs from LocalStorage
  useEffect(() => {
    const list = localStorage.getItem('compareColleges');
    if (list) {
      try {
        setCompareIds(JSON.parse(list));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Fetch all colleges and compared colleges details
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch all colleges for selection dropdown
        const allRes = await fetch('/api/colleges?limit=100');
        const allData = await allRes.json();

        if (allRes.ok && allData.colleges) {
          setColleges(allData.colleges);

          const comparedPromises = compareIds.map(async (id) => {
            const res = await fetch(`/api/colleges/${id}`);
            if (res.ok) {
              return await res.json();
            }
            return null;
          });

          const results = await Promise.all(comparedPromises);
          setComparedColleges(results.filter((c) => c !== null));
        }
      } catch (e) {
        console.error(e);
        showToast('Failed to fetch colleges for comparison', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [compareIds]);

  const handleRemoveCollege = (id: string) => {
    const updated = compareIds.filter((item) => item !== id);
    setCompareIds(updated);
    localStorage.setItem('compareColleges', JSON.stringify(updated));
    showToast('College removed from comparison', 'info');
  };

  const handleAddCollege = (id: string) => {
    if (compareIds.includes(id)) {
      showToast('College already in comparison list', 'error');
      return;
    }
    if (compareIds.length >= 3) {
      showToast('You can compare a maximum of 3 colleges', 'error');
      return;
    }
    const updated = [...compareIds, id];
    setCompareIds(updated);
    localStorage.setItem('compareColleges', JSON.stringify(updated));
    setShowDropdown(false);
    showToast('College added to comparison', 'success');
  };

  const availableColleges = colleges.filter((c) => !compareIds.includes(c.id));

  if (loading && comparedColleges.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-zinc-500 animate-pulse space-y-4">
        <BarChart3 className="w-12 h-12 text-brand-600 animate-spin mx-auto" />
        <p className="font-semibold">Loading comparison matrix...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-brand-600 dark:text-brand-400" />
            Compare Colleges
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
            Analyze tuition, rating, and placements side-by-side to make the right choice.
          </p>
        </div>

        {/* Add College CTA */}
        {compareIds.length < 3 && (
          <div className="relative w-full sm:w-auto">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 py-3 px-5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold rounded-xl text-sm shadow-md hover:shadow-lg transition-all"
            >
              <Plus className="w-4 h-4" /> Add College to Compare
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl z-10 max-h-64 overflow-y-auto p-2 custom-scrollbar">
                {availableColleges.length > 0 ? (
                  availableColleges.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleAddCollege(c.id)}
                      className="w-full text-left p-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl text-sm font-semibold text-zinc-900 dark:text-zinc-100 transition-colors flex items-center justify-between"
                    >
                      <span className="truncate pr-2">{c.name}</span>
                      <span className="text-[10px] bg-brand-500/10 text-brand-600 dark:text-brand-400 px-2 py-0.5 rounded-full font-bold">{c.location}</span>
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500 p-4 text-center">No more colleges available to add.</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {comparedColleges.length > 0 ? (
        <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-left border-collapse">
              {/* Columns headers */}
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950/40 divide-y divide-x divide-zinc-200 dark:divide-zinc-800">
                  <th className="px-6 py-6 text-xs font-bold text-zinc-400 uppercase tracking-wider w-1/4">Criteria</th>
                  {comparedColleges.map((college) => (
                    <th key={college.id} className="px-6 py-6 w-1/4 relative">
                      <div className="space-y-4">
                        <button
                          onClick={() => handleRemoveCollege(college.id)}
                          className="absolute top-4 right-4 text-zinc-400 hover:text-rose-500 transition-colors p-1"
                          title="Remove College"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="pr-6">
                          <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-sm sm:text-base leading-snug line-clamp-2">
                            {college.name}
                          </h3>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {college.location}, {college.state}
                          </p>
                        </div>
                      </div>
                    </th>
                  ))}
                  {/* Fill empty comparison columns */}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <th key={i} className="px-6 py-6 w-1/4 text-center text-zinc-400 text-xs font-medium">
                      <div className="py-8 space-y-2">
                        <p>Slot Empty</p>
                        <p className="text-[10px] text-zinc-400 font-normal">Add another college above to compare side-by-side.</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              {/* Table Body rows */}
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm font-semibold divide-x divide-zinc-200 dark:divide-zinc-800">
                {/* 1. Rating */}
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="px-6 py-4 text-zinc-400 font-bold uppercase tracking-wider text-xs">Rating & Reviews</td>
                  {comparedColleges.map((college) => (
                    <td key={college.id} className="px-6 py-4 text-zinc-900 dark:text-zinc-100">
                      <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 py-1 px-2.5 rounded-full text-xs font-bold w-fit">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {college.rating.toFixed(1)} / 5
                      </div>
                      <p className="text-[10px] text-zinc-400 font-semibold mt-1">Based on {college.reviews?.length || 0} reviews</p>
                    </td>
                  ))}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <td key={i} className="px-6 py-4 text-center text-zinc-300 dark:text-zinc-800 font-normal">-</td>
                  ))}
                </tr>

                {/* 2. Fees */}
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="px-6 py-4 text-zinc-400 font-bold uppercase tracking-wider text-xs">Tuition Fees (Annual)</td>
                  {comparedColleges.map((college) => (
                    <td key={college.id} className="px-6 py-4 text-brand-600 dark:text-brand-400 font-black text-sm">
                      {formatCurrency(college.fees)} / yr
                    </td>
                  ))}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <td key={i} className="px-6 py-4 text-center text-zinc-300 dark:text-zinc-800 font-normal">-</td>
                  ))}
                </tr>

                {/* 3. Placement Average */}
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="px-6 py-4 text-zinc-400 font-bold uppercase tracking-wider text-xs">Average Package</td>
                  {comparedColleges.map((college) => (
                    <td key={college.id} className="px-6 py-4 text-zinc-900 dark:text-zinc-100 font-bold">
                      {formatPackage(college.averagePackage)}
                    </td>
                  ))}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <td key={i} className="px-6 py-4 text-center text-zinc-300 dark:text-zinc-800 font-normal">-</td>
                  ))}
                </tr>

                {/* 4. Placement Highest */}
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="px-6 py-4 text-zinc-400 font-bold uppercase tracking-wider text-xs">Highest Package</td>
                  {comparedColleges.map((college) => (
                    <td key={college.id} className="px-6 py-4 text-emerald-600 font-bold">
                      {formatPackage(college.highestPackage)}
                    </td>
                  ))}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <td key={i} className="px-6 py-4 text-center text-zinc-300 dark:text-zinc-800 font-normal">-</td>
                  ))}
                </tr>

                {/* 5. Placement Rate */}
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="px-6 py-4 text-zinc-400 font-bold uppercase tracking-wider text-xs">Placement Rate</td>
                  {comparedColleges.map((college) => (
                    <td key={college.id} className="px-6 py-4 text-zinc-900 dark:text-zinc-100 font-bold">
                      {college.placementRate}%
                    </td>
                  ))}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <td key={i} className="px-6 py-4 text-center text-zinc-300 dark:text-zinc-800 font-normal">-</td>
                  ))}
                </tr>

                {/* 6. Courses count */}
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="px-6 py-4 text-zinc-400 font-bold uppercase tracking-wider text-xs">Courses Offered</td>
                  {comparedColleges.map((college) => (
                    <td key={college.id} className="px-6 py-4 text-zinc-850 dark:text-zinc-200">
                      {college.courses?.length || 0} Programs
                      <p className="text-[10px] text-zinc-400 font-semibold mt-1">e.g. {((college.courses as any[])?.[0]?.name) || 'B.Tech'}</p>
                    </td>
                  ))}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <td key={i} className="px-6 py-4 text-center text-zinc-300 dark:text-zinc-800 font-normal">-</td>
                  ))}
                </tr>

                {/* 7. Action Link */}
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                  <td className="px-6 py-6 text-zinc-400 font-bold uppercase tracking-wider text-xs">Details</td>
                  {comparedColleges.map((college) => (
                    <td key={college.id} className="px-6 py-6">
                      <Link
                        href={`/colleges/${college.id}`}
                        className="inline-flex items-center gap-1 py-2 px-4 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  ))}
                  {[...Array(3 - comparedColleges.length)].map((_, i) => (
                    <td key={i} className="px-6 py-6 text-center text-zinc-300 dark:text-zinc-800 font-normal">-</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl space-y-4">
          <p className="text-zinc-500 dark:text-zinc-400 font-semibold">
            No colleges added to comparison list.
          </p>
          <p className="text-xs text-zinc-400">
            Search and add colleges above or browse the college catalog to start comparing.
          </p>
          <Link
            href="/colleges"
            className="inline-block py-2.5 px-5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition-all"
          >
            Browse Colleges
          </Link>
        </div>
      )}
    </div>
  );
}
