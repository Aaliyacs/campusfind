'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { College, Review } from '@/types';
import { formatCurrency, formatPackage } from '@/utils';
import { useToast } from '@/components/Toast';
import { Star, MapPin, DollarSign, Award, GraduationCap, ChevronLeft, ChevronRight, Heart, BarChart3, Clock, MessageSquare, Send } from 'lucide-react';
import Link from 'next/link';

export default function CollegeDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { data: session } = useSession();
  const { showToast } = useToast();

  // State
  const [college, setCollege] = useState<College | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'placements' | 'reviews'>('overview');
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isComparing, setIsComparing] = useState(false);

  // Review form states
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchCollegeDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/colleges/${id}`);
      const data = await res.json();
      if (res.ok) {
        setCollege(data);
      } else {
        showToast(data.error || 'Failed to load college details', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('Something went wrong while fetching details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const checkSavedState = async () => {
    if (!session) return;
    try {
      const res = await fetch('/api/save-college');
      const data = await res.json();
      if (res.ok && data.savedIds) {
        setIsSaved(data.savedIds.includes(id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const checkCompareState = () => {
    const list = localStorage.getItem('compareColleges');
    if (list) {
      try {
        const ids = JSON.parse(list);
        setIsComparing(ids.includes(id));
      } catch (e) {
        console.error(e);
      }
    }
  };

  useEffect(() => {
    fetchCollegeDetails();
  }, [id]);

  useEffect(() => {
    checkSavedState();
    checkCompareState();
  }, [session, id]);

  const handleToggleSave = async () => {
    if (!session) {
      showToast('Please sign in to save colleges', 'error');
      return;
    }
    try {
      const res = await fetch('/api/save-college', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collegeId: id }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsSaved(data.saved);
        showToast(data.message, data.saved ? 'success' : 'info');
      } else {
        showToast(data.error || 'Error saving college', 'error');
      }
    } catch (e) {
      showToast('Something went wrong', 'error');
    }
  };

  const handleToggleCompare = () => {
    let updated: string[] = [];
    const list = localStorage.getItem('compareColleges');
    if (list) {
      try {
        updated = JSON.parse(list);
      } catch (e) {
        console.error(e);
      }
    }

    if (updated.includes(id)) {
      updated = updated.filter((item) => item !== id);
      setIsComparing(false);
      showToast('Removed from comparison list', 'info');
    } else {
      if (updated.length >= 3) {
        showToast('You can compare a maximum of 3 colleges', 'error');
        return;
      }
      updated.push(id);
      setIsComparing(true);
      showToast('Added to comparison list', 'success');
    }
    localStorage.setItem('compareColleges', JSON.stringify(updated));
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      showToast('Please sign in to write a review', 'error');
      return;
    }
    if (commentInput.trim().length < 5) {
      showToast('Comment must be at least 5 characters long', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/colleges/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: ratingInput, comment: commentInput }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Review submitted successfully!', 'success');
        setCommentInput('');
        setRatingInput(5);
        fetchCollegeDetails(); // Refresh reviews
      } else {
        showToast(data.error || 'Failed to submit review', 'error');
      }
    } catch (err) {
      showToast('Something went wrong', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-zinc-500 animate-pulse space-y-8">
        <div className="h-64 w-full bg-zinc-200 dark:bg-zinc-800 rounded-3xl" />
        <div className="h-10 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded-lg mx-auto" />
        <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded-lg mx-auto" />
      </div>
    );
  }

  if (!college) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h2 className="text-2xl font-black">College Not Found</h2>
        <p className="text-zinc-500">The college you are looking for does not exist in our database.</p>
        <Link href="/colleges" className="inline-block py-2.5 px-5 bg-brand-600 text-white font-bold rounded-xl text-sm">
          Back to Colleges
        </Link>
      </div>
    );
  }

  const galleryImages = [college.image, ...(college.gallery || [])];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in">
      {/* Back button */}
      <div>
        <Link href="/colleges" className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to listings
        </Link>
      </div>

      {/* Main Intro Header Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 rounded-3xl p-6 sm:p-8 shadow-sm">
        {/* Gallery Carousel */}
        <div className="lg:col-span-5 relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/50 dark:border-zinc-800 flex-shrink-0 group">
          <img
            src={galleryImages[activeImgIndex]}
            alt={college.name}
            className="w-full h-full object-cover transition-all"
          />

          {/* Navigation Arrows */}
          {galleryImages.length > 1 && (
            <>
              <button
                onClick={() => setActiveImgIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 shadow transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveImgIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1))}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 shadow transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Indicators dots */}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
            {galleryImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveImgIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  activeImgIndex === i ? 'bg-white scale-125' : 'bg-white/55 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Text Info & CTA */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
              <MapPin className="w-4 h-4 text-zinc-400" />
              <span>{college.location}, {college.state}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight leading-tight">
              {college.name}
            </h1>

            <div className="flex flex-wrap gap-4 items-center text-sm font-semibold pt-1">
              <div className="flex items-center gap-1 text-zinc-950 dark:text-zinc-50 bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full text-xs">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{college.rating.toFixed(1)} / 5</span>
              </div>
              <div className="text-zinc-400 font-medium">
                • {college.reviews?.length || 0} student reviews
              </div>
            </div>
          </div>

          <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
            {college.description}
          </p>

          <div className="grid grid-cols-3 gap-4 border-t border-zinc-100 dark:border-zinc-800 pt-5 text-center">
            <div>
              <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Avg Fees</p>
              <p className="text-zinc-900 dark:text-zinc-100 font-bold text-sm sm:text-base mt-1">
                {formatCurrency(college.fees)} / yr
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Avg Package</p>
              <p className="text-zinc-900 dark:text-zinc-100 font-bold text-sm sm:text-base mt-1 text-brand-600 dark:text-brand-400">
                {formatPackage(college.averagePackage)}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Placement Rate</p>
              <p className="text-zinc-900 dark:text-zinc-100 font-bold text-sm sm:text-base mt-1 text-emerald-600">
                {college.placementRate}%
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex gap-3 pt-3">
            <button
              onClick={handleToggleSave}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-bold shadow-sm transition-all ${
                isSaved
                  ? 'bg-rose-500 border-rose-500 text-white hover:bg-rose-600'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved to Favorites' : 'Save to Favorites'}
            </button>

            <button
              onClick={handleToggleCompare}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-bold shadow-sm transition-all ${
                isComparing
                  ? 'bg-brand-50 border-brand-200 dark:bg-brand-950/20 dark:border-brand-900 text-brand-600 dark:text-brand-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              {isComparing ? 'Comparing' : 'Compare College'}
            </button>
          </div>
        </div>
      </section>

      {/* Tabs Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Tab content wrapper */}
        <div className="lg:col-span-9 space-y-6">
          {/* Tab Headers */}
          <div className="flex border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto gap-2 py-1">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'courses', label: 'Courses & Fees' },
              { id: 'placements', label: 'Placements' },
              { id: 'reviews', label: 'Reviews' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-5 font-bold text-sm border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 rounded-2xl p-6 sm:p-8 min-h-[300px] shadow-sm">
            {/* 1. Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">About {college.name}</h3>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-sm">
                  {college.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-900">
                    <GraduationCap className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Total Courses</p>
                      <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{college.courses?.length || 0} Programs</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-900">
                    <Award className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Rating Status</p>
                      <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Top-Tier Institute</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Courses Tab */}
            {activeTab === 'courses' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">Offered Programs</h3>
                  <span className="text-xs bg-brand-500/10 text-brand-600 dark:text-brand-400 py-1 px-3 rounded-full font-bold">
                    {college.courses?.length || 0} Courses
                  </span>
                </div>
                <div className="overflow-x-auto border border-zinc-100 dark:border-zinc-800 rounded-xl">
                  <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-sm text-left">
                    <thead className="bg-zinc-50 dark:bg-zinc-950/40 text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Course Name</th>
                        <th className="px-6 py-4">Duration</th>
                        <th className="px-6 py-4">Annual Fees</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium">
                      {(college.courses as any[] || []).map((course, index) => (
                        <tr key={index} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors">
                          <td className="px-6 py-4 font-bold text-zinc-900 dark:text-zinc-100">{course.name}</td>
                          <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                            {course.duration}
                          </td>
                          <td className="px-6 py-4 font-bold text-brand-600 dark:text-brand-400">{formatCurrency(course.fees)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. Placements Tab */}
            {activeTab === 'placements' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">Placement Statistics</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center space-y-2 bg-gradient-to-br from-brand-50/50 to-white dark:from-brand-950/10 dark:to-transparent">
                    <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Highest Package</p>
                    <p className="text-3xl font-black text-brand-600 dark:text-brand-400">{formatPackage(college.highestPackage)}</p>
                    <p className="text-xs text-zinc-500">Global offer package</p>
                  </div>
                  <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center space-y-2 bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-900/20 dark:to-transparent">
                    <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Average Package</p>
                    <p className="text-3xl font-black text-zinc-900 dark:text-zinc-100">{formatPackage(college.averagePackage)}</p>
                    <p className="text-xs text-zinc-500">Overall batch average</p>
                  </div>
                  <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center space-y-2 bg-gradient-to-br from-emerald-50/50 to-white dark:from-emerald-950/10 dark:to-transparent">
                    <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Placement Rate</p>
                    <p className="text-3xl font-black text-emerald-600">{college.placementRate}%</p>
                    <p className="text-xs text-zinc-500">Students successfully placed</p>
                  </div>
                </div>
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/40 rounded-xl border border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mt-4">
                  <strong>Disclaimer:</strong> Placements metrics are collected from self-reported university reports and audits. Actual packages may vary based on specific branches and student skillsets.
                </div>
              </div>
            )}

            {/* 4. Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">Student Reviews ({college.reviews?.length || 0})</h3>
                  <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 py-1 px-3 rounded-full font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {college.rating.toFixed(1)} Rating
                  </div>
                </div>

                {/* Submit New Review Form */}
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-950/20 space-y-4">
                  <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    Write a Review
                  </h4>
                  {session ? (
                    <form onSubmit={handleAddReview} className="space-y-4">
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Rating</label>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRatingInput(star)}
                              className="text-amber-400 p-0.5 hover:scale-110 transition-transform"
                            >
                              <Star className={`w-5 h-5 ${star <= ratingInput ? 'fill-current' : 'text-zinc-300 dark:text-zinc-700'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <textarea
                          rows={3}
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder="Share your college experience. What is the infrastructure, academics, and culture like?"
                          className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-950 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="flex items-center gap-1.5 py-2 px-4 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {submittingReview ? 'Submitting...' : 'Post Review'}
                      </button>
                    </form>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-zinc-500">Please sign in to write reviews and rate colleges.</p>
                      <Link href="/login" className="inline-block font-bold text-brand-600 hover:underline text-xs mt-2">
                        Sign In Now
                      </Link>
                    </div>
                  )}
                </div>

                {/* Review Comments list */}
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                  {college.reviews && college.reviews.length > 0 ? (
                    college.reviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xs uppercase">
                              {rev.user?.name ? rev.user.name.slice(0, 2) : <GraduationCap className="w-3 h-3" />}
                            </div>
                            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                              {rev.user?.name || 'Anonymous Student'}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 text-amber-400 text-xs font-bold">
                            <Star className="w-3 h-3 fill-current" />
                            <span>{rev.rating}</span>
                          </div>
                        </div>
                        <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed font-medium">
                          {rev.comment}
                        </p>
                        <p className="text-[10px] text-zinc-400 font-semibold">
                          Posted on {new Date(rev.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-zinc-500 text-sm font-medium">
                      No reviews posted yet. Be the first to review!
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info Card */}
        <aside className="lg:col-span-3 space-y-6">
          {/* Quick Stats Panel */}
          <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-zinc-950 dark:text-zinc-50 text-sm uppercase tracking-wider">Quick Details</h3>
            <div className="space-y-3.5 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400 font-medium">State</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{college.state}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400 font-medium">Placement %</span>
                <span className="font-bold text-emerald-600">{college.placementRate}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400 font-medium">Highest Salary</span>
                <span className="font-bold text-brand-600 dark:text-brand-400">{college.highestPackage} LPA</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400 font-medium">Academic Rating</span>
                <span className="font-bold flex items-center gap-0.5 text-zinc-800 dark:text-zinc-200">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {college.rating.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
