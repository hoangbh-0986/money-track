/**
 * Format a decimal amount to 2 decimal places
 * @param amount - The amount as a string or number
 * @returns Formatted amount with 2 decimal places
 */
export function formatAmount(amount: string | number): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return num.toFixed(2);
}

/**
 * Format a date string (YYYY-MM-DD) to a more readable format
 * @param dateString - ISO 8601 date string (YYYY-MM-DD)
 * @returns Formatted date string (e.g., "Jan 15, 2026")
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get today's date in YYYY-MM-DD format
 * @returns Today's date as YYYY-MM-DD string
 */
export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}
