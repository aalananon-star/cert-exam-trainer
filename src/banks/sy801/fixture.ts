import type { Question } from '../../domain/types';

// Original questions written for this project. This fixed set backs the unit and e2e tests
// (VITE_BANK=fixture), so the shipped SY0-801 bank can grow without changing them.
export const sy801FixtureQuestions: Question[] = [
  {
    id: 'sy8-fx-mcq-001',
    exam: 'SY0-801',
    source: 'ours',
    type: 'mcq-single',
    objectiveIds: ['1.1'],
    difficulty: 1,
    stem: 'A deadbolt on a server room door stops people without a key from entering. Which kind of control is the deadbolt?',
    payload: {
      options: [
        { id: 'a', text: 'A preventive physical control' },
        { id: 'b', text: 'A detective technical control' },
        { id: 'c', text: 'A corrective administrative control' },
        { id: 'd', text: 'A compensating operational control' },
      ],
    },
    answer: { correct: ['a'] },
    explanation:
      'The lock stops an action before it happens, so it is preventive, and it acts on a physical door. A detective control finds activity after it starts, a corrective control restores something after an event, and a compensating control stands in for one that cannot be used.',
    acronyms: [],
    searchTerm: 'preventive physical control deadbolt',
    status: 'approved',
  },
  {
    id: 'sy8-fx-mcq-002',
    exam: 'SY0-801',
    source: 'ours',
    type: 'mcq-multi',
    objectiveIds: ['2.5'],
    difficulty: 2,
    stem: 'A workstation sends a small update to the same outside address every 90 seconds. Which TWO findings support a claim that the host is beaconing?',
    payload: {
      options: [
        { id: 'a', text: 'The interval stays close to 90 seconds over a full day' },
        { id: 'b', text: 'The user installed a new printer driver yesterday' },
        { id: 'c', text: 'The address is unknown to the asset inventory' },
        { id: 'd', text: 'The workstation has a second monitor attached' },
        { id: 'e', text: 'The disk runs a weekly defragmentation job' },
      ],
    },
    answer: { correct: ['a', 'c'] },
    explanation:
      'A steady interval and an address that no one can account for both fit malware checking in for orders. A printer driver, a second monitor and a weekly disk job are normal events that do not explain small, regular outbound traffic.',
    acronyms: [],
    searchTerm: 'beaconing steady interval unknown address',
    status: 'approved',
  },
  {
    id: 'sy8-fx-order-001',
    exam: 'SY0-801',
    source: 'ours',
    type: 'pbq-order',
    objectiveIds: ['1.2'],
    difficulty: 2,
    pbqWeight: 4,
    stem: 'Put the steps of a change request in the order they should run.',
    payload: {
      steps: [
        { id: 's1', text: 'Test the change in a staging environment' },
        { id: 's2', text: 'Submit the request with its risk and rollback plan' },
        { id: 's3', text: 'Deploy the change in the maintenance window' },
        { id: 's4', text: 'The change advisory board reviews and approves' },
      ],
    },
    answer: { order: ['s2', 's4', 's1', 's3'] },
    explanation:
      'A request goes in first, with its risk and rollback plan. The board then reviews it, the change is tested, and only then does it reach production.',
    partExplanations: {
      '0': 'The request and its rollback plan come before any review.',
      '1': 'The board approves before work starts on the change.',
      '2': 'Testing follows approval and comes before production.',
      '3': 'Deployment is the last step.',
    },
    acronyms: [],
    searchTerm: 'change request approval order',
    status: 'approved',
  },
  {
    id: 'sy8-fx-config-001',
    exam: 'SY0-801',
    source: 'ours',
    type: 'pbq-config',
    objectiveIds: ['4.5'],
    difficulty: 2,
    pbqWeight: 3,
    stem: 'Set each sign-in control to the job it does.',
    payload: {
      fields: [
        {
          id: 'second',
          label: 'Control that asks for a code from an app after the password',
          options: [
            { id: 'mfa', text: 'Multifactor authentication' },
            { id: 'sso', text: 'Single sign-on' },
          ],
        },
        {
          id: 'one',
          label: 'Control that lets one login open many approved apps',
          options: [
            { id: 'mfa', text: 'Multifactor authentication' },
            { id: 'sso', text: 'Single sign-on' },
          ],
        },
      ],
    },
    answer: { values: { second: 'mfa', one: 'sso' } },
    explanation:
      'A second factor proves identity with something beyond a password, while single sign-on reuses one authenticated session across apps.',
    partExplanations: {
      second: 'An extra code after the password is a second factor.',
      one: 'One session for many apps is single sign-on.',
    },
    acronyms: ['MFA', 'SSO'],
    searchTerm: 'MFA versus single sign-on',
    status: 'approved',
  },
];

export default sy801FixtureQuestions;
