// Swedish number formatting utilities

// Parsear svenska nummer (accepterar både "1 234,56" och "1234.56")
export function parseSwedishNumber(input: string): number {
  const cleaned = input.replace(/\s/g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

// Formaterar som svenskt valuta-format
export function formatSwedishCurrency(num: number): string {
  return new Intl.NumberFormat('sv-SE', {
    style: 'currency',
    currency: 'SEK',
    maximumFractionDigits: 0,
  }).format(num);
}

// Formaterar som svenskt nummer utan valuta
export function formatSwedishNumber(num: number, decimals: number = 0): string {
  return new Intl.NumberFormat('sv-SE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

// Formaterar procent
export function formatPercent(num: number, decimals: number = 1): string {
  return `${formatSwedishNumber(num, decimals)} %`;
}
