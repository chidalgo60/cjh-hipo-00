import { describe, it, expect } from 'vitest';
import {
  calculateMonthlyPayment,
  calcMonth,
  generateSchedule,
  validateInputs,
  formatCurrency,
  exportToCSV
} from '../utils/calculator';

describe('Calculator Functions', () => {
  describe('calculateMonthlyPayment', () => {
    it('should calculate correct monthly payment for standard loan', () => {
      const principal = 82411.67;
      const annualRate = 5.375;
      const months = 162;
      const monthlyRate = annualRate / 100 / 12;
      
      const payment = calculateMonthlyPayment(principal, monthlyRate, months);
      
      // Expected payment should be approximately 716
      expect(payment).toBeCloseTo(716, 0);
    });

    it('should handle zero interest rate', () => {
      const principal = 10000;
      const monthlyRate = 0;
      const months = 100;
      
      const payment = calculateMonthlyPayment(principal, monthlyRate, months);
      
      expect(payment).toBe(100);
    });
  });

  describe('calcMonth', () => {
    it('should calculate interest and principal correctly', () => {
      const balance = 82411.67;
      const monthlyRate = 5.375 / 100 / 12;
      const payment = 716;
      
      const result = calcMonth({ balance, monthlyRate, payment });
      
      // Interest for first month: 82411.67 * (5.375/100/12) ≈ 369.14
      expect(result.interest).toBeCloseTo(369.14, 1);
      // Principal: 716 - 369.14 ≈ 346.86
      expect(result.principal).toBeCloseTo(346.86, 1);
      // New balance: 82411.67 - 346.86 ≈ 82064.81
      expect(result.newBalance).toBeCloseTo(82064.81, 0);
    });

    it('should apply extra payment correctly', () => {
      const balance = 82411.67;
      const monthlyRate = 5.375 / 100 / 12;
      const payment = 716;
      const extraPayment = 1000;
      
      const result = calcMonth({ balance, monthlyRate, payment, extraPayment });
      
      expect(result.extraApplied).toBe(1000);
      expect(result.newBalance).toBeLessThan(balance - result.principal);
    });

    it('should detect negative amortization', () => {
      const balance = 82411.67;
      const monthlyRate = 5.375 / 100 / 12;
      const payment = 100; // Less than interest
      
      const result = calcMonth({ balance, monthlyRate, payment });
      
      expect(result.isNegativeAmortization).toBe(true);
      expect(result.principal).toBe(0);
    });

    it('should adjust final payment to avoid negative balance', () => {
      const balance = 500;
      const monthlyRate = 0.05 / 12;
      const payment = 1000; // More than balance
      
      const result = calcMonth({ balance, monthlyRate, payment });
      
      expect(result.newBalance).toBe(0);
      expect(result.totalPayment).toBeLessThan(1000);
    });
  });

  describe('generateSchedule', () => {
    it('should generate complete schedule until balance is zero', () => {
      const params = {
        balance: 10000,
        annualRate: 6,
        monthlyPayment: 500,
        extraAmount: 0,
        extraFrequency: 'monthly',
        startDate: new Date('2026-07-01'),
        applyExtraBefore: false
      };
      
      const result = generateSchedule(params);
      
      expect(result.schedule.length).toBeGreaterThan(0);
      expect(result.schedule[result.schedule.length - 1].balance).toBeLessThan(1);
      expect(result.indicators.monthsToPayOff).toBe(result.schedule.length);
    });

    it('should reduce payoff time with monthly extra payments', () => {
      const baseParams = {
        balance: 82411.67,
        annualRate: 5.375,
        monthlyPayment: 716,
        startDate: new Date('2026-07-01'),
        applyExtraBefore: false
      };
      
      const withoutExtra = generateSchedule({ ...baseParams, extraAmount: 0 });
      const withExtra = generateSchedule({ ...baseParams, extraAmount: 1000, extraFrequency: 'monthly' });
      
      expect(withExtra.indicators.monthsToPayOff).toBeLessThan(withoutExtra.indicators.monthsToPayOff);
      expect(withExtra.indicators.interestSaved).toBeGreaterThan(0);
    });

    it('should apply annual extra payments only on month 12, 24, etc.', () => {
      const params = {
        balance: 50000,
        annualRate: 5,
        monthlyPayment: 500,
        extraAmount: 5000,
        extraFrequency: 'annual',
        startDate: new Date('2026-07-01'),
        applyExtraBefore: false
      };
      
      const result = generateSchedule(params);
      
      // Check that extras are only applied on months 12, 24, etc.
      result.schedule.forEach((row, index) => {
        const monthNum = index + 1;
        if (monthNum % 12 !== 0) {
          expect(row.extra).toBe(0);
        } else {
          expect(row.extra).toBe(5000);
        }
      });
    });

    it('should calculate required payment for target months', () => {
      const params = {
        balance: 10000,
        annualRate: 6,
        monthlyPayment: 0,
        targetMonths: 24,
        startDate: new Date('2026-07-01'),
        applyExtraBefore: false
      };
      
      const result = generateSchedule(params);
      
      expect(result.indicators.monthsToPayOff).toBeLessThanOrEqual(24);
      expect(result.indicators.effectivePayment).toBeGreaterThan(0);
    });
  });

  describe('validateInputs', () => {
    it('should return valid for correct inputs', () => {
      const params = {
        balance: 10000,
        annualRate: 5,
        monthlyPayment: 500
      };
      
      const result = validateInputs(params);
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should reject negative balance', () => {
      const params = {
        balance: -100,
        annualRate: 5
      };
      
      const result = validateInputs(params);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Balance'))).toBe(true);
    });

    it('should reject interest rate above 30%', () => {
      const params = {
        balance: 10000,
        annualRate: 35
      };
      
      const result = validateInputs(params);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('rate'))).toBe(true);
    });
  });

  describe('formatCurrency', () => {
    it('should format numbers as USD currency', () => {
      expect(formatCurrency(1234.56)).toContain('$');
      expect(formatCurrency(1234.56)).toContain('1,234.56');
    });

    it('should handle zero', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });
  });

  describe('exportToCSV', () => {
    it('should generate CSV with correct headers', () => {
      const schedule = [
        {
          month: 1,
          date: new Date('2026-07-01'),
          payment: 716,
          interest: 369.33,
          principal: 346.67,
          extra: 0,
          balance: 82065
        }
      ];
      
      const csv = exportToCSV(schedule);
      
      expect(csv).toContain('Mes,Fecha,Pago total,Interés,Capital,Pago extra,Balance restante');
      expect(csv).toContain('1,2026-07-01');
    });
  });
});
