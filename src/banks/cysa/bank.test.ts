import { lessonText } from '../../domain/lesson';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { shippedLessons } from '../lessons';
import { describeBankTargets, describeShippedBank, describeShippedLessons } from '../shippedChecks';
import { shippedItems } from '../sources';
import { cysaMeta } from './meta';

const cysaItems = await shippedItems('cysa');
const lessons = await shippedLessons(cysaMeta.code);

// Checks on the shipped CS0-004 bank, including the locked content targets.
// The command primer topics shown for this bank must pass its acronym list too, and so must the lessons.
describeShippedBank(cysaMeta, cysaItems, { extraText: [...lessons.map(lessonText), ...shownTopics(cysaItems).map(primerText)] });
describeBankTargets(cysaMeta, cysaItems);
describeShippedLessons(cysaMeta, cysaItems, lessons, { prefix: 'cs' });
