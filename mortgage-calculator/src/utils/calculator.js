/**
 * Mortgage Amortization Calculator - Core Calculation Functions
 */

/**
 * Calculate monthly payment using standard amortization formula
 * A = P * (r(1+r)^n) / ((1+r)^n - 1)
 * @param {number} principal - Loan balance
 * @param {number} monthlyRate - Monthly interest rate (decimal)
 * @param {number} months - Number of months remaining
 * @returns {number} Monthly payment amount
 */
export function calculateMonthlyPayment(principal, monthlyRate, months) {
  if (monthlyRate === 0) {
    return principal / months;
  }
  
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * (monthlyRate * factor) / (factor - 1);
}

/**
 * Calculate a single month's amortization
 * @param {Object} params
 * @param {number} params.balance - Current balance
 * @param {number} params.monthlyRate - Monthly interest rate (decimal)
 * @param {number} params.payment - Regular monthly payment
 * @param {number} params.extraPayment - Extra payment for this month
 * @param {boolean} params.applyExtraBefore - Whether to apply extra before regular payment
 * @returns {Object} { interest, principal, totalPayment, extraApplied, newBalance }
 */
export function calcMonth({ balance, monthlyRate, payment, extraPayment = 0, applyExtraBefore = false }) {
  // Calculate interest on current balance
  const interest = balance * monthlyRate;
  
  let actualExtra = extraPayment;
  let actualPayment = payment;
  
  // Apply extra payment first if configured
  if (applyExtraBefore && extraPayment > 0) {
    const maxExtra = balance; // Can't pay more than balance
    actualExtra = Math.min(extraPayment, maxExtra);
    balance = balance - actualExtra;
  }
  
  // Recalculate interest if extra was applied before
  const adjustedInterest = applyExtraBefore ? balance * monthlyRate : interest;
  
  // Calculate principal portion of regular payment
  let principal = actualPayment - adjustedInterest;
  
  // Check if payment covers interest
  if (actualPayment < adjustedInterest) {
    // Negative amortization - payment doesn't cover interest
    principal = 0;
  }
  
  // Ensure we don't pay more than the remaining balance
  const maxPrincipal = balance;
  if (principal > maxPrincipal) {
    principal = maxPrincipal;
    actualPayment = adjustedInterest + principal;
  }
  
  // Apply extra after regular payment if configured
  if (!applyExtraBefore && extraPayment > 0) {
    const remainingAfterRegular = balance - principal;
    const maxExtraAfter = remainingAfterRegular;
    actualExtra = Math.min(extraPayment, maxExtraAfter);
  }
  
  const totalPayment = actualPayment + actualExtra;
  const newBalance = balance - principal - actualExtra;
  
  return {
    interest: Math.max(0, adjustedInterest),
    principal: Math.max(0, principal),
    totalPayment: Math.max(0, totalPayment),
    extraApplied: Math.max(0, actualExtra),
    newBalance: Math.max(0, newBalance),
    isNegativeAmortization: actualPayment < adjustedInterest
  };
}

/**
 * Generate full amortization schedule
 * @param {Object} params
 * @param {number} params.balance - Initial loan balance
 * @param {number} params.annualRate - Annual interest rate (percentage, e.g., 5.375)
 * @param {number} params.monthlyPayment - Monthly payment amount
 * @param {number} params.extraAmount - Extra payment amount
 * @param {string} params.extraFrequency - 'monthly' or 'annual'
 * @param {Date} params.startDate - Start date of the plan
 * @param {boolean} params.applyExtraBefore - Whether to apply extra before regular payment
 * @param {number} params.targetMonths - Optional target months to pay off
 * @returns {Object} { schedule, summary, indicators }
 */
export function generateSchedule({
  balance,
  annualRate,
  monthlyPayment,
  extraAmount = 0,
  extraFrequency = 'monthly',
  startDate = new Date(),
  applyExtraBefore = false,
  targetMonths = null
}) {
  const monthlyRate = annualRate / 100 / 12;
  const schedule = [];
  let currentBalance = balance;
  let currentDate = new Date(startDate);
  
  let totalPaid = 0;
  let totalInterest = 0;
  let totalPrincipal = 0;
  let totalExtra = 0;
  let monthCount = 0;
  
  const yearlySummary = {};
  
  // If target months is specified, calculate required payment
  let effectivePayment = monthlyPayment;
  if (targetMonths && targetMonths > 0) {
    effectivePayment = calculateMonthlyPayment(balance, monthlyRate, targetMonths);
  }
  
  while (currentBalance > 0.001 && monthCount < 600) { // Max 50 years safety limit
    monthCount++;
    
    // Determine extra payment for this month
    let monthExtra = 0;
    if (extraAmount > 0) {
      if (extraFrequency === 'monthly') {
        monthExtra = extraAmount;
      } else if (extraFrequency === 'annual' && monthCount % 12 === 0) {
        monthExtra = extraAmount;
      }
    }
    
    // Calculate month
    const result = calcMonth({
      balance: currentBalance,
      monthlyRate,
      payment: effectivePayment,
      extraPayment: monthExtra,
      applyExtraBefore
    });
    
    // Update totals
    totalPaid += result.totalPayment;
    totalInterest += result.interest;
    totalPrincipal += result.principal;
    totalExtra += result.extraApplied;
    currentBalance = result.newBalance;
    
    // Track yearly summary
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    if (!yearlySummary[year]) {
      yearlySummary[year] = {
        year,
        totalPaid: 0,
        totalInterest: 0,
        totalPrincipal: 0,
        totalExtra: 0
      };
    }
    yearlySummary[year].totalPaid += result.totalPayment;
    yearlySummary[year].totalInterest += result.interest;
    yearlySummary[year].totalPrincipal += result.principal;
    yearlySummary[year].totalExtra += result.extraApplied;
    
    // Add to schedule
    schedule.push({
      month: monthCount,
      date: new Date(currentDate),
      payment: result.totalPayment,
      interest: result.interest,
      principal: result.principal,
      extra: result.extraApplied,
      balance: currentBalance,
      isNegativeAmortization: result.isNegativeAmortization
    });
    
    // Move to next month
    currentDate.setMonth(currentDate.getMonth() + 1);
  }
  
  // Convert yearly summary to array and sort
  const yearlyArray = Object.values(yearlySummary).sort((a, b) => a.year - b.year);
  
  // Calculate baseline (no extra payments) for comparison
  const baselinePayment = calculateMonthlyPayment(balance, monthlyRate, 
    targetMonths ? targetMonths : Math.ceil(balance / effectivePayment));
  const baselineSchedule = generateBaselineSchedule(balance, monthlyRate, baselinePayment);
  
  return {
    schedule,
    yearlySummary: yearlyArray,
    indicators: {
      monthsToPayOff: monthCount,
      totalPaid,
      totalInterest,
      totalPrincipal,
      totalExtra,
      baselineTotalInterest: baselineSchedule.totalInterest,
      interestSaved: Math.max(0, baselineSchedule.totalInterest - totalInterest),
      effectivePayment: targetMonths ? effectivePayment : monthlyPayment
    }
  };
}

/**
 * Generate baseline schedule without extra payments for comparison
 */
function generateBaselineSchedule(balance, monthlyRate, monthlyPayment) {
  let currentBalance = balance;
  let totalInterest = 0;
  let monthCount = 0;
  
  while (currentBalance > 0.001 && monthCount < 600) {
    monthCount++;
    const interest = currentBalance * monthlyRate;
    let principal = monthlyPayment - interest;
    
    if (principal > currentBalance) {
      principal = currentBalance;
    }
    
    totalInterest += interest;
    currentBalance -= principal;
  }
  
  return { totalInterest, months: monthCount };
}

/**
 * Compare multiple scenarios
 * @param {Object} baseParams - Base parameters
 * @param {Array} scenarios - Array of scenario configurations
 * @returns {Array} Array of results for each scenario
 */
export function compareScenarios(baseParams, scenarios) {
  return scenarios.map(scenario => {
    const params = { ...baseParams, ...scenario };
    const result = generateSchedule(params);
    return {
      name: scenario.name || 'Scenario',
      ...result.indicators,
      schedule: result.schedule
    };
  });
}

/**
 * Validate input parameters
 * @param {Object} params - Input parameters
 * @returns {Object} { valid, errors }
 */
export function validateInputs(params) {
  const errors = [];
  
  if (!params.balance || params.balance <= 0) {
    errors.push('Balance must be a positive number');
  }
  
  if (params.annualRate === undefined || params.annualRate < 0 || params.annualRate > 30) {
    errors.push('Annual rate must be between 0% and 30%');
  }
  
  if (params.monthlyPayment !== undefined && params.monthlyPayment < 0) {
    errors.push('Monthly payment cannot be negative');
  }
  
  if (params.extraAmount !== undefined && params.extraAmount < 0) {
    errors.push('Extra amount cannot be negative');
  }
  
  if (params.targetMonths !== undefined && params.targetMonths <= 0) {
    errors.push('Target months must be positive');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Format currency using Intl.NumberFormat
 * @param {number} amount - Amount to format
 * @param {string} locale - Locale string (default: 'en-US')
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount, locale = 'en-US') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Export schedule to CSV
 * @param {Array} schedule - Amortization schedule
 * @returns {string} CSV content
 */
export function exportToCSV(schedule) {
  const headers = ['Mes', 'Fecha', 'Pago total', 'Interés', 'Capital', 'Pago extra', 'Balance restante'];
  const rows = schedule.map(row => [
    row.month,
    row.date.toISOString().split('T')[0],
    row.payment.toFixed(2),
    row.interest.toFixed(2),
    row.principal.toFixed(2),
    row.extra.toFixed(2),
    row.balance.toFixed(2)
  ]);
  
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

/**
 * Download file from content
 * @param {string} content - File content
 * @param {string} filename - Filename
 * @param {string} mimeType - MIME type
 */
export function downloadFile(content, filename, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} Success status
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}
