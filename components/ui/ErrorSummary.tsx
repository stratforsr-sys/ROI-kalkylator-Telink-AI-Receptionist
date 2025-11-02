interface ErrorSummaryProps {
  errors: Array<{ field: string; message: string }>;
}

export function ErrorSummary({ errors }: ErrorSummaryProps) {
  if (errors.length === 0) return null;

  return (
    <div
      role="alert"
      aria-labelledby="error-summary-title"
      className="glass-droplet rounded-lg p-4 border-2 border-red-400/50 mb-6"
    >
      <h2
        id="error-summary-title"
        className="text-lg font-semibold text-white mb-3 flex items-center gap-2"
      >
        <svg className="w-5 h-5 text-red-300" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
        Formuläret innehåller fel
      </h2>

      <ul className="space-y-2">
        {errors.map((error, index) => (
          <li key={index}>
            <a
              href={`#${error.field}`}
              className="text-white hover:text-white/80 underline focus-ring rounded px-1"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(error.field)?.focus();
              }}
            >
              {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
