import type { Question } from '../../domain/types';
import { sot001Items } from './items';
import { sot001FixtureQuestions } from './fixture';

// Unit tests and the e2e build set VITE_BANK=fixture so they run against a small fixed bank.
export const sot001Questions: Question[] = import.meta.env.VITE_BANK === 'fixture' ? sot001FixtureQuestions : sot001Items;
