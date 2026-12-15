import type { Category } from '../../types';

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((left, right) =>
    left.fullPath.localeCompare(right.fullPath, undefined, { sensitivity: 'base' }),
  );
}
