import { lessonText } from '../../domain/lesson';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { shippedLessons } from '../lessons';
import { describeBankTargets, describeShippedBank, describeShippedLessons } from '../shippedChecks';
import { shippedItems } from '../sources';
import { dataSysMeta } from './meta';

const dataSysItems = await shippedItems('datasys');
const lessons = await shippedLessons(dataSysMeta.code);

// Checks on the shipped DS0-002 bank, including the locked content targets.
// The command primer topics shown for this bank must pass its acronym list too, and so must the lessons.
describeShippedBank(dataSysMeta, dataSysItems, {
  extraText: [...lessons.map(lessonText), ...shownTopics(dataSysItems).map(primerText)],
  multiBias: {
    positionMax: 0.82,
    longestMax: 0.66,
    why: 'Authored multi-answer keys sit first in most items and are the longest option in 65%; options are shuffled when shown. Rebalance when the items are next revised.',
  },
});
describeBankTargets(dataSysMeta, dataSysItems);
describeShippedLessons(dataSysMeta, dataSysItems, lessons, { prefix: 'ds', perObjective: 3 });
