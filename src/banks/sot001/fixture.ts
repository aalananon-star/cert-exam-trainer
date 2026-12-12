import type { Question } from '../../domain/types';

// Original questions written for this project. This fixed set backs the unit and e2e tests
// (VITE_BANK=fixture), so the shipped SOT-001 bank can grow without changing them.
export const sot001FixtureQuestions: Question[] = [
  {
    id: 'so1-fx-mcq-001',
    exam: 'SOT-001',
    source: 'ours',
    type: 'mcq-single',
    objectiveIds: ['1.1'],
    difficulty: 1,
    stem: 'A technician must open a panel that holds a conveyor motor. The team locks the supply and attaches a tag before the work starts. What does this step prevent?',
    payload: {
      options: [
        { id: 'a', text: 'The motor starting while a person is inside the panel' },
        { id: 'b', text: 'The panel door closing on its own' },
        { id: 'c', text: 'The motor running faster than its rating' },
        { id: 'd', text: 'The tag falling off during the shift' },
      ],
    },
    answer: { correct: ['a'] },
    explanation:
      'Lockout/tagout removes the energy source and keeps it off, so the motor cannot start while someone works on it. It does not control door movement, motor speed or the tag itself.',
    acronyms: ['LOTO'],
    searchTerm: 'lockout tagout motor panel',
    status: 'approved',
  },
  {
    id: 'so1-fx-mcq-002',
    exam: 'SOT-001',
    source: 'ours',
    type: 'mcq-multi',
    objectiveIds: ['3.3'],
    difficulty: 2,
    stem: 'A control network has no internet path. Which TWO findings point to malware that arrived on removable media?',
    payload: {
      options: [
        { id: 'a', text: 'The same new file appears on three engineering workstations after one vendor visit' },
        { id: 'b', text: 'An operator reports a slow screen refresh on one console' },
        { id: 'c', text: 'A USB drive found in the plant office holds an unsigned executable' },
        { id: 'd', text: 'The plant clock drifts by two seconds each day' },
        { id: 'e', text: 'A printer runs out of toner during the shift' },
      ],
    },
    answer: { correct: ['a', 'c'] },
    explanation:
      'A new file that spreads from one visit and an unsigned program on a USB drive both fit a removable-media route into a network with no internet path. A slow screen, clock drift and a toner warning are ordinary plant events.',
    acronyms: ['USB'],
    searchTerm: 'removable media malware air gap',
    status: 'approved',
  },
  {
    id: 'so1-fx-order-001',
    exam: 'SOT-001',
    source: 'ours',
    type: 'pbq-order',
    objectiveIds: ['6.6'],
    difficulty: 2,
    pbqWeight: 4,
    stem: 'Put the response steps in the order they should run after malware is found on an engineering workstation.',
    payload: {
      steps: [
        { id: 's1', text: 'Isolate the workstation from the control network' },
        { id: 's2', text: 'Collect memory and process data while the host still runs' },
        { id: 's3', text: 'Remove the malware and reset the affected accounts' },
        { id: 's4', text: 'Validate the process before restoring the host' },
      ],
    },
    answer: { order: ['s1', 's2', 's3', 's4'] },
    explanation:
      'Containment comes first so the malware cannot reach another controller. Volatile data is collected next, before a reboot or wipe. Eradication removes the malware and resets credentials, and recovery ends with a process check.',
    partExplanations: {
      '0': 'Isolation stops the spread to other control assets.',
      '1': 'Memory is collected before the host is shut down or cleaned.',
      '2': 'Eradication removes the code and resets the accounts it used.',
      '3': 'The process is validated before the host returns to service.',
    },
    acronyms: [],
    searchTerm: 'OT incident containment order',
    status: 'approved',
  },
  {
    id: 'so1-fx-config-001',
    exam: 'SOT-001',
    source: 'ours',
    type: 'pbq-config',
    objectiveIds: ['4.6'],
    difficulty: 2,
    pbqWeight: 3,
    stem: 'Set each control to the job it does for remote support of a plant.',
    payload: {
      fields: [
        {
          id: 'vendor',
          label: 'Control that lets a vendor reach only one named host through a hardened gateway',
          options: [
            { id: 'jump', text: 'Jump box' },
            { id: 'pam', text: 'Privileged access management' },
          ],
        },
        {
          id: 'shared',
          label: 'Control that checks out a shared administrator password for a fixed time',
          options: [
            { id: 'jump', text: 'Jump box' },
            { id: 'pam', text: 'Privileged access management' },
          ],
        },
      ],
    },
    answer: { values: { vendor: 'jump', shared: 'pam' } },
    explanation:
      'A jump box is the single hardened path into the plant network. Privileged access management stores and checks out the shared administrator secret, then rotates it after use.',
    partExplanations: {
      vendor: 'One hardened gateway host is a jump box.',
      shared: 'A vault that checks out a shared secret is privileged access management.',
    },
    acronyms: ['PAM'],
    searchTerm: 'jump box versus PAM',
    status: 'approved',
  },
];

export default sot001FixtureQuestions;
