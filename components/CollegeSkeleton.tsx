import React from 'react';

export function CollegeSkeleton() {
  return (
    <div className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 overflow-hidden shadow-sm animate-pulse">
      {/* Aspect ratio container */}
      <div className="aspect-[16/10] w-full bg-zinc-200 dark:bg-zinc-800" />
      <div className="p-5 space-y-4">
        <div className="space-y-2">
          {/* Location placeholder */}
          <div className="h-3 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          {/* Name placeholder */}
          <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          {/* Description placeholder */}
          <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          <div className="h-4 w-5/6 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        </div>
        {/* Metrics border */}
        <div className="grid grid-cols-2 gap-4 py-3 border-y border-zinc-100 dark:border-zinc-800">
          <div className="space-y-1">
            <div className="h-3 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
            <div className="h-4 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          </div>
          <div className="space-y-1">
            <div className="h-3 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
            <div className="h-4 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          </div>
        </div>
        {/* Button placeholders */}
        <div className="flex gap-2">
          <div className="h-9 flex-1 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-9 flex-1 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
