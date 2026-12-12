import type { Question } from '../../domain/types';
import { aplus2Items } from './items';
import { aplus2FixtureQuestions } from './fixture';

// Unit tests and the e2e build set VITE_BANK=fixture so they run against a small fixed bank.
export const aplus2Questions: Question[] = import.meta.env.VITE_BANK === 'fixture' ? aplus2FixtureQuestions : aplus2Items;
