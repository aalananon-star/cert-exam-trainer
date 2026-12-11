import type { Question } from '../../domain/types';
import { sy801Items } from './items';
import { sy801FixtureQuestions } from './fixture';

// Unit tests and the e2e build set VITE_BANK=fixture so they run against a small fixed bank.
export const sy801Questions: Question[] = import.meta.env.VITE_BANK === 'fixture' ? sy801FixtureQuestions : sy801Items;
