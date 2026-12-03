const pad = (value: number): string => String(value).padStart(2, '0');

export function localDate(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function estimateNumberPrefix(dateString: string): string {
  const match = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(dateString);
  if (!match) return estimateNumberPrefix(localDate());
  return (match[1] ?? '').slice(-2) + (match[2] ?? '') + (match[3] ?? '');
}

/**
 * Следующий номер за день: 261203-01, 261203-02 и так далее.
 * Номер присваивается один раз и хранится в смете.
 */
export function nextEstimateNumber(existingNumbers: readonly string[], dateString = localDate()): string {
  const prefix = estimateNumberPrefix(dateString);
  const used = existingNumbers
    .map((number) => new RegExp(`^${prefix}-(\\d{2,})$`).exec(number.trim())?.[1])
    .filter((value): value is string => Boolean(value))
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isFinite(value));

  const next = used.length ? Math.max(...used) + 1 : 1;
  return `${prefix}-${String(next).padStart(2, '0')}`;
}

export function getEstimateNumber(estimate: { date: string; number?: string }): string {
  const stored = estimate.number?.trim();
  return stored ? stored : `${estimateNumberPrefix(estimate.date)}-01`;
}
