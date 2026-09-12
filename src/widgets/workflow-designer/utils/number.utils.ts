export const formatCountDelta = (fromCount: number, toCount: number): string => {
  const delta = toCount - fromCount;
  const sign = delta >= 0 ? '+' : '';
  return `${fromCount} → ${toCount} (${sign}${delta})`;
};
