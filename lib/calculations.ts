// ROI Calculation Engine for Telink AI Receptionist

export interface ROIInputs {
  // Samtalsvolym
  dailyCalls: number;              // heltal ≥ 0, default: 50
  missedCallsAbsolute: number;     // heltal ≥ 0, default: 10 (antal missade samtal per dag)
  valuePerCallSEK: number;         // ≥ 0, default: 1000

  // Personal & administration
  staffHourlyCostSEK: number;      // ≥ 0, default: 350
  adminHoursPerDay: number;        // ≥ 0, decimal ok, default: 2

  // Kapacitetsvinster
  extraJobsPerWeekWithAutomation: number;  // heltal ≥ 0, default: 2
  revenuePerExtraJobSEK: number;   // ≥ 0, default: 2500

  // Lösningskostnad
  monthlyCostAISEK: number;        // ≥ 0, default: 6000 (AI+växel) eller 5000 (endast AI)

  // Tidsparametrar
  workDaysPerYear: number;         // 200-280, default: 260
  weeksPerYear: number;            // 50-53, default: 52

  // Effektivitetsantaganden (sliders, synliga i UI)
  eliminationRateMissedCalls: number;  // 0-100%, default: 70
  reductionRateAdmin: number;          // 0-100%, default: 50
  multiplierExtraJobs: number;         // 0-2.0, default: 1.0 (100%)
}

export interface ROIResults {
  statusQuo: {
    lostRevenuePerYear: number;
    adminCostPerYear: number;
    totalCostPerYear: number;
  };
  withAI: {
    recoveredRevenue: number;
    reducedAdminCost: number;
    extraRevenueCapacity: number;
    totalGainPerYear: number;
    solutionCostPerYear: number;
    netPerYear: number;
    roiPercent: number;
    paybackMonths: number | null;
  };
  breakEven: {
    callsPerDay: number | null;
  };
}

// 1. Status Quo (Cost of Inaction)
export function calculateMissedCallsPerDay(inputs: ROIInputs): number {
  return inputs.missedCallsAbsolute;
}

export function calculateLostRevenuePerYear(inputs: ROIInputs): number {
  const missedPerDay = calculateMissedCallsPerDay(inputs);
  return missedPerDay * inputs.valuePerCallSEK * inputs.workDaysPerYear;
}

export function calculateAdminCostPerYear(inputs: ROIInputs): number {
  return inputs.adminHoursPerDay * inputs.staffHourlyCostSEK * inputs.workDaysPerYear;
}

export function calculateStatusQuoCost(inputs: ROIInputs): number {
  return calculateLostRevenuePerYear(inputs) + calculateAdminCostPerYear(inputs);
}

// 2. Vinster med AI-lösning
export function calculateRecoveredRevenue(inputs: ROIInputs): number {
  const lostRevenue = calculateLostRevenuePerYear(inputs);
  return lostRevenue * (inputs.eliminationRateMissedCalls / 100);
}

export function calculateReducedAdminCost(inputs: ROIInputs): number {
  const adminCost = calculateAdminCostPerYear(inputs);
  return adminCost * (inputs.reductionRateAdmin / 100);
}

export function calculateExtraRevenueCapacity(inputs: ROIInputs): number {
  const effectiveExtraJobs = inputs.extraJobsPerWeekWithAutomation * inputs.multiplierExtraJobs;
  return effectiveExtraJobs * inputs.revenuePerExtraJobSEK * inputs.weeksPerYear;
}

export function calculateTotalGainWithAI(inputs: ROIInputs): number {
  return (
    calculateRecoveredRevenue(inputs) +
    calculateReducedAdminCost(inputs) +
    calculateExtraRevenueCapacity(inputs)
  );
}

// 3. Lösningskostnad
export function calculateSolutionCostPerYear(inputs: ROIInputs): number {
  return inputs.monthlyCostAISEK * 12;
}

// 4. ROI & Netto
export function calculateNetPerYear(inputs: ROIInputs): number {
  return calculateTotalGainWithAI(inputs) - calculateSolutionCostPerYear(inputs);
}

export function calculateROIPercent(inputs: ROIInputs): number {
  const solutionCost = calculateSolutionCostPerYear(inputs);
  if (solutionCost === 0) return 0;

  const net = calculateNetPerYear(inputs);
  return (net / solutionCost) * 100;
}

export function calculatePaybackMonths(inputs: ROIInputs): number | null {
  const totalGain = calculateTotalGainWithAI(inputs);
  if (totalGain <= 0) return null; // Ingen payback möjlig

  const solutionCost = calculateSolutionCostPerYear(inputs);
  return (solutionCost / totalGain) * 12;
}

// 5. Break-even (binärsökning för antal samtal/dag)
export function calculateBreakEvenCalls(inputs: ROIInputs): number | null {
  let low = 0;
  let high = 1000;
  const tolerance = 0.5;

  // Kontrollera om break-even ens är möjligt vid högt värde
  const testInputs = { ...inputs, dailyCalls: high };
  if (calculateNetPerYear(testInputs) < 0) {
    return null; // Ingen break-even möjlig inom rimligt intervall
  }

  // Binärsökning
  while (high - low > tolerance) {
    const mid = (low + high) / 2;
    const testInputs = { ...inputs, dailyCalls: mid };
    const net = calculateNetPerYear(testInputs);

    if (Math.abs(net) < 1000) { // Nästan break-even (inom 1000 kr)
      return Math.ceil(mid);
    }

    if (net < 0) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return Math.ceil(high);
}

// 6. Samla alla beräkningar i en funktion
export function calculateAllROI(inputs: ROIInputs): ROIResults {
  return {
    statusQuo: {
      lostRevenuePerYear: calculateLostRevenuePerYear(inputs),
      adminCostPerYear: calculateAdminCostPerYear(inputs),
      totalCostPerYear: calculateStatusQuoCost(inputs),
    },
    withAI: {
      recoveredRevenue: calculateRecoveredRevenue(inputs),
      reducedAdminCost: calculateReducedAdminCost(inputs),
      extraRevenueCapacity: calculateExtraRevenueCapacity(inputs),
      totalGainPerYear: calculateTotalGainWithAI(inputs),
      solutionCostPerYear: calculateSolutionCostPerYear(inputs),
      netPerYear: calculateNetPerYear(inputs),
      roiPercent: calculateROIPercent(inputs),
      paybackMonths: calculatePaybackMonths(inputs),
    },
    breakEven: {
      callsPerDay: calculateBreakEvenCalls(inputs),
    },
  };
}
