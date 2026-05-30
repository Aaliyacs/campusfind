'use client';

import React, { useState } from 'react';
import { College } from '@/types';
import { calculateAdmissionChance } from '@/utils';
import { Award, CheckCircle2, RefreshCw } from 'lucide-react';

interface PredictorToolProps {
  colleges: College[];
}

export function PredictorTool({ colleges }: PredictorToolProps) {
  const [score, setScore] = useState<string>('');
  const [results, setResults] = useState<Array<{
    collegeName: string;
    chance: 'High' | 'Medium' | 'Low';
    color: string;
    scoreRequired: number;
    avgPackage: number;
  }> | null>(null);

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    const numScore = parseFloat(score);
    if (isNaN(numScore) || numScore < 0 || numScore > 100) {
      alert('Please enter a valid percentage score between 0 and 100');
      return;
    }

    const predictions = colleges.map((college) => {
      const { chance, color, scoreRequired } = calculateAdmissionChance(
        numScore,
        college.averagePackage,
        college.rating
      );
      return {
        collegeName: college.name,
        chance,
        color,
        scoreRequired,
        avgPackage: college.averagePackage,
      };
    });

    // Sort predictions: high chance first
    predictions.sort((a, b) => {
      const order = { High: 0, Medium: 1, Low: 2 };
      return order[a.chance] - order[b.chance];
    });

    setResults(predictions);
  };

  const handleReset = () => {
    setScore('');
    setResults(null);
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
          <Award className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-zinc-950 dark:text-zinc-50 font-bold text-xl">
            Admission Predictor
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Estimate your admission chance based on high school percentage score.
          </p>
        </div>
      </div>

      {!results ? (
        <form onSubmit={handlePredict} className="space-y-4">
          <div>
            <label htmlFor="score-input" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Your 12th Board Score (%)
            </label>
            <input
              id="score-input"
              type="number"
              min="0"
              max="100"
              step="0.1"
              required
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="e.g. 88.5"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-950 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-600/10 hover:shadow-brand-600/20 active:scale-98 transition-all text-sm"
          >
            Predict My Chances
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800">
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Your Score</p>
              <p className="text-2xl font-black text-brand-600 dark:text-brand-400 mt-1">{score}%</p>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Recalculate
            </button>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {results.map((res, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3.5 border border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700 rounded-2xl bg-white dark:bg-zinc-900 transition-colors"
              >
                <div className="flex-1 min-w-0 pr-3">
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {res.collegeName}
                  </h4>
                  <p className="text-[10px] text-zinc-400 font-medium mt-0.5">
                    Est. Required: {res.scoreRequired}% | Avg Pkg: {res.avgPackage.toFixed(1)} LPA
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full border text-xs font-bold ${res.color} flex items-center gap-1.5`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {res.chance}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
