import { DropletCard } from './DropletCard';
import type { ROIInputs, ROIResults } from '@/lib/calculations';

interface ExportBarProps {
  inputs: ROIInputs;
  results: ROIResults;
  onGeneratePDF: () => void;
  onShareLink: () => void;
}

export function ExportBar({ inputs, results, onGeneratePDF, onShareLink }: ExportBarProps) {
  return (
    <DropletCard className="flex flex-col sm:flex-row gap-4 items-center justify-between">
      <p className="text-gray-700 font-medium">Dela din kalkyl</p>

      <div className="flex gap-3">
        <button
          onClick={onShareLink}
          className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-all focus-ring flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          Dela länk
        </button>

        <button
          onClick={onGeneratePDF}
          className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all hover:shadow-lg focus-ring flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Ladda ned PDF
        </button>
      </div>
    </DropletCard>
  );
}
