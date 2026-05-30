'use client';

import React from 'react';
import Link from 'next/link';
import { Star, MapPin, ArrowRight, Heart, BarChart3 } from 'lucide-react';
import { College } from '@/types';
import { formatCurrency, formatPackage, truncateText } from '@/utils';
import { useSession } from 'next-auth/react';
import { useToast } from './Toast';

interface CollegeCardProps {
  college: College;
  isSaved: boolean;
  onToggleSave?: (id: string) => void;
  isComparing: boolean;
  onToggleCompare?: (id: string) => void;
}

export function CollegeCard({
  college,
  isSaved,
  onToggleSave,
  isComparing,
  onToggleCompare
}: CollegeCardProps) {
  const { data: session } = useSession();
  const { showToast } = useToast();

  const handleSaveClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session) {
      showToast('Please sign in to save colleges', 'error');
      return;
    }

    if (onToggleSave) {
      onToggleSave(college.id);
    }
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (onToggleCompare) {
      onToggleCompare(college.id);
    }
  };

  return (
    <div className="group relative flex flex-col w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:bg-zinc-50 dark:hover:bg-zinc-900 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 animate-fade-in">
      {/* College Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
        <img
          src={college.image}
          alt={college.name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Rating overlay */}
        <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{college.rating.toFixed(1)}</span>
        </div>

        {/* Save/Favorite overlay */}
        <button
          onClick={handleSaveClick}
          className={`absolute top-3 right-3 p-2 rounded-full border backdrop-blur-md transition-all shadow-md ${
            isSaved
              ? 'bg-rose-500 border-rose-500 text-white hover:bg-rose-600'
              : 'bg-black/60 border-white/10 text-white hover:bg-white/10'
          }`}
          title={isSaved ? "Saved" : "Save College"}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* College Body */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          {/* Location */}
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs font-medium mb-2">
            <MapPin className="w-3.5 h-3.5 text-zinc-400" />
            <span>{college.location}, {college.state}</span>
          </div>

          {/* Name */}
          <h3 className="text-zinc-950 dark:text-zinc-50 font-bold text-lg leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors mb-2 line-clamp-1">
            {college.name}
          </h3>

          {/* Description */}
          <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-4 leading-relaxed line-clamp-2">
            {truncateText(college.description, 120)}
          </p>
        </div>

        <div>
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4 py-3 border-y border-zinc-100 dark:border-zinc-800 text-xs mb-4">
            <div>
              <p className="text-zinc-400 font-medium">Avg Fees</p>
              <p className="text-zinc-900 dark:text-zinc-100 font-bold mt-0.5">
                {formatCurrency(college.fees)} / yr
              </p>
            </div>
            <div>
              <p className="text-zinc-400 font-medium">Avg Placement</p>
              <p className="text-zinc-900 dark:text-zinc-100 font-bold mt-0.5">
                {formatPackage(college.averagePackage)}
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCompareClick}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                isComparing
                  ? 'bg-brand-50 border-brand-200 dark:bg-brand-950/20 dark:border-brand-900 text-brand-600 dark:text-brand-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              {isComparing ? 'Comparing' : 'Compare'}
            </button>

            <Link
              href={`/colleges/${college.id}`}
              className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white rounded-xl text-xs font-semibold shadow-md shadow-brand-600/5 hover:shadow-brand-600/15 transition-all"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
