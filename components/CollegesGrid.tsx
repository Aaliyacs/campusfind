'use client';

import React, { useEffect, useState } from 'react';
import { College } from '@/types';
import { CollegeCard } from './CollegeCard';
import { useSession } from 'next-auth/react';
import { useToast } from './Toast';

interface CollegesGridProps {
  colleges: College[];
}

export function CollegesGrid({ colleges }: CollegesGridProps) {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Fetch saved colleges
  useEffect(() => {
    if (session) {
      fetch('/api/save-college')
        .then((res) => res.json())
        .then((data) => {
          if (data.savedIds) setSavedIds(data.savedIds);
        })
        .catch((err) => console.error(err));
    } else {
      setSavedIds([]);
    }
  }, [session]);

  // Fetch compare list from localStorage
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

  const handleToggleSave = async (id: string) => {
    try {
      const res = await fetch('/api/save-college', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collegeId: id }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.saved) {
          setSavedIds((prev) => [...prev, id]);
          showToast(data.message || 'College saved to dashboard', 'success');
        } else {
          setSavedIds((prev) => prev.filter((item) => item !== id));
          showToast(data.message || 'College removed from dashboard', 'info');
        }
      } else {
        showToast(data.error || 'Failed to update saved list', 'error');
      }
    } catch (err) {
      showToast('Something went wrong', 'error');
    }
  };

  const handleToggleCompare = (id: string) => {
    let updated = [...compareIds];
    if (compareIds.includes(id)) {
      updated = updated.filter((item) => item !== id);
      showToast('Removed from comparison list', 'info');
    } else {
      if (compareIds.length >= 3) {
        showToast('You can compare a maximum of 3 colleges', 'error');
        return;
      }
      updated.push(id);
      showToast('Added to comparison list', 'success');
    }
    setCompareIds(updated);
    localStorage.setItem('compareColleges', JSON.stringify(updated));
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {colleges.map((college) => (
        <CollegeCard
          key={college.id}
          college={college}
          isSaved={savedIds.includes(college.id)}
          onToggleSave={handleToggleSave}
          isComparing={compareIds.includes(college.id)}
          onToggleCompare={handleToggleCompare}
        />
      ))}
    </div>
  );
}
