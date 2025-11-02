import { z } from 'zod';

export const roiInputSchema = z.object({
  dailyCalls: z.number().int('Ange ett heltal').min(0, 'Ange ett heltal 0 eller högre'),
  missedCallPercent: z.number().min(0, 'Ange ett tal mellan 0 och 100').max(100, 'Ange ett tal mellan 0 och 100'),
  valuePerCallSEK: z.number().min(0, 'Ange ett positivt tal'),
  staffHourlyCostSEK: z.number().min(0, 'Ange ett positivt tal'),
  adminHoursPerDay: z.number().min(0, 'Ange ett positivt tal'),
  extraJobsPerWeekWithAutomation: z.number().int('Ange ett heltal').min(0, 'Ange ett heltal 0 eller högre'),
  revenuePerExtraJobSEK: z.number().min(0, 'Ange ett positivt tal'),
  monthlyCostAISEK: z.number().min(0, 'Ange ett positivt tal'),
  workDaysPerYear: z.number().int('Ange ett heltal').min(200, 'Ange ett tal mellan 200 och 280').max(280, 'Ange ett tal mellan 200 och 280'),
  weeksPerYear: z.number().int('Ange ett heltal').min(50, 'Ange ett tal mellan 50 och 53').max(53, 'Ange ett tal mellan 50 och 53'),
  eliminationRateMissedCalls: z.number().min(0, 'Ange ett tal mellan 0 och 100').max(100, 'Ange ett tal mellan 0 och 100'),
  reductionRateAdmin: z.number().min(0, 'Ange ett tal mellan 0 och 100').max(100, 'Ange ett tal mellan 0 och 100'),
  multiplierExtraJobs: z.number().min(0, 'Ange ett tal mellan 0 och 2').max(2, 'Ange ett tal mellan 0 och 2'),
});

export type ValidatedROIInputs = z.infer<typeof roiInputSchema>;
