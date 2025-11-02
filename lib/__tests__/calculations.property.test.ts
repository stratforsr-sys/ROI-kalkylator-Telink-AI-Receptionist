import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { calculateAllROI } from '../calculations';
import type { ROIInputs } from '../calculations';

describe('ROI Calculations - Property Tests', () => {
  it('should be monotonically increasing with dailyCalls', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 500 }),
        fc.integer({ min: 0, max: 500 }),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 100, max: 5000 }),
        (calls1, calls2, missedPercent, valuePerCall) => {
          const lower = Math.min(calls1, calls2);
          const higher = Math.max(calls1, calls2);

          const baseInputs: ROIInputs = {
            dailyCalls: lower,
            missedCallPercent: missedPercent,
            valuePerCallSEK: valuePerCall,
            staffHourlyCostSEK: 350,
            adminHoursPerDay: 2,
            extraJobsPerWeekWithAutomation: 2,
            revenuePerExtraJobSEK: 2000,
            monthlyCostAISEK: 5000,
            workDaysPerYear: 260,
            weeksPerYear: 52,
            eliminationRateMissedCalls: 70,
            reductionRateAdmin: 50,
            multiplierExtraJobs: 1.0,
          };

          const resultsLower = calculateAllROI(baseInputs);
          const resultsHigher = calculateAllROI({ ...baseInputs, dailyCalls: higher });

          // Mer samtal → högre tappad intäkt → högre status quo kostnad
          expect(resultsHigher.statusQuo.lostRevenuePerYear).toBeGreaterThanOrEqual(
            resultsLower.statusQuo.lostRevenuePerYear
          );
        }
      )
    );
  });

  it('should respect bounds: missedCallPercent 0-100', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100, noNaN: true }),
        (percent) => {
          const inputs: ROIInputs = {
            dailyCalls: 50,
            missedCallPercent: percent,
            valuePerCallSEK: 1000,
            staffHourlyCostSEK: 350,
            adminHoursPerDay: 2,
            extraJobsPerWeekWithAutomation: 2,
            revenuePerExtraJobSEK: 2000,
            monthlyCostAISEK: 5000,
            workDaysPerYear: 260,
            weeksPerYear: 52,
            eliminationRateMissedCalls: 70,
            reductionRateAdmin: 50,
            multiplierExtraJobs: 1.0,
          };

          const results = calculateAllROI(inputs);

          // Ska inte explodera eller ge NaN
          expect(Number.isFinite(results.statusQuo.lostRevenuePerYear)).toBe(true);
          expect(results.statusQuo.lostRevenuePerYear).toBeGreaterThanOrEqual(0);
        }
      )
    );
  });

  it('should never produce NaN values', () => {
    fc.assert(
      fc.property(
        fc.record({
          dailyCalls: fc.integer({ min: 0, max: 200 }),
          missedCallPercent: fc.double({ min: 0, max: 100, noNaN: true }),
          valuePerCallSEK: fc.integer({ min: 0, max: 10000 }),
          staffHourlyCostSEK: fc.integer({ min: 0, max: 1000 }),
          adminHoursPerDay: fc.double({ min: 0, max: 8, noNaN: true }),
          extraJobsPerWeekWithAutomation: fc.integer({ min: 0, max: 20 }),
          revenuePerExtraJobSEK: fc.integer({ min: 0, max: 20000 }),
          monthlyCostAISEK: fc.integer({ min: 0, max: 10000 }),
          workDaysPerYear: fc.integer({ min: 200, max: 280 }),
          weeksPerYear: fc.integer({ min: 50, max: 53 }),
          eliminationRateMissedCalls: fc.double({ min: 0, max: 100, noNaN: true }),
          reductionRateAdmin: fc.double({ min: 0, max: 100, noNaN: true }),
          multiplierExtraJobs: fc.double({ min: 0, max: 2, noNaN: true }),
        }),
        (inputs) => {
          const results = calculateAllROI(inputs as ROIInputs);

          // Kontrollera att INGA NaN-värden finns
          const allValues = [
            results.statusQuo.lostRevenuePerYear,
            results.statusQuo.adminCostPerYear,
            results.statusQuo.totalCostPerYear,
            results.withAI.recoveredRevenue,
            results.withAI.reducedAdminCost,
            results.withAI.extraRevenueCapacity,
            results.withAI.totalGainPerYear,
            results.withAI.solutionCostPerYear,
            results.withAI.netPerYear,
            results.withAI.roiPercent,
          ];

          allValues.forEach((value) => {
            expect(Number.isNaN(value)).toBe(false);
            expect(Number.isFinite(value)).toBe(true);
          });
        }
      ),
      { numRuns: 1000 }
    );
  });
});
