import type { Question } from '../../domain/types';
import { orderedItems } from '../loadItems';

// The shipped bank: one JSON file per objective, each a Question[]. The registry validates them.
export const dataSysItems: Question[] = orderedItems(import.meta.glob<Question[]>('./items/*.json', { eager: true, import: 'default' }));
