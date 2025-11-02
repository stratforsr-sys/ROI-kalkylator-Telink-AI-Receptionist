'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { roiInputSchema, type ValidatedROIInputs } from '@/lib/validation';
import { calculateAllROI } from '@/lib/calculations';
import { formatSwedishCurrency } from '@/lib/formatting';
import { NumberField } from '@/components/ui/NumberField';
import { DropletCard } from '@/components/ui/DropletCard';
import {
  ScenarioToggles,
  scenarioPresets,
  type ScenarioPreset,
} from '@/components/ui/ScenarioToggles';
import { ErrorSummary } from '@/components/ui/ErrorSummary';
import { ExportBar } from '@/components/ui/ExportBar';

const defaultValues: ValidatedROIInputs = {
  dailyCalls: 50,
  missedCallsAbsolute: 10,
  valuePerCallSEK: 1000,
  staffHourlyCostSEK: 350,
  adminHoursPerDay: 2,
  extraJobsPerWeekWithAutomation: 2,
  revenuePerExtraJobSEK: 2500,
  monthlyCostAISEK: 6000,
  workDaysPerYear: 260,
  weeksPerYear: 52,
  eliminationRateMissedCalls: 70,
  reductionRateAdmin: 50,
  multiplierExtraJobs: 1.0,
};

export default function ROICalculatorPage() {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioPreset>('trolig');
  const [isClient, setIsClient] = useState(false);
  const [companyName, setCompanyName] = useState('');

  const {
    watch,
    setValue,
    formState: { errors },
  } = useForm<ValidatedROIInputs>({
    resolver: zodResolver(roiInputSchema),
    defaultValues,
    mode: 'onBlur',
  });

  const inputs = watch();
  const results = calculateAllROI(inputs);

  // Client-side only rendering
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Ladda från localStorage vid mount
  useEffect(() => {
    if (!isClient) return;

    const saved = localStorage.getItem('telink-roi-inputs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        Object.entries(parsed).forEach(([key, value]) => {
          setValue(key as keyof ValidatedROIInputs, value as any);
        });
      } catch (e) {
        console.error('Kunde inte ladda sparade värden:', e);
      }
    }

    // Load company name from localStorage
    const savedCompanyName = localStorage.getItem('telink-company-name');
    if (savedCompanyName) {
      setCompanyName(savedCompanyName);
    }

    // Load from URL params if present
    const params = new URLSearchParams(window.location.search);
    if (params.toString()) {
      Object.keys(defaultValues).forEach((key) => {
        const value = params.get(key);
        if (value) {
          setValue(key as keyof ValidatedROIInputs, Number(value));
        }
      });

      // Load company name from URL if present
      const urlCompanyName = params.get('companyName');
      if (urlCompanyName) {
        setCompanyName(decodeURIComponent(urlCompanyName));
      }
    }
  }, [isClient, setValue]);

  // Spara till localStorage vid ändringar
  useEffect(() => {
    if (!isClient) return;

    const timeoutId = setTimeout(() => {
      localStorage.setItem('telink-roi-inputs', JSON.stringify(inputs));
    }, 500); // Debounce

    return () => clearTimeout(timeoutId);
  }, [inputs, isClient]);

  // Save company name to localStorage
  useEffect(() => {
    if (!isClient) return;

    const timeoutId = setTimeout(() => {
      localStorage.setItem('telink-company-name', companyName);
    }, 500); // Debounce

    return () => clearTimeout(timeoutId);
  }, [companyName, isClient]);

  // Hantera scenariobyte
  const handleScenarioChange = (scenario: ScenarioPreset) => {
    setSelectedScenario(scenario);

    if (scenario !== 'egen') {
      const preset = scenarioPresets[scenario];
      setValue('eliminationRateMissedCalls', preset.eliminationRateMissedCalls);
      setValue('reductionRateAdmin', preset.reductionRateAdmin);
      setValue('multiplierExtraJobs', preset.multiplierExtraJobs);
    }
  };

  // Hantera egna scenariovärden
  const handleCustomScenarioChange = (config: Partial<typeof inputs>) => {
    Object.entries(config).forEach(([key, value]) => {
      setValue(key as keyof ValidatedROIInputs, value as any);
    });
  };

  // Export-funktioner
  const handleGeneratePDF = async () => {
    console.log('Startar PDF-generering...');
    console.log('Företagsnamn:', companyName);
    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, results, companyName }),
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error:', errorText);
        throw new Error(`PDF generation failed: ${errorText}`);
      }

      const blob = await response.blob();
      console.log('Blob size:', blob.size);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `telink-roi-kalkyl-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      console.log('PDF nedladdning startad');
    } catch (error) {
      console.error('Kunde inte generera PDF:', error);
      alert(`Ett fel uppstod vid generering av PDF: ${error instanceof Error ? error.message : 'Okänt fel'}`);
    }
  };

  const handleShareLink = () => {
    const params = new URLSearchParams();
    Object.entries(inputs).forEach(([key, value]) => {
      params.set(key, String(value));
    });

    // Add company name to URL params
    if (companyName) {
      params.set('companyName', companyName);
    }

    const shareUrl = `${window.location.origin}?${params.toString()}`;

    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        alert('Länk kopierad till urklipp!');
      })
      .catch(() => {
        prompt('Kopiera denna länk:', shareUrl);
      });
  };

  const handleReset = () => {
    if (confirm('Är du säker på att du vill återställa alla värden?')) {
      Object.entries(defaultValues).forEach(([key, value]) => {
        setValue(key as keyof ValidatedROIInputs, value);
      });
      setSelectedScenario('trolig');
      setCompanyName('');
      if (isClient) {
        localStorage.removeItem('telink-roi-inputs');
        localStorage.removeItem('telink-company-name');
      }
    }
  };

  // Samla fel för ErrorSummary
  const errorList = Object.entries(errors).map(([field, error]) => ({
    field,
    message: error.message || 'Ogiltigt värde',
  }));

  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Laddar...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex flex-col items-center gap-4 mb-4">
            <div className="flex flex-col md:flex-row items-center gap-4 w-full justify-center">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
                {companyName ? `${companyName} ` : ''}ROI-kalkylator
              </h1>
            </div>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Fyll i kundens företagsnamn här..."
              className="w-full max-w-md px-4 py-2 text-center text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
            />
          </div>
          <p className="text-xl text-gray-600">
            Beräkna värdet av Telinks AI-receptionist + växel
          </p>
        </div>

        {/* Error Summary */}
        <ErrorSummary errors={errorList} />

        {/* Main Layout: 2 kolumner på desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Vänster kolumn: Formulär */}
          <div className="space-y-6">
            {/* Samtalsvolym */}
            <DropletCard>
              <h2 className="text-2xl font-bold text-green-600 mb-6">Samtalsvolym</h2>
              <div className="space-y-4">
                <NumberField
                  id="dailyCalls"
                  label="Antal samtal per dag"
                  value={inputs.dailyCalls}
                  onChange={(v) => setValue('dailyCalls', v)}
                  error={errors.dailyCalls?.message}
                  integer
                />

                <NumberField
                  id="missedCallsAbsolute"
                  label="Antal missade samtal per dag"
                  value={inputs.missedCallsAbsolute}
                  onChange={(v) => setValue('missedCallsAbsolute', v)}
                  error={errors.missedCallsAbsolute?.message}
                  suffix="st"
                  helperText="Antal samtal som inte besvaras per dag"
                  integer
                />

                <NumberField
                  id="valuePerCallSEK"
                  label="Värde per samtal"
                  value={inputs.valuePerCallSEK}
                  onChange={(v) => setValue('valuePerCallSEK', v)}
                  error={errors.valuePerCallSEK?.message}
                  suffix="kr"
                  helperText="Genomsnittlig intäkt eller värde per samtal"
                />
              </div>
            </DropletCard>

            {/* Personal & Administration */}
            <DropletCard>
              <h2 className="text-2xl font-bold text-green-600 mb-6">Personal & Administration</h2>
              <div className="space-y-4">
                <NumberField
                  id="staffHourlyCostSEK"
                  label="Timkostnad personal"
                  value={inputs.staffHourlyCostSEK}
                  onChange={(v) => setValue('staffHourlyCostSEK', v)}
                  error={errors.staffHourlyCostSEK?.message}
                  suffix="kr/h"
                />

                <NumberField
                  id="adminHoursPerDay"
                  label="Admintimmar per dag"
                  value={inputs.adminHoursPerDay}
                  onChange={(v) => setValue('adminHoursPerDay', v)}
                  error={errors.adminHoursPerDay?.message}
                  suffix="h"
                  helperText="Tid som läggs på att hantera samtal manuellt"
                />
              </div>
            </DropletCard>

            {/* Kapacitetsvinster */}
            <DropletCard>
              <h2 className="text-2xl font-bold text-green-600 mb-6">Kapacitetsvinster</h2>
              <div className="space-y-4">
                <NumberField
                  id="extraJobsPerWeekWithAutomation"
                  label="Extra jobb per vecka med automatisering"
                  value={inputs.extraJobsPerWeekWithAutomation}
                  onChange={(v) => setValue('extraJobsPerWeekWithAutomation', v)}
                  error={errors.extraJobsPerWeekWithAutomation?.message}
                  integer
                  helperText="Hur många fler uppdrag kan ni ta när tid frigörs"
                />

                <NumberField
                  id="revenuePerExtraJobSEK"
                  label="Intäkt per extra jobb"
                  value={inputs.revenuePerExtraJobSEK}
                  onChange={(v) => setValue('revenuePerExtraJobSEK', v)}
                  error={errors.revenuePerExtraJobSEK?.message}
                  suffix="kr"
                />
              </div>
            </DropletCard>

            {/* Lösningskostnad */}
            <DropletCard>
              <h2 className="text-2xl font-bold text-green-600 mb-6">Lösningskostnad</h2>
              <div className="space-y-4">
                <NumberField
                  id="monthlyCostAISEK"
                  label="Månadskostnad för AI-lösning"
                  value={inputs.monthlyCostAISEK}
                  onChange={(v) => setValue('monthlyCostAISEK', v)}
                  error={errors.monthlyCostAISEK?.message}
                  suffix="kr/mån"
                  helperText="5 000 kr för AI, 6 000 kr för AI + växel (bindning 36 mån)"
                />
              </div>
            </DropletCard>

            {/* Scenario */}
            <ScenarioToggles
              selected={selectedScenario}
              onSelect={handleScenarioChange}
              onConfigChange={handleCustomScenarioChange}
              currentConfig={{
                eliminationRateMissedCalls: inputs.eliminationRateMissedCalls,
                reductionRateAdmin: inputs.reductionRateAdmin,
                multiplierExtraJobs: inputs.multiplierExtraJobs,
              }}
            />

            {/* Avancerade inställningar (collapsible) */}
            <details className="glass-droplet rounded-3xl p-6">
              <summary className="text-lg font-semibold text-gray-700 cursor-pointer hover:text-gray-900 transition-colors">
                Avancerade inställningar
              </summary>
              <div className="space-y-4 mt-4">
                <NumberField
                  id="workDaysPerYear"
                  label="Arbetsdagar per år"
                  value={inputs.workDaysPerYear}
                  onChange={(v) => setValue('workDaysPerYear', v)}
                  error={errors.workDaysPerYear?.message}
                  integer
                />

                <NumberField
                  id="weeksPerYear"
                  label="Veckor per år"
                  value={inputs.weeksPerYear}
                  onChange={(v) => setValue('weeksPerYear', v)}
                  error={errors.weeksPerYear?.message}
                  integer
                />
              </div>
            </details>

            {/* Reset-knapp */}
            <button
              onClick={handleReset}
              className="w-full px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-all focus-ring"
            >
              Återställ alla värden
            </button>
          </div>

          {/* Höger kolumn: Resultat (sticky på desktop) */}
          <div className="lg:sticky lg:top-8 lg:self-start space-y-6">
            {/* Detaljerad breakdown */}
            <DropletCard>
              <h3 className="text-xl font-bold text-gray-800 mb-6">Status quo (utan AI)</h3>
              <div className="space-y-4 text-gray-700">
                <div className="flex justify-between items-center py-2">
                  <span className="text-base">Tappad intäkt per år:</span>
                  <span className="font-semibold text-lg">
                    {formatSwedishCurrency(results.statusQuo.lostRevenuePerYear)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-base">Adminkostnad per år:</span>
                  <span className="font-semibold text-lg">
                    {formatSwedishCurrency(results.statusQuo.adminCostPerYear)}
                  </span>
                </div>
                <div className="border-t-2 border-gray-300 mt-4 pt-6">
                  <div className="text-center bg-gray-200 rounded-2xl p-6">
                    <div className="text-sm font-medium text-gray-700 mb-3">Total kostnad:</div>
                    <div className="text-6xl font-bold text-red-600 tracking-tight">
                      {formatSwedishCurrency(results.statusQuo.totalCostPerYear)}
                    </div>
                  </div>
                </div>
              </div>
            </DropletCard>

            <DropletCard>
              <h3 className="text-xl font-bold text-green-600 mb-6">Med AI-lösning</h3>
              <div className="space-y-4 text-gray-700">
                <div className="flex justify-between items-center py-2">
                  <span className="text-base">Återvunnen intäkt:</span>
                  <span className="font-semibold text-lg text-green-600">
                    +{formatSwedishCurrency(results.withAI.recoveredRevenue)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-base">Minskad adminkostnad:</span>
                  <span className="font-semibold text-lg text-green-600">
                    +{formatSwedishCurrency(results.withAI.reducedAdminCost)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-base">Extra kapacitetsintäkt:</span>
                  <span className="font-semibold text-lg text-green-600">
                    +{formatSwedishCurrency(results.withAI.extraRevenueCapacity)}
                  </span>
                </div>
                <div className="border-t border-gray-300 mt-2 pt-4 flex justify-between items-center">
                  <span className="font-semibold text-base">Total vinst:</span>
                  <span className="text-xl font-bold text-green-600">
                    {formatSwedishCurrency(results.withAI.totalGainPerYear)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-base text-red-600">Lösningskostnad:</span>
                  <span className="font-semibold text-lg text-red-600">
                    -{formatSwedishCurrency(results.withAI.solutionCostPerYear)}
                  </span>
                </div>
                <div className="border-t-2 border-green-200 mt-4 pt-6">
                  <div className="text-center bg-green-600 rounded-2xl p-6">
                    <div className="text-sm font-medium text-green-100 mb-3">Netto per år:</div>
                    <div className="text-6xl font-bold text-white tracking-tight">
                      {formatSwedishCurrency(results.withAI.netPerYear)}
                    </div>
                  </div>
                </div>
              </div>
            </DropletCard>

            {/* Break-even */}
            {results.breakEven.callsPerDay !== null && (
              <DropletCard className="bg-green-50 border-2 border-green-200">
                <h3 className="text-lg font-semibold text-green-800 mb-2">Break-even</h3>
                <p className="text-gray-700">
                  Du behöver minst{' '}
                  <span className="font-bold text-xl text-green-600">{results.breakEven.callsPerDay}</span>{' '}
                  samtal per dag för att nå break-even med dessa antaganden.
                </p>
              </DropletCard>
            )}

            {/* Export */}
            <ExportBar
              inputs={inputs}
              results={results}
              onGeneratePDF={handleGeneratePDF}
              onShareLink={handleShareLink}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
