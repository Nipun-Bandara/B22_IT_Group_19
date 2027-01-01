import { Category } from '../../api';
import { ParallelResponse } from '../../utils/parallel';
import { World } from '../../world';

export interface M3World extends World {
  categoryTag: string;
  newCategoryName: string;
  mainCategories: Category[];
  parallelResponses: ParallelResponse[];
  parallelPairs: ParallelResponse[][];
}
