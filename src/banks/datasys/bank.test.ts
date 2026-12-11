import { describeBankTargets, describeShippedBank } from '../shippedChecks';
import { dataSysItems } from './items';
import { dataSysMeta } from './meta';

// Checks on the shipped DS0-002 bank, plus the locked content targets.
describeShippedBank(dataSysMeta, dataSysItems, {});
describeBankTargets(dataSysMeta, dataSysItems);
