import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { describeBankTargets, describeShippedBank } from '../shippedChecks';
import { shippedItems } from '../sources';
import { autoOpsMeta } from './meta';

const autoOpsItems = await shippedItems('autoops');

// Checks on the shipped AT0-001 bank, plus the locked content targets (plan Task 4).
// The command primer topics shown for this bank must pass its acronym list too.
describeShippedBank(autoOpsMeta, autoOpsItems, {
  extraText: shownTopics(autoOpsItems).map(primerText),
  multiBias: {
    positionMax: 0.73,
    why: 'Authored multi-answer keys sit first in 73% of items; options are shuffled when shown. Rebalance when the items are next revised.',
  },
});
describeBankTargets(autoOpsMeta, autoOpsItems);
