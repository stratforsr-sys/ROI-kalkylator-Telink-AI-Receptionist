'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { roiInputSchema, type ValidatedROIInputs } from '@/lib/validation';
import { calculateAllROI } from '@/lib/calculations';
import { formatSwedishCurrency } from '@/lib/formatting';
import { NumberField } from '@/components/ui/NumberField';
import { DropletCard } from '@/components/ui/DropletCard';
import { KPITriplet } from '@/components/ui/KPITriplet';
import {
  ScenarioToggles,
  scenarioPresets,
  type ScenarioPreset,
} from '@/components/ui/ScenarioToggles';
import { ErrorSummary } from '@/components/ui/ErrorSummary';
import { ExportBar } from '@/components/ui/ExportBar';

const defaultValues: ValidatedROIInputs = {
  dailyCalls: 50,
  missedCallPercent: 20,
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

    // Load from URL params if present
    const params = new URLSearchParams(window.location.search);
    if (params.toString()) {
      Object.keys(defaultValues).forEach((key) => {
        const value = params.get(key);
        if (value) {
          setValue(key as keyof ValidatedROIInputs, Number(value));
        }
      });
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
    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, results }),
      });

      if (!response.ok) {
        throw new Error('PDF generation failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `telink-roi-kalkyl-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Kunde inte generera PDF:', error);
      alert('Ett fel uppstod vid generering av PDF. Försök igen.');
    }
  };

  const handleShareLink = () => {
    const params = new URLSearchParams();
    Object.entries(inputs).forEach(([key, value]) => {
      params.set(key, String(value));
    });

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
      if (isClient) {
        localStorage.removeItem('telink-roi-inputs');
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
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            ROI-kalkylator
          </h1>
          <p className="text-xl text-white/80">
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
              <h2 className="text-2xl font-bold text-white mb-6">Samtalsvolym</h2>
              <div className="space-y-4">
                <NumberField
                  id="dailyCalls"
                  label="Antal samtal per dag"
                  value={inputs.dailyCalls}
                  onChange={(v) => setValue('dailyCalls', v)}
                  error={errors.dailyCalls?.message}
                  integer
                  required
                />

                <NumberField
                  id="missedCallPercent"
                  label="Andel missade samtal"
                  value={inputs.missedCallPercent}
                  onChange={(v) => setValue('missedCallPercent', v)}
                  error={errors.missedCallPercent?.message}
                  suffix="%"
                  helperText="Uppskattning av samtal som inte besvaras"
                  required
                />

                <NumberField
                  id="valuePerCallSEK"
                  label="Värde per samtal"
                  value={inputs.valuePerCallSEK}
                  onChange={(v) => setValue('valuePerCallSEK', v)}
                  error={errors.valuePerCallSEK?.message}
                  suffix="kr"
                  helperText="Genomsnittlig intäkt eller värde per samtal"
                  required
                />
              </div>
            </DropletCard>

            {/* Personal & Administration */}
            <DropletCard>
              <h2 className="text-2xl font-bold text-white mb-6">Personal & Administration</h2>
              <div className="space-y-4">
                <NumberField
                  id="staffHourlyCostSEK"
                  label="Timkostnad personal"
                  value={inputs.staffHourlyCostSEK}
                  onChange={(v) => setValue('staffHourlyCostSEK', v)}
                  error={errors.staffHourlyCostSEK?.message}
                  suffix="kr/h"
                  required
                />

                <NumberField
                  id="adminHoursPerDay"
                  label="Admintimmar per dag"
                  value={inputs.adminHoursPerDay}
                  onChange={(v) => setValue('adminHoursPerDay', v)}
                  error={errors.adminHoursPerDay?.message}
                  suffix="h"
                  helperText="Tid som läggs på att hantera samtal manuellt"
                  required
                />
              </div>
            </DropletCard>

            {/* Kapacitetsvinster */}
            <DropletCard>
              <h2 className="text-2xl font-bold text-white mb-6">Kapacitetsvinster</h2>
              <div className="space-y-4">
                <NumberField
                  id="extraJobsPerWeekWithAutomation"
                  label="Extra jobb per vecka med automatisering"
                  value={inputs.extraJobsPerWeekWithAutomation}
                  onChange={(v) => setValue('extraJobsPerWeekWithAutomation', v)}
                  error={errors.extraJobsPerWeekWithAutomation?.message}
                  integer
                  helperText="Hur många fler uppdrag kan ni ta när tid frigörs"
                  required
                />

                <NumberField
                  id="revenuePerExtraJobSEK"
                  label="Intäkt per extra jobb"
                  value={inputs.revenuePerExtraJobSEK}
                  onChange={(v) => setValue('revenuePerExtraJobSEK', v)}
                  error={errors.revenuePerExtraJobSEK?.message}
                  suffix="kr"
                  required
                />
              </div>
            </DropletCard>

            {/* Lösningskostnad */}
            <DropletCard>
              <h2 className="text-2xl font-bold text-white mb-6">Lösningskostnad</h2>
              <div className="space-y-4">
                <NumberField
                  id="monthlyCostAISEK"
                  label="Månadskostnad för AI-lösning"
                  value={inputs.monthlyCostAISEK}
                  onChange={(v) => setValue('monthlyCostAISEK', v)}
                  error={errors.monthlyCostAISEK?.message}
                  suffix="kr/mån"
                  helperText="5 000 kr för AI, 6 000 kr för AI + växel (bindning 36 mån)"
                  required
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
              <summary className="text-lg font-semibold text-white cursor-pointer hover:text-white/80 transition-colors">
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
              className="w-full px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-all focus-ring"
            >
              Återställ alla värden
            </button>
          </div>

          {/* Höger kolumn: Resultat (sticky på desktop) */}
          <div className="lg:sticky lg:top-8 lg:self-start space-y-6">
            <KPITriplet results={results} />

            {/* Detaljerad breakdown */}
            <DropletCard>
              <h3 className="text-xl font-bold text-white mb-4">Status quo (utan AI)</h3>
              <div className="space-y-3 text-white/90">
                <div className="flex justify-between">
                  <span>Tappad intäkt per år:</span>
                  <span className="font-semibold">
                    {formatSwedishCurrency(results.statusQuo.lostRevenuePerYear)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Adminkostnad per år:</span>
                  <span className="font-semibold">
                    {formatSwedishCurrency(results.statusQuo.adminCostPerYear)}
                  </span>
                </div>
                <div className="border-t border-white/20 pt-3 flex justify-between font-bold text-lg">
                  <span>Total kostnad:</span>
                  <span className="text-red-300">
                    {formatSwedishCurrency(results.statusQuo.totalCostPerYear)}
                  </span>
                </div>
              </div>
            </DropletCard>

            <DropletCard>
              <h3 className="text-xl font-bold text-white mb-4">Med AI-lösning</h3>
              <div className="space-y-3 text-white/90">
                <div className="flex justify-between">
                  <span>Återvunnen intäkt:</span>
                  <span className="font-semibold text-green-300">
                    +{formatSwedishCurrency(results.withAI.recoveredRevenue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Minskad adminkostnad:</span>
                  <span className="font-semibold text-green-300">
                    +{formatSwedishCurrency(results.withAI.reducedAdminCost)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Extra kapacitetsintäkt:</span>
                  <span className="font-semibold text-green-300">
                    +{formatSwedishCurrency(results.withAI.extraRevenueCapacity)}
                  </span>
                </div>
                <div className="border-t border-white/20 pt-2 flex justify-between font-semibold">
                  <span>Total vinst:</span>
                  <span className="text-green-300">
                    {formatSwedishCurrency(results.withAI.totalGainPerYear)}
                  </span>
                </div>
                <div className="flex justify-between text-red-300">
                  <span>Lösningskostnad:</span>
                  <span className="font-semibold">
                    -{formatSwedishCurrency(results.withAI.solutionCostPerYear)}
                  </span>
                </div>
                <div className="border-t border-white/20 pt-3 flex justify-between font-bold text-lg">
                  <span>Netto per år:</span>
                  <span className="text-green-300">
                    {formatSwedishCurrency(results.withAI.netPerYear)}
                  </span>
                </div>
              </div>
            </DropletCard>

            {/* Break-even */}
            {results.breakEven.callsPerDay !== null && (
              <DropletCard className="bg-blue-500/10 border-blue-400/30">
                <h3 className="text-lg font-semibold text-white mb-2">Break-even</h3>
                <p className="text-white/90">
                  Du behöver minst{' '}
                  <span className="font-bold text-xl">{results.breakEven.callsPerDay}</span>{' '}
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
