import type { Question } from '../../domain/types';
import { dataSysItems } from './items';
import { dataSysFixtureQuestions } from './fixture';

// Unit tests and the e2e build set VITE_BANK=fixture so they run against a small fixed bank.
export const dataSysQuestions: Question[] = import.meta.env.VITE_BANK === 'fixture' ? dataSysFixtureQuestions : dataSysItems;
