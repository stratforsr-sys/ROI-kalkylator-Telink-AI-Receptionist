import { cn } from '@/lib/utils';
import { formatSwedishCurrency, formatPercent, formatSwedishNumber } from '@/lib/formatting';
import type { ROIResults } from '@/lib/calculations';

interface KPICardProps {
  label: string;
  value: string;
  subtext?: string;
  variant: 'danger' | 'success' | 'info';
}

function KPICard({ label, value, subtext, variant }: KPICardProps) {
  const variantStyles = {
    danger: 'from-red-500/20 to-red-600/20 border-red-400/30',
    success: 'from-green-500/20 to-green-600/20 border-green-400/30',
    info: 'from-green-500/20 to-green-600/20 border-green-400/30',
  };

  return (
    <div
      className={cn(
        'glass-droplet droplet-shape p-6',
        'bg-gradient-to-br',
        variantStyles[variant]
      )}
    >
      <p className="text-sm font-medium text-white/80 mb-2">{label}</p>
      <p className="text-3xl md:text-4xl font-bold text-white mb-1">{value}</p>
      {subtext && <p className="text-sm text-white/70">{subtext}</p>}
    </div>
  );
}

interface KPITripletProps {
  results: ROIResults;
}

export function KPITriplet({ results }: KPITripletProps) {
  const paybackText =
    results.withAI.paybackMonths !== null
      ? `Återbetalningstid: ${formatSwedishNumber(results.withAI.paybackMonths, 1)} mån`
      : 'Ingen återbetalningstid';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <KPICard
        label="Årlig kostnad utan AI"
        value={formatSwedishCurrency(results.statusQuo.totalCostPerYear)}
        subtext="Status quo (tappad intäkt + adminkostnad)"
        variant="danger"
      />

      <KPICard
        label="Netto per år med AI"
        value={formatSwedishCurrency(results.withAI.netPerYear)}
        subtext={`Vinst: ${formatSwedishCurrency(results.withAI.totalGainPerYear)} - Kostnad: ${formatSwedishCurrency(results.withAI.solutionCostPerYear)}`}
        variant="success"
      />

      <KPICard
        label="ROI"
        value={formatPercent(results.withAI.roiPercent, 0)}
        subtext={paybackText}
        variant="info"
      />
    </div>
  );
}
