'use client';

import { DropletCard } from './DropletCard';
import { cn } from '@/lib/utils';
import { formatPercent, formatSwedishNumber } from '@/lib/formatting';

export type ScenarioPreset = 'konservativ' | 'trolig' | 'aggressiv' | 'egen';

interface ScenarioConfig {
  eliminationRateMissedCalls: number;
  reductionRateAdmin: number;
  multiplierExtraJobs: number;
}

export const scenarioPresets: Record<ScenarioPreset, ScenarioConfig> = {
  konservativ: {
    eliminationRateMissedCalls: 50,
    reductionRateAdmin: 30,
    multiplierExtraJobs: 0.5,
  },
  trolig: {
    eliminationRateMissedCalls: 70,
    reductionRateAdmin: 50,
    multiplierExtraJobs: 1.0,
  },
  aggressiv: {
    eliminationRateMissedCalls: 90,
    reductionRateAdmin: 70,
    multiplierExtraJobs: 1.5,
  },
  egen: {
    // Användarens egna värden
    eliminationRateMissedCalls: 70,
    reductionRateAdmin: 50,
    multiplierExtraJobs: 1.0,
  },
};

interface ScenarioTogglesProps {
  selected: ScenarioPreset;
  onSelect: (scenario: ScenarioPreset) => void;
  onConfigChange: (config: Partial<ScenarioConfig>) => void;
  currentConfig: ScenarioConfig;
}

export function ScenarioToggles({
  selected,
  onSelect,
  onConfigChange,
  currentConfig,
}: ScenarioTogglesProps) {
  return (
    <DropletCard className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Välj scenario</h3>

      {/* Preset-knappar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(['konservativ', 'trolig', 'aggressiv', 'egen'] as const).map((scenario) => (
          <button
            key={scenario}
            onClick={() => onSelect(scenario)}
            className={cn(
              'px-4 py-3 rounded-lg font-medium transition-all',
              'focus-ring',
              selected === scenario
                ? 'bg-green-600 text-white shadow-lg scale-105'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            {scenario.charAt(0).toUpperCase() + scenario.slice(1)}
          </button>
        ))}
      </div>

      {/* Sliders när "egen" är vald */}
      {selected === 'egen' && (
        <div className="space-y-4 pt-4 border-t border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Elimineringsgrad missade samtal:{' '}
              {formatPercent(currentConfig.eliminationRateMissedCalls, 0)}
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={currentConfig.eliminationRateMissedCalls}
              onChange={(e) =>
                onConfigChange({ eliminationRateMissedCalls: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reduktion av admintid: {formatPercent(currentConfig.reductionRateAdmin, 0)}
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={currentConfig.reductionRateAdmin}
              onChange={(e) =>
                onConfigChange({ reductionRateAdmin: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Multiplikator extra jobb:{' '}
              {formatSwedishNumber(currentConfig.multiplierExtraJobs, 1)}x
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={currentConfig.multiplierExtraJobs}
              onChange={(e) =>
                onConfigChange({ multiplierExtraJobs: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>
        </div>
      )}

      {/* Info om valt scenario */}
      {selected !== 'egen' && (
        <div className="text-sm text-gray-700 bg-green-50 rounded-lg p-3">
          <p className="font-medium mb-1">Detta scenario antar:</p>
          <ul className="space-y-1 ml-4 list-disc">
            <li>
              Eliminering av missade samtal:{' '}
              {formatPercent(scenarioPresets[selected].eliminationRateMissedCalls, 0)}
            </li>
            <li>
              Reduktion av admintid:{' '}
              {formatPercent(scenarioPresets[selected].reductionRateAdmin, 0)}
            </li>
            <li>
              Multiplikator för extra jobb:{' '}
              {formatSwedishNumber(scenarioPresets[selected].multiplierExtraJobs, 1)}x
            </li>
          </ul>
        </div>
      )}
    </DropletCard>
  );
}
