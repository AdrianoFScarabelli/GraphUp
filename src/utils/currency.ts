const brl = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

const compact = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCurrency = (cents: number): string => brl.format(cents / 100);

export const formatCompactCurrency = (cents: number): string =>
  `R$ ${compact.format(cents / 100)}`;

// "1.234,56" -> 123456 | "12,5" -> 1250 | "12.50" -> 1250 | "1.234" -> 123400
export function parseCurrencyToCents(input: string): number {
  let text = input.replace(/[^\d,.-]/g, "");

  if (text.includes(",")) {
    // Formato brasileiro: ponto é milhar, vírgula é decimal
    text = text.replace(/\./g, "").replace(",", ".");
  } else if (!/^-?\d+\.\d{1,2}$/.test(text)) {
    // Sem vírgula e sem cara de decimal ("12.50"): os pontos são milhar
    text = text.replace(/\./g, "");
  }

  const value = Number(text);
  return Number.isFinite(value) ? Math.round(value * 100) : 0;
}

// Centavos -> texto para preencher o campo na edição: 123450 -> "1234,50"
export function centsToInputValue(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}