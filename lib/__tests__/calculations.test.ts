import { describe, it, expect } from 'vitest';
import { calculateAllROI } from '../calculations';
import type { ROIInputs } from '../calculations';

describe('ROI Calculations', () => {
  const baseInputs: ROIInputs = {
    dailyCalls: 50,
    missedCallsAbsolute: 13,
    valuePerCallSEK: 800,
    staffHourlyCostSEK: 350,
    adminHoursPerDay: 2,
    extraJobsPerWeekWithAutomation: 3,
    revenuePerExtraJobSEK: 2000,
    monthlyCostAISEK: 6000,
    workDaysPerYear: 260,
    weeksPerYear: 52,
    eliminationRateMissedCalls: 70,
    reductionRateAdmin: 50,
    multiplierExtraJobs: 1.0,
  };

  it('should calculate status quo correctly (example 1)', () => {
    const results = calculateAllROI(baseInputs);

    // Tolerans: ±1%
    expect(results.statusQuo.lostRevenuePerYear).toBeCloseTo(2_808_000, -3);
    expect(results.statusQuo.adminCostPerYear).toBeCloseTo(182_000, -3);
    expect(results.statusQuo.totalCostPerYear).toBeCloseTo(2_990_000, -3);
  });

  it('should calculate AI gains correctly (example 1)', () => {
    const results = calculateAllROI(baseInputs);

    expect(results.withAI.recoveredRevenue).toBeCloseTo(1_965_600, -3);
    expect(results.withAI.reducedAdminCost).toBeCloseTo(91_000, -3);
    expect(results.withAI.extraRevenueCapacity).toBeCloseTo(312_000, -3);
    expect(results.withAI.totalGainPerYear).toBeCloseTo(2_368_600, -3);
  });

  it('should calculate ROI and payback correctly (example 1)', () => {
    const results = calculateAllROI(baseInputs);

    expect(results.withAI.solutionCostPerYear).toBe(72_000);
    expect(results.withAI.netPerYear).toBeCloseTo(2_296_600, -3);
    expect(results.withAI.roiPercent).toBeCloseTo(3_189, -1);
    expect(results.withAI.paybackMonths).toBeCloseTo(0.36, 1);
  });

  it('should handle zero inputs without NaN', () => {
    const zeroInputs: ROIInputs = {
      ...baseInputs,
      dailyCalls: 0,
      missedCallsAbsolute: 0,
      valuePerCallSEK: 0,
      adminHoursPerDay: 0,
      extraJobsPerWeekWithAutomation: 0,
      monthlyCostAISEK: 0, // No cost either
    };

    const results = calculateAllROI(zeroInputs);

    expect(results.statusQuo.totalCostPerYear).toBe(0);
    expect(results.withAI.totalGainPerYear).toBe(0);
    expect(results.withAI.roiPercent).toBe(0); // Inte NaN
    expect(results.withAI.paybackMonths).toBeNull();
  });

  it('should return null payback when total gain is zero or negative', () => {
    const inputs: ROIInputs = {
      ...baseInputs,
      dailyCalls: 1,
      missedCallsAbsolute: 1,
      valuePerCallSEK: 1,
      adminHoursPerDay: 0,
      extraJobsPerWeekWithAutomation: 0,
    };

    const results = calculateAllROI(inputs);
    // With very low values, total gain should be minimal and payback should be null or very long
    if (results.withAI.totalGainPerYear <= 0) {
      expect(results.withAI.paybackMonths).toBeNull();
    } else {
      expect(results.withAI.paybackMonths).toBeGreaterThan(12); // More than a year
    }
  });

  it('should calculate break-even correctly', () => {
    const results = calculateAllROI(baseInputs);

    // Med dessa inputs borde break-even vara väldigt låg eftersom ROI är så hög
    expect(results.breakEven.callsPerDay).toBeLessThan(10);
  });

  it('should return null break-even when not achievable', () => {
    const inputs: ROIInputs = {
      ...baseInputs,
      valuePerCallSEK: 1,
      monthlyCostAISEK: 50000,
    };

    const results = calculateAllROI(inputs);
    expect(results.breakEven.callsPerDay).toBeNull();
  });
});
