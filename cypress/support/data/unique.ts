let counter = 0;

export function uniqueSuffix(length = 5): string {
  counter += 1;
  const random = Math.random().toString(36).slice(2);
  return (Date.now().toString(36) + counter.toString(36) + random).slice(-length);
}

export function uniqueCategoryName(base = 'Cat'): string {
  return base.slice(0, 6) + uniqueSuffix(4);
}

export function uniquePlantName(base = 'Plant'): string {
  return `${base.slice(0, 19)} ${uniqueSuffix(5)}`;
}

export function uniqueUsername(base = 'client'): string {
  return `${base.slice(0, 14)}_${uniqueSuffix(5)}`;
}

export function uniqueEmail(base = 'client'): string {
  return `${base}.${uniqueSuffix(8)}@example.com`;
}
