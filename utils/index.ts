/**
 * Format raw numbers into Indian Rupees format (e.g. ₹2,50,000)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Format package package values in LPA (Lakhs Per Annum)
 */
export function formatPackage(amount: number): string {
  return `${amount.toFixed(1)} LPA`;
}

/**
 * Truncate description text with an ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/**
 * Predictor logic: estimates admission chance based on score percentage
 */
export function calculateAdmissionChance(
  score: number,
  collegeAvgPkg: number,
  collegeRating: number
): { chance: 'High' | 'Medium' | 'Low'; color: string; scoreRequired: number } {
  // Simple realistic heuristic logic
  let baseRequired = 75;
  if (collegeAvgPkg > 25) {
    baseRequired = 95; // IIT CSE levels
  } else if (collegeAvgPkg > 15) {
    baseRequired = 88; // Top tier IIT/BITS
  } else if (collegeAvgPkg > 10) {
    baseRequired = 82; // Tier 1-2
  } else {
    baseRequired = 75; // Tier 2-3
  }

  const diff = score - baseRequired;

  if (diff >= 5) {
    return { chance: 'High', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20', scoreRequired: baseRequired };
  } else if (diff >= -5) {
    return { chance: 'Medium', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20', scoreRequired: baseRequired };
  } else {
    return { chance: 'Low', color: 'text-rose-500 bg-rose-500/10 border-rose-500/20', scoreRequired: baseRequired };
  }
}
